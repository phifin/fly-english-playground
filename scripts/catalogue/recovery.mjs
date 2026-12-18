// Full-sized fault injection in a disposable directory. Accepted inputs stay read-only.
import {cpSync,readFileSync,mkdtempSync,rmSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import {root,apply,state,assemble,hash} from './register.mjs';
import {publication} from './publish.mjs';

const work=mkdtempSync(join(tmpdir(),'atlas-recovery-'));
const base=join(work,'content'),directory=join(work,'preview');
const review='Isolated rehearsal using real, already reviewed batches. No live publication.';
const report={};
function time(name,fn){
 const start=performance.now();
 const result=fn();
 report[name]={ms:Math.round(performance.now()-start),...result};
}
try{
 cpSync(root,base,{recursive:true,filter:path=>!path.endsWith('.content-lock')});
 const first=state(base).findIndex(r=>r.files.some(f=>f.path==='batches/encyclopedia.json'));
 assert(first>0);
 const commits=state(base);
 const {readdirSync}=await import('node:fs');
 for(const path of readdirSync(join(base,'register')).filter(p=>p.endsWith('.json')).sort().slice(first))rmSync(join(base,'register',path));
 const source=join(base,'batches/encyclopedia.json');
 const before=assemble(base).head;
 const count=JSON.parse(readFileSync(source)).books.length;
 const stop=Math.floor(count*.6);
 let i=0;
 time('interrupted',()=>{
  assert.throws(()=>apply(base,'accept',[source],review,step=>{if(step==='checked-book'&&++i===stop)throw Error('interrupted');}),/interrupted/);
  assert.equal(assemble(base).head,before);
  return {passed:i,books:count,unchanged:true};
 });
 time('resume',()=>{
  const result=apply(base,'accept',[source],review);
  assert.equal(result.checkedBooks,count-stop);
  return {checked:result.checkedBooks,reused:stop};
 });
 time('repeat',()=>{
  const result=apply(base,'accept',[source],review);
  assert.equal(result.repeated,1);assert.equal(result.committed,false);
  return {repeated:result.repeated};
 });
 const published=publication({base,directory});
 const anchor=join(directory,'live.json');
 writeFileSync(anchor,published.document);
 const next=[join(base,'batches/brief.json')];
 time('increment',()=>{
  const result=apply(base,'accept',next,review);
  assert(result.committed);return {checked:result.checkedBooks};
 });
 let written=0;
 time('interruptedPublication',()=>{
  assert.throws(()=>publication({base,directory,hook:()=>{if(++written===published.paths.size+3)throw Error('interrupted');}}),/interrupted/);
  assert.deepEqual(readFileSync(anchor),published.document);
  for(const path of published.paths.keys())assert.equal(hash(readFileSync(join(directory,path))),path.split('/').at(-1).split('.')[0]);
  return {objectsVisited:written,priorIntact:true};
 });
 time('republish',()=>{
  const next=publication({base,directory});
  assert(next.counters.total>published.counters.total);
  for(const path of next.paths.keys())assert(existsSync(join(directory,path)));
  return {objects:next.paths.size,added:next.counters.total-published.counters.total};
 });
 time('restore',()=>{
  apply(base,'restore',[commits[first-1].hash],review);
  const cut=publication({base});
  assert.equal(cut.counters.exercises,0);
  return {exercises:cut.counters.exercises,retainedObjects:cut.paths.size};
 });
 console.log(JSON.stringify({...report,rssKiB:process.resourceUsage().maxRSS},null,2));
}finally{rmSync(work,{recursive:true,force:true});}
