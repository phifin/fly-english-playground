import assert from 'node:assert/strict';
import test from 'node:test';
import {paths,units,route,sequence,progressFor,needsReview,learnerPlan,recommend,retentionDelay} from '../src/path-model.js';
import {visitPath,pathView} from '../src/path-session.js';
import {matching} from '../src/field-library.js';
import {purposeTopic} from '../src/path-support.js';
import {foldTerms} from '../src/lesson-search.js';
import {readFile} from 'node:fs/promises';

const start=Date.parse('2026-01-10T12:00:00Z');
function diary(){
 const events=[];
 let instant=start;
 const write=(experience,data={})=>events.push({kind:'mission',id:String(events.length),at:new Date(instant++).toISOString(),payload:{experience,...data}});
 const open=(unit,index)=>{
  const turn='turn-'+events.length;
  write('path-open-v1',{unit,index,turn});
  return {unit,index,turn};
 };
 const answer=(unit,index,choice=1,resumed=false)=>write('path-answer-v1',{...open(unit,index),answer:choice,resumed});
 const core=(unit,choice=1)=>[0,1,2].forEach(i=>answer(unit,i,choice));
 const proof=(papers=[])=>progressFor(events,papers,instant);
 return {write,open,answer,core,proof,events,advance:ms=>instant+=ms};
}
const paper=(n,extra={})=>({id:String(n),at:new Date(start+n*1000).toISOString(),evidence:'practice',familiar:false,resumed:false,
 result:{set:{id:'set-'+n,track:'ielts',items:[{skill:'evidence'},{skill:'evidence'}]},answers:['yes','no'],correct:[false,false]},...extra});

test('First exposure, participation, transfer and delayed recall need different evidence',()=>{
 const d=diary(),id='zero-hello',state=()=>d.proof().rows.get(id);
 d.write('path-study-v1',{unit:id});assert.equal(state().state,'introduced');
 d.answer(id,0);assert.equal(state().state,'practising');
 d.answer(id,1);assert.equal(state().state,'first');
 d.answer(id,2);assert.equal(state().state,'applied');
 assert.equal(state().finished,true);assert.equal(state().due,false);
 d.advance(retentionDelay);assert.equal(recommend(route('zero'),d.proof()).reason,'due');
 d.answer(id,3);assert.equal(state().state,'retained');assert.equal(state().due,false);
 // Opening a question before the delay and submitting much later cannot earn recall.
 const old=diary();old.core(id);const q=old.open(id,3);
 old.advance(retentionDelay);old.write('path-answer-v1',{...q,answer:1,resumed:false});
 assert.equal(old.proof().rows.get(id).state,'applied');
});

test('Reopened questions, orphan answers and repeated clicks cannot inflate evidence',()=>{
 const d=diary(),unit='meaning';
 d.write('path-answer-v1',{unit,turn:'unknown',index:2,answer:1,resumed:false});
 d.answer(unit,0,2);d.answer(unit,1,1,true);d.answer(unit,1);
 const q=d.open(unit,2);d.write('path-answer-v1',{...q,answer:2,resumed:false});
 d.write('path-answer-v1',{...q,answer:1,resumed:false});
 const row=d.proof().rows.get(unit);
 assert.equal(row.finished,true);assert.equal(row.first.length,1);assert.equal(row.count,0);
 assert.equal(row.state,'review');assert.ok(!needsReview(d.proof(),unit));
});

test('Only fresh independent papers count once, excluding blanks and retiring an old pattern',()=>{
 const d=diary(),one=paper(1),empty=paper(2);empty.result.answers=[' ',''];
 const invalid=[one,one,empty,paper(3,{evidence:'supported'}),paper(4,{familiar:true}),paper(5,{resumed:true}),paper(6,{evidence:'legacy'})];
 assert.equal(d.proof(invalid).patterns.get('evidence').length,1);
 const active=[...invalid,paper(7,{evidence:'checkpoint'})];
 const proof=d.proof(active);assert.ok(needsReview(proof,'evidence'));
 const next=recommend(route('ielts'),proof,{mode:'focus'});
 assert.equal(next.reason,'base');assert.equal(next.unit.id,'meaning');
 const clean=paper(8);clean.result.correct=[true,true];
 assert.ok(!needsReview(d.proof([...active,clean]),'evidence'));
 d.advance(9000);d.answer('evidence',1);assert.ok(!needsReview(d.proof(active),'evidence'));
});

test('A second explanation follows repeated fresh errors and does not trap a learner in a loop',()=>{
 const d=diary(),next=()=>recommend(route('ielts'),d.proof());
 d.core('ielts-intro');d.core('meaning',2);
 assert.equal(next().reason,'alternative');assert.equal(next().unit.id,'meaning');
 d.write('path-revisit-v1',{unit:'meaning'});assert.equal(next().unit.id,'scan');
 d.answer('meaning',3);assert.ok(!needsReview(d.proof(),'meaning'));
});

test('Learner control, subject familiarity, language level and exam date are separate signals',()=>{
 const d=diary(),p=route('ielts');
 d.write('academic-plan-v1',{track:'ielts',minutes:15,examDate:'2026-01-13',target:'Reading'});
 const plan=level=>learnerPlan(d.events,level,[],undefined,undefined,start);
 assert.equal(plan('C1').next.reason,'start');
 d.write('path-plan-v1',{path:p.id,mode:'focus'});
 assert.equal(plan('C1').next.reason,'focus');assert.equal(plan('A1').next.unit.id,'meaning');
 d.core('ielts-intro');assert.equal(plan('B1').next.reason,'near');
 d.open('meaning',0);assert.equal(plan('B1').next.reason,'paused');
 d.write('path-plan-v1',{path:p.id,mode:'free'});
 assert.equal(plan('B1').next.reason,'free');
 d.write('learning-goal-v1',{direction:'listening',minutes:5,weekly:3});
 assert.equal(plan('B1').p.id,'everyday');assert.equal(plan('B1').options.minutes,5);
});

test('Skill dependencies are ordered, optional and shared. Projects require the final decision',()=>{
 for(const p of paths){
  const list=sequence(p).map(u=>u.id);
  assert.equal(new Set(list).size,list.length);
  for(const [i,id] of list.entries())for(const dep of units.get(id).requires??[])assert.ok(list.slice(0,i).includes(dep),id+' needs '+dep);
 }
 const d=diary(),p=route('software'),list=sequence(p),project=list.pop();
 list.forEach(u=>d.core(u.id));
 assert.equal(recommend(p,d.proof(),{minutes:5}).reason,'part');
 d.core(project.id);assert.equal(d.proof().rows.get(project.id).finished,false);
 d.answer(project.id,3);assert.equal(d.proof().rows.get(project.id).finished,true);
 assert.equal(recommend(p,d.proof()).reason,'extend');
});

test('Resuming through the actual lesson actions tags the answer as a revisit',async()=>{
 const d=diary();
 const go=(s,name,value)=>visitPath(s,'path-'+name,{dataset:{value}},{events:d.events,history:[],level:'A1',write:(_,p)=>d.write(p.experience,p)});
 const lesson=await go({page:'program',path:'zero'},'unit','zero-hello');
 const open=await go(lesson,'begin','1');
 const resumed=await go(lesson,'begin','1');assert.equal(resumed.turn,open.turn);
 await go(resumed,'answer','1');await go(resumed,'answer','1');
 const row=d.proof().rows.get('zero-hello');
 assert.equal(row.all.length,1);assert.equal(row.first.length,0);
});

test('Every purpose search opens real practice in the edition',async()=>{
 const catalog=JSON.parse(await readFile(new URL('../data/published/fields/catalog.json',import.meta.url)));
 const index=catalog.map(([,kind,title])=>({kind,index:foldTerms(title)}));
 for(const [path,q] of Object.entries(purposeTopic))assert.ok(matching(index,{q}).length,path+' needs material for '+q);
});

test('a filtered IELTS path keeps the spoken model, correction, retry and return route consistent',async()=>{
 const d=diary(),spoken=[];
 const go=(s,name,value)=>visitPath(s,'path-'+name,{dataset:{value}},{
  events:d.events,history:[],level:'A2',speak:line=>spoken.push(line),write:(_,p)=>d.write(p.experience,p)
 });
 const route=await go({page:'program',path:'ielts'},'filter','lessons');
 assert.equal(d.events.length,0);
 const lesson=await go(route,'unit','ielts-intro');
 await go(lesson,'listen','model');
 assert.deepEqual(spoken,['The library opens at nine on weekdays. The library opens at nine every day.']);
 for(const lang of ['vi','en']){
  const model=pathView(lesson,d.events,'A2',[],lang);
  assert.match(model,/<mark>on weekdays<\/mark>.*<mark>every day<\/mark>/s);
  assert.match(model,/Not Given/);
  assert.doesNotMatch(model,/điểm thô/);
 }
 const first=await go(lesson,'begin','0'),wrong=await go(first,'answer','2');
 const correction=pathView(wrong,d.events,'A2',[],'vi');
 assert.match(correction,/Bạn trả lời.*Đáp án.*Làm lại câu này/s);
 const retry=await go(wrong,'begin','0');
 assert.notEqual(first.turn,retry.turn);
 await go(retry,'answer','1');
 assert.deepEqual(d.proof().rows.get(lesson.unit).all.map(a=>a.ok),[false,true]);
 assert.deepEqual(await go(retry,'return'),route);
});
