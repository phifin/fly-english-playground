import http from 'node:http';
import {readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import { readFile, lstat, realpath, mkdtemp, rm, writeFile, mkdir } from 'node:fs/promises';
import { resolve, extname, sep, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { contentTypes, isPublicRelative, contentSecurityPolicy } from './public-files.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
export function normalizeBasePath(value = '/') {
  if (typeof value !== 'string' || !/^(?:\/[A-Za-z0-9_-]+)*\/$/.test(value)) {
    throw new Error('ATLAS_BASE_PATH must be a clean absolute directory path ending with /.');
  }
  return value;
}
export function publicPath(pathname, directory = root) {
  let path;
  try { path = decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html'; } catch { return null; }
  if (!isPublicRelative(path)) return null;
  const target = resolve(directory, path);
  return target.startsWith(resolve(directory) + sep) ? target : null;
}

export async function startServer({ directory = process.argv.includes('--dist') ? resolve(root, 'dist') : root, port = Number(process.env.PORT || 4173), host = '127.0.0.1', basePath = process.env.ATLAS_BASE_PATH || '/' } = {}) {
  basePath = normalizeBasePath(basePath);
  directory = await realpath(resolve(directory));
  const config = (await import(`${pathToFileURL(resolve(directory, 'public-config.js')).href}?serve=${Date.now()}`)).cloudConfig;
  const policy = contentSecurityPolicy(config, { header: true });
  // Materialise just the generated catalogue for a source preview, once per
  // server. Never expose source receipts or write generated data to the repo.
  let preview,temp;
  async function preparePreview(){
    const {publication}=await import('./catalogue/publish.mjs');
    const {searchCatalogue}=await import('./search-catalogue.mjs');
    temp=await realpath(await mkdtemp(resolve(tmpdir(),'atlas-preview-')));
    const published=publication({directory:temp});
    const packs=searchCatalogue(published,key=>JSON.parse(readFileSync(resolve(root,'data/published/'+key+'.json'))));
    await mkdir(resolve(temp,'data/published/search'),{recursive:true});
    await mkdir(resolve(temp,'src'));
    await writeFile(resolve(temp,'data/published/catalogue.json'),published.document);
    for(const [name,pack] of Object.entries(packs))await writeFile(resolve(temp,'data/published/search/'+name+'.json'),JSON.stringify(pack));
    const source=await readFile(resolve(root,'src/catalogue.js'),'utf8');
    const digest=createHash('sha256').update(published.document).digest('hex');
    await writeFile(resolve(temp,'src/catalogue.js'),source.replace('__ATLAS_CONTENT_DIGEST__',digest));
    return temp;
  }
  const server = http.createServer(async (request, response) => {
    let url;
    try { url = new URL(request.url, 'http://127.0.0.1'); }
    catch { response.writeHead(400); response.end('Bad request'); return; }
    const pathname = url.pathname;
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(404); response.end('Not found'); return; }
    if (basePath !== '/' && pathname === basePath.slice(0, -1)) {
      response.writeHead(308, { Location: basePath + url.search }); response.end(); return;
    }
    if (!pathname.startsWith(basePath)) { response.writeHead(404); response.end('Not found'); return; }
    let target = publicPath(pathname.slice(basePath.length), directory);
    if (!target) { response.writeHead(404); response.end('Not found'); return; }
    try {
      const path=relative(directory,target).split(sep).join('/');
      let tree=directory;
      if(directory===resolve(root)&&(path==='src/catalogue.js'||path==='data/published/catalogue.json'||path.startsWith('data/published/search/')||path.startsWith('volumes/'))){
        tree=await (preview??=preparePreview());
        target=resolve(tree,path);
      }
      const actual = await realpath(target);
      if (!actual.startsWith(tree + sep) || !isPublicRelative(relative(tree, actual).split(sep).join('/'))
          || (await lstat(target)).isSymbolicLink() || !(await lstat(actual)).isFile()) throw new Error('Not a public file');
      const body = await readFile(actual), type = contentTypes[extname(target).toLowerCase()];
      const headers = {
        'Content-Type': type, 'Content-Length': body.length, 'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': policy,
      };
      if (type.startsWith('audio/')) {
        headers['Accept-Ranges'] = 'bytes';
        const match = request.method === 'GET' && /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? '');
        if (match && (match[1] || match[2])) {
          const start = match[1] ? Number(match[1]) : Math.max(0, body.length - Number(match[2]));
          const end = match[1] && match[2] ? Math.min(body.length - 1, Number(match[2])) : body.length - 1;
          if (!Number.isSafeInteger(start) || start > end) {
            response.writeHead(416, {...headers, 'Content-Range': 'bytes */' + body.length, 'Content-Length': 0});
            response.end(); return;
          }
          response.writeHead(206, {...headers, 'Content-Range': `bytes ${start}-${end}/${body.length}`, 'Content-Length': end - start + 1});
          response.end(body.subarray(start, end + 1)); return;
        }
      }
      response.writeHead(200, headers);
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch { response.writeHead(404); response.end('Not found'); }
  });
  await new Promise((resolveReady, reject) => { server.once('error', reject); server.listen(port, host, resolveReady); });
  console.log(`The Unfolding Atlas · http://${host}:${server.address().port}${basePath}${relative(root, directory) === 'dist' ? ' · built release' : ''}`);
  server.once('close',()=>{if(temp)void rm(temp,{recursive:true,force:true});});
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = await startServer();
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
}
