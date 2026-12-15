// Exercise the catalogue in its own JS realm. No network, live receipt, profile,
// writable public checkout or browser is required. Source attestation is separate.
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, cpSync, readdirSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {apply, hash, atomic} from '../catalogue/register.mjs';
import {publication, anchor} from '../catalogue/publish.mjs';
import {catalogue} from '../../src/catalogue.js';
import {availablePapers} from '../../src/academic-catalogue.js';
import {academicSets, academicEditions, academicSkills} from '../../src/academic-content.js';
import {documentGroup, paperState, toolsFor} from '../../src/academic-paper.js';
import {academicCorrection} from '../../src/academic-review-evidence.js';
import {explorePapers, questionTypes} from '../../src/academic-discovery.js';
import {preparePapers, loadPaper, lookupSet, academicResult, academicGlosses, examProgress, academicView,
        restorePaper, paperSubmission, academicDraft, paperDeadline, supportsRehearsal} from '../../src/academic.js';
import {trackSkills} from '../../src/academic-session.js';
import {validateEvent} from '../../src/storage.js';

const dir=mkdtempSync(join(tmpdir(),'atlas-sections-'));
const source=join(dir,'sources/exams'), served=join(dir,'site');
const review='Temporary isolated publication for the section integration suite.';
const results={papers:0,ordinary:0,reserved:0,sections:0,glosses:0,proofs:0,choices:[0,0,0,0],aliases:0,tracks:{}};
const event=(id,payload,kind='mission')=>validateEvent({
  id:String(id),kind,at:new Date(1700000000000+id*1000).toISOString(),payload
});
const opening=(id,rehearsal=false)=>event(1,{experience:'academic-open-v1',setId:id,sessionId:'session',timed:rehearsal,rehearsal});
const answer=(set,answers)=>({experience:'academic-practice-v1',answers,setId:set.id});
const bodyHash=body=>hash(Buffer.from(JSON.stringify(body)));
const ids=new Set(academicEditions.map(s=>s.id));
const addresses=new Set(academicEditions.flatMap(s=>(s.sources??[]).map(t=>t.url+':'+t.paragraph)));
const proofs=new Map();
const fold=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}]+/gu,' ').trim();
const reviewed=new Map();
for(const filename of ['independent','recovery-solve','sound-solve','author-sample']){
  for (const form of JSON.parse(readFileSync('scripts/sections/'+filename+'.json','utf8'))){
    if(!reviewed.has(form.id))reviewed.set(form.id,[]);
    reviewed.get(form.id).push({...form,filename});
  }
}

function evidence(set,i,item) {
  const correction=academicCorrection(set,i);
  assert(correction.model||correction.excerpts.length,'Missing evidence '+set.id+' '+i);
  if(correction.model){
    assert.equal(correction.model.insert.toLowerCase(),item.keys[0].toLowerCase());
    assert.equal(typeof correction.model.after,'string');
  }
  for (const quote of correction.excerpts){
    assert(documentGroup(set,i).includes(quote.doc),'Evidence from a different task');
    assert(quote.text.trim()&&set.docs[quote.doc].includes(quote.text));
    if(quote.parts){
      const selected=quote.parts.filter(p=>p.focus);
      assert.equal(selected.length,1);
      assert(selected[0].text.endsWith(item.keys[0]));
    }
  }
  if(item.anchor){
    for(const phrase of [item.anchor].flat()){
      assert(correction.excerpts.some(q=>q.text.includes(phrase)),set.id+' missing '+phrase);
    }
  }
  if(set.track==='toefl'&&item.prompt.startsWith('Gap ')){
    const mask=item.prompt.match(/([a-z]+)(_+)/);
    assert(mask&&mask[2].length===item.keys[0].length);
    assert(set.docs[0].includes('['+(i+1)+'] '+mask[0]));
  }
  if(set.track==='school'&&item.prompt.includes(' letters')){
    assert.equal(Number(item.prompt.match(/(\d+) letters/)[1]),item.keys[0].length);
  }
  if(!set.checkpoint&&set.track==='ielts'){
    const [w]=item.keys;
    assert.equal(w,item.anchor);
    assert.equal(set.docs[0].toLowerCase().match(new RegExp('\\b'+w+'\\b','g'))?.length,1);
    assert(!item.prompt.toLowerCase().includes(w),'Exposed answer '+w);
  }
}

function audit(set){
  assert(!ids.has(set.id)); ids.add(set.id);
  assert(set.guide.types.every(id=>questionTypes(set.track)[id]),set.id);
  assert.deepEqual(set.skills,[...new Set(set.items.map(q=>q.skill))]);
  const n=set.items.length;
  results.papers++;
  results[set.checkpoint?'reserved':'ordinary']+=n;
  results.tracks[set.track]=(results.tracks[set.track]??0)+n;
  const notes=academicGlosses(set);
  if(set.checkpoint){
    assert.equal(notes.length,0);
    assert.equal(set.targetMinutes,set.guide.minutes);
    assert.equal(set.groups.at(-1)[0],n);
    assert(set.groups.every(([limit,...group],i)=>limit>(set.groups[i-1]?.[0]??0)&&group.length&&group.every(doc=>set.docs[doc])));
  }
  if(set.section){
    assert.equal(set.section,'reading');
    assert(supportsRehearsal(set));
    if(set.track==='ielts'){
      assert.deepEqual([n,set.docs.length,set.targetMinutes],[40,3,60]);
      const words=set.docs.join(' ').split(/\s+/).length;
      assert(words>=2150&&words<=2750);
    }else{
      assert.equal(set.track,'toeic');
      assert.deepEqual([n,set.targetMinutes],[100,75]);
      assert.deepEqual(set.groups.map(g=>g[0]),[30,34,38,42,46,48,50,53,56,59,62,65,68,71,75,80,85,90,95,100]);
      assert.deepEqual(set.groups.slice(-5).map(g=>g.length-1),[2,2,3,3,3]);
      assert(set.items.every(q=>q.options.length===4));
    }
    results.sections++;
  }
  for(const note of notes){
    assert(note.context&&note.vi&&note.meaning);
    assert(!set.items.some(q=>q.keys.includes(note.term)));
    results.glosses++;
  }
  if(set.sources){
    assert.equal(set.sources.length,set.guide.standalone?n:set.docs.length);
    for(const ref of set.sources){
      const address=ref.url+':'+ref.paragraph;
      assert.match(ref.url,/^https:\/\/github\.com\/openstax\/osbooks-[a-z-]+\/blob\/[0-9a-f]{40}\/modules\/m\d+\/index\.cnxml$/);
      assert(!addresses.has(address),'Source reused '+address);
      addresses.add(address);
    }
  }
  const forms=reviewed.get(set.id)??[];
  if(set.checkpoint)assert(forms.some(f=>f.filename!=='author-sample'),'Missing independent review '+set.id);
  if(!set.checkpoint&&forms.some(f=>f.filename!=='author-sample'))results.independentPractice=(results.independentPractice??0)+n;
  for(const form of forms){
    assert.equal(form.edition,bodyHash(set),'Changed blind edition '+set.id);
    assert.equal(Object.keys(form.answers).length,n);
    reviewed.delete(set.id);
  }
  const keys=set.items.map(q=>q.keys[0]),position=[];
  assert.equal(academicResult(answer(set,keys)).score,n);
  assert.equal(academicResult(answer(set,keys.map(()=>'*'))).score,0);
  for(const [i,item] of set.items.entries()){
    assert(Object.hasOwn(academicSkills,item.skill));
    assert(item.keys.every(k=>k.length<=160)&&item.why.every(s=>s.trim().length>10),set.id);
    evidence(set,i,item);
    for(const alias of item.keys.slice(1)){
      assert.equal(academicResult(answer(set,keys.with(i,alias))).score,n);
      results.aliases++;
    }
    if(item.options){
      const index=item.options.indexOf(item.keys[0]);
      assert(index>=0);
      if(item.options.length===4){position.push(index);results.choices[index]++;}
      for(const option of item.options){
        const score=academicResult(answer(set,keys.with(i,option))).score;
        assert.equal(score,option===item.keys[0]?n:n-1);
      }
    }
    for(const form of forms){
      const picked=form.answers[i+1];
      const value=Number.isInteger(picked)?item.options[picked-1]:picked;
      assert(value&&item.keys.some(k=>k.toLowerCase()===value.toLowerCase()),set.id+' #'+(i+1));
      results[form.filename]=(results[form.filename]??0)+1;
    }
    results.proofs++;
  }
  if(position.length>=6)for(let cycle=1;cycle<=4;cycle++){
    assert(!position.every((p,i)=>p===position[i%cycle]),'Repeating answer cycle '+set.id);
  }
  for(const text of set.guide.standalone?set.items.map(q=>q.prompt):set.docs){
    const mark=fold(text);
    if(mark.length>55){
      assert(!proofs.has(mark),'Repeated stimulus '+set.id);
      proofs.set(mark,set.id);
    }
  }
}

function attempt(set){
  const hard=supportsRehearsal(set);
  const events=[opening(set.id,hard)];
  const state=restorePaper('demo',examProgress(events).active.get(set.id),false);
  state.workspace.current=set.items.length-1;
  state.workspace.flags=[0];
  state.answers[0]=set.items[0].keys[0];
  const draft=event(2,academicDraft(state),'draft');
  const saved=[...events,draft];
  const restored=restorePaper('demo',examProgress(saved).active.get(set.id),true);
  assert.deepEqual(restored.answers,state.answers);
  assert.equal(restored.workspace.current,set.items.length-1);
  assert.equal(restored.workspace.flags.length,Number(toolsFor(set,hard).flag));
  const html=academicView({state:restored,events:saved,language:'vi'});
  assert(!html.includes('undefined'));
  assert(!html.includes('github.com/openstax/'),'Active paper exposed the restored original');
  if(set.checkpoint)assert(!html.includes('academic-word-menu'));
  const data=new Map(set.items.map((q,i)=>['q'+i,i?q.keys[0]:'wrong']));
  const end=paperDeadline(restored,set);
  if(hard){
    assert.equal(end,Date.parse(events[0].at)+60000*set.targetMinutes);
    const expired=paperSubmission(restored,set,data,end+1000);
    assert.equal(academicResult(expired).score,1);
    assert.equal(expired.elapsedMs,60000*set.targetMinutes);
    assert.equal(expired.answers[1],'');
  }
  const submitted=paperSubmission(restored,set,data,hard?end-1000:Date.now());
  const result=[...saved,event(3,submitted)];
  const progress=examProgress(result);
  assert.equal(progress.history[0].result.score,set.items.length-1);
  assert.equal(progress.history[0].resumed,true);
  assert.equal(progress.active.size,0);
  assert(trackSkills(progress.history).every(s=>s.firstCheck===0));
  const reviewHTML=academicView({state:{record:'3'},events:result,language:'en'});
  assert(reviewHTML.includes('data-correction="missed"'));
  if(set.sources)assert(reviewHTML.includes(set.sources[0].url));
  if(set.checkpoint){
    const replay=examProgress([...result,event(4,{...events[0].payload,sessionId:'again'})]);
    assert.equal(replay.active.get(set.id).familiar,true);
  }
  const stress=paperState(set);
  stress.flags=set.items.map((_,i)=>i);
  stress.marks=Array.from({length:18},(_,i)=>({start:i,end:i+1,note:'ở'.repeat(120)}));
  validateEvent(event(5,academicDraft({...restored,workspace:stress,answers:set.items.map(q=>q.options
    ?q.options.toSorted((a,b)=>b.length-a.length)[0]:'ở'.repeat(160))})));
}

try{
  cpSync('content/sources/exams',source,{recursive:true});
  const paths=readdirSync(source).filter(s=>s.endsWith('.ndjson')).map(s=>join(source,s));
  const accepted=apply(dir,'accept',paths,review);
  const current=publication({base:dir,directory:served});
  assert.equal(accepted.activeAuthoredQuestions,current.counters.assessment);
  atomic(join(served,anchor),current.document);
  globalThis.document={baseURI:'https://example.invalid/atlas/'};
  const calls=[];
  let online=false;
  globalThis.fetch=async path=>{
    calls.push(path);
    if(!online)throw Error('Offline');
    return new Response(readFileSync(join(served,path)));
  };
  assert.equal(await preparePapers([],false),true);
  assert.equal(calls.length,0);
  assert.equal(await preparePapers([]),false);
  assert.equal(availablePapers().length,academicSets.length);
  online=true;calls.length=0;
  await Promise.all([preparePapers([]),preparePapers([])]);
  const {entries}=await catalogue('paper');
  assert.equal(calls.length,JSON.parse(current.document).directory.paper.length+1);
  assert.equal(entries.length,accepted.records);
  assert(entries.every(e=>!lookupSet(e.id)));
  assert(availablePapers().every(e=>!e.indexed||!e.items));
  const first=entries.find(e=>!e.summary.checkpoint);
  const start=calls.length;
  const attempted=[opening(first.id)];
  assert.equal(examProgress(attempted).active.size,0);
  assert(await preparePapers(attempted,false));
  assert.equal(calls.length,start+1);
  assert.equal(examProgress(attempted).active.size,1);
  const tested=new Set();
  for(const row of entries){
    const b=await loadPaper(row.id);
    audit(b);
    const family=b.checkpoint?b.id:b.guide.types.join(',');
    if(!tested.has(family)){attempt(b);tested.add(family);}
  }
  assert.equal(reviewed.size,0);
  for(const track of Object.keys(results.tracks)){
    const ordinary=availablePapers().filter(e=>e.track===track&&!e.checkpoint);
    const found=explorePapers(track);
    assert.equal(found.total,ordinary.length);
    assert(found.items.length<=4);
    assert(found.items.every(s=>!s.checkpoint));
  }
  assert.equal(explorePapers('ielts',{type:'vocabulary'}).total,entries.filter(e=>e.summary.types.includes('vocabulary')).length);
  assert.equal(results.proofs,current.counters.assessment);
  assert.equal(results.ordinary,current.counters.authoredPractice);
  assert.equal(results.reserved,current.counters.reserved);
  assert.equal(results.sections,current.counters.sections);
  console.log(JSON.stringify({...results,storage:current.storage}));
}finally{rmSync(dir,{recursive:true,force:true});}
