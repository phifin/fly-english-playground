import {backup,project,worker,libraryPath} from '../src/content-delivery.js';

// Browser assertions operate on logical paths even before the service worker
// takes control. Both physical copies must obey the same loading tests.
let inventory;
export async function assetNames(base){
 if(String(base)!==project)return url=>String(url);
 inventory??=fetch(project+'offline-manifest.json').then(r=>r.json()).then(({files})=>{
  const aliases=new Map();
  for(const entry of files){
   const path=libraryPath(entry);
   if(path)for(const host of [worker,backup])aliases.set(host+'/'+path,project+entry.path);
  }
  return aliases;
 });
 const aliases=await inventory;
 return url=>aliases.get(String(url))??String(url);
}
