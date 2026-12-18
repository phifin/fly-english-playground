// Project hosting at the observed mix of extract targets. Exercise only
// replicated directory metadata in RAM. Never write these rows into content.
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {results} from '../../src/book-study.js';
import {modes,themes} from '../../src/extract-tasks.js';
import {foldTerms} from '../../src/lesson-search.js';
const read=p=>JSON.parse(readFileSync(p));
const d=read('dist/data/published/catalogue.json');
const total=read('artifacts/inventory.json').contentRelease.after;
const site=readdirSync('dist',{recursive:true}).reduce((n,key)=>{
 const s=statSync(join('dist',key));return n+(s.isFile()?s.size:0);
},0);
const sets=readdirSync('content/batches').map(f=>read('content/batches/'+f));
const volumes=sets.flatMap(s=>s.books);
const extractBytes=volumes.reduce((sum,[sha])=>sum+statSync('content/objects/'+sha.slice(0,2)+'/'+sha+'.bin').size,0);
const original=d.counters.exercises;
const paths={};
for(const dir of ['teaching','listening','exams']){
 const folder='content/sources/'+dir;
 for(const f of readdirSync(folder))for(const l of readFileSync(join(folder,f),'utf8').trim().split('\n')){
  const r=JSON.parse(l);
  for(const p of r.paths){
   const row=paths[p]??={teaching:0,listening:0,exams:0};
   row[dir]++;
  }
 }
}
const scenarios=[];
for(const target of [total,10000000,20000000,50000000]){
 const ratio=1+(target-total)/original;
 const groups=Array.from({length:Math.ceil(d.extracts.length*ratio)},(_,i)=>{
  const group=d.extracts[i%d.extracts.length];
  return i<d.extracts.length?group:{...group,id:group.id+'-'+i,volumes:createHash('sha256').update(String(i)).digest('hex')};
 });
 const raw=JSON.stringify({...d,extracts:groups});
 const expand=()=>JSON.parse(raw).extracts.flatMap(g=>Object.keys(g.counts).map(k=>({
  terms:foldTerms([...modes[k],...themes[g.subject.split('-')[1]],g.subject,g.id].join(' ')),active:true
 })));
 const times=[],search=[];
 let rows;
 for(let i=0;i<25;i++){
  const a=performance.now();rows=expand();times.push(performance.now()-a);
  const b=performance.now();results(rows,{q:'rebuild'});search.push(performance.now()-b);
 }
 const summary=ts=>[.5,.95].map(p=>+ts.sort((a,b)=>a-b)[Math.ceil(ts.length*p)-1].toFixed(3));
 const bytes=Math.round(site+extractBytes*(ratio-1));
 const objects=Math.ceil(d.storage.objects+(volumes.length+d.extracts.length)*(ratio-1));
 scenarios.push({target,modeled:target!==total,bytes,objects,rows:rows.length,metadata:Buffer.byteLength(raw),
  gzip:gzipSync(raw).length,prepareMs:summary(times),filterMs:summary(search),
  withinCurrentStorageGuard:bytes<800000000&&objects<=10000&&d.storage.bytes+extractBytes*(ratio-1)<680000000});
}
console.log(JSON.stringify({release:read('dist/build-report.json').releaseId,site,extractBytes,paths,scenarios},null,2));
