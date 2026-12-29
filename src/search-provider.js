import {indexLessons,suggestions} from './search-index.js';

// The build substitutes content-addressed paths. Source previews use the same
// generator through the local development server.
const published=/* release packs */ null;
const packs=published ?? Object.fromEntries(['exams','study','books','context','drills','fields']
 .map(name=>[name,'data/published/search/'+name+'.json']));
const pending=new Map();
function load(name){
 if(!pending.has(name)){
  const path=new URL('../'+packs[name],import.meta.url);
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  pending.set(name,fetch(path,{signal:controller.signal,credentials:'omit'})
   .then(response=>{
    if(!response.ok)throw Error('Unavailable search catalogue');
    return response.json();
   }).then(indexLessons).catch(error=>{pending.delete(name);throw error;}).finally(()=>clearTimeout(timeout)));
 }
 return pending.get(name);
}

export async function lookup({query,scope}){
 const selected=scope.pack?[scope.pack]:Object.keys(packs);
 const loaded=await Promise.allSettled(selected.map(load));
 const indexes=loaded.filter(r=>r.status==='fulfilled').map(r=>r.value);
 return {items:suggestions(indexes,query,scope),partial:indexes.length!==selected.length,failed:!indexes.length};
}
