// Public, immutable objects only. The application, its edition and all learner
// records stay on the original origin. A preview never contacts production.
export const site='https://phifin.github.io';
export const worker='https://atlas-content.nhuphivo.workers.dev';
export const backup="https://raw.githubusercontent.com/phifin/fly-english-playground/atlas-content";
export const project=site+'/fly-english-playground/';
const digest=/^[a-f0-9]{64}$/;

export function libraryPath(entry){
 if(!entry.collections||entry.install||!digest.test(entry.sha256))return;
 if(/^data\/published\/.+\.json$/.test(entry.path))return 'library/'+entry.sha256+'.json';
 if(/^(assets|data\/published)\/.+\.mp3$/.test(entry.path))return 'library/'+entry.sha256+'.mp3';
}

export async function sha256(bytes){
 const result=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(result),v=>v.toString(16).padStart(2,'0')).join('');
}

// Read the body with an upper bound even when transfer encoding hides its length.
async function readBytes(response,limit){
 if(response.status!==200||!response.body||Number(response.headers.get('content-length'))>limit)
  throw Error('Unavailable public content');
 const reader=response.body.getReader();
 const parts=[];
 let total=0;
 for(;;){
  const {value,done}=await reader.read();
  if(done)break;
  total+=value.byteLength;
  if(total>limit)throw Error('Oversize public content');
  parts.push(value);
 }
 if(parts.length===1&&parts[0].buffer.byteLength===total)return parts[0].buffer;
 const bytes=new Uint8Array(total);
 let offset=0;
 for(const part of parts){bytes.set(part,offset);offset+=part.byteLength;}
 return bytes.buffer;
}

const cooldown=new Map();
const pending=new Map();
async function readObject(host,path,hash,limit,race){
 const controller=new AbortController();
 const stop=()=>controller.abort();
 race.addEventListener('abort',stop,{once:true});
 const timer=setTimeout(stop,limit>1048576?10000:6000);
 try{
  const response=await fetch(host+'/'+path,{
   credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal
  });
  const data=await readBytes(response,limit);
  if(await sha256(data)!==hash)throw Error('Wrong public edition');
  cooldown.delete(host);
  return data;
 }catch(error){
  if(!race.aborted)cooldown.set(host,Date.now()+30000);
  throw error;
 }finally{clearTimeout(timer);stop();}
}

// A fast primary costs one request. A hanging primary must not hold up an
// entire lesson. The first *verified* response wins, never simply the fastest.
async function resolveObject(path,hash,limit){
 const race=new AbortController();
 const read=host=>readObject(host,path,hash,limit,race.signal);
 const ready=host=>!(Date.now()<cooldown.get(host));
 let timer;
 try{
  if(!ready(worker)&&ready(backup))return await read(backup).catch(()=>read(worker));
  if(!ready(backup))return await read(worker).catch(()=>read(backup));
  let release;
  const delay=new Promise(resolve=>{release=resolve;});
  const primary=read(worker).catch(error=>{release();throw error;});
  timer=setTimeout(release,globalThis.navigator?.connection?.saveData?6500:1200);
  return await Promise.any([primary,delay.then(()=>read(backup))]);
 }finally{clearTimeout(timer);race.abort();}
}

export async function mirrorBytes(base,path,hash,limit){
 if(base!==project||!path||globalThis.navigator?.onLine===false)return;
 if(!digest.test(hash)||![
  'volumes/'+hash.slice(0,2)+'/'+hash+'.bin','volumes/'+hash.slice(0,2)+'/'+hash+'.mp3',
  'library/'+hash+'.json','library/'+hash+'.mp3'
 ].includes(path))return;
 if(!pending.has(path)){
  pending.set(path,resolveObject(path,hash,limit).finally(()=>pending.delete(path)));
 }
 const data=await pending.get(path);
 if(data.byteLength>limit)throw Error('Size mismatch');
 return data;
}
