// A plain preview must stay local. This explicit smoke test uses the public
// origin and real Cloudflare responses, with an optional local Pages fixture.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {site,worker,backup} from '../src/content-delivery.js';

const base=site+'/fly-english-playground/';
const preview=process.argv.includes('--preview');
const {chromium}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)));
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true});

async function probe(corrupt){
 const context=await browser.newContext({serviceWorkers:'block'});
 try{
  // Isolate the actual reader and the release CSP from unrelated page prefetches.
  const index=preview?await readFile('dist/index.html','utf8'):await (await context.request.get(base)).text();
  const policy=index.match(/<meta http-equiv="Content-Security-Policy"[^>]+>/i)?.[0];
  assert.ok(policy?.includes(worker),'The release must permit the public host');
  if(preview)await context.route(base+'**',route=>{
   const path=route.request().url().slice(base.length);
   if(!/^(src\/(catalogue|shared-[a-zA-Z0-9]+)\.js|data\/published\/catalogue\.json|volumes\/[0-9a-f]{2}\/[0-9a-f]{64}\.(bin|mp3))$/.test(path))return route.abort();
   return route.fulfill({path:'dist/'+path});
  });
  await context.route(base,route=>route.fulfill({contentType:'text/html',body:'<!doctype html>'+policy+'<title>Atlas</title>'}));
  if(corrupt)await context.route(worker+'/**',route=>route.fulfill({
   status:200,body:'wrong edition',headers:{'access-control-allow-origin':site}
  }));
  const page=await context.newPage();
  const requests=[];
  page.on('request',r=>{if(r.url().includes('/volumes/'))requests.push(r.url());});
  await page.goto(base);
  const read=()=>page.evaluate(async()=>{
   const {catalogue,material,recorded}=await import('./src/catalogue.js');
   const [paper,listening]=await Promise.all(['paper','listening'].map(async kind=>{
    const {entries}=await catalogue(kind);
    return material(entries.find(row=>row.active));
   }));
   const audio=await recorded(listening.body.audio);
   return {paper:paper.id,listening:listening.id,bytes:audio.size};
  });
  const start=performance.now();
  const cold=await read();
  const elapsed=Math.round(performance.now()-start);
  assert.ok(cold.paper&&cold.listening&&cold.bytes>0);
  assert.equal(requests.filter(url=>url.startsWith(base)).length,0,'No books are served from the frontend');
  const primary=requests.filter(url=>url.startsWith(worker+'/'));
  const fallback=requests.filter(url=>url.startsWith(backup+'/'));
  const used=corrupt?fallback:primary;
  assert.ok(used.some(url=>url.endsWith('.mp3'))&&used.some(url=>url.endsWith('.bin')));
  if(corrupt)assert.ok(primary.length>0&&primary.length<used.length,'Back off after the first failed reads');
  else assert.ok(primary.length>=fallback.length,'Use Cloudflare first');
  // Allow the serialized Cache Storage writes to finish. A new document drops
  // the in-memory reader, so a second read must use the saved bytes.
  await page.waitForFunction(async count=>{
   const recent=await caches.open('atlas-books:'+location.pathname+'recent');
   return (await recent.keys()).length>=count+1;
  },new Set(used).size);
  requests.length=0;
  await context.route('**/volumes/**',route=>route.abort());
  await page.reload();
  assert.deepEqual(await read(),cold);
  assert.equal(requests.length,0);
  console.log({corrupt,primary:primary.length,fallback:fallback.length,elapsedMs:elapsed,recordingBytes:cold.bytes,cache:'hit'});
  return cold;
 }finally{await context.close();}
}
try{
 const primary=await probe(false);
 assert.deepEqual(await probe(true),primary);
}finally{await browser.close();}
