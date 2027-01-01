import {project,mirrorBytes,sha256 as digest} from './content-delivery.js';
// Only public bytes enter these caches. A new shell binds a new directory hash.
// A book's address, unlike a release number, survives unrelated changes.
const release='__ATLAS_CONTENT_DIGEST__';
const root='./data/published/catalogue.json';
const inflight=new Map(),memory=new Map();
let directory,manifests=new Map(),budget=Promise.resolve();
const hex=/^[a-f0-9]{64}$/;
const urlFor=(sha,type='bin')=>{
 if(!hex.test(sha))throw Error('Invalid volume address');
 return './volumes/'+sha.slice(0,2)+'/'+sha+'.'+type;
};
const cacheName=()=>`atlas-books:${new URL('.',document.baseURI).pathname}`;
const sizes=[24*1024*1024,48*1024*1024];
async function shelf(pinned=false){return caches.open(cacheName()+(pinned?'saved':'recent'));}
// Keep sizes across writes. Reconcile keys with other tabs and quota eviction,
// but never reopen every cached response for each additional book.
const tables=[new Map(),new Map()];
async function store(url,bytes,pin){
 const cache=await shelf(pin),weights=tables[Number(pin)];
 if(await cache.match(url))return true;
 const keys=await cache.keys(),limit=sizes[Number(pin)];
 let total=bytes.byteLength;
 const live=new Set(keys.map(key=>key.url));
 for(const key of weights.keys())if(!live.has(key))weights.delete(key);
 for(const key of keys){
  if(!weights.has(key.url))weights.set(key.url,Number((await cache.match(key))?.headers.get('content-length')??0));
  total+=weights.get(key.url);
 }
 if(pin&&total>limit)return false;
 while(keys.length&&(total>limit||keys.length>=(pin?512:160))){
  if(pin)return false;
  const drop=keys.shift();
  total-=weights.get(drop.url);
  weights.delete(drop.url);
  await cache.delete(drop);
 }
 await cache.put(url,new Response(bytes,{headers:{'content-length':String(bytes.byteLength)}}));
 weights.set(url,bytes.byteLength);
 return true;
}
function persist(key,bytes,pin){
 budget=budget.catch(()=>false).then(()=>store(key,bytes,pin)).catch(()=>false);
 return budget;
}
async function checked(path,sha,max){
 const url=cacheKey(path,sha);
 for(const pin of [true,false])try{
  const cache=await shelf(pin),cached=await cache.match(url);
  if(!cached)continue;
  const data=await cached.arrayBuffer();
  if(data.byteLength<=max&&await digest(data)===sha)return data;
  await cache.delete(url);
 }catch{/* Cache storage is optional. */}
 if(path!==root&&new URL('.',document.baseURI).href===project){
  const data=await mirrorBytes(project,path.slice(2),sha,max);
  if(!data)throw Error('Book not downloaded');
  void persist(url,data,false);return data;
 }
 let error;
 for(let trial=0;trial<2;trial++){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),trial?11500:7000);
  try{
   const response=await fetch(path,{signal:controller.signal,credentials:'omit',redirect:'error',cache:'no-store'});
   if(!response.ok||Number(response.headers.get('Content-Length'))>max)throw Error('Volume unavailable');
   const data=await response.arrayBuffer();
   if(data.byteLength>max||hex.test(sha)&&await digest(data)!==sha)throw Error('Edition mismatch');
   if(hex.test(sha))void persist(url,data,false);
   return data;
  }catch(e){error=e;if(!navigator.onLine)break;}
  finally{clearTimeout(timeout);}
 }
 throw error;
}
const cacheKey=(path,sha)=>new URL(path+(path===root?'?edition='+sha:''),document.baseURI).href;
async function get(sha,type='bin'){
 const key=type+sha;
 if(!inflight.has(key)){
  const path=type==='root'?root:urlFor(sha,type);
  inflight.set(key,checked(path,sha,type==='mp3'?2097152:524288).finally(()=>inflight.delete(key)));
 }
 return inflight.get(key);
}
const decoding=new Map();
const reader=globalThis.document?.getElementById?.('app');
if(reader)watchBooks(reader);
export async function volume(sha){
 if(memory.has(sha)){
  const hit=memory.get(sha);
  memory.delete(sha);memory.set(sha,hit);
  return hit;
 }
 if(!decoding.has(sha))decoding.set(sha,unpack(sha).finally(()=>decoding.delete(sha)));
 return decoding.get(sha);
}
async function unpack(sha){
 const data=await get(sha);
 const inflated=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
 const bytes=await new Response(inflated).arrayBuffer();
 if(bytes.byteLength>2097152)throw Error('Oversize book');
 const value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 if(memory.size>=6)memory.delete(memory.keys().next().value);
 memory.set(sha,value);
 return value;
}
export async function directoryInfo(){
 if(!directory){
  const data=await get(release,'root');
  const index=JSON.parse(new TextDecoder().decode(data));
  if(index.schema!==1||!hex.test(index.head))throw Error('Unsupported catalogue');
  directory=index;
 }
 return directory;
}
export async function catalogue(kind='paper'){
 const info=await directoryInfo();
 if(!manifests.has(kind)){
  const pages=await Promise.all(info.directory[kind].map(volume));
  manifests.set(kind,pages.flat());
 }
 return {entries:manifests.get(kind),extracts:info.extracts,counters:info.counters};
}
export async function material(entry){
 const rows=await volume(entry.volume);
 const row=rows.find(r=>r.id===entry.id&&r.version===entry.version&&r.kind===entry.kind);
 if(!row)throw Error('Unavailable edition');
 return row;
}
export async function recorded(sha){return new Blob([await get(sha,'mp3')],{type:'audio/mpeg'});}
export async function referenceBooks(subject){return volume(subject.volumes);}
export async function readExcerpts(sha,signals){
 const [rows,lex]=await Promise.all([volume(sha),volume(signals)]);
 return {rows,signals:new Map(lex.map(x=>[x[0],x]))};
}
// The learner may reach a book before the first service worker takes control.
// Confirm its optional JS dependencies as well as the content itself.
async function readerReady(){
 if(!navigator.serviceWorker)return false;
 const {port1,port2}=new MessageChannel();
 return new Promise(resolve=>{
  const finish=value=>{clearTimeout(timer);port1.close();resolve(value);};
  const timer=setTimeout(()=>finish(false),45000);
  port1.onmessage=({data})=>{if(!data.progress)finish(data.ready===true);};
  navigator.serviceWorker.ready.then(({active})=>{
   if(!active)return finish(false);
   active.postMessage({type:'SAVE_READER',release:document.querySelector('meta[name=atlas-release]')?.content},[port2]);
  }).catch(()=>finish(false));
 });
}
export async function downloadBooks(kind,hashes,audio){
 if(!await readerReady())return false;
 const info=await directoryInfo();
 for(const sha of new Set([release,...info.directory.lesson,...(info.directory[kind]??[]),...hashes,...(audio?[audio]:[])])){
  const type=sha===release?'root':sha===audio?'mp3':'bin';
  const key=cacheKey(type==='root'?root:urlFor(sha,type),sha);
  const data=await get(sha,type);
  if(!await persist(key,data,true))return false;
 }
 return true;
}
export async function clearDownloads(){await budget;await caches.delete(cacheName()+'saved');}


// Only warm a specific public text volume after sustained user intent.
// The same promise is consumed by an immediate click. No grading, audio,
// learner events or checkpoint fetches are triggered here.
export function watchBooks(root){
 let timer,last,active=false;
 const allowed=()=>!document.hidden&&navigator.onLine!==false&&
  document.documentElement.dataset.quality!=='eco'&&!navigator.connection?.saveData&&
  !/2g|3g/.test(navigator.connection?.effectiveType);
 function consider(event){
  const button=event.target.closest?.('[data-warm-book]');
  if(button===last)return;
  clearTimeout(timer);
  last=button;
  if(!button||active||!allowed())return;
  const sha=button.dataset.warmBook;
  if(!hex.test(sha)||memory.has(sha))return;
  timer=setTimeout(async()=>{
   if(active||!allowed()||!button.isConnected||!button.matches(':hover,:focus-visible'))return;
   active=true;
   try{await volume(sha);}catch{/* An explicit open can retry. */}finally{active=false;}
  },180);
 }
 function cancel(event){
  if(!last||last.contains(event.relatedTarget))return;
  clearTimeout(timer);last=null;
 }
 root.addEventListener('pointerover',event=>{if(event.pointerType==='mouse')consider(event);});
 root.addEventListener('focusin',consider);
 root.addEventListener('pointerout',cancel);
 root.addEventListener('focusout',cancel);
}
