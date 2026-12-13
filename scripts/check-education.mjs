import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {academicSets,academicEditions} from '../src/academic-content.js';
import {academicCorrection} from '../src/academic-review-evidence.js';
import {academicResult} from '../src/academic-session.js';
import {courseUnits} from '../src/course-bank.js';
import {expressionUnits} from '../src/course-expressions.js';
import {listeningUnits} from '../src/course-listening.js';
import {checkForms,checkEditions} from '../src/check-ins.js';
import {contextPrompt} from '../src/language-workshops.js';
import {meaningPrompt,markedTranscript} from '../src/course-corrections.js';
import {currentTask,changedTask,answerFor} from '../src/path-revisions.js';
import {units} from '../src/path-model.js';
import {readingBooks} from '../src/reading-books.js';
import {narrations,recordings} from '../src/studio-recordings.js';
import {translate} from '../src/learning-doors.js';
import {verifyDrills} from './check-drills.mjs';
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const sum=(arr,f)=>arr.reduce((n,x)=>n+f(x),0);
async function reproduce(){
 let solved=0;
 for(const file of ['academic-blind','extended-blind']){
  const sheet=JSON.parse(await readFile(new URL('../data/reviews/'+file+'.json',import.meta.url)));
  for(const [setId,values] of Object.entries(sheet)){
   const set=academicEditions.find(s=>s.id===setId);
   assert.equal(set.items.length,values.length);
   const answers=values.map((v,i)=>typeof v==='number'?set.items[i].options[v-1]:v);
   assert.equal(academicResult({experience:'academic-practice-v1',setId,answers}).score,answers.length,setId);
   solved+=values.length;
  }
 }
 return solved;
}
export async function verifyEducation(context){
 const seen=new Set(),before=new Set(),words=[...courseUnits,...expressionUnits];
 let sense=0,notes=0,scripted=0,lexical=0;
 for(const u of context)for(const q of u.tasks){
  const [,cue,quote]=contextPrompt(u,q,translate('en'));
  if(q.type==='sense'){
   assert.ok(quote.includes('_____')&&quote!==u.text[q.at],u.id);
   sense++;
  }
  before.add(norm(cue+' '+q.key));seen.add(norm(cue+' '+(quote||'')+' '+q.key));
 }
 const contextCount=sum(context,u=>u.tasks.length);
 assert.ok(contextCount-before.size<=80&&contextCount-seen.size<=2,'Check repetitive prompts');
 for(const u of words)for(const q of u.items)if(u.recall&&q.options){
  for(const lang of ['en','vi'])assert.ok(!meaningPrompt(u,q,translate(lang)).includes('undefined'));
  lexical++;
 }
 for(const u of listeningUnits)for(const q of u.items){
  if(u.script){
   assert.ok(q.evidence&&u.script.includes(q.evidence)&&markedTranscript(u,q).includes('<mark>'),u.id);
   scripted++;
  }else assert.ok(q.clip?.script&&q.clip.id);
 }
 for(const form of checkForms.values()){
  const old=checkEditions.get(form.id.replace(/-v2$/,'-v1'));
  assert.equal(form.items.length,old.items.length);
  for(const [i,q] of form.items.entries())for(const key of ['key','keys','answer','options'])assert.deepEqual(q[key],old.items[i][key]);
 }
 const originals=createHash('sha256');
 let three=0,changed=0,decisions=0;
 for(const u of units.values())for(const [i] of u.tasks.entries()){
  const q=currentTask(u,i);decisions++;
  if(q[5])three++;
  if(changedTask(u,i))changed++;
  assert.ok(new Set((q[5]?[1,2,3]:[1,2]).map(n=>answerFor(q,n).trim().toLowerCase())).size===(q[5]?3:2),u.id);
  originals.update(JSON.stringify([u.id,i,q]));
 }
 const prompts=originals.digest('hex');
 assert.equal(prompts,JSON.parse(await readFile(new URL('../data/reviews/drill-editions.json',import.meta.url))).originals);
 const paperIdentities=new Set(),active=new Set(academicSets.map(s=>s.id));
 const reserved=academicSets.filter(s=>s.checkpoint);
 const practiceDocs=new Set(academicSets.filter(s=>!s.checkpoint).flatMap(s=>s.docs.map(norm)));
 for(const s of academicEditions){
  if(s.supersededBy){assert.ok(!active.has(s.id)&&active.has(s.supersededBy));continue;}
  if(s.checkpoint)for(const doc of s.docs)assert.ok(!practiceDocs.has(norm(doc)),s.id);
  for(const [i,q] of s.items.entries()){
   const correction=academicCorrection(s,i);
   assert.ok(q.why.every(x=>x.trim()&&!/undefined/.test(x)),s.id);
   if(q.options){
    assert.equal(q.options.filter(c=>q.keys.includes(c)).length,1,s.id);
    assert.equal(new Set(q.options.map(x=>x.trim().toLowerCase())).size,q.options.length);
   }
   if(q.anchor||s.sources){
    assert.ok(correction.excerpts.length&&correction.excerpts.every(x=>x.text&&s.docs[x.doc].includes(x.text)),s.id);
    notes++;
   }
   if(s.sources&&q.skill==='detail')assert.ok(correction.excerpts.some(e=>norm(e.text).includes(norm(q.keys[0]))),s.id);
   if(s.id==='sound-lab-check-v1'&&i<10){
    const g=s.docs[0].match(new RegExp('\\['+(i+1)+'\\] [a-z]+(_+)'));
    assert.equal(g[1].length,q.keys[0].length);
   }
   const key=norm(s.docs.join(' ')+' '+q.prompt+' '+q.keys[0]);
   assert.ok(!paperIdentities.has(key),'Repeated paper target '+s.id);paperIdentities.add(key);
  }
 }
 const drills=await verifyDrills();
 const {missions}=JSON.parse(await readFile(new URL('../data/published/atlas.json',import.meta.url)));
 const legacy={written:sum(words,u=>u.items.length),listening:sum(listeningUnits,u=>u.items.length),reader:sum(readingBooks,b=>b.checks.length),
  context:contextCount-80,missions:sum(missions,m=>m.activities.filter(a=>a.type!=='writing').length),dictation:recordings.length,
  narration:sum(narrations,u=>u.questions.length),personal:sum([...checkForms.values()],u=>u.items.length)};
 // cff53ba. Deduct every repeated answer/cue pair in the older catalogue
 // on both sides, including disambiguated questions. Also pass 5x raw.
 const baseline=85720-80-2;
 const total=Object.values(legacy).reduce((a,b)=>a+b,0)+paperIdentities.size+decisions+drills.items+
  drills.fields.questions-5*drills.fields.retired-drills.fields.duplicate;
 assert.ok(total>=85720*5,'Recheck question coverage and removals');
 return {baseline,rawUpperBound:85720,total,multiplier:total/baseline,legacy,decisions,three,changed,
  papers:paperIdentities.size,archived:academicEditions.length-academicSets.length,reserved:sum(reserved,r=>r.items.length),
  solvedPapers:await reproduce(),notes,sense,lexical,scripted,drills};
}
