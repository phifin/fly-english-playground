import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync,mkdtempSync,rmSync,copyFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {root,apply,state,assemble,hash} from '../scripts/catalogue/register.mjs';
import {publication,volumePath} from '../scripts/catalogue/publish.mjs';
import {objectPath} from '../scripts/catalogue/volumes.mjs';
import {editionRows,roundCount,sliceRound} from '../src/extract-tasks.js';
import {bookHistory,bookDraft,visitBook,results} from '../src/book-study.js';
const why='Exercise editorial controls with an isolated, nonpublished test directory.';
function fixture(t){
 const work=mkdtempSync(join(tmpdir(),'atlas-books-'));
 t.after(()=>rmSync(work,{recursive:true,force:true}));
 const base=join(work,'content'),dir=join(base,'sources/teaching');
 mkdirSync(dir,{recursive:true});
 const data=JSON.parse(readFileSync(join(root,'sources/teaching/contrasts.ndjson'),'utf8').split('\n')[0]);
 const put=(filename,record=data)=>{
  const file=join(dir,filename+'.ndjson');
  writeFileSync(file,typeof record==='string'?record:JSON.stringify(record)+'\n');
  return file;
 };
 const source=put('opening');
 return {base,dir,work,data,source,put,accept:(...names)=>apply(base,'accept',names,why)};
}
test('Publication requires approval. Retry, correction, retirement and restoring a prior cut retain evidence',t=>{
 const {base,work,source,data,accept,put}=fixture(t);
 const directory=join(work,'preview');
 assert.equal(publication({base}),undefined);
 const preview=apply(base,'inspect',[source]);
 assert.equal(preview.committed,false);
 assert.throws(()=>apply(base,'accept',[source]),/review/);
 const a=accept(source);
 assert.equal(accept(source).repeated,1);
 assert.equal(accept(put('duplicate-file')).committed,false);
 const prior=publication({base,directory});
 const next={...data,id:data.id+'-v2',supersedes:data.id,version:2,body:{...data.body,why:['A revised reason.','Giải thích đã sửa.']}};
 const file=put('correction',next);
 assert.throws(()=>apply(base,'accept',[file],why,()=>{throw Error('interrupt');}),/interrupt/);
 assert.equal(assemble(base).head,a.head);
 assert.deepEqual(publication({base}).document,prior.document);
 const b=accept(file);
 assert.equal(b.activeAuthoredQuestions,a.activeAuthoredQuestions);
 assert(assemble(base).held.has(data.id));
 assert.throws(()=>publication({base,directory,hook:()=>{throw Error('break');}}),/break/);
 for(const path of prior.paths.keys())assert(existsSync(join(directory,path)));
 const current=publication({base,directory});
 const catalog=JSON.parse(current.document);
 const entries=catalog.directory.lesson.flatMap(sha=>JSON.parse(gunzipSync(readFileSync(join(directory,volumePath(sha))))));
 assert.deepEqual(entries.map(v=>[v.id,v.active]),[[data.id,false],[next.id,true]]);
 for(const entry of entries){
  const buf=readFileSync(join(directory,volumePath(entry.volume)));
  assert.equal(hash(buf),entry.volume);
  const found=JSON.parse(gunzipSync(buf))[0];
  assert.equal(found.review,undefined);
  assert.deepEqual(found.body.why,entry.active?next.body.why:data.body.why);
 }
 assert.throws(()=>apply(base,'resume',[data.id],why));
 apply(base,'retire',[next.id],why);
 assert.equal(publication({base}).counters.total,0);
 apply(base,'restore',[a.head],why);
 assert.deepEqual([...assemble(base).held],[next.id]);
 apply(base,'restore',[b.head],why);
 assert.deepEqual([...assemble(base).held],[data.id]);
 writeFileSync(source,JSON.stringify(next));
 assert.throws(()=>publication({base}),/Modified accepted input/);
});
test('Reject malformed content, duplicate prompts, dangling references, licensing and conflicts atomically',t=>{
 const {base,data,source,accept,put}=fixture(t);
 const next={...data,id:'invalid-sample'};
 const body={...data.body};delete body.skill;
 const variants=['{',JSON.stringify(data)+'\n\n{}',{...data,privateField:'x'},{...data,kind:'essay'},
  {...data,license:'unconfirmed'},{...data,paths:['ghost']},{...data,skills:['absent']},
  {...data,version:2,supersedes:'unknown'},{...data,body:{...body,requires:[data.id]}},
  {...data,body:{...body,requires:['unavailable']}},{...data,body:{...body,why:undefined}},
  {...data,body:{...body,tasks:[['blank','key','key','why','vì'],...body.tasks]}},
  {...data,body:{...body,tasks:[['blank','key','other','','vì'],...body.tasks]}}];
 for(const [i,r] of variants.entries()){
  assert.throws(()=>accept(put('fault-'+i,r)),undefined,'fault '+i);
  assert.equal(state(base).length,0);
 }
 accept(source);
 assert.throws(()=>accept(put('race',{...data,title:['Changed','Đã sửa']})),/Duplicate id/);
 assert.throws(()=>accept(put('same',{...next,body})),/Duplicate prompt/);
 assert.throws(()=>accept(put('mixed',JSON.stringify(next)+'\n{')),/mixed.ndjson:2/);
 mkdirSync(join(base,'.content-lock'));
 assert.throws(()=>apply(base,'retire',[data.id],why),/EEXIST/);
 assert.equal(state(base).length,1);
});
test('Restart a real compressed import after interruption. A corrupted object never produces a receipt',t=>{
 const {base,work}=fixture(t);
 const a=JSON.parse(readFileSync(join(root,'batches/encyclopedia.json')));
 a.books=a.books.slice(0,4);
 mkdirSync(join(base,'batches'));
 const file=join(base,'batches/sample.json');
 writeFileSync(file,JSON.stringify(a));
 for(const [sha] of a.books){
  mkdirSync(join(base,'objects',sha.slice(0,2)),{recursive:true});
  copyFileSync(join(root,objectPath(sha)),join(base,objectPath(sha)));
 }
 let i=0;
 assert.throws(()=>apply(base,'accept',[file],why,stage=>{if(stage==='checked-book'&&++i===2)throw Error('stop');}),/stop/);
 assert.equal(state(base).length,0);
 const last=objectPath(a.books[3][0]);
 writeFileSync(join(base,last),'truncated');
 assert.throws(()=>apply(base,'accept',[file],why),/Corrupt volume/);
 assert.equal(state(base).length,0);
 copyFileSync(join(root,last),join(base,last));
 const restarted=apply(base,'accept',[file],why);
 assert.equal(restarted.checkedBooks,1);
 assert(publication({base,directory:join(work,'public')}).counters.exercises>1000);
 assert.equal(apply(base,'accept',[file],why).checkedBooks,0);
 const version=join(base,'batches/revised.json');
 writeFileSync(version,JSON.stringify({...a,id:'another-archive'}));
 assert.throws(()=>apply(base,'accept',[version],why),/Duplicate book/);
 writeFileSync(version,JSON.stringify({...a,id:'revised-archive',supersedes:a.id,books:a.books.slice(1)}));
 apply(base,'accept',[version],why);
 assert.throws(()=>apply(base,'resume',[a.id],why),/Multiple live/);
 const before=publication({base});
 assert.equal(before.counters.books,3);
 assert(before.paths.has(volumePath(a.books[0][0])));
 apply(base,'withdraw',[a.id],why);
 assert(!publication({base}).paths.has(volumePath(a.books[0][0])));
 assert.throws(()=>apply(base,'resume',[a.id],why),/restorable/);
 apply(base,'restore',[restarted.head],why);
 assert.equal(publication({base}).counters.books,0);
});
test('Withdrawal excludes an edition from the public build and survives a restore',t=>{
 const {base,source,accept}=fixture(t);
 const first=accept(source);
 apply(base,'withdraw',[assemble(base).records[0].id],why);
 apply(base,'restore',[first.head],why);
 const result=publication({base});
 assert.equal(result.counters.total,0);
 assert.deepEqual(JSON.parse(result.document).directory.lesson,[]);
});
test('Round boundaries include every reference exactly once and discovery filters do not count archived material',()=>{
 for(let n=1;n<100;n++){
  const ids=Array.from({length:n},(_,j)=>j);
  assert.deepEqual(Array.from({length:roundCount(n)},(_,k)=>sliceRound(ids,k)).flat(),ids);
 }
 assert.equal(roundCount(0),0);
 assert.throws(()=>sliceRound([1],1));
 const row={active:true,paths:['work'],skills:['tone'],terms:'xin vui long',level:'B1'};
 assert.deepEqual(results([row,{...row,active:false}],{q:'vui lòng',path:'work'}),[row]);
});
test('Guidance, typed draft and submitted answer survive the same turn without manufacturing a score for an unfinished edition',async()=>{
 const events=[],write=async(kind,payload)=>events.push({kind,payload,at:new Date(1000+events.length).toISOString()});
 let s={study:true,entry:{kind:'lesson',id:'test-book',version:1},unit:'test-book',index:-1,position:1,turn:null,
  typed:'',answers:[],questions:[{options:['one','two'],key:'two'}],body:{}};
 const doAction=async(name,value)=>s=await visitBook(s,'path-book-'+name,{dataset:{value}},{events,write});
 assert.equal(bookDraft(s),undefined);
 await doAction('start');assert.equal(bookHistory(events).done.size,0);
 const draft=bookDraft({...s,typed:'abc'});
 assert.equal(draft.typed,'abc');
 await doAction('help');await doAction('choice','0');
 assert.deepEqual(s.answers,[['one',false,true]]);
 await doAction('next');
 const history=bookHistory(events);
 assert.equal(history.ongoing.size,0);assert.equal(history.done.get('test-book').finished,true);
 assert.equal(bookHistory([]).done.size,0);
});

test('Only completed finder work adds a study date. Revisits do not multiply evidence or grant mastery',async()=>{
 const {learningEvidence}=await import('../src/learning-notebook.js');
 const event=(id,kind='mission',answers=[['sample',false,true],['other',true,false]])=>({
  at:new Date(1700000000000+id*86400000).toISOString(),id:String(id),kind,
  payload:{activityId:'book:one',experience:'book-study-v1',unit:'one',kind:'lesson',index:1,finished:kind==='mission',answers}
 });
 const report=learningEvidence({events:[event(1,'draft'),event(2),event(3),event(4,'mission',[])],activities:new Map(),progress:{records:{}}});
 assert.deepEqual(report.dates,[event(2).at,event(3).at]);
 assert.deepEqual(report.finder,{completed:1,assisted:1,own:1});
 assert.equal(report.topics.length,0);
});

test('A sparse revision keeps the original book available but omits held passages from the new rounds',t=>{
 const {base,work}=fixture(t);
 const a=JSON.parse(readFileSync(join(root,'batches/encyclopedia.json')));
 a.books=a.books.slice(0,1);
 const [sha,subject,n]=a.books[0];
 const rows=JSON.parse(gunzipSync(readFileSync(join(root,objectPath(sha)))));
 const omit=[0,2,n-1];
 const filtered=editionRows(rows,omit);
 assert.equal(editionRows(rows).length,n);
 assert.equal(filtered.length,n-3);
 assert.equal(filtered[0],rows[1]);
 assert.equal(filtered[1],rows[3]);
 for(const invalid of [[-1],[1,1],[n],[2,0],[0.5],['1'],null])assert.throws(()=>editionRows(rows,invalid),/exclusions/);
 const counts={};
 for(const row of filtered)for(const [mode] of row[3])counts[mode]=(counts[mode]??0)+1;
 const next={...a,id:'reviewed-r2',supersedes:a.id,books:[[sha,subject,filtered.length,counts,omit]]};
 mkdirSync(join(base,'objects',sha.slice(0,2)),{recursive:true});
 copyFileSync(join(root,objectPath(sha)),join(base,objectPath(sha)));
 mkdirSync(join(base,'batches'));
 const attempt=(name,data)=>{
  const file=join(base,'batches',name+'.json');
  writeFileSync(file,JSON.stringify(data));
  return apply(base,'accept',[file],why);
 };
 assert.throws(()=>attempt('initial',{...a,books:next.books}),/predecessor book/);
 attempt('initial',a);
 assert.throws(()=>attempt('revised',{...next,books:[[sha,subject,filtered.length,counts,[0,2,n]]]}),/exclusions/);
 attempt('revised',next);
 const directory=join(work,'preview');
 const {document,counters,paths}=publication({base,directory});
 const groups=JSON.parse(document).extracts;
 assert.equal(groups.length,2);
 const books=active=>JSON.parse(gunzipSync(readFileSync(join(directory,volumePath(groups.find(g=>g.active===active).volumes)))));
 assert.deepEqual(books(true),[[sha,counts,omit]]);
 assert.deepEqual(books(false),[[sha,a.books[0][3]]]);
 assert(paths.has(volumePath(sha)));
 assert.equal(counters.excerpts,n-3);
 assert.equal(counters.exercises,Object.values(counts).reduce((a,b)=>a+b,0));
});
