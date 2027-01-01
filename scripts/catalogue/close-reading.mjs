// Build a frozen set of *new* gaps from reviewed excerpts, without duplicating
// the passages or changing the positions of any historical round.
import {gunzipSync} from 'node:zlib';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {targets,closeModes} from '../../src/close-reading.js';
import {editionRows,roundCount} from '../../src/extract-tasks.js';
import {readBook} from './volumes.mjs';
import {root,read,hash,assemble} from './register.mjs';

const ruleHash=()=>hash(readFileSync(new URL('../../src/close-reading.js',import.meta.url)));
const path='close-reading/recall-v1.json';
const sourceIds=['encyclopedia-nov23-r2','brief-nov23-r2'];
export function edition(base,archives){
 if(!archives.some(a=>sourceIds.includes(a.id)))return;
 const data=read(base,path);
 assert.equal(hash(data),'7786a7925ca276bfbb566f21bbabab6b41f473ff3873680ea48c16507340cdb4','Modified gap edition');
 const meta=JSON.parse(data);
 assert.equal(meta.rules,ruleHash(),'The word selection algorithm has changed. Issue a new edition.');
 for(const a of archives)if(sourceIds.includes(a.id)){
  assert.equal(meta.origins[a.id],hash(JSON.stringify(a)),'Changed source or omissions');
 }
 return meta;
}
export function compile(base,archives){
 const frequency=new Map(),books={},origins={},modes={};
 let count=0,rounds=0;
 function visit(fn){
  for(const id of sourceIds){
   const a=archives.find(r=>r.id===id);
   assert.ok(a);
   origins[id]=hash(JSON.stringify(a));
   for(const [sha,,n,,omit] of a.books){
    const rows=editionRows(JSON.parse(gunzipSync(readBook(base,sha))),omit);
    assert.equal(rows.length,n);
    fn(sha,rows);
   }
  }
 }
 visit((sha,rows)=>{
  for(const row of rows)targets(row,(_,i,k)=>frequency.set(k,1+(frequency.get(k)??0)));
 });
 // Rare or isolated spellings are poor models for self-study.
 const vocabulary=[...frequency].filter(([,n])=>n>=15).map(([w])=>w).sort();
 const allowed=new Set(vocabulary);
 visit((sha,rows)=>{
  const counts={};
  assert(!books[sha]);
  for(const row of rows){
   const words=row[2].slice(0,-1).split(' ');
   const assigned=new Set();
   for(const [,start,n] of row[3])for(let i=start;i<start+n;i++)assigned.add(i);
   const answers=new Set();
   targets(row,(mode,i,key)=>{
    if(!allowed.has(key))return;
    assert(closeModes.includes(mode)&&!assigned.has(i)&&!answers.has(key));
    assert.equal(words[i].replace(/,$/,'').toLowerCase(),key);
    assigned.add(i);answers.add(key);
    counts[mode]=(counts[mode]??0)+1;
    modes[mode]=(modes[mode]??0)+1;
    count++;
   });
  }
  for(const n of Object.values(counts))rounds+=roundCount(n);
  books[sha]=counts;
 });
 return {rules:ruleHash(),origins,books,vocabulary,modes,count,rounds};
}
if(import.meta.filename===resolve(process.argv[1]??'')){
 const {archives}=assemble();
 const meta=compile(root,archives),data=JSON.stringify(meta)+'\n';
 const out=resolve(root,path);
 if(process.argv[2]==='--write')writeFileSync(out,data,{flag:'wx'});
 else assert.ok(readFileSync(out,'utf8')===data,'Unreproducible gap inventory');
 console.log({count:meta.count,rounds:meta.rounds,modes:meta.modes,vocabulary:meta.vocabulary.length,digest:hash(data)});
}
