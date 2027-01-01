import {worker as libraryOrigin,project,libraryPath} from '../src/content-delivery.js';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPublicRelative } from './public-files.mjs';
import { gunzipSync } from 'node:zlib';
import { setTimeout as wait } from 'node:timers/promises';

const LIMIT = 112 * 1024 * 1024;
const required = ['index.html', 'observatory.html', 'atlas.css', 'public-config.js', 'src/main.js',
  'data/published/atlas.json', 'data/published/boards.json', 'build-report.json'];
const privatePaths = ['package.json', 'docs/PROJECT_STATE.md', 'cloud/firestore.rules',
  'data/staging/launch-sample/pack.json', 'experiments/luna-trial/staging/dataset.json'];
const sha256 = value => createHash('sha256').update(value).digest('hex');

export function deploymentUrl(value) {
  const url = new URL(value);
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  assert.ok(url.protocol === 'https:' || url.protocol === 'http:' && loopback,
    'Verification requires HTTPS, or an explicit loopback preview.');
  assert.ok(!url.username && !url.password && !url.search && !url.hash,
    'The deployment URL must not contain credentials, queries, or fragments.');
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url;
}

// Keep a shared request budget across all workers. A throttled response pauses
// the entire reader, including a worker already waiting for its next slot.
const temporary = new Set([408, 429, 500, 502, 503, 504]);
function retryDelay(status, attempt, header, now) {
  const fallback = (status === 429 ? 10000 : 750) * 2 ** attempt;
  if (!header) return fallback;
  const requested = /^\d+$/.test(header) ? Number(header) * 1000 : Date.parse(header) - now;
  return Math.max(fallback, requested || 0);
}

async function checkFiles(entries, check) {
  for (let i = 0; i < entries.length; i += 4) {
    const results = await Promise.allSettled(entries.slice(i, i + 4).map(check));
    for (const result of results) if (result.status === 'rejected') throw result.reason;
  }
}

/** GET-only public-release verification. No authentication or learner records. */
export async function verifyDeployment({ url, expectedRelease, fetcher = globalThis.fetch,
  now = Date.now, pause = wait, pollManifest = false } = {}) {
  const base = deploymentUrl(url);
  assert.match(expectedRelease ?? '', /^[a-f0-9]{20}$/, 'Supply the expected built release ID.');
  const started = now();
  const interval = base.protocol === 'https:' ? 65 : 0;
  const retries = {};
  let next = started;
  const get = async (path,asset) => {
    const remote=asset&&base.href===project;
    const target = remote?new URL(asset,libraryOrigin):new URL(path,base);
    assert.ok(remote?target.origin===libraryOrigin&&/^(library|volumes)\//.test(asset):target.origin===base.origin&&target.pathname.startsWith(base.pathname), 'Verification must stay within the deployment directory.');
    for (let attempt = 0; ; attempt++) {
      while (next > now()) await pause(Math.max(1, next - now()));
      next = now() + interval;
      let status, header;
      try {
        const response = await fetcher(target, { method: 'GET', redirect: 'error', credentials: 'omit', cache: 'no-store',
          signal: AbortSignal.timeout(15000) });
        status = response.status;
        if (status === 200 && !privatePaths.includes(path)) return { status, body: Buffer.from(await response.arrayBuffer()) };
        header = response.headers.get('retry-after');
        await response.body?.cancel();
        if (!temporary.has(status) || attempt >= 4) return { status };
      } catch (error) {
        if (attempt >= 4 || !['TypeError', 'TimeoutError', 'AbortError'].includes(error.name)) throw error;
        status = 'network';
      }
      const delay = retryDelay(status, attempt, header, now());
      assert.ok(delay <= 120000, `Retry-After exceeds the verification window for ${path} (${status}).`);
      retries[status] = (retries[status] || 0) + 1;
      next = Math.max(next, now() + delay);
    }
  };
  // Only poll the small manifest during CDN propagation. Never replay completed
  // downloads merely because an unrelated request failed.
  let manifest;
  for (let attempt = 0; ; attempt++) {
    const response = await get('offline-manifest.json');
    if (response.status === 200) manifest = JSON.parse(response.body);
    if (manifest?.releaseId === expectedRelease) break;
    if (!pollManifest || attempt >= 5 || ![200, 404].includes(response.status)) {
      assert.equal(response.status, 200, 'The deployed offline manifest must be available.');
      assert.equal(manifest?.releaseId, expectedRelease, 'Pages is not yet serving the expected build.');
    }
    await pause(5000);
  }
  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.releaseId, expectedRelease, 'Pages is not yet serving the expected build.');
  assert.ok(Array.isArray(manifest.files) && manifest.files.length > 0 && manifest.files.length <= 2000, 'Invalid release file inventory.');
  const seen = new Set(); let totalBytes = 0;
  for (const entry of manifest.files) {
    assert.ok(entry && isPublicRelative(entry.path) && !/[?#%]/.test(entry.path) && !['sw.js', 'offline-manifest.json'].includes(entry.path)
      && !seen.has(entry.path) && /^[a-f0-9]{64}$/.test(entry.sha256)
      && Number.isSafeInteger(entry.bytes) && entry.bytes >= 0, 'Unsafe or duplicate manifest entry.');
    seen.add(entry.path); totalBytes += entry.bytes;
  }
  assert.ok(manifest.files.reduce((n,file)=>n+(file.collections&&!file.install?0:file.bytes),0)<=6*1024*1024,'Core exceeds its installation budget.');
  assert.ok(totalBytes <= LIMIT, 'The deployed offline library exceeds its size budget.');
  for (const path of required) assert.ok(seen.has(path), `The deployment is missing ${path}.`);
  const bodies = new Map();
  await checkFiles(manifest.files, async entry => {
    const { status, body } = await get(entry.path,libraryPath(entry));
    assert.equal(status, 200, `Deployed file is unavailable: ${entry.path}`);
    assert.equal(body.length, entry.bytes, `Deployed byte count differs: ${entry.path}`);
    assert.equal(sha256(body), entry.sha256, `Deployed content hash differs: ${entry.path}`);
    if (required.includes(entry.path) || entry.path === 'data/published/catalogue.json') bodies.set(entry.path, body);
  });
  assert.match(bodies.get('index.html').toString('utf8'), new RegExp(`name=["']atlas-release["']\\s+content=["']${expectedRelease}["']`));
  const build=JSON.parse(bodies.get('build-report.json'));
  assert.equal(build.releaseId, expectedRelease);
  let volumes=0,volumeBytes=0;
  if(build.catalogue){
    const index=JSON.parse(bodies.get('data/published/catalogue.json'));
    assert.equal(index.head,build.catalogue.head);
    const sha=index.witness;
    assert.match(sha,/^[a-f0-9]{64}$/);
    const proof='volumes/'+sha.slice(0,2)+'/'+sha+'.bin';
    const witness=await get(proof,proof);
    assert.equal(witness.status,200);
    const data=witness.body;
    assert.equal(sha256(data),sha);
    const list=JSON.parse(gunzipSync(data,{maxOutputLength:2097152}));
    assert.equal(list.length+1,build.catalogue.objects);
    assert.ok(list.length<10000);
    const hashes=new Set();
    volumes=1;volumeBytes=data.length;
    for(const [path,size] of list){
      assert.ok(path.startsWith('volumes/')&&isPublicRelative(path)&&!hashes.has(path));
      assert.ok(Number.isSafeInteger(size)&&size>0&&size<=2097152);
      hashes.add(path);
    }
    await checkFiles(list, async ([path, size]) => {
      const { status, body } = await get(path,path);
      assert.equal(status, 200, 'Missing ' + path);
      assert.equal(body.length, size, path);
      assert.equal(sha256(body), path.split('/').at(-1).split('.')[0], path);
      volumes++;
      volumeBytes += size;
    });
    assert.equal(volumes,build.catalogue.objects);
    assert.equal(volumeBytes,build.catalogue.bytes);
    assert.ok(totalBytes+volumeBytes<800000000);
  }
  const worker = await get('sw.js');
  assert.equal(worker.status, 200, 'The deployed service worker must be available.');
  assert.ok((worker.body.toString()).includes(`const RELEASE_ID = '${expectedRelease}'`), 'The service worker belongs to a different release.');
  const library = JSON.parse(bodies.get('data/published/atlas.json'));
  const world = JSON.parse(bodies.get('data/published/boards.json'));
  assert.equal(library.schemaVersion, 1); assert.equal(world.schemaVersion, 1);
  assert.ok(Array.isArray(library.missions) && Array.isArray(world.boards));
  assert.ok(library.missions.every(mission => mission && typeof mission.id === 'string' && Array.isArray(mission.activities)), 'Invalid deployed mission data.');
  assert.equal(new Set(library.missions.map(mission => mission.id)).size, library.missions.length, 'Duplicate deployed mission identity.');
  assert.deepEqual([...new Set(library.missions.map(mission => mission.level))].sort(), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
  assert.equal(world.boards.length, library.missions.length, 'Deployed missions and boards must stay together.');
  assert.ok(library.missions.every(mission => world.boards.some(board => board.missionId === mission.id && board.level === mission.level)));
  for (const path of privatePaths) assert.equal((await get(path)).status, 404, `Cannot confirm private path is absent (expected HTTP 404): ${path}`);
  return { passed: true, url: base.href, releaseId: expectedRelease, filesVerified: manifest.files.length,
    ...(volumes?{volumes,volumeBytes,combinedBytes:totalBytes+volumeBytes}:{}),
    publicBytes: totalBytes, missions: library.missions.length, activities: library.missions.reduce((count, mission) => count + mission.activities.length, 0),
    boards: world.boards.length, privatePathsChecked: privatePaths.length, retries, elapsedMs: now() - started };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = new URL('../artifacts/deployment-report.json', import.meta.url);
  let report;
  try {
    const args = process.argv.slice(2), allowed = new Set(['--url', '--expected-release']);
    assert.ok(args.length % 2 === 0 && args.every((value, index) => index % 2 !== 0 || allowed.has(value)), 'Use --url URL --expected-release ID.');
    const options = Object.fromEntries(Array.from({ length: args.length / 2 }, (_, index) => [args[index * 2], args[index * 2 + 1]]));
    report = await verifyDeployment({ pollManifest: true, url: options['--url'] || process.env.ATLAS_URL,
      expectedRelease: options['--expected-release'] || process.env.ATLAS_EXPECTED_RELEASE });
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    report = { passed: false, checkedAt: new Date().toISOString(), failure: error.message };
    console.error(`Deployment verification failed: ${error.message}`); process.exitCode = 1;
  } finally {
    await mkdir(new URL('../artifacts/', import.meta.url), { recursive: true });
    await writeFile(output, JSON.stringify(report, null, 2) + '\n');
  }
}
