import {shardCatalogue} from './search-shards.mjs';
import {transform} from 'esbuild';
import {searchCatalogue} from './search-catalogue.mjs';
import {verifyEducation} from './check-education.mjs';
import {publication,anchor} from './catalogue/publish.mjs';
import {atomic} from './catalogue/register.mjs';
import {verifyPaths} from './check-paths.mjs';
import {verifyContext} from './check-context.mjs';
import { mkdir, readdir, readFile, writeFile, lstat, rm } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { resolve, join, dirname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isPublicRelative, contentSecurityPolicy } from './public-files.mjs';
import { assertNoCredentials } from './check-credentials.mjs';
import {acceptedContent} from './publish-content.mjs';
import {acceptedBoards} from './boards.mjs';
import {contentHash} from './content.mjs';
import { validCloudConfig } from '../src/cloud.js';
import {checkWorkshop} from './accept-workshop.mjs';
import {checkPlacement} from './accept-placement.mjs';
import {verifyCompanionEditions} from './check-companion-editions.mjs';
import {verifyPreservedEditions} from './check-course-editions.mjs';
import {checkLittle} from './accept-little.mjs';
import {libraryFiles} from '../src/warm-library.js';
import {bundleModules} from './interface-modules.mjs';
import {offlineCollections,staticDependencies} from './offline-collections.mjs';
import {checkPracticeRelease} from './validate-practice-edition.mjs';

const defaultRoot = fileURLToPath(new URL('../', import.meta.url));
const hash = body => createHash('sha256').update(body).digest('hex');

async function inventory(directory, prefix = '') {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Symbolic links are not public build inputs: ${prefix}${entry.name}`);
    if (entry.isDirectory()) result.push(...await inventory(path, `${prefix}${entry.name}/`));
    else if (entry.isFile()) result.push(`${prefix}${entry.name}`);
    else throw new Error(`Unsupported public build input: ${prefix}${entry.name}`);
  }
  return result;
}

// Consecutive component styles share the assets directory, so relative font and
// image URLs keep their base. Preserve the authored cascade in source and preview.
function bundleInterfaceStyles(files) {
  const entry = files.get('index.html').toString('utf8');
  const group = /(?:[ \t]*<link rel="stylesheet" href="\.\/assets\/[a-z0-9-]+\.css" \/>\r?\n){2,}/g;
  const otherPages = [...files].filter(([name]) => name.endsWith('.html') && name !== 'index.html');
  const bundled = entry.replace(group, links => {
    const paths = [...links.matchAll(/href="\.\/(assets\/[^"]+)"/g)].map(match => match[1]);
    const css = paths.map(path => {
      if (!files.has(path)) throw new Error('Missing linked stylesheet ' + path);
      return files.get(path).toString('utf8');
    }).join('\n');
    const bundle = 'assets/interface-' + hash(css).slice(0, 12) + '.css';
    files.set(bundle, Buffer.from(css));
    for (const path of paths) {
      if (!otherPages.some(([, html]) => html.toString('utf8').includes('./' + path))) files.delete(path);
    }
    return '    <link rel="stylesheet" href="./' + bundle + '" />\n';
  });
  files.set('index.html', Buffer.from(bundled));
}

// Let the HTML scanner start exactly the requests boot will consume. Keep
// optional lessons, media and dynamic imports out of the initial queue.
function prepareStartup(files){
  const hints=[];
  for(const file of libraryFiles){
    const path='data/published/'+file;
    files.set(path,Buffer.from(JSON.stringify(JSON.parse(files.get(path)))));
    hints.push(`    <link rel="preload" as="fetch" href="./${path}" crossorigin="anonymous" />`);
  }
  const modules=staticDependencies(files,['src/main.js']);
  for(const path of modules){
    hints.push(`    <link rel="modulepreload" href="./${path}" />`);
  }
  const html=files.get('index.html').toString('utf8');
  files.set('index.html',Buffer.from(html.replace('</head>',hints.join('\n')+'\n</head>')));
  return modules;
}

export async function build({ sourceRoot = defaultRoot, config = null } = {}) {
  sourceRoot = resolve(sourceRoot);
  if(sourceRoot===resolve(defaultRoot)){
    await checkPracticeRelease();
    await verifyEducation(await verifyContext());
    await verifyPaths();
    await checkWorkshop();
    await checkPlacement();
    await checkLittle();
    await verifyPreservedEditions();
    await verifyCompanionEditions();
    const accepted=await acceptedContent(),actual=JSON.parse(await readFile(join(sourceRoot,'data/published/atlas.json'),'utf8'));
    if(contentHash(accepted)!==contentHash(actual))throw new Error('Published learning data is not the reviewed library.');
    const worlds=await acceptedBoards(actual.missions),published=JSON.parse(await readFile(join(sourceRoot,'data/published/boards.json'),'utf8'));
    if(contentHash(worlds)!==contentHash(published))throw new Error('Published boards are not reviewed.');
  }
  const destination = resolve(sourceRoot, 'dist');
  if (dirname(destination) !== sourceRoot || relative(sourceRoot, destination) !== 'dist') throw new Error('Unsafe build destination.');
  try { if ((await lstat(destination)).isSymbolicLink()) throw new Error('dist must not be a symbolic link.'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (!config) config = (await import(`${pathToFileURL(join(sourceRoot, 'public-config.js')).href}?build=${Date.now()}`)).cloudConfig;
  if (config?.enabled === true && !validCloudConfig(config)) throw new Error('Enabled cloud configuration must be complete and internally consistent before publishing.');
  const paths = [];
  for (const rootFile of ['index.html', '404.html', 'observatory.html', 'styles.css', 'atlas.css', 'public-config.js', 'sw.js', 'atlas.webmanifest']) {
    try {
      const info = await lstat(join(sourceRoot, rootFile));
      if (!info.isFile() || info.isSymbolicLink()) throw new Error(`Public root must be a regular file: ${rootFile}`);
      paths.push(rootFile);
    } catch (error) { if (error.code !== 'ENOENT' || ['index.html', 'styles.css', 'public-config.js', 'sw.js'].includes(rootFile)) throw error; }
  }
  for (const directory of ['src', 'assets', 'data/published']) {
    try {
      const parts = directory.split('/');
      for (let index = 1; index <= parts.length; index++) {
        if ((await lstat(join(sourceRoot, ...parts.slice(0, index)))).isSymbolicLink()) throw new Error(`Public parent must not be a symlink: ${directory}`);
      }
      const info = await lstat(join(sourceRoot, directory));
      if (!info.isDirectory() || info.isSymbolicLink()) throw new Error(`Public directory must not be a symlink: ${directory}`);
      paths.push(...await inventory(join(sourceRoot, directory), `${directory}/`));
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  const files = new Map();
  for (const path of paths.sort()) {
    if (!isPublicRelative(path)) throw new Error(`Unexpected file in a public input directory: ${path}`);
    const body = await readFile(join(sourceRoot, path));
    assertNoCredentials(path, body);
    if (path.endsWith('.json')) JSON.parse(body.toString('utf8'));
    files.set(path, body);
  }
  let previous = [];
  try { previous = await inventory(destination); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  for (const path of previous) if (!isPublicRelative(path)) throw new Error(`Unexpected file in dist: ${path}. Inspect it before building.`);
  // Immutable objects land first. The visible catalogue is a single release-bound file.
  if(files.has(anchor))throw new Error('Catalogue is generated from accepted receipts only');
  const published=sourceRoot===resolve(defaultRoot)?publication({directory:destination}):null;
  if(published){
    files.set(anchor,published.document);
    const packs=searchCatalogue(published,name=>JSON.parse(files.get('data/published/'+name+'.json')));
    const emit=(name,data)=>{
      const bytes=Buffer.from(JSON.stringify(data));
      const path='data/published/search/'+name+'-'+hash(bytes).slice(0,16)+'.json';
      files.set(path,bytes);
      return path;
    };
    const manifest=emit('routes',shardCatalogue(packs,emit));
    const json={},media={};
    for(const [path,bytes] of files){
      if(/^data\/published\/(fields|drills|reference|workshops|search)\//.test(path)&&path.endsWith('.json'))
        json[path]=[hash(bytes),bytes.length];
      if(path.startsWith('assets/')&&path.endsWith('.mp3'))media[path]=hash(bytes);
    }
    for(const [name,marker,index] of [['optional-index','optional files',json],['media-source','media digests',media]]){
      const path='src/'+name+'.js';
      files.set(path,Buffer.from(files.get(path).toString().replace('/* '+marker+' */ {}',JSON.stringify(index))));
    }
    const provider='src/search-provider.js';
    files.set(provider,Buffer.from(files.get(provider).toString().replace('/* release packs */ null',JSON.stringify(manifest))));
    const module='src/catalogue.js';
    files.set(module,Buffer.from(files.get(module).toString().replace('__ATLAS_CONTENT_DIGEST__',hash(published.document))));
  }
  if(published){
    // Keep the classic service worker self-contained and release-bound.
    // It uses exactly the same integrity and fallback policy as the page.
    const delivery=await transform(files.get('src/content-delivery.js').toString(),{
      format:'iife',globalName:'AtlasDelivery',minify:true,target:'es2022'
    });
    files.set('sw.js',Buffer.from(delivery.code+files.get('sw.js').toString()));
    await bundleModules(files);
  }
  bundleInterfaceStyles(files);
  const startup=published?prepareStartup(files):new Set();
  const releaseId = hash([...files].map(([path, body]) => `${path}:${hash(body)}`).join('\n')).slice(0, 20);
  for (const path of ['index.html', '404.html', 'observatory.html'].filter(path => files.has(path))) {
    let html = files.get(path).toString('utf8');
    html = html.replace(/<meta\s+[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/gi, '');
    const policy = contentSecurityPolicy(config).replaceAll('&', '&amp;').replaceAll('"', '&quot;');
    html = html.replace('</head>', `    <meta name="atlas-release" content="${releaseId}" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />\n  </head>`);
    files.set(path, Buffer.from(html));
  }
  files.set('sw.js', Buffer.from(files.get('sw.js').toString('utf8').replaceAll('__ATLAS_RELEASE_ID__', releaseId)));
  const js = [...files].filter(([path]) => path.endsWith('.js'));
  const report = {
    format: 'atlas-static-esm-v1', releaseId,
    ...(published?{catalogue:{head:published.head,...published.storage,questions:published.counters.total}}:{}),
    javascriptModules: js.length,
    startupModules: startup.size,
    startupJavascriptBytes: [...startup].reduce((total,path) => total + files.get(path).length, 0),
    javascriptBytes: js.reduce((total, [, body]) => total + body.length, 0),
    javascriptGzipBytes: js.reduce((total, [, body]) => total + gzipSync(body).length, 0),
    publishedPacks: [...files.keys()].filter(path => path.startsWith('data/published/') && path.endsWith('.json')).length,
    publicDirectories: ['src', 'assets', 'data/published'], stagingIncluded: false, cloudConfigured: config?.enabled === true,
  };
  files.set('build-report.json', Buffer.from(JSON.stringify(report, null, 2)));
  const collections=offlineCollections(files);
  // A running shell must be able to open every section after another
  // deployment. Keep modules lazy in the page, but install a matching copy
  // with the worker. Keep their pack memberships for download receipts.
  const cached = [...files].filter(([path]) => path !== 'sw.js').map(([path, body]) => {
    const groups=collections.get(path);
    const install=groups&&(path.endsWith('.js')||path===anchor||
      ['assets/atlas-scenes/topic-stamps.webp','assets/atlas-scenes/atlas-town.webp'].includes(path));
    return {path,bytes:body.length,sha256:hash(body),...(groups?{collections:groups}:{}),...(install?{install:true}:{})};
  });
  const bytes=entries=>entries.reduce((n,entry)=>n+entry.bytes,0);
  if (bytes(cached.filter(entry=>!entry.collections||entry.install))>6*1024*1024) throw new Error('Core offline shell exceeds 6 MiB. Move optional lessons out of startup.');
  if (bytes(cached)>112*1024*1024 || cached.length>2000) throw new Error('Offline library exceeds 112 MiB or 2,000 files.');
  files.set('offline-manifest.json', Buffer.from(JSON.stringify({ schemaVersion: 1, releaseId, files: cached }, null, 2)));

  await mkdir(destination, { recursive: true });
  for (const [path, body] of files) {
    await mkdir(dirname(join(destination, path)), { recursive: true });
    if(path===anchor)atomic(join(destination,path),body);
    else await writeFile(join(destination, path), body);
  }
  for (const path of previous.filter(path => !files.has(path)&&!published?.paths.has(path))) {
    const target = resolve(destination, path);
    if (!target.startsWith(destination + sep)) throw new Error('Unsafe stale output path.');
    await rm(target); // Individual verified generated files only; never recursive.
  }
  console.log(`Static release ${releaseId}: ${files.size} files, ${report.javascriptGzipBytes} gzip JavaScript bytes. Staging/private files excluded.`);
  return report;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await build();
