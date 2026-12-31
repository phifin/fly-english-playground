// Static public files only. Private records live in IndexedDB, outside this cache.
const RELEASE_ID = '__ATLAS_RELEASE_ID__';
const SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = `atlas-static:${encodeURIComponent(SCOPE.pathname)}:`;
const CACHE_NAME = `${CACHE_PREFIX}${RELEASE_ID}`;
const MANIFEST_URL = new URL('offline-manifest.json', SCOPE).href;
let manifestPromise;
const COLLECTIONS=['lessons','exams','audio','stories','books','dictionary','workshops','paths','drills'];

function safePublicPath(path) {
  if (typeof path !== 'string' || path.includes('\\') || path.includes('?') || path.includes('#')
      || path.split('/').some(part => !part || part.startsWith('.'))) return false;
  return /^(index\.html|404\.html|observatory\.html|atlas\.webmanifest|styles\.css|atlas\.css|public-config\.js|build-report\.json)$/.test(path)
    || /^src\/[A-Za-z0-9_./-]+\.js$/.test(path)
    || /^assets\/[A-Za-z0-9_./-]+\.(css|svg|png|jpe?g|webp|avif|gif|ico|woff2|mp3|ogg|wav)$/.test(path)
    || /^data\/published\/[A-Za-z0-9_./-]+\.(json|mp3|ogg|wav)$/.test(path);
}

function installWithShell(entry) {
  // Recordings and reference volumes remain on demand, even with legacy
  // manifests that do not assign them to a downloadable collection.
  if (/^assets\/(listening|narration)\//.test(entry.path) || entry.path.startsWith('data/published/reference/')) return false;
  return !entry.collections || entry.install === true;
}

function validateManifest(manifest) {
  if (manifest?.schemaVersion !== 1 || manifest.releaseId !== RELEASE_ID
      || !Array.isArray(manifest.files) || manifest.files.length > 2000) throw new Error('Invalid offline manifest.');
  const seen = new Set();
  let bytes = 0, core = 0;
  for (const entry of manifest.files) {
    if (!safePublicPath(entry.path) || seen.has(entry.path) || !/^[a-f0-9]{64}$/.test(entry.sha256)
        || !Number.isSafeInteger(entry.bytes) || entry.bytes < 0) throw new Error('Invalid offline file.');
    if(entry.collections!==undefined&&(!Array.isArray(entry.collections)||!entry.collections.length||entry.collections.some(id=>!COLLECTIONS.includes(id))))throw new Error('Unknown offline collection.');
    seen.add(entry.path); bytes += entry.bytes; if (installWithShell(entry)) core += entry.bytes;
  }
  if (!seen.has('index.html') || bytes > 112 * 1024 * 1024 || core > 6 * 1024 * 1024) throw new Error('Offline shell is missing or exceeds its cache budget.');
  return {...manifest,byPath:new Map(manifest.files.map(entry=>[entry.path,entry]))};
}

async function matchesResource(response, entry) {
  if (!response.ok || response.type === 'opaque') return false;
  const buffer = await response.clone().arrayBuffer();
  if (buffer.byteLength !== entry.bytes) return false;
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
  return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('') === entry.sha256;
}

// A failed module can remain failed for this entire document in WebKit.
// Retry transient fetches here, before the response reaches the module loader.
async function downloadResource(entry, priority) {
  const options = { cache: 'no-store', credentials: 'omit', redirect: 'error' };
  if (priority) options.priority = priority;
  const download = () => fetch(new URL(entry.path, SCOPE).href, options);
  if (!entry.path.endsWith('.js')) return download();
  const response = await download().catch(() => null);
  if (response && response.status < 500) return response;
  await new Promise(resolve => setTimeout(resolve, 250));
  return download();
}

// The cache and audio range handler keep the original same-origin keys.
async function checkedResource(entry,priority){
  if(!installWithShell(entry)&&typeof AtlasDelivery!=='undefined'){
    const path=AtlasDelivery.libraryPath(entry);
    const data=await AtlasDelivery.mirrorBytes(SCOPE.href,path,entry.sha256,entry.bytes);
    if(data?.byteLength===entry.bytes){
      return new Response(data,{headers:{
        'Content-Type':entry.path.endsWith('.mp3')?'audio/mpeg':'application/json',
        'Content-Length':String(data.byteLength),'X-Content-Type-Options':'nosniff'
      }});
    }
  }
  const local=await downloadResource(entry,priority);
  if(!await matchesResource(local,entry))throw Error('Offline file failed integrity check: '+entry.path);
  return local;
}

function unavailable() {
  return new Response('This saved atlas release is temporarily unavailable. Close every atlas tab, then reopen while connected to install a complete update. Your learner progress is still stored separately.', {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(MANIFEST_URL, { cache: 'no-store', credentials: 'omit', redirect: 'error' });
    if (!response.ok) throw new Error('Offline manifest unavailable.');
    const manifest = validateManifest(await response.clone().json());
    const cache = await caches.open(CACHE_NAME);
    try {
      const prior=(await caches.keys()).filter(name=>name.startsWith(CACHE_PREFIX)&&name!==CACHE_NAME).reverse();
      // Index saved URLs once. An update on a device with no downloaded
      // books should not probe Cache Storage for hundreds of missing pages.
      const saved=new Map();
      for(const name of prior){
        const previous=await caches.open(name);
        for(const request of await previous.keys())if(!saved.has(request.url))saved.set(request.url,previous);
      }
      // Keep code for every entry screen in this release. Only three files
      // can be in flight, and all writes settle before a failed install exits.
      const queue=manifest.files.filter(entry=>installWithShell(entry)||saved.has(new URL(entry.path,SCOPE).href));
      let cursor=0,failure;
      async function installFiles(){
        while(!failure&&cursor<queue.length){
          const entry=queue[cursor++],url=new URL(entry.path,SCOPE).href;
          const previous=await saved.get(url)?.match(url);
          if(previous&&await matchesResource(previous,entry)){
            await cache.put(url,previous);
            continue;
          }
          if(!installWithShell(entry))continue;
          const resource=await checkedResource(entry,'low');
          await cache.put(url,resource);
        }
      }
      await Promise.all(Array.from({length:3},()=>installFiles().catch(error=>{failure=error;})));
      if(failure)throw failure;
      await cache.put(MANIFEST_URL, response);
    } catch (error) { await caches.delete(CACHE_NAME); throw error; }
    // No automatic skipWaiting: an update must not replace an active lesson.
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME) await caches.delete(name);
    await self.clients.claim();
  })());
});

// A waiting worker must not retire another tab's lesson files mid-exam.
// Ask on every attempt. No stored approvals and no learner data in messages.
function tabReady(client) {
  return new Promise(resolve => {
    const {port1, port2} = new MessageChannel();
    const finish = ready => { clearTimeout(timer); port1.close(); resolve(ready); };
    const timer = setTimeout(() => finish(false), 2200);
    port1.onmessage = event => finish(event.data === true);
    client.postMessage({type:'UPDATE_CHECK'}, [port2]);
  });
}
async function requestActivation(port) {
  try {
    const windows = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    const tabs = windows.filter(client => {
      const url = new URL(client.url);
      return url.origin === SCOPE.origin && [SCOPE.pathname, SCOPE.pathname+'index.html'].includes(url.pathname);
    });
    if (!(await Promise.all(tabs.map(tabReady))).every(Boolean)) {
      port.postMessage('busy');
      return;
    }
    await self.skipWaiting();
    port.postMessage('activating');
  } catch { port.postMessage('error'); }
  finally { port.close(); }
}

self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE' && event.ports?.[0]) {
    event.waitUntil(requestActivation(event.ports[0]));
    return;
  }
  const type=event.data?.type,port=event.ports?.[0];
  if(!port||!['COLLECTION_STATUS','DOWNLOAD_COLLECTION','SAVE_READER'].includes(type))return;
  event.waitUntil((async()=>{
    try{
      const manifest=await cachedManifest(),cache=await caches.open(CACHE_NAME);
      if(type==='DOWNLOAD_COLLECTION'||type==='SAVE_READER'){
        const reader=type==='SAVE_READER';
        const id=reader?'paths':event.data.collection;if(!COLLECTIONS.includes(id))throw Error('Unknown collection.');
        const files=manifest.files.filter(f=>f.collections?.includes(id)&&(!reader||f.path.endsWith('.js')));
        if(reader&&(!files.length||event.data.release!==RELEASE_ID))throw Error('Missing reader for this release.');
        let saved=0,cursor=0,failed=false;
        const download=async()=>{
         while(cursor<files.length&&!failed){
          const file=files[cursor++];
          const url=new URL(file.path,SCOPE).href;
          if(!await cache.match(url)){
            const response=await checkedResource(file);
            await cache.put(url,response);
          }
          port.postMessage({progress:{saved:++saved,total:files.length}});
         }
        };
        // Only these small, bounded text packs download in parallel. Drain
        // in-flight requests before the learner can resume a failed job.
        await Promise.all(Array.from({length:reader||id==='drills'?3:1},()=>download().catch(()=>{failed=true;})));
        if(failed)throw Error('Collection download interrupted.');
        if(reader){port.postMessage({ready:true});return;}
      }
      const saved=new Set((await cache.keys()).map(r=>r.url));
      const rows=COLLECTIONS.map(id=>{
        const entries=manifest.files.filter(f=>f.collections?.includes(id));
        const pending=entries.filter(f=>!saved.has(new URL(f.path,SCOPE).href));
        return {id,total:entries.length,saved:entries.length-pending.length,remaining:pending.reduce((n,f)=>n+f.bytes,0),ready:entries.length>0&&!pending.length};
      });
      port.postMessage({rows});
    }catch{port.postMessage({error:true});}
    finally{port.close();}
  })());
});

// Startup requests arrive together. Reuse the handle, never the responses.
let cacheHandle;
function releaseCache() {
  return cacheHandle ??= caches.open(CACHE_NAME).catch(error => { cacheHandle = null; throw error; });
}
async function cachedManifest() {
  if (!manifestPromise) manifestPromise = (async () => {
    const cache = await releaseCache();
    const response = await cache.match(MANIFEST_URL);
    if (!response) throw new Error('Offline manifest is not cached.');
    return validateManifest(await response.json());
  })().catch(error => { manifestPromise = null; throw error; });
  return manifestPromise;
}

// Some mobile media players request byte ranges even for a short recording.
async function serveMedia(resource, range, bytes) {
  if (!range) return resource;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return resource;
  const start = match[1] ? Number(match[1]) : Math.max(0, bytes - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(bytes - 1, Number(match[2])) : bytes - 1;
  if (!Number.isSafeInteger(start) || start < 0 || start > end || start >= bytes)
    return new Response(null, {status:416, headers:{'Content-Range':'bytes */'+bytes}});
  const data = await resource.arrayBuffer();
  return new Response(data.slice(start,end+1), {status:206, headers:{
    'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
    'Content-Range':'bytes '+start+'-'+end+'/'+bytes
  }});
}
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || request.headers.has('authorization') || url.origin !== SCOPE.origin
      || !url.pathname.startsWith(SCOPE.pathname) || url.search) return;
  const path = url.pathname.slice(SCOPE.pathname.length) || 'index.html';
  if (!safePublicPath(path)) return;
  event.respondWith((async () => {
    try {
      const manifest = await cachedManifest();
      const entry = manifest.byPath.get(path);
      if (!entry) return fetch(request);
      const cache = await releaseCache();
      const cached = await cache.match(new URL(path, SCOPE).href);
      const range = path.startsWith('assets/') && path.endsWith('.mp3') ? request.headers.get('range') : null;
      if (cached) return serveMedia(cached,range,entry.bytes);
      // A partial cache loss must never combine this release's shell with a
      // newer deployment's modules or content. Recover only the exact file.
      const resource = await checkedResource(entry);
      try { await cache.put(new URL(path, SCOPE).href, resource.clone()); } catch { /* A verified response still works when device caching is full. */ }
      return serveMedia(resource,range,entry.bytes);
    } catch { return unavailable(); }
    // There is deliberately no HTML fallback for missing JSON, JS, auth, or URLs.
  })());
});
