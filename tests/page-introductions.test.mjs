import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {courseGuides,studioGuides,panelGuides,pageTopic} from '../src/page-guide.js';
import {hasScreenTour,tourStep} from '../src/screen-tour.js';
import {addSectionPreviews} from '../src/tour-sections.js';
import {taskTours} from '../src/task-tours.js';
import {GUIDE_TOPICS} from '../src/entry-policy.js';
import {introductionKey,pageIntroductions} from '../src/page-introductions.js';

function local(){
 const store=new Map();
 return {getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value),removeItem:key=>store.delete(key)};
}
function topic(screen,state={}){
 return pageTopic({ui:{screen},course:{page:'home'},studio:{page:'stories'},path:{page:'overview'},academic:{},
  activity:'choice',has:()=>false,...state});
}
function guided(name){
 assert.ok(hasScreenTour(name)||GUIDE_TOPICS.includes(name),'Missing guide for '+name);
}
test('every registered screen has a first-visit tour or an interactive activity guide',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const registry=source.split(' const screens={')[1].split('\n };')[0];
 const screens=Array.from(registry.matchAll(/^  (\w+):/gm),match=>match[1]);
 assert.ok(screens.length>=30);
 for(const screen of screens){
  assert.ok(topic(screen),screen);
  guided(topic(screen));
 }
 for(const [collection,routes] of Object.entries({course:courseGuides,studio:studioGuides})){
  for(const [page,name] of Object.entries(routes)){
   assert.equal(topic(collection,{[collection]:{page}}),name);
   guided(name);
  }
 }
 for(const [tab,name] of Object.entries(panelGuides)){
  const screen=tab.split('-')[1];
  assert.equal(topic(screen,{tab}),name,tab);guided(name);
 }
});
test('each section can introduce all its siblings from any starting tab, once each',()=>{
 const groups={
  'exam-ielts':['lessons','practice','checks','history','plan'],home:['study'],study:['subjects'],
  everyday:['lessons'],progress:['overview'],review:['due'],account:['account'],goals:['goal'],
  offline:['downloads'],settings:['learn'],family:['progress']
 };
 for(const id of Object.keys(panelGuides)){
  const [,group,key]=id.split('-');
  groups[group].push(key);
 }
 for(const [group,keys] of Object.entries(groups)){
  const list={dataset:{tabs:group},parentElement:{querySelector:()=>null}};
  list.children=keys.map(value=>({
   id:'tab-'+group+'-'+value,dataset:{value},querySelector:()=>({textContent:value}),
   closest:selector=>selector==='[data-tabs]'?list:null
  }));
  for(const origin of list.children){
   const stops=[];
   addSectionPreviews(stops,origin);
   const others=list.children.filter(tab=>tab!==origin);
   assert.deepEqual(stops.map(s=>s.target.id),others.map(t=>t.id),origin.id);
   for(const s of stops)assert.ok(s.copy[0]&&s.copy[1],s.id);
   const covered=others[0];
   const local=[{target:{closest:selector=>selector==='[role=tab]'?covered:null}}];
   addSectionPreviews(local,origin);
   assert.deepEqual(local.slice(1).map(s=>s.target.id),others.slice(1).map(t=>t.id),origin.id);
  }
 }
});
test('each study path gets its own introduction even after the old shared program tour',()=>{
 const scope=(id,extra={})=>{
  const path={page:'program',path:id,...extra};
  const tour=topic('paths',{path});
  assert.equal(tour,'path-program');
  guided(tour);
  return introductionKey(tour,{path});
 };
 const ielts=scope('ielts');
 assert.notEqual(ielts,'path-program');
 assert.notEqual(ielts,scope('toeic'));
 assert.notEqual(ielts,scope('zero'));
 assert.notEqual(ielts,introductionKey('exam-library',{track:'ielts'}));
 assert.equal(ielts,scope('ielts',{routeQuery:'family',routePage:2,filterBy:'skills'}));
});
test('a tour follows the task, never an individual search, answer or lesson id',()=>{
 assert.equal(introductionKey('home'),null);
 assert.equal(introductionKey('memory'),'memory');
 const route=path=>introductionKey(topic('paths',{path}),{path});
 assert.equal(route({page:'books',query:'apples'}),route({page:'books',query:'family'}));
 const paths=[{page:'overview'},{page:'program'},{page:'fields'},{page:'fields',drills:[]},{page:'lesson'},
  {page:'lesson',index:0},{page:'books',study:{},index:-1},{study:{},index:0},{round:{}},{field:{}},{failure:true},{trackKey:'exam'}];
 assert.equal(new Set(paths.map(route)).size,paths.length);
 paths.forEach(path=>guided(topic('paths',{path})));
 const start=topic('course',{course:{page:'lesson',unit:'a'}});
 assert.equal(start,'lesson-start');
 assert.equal(topic('course',{course:{page:'lesson'},has:s=>s.includes('course-resume')}),'lesson-resume');
 const first=introductionKey(start,{courseKind:'expressions',unit:'a'});
 assert.equal(first,introductionKey(start,{courseKind:'expressions',unit:'b'}));
 assert.notEqual(first,introductionKey(start,{courseKind:'listening'}));
 assert.notEqual(first,introductionKey('lesson-questions',{courseKind:'expressions'}));
 for(const part of ['lessons','checks','plan','history']){
  const exam=topic('academic',{academic:{track:'ielts'},tab:'tab-exam-ielts-'+part});
  assert.equal(exam,'exam-'+part);guided(exam);
  assert.notEqual(introductionKey(exam,{track:'ielts'}),introductionKey(exam,{track:'toeic'}));
 }
});
test('task changes inside games, papers and the context reader pick the visible controls',()=>{
 const view=(screen,fragment,props={})=>topic(screen,{has:selector=>selector.includes(fragment),...props});
 assert.equal(view('workshops','context-begin'),'context-read');
 assert.equal(view('workshops','context-lesson'),'context-question');
 assert.equal(view('workshops','context-again'),'context-results');
 assert.equal(view('placement','data-placement-item'),'placement-controls');
 assert.equal(view('checks','personal-check'),'check-controls');
 for(const selector of ['exam-rehearsal','practice-clock']){
  assert.equal(view('academic',selector,{academic:{set:{}}}),'exam-clock');
 }
 assert.equal(topic('academic',{academic:{set:{}}}),'exam-paper');
 assert.equal(topic('academic',{academic:{set:{},record:{}}}),'exam-review');
 for(const [stage,name] of Object.entries({intro:'adventure',route:'route-game',clue:'story-clue',activity:'choice',discovery:'discovery'})){
  assert.equal(topic('mission',{ui:{screen:'mission',stage}}),name);guided(name);
 }
 assert.equal(view('memory','data-memory-complete'),'memory-finish');
});
test('new tours have a bilingual explanation for each visible step and omit absent controls',()=>{
 const el={getClientRects:()=>[{}]};
 const lesson=selectors=>({querySelectorAll:s=>selectors.test(s)?[el]:[]});
 const examples=lesson(/ul\.course-examples|dictionary-entry|^\.course-examples \+/);
 assert.deepEqual([0,1,2].map(i=>tourStep('lesson-start',i,examples).id),['examples','words','practice']);
 assert.equal(tourStep('lesson-start',0,lesson(/academic-heading \+/)).id,'listen');
 assert.equal(tourStep('lesson-start',0,lesson(/no-match/)),null);
 const root=lesson(/./);
 for(const name of new Set([...Object.keys(taskTours),...Object.values(courseGuides),...Object.values(studioGuides)])){
  const {total}=tourStep(name,0,root);
  const {chapters}=tourStep(name,0,root);
  assert.equal(new Set(chapters.map(step=>step.id)).size,total,name);
  for(const step of taskTours[name]??[])assert.ok(chapters.some(c=>c.id===step.id),name+' '+step.id);
  for(let i=0;i<total;i++){
   const {title,copy}=tourStep(name,i,root);
   assert.ok(title[0]&&title[1]&&copy[0]&&copy[1],name);
  }
 }
});
test('a repaint cannot starve the first visit, deferred offers wait for the actual destination',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const db=local(),visits=pageIntroductions(()=>db),seen=[];
 let busy=true,calls=0;
 const show=()=>{calls++;return busy?'defer':seen.push('lesson');};
 visits.enter('a','lesson');visits.offer(show);t.mock.timers.tick(10);
 visits.enter('a','lesson');visits.offer(show);t.mock.timers.tick(6);
 assert.equal(calls,1);
 busy=false;visits.ready();t.mock.timers.tick(16);
 assert.equal(calls,2);
 assert.deepEqual(seen,['lesson']);
 visits.enter('a','new');visits.offer(()=>{seen.push('new');return 'defer';});t.mock.timers.tick(200);
 visits.quiet();visits.ready();t.mock.timers.tick(200);
 assert.deepEqual(seen,['lesson','new']);
});
test('a displayed or manually requested introduction is remembered for just that learner',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const db=local(),visits=pageIntroductions(()=>db),shown=[];
 function enter(owner,scope,session=visits){
  session.enter(owner,scope);
  session.offer(()=>shown.push([owner,scope]));
  t.mock.timers.tick(900);
 }
 enter('a','study');
 enter('a','account');
 enter('a','study',pageIntroductions(()=>db));
 enter('b','study');
 visits.enter('b','help');
 visits.remember();
 enter('b','help');
 visits.forget('a');
 enter('a','study');
 assert.deepEqual(shown,[['a','study'],['a','account'],['b','study'],['a','study']]);
});
test('interaction and history stay quiet through redraws, navigation cancels stale offers',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const db=local(),visits=pageIntroductions(()=>db);
 const seen=[];
 function open(name,back=false){
  visits.enter('a',name,back);
  visits.offer(()=>seen.push(name));
 }
 open('first');t.mock.timers.tick(4);
 open('second');visits.quiet();open('second');t.mock.timers.tick(900);
 open('third',true);open('third');t.mock.timers.tick(900);
 open('leaving');visits.enter(null,null);t.mock.timers.tick(900);
 assert.deepEqual(seen,[]);
 open('first');t.mock.timers.tick(900);
 open('second');t.mock.timers.tick(900);
 assert.deepEqual(seen,['first','second']);
});
test('failed display is retryable and disabling tours does not erase prior views',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const db=local(),visits=pageIntroductions(()=>db);
 const seen=[];
 function visit(id,topic,visible=true){
  visits.enter(id,topic);visits.offer(()=>visible&&seen.push(topic));
  t.mock.timers.tick(900);
 }
 visit('a','help',false);
 visit('a','learning');
 visits.setEnabled('a',false);
 visit('a','help');
 visit('b','account');
 visits.setEnabled('a',true);
 visit('a','help');
 visit('a','learning');
 assert.deepEqual(seen,['learning','account','help']);
});
test('storage denial or quota errors keep a working preference for this tab',()=>{
 const db=local();
 db.setItem('atlas-page-tours-v1:a','{"enabled":true,"seen":[]}');
 db.setItem=()=>{throw new Error('full');};
 for(const access of [()=>db,()=>{throw new Error('blocked');}]){
  const visits=pageIntroductions(access);
  visits.setEnabled('a',false);
  assert.equal(visits.enabled('a'),false);
  assert.equal(visits.enabled('b'),true);
  visits.forget('a');
  assert.equal(visits.enabled('a'),true);
 }
});
