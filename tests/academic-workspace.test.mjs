import test from 'node:test';
import assert from 'node:assert/strict';
import {academicSets} from '../src/academic-content.js';
import {academicView} from '../src/academic.js';
import {academicDraft,academicResult,examProgress,lookupSet,restorePaper,trackSkills} from '../src/academic-session.js';
import {documentGroup,paperDeadline,paperState,paperSubmission,supportsRehearsal} from '../src/academic-paper.js';
import {maxMarks,maxNote,sourceKey,validMarks} from '../src/passage-marks.js';
import {sourceText} from '../src/academic-workspace.js';
import {pageHighlights,changeHighlight} from '../src/book-highlights.js';
import {readingBooks} from '../src/reading-books.js';
import {openMemoryStore,validateEvent} from '../src/storage.js';

const time=n=>new Date(Date.UTC(2026,11,13,10,n)).toISOString();
const event=(n,payload,kind='mission')=>({id:'receipt-'+n,kind,at:time(n),payload});
const open=(n,set,id,rehearsal=false)=>event(n,{experience:'academic-open-v1',setId:set.id,sessionId:id,timed:rehearsal,rehearsal});
const roof=lookupSet('roof-v1'),canal=lookupSet('canal-tiles-check-v1');
const mark={start:0,end:9,note:'Initial date'};
const render=(events,state)=>academicView({language:'en',events,state});

test('source offsets span text fragments, ignore layout labels and fail closed on a different source',()=>{
  const set={id:'read-v1',docs:['A. Three','B. Five']};
  const r={key:sourceKey(set),marks:[{...mark,start:3,end:10},mark,{start:10,end:20,note:''},
    {start:1.1,end:2,note:''},{start:0,end:1,note:'a'.repeat(maxNote+1)}]};
  const marks=validMarks(set,r);
  assert.equal(marks.length,1);
  assert.equal(validMarks({...set,docs:['A. Other','B. Five']},r).length,0);
  assert.equal(validMarks({...set,id:'read-v2'},r).length,0);
  const html=sourceText(set,marks,en=>en);
  assert.equal((html.match(/data-mark="0"/g)??[]).length,2);
  assert.match(html,/>Three<\/mark>/);
  assert.match(html,/>B\.<\/mark>/);
});

test('draft, result, restored learner and fresh retry have independent workspace state',async()=>{
  const first=await openMemoryStore(),restored=await openMemoryStore();
  const profile=await first.createProfile({name:'Marina',kind:'independent',guardianId:null});
  const other=await first.createProfile({name:'Nora',kind:'independent',guardianId:null});
  const opening=open(1,roof,'session');
  await first.appendEvent(profile.id,opening);
  const a=restorePaper(profile.id,examProgress([opening]).active.get(roof.id),false);
  a.answers[1]='TRUE';
  a.workspace.marks.push(mark);a.workspace.flags.push(2);a.workspace.current=3;
  await first.appendEvent(profile.id,event(2,academicDraft(a),'draft'));
  await restored.importAll(await first.exportAll());
  assert.equal((await restored.getEvents(other.id)).length,0);
  const events=await restored.getEvents(profile.id);
  const resumed=restorePaper(profile.id,examProgress(events).active.get(roof.id),true);
  assert.equal(resumed.answers[1],'TRUE');assert.deepEqual(resumed.workspace,a.workspace);
  assert.equal(resumed.supported,false);
  const wrong=event(3,{...academicDraft(a),setId:'labels-v1',activityId:'academic-paper:labels-v1'},'draft');
  assert.equal(examProgress([opening,wrong]).active.get(roof.id).draft,undefined);
  const answers=roof.items.map((q,i)=>['q'+i,q.keys[0]]);
  const result=event(4,paperSubmission(resumed,roof,new Map(answers)));
  await restored.appendEvent(profile.id,result);
  const retry=open(5,roof,'repeat');
  const records=[...events,result,retry];
  const progress=examProgress(records);
  assert.equal(progress.history[0].result.score,5);
  assert.equal(progress.history[0].evidence,'practice');
  const fresh=restorePaper(profile.id,progress.active.get(roof.id),false);
  assert.equal(fresh.workspace.marks.length,0);assert.equal(fresh.workspace.flags.length,0);
  assert.doesNotMatch(render(records,fresh),/Initial date/);
  const review=render(records,{record:result.id});
  assert.match(review,/Initial date/);assert.match(review,/Marked for review/);
  assert.doesNotMatch(review,/data-mark="/);
});

test('rehearsal uses the original deadline, excludes late edits, scores blanks and never diagnoses them as a skill error',()=>{
  const opening=open(0,canal,'rehearsal',true);
  const initial=restorePaper('N',examProgress([opening]).active.get(canal.id),false);
  initial.answers[0]='FALSE';
  const events=[opening,event(1,academicDraft(initial),'draft')];
  const resumed=restorePaper('N',examProgress(events).active.get(canal.id),true);
  const deadline=paperDeadline(resumed,canal);
  assert.equal(deadline,Date.parse(time(20)));
  const edits=new Map([['q0','TRUE'],['q1','TRUE']]);
  assert.equal(paperSubmission(resumed,canal,edits,deadline-1).answers[0],'TRUE');
  const saved=paperSubmission(resumed,canal,edits,deadline+1000);
  assert.equal(saved.elapsedMs,1200000);
  assert.equal(saved.answers[0],'FALSE');assert.equal(saved.answers[1],'');
  assert.equal(academicResult(saved).score,1);assert.equal(academicResult({...saved,rehearsal:false}),null);
  assert.equal(academicResult({...saved,supported:true}),null);
  assert.equal(academicResult({...saved,elapsedMs:1200001}),null);
  assert.equal(examProgress([event(21,saved)]).history.length,0);
  const completed=[...events,event(21,saved)];
  const progress=examProgress(completed);
  assert.equal(progress.active.size,0);
  assert.equal(trackSkills(progress.history).length,1);
  assert.equal(trackSkills(progress.history)[0].total,1);
  assert.equal(trackSkills(progress.history)[0].missed,0);
  assert.equal((render(completed,{record:'receipt-21'}).match(/data-correction="unanswered"/g)??[]).length,13);
});

test('each rehearsal has a reading source for every question and only the tools that belong to its format',()=>{
  const eligible=academicSets.filter(supportsRehearsal);
  assert.equal(eligible.length,12);
  for(const set of eligible) {
    const state=restorePaper('N',examProgress([open(0,set,'timed',true)]).active.get(set.id),false);
    const html=render([],state);
    assert.doesNotMatch(html,/academic-gloss|data-from-selection|academic-word-menu|exam-explanation/);
    assert.equal(html.includes('data-paper-flag='),set.track!=='toefl');
    assert.equal(html.includes('data-highlight '),set.track==='ielts');
    assert.equal(html.includes('data-position='),set.track!=='toefl');
    const forged=paperState(set,{flags:[1,1,-1,0.5],key:sourceKey(set),marks:[mark]},true);
    assert.equal(forged.flags.length,set.track==='toefl'?0:1);
    assert.equal(forged.marks.length,set.track==='ielts'?1:0);
    set.items.forEach((_,i)=>assert.ok(documentGroup(set,i).every(d=>Boolean(set.docs[d]))));
  }
  assert.deepEqual(documentGroup(lookupSet('print-room-check-v1'),9),[2,3]);
  assert.deepEqual(documentGroup(lookupSet('replica-check-v1'),7),[1,2,3]);
  assert.doesNotMatch(render([],{track:'school'}),/academic-rehearse/);
});

test('bounded notes and longest valid responses fit in one event on every edition',()=>{
  for (const set of academicSets) {
    const state=restorePaper('N',examProgress([open(0,set,'draft')]).active.get(set.id),false);
    state.workspace.marks=Array.from({length:maxMarks},(_,i)=>({start:i,end:i+1,note:'ệ'.repeat(maxNote)}));
    state.answers.fill('ệ'.repeat(160));
    validateEvent(event(1,academicDraft(state),'draft'));
  }
});

test('reading highlights are tied to one book and page and allow explicit clearing after a reread',()=>{
  for (const book of readingBooks) {
    const page=pageHighlights(book,0,[]);
    const marks=changeHighlight(page,'0-'+Math.min(5,page.text.length),false);
    assert.ok(marks,book.id);
    const saved=event(0,{experience:'reading-highlights-v1',book:book.id,section:0,key:page.key,marks});
    const restored=pageHighlights(book,0,[saved]);
    assert.deepEqual(restored.marks,marks);
    assert.deepEqual(pageHighlights(book,1,[saved]).marks,[]);
    assert.equal(changeHighlight(restored,'0-1',false),null);
    assert.equal(changeHighlight(restored,'0-99999999',false),null);
    const removed=event(1,{...saved.payload,marks:changeHighlight(restored,'0-1',true)});
    assert.deepEqual(pageHighlights(book,0,[removed,saved]).marks,[]);
  }
});
