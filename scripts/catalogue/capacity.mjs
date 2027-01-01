// Project hosting at the observed mix of extract targets. Exercise only
// replicated directory metadata in RAM. Never write these rows into content.
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {assemble} from './register.mjs';
import assert from 'node:assert/strict';
import {results} from '../../src/book-study.js';
import {recall} from '../../src/recall.js';
import {modes,themes} from '../../src/extract-tasks.js';
import {foldTerms} from '../../src/lesson-search.js';
const read=p=>JSON.parse(readFileSync(p));
const d=read('dist/data/published/catalogue.json');
const total=read('artifacts/inventory.json').contentRelease.after;
const site=readdirSync('dist',{recursive:true}).reduce((n,key)=>{
 const s=statSync(join('dist',key));return n+(s.isFile()?s.size:0);
},0);
// The site already includes any history. Only use active editions to estimate
// marginal growth, counting shared bytes once and ignoring unregistered drafts.
const {archives,records,held,head}=assemble();
assert.equal(d.head,head,'Rebuild before measuring an updated register');
const sets=archives.filter(a=>!held.has(a.id));
const live=d.extracts.filter(g=>g.active);
const activeBooks=new Set(sets.flatMap(a=>a.books.map(([sha])=>sha)));
assert.equal(activeBooks.size,d.counters.books);
assert.equal(live.reduce((sum,g)=>sum+Object.values(g.counts).reduce((a,b)=>a+b,0),0),d.counters.exercises);

const extractBytes=[...activeBooks].reduce((sum,sha)=>sum+statSync('content/objects/'+sha.slice(0,2)+'/'+sha+'.bin').size,0);
const original=d.counters.exercises;
const paths={};
for(const r of records){
 if(held.has(r.id))continue;
 const dir={lesson:'teaching',listening:'listening',paper:'exams'}[r.kind];
 for(const p of r.paths){
  const row=paths[p]??={teaching:0,listening:0,exams:0};
  row[dir]++;
 }
}
const scenarios=[];
for(const target of [total,2*total,5*total,100*total]){
 const growth=Math.max(0,(target-total)/original);
 const groups=d.extracts.concat(Array.from({length:Math.ceil(live.length*growth)},(_,i)=>{
  const group=live[i%live.length];
  return {...group,id:group.id+'-'+i,volumes:createHash('sha256').update(String(i)).digest('hex')};
 }));
 const raw=JSON.stringify({...d,extracts:groups});
 const expand=()=>JSON.parse(raw).extracts.flatMap(g=>Object.keys(g.counts).map(k=>({
  terms:foldTerms([...(recall[k]?.label??modes[k]),...themes[g.subject.split('-')[1]],g.subject,g.id].join(' ')),active:g.active
 })));
 const times=[],search=[];
 let rows;
 for(let i=0;i<25;i++){
  const a=performance.now();rows=expand();times.push(performance.now()-a);
  const b=performance.now();results(rows,{q:'rebuild'});search.push(performance.now()-b);
 }
 const summary=ts=>[.5,.95].map(p=>+ts.sort((a,b)=>a-b)[Math.ceil(ts.length*p)-1].toFixed(3));
 const bytes=Math.round(site+extractBytes*growth);
 const objects=Math.ceil(d.storage.objects+(activeBooks.size+live.length)*growth);
 scenarios.push({target,modeled:target!==total,bytes,objects,rows:rows.length,metadata:Buffer.byteLength(raw),
  gzip:gzipSync(raw).length,prepareMs:summary(times),filterMs:summary(search),
  withinCurrentStorageGuard:bytes<800000000&&objects<=10000&&d.storage.bytes+extractBytes*growth<680000000});
}
console.log(JSON.stringify({release:read('dist/build-report.json').releaseId,site,extractBytes,paths,scenarios},null,2));
