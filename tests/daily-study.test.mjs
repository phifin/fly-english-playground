import test from 'node:test';
import assert from 'node:assert/strict';
import {localDay,shiftDay,studyLog} from '../src/daily-study.js';
import {learningGoal,goalPayload,studyWeek,studyDuration,weekView} from '../src/companion.js';
import {studyTimeByDay,observedStudySeconds} from '../src/study-time.js';
import {translate} from '../src/ui.js';
import {searchGuide} from '../src/user-guide.js';

const midnight=localDay(new Date(2026,0,1)),yesterday=shiftDay(midnight,-1);
const event=(seconds,experience,payload={},kind='mission')=>({
 at:new Date(midnight+seconds*1000).toISOString(),id:'event-'+seconds,kind,payload:{experience,...payload}
});
const clock=(a,b)=>event(b,'study-time-v1',{start:midnight+a*1000,end:midnight+b*1000});

test('time spans split at local midnight and never duplicate a second between tabs',()=>{
 const events=[clock(-20,15),clock(-17,46),clock(40,90),clock(70,310),clock(12,8)];
 const days=studyTimeByDay(events,midnight+80000);
 assert.equal(days.get(yesterday),20000);
 assert.equal(days.get(midnight),80000);
 assert.equal(observedStudySeconds(events,yesterday,midnight+80000),100);
 const log=studyLog(events,{now:midnight+80000});
 assert.equal(log.get(midnight).seconds,80);
 assert.equal(log.get(midnight).active,false);
 assert.equal(studyDuration(4029,translate('vi')),'1 giờ 7 phút');
 assert.equal(studyDuration(7200,translate('en')),'2 hr');
});

test('a time preference is explicit, respects a later saved goal and never sets a path',()=>{
 const on=event(1,'study-clock-v1',{enabled:true}),off=event(2,'study-clock-v1',{enabled:false});
 assert.equal(learningGoal([on],false).direction,'play');
 assert.equal(learningGoal([on],true).experience,undefined);
 assert.equal(learningGoal([on],true).trackTime,true);
 const goal=event(0,'learning-goal-v1',goalPayload('listening',15,5,true));
 assert.deepEqual(learningGoal([on,off,goal],true),goalPayload('listening',15,5));
 const saved=event(3,'learning-goal-v1',goalPayload('reading',30,7));
 assert.deepEqual(learningGoal([saved,on,goal],true),saved.payload);
 assert.deepEqual(studyLog([on,goal,off]).dates,[]);
});

test('check-ins require an actual finish, count answered questions, deduplicate sessions and allow real retries',()=>{
 const form={form:'a',session:'id'},paper={setId:'one',sessionId:'s',answers:['yes','','  ','no']};
 const events=[
  event(-70,'personal-check-v1',{...form,phase:'open'}),
  event(-50,'personal-check-draft-v1',{...form,answers:['yes']},'draft'),
  event(-47,'personal-check-v1',{...form,phase:'finish',answers:['one']}),
  event(-45,'academic-open-v1',paper),event(-25,'academic-practice-v1',{...paper,answers:['','']}),
  event(-3,'path-study-v1',{unit:'one'}),event(-2,'guide-v1'),
  event(2,'personal-check-v1',{...form,phase:'finish',answers:['one','two','three']}),
  event(3,'academic-practice-v1',paper),event(4,'academic-practice-v1',paper),
  event(5,'academic-practice-v1',{...paper,sessionId:'again'})
 ];
 const log=studyLog(events.reverse());
 assert.deepEqual(log.get(yesterday),{active:false,questions:0,lessons:0,kinds:[],seconds:0});
 assert.deepEqual(log.get(midnight),{active:true,questions:7,lessons:3,kinds:['check','exam'],seconds:0});
 assert.equal(log.dates.length,3);
});

test('five quick answers across two dates count as one round, separate from guided work',()=>{
 const activities=new Map([0,1,2,3,4].map(i=>[i,{id:i,missionId:'story',type:'choice',options:[{id:'a'},{id:'b'}],answer:'a'}]));
 const missions=new Map([['story',{activities:[...activities.values()]}]]);
 const answer=(at,i,extra)=>event(at,undefined,{activityId:i,answer:'b',...extra},'attempt');
 const quick=i=>({quickIndex:i,quickSessionId:'one'});
 const events=[...Array.from({length:5},(_,i)=>answer(i-3,i,quick(i))),
  answer(3,3,quick(3)),event(4,'quick-practice-v1',{index:5}),answer(5,1),answer(6,1)];
 const log=studyLog(events,{activities,missions});
 assert.equal(log.get(yesterday).questions,3);
 assert.equal(log.get(yesterday).lessons,0);
 assert.equal(log.get(midnight).questions,4);
 assert.equal(log.get(midnight).lessons,1);
 assert.equal(log.streak(midnight),2);
 assert.equal(log.streak(shiftDay(midnight,1)),0);
 const next=studyLog([...events,...[0,2,3,4].map(i=>answer(7+i,i))],{activities,missions});
 assert.equal(next.get(midnight).lessons,2);
 assert.deepEqual(studyWeek(next,midnight).map(d=>d.active),[false,false,false,false,false,true,true]);
});

test('finished games, listening and course work share the same date without inventing answers',()=>{
 const memory={cards:['a','b','c','a','b','c'],found:['a','b','c'],turns:5};
 const events=[
  event(1,'memory-pairs-v1',{session:{...memory,found:['a']}}),
  event(2,'memory-pairs-v1',{session:memory}),
  event(3,'little-play-v1',{session:{index:4,deck:['a','b','c','d']}}),
  event(4,'studio-dialogue-v1',{scenarioId:'one',run:'a',choices:[0],complete:false}),
  event(5,'studio-dictation-v1',{clipId:'one',answer:'a',run:'a'}),
  event(6,'course-session-v1',{unit:'words',session:'s',indices:[0,1],answers:['cat','dog']})
 ];
 const log=studyLog(events);
 assert.deepEqual(log.get(midnight),{active:true,lessons:4,questions:3,kinds:['games','listening','course'],seconds:0});
 for(const language of ['en','vi']){
  const view=weekView(log,3,language,midnight);
  assert.equal(view.match(/data-action="study-date"/g).length,7);
  const days=[...view.matchAll(/aria-label="([^"]+)" aria-pressed="(?:true|false)"[^>]*>\s*<span>([^<]+)<\/span> <b>(\d+)<\/b>/g)];
  assert.equal(days.length,7);
  for(const [,name,weekday,date] of days)assert.ok(name.startsWith(weekday+' '+date+' '),name);
  assert.match(view,/data-day-lessons>4</);
  assert.match(view,/data-day-questions>3</);
 }
 assert.equal(searchGuide({query:'diem danh'})[0].to,'journal');
 assert.equal(searchGuide({query:'study time'})[0].to,'journal');
});

test('recovery remembers only read-only shelf entries and never replays exams, lessons or scores',async()=>{
 const {recoveryShelf}=await import('../src/offline.js');
 assert.deepEqual(recoveryShelf('academic-track','ielts'),{action:'academic-track',value:'ielts'});
 assert.deepEqual(recoveryShelf('course','ignored'),{action:'course',value:''});
 for(const name of ['academic-start','academic-resume','path-unit','check-start','submit','choose-profile','study-clock']){
  assert.equal(recoveryShelf(name,'ielts'),undefined);
 }
 assert.equal(recoveryShelf('academic-track','not-a-shelf'),undefined);
});
