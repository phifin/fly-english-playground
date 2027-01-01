import {indexLessons,suggestions} from '../src/search-index.js';

// A track keeps its type aliases alongside its papers. Other collections
// retain editorial order inside bounded blocks, including repeated labels.
export function shardCatalogue(packs,emit){
 const blocks=[],routes=Object.create(null),quick=Object.create(null),indexes=[],owners=new Map();
 function add(name,groups){
  if(!groups.length)return;
  const id=blocks.length;
  const index=indexLessons(groups);
  const path=emit(name,groups);
  blocks.push([name,path,[...new Set(groups.map(g=>g.tag))],[...new Set(groups.map(g=>g.kind))]]);
  indexes.push(index);
  for(const {hit} of index.rows)owners.set(hit,id);
  const prefixes=new Set();
  for(const word of index.vocabulary)
   for(let n=1;n<=Math.min(4,word.length);n++)prefixes.add(word.slice(0,n));
  for(const key of prefixes)(routes[key]??=[]).push(id);
 }
 for(const [name,groups] of Object.entries(packs)){
  if(name==='exams'){
   for(const tag of new Set(groups.map(g=>g.tag)))add(name,groups.filter(g=>g.tag===tag));
   continue;
  }
  let block=[],size=0;
  for(const group of groups){
   let current;
   for(const row of group.rows){
    const bytes=Buffer.byteLength(JSON.stringify(row))+1;
    if(size&&size+bytes>72000){add(name,block);block=[];size=0;current=null;}
    if(!current){
     current={...group,rows:[]};
     size+=Buffer.byteLength(JSON.stringify(current));
     block.push(current);
    }
    current.rows.push(row);size+=bytes;
   }
  }
  add(name,block);
 }
 // Common short global searches would otherwise download almost
 // everything. Keep only the addresses needed for the actual top seven.
 for(const [key,ids] of Object.entries(routes)){
  if(ids.length<=3)continue;
  const best=suggestions(ids.map(i=>indexes[i]),key);
  quick[key]=[...new Set(best.map(hit=>owners.get(hit)))].sort((a,b)=>a-b);
 }
 return {blocks,routes,quick};
}
