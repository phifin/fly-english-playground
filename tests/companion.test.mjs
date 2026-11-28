import test from 'node:test';
import assert from 'node:assert/strict';
import {goalPayload,learningGoal,dailySuggestion,studyWeek} from '../src/companion.js';
import {checkForms,checkHistory,nextCheck} from '../src/check-ins.js';
import {guardianChildren,assignmentTask,familyAssignment} from '../src/guardian.js';
import {calendarReminder} from '../src/offline-learning.js';
import {learningEvidence} from '../src/learning-notebook.js';
import {indexContent,deriveProgress} from '../src/learning.js';
import {academicResult} from '../src/academic-session.js';
import {courseProgress,courseResult} from '../src/course.js';
import {readFile} from 'node:fs/promises';
const event=(payload,n,kind='mission')=>({kind,payload,id:'event-'+n,at:new Date(1760000000000+n*600000).toISOString()});
const pack=JSON.parse(await readFile(new URL('../data/published/atlas.json',import.meta.url),'utf8'));
const {activities}=indexContent(pack);
const base={level:'B1',readerReady:true,language:'en',events:[],progress:{records:{},due:[]}};
test('daily study responds to goals, time, interrupted work and reading readiness',()=>{
 const withGoal=(goal,min=5)=>({...base,events:[event(goalPayload(goal,min,3),1)]});
 assert.equal(dailySuggestion(withGoal('listening')).action,'studio-dictation');
 assert.equal(dailySuggestion(withGoal('listening',15)).action,'studio-stories');
 assert.equal(dailySuggestion(withGoal('conversation')).action,'studio-conversations');
 assert.equal(dailySuggestion({...withGoal('exam'),readerReady:false}).action,'little-open');
 assert.equal(dailySuggestion({...base,quick:{ids:['a','b'],index:1}}).action,'quick-start');
 assert.equal(goalPayload('exam',7,55),null);
 assert.equal(learningGoal([event({experience:'academic-plan-v1',track:'ielts',minutes:15,target:'',examDate:''},2)],true).direction,'exam');
 const week=studyWeek(['2026-03-11T12:00:00','2026-03-11T16:00:00','2026-01-03T14:00:00'],new Date(2026,2,12,20));
 assert.equal(week.length,7);assert.equal(week.filter(d=>d.active).length,1);
});
test('a reserved check requires an actual opening and answers, resumes, and tracks previous exposure',()=>{
 const level='C1',events=[],first=nextCheck(checkHistory(events),level).form;
 const data={experience:'personal-check-v1',form:first.id,session:'one'},answers=first.items.map(q=>q.keys[0]);
 const finish={...data,phase:'finish',answers};
 assert.equal(checkHistory([event(finish,1)]).sessions.size,0);
 events.push(event({...data,phase:'open'},1));
 events.push(event({...data,experience:'personal-check-draft-v1',activityId:'personal-check:one',answers:[answers[0],'','']},2,'draft'));
 assert.equal(nextCheck(checkHistory(events),level).active.answers[0],answers[0]);
 events.push(event({...finish,answers:['unfinished']},3));assert.equal(checkHistory(events).sessions.get('one').done,false);
 events.push(event(finish,4));assert.deepEqual(checkHistory(events).sessions.get('one').correct,[true,true,true]);
 const other=nextCheck(checkHistory(events),level);assert.notEqual(other.form.id,first.id);
 events.push(event({...data,phase:'open',session:'two'},5));assert.equal(checkHistory(events).sessions.get('two').familiar,true);
 assert.equal(checkForms.size,12);const prompts=new Set();
 for(const form of checkForms.values())for(const item of form.items){assert.ok(!prompts.has(item.prompt));prompts.add(item.prompt);assert.ok(item.why&&item.keys.length);if(item.options)assert.ok(item.options.includes(item.keys[0]));}
 assert.equal(prompts.size,36);
});
test('guardian suggestions stay within the owning local or signed-in profile relationship',()=>{
 const parent={id:'guardian',kind:'independent',cloudOwnerUid:'a'},child={id:'child',kind:'dependent',guardianId:'guardian',cloudOwnerUid:'a'};
 const profiles=[child,{...child,id:'other',cloudOwnerUid:'b'},{...child,id:'sibling',guardianId:'someone'}];
 assert.deepEqual(guardianChildren(parent,profiles,{uid:'a'}),[child]);assert.deepEqual(guardianChildren(parent,profiles,{uid:'b'}),[]);
 assert.ok(assignmentTask('pictures',false));assert.ok(!assignmentTask('reading',false));
 const receipt=event({experience:'family-assignment-v1',guardian:'guardian',task:'lesson'},8);
 const result=event({experience:'course-session-v1',unit:'course-a1-rooms-v1',indices:[0],answers:['text'],supported:false},10);
 assert.equal(familyAssignment(child,[result,receipt],{course:{courseResult}}).complete,true);
 assert.equal(familyAssignment(child,[{...result,at:event({},1).at},receipt],{course:{courseResult}}).complete,false);
 assert.equal(familyAssignment({...child,guardianId:'x'},[receipt]),null);
});
test('notebook regrades stored answers and keeps misses after a later correct response',()=>{
 const a=[...activities.values()].find(a=>a.type==='choice'),wrong=a.options.find(o=>o.id!==a.answer).id;
 const input=(answer,n)=>event({activityId:a.id,missionId:a.missionId,answer,supported:false},n,'attempt');
 const history=[input(wrong,1),input(wrong,2),input(a.answer,3),event({experience:'academic-practice-v1',setId:'bad',answers:[]},4)];
 const result=learningEvidence({events:history,progress:deriveProgress(history,pack),activities,course:{courseResult,courseProgress},academic:{academicHistory:events=>events.filter(e=>academicResult(e.payload))}});
 assert.equal(result.mistakes.length,1);const note=result.mistakes[0];
 assert.equal(note.misses,2);assert.equal(note.resolved,true);assert.equal(note.answer,a.options.find(o=>o.id===wrong).text);
 assert.equal(result.topics[0].independent.size,0);assert.equal(result.dates.length,3);
});
test('a weekday reminder after Friday’s slot starts on Monday and uses local time',()=>{
 const file=calendarReminder('18:15','weekdays','en','opaque-id',new Date(2026,10,20,20));
 assert.match(file,/DTSTART:20261123T181500\r\n/);assert.match(file,/BYDAY=MO,TU,WE,TH,FR/);
 assert.throws(()=>calendarReminder('25:15','daily','en','id'));
 assert.throws(()=>calendarReminder('08:00','daily','en','id\r\nCONTACT:bad'));
});

test('optional active study time excludes idle gaps, hidden time, other learners and overlapping tabs',async()=>{
 const {studyTimeMeter,observedStudySeconds}=await import('../src/study-time.js');
 assert.equal(learningGoal([event(goalPayload('reading',15,3,true),1)],true).trackTime,true);
 assert.equal(Boolean(learningGoal([event(goalPayload('reading',15,3),1)],true).trackTime),false);
 const spans=[], meter=studyTimeMeter((owner,payload)=>spans.push({owner,payload,kind:'mission'}));
 meter.enter('first',0);meter.interact(40000);meter.interact(60000);
 meter.interact(160000);meter.interact(170000);meter.enter(null,185000);
 meter.interact(188000);meter.enter('second',190000);meter.interact(200000);meter.enter(null,200000);
 assert.deepEqual(spans.map(r=>[r.owner,r.payload.start,r.payload.end]),[['first',0,60000],['first',160000,170000],['second',190000,200000]]);
 const first=spans.filter(r=>r.owner==='first');
 const otherTab={kind:'mission',payload:{experience:'study-time-v1',start:35000,end:62000}};
 assert.equal(observedStudySeconds([...first,otherTab],10000,180000),62);
});
