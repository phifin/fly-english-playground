import test from 'node:test';
import assert from 'node:assert/strict';
import {guideDestinations,searchGuide,userGuideView} from '../src/user-guide.js';
import {skillLinks} from '../src/learning-doors.js';
import {translate} from '../src/ui.js';
import {startAtlasTour} from '../src/atlas-tour.js';
import {dailySuggestion,goalPayload,studyWeek} from '../src/companion.js';
import {schedule,dueReminder,storeReminder,dismissReminder,loadReminder} from '../src/study-reminders.js';
import {explorePapers} from '../src/academic-discovery.js';
import {foldTerms,lessonMatcher} from '../src/lesson-search.js';

test('every Study door has a bilingual, reachable article and exam links retain their track',()=>{
 const rows=searchGuide(),covered=new Set(rows.map(row=>row.to));
 assert.equal(new Set(rows.map(row=>row.id)).size,rows.length);
 assert.deepEqual(covered,new Set(Object.keys(guideDestinations)));
 for(const row of rows){
  for(const pair of [row.title,row.copy,guideDestinations[row.to]]){
   assert.equal(pair.length,2);
   assert.ok(pair.every(x=>x.trim().length>=3),row.id);
  }
 }
 for(const [,action,value] of skillLinks(translate('en')).matchAll(/data-action="([^"]+)"(?: data-value="([^"]+)")?/g)){
  const to=action==='course-focus'?'course':value?action+':'+value:action;
  assert.ok(covered.has(to),'Missing Help article for '+to);
 }
 for(const id of ['matching','order','gap','writing','formation','rewrite','paper','correction','goal','schedule','backup','memory','build','offline','family']){
  assert.ok(rows.some(row=>row.id===id),id);
 }
 assert.equal(searchGuide({query:'sao luu'})[0].id,'backup');
 assert.equal(searchGuide({query:'word formation'})[0].id,'formation');
 assert.equal(searchGuide({query:'zzzzxxx'}).length,0);
 assert.doesNotMatch(userGuideView({hasProfile:false}),/user-guide-links|data-action="atlas-tour"/);
 assert.doesNotMatch(userGuideView({dependent:true,filter:{query:'family'}}),/data-action="guardian"/);
 assert.doesNotMatch(userGuideView({filter:{query:'"><script>'}}),/<script>/);
});

test('tour navigation is a closed set of safe transitions, including the shorter shared-play route',()=>{
 for(const ready of [true,false]){
  const {route}=startAtlasTour('tour-safe',ready,'home',0);
  assert.equal(route.filter(s=>s.action==='library').length,ready?1:0);
  for(const [i,stop] of route.entries()){
   if(stop.action)assert.equal(route[i+1].route,stop.action);
   if(stop.expand)assert.equal(route[i+1].area,stop.expand);
   assert.ok(['home','library','journal','help','account'].includes(stop.route));
   if(!ready)assert.notEqual(stop.route,'library');
  }
 }
});

test('Vietnamese keywords and English question types match published practice without changing English content',()=>{
 const search=lessonMatcher("đọc B1 teacher’s");
 assert.ok(search(foldTerms("B1 Teacher's guide · Đọc")));
 for(const [track,query,type] of [['ielts','ghep tieu de','headings'],['ielts','dung sai','claims'],['school','bien doi tu loai','forms'],['toeic','phan 7','linked'],['toefl','dien chu cai','letters']]){
  const list=explorePapers(track,{query,type});
  assert.ok(list.total>0&&list.items.length<=4,query);
  assert.ok(list.items.every(set=>!set.checkpoint&&set.track===track));
 }
});

test('local reminders honour school days, time, seven-day participation, dismissal and learner isolation',()=>{
 const saved=globalThis.localStorage,values=new Map();
 const monday=new Date(2026,10,23,19,0),now=+monday;
 const week=studyWeek([],monday),day=n=>new Date(now-n*86400000).toISOString();
 try{
  globalThis.localStorage={getItem:key=>values.get(key)??null,setItem:(key,v)=>values.set(key,v),removeItem:key=>values.delete(key)};
  for(const [time,days] of [['24:00',[1]],['19:60',[2]],['19:00',[]],['18:00',[8]]])assert.equal(schedule(time,days),null);
  const rule=schedule('19:00',[2,1,1]);
  assert.deepEqual(rule.days,[1,2]);
  assert.equal(dueReminder(rule,week,3,new Date(now-1)),false);
  assert.equal(dueReminder(rule,week,3,monday),true);
  assert.equal(dueReminder(rule,week,3,new Date(now+2*86400000)),false);
  assert.equal(dueReminder(rule,studyWeek([day(0)],monday),3,monday),false);
  assert.equal(dueReminder(rule,studyWeek([day(1),day(2),day(3)],monday),3,monday),false);
  assert.equal(dueReminder(rule,studyWeek([day(1),day(1),day(1)],monday),3,monday),true);
  assert.ok(storeReminder('one',rule));assert.equal(loadReminder('two'),null);
  assert.ok(dismissReminder('one',monday));
  assert.equal(dueReminder(loadReminder('one'),week,3,monday),false);
  assert.equal(dueReminder(loadReminder('one'),week,3,new Date(now+86400000)),true);
  assert.ok(storeReminder('one',null));assert.equal(values.size,0);
 }finally{if(saved===undefined)delete globalThis.localStorage;else globalThis.localStorage=saved;}
});

test('unfinished reading yields to focused listening and a saved exam plan opens the appropriate track',()=>{
 const common={readerReady:true,language:'en',level:'B1',progress:{records:{},due:[]}};
 const unit='voa-123456-v1';
 const reading={kind:'draft',at:'2026-11-22',payload:{experience:'context-practice-v1',activityId:'context:'+unit,unit,answer:[],title:'Example'}};
 const goal=direction=>({kind:'mission',at:'2026-11-23',payload:goalPayload(direction,5,3)});
 assert.equal(dailySuggestion({...common,events:[reading,goal('reading')]}).value,unit);
 assert.equal(dailySuggestion({...common,events:[reading,goal('listening')]}).action,'studio-dictation');
 const exam={kind:'mission',at:'2026-11-22',payload:{experience:'academic-plan-v1',track:'ielts',minutes:15,examDate:'',target:''}};
 const next=dailySuggestion({...common,events:[exam]});
 assert.equal(next.action,'academic-track');assert.equal(next.value,'ielts');
});
