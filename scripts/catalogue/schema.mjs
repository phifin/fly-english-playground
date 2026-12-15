import assert from 'node:assert/strict';
import {paths,units,skills} from '../../src/path-model.js';
import {academicEditions,academicSkills} from '../../src/academic-content.js';
import {assertNoCredentials} from '../check-credentials.mjs';

const text=x=>typeof x==='string'&&!!x.trim()&&x.length<=64000&&!/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(x);
const id=x=>text(x)&&/^[a-z][a-z0-9-]{1,95}$/.test(x);
const bi=x=>Array.isArray(x)&&x.length===2&&x.every(text);
const fold=x=>x.normalize('NFKC').toLowerCase().replace(/’/gu,"'").replace(/\s+/gu,' ').trim();
const list=(a,fn)=>Array.isArray(a)&&!!a.length&&a.every(fn);
const distinct=a=>list(a,text)&&new Set(a.map(fold)).size===a.length;
const tracks=new Set(paths.map(x=>x.id));
const existing=new Set([...units.keys(),...academicEditions.map(u=>u.id)]);
function only(x,fields){
 assert(x&&Object.getPrototypeOf(x)===Object.prototype,'Expected object');
 const allowed=fields.split(' ');
 for(const key of Object.keys(x))assert(allowed.includes(key),'Unsupported public field '+key);
}
function paper(r){
 const b=r.body;
 only(b,'id title guide items track docs sources notes skills checkpoint section targetMinutes instructions groups');
 assert(b.id===r.id&&b.title?.[0]===r.title[0]&&['ielts','school','toeic','toefl'].includes(b.track)&&r.paths.includes(b.track),'Paper identity');
 assert(list(b.docs,text)&&list(b.guide?.types,id)&&Number.isInteger(b.guide.minutes)&&b.guide.minutes>0&&text(b.guide.objective),'Paper guide, types, objectives or timing');
 if(r.license!=='original')assert(list(b.sources,x=>text(x.title)&&text(x.module)&&text(x.slug)&&text(x.paragraph)&&/^https:\/\//u.test(x.url)),'Source credit');
 assert(Array.isArray(b.items)&&b.items.length>0&&b.items.length<=120,'Paper length');
 for(const q of b.items){
  assert(text(q.prompt)&&distinct(q.keys)&&bi(q.why)&&Object.hasOwn(academicSkills,q.skill),'Incomplete paper item '+q.prompt);
  if(q.doc!=null)assert(Number.isInteger(q.doc)&&q.doc>=0&&q.doc<b.docs.length,'Missing source document');
  if(q.options)assert(q.options.length>=2&&distinct(q.options)&&q.keys.every(k=>q.options.includes(k)),'Invalid choice key');
 }
}
export function validateRecord(r){
 only(r,'id kind version title level paths skills license source review body supersedes');
 assert(['lesson','listening','paper'].includes(r.kind),'Unsupported format');
 assert(id(r.id)&&!existing.has(r.id)&&Number.isSafeInteger(r.version)&&r.version>0,'Invalid immutable identity');
 assert(r.version===1?r.supersedes===undefined:id(r.supersedes),'Specify prior edition');
 assert(bi(r.title)&&/^[ABC][12]$/.test(r.level)&&distinct(r.paths)&&r.paths.every(x=>tracks.has(x))&&distinct(r.skills)&&r.skills.every(id),'Missing title, level or taxonomy');
 assert(text(r.review)&&r.review.trim().length>=24,'Explain the review');
 assert(r.license==='original'&&r.source==='Atlas Original'||r.license==='CC BY 4.0'&&r.kind==='paper'&&text(r.source)&&/^https:\/\/(?:raw\.githubusercontent\.com|github\.com)\/openstax\//.test(r.source),'Unapproved provenance');
 assertNoCredentials(r.id,JSON.stringify(r));
 if(r.kind==='paper')return paper(r);
 const b=r.body;
 only(b,'goal teach why example hint apply model tasks order requires skill'+(r.kind==='listening'?' script evidence audio seconds credit':''));
 assert([b.goal,b.teach,b.why,b.hint,b.apply].every(bi)&&text(b.example)&&text(b.model)&&Number.isSafeInteger(b.order),'Missing teaching step');
 if(b.skill)assert(id(b.skill.id)&&r.skills.includes(b.skill.id)&&bi(b.skill.title),'Invalid foundation');
 assert(!b.requires||Array.isArray(b.requires)&&b.requires.every(id),'Invalid prerequisite');
 assert(Array.isArray(b.tasks)&&b.tasks.length>=4&&b.tasks.length<=32,'Give a guided and several independent examples');
 for(const q of b.tasks){
  assert(Array.isArray(q)&&[5,6].includes(q.length)&&q.slice(0,5).every(text),'Incomplete prompt, key or feedback');
  if(q.length===6)assert(Array.isArray(q[5])&&q[5].length===3&&q[5].every(text),'Missing alternative feedback');
  assert(distinct(q.length===6?[q[1],q[2],q[5][0]]:[q[1],q[2]]),'Duplicate option');
 }
 if(r.kind==='listening'){
  assert(text(b.script)&&bi(b.credit)&&Number.isFinite(b.seconds)&&b.seconds>1&&b.seconds<600&&/^[a-z0-9-]+\.mp3$/.test(b.audio),'Recording metadata');
  assert(b.evidence?.length===b.tasks.length&&b.evidence.every(q=>text(q)&&b.script.includes(q)),'Evidence outside transcript');
 }
}
export function validateGraph(entries,held){
 const skillsInUse=new Map(skills.map(s=>[s.id,s.id])),tasks=new Map(),scripts=new Set(),questions=new Map(),ancestry=new Map();
 const records=new Map(entries.map(e=>[e.id,e]));
 assert(records.size===entries.length,'Conflicting identifiers');
 for(const r of entries){
  if(r.supersedes){
   const prev=records.get(r.supersedes);
   assert(prev?.kind===r.kind&&prev.version===r.version-1,'Wrong predecessor for '+r.id);
   assert(!ancestry.has(prev.id)||held.has(r.id)||held.has(ancestry.get(prev.id)),'Competing corrections');
   if(!held.has(r.id))ancestry.set(prev.id,r.id);
  }
  if(held.has(r.id))continue;
  if(r.body.skill){
   const key=r.body.skill.id;
   assert(!skillsInUse.has(key),'Two owners of '+key);
   skillsInUse.set(key,r.id);
  }
 }
 for(const r of entries){
  if(held.has(r.id))continue;
  for(const s of r.skills)assert(skillsInUse.has(s),'Unknown skill '+s+' in '+r.id);
  const visit=(e,stack)=>{
   assert(!stack.has(e.id),'Prerequisite cycle '+e.id);
   for(const need of e.body.requires??[]){
    if(units.has(need))continue;
    assert(records.get(need)?.kind==='lesson'&&!held.has(need),'Missing prerequisite '+need+' for '+r.id);
    visit(records.get(need),new Set([...stack,e.id]));
   }
  };
  visit(r,new Set());
  const b=r.body;
  if(b.script){
   assert(!scripts.has(fold(b.script)),'Repeated transcript '+r.id);
   scripts.add(fold(b.script));
  }
  for(const item of b.tasks??b.items){
   const context=b.script??(b.docs&&!b.guide.standalone?b.docs[item.doc??0]:'');
   const prompt=item.prompt??item[0];
   const key=fold(context+'¦'+prompt);
   assert(!tasks.has(key),'Duplicate prompt '+r.id+' and '+tasks.get(key)+' · '+prompt);
   tasks.set(key,r.id);
   if(r.kind==='paper'){
    const mark=fold((context||prompt).replace(/_+|\d+/g,' ').replace(/[^\p{L} ]/gu,' '));
    if(mark.length>45&&questions.has(mark))assert.equal(questions.get(mark),!!b.checkpoint,'Reserved overlap '+r.id);
    questions.set(mark,!!b.checkpoint);
   }
  }
 }
 return tasks.size;
}
