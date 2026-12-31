// Public, immutable objects only. The application, its edition and all learner
// records stay on the original origin. A preview never contacts production.
export const site='https://phifin.github.io';
export const worker='https://atlas-content.nhuphivo.workers.dev';
const project=site+'/fly-english-playground/';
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

let retryAt=0;
export async function mirrorBytes(base,path,hash,limit){
 if(base!==project||!path||Date.now()<retryAt||globalThis.navigator?.onLine===false)return;
 if(!digest.test(hash)||![
  'volumes/'+hash.slice(0,2)+'/'+hash+'.bin','volumes/'+hash.slice(0,2)+'/'+hash+'.mp3',
  'library/'+hash+'.json','library/'+hash+'.mp3'
 ].includes(path))return;
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),limit>1048576?5500:3000);
 try{
  const response=await fetch(worker+'/'+path,{
   credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal
  });
  const data=await readBytes(response,limit);
  if(await sha256(data)!==hash)throw Error('Wrong public edition');
  return data;
 }catch{
  // A blocked host should cost at most one timeout per reader during a download.
  controller.abort();
  retryAt=Date.now()+60000;
 }finally{clearTimeout(timer);}
}
