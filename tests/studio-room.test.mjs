import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {expressionUnits} from '../src/course-expressions.js';
import {chooseReply, compareDictation, completedDialogues, dialogues, dialoguePath, dictationDraft, dictationHistory,
  dictationResult, latestDialogues, narrations, openDictation, recordings, startDialogue, storyAnswers, studioStudyEvents} from '../src/studio-practice.js';
import {roomView} from '../src/studio-room.js';

const event = (payload,n=0,kind='mission') => ({id:'studio-test-'+n,kind,at:new Date(Date.UTC(2026,2,1+n)).toISOString(),payload});
test('every authored conversation can repair, branch and finish with a relevant language lesson',()=>{
  assert.equal(new Set(dialogues.map(s=>s.id)).size,dialogues.length);
  for(const s of dialogues){
    assert.ok(expressionUnits.some(u=>u.id===s.lesson));
    const reached=new Set(),endings=new Set();let clarified=false;
    function visit(run){
      const path=dialoguePath(s,run.choices);reached.add(path.key);
      assert.ok(path.history.every(message=>message.partner&&message.learner));
      assert.equal(path.complete,run.complete);
      if(path.complete){assert.equal(path.node.takeaway.length,2);endings.add(path.key);return;}
      for(const [i,option] of path.node.choices.entries()){
        const next=chooseReply(run,i);
        if(option.response){assert.equal(next.repair,i);assert.deepEqual(next.choices,run.choices);clarified=true;}
        else{assert.ok(next.choices.length<Object.keys(s.nodes).length);visit(next);}
      }
    }
    visit(startDialogue(s.id,[]));
    assert.equal(reached.size,Object.keys(s.nodes).length,s.id);
    assert.ok(endings.size>=2&&clarified,s.id);
  }
});
test('dialogue resume and lifetime milestones retain a previous completion during a new run',()=>{
  let run=startDialogue('cafe-order-v1',[]);const events=[];
  for(const index of [1,0,1,1]){run=chooseReply(run,index);events.push(event(run,events.length));}
  assert.equal(run.complete,true);
  const replay=chooseReply(startDialogue(run.scenarioId,events,true),2);events.push(event(replay,4));
  const forged={...replay,complete:true};events.push(event(forged,5));events.push(event(run,6));
  assert.deepEqual([...completedDialogues(events)],[run.scenarioId]);
  assert.deepEqual(studioStudyEvents(events).map(e=>e.id),['studio-test-3']);
  assert.equal(startDialogue(run.scenarioId,events.slice(0,5)).run,replay.run);
  assert.equal(latestDialogues([event({...run,choices:[400]})]).size,0);
});
test('dictation accepts equivalent number, spelling, case and contraction forms, and locates omissions and additions',()=>{
  for(const clip of recordings){
    assert.equal(compareDictation(clip.script,clip.script.toUpperCase()).correct,true);
    assert.ok(clip.tip.every(Boolean));
  }
  assert.equal(recordings.filter(c=>!c.book).length,14);
  assert.equal(recordings.filter(c=>c.book).length,20);
  for(const clip of recordings.filter(c=>c.book)){
    assert.equal(clip.media,'assets/picture-readers/'+clip.book.code+'/'+clip.page+'.mp3');
    assert.equal(clip.script,clip.book.pages[clip.page-1].paragraphs[0].replace(/[\[\]]/g,''));
  }
  assert.ok(compareDictation('She is stretching.',"She's stretching").correct);
  assert.ok(compareDictation('One elephant is going to drink water.','1 elephant is going to drink water').correct);
  assert.equal(compareDictation("I'd like a ticket to Warsaw, please.",'I would like a ticket to Warsaw please').correct,true);
  assert.equal(compareDictation('It is more than 3 kilometers to the station.','It’s more than three kilometres to the station!').correct,true);
  assert.equal(compareDictation("He came at 3 o'clock in the afternoon.","he came at three o clock in the afternoon").correct,true);
  const diff=compareDictation("There's a bus every fifteen minutes.",'There is a train every fifty minutes');
  assert.deepEqual(diff.missing,['bus','fifteen']);assert.deepEqual(diff.extra,['train','fifty']);
  assert.deepEqual(compareDictation('It is cold and cold.','it is cold').missing,['and','cold']);
  assert.equal(compareDictation('Hello','.'.repeat(50)),null);
  assert.equal(compareDictation('Hello','X'.repeat(321)),null);
});
test('dictation validates playback or requested assistance, restores draft and distinguishes familiar material',()=>{
  const d=openDictation([],'C1');assert.equal(recordings.find(c=>c.id===d.clipId).level,'B1');
  d.answer='a saved partial answer';d.dirty=true;
  assert.equal(dictationResult(d),null);
  const draft=event(dictationDraft(d),0,'draft');
  assert.equal(openDictation([draft],'A1').answer,d.answer);
  d.transcriptUsed=true;d.answer=recordings.find(c=>c.id===d.clipId).script;
  const checked=event(dictationResult(d).payload,1);
  const history=dictationHistory([checked,draft]);
  assert.equal(history.drafts.size,0);assert.equal(history.last.get(d.clipId).transcriptUsed,true);
  assert.equal(openDictation([draft,checked],'A1',d.clipId).familiar,true);
  assert.equal(studioStudyEvents([draft,event({...checked.payload,matched:0},3),checked]).length,1);
  d.feedback={correct:true};assert.equal(dictationDraft(d),null);assert.equal(dictationResult(d),null);
});
test('studio editions preserve their media and expose usable controls in both guidance languages',async()=>{
  const digests=['ba193cc2229729d473fdd9b12e8a3d421989d9495927e63feca20fe9b4de9283','fcd41f3dc088676eda2884322b4e62a589e6fc6fb80eaf8eb8e141958254f092','d227bf49867d71dad4c488ae0b1e247826319223ca8c401855770dde1c17f6e8'];
  for(const [i,s] of narrations.entries()){
    const bytes=await readFile(new URL('../assets/narration/'+s.id+'.mp3',import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),digests[i]);
    for(const [j,[start,end,words]] of s.passages.entries()){
      assert.ok(start>=0&&start<end&&end<s.seconds+1&&words.length>10);
      if(j)assert.ok(start>=s.passages[j-1][1]);
    }
    const valid=event({experience:'studio-story-v1',storyId:s.id,index:0,choice:s.questions[0].key});
    assert.ok(s.questions.every(q=>q.options[q.key]&&new Set(q.options).size===q.options.length&&q.why));
    assert.deepEqual([...storyAnswers([valid,event({...valid.payload,choice:7},1)],s)],[[0,s.questions[0].key]]);
    for(const language of ['en','vi']){
      const html=roomView({state:{page:'story',story:s.id},language,events:[valid]});
      assert.match(html,/preload="none"/);assert.match(html,/data-studio-narration/);
      assert.ok(html.includes(s.narrator)&&html.includes(s.source)&&html.includes(s.questions[0].prompt));
    }
  }
});


test('conversation shelves are bounded and every scene is reachable by level',()=>{
  const menu=(sceneBand,scenePage=0)=>roomView({state:{page:'conversations',sceneBand,scenePage},language:'vi',events:[]});
  assert.equal(dialogues.length,30);
  assert.equal(menu('all').match(/class="scene-choice"/g).length,6);
  const pages=[0,1,2,3,4].map(page=>menu('all',page)).join('');
  for(const scene of dialogues){
    const selector='data-value="'+scene.id+'"';
    assert.ok(pages.includes(selector)&&menu(scene.level).includes(selector));
  }
  assert.match(menu('resume'),/Chưa có bài phù hợp/);
});
