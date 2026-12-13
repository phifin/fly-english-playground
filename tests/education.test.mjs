import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {markedTranscript} from '../src/course-corrections.js';
import {longerMessages} from '../src/course-messages.js';
import {practiceIndex,edition,recorded,focusFor,drillDraft} from '../src/focused-practice.js';
import {task,reason} from '../src/drill-tasks.js';
import {translate} from '../src/learning-doors.js';
import {usageNote,fieldPrompt} from '../src/field-library.js';
import {progressFor,units} from '../src/path-model.js';
import {visitPath,pathView} from '../src/path-session.js';
import {currentTask} from '../src/path-revisions.js';
import {academicEditions,academicSets} from '../src/academic-content.js';
import {examProgress,trackSkills,lookupSet,restorePaper} from '../src/academic-session.js';
import {academicCorrection} from '../src/academic-review-evidence.js';
import {documentGroup,paperOptions} from '../src/academic-paper.js';
import {permute} from '../src/practice-order.js';

const get=async filename=>JSON.parse(await readFile(new URL(filename,import.meta.url)));
const drill=await get('../data/published/drills/index.json'),index=practiceIndex(drill);
const en=translate('en'),vi=translate('vi');
test('long four-option papers avoid repeated key cycles while preserving saved response values',()=>{
 for(const paper of academicSets){
  const order=[];
  for(const [i,item] of paper.items.entries()){
   if(item.options?.length!==4)continue;
   const choices=paperOptions(paper,i);
   assert.deepEqual(choices,paperOptions(paper,i));
   assert.deepEqual(new Set(choices),new Set(item.options));
   order.push(choices.indexOf(item.keys[0]));
  }
  if(order.length<6)continue;
  for(let period=1;period<=Math.min(4,order.length/2);period++){
   assert.ok(order.some((p,i)=>p!==order[i%period]),paper.id);
  }
 }
});
test('each listening decision plays its own message and transcript use is never independent evidence',async()=>{
 const u=units.get('dictation'),events=[],played=[];
 const api={events,history:[],level:'B1',speak:s=>played.push(s),write:(kind,payload)=>{
  events.push({kind,payload,id:String(events.length),at:new Date(1000*events.length).toISOString()});
 }};
 const choose=(s,name,value)=>visitPath(s,'path-'+name,{dataset:{value:String(value)}},api);
 const lesson={page:'lesson',path:'travel',unit:u.id};
 for(const i of [0,1,2,3]){
  const s=await choose(lesson,'begin',i);
  await choose(s,'audio',i);
  assert.equal(played[i],u.audio[i]);
  assert.doesNotMatch(pathView(s,events,'B1',[],'en'),/data-path-transcript/);
  if(i===1||i===3){
   await choose(s,'transcript',i);
   assert.match(pathView(s,events,'B1',[],'vi'),/data-path-transcript/);
   if(i===3)assert.match(pathView(await choose(lesson,'begin',i),events,'B1',[],'en'),/data-path-transcript/);
  }
  await choose(s,'answer',1);
  const view=pathView(s,events,'B1',[],'en');
  assert.match(view,/data-path-transcript/);
  assert.equal(view.includes('With transcript support'),i===1||i===3);
  assert.equal(view.includes('Supported practice'),i===1||i===3);
 }
 assert.deepEqual(progressFor(events).rows.get(u.id).first.map(x=>x.index),[2]);
 assert.deepEqual(played,['We can’t stay for lunch.','She could have forgotten the meeting.','I turned the lights off before I left.','I’ll bring you a cup of tea.']);
});
test('every challenge in the randomized sample of the 111 earlier lessons has a resolution',async()=>{
 // Historical task index, key position in the shuffled copy, answer or abstention.
 const sample=await get('../data/reviews/path-blind.json');
 assert.equal(Object.keys(sample).length,111);
 let agreements=0,rewrites=0,partLabels=0;
 for(const [id,answers] of Object.entries(sample)){
  const u=units.get(id);
  assert.equal(new Set(answers.map(a=>a[0])).size,3);
  for(const [i,key,choice] of answers){
   assert.ok(u.tasks[i]&&['A','B'].includes(key));
   if(choice===key){agreements++;continue;}
   assert.equal(choice,'?');
   if(id==='toeic-intro'){
    assert.equal(currentTask(u,i)[1],['Part 5','Part 7 · Multiple documents'][i]);
    partLabels++;
   }else{
    assert.notDeepEqual(currentTask(u,i),u.tasks[i]);
    rewrites++;
   }
  }
 }
 assert.deepEqual([agreements,rewrites,partLabels],[328,3,2]);
});
test('independent answers for the 12 new listening scripts, exact replay evidence and varied positions',()=>{
 const expected=['231','123','312','213','321','132','213','123','312','231','123','231'];
 let mixed=0;
 assert.equal(longerMessages.length,expected.length);
 longerMessages.forEach((u,i)=>{
  const order=u.items.map((q,j)=>{
   assert.deepEqual(q.keys,[q.options[Number(expected[i][j])-1]]);
   assert.match(markedTranscript(u,q),/<mark>.+<\/mark>/s);
   return permute(q.options,u.id+'-'+j).indexOf(q.keys[0]);
  });
  if(new Set(order).size!==3)mixed++;
 });
 assert.ok(mixed>=5);
});
test('the public index supports a last round, cross-book navigation, durable drafts and malformed history',()=>{
 const track=index.tracks.find(t=>t.count>82);
 for(const n of [1,80,81,track.count])assert.equal(index.locate(edition(track,n)).number,n);
 for(const n of [0,-1,track.count+1,2.25,NaN])assert.equal(edition(track,n),undefined);
 assert.deepEqual(focusFor('software'),{context:'digital'});assert.deepEqual(focusFor('dictation'),{area:'listen'});
 const id=edition(track,81),s={round:{id},answers:['blue'],step:1,typed:'half',reveals:1};
 const p=drillDraft(s);
 assert.ok(p.supported);
 const event={kind:'draft',payload:p};
 assert.equal(recorded([event],index).drafts.get(id).typed,'half');
 assert.equal(recorded([{...event,payload:{...p,unit:'../unknown'}}],index).drafts.size,0);
 const result=recorded([event,{kind:'attempt',payload:{...p,answer:Array(10).fill('answer')}}],index);
 assert.equal(result.drafts.size,0);assert.equal(result.done.size,1);
});
test('a first-person negative tag expands as a whole and written answers accept curly apostrophes',()=>{
 const q=task([1,0,"I'm late, aren't I?",'expand',10,6,'are not'],[]);
 assert.equal(q.key,'am I not');assert.equal(q.matches('ARE NOT'),false);assert.ok(q.matches(' am   I not '));
 assert.match(reason(q,en,q.key),/short negative/);assert.match(reason(q,vi,q.key),/rút gọn/);
 assert.ok(task([2,0,"I can't wait.",'hear',0,12,''],[]).matches('I can’t wait'));
});
test('source boundaries disambiguate repeated anchors and idiomatic scope',()=>{
 assert.equal(fieldPrompt({mode:'next',focus:'The more',key:'popcorn',evidence:'The more popcorn you eat, the more you want.'}),'The more ____ you eat, the more you want.');
 assert.match(usageNote({key:'twice',evidence:'Twice as much'},vi),/gấp đôi/);
 assert.match(usageNote({key:'nothing',evidence:'I could see nothing but fog.'},en),/only/);
});
test('turn revisions preserve earlier results without treating them as independent transfer',()=>{
 const u=units.get('zero-have');
 assert.match(currentTask(u,3)[0],/in the bag/);
 const make=(experience,answer)=>({kind:'mission',at:'2026-12-13T13:0'+(answer?'1':'0')+':00Z',id:experience,
  payload:{experience,unit:u.id,index:3,turn:'old',answer,resumed:false}});
 const r=progressFor([make('path-open-v1'),make('path-answer-v1',1)]).rows.get(u.id);
 assert.ok(r.last.get(3).previous);assert.ok(r.last.get(3).ok);assert.equal(r.first.length,0);
});
test('retired papers retain their answers and resumable drafts without counting the new edition as fresh',()=>{
 const old=academicEditions.find(s=>s.supersededBy&&s.checkpoint),replacement=lookupSet(old.supersededBy);
 assert.ok(!academicSets.includes(old)&&academicSets.includes(replacement));
 const make=(experience,kind,extra={})=>({kind,at:'2026-12-13T10:00:00Z',id:experience,
  payload:{experience,setId:old.id,sessionId:'run',...extra}});
 const opened=make('academic-open-v1','mission'),answers=old.items.map(q=>q.keys[0]);
 const draft=make('academic-draft-v1','draft',{activityId:'academic-paper:'+old.id,answers});
 const progress=examProgress([opened,draft]);
 assert.deepEqual(restorePaper('me',progress.active.get(old.id),true).answers,answers);
 assert.ok(progress.seen.has(replacement.id));
 const history=examProgress([opened,draft,make('academic-practice-v1','mission',{answers})]).history;
 assert.equal(history[0].evidence,'superseded');assert.equal(history[0].result.score,answers.length);
 assert.deepEqual(trackSkills(history),[]);
});
test('the new linked invoice cites all three source documents and spelling gaps match suffix length',()=>{
 const order=lookupSet('linen-orders-check-v1');
 assert.deepEqual(documentGroup(order,11),[2,3,4]);
 assert.deepEqual(new Set(academicCorrection(order,11).excerpts.map(e=>e.doc)),new Set([2,3,4]));
 const q=lookupSet('sound-lab-check-v1');
 assert.match(q.docs[0],/head_{6}\./);
 assert.equal(academicCorrection(q,7).excerpts[0].parts.find(r=>r.focus).text,'headphones');
});
