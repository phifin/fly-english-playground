import {optionalContent} from './optional-content.js';
import {indexLessons,suggestions,normalize} from './search-index.js';

// The build substitutes content-addressed paths. Source previews use the same
// generator through the local development server.
const published=/* release packs */ null;
const packs= Object.fromEntries(['exams','study','books','context','drills','fields']
 .map(name=>[name,'data/published/search/'+name+'.json']));
const pending=new Map();
function load(file){
 if(!pending.has(file)){
  const path=new URL('../'+file,import.meta.url);
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  const request=optionalContent(path,{signal:controller.signal,credentials:'omit'})
   .then(response=>{
    if(!response.ok)throw Error('Unavailable search catalogue');
    return response.json();
   }).then(data=>file===published?data:indexLessons(data))
   .catch(error=>{pending.delete(file);throw error;}).finally(()=>clearTimeout(timeout));
  pending.set(file,request);
 }
 return pending.get(file);
}

export function selectedBlocks({blocks,routes,quick},phrase,scope){
 const terms=[...new Set(phrase.split(' ').map(t=>t.slice(0,4)))];
 const lists=terms.map(t=>Object.hasOwn(routes,t)?routes[t]:[]).sort((a,b)=>a.length-b.length);
 const best=!Object.keys(scope).length&&Object.hasOwn(quick,phrase)?quick[phrase]:null;
 const ids=best??lists[0].filter(id=>lists.every(list=>list.includes(id)));
 return ids.filter(id=>{
  const [pack,,tags,kinds]=blocks[id];
  return (!scope.pack||pack===scope.pack)&&(!scope.tag||tags.includes(scope.tag))
   &&(!scope.kinds||kinds.some(k=>scope.kinds.includes(k)));
 }).map(id=>blocks[id][1]);
}

let sequence=0;
export async function lookup({query,scope={}}){
 const id=++sequence;
 const phrase=normalize(query);
 const router=published&&await load(published);
 const empty={items:[],partial:false,failed:false};
 if(!phrase||id!==sequence)return empty;
 const selected=router?selectedBlocks(router,phrase,scope):scope.pack?[packs[scope.pack]]:Object.values(packs);
 if(!selected.length)return empty;
 const indexes=[];
 let cursor=0;
 async function read(){
  while(cursor<selected.length&&id===sequence){
   const n=cursor++;
   try{indexes[n]=await load(selected[n]);}catch{/* Report partial results below. */}
  }
 }
 await Promise.all(Array.from({length:Math.min(4,selected.length)},read));
 if(id!==sequence)return empty;
 const ready=indexes.filter(Boolean);
 return {items:suggestions(ready,query,scope),partial:ready.length!==selected.length,failed:!ready.length};
}
