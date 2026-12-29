import assert from 'node:assert/strict';
import test from 'node:test';
import {lessonStamp} from '../src/lesson-art.js';
import {academicSets} from '../src/academic-content.js';
import {academicGlosses, academicView} from '../src/academic.js';
import {academicDraft, examProgress, lookupSet, nextExamStudy, restorePaper, trackSkills} from '../src/academic-session.js';
import {currentAcademicPlan, examPlan} from '../src/academic-plan.js';
import {vocabularyProgress} from '../src/reading-progress.js';
import {openMemoryStore} from '../src/storage.js';

const time = n => new Date(Date.UTC(2026,10,1,12,n)).toISOString();
const event = (n, experience, data, kind='mission') => ({id:'event-'+n,kind,at:time(n),payload:{experience,...data}});
const op = (n,setId,sessionId,timed=false) => event(n,'academic-open-v1',{setId,sessionId,timed});
const finish = (n,set,sessionId,overrides={}) => event(n,'academic-practice-v1',{setId:set.id,sessionId,
  conditionsVersion:1,supported:false,resumed:false,answers:set.items.map(q=>q.keys[0]),...overrides});
const roof = lookupSet('roof-v1'), check = lookupSet('replica-check-v1');

test('catalogue art follows the subject, never questions or learner responses',()=>{
  assert.equal(lessonStamp('An experiment in a garden','ielts'),lessonStamp('','garden'));
  assert.notEqual(lessonStamp('Orbits and motion','ielts'),lessonStamp('Cooling Canal Yard','ielts'));
  assert.equal(lessonStamp('Unfamiliar title','listening'),lessonStamp('','audio'));
  assert.doesNotMatch(lessonStamp('<unknown>','__proto__'),/unknown|proto/);
});

test('a resumed set has a separate reading lamp, retains its list thumbnail and counts filled answers',()=>{
  const state={track:'ielts'};
  const events=[op(1,roof.id,'first'),event(2,'academic-draft-v1',{
    activityId:'academic-paper:'+roof.id,setId:roof.id,sessionId:'first',answers:['unsure','  ','','','']
  },'draft')];
  for(const language of ['vi','en']){
    const html=academicView({state,events,language});
    const recommendation=html.split('class="exam-recommendation">')[1].split('</section>')[0];
    const list=html.split('<ul class="exam-shelf">')[1].split('</ul>')[0];
    assert.match(recommendation,/data-stamp="lamp"/);
    assert.doesNotMatch(list,/data-stamp="lamp"/);
    assert.ok(list.includes(lessonStamp(roof.title[0],state.track)));
    assert.match(html,/<progress aria-hidden="true" max="5" value="1">/);
    assert.ok(html.includes(language==='vi'?'Đã trả lời 1/5 câu':'1 of 5 answered'));
    assert.doesNotMatch(html,/unsure/);
    assert.doesNotMatch(academicView({state:{set:roof.id},language,events}),/lesson-stamp|atlas-town/);
    const reopened=academicView({state,language,events:[...events,op(3,roof.id,'second')]});
    assert.match(reopened,/<progress aria-hidden="true" max="5" value="0">/);
  }
});

test('every ordinary English paper offers contextual phrases without revealing a scored key; checkpoints withhold them',()=>{
  for(const set of academicSets) {
    const notes=academicGlosses(set),state={set:set.id,answers:[]};
    const html=academicView({state,events:[],language:'vi'});
    assert.ok(html.includes(set.title[0])); assert.ok(!html.includes(set.title[1]));
    assert.match(html,/data-form="academic-paper" lang="en" translate="no"/);
    assert.equal(notes.length,set.checkpoint?0:2);
    for(const note of notes){
      assert.ok(note.context.toLowerCase().includes(note.term.toLowerCase()),set.id+' '+note.term);
      assert.ok(note.meaning&&note.vi);
      assert.ok(!set.items.some(q=>q.keys.some(k=>k.toLowerCase()===note.term.toLowerCase())));
      assert.ok(!html.includes(note.vi));
      const saved=event(1,'word-collection-v1',{action:'save',...note});
      assert.equal(vocabularyProgress([saved]).saved[0].context,note.context);
    }
    if(set.checkpoint)assert.doesNotMatch(html,/academic-gloss|exam-word-note|exam-explanation/);
    else assert.ok(academicView({state:{...state,gloss:0},events:[],language:'en'}).includes(notes[0].vi));
  }
});

test('reserved sets remember prior exposure, resumption and help across stale sessions; archived scores stay unclassified',()=>{
  const first=op(1,check.id,'first',true), resumed=event(2,'academic-resume-v1',{setId:check.id,sessionId:'first'});
  const result=finish(3,check,'first',{elapsedMs:90000});
  const second=op(4,check.id,'second',true),result2=finish(5,check,'second');
  const old=event(0,'academic-practice-v1',{setId:roof.id,answers:roof.items.map(q=>q.keys[0])});
  const ordinary=op(6,roof.id,'p'),help=event(7,'academic-help-v1',{setId:roof.id,sessionId:'p'});
  const p=examProgress([result2,old,finish(8,roof,'p'),help,ordinary,second,first,result,resumed]);
  assert.deepEqual(p.history.map(h=>[h.evidence,h.familiar,h.resumed]),[
    ['supported',true,false],['checkpoint',true,false],['checkpoint',false,true],['legacy',null,false]
  ]);
  assert.equal(p.active.size,0);
  assert.equal(p.history[2].result.elapsedMs,90000);
  const skills=trackSkills(p.history.filter(row=>row.result.set===check));
  assert.equal(skills.reduce((total,row)=>total+row.total,0),12);
  assert.equal(skills.reduce((total,row)=>total+row.firstCheck,0),0);
  const newCheck=examProgress([op(0,check.id,'fresh'),finish(1,check,'fresh')]);
  assert.equal(trackSkills(newCheck.history).reduce((total,row)=>total+row.firstCheck,0),12);
});

test('exam plans retain targets and use time, exposure and recent mistakes to suggest a different relevant set',()=>{
  const plan=examPlan('ielts',20,'2026-11-06','Complete a passage in one sitting');
  const entry=event(1,'academic-plan-v1',plan);
  assert.deepEqual(currentAcademicPlan([entry]),plan);
  assert.equal(examPlan('school',20,'2026-02-30',''),null);
  assert.equal(currentAcademicPlan([entry,event(2,'academic-plan-v1',{...plan,minutes:1200})]).target,plan.target);
  const answers=roof.items.map(q=>q.keys[0]);answers[0]='TRUE';
  const history=[op(2,roof.id,'s'),finish(3,roof,'s',{answers})];
  const practice=nextExamStudy('ielts',examProgress(history));
  assert.equal(practice.reason,'transfer');
  assert.equal(practice.skill,'evidence');
  assert.ok(practice.set.id!==roof.id&&!practice.set.checkpoint);
  const now=new Date('2026-11-01T12:00:00');
  assert.equal(nextExamStudy('ielts',examProgress([...history,entry]),now).reason,'check');
  assert.equal(nextExamStudy('ielts',examProgress([...history,event(1,'academic-plan-v1',{...plan,minutes:5})]),now).reason,'transfer');
  assert.equal(nextExamStudy('ielts',examProgress([...history,entry,op(4,'labels-v1','unfinished')]),now).reason,'resume');
  assert.equal(currentAcademicPlan([entry,event(9,'academic-plan-v1',{action:'clear'})]),null);
});

test('an interrupted exam, an assisted phrase and an optional plan survive a learner-scoped backup', async()=>{
  const source=await openMemoryStore(), restored=await openMemoryStore();
  const learner=await source.createProfile({name:'A',kind:'independent',guardianId:null});
  const other=await source.createProfile({name:'B',kind:'independent',guardianId:null});
  const opening=op(1,roof.id,'unfinished');
  const draft=restorePaper(learner.id,examProgress([opening]).active.get(roof.id),false);
  draft.answers[3]='gravel';draft.supported=true;
  const events=[opening,event(2,'academic-help-v1',{sessionId:'unfinished',setId:roof.id}),
    {id:'draft',kind:'draft',at:time(3),payload:academicDraft(draft)},
    event(4,'academic-plan-v1',examPlan('ielts',15,'','Reading detail')),
    event(5,'word-collection-v1',{action:'save',...academicGlosses(roof)[0]})];
  for(const e of events)await source.appendEvent(learner.id,e);
  const backup=await source.exportAll();await restored.importAll(backup);await restored.importAll(backup);
  const records=await restored.getEvents(learner.id),progress=examProgress(records);
  const resumed=restorePaper(learner.id,progress.active.get(roof.id),true);
  assert.equal(resumed.answers[3],'gravel');assert.equal(resumed.supported,true);assert.equal(resumed.resumed,true);
  assert.equal(progress.plan.target,'Reading detail');assert.equal(vocabularyProgress(records).saved[0].source,'academic');
  assert.equal(records.length,5);assert.deepEqual(await restored.getEvents(other.id),[]);
});
