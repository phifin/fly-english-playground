import {project,mirrorBytes,libraryPath} from './content-delivery.js';

// JSON used before a service worker controls the reader (including browsers
// with service workers disabled). The build pins the table in a lazy module.
export async function optionalContent(input,options){
 const base=globalThis.document?.baseURI??globalThis.location?.href;
 if(!base||!base.startsWith(project)||globalThis.navigator?.serviceWorker?.controller)return fetch(input,options);
 const url=new URL(input,base);
 if(!url.href.startsWith(project))return fetch(input,options);
 const path=url.href.slice(project.length);
 const {objects}=await import('./optional-index.js');
 const object=objects[path];
 if(!object)return fetch(input,options);
 const [sha256,size]=object;
 options?.signal?.throwIfAborted();
 const target=libraryPath({path,sha256,collections:true});
 const data=await mirrorBytes(project,target,sha256,size);
 options?.signal?.throwIfAborted();
 if(!data||data.byteLength!==size)throw Error('Missing public lesson');
 return new Response(data,{headers:{'content-type':'application/json'}});
}
