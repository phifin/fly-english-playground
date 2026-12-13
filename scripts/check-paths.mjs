import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {skills,projects,paths,purposes,exams,sequence,units,track} from '../src/path-model.js';
import {pathView} from '../src/path-view.js';
import {anotherExample} from '../src/path-support.js';
import {fieldTasks,fieldKinds,models,norm} from '../src/field-tasks.js';
import {examPaths,explorePapers} from '../src/academic-discovery.js';
import {searchGuide} from '../src/user-guide.js';

const dir=new URL('../data/published/fields/',import.meta.url);
const hash=value=>createHash('sha256').update(value).digest('hex');
export const digest=value=>hash(JSON.stringify(value));
const levels=['Pre-A1','A1','A2','B1','B2','C1','C2'];
const counts=values=>Object.fromEntries([...new Set(values)].sort().map(k=>[k,values.filter(v=>v===k).length]));
const pair=a=>Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==='string'&&x.trim());
const register=(set,id)=>{
 assert.ok(!set.has(id),'Duplicate '+id);
 set.add(id);
};
function validateLinks(u,stack=[]){
 assert.ok(u&&!stack.includes(u.id),'Missing or circular prerequisite in '+stack.join('/'));
 for(const dependency of u.requires??[])validateLinks(units.get(dependency),[...stack,u.id]);
}
export function verifyOriginals(accepted){
 const all=[...units.values()],prompts=new Set(),titles=new Set(),reachable=new Set(),types=new Set();
 assert.equal(paths.length,new Set(paths.map(p=>p.id)).size);
 assert.equal(all.length,skills.length+projects.length+paths.flatMap(p=>p.lessons).length);
 for(const p of paths){
  assert.ok(pair(p.title)&&pair(p.goal)&&p.lessons.length>=3,p.id);
  for(const lesson of p.lessons)validateLinks(lesson);
  for(const key of p.skills){
   assert.ok(skills.some(u=>u.id===key),key);
   validateLinks(units.get(key));
  }
  assert.equal(new Set(sequence(p)).size,sequence(p).length);
  for(const u of sequence(p))reachable.add(u.id);
  if(p.sources){
   assert.ok(p.sources.length&&p.sources.every(([label,url])=>label&&/^https:\/\//.test(url)));
   for(const u of p.lessons.filter(l=>l.paper)){
    const key=track(p);
    assert.ok(Object.hasOwn(examPaths[key].types,u.paper)&&explorePapers(key,{type:u.paper}).total,u.id);
    types.add(key+'/'+u.paper);
   }
  }else assert.ok(projects.some(x=>x.path===p.id));
 }
 for(const [key,exam] of Object.entries(examPaths))for(const type of Object.keys(exam.types))assert.ok(types.has(key+'/'+type),type);
 for(const x of skills)assert.equal(anotherExample[x.id]?.length,3,x.id);
 for(const x of projects)assert.ok(x.scenario&&pair(x.apply)&&x.model,x.id);
 assert.deepEqual(reachable,new Set(units.keys()));
 assert.deepEqual(Object.keys(accepted).sort(),[...units.keys()].sort());
 for(const u of all){
  assert.match(u.id,/^[a-z]+(?:-[a-z0-9]+)*$/);
  register(titles,norm(u.title[0]));
  assert.ok(levels.includes(u.level)&&[u.title,u.goal,u.teach,u.why,u.hint].every(pair),u.id);
  assert.ok(typeof u.example==='string'&&u.example.length>4||pair(u.example),u.id);
  validateLinks(u);assert.equal(u.tasks.length,4,u.id);
  if(u.audio)assert.ok(u.audio.length===u.tasks.length&&u.audio.every(line=>typeof line==='string'&&line.trim()),u.id);
  for(const q of u.tasks){
   assert.ok((q.length===5||q.length===6&&q[5].length===3&&q[5].every(z=>typeof z==='string'&&z.trim())&&new Set([q[1],q[2],q[5][0]].map(norm)).size===3)&&q.slice(0,5).every(z=>typeof z==='string'&&z.trim())&&norm(q[1])!==norm(q[2]),u.id);
   register(prompts,norm(q[0]));
  }
  assert.equal(digest(u),accepted[u.id],u.id+' changed its reviewed teaching or keys. Preserve the edition.');
  for(const lang of ['en','vi']){
   const s={page:'lesson',unit:u.id,path:u.path??paths.find(p=>p.lessons.includes(u))?.id};
   assert.ok(pathView(s,[],'A1',[],lang).includes('path-begin'));
   const question=pathView({...s,index:2,turn:'test'},[],'A1',[],lang);
   assert.ok(question.includes('path-answer')&&!/path-example|path-listen|path-clue/.test(question));
   if(u.audio)for(const i of u.tasks.keys()){
    const listen=pathView({...s,index:i,turn:'test'},[],'A1',[],lang);
    assert.ok(listen.includes('data-action="path-audio"')&&listen.includes('data-action="path-transcript"')&&!listen.includes('data-path-transcript'));
   }
  }
 }
 for(const topic of ['path-open','path-tab:map','path-tab:fields','path-tab:projects'])assert.ok(searchGuide().some(r=>r.to===topic));
 return {count:all.length,levels:counts(all.map(u=>u.level)),guided:all.length,independent:all.length,transfer:all.length,
  recall:all.length-projects.length,scenarioFinals:projects.length,decisions:prompts.size,examples:all.length,extraExamples:skills.length,
  purposes:Object.fromEntries(purposes.map(p=>[p.id,p.lessons.length])),skills:skills.length,examLessons:Object.fromEntries(exams.map(p=>[p.id,p.lessons.length])),projects:projects.length};
}
export function checkField(u,seen){
 const {id,...content}=u;
 const guide=fieldKinds[u.kind];
 assert.ok(guide&&units.has(guide.skill)&&pair(guide.teach)&&pair(guide.apply),id);
 assert.ok(levels.includes(u.level)&&u.title.trim(),id);
 assert.equal('f-'+digest(content).slice(0,16),id,'Changed source edition '+id);
 register(seen.ids,id);register(seen.titles,norm(u.title));
 if(u.source){
  assert.ok(u.kind==='read'&&u.article&&u.bits.length===6&&u.source.split(/\s+/).length>=72,id);
  register(seen.sources,norm(u.source));
  let pos=-1;
  for(const bit of u.bits){
   const n=u.source.indexOf(bit);
   assert.ok(n>pos&&n===u.source.lastIndexOf(bit)&&bit.trim(),id+' ambiguous evidence');
   pos=n+bit.length-1;
  }
 }else{
  assert.equal(u.lines.length,7,id);
  for(const [ref,author,line,bit] of u.lines){
   assert.ok(Number.isSafeInteger(ref)&&ref>0&&author&&line.includes(bit)&&line.indexOf(bit)===line.lastIndexOf(bit),id);
   register(seen.lines,ref);register(seen.sources,line);
  }
 }
 const questions=fieldTasks(u);
 assert.ok(questions.length===5&&models(u).length&&new Set(questions.map(q=>q.mode)).size>=3,id);
 for(const q of questions){
  assert.ok(q.focus.trim()&&q.key.trim()&&q.key.length<=220&&q.evidence.includes(q.key),id);
  if(q.options){
   assert.ok(q.options.length>=2&&q.options.includes(q.key)&&new Set(q.options.map(norm)).size===q.options.length,id);
   if(['before','after'].includes(q.mode)){
    const candidates=q.options.filter(opt=>q.mode==='before'?u.source.indexOf(opt)<u.source.indexOf(q.focus):u.source.indexOf(opt)>u.source.indexOf(q.focus));
    assert.deepEqual(candidates,[q.key],id);
   }
  }else assert.equal(q.mode,'type');
  if(q.mode==='between'){
   const [a,b]=q.focus.split(' → ____ → ');
   const found=q.options.filter(x=>u.source.indexOf(a)<u.source.indexOf(x)&&u.source.indexOf(x)<u.source.indexOf(b));
   assert.deepEqual(found,[q.key],id);
  }
  if(q.mode==='meaning')assert.ok(pair(q.gloss));
  if(['type','copy','hear','opening','form','meaning','start','end'].includes(q.mode)){
   const filled=q.focus.replace('____',q.key);
   if(!u.source)assert.equal(filled,q.evidence,id);
   else assert.ok(u.source.includes(q.excerpt),id);
  }
  seen.items++;
 }
 return questions;
}
export async function verifyPaths(){
 const ledger=JSON.parse(await readFile(new URL('../data/reviews/path-editions.json',import.meta.url)));
 const original=verifyOriginals(ledger.originals);
 const catalog=await readFile(new URL('catalog.json',dir),'utf8');
 assert.equal(hash(catalog),ledger.catalog,'Preserve the validated field index');
 const rows=JSON.parse(catalog);
 const files=(await readdir(dir)).filter(x=>x!=='catalog.json').sort((a,b)=>+a.slice(5,-5)-Number(b.slice(5,-5)));
 const seen={lines:new Set(),titles:new Set(),ids:new Set(),sources:new Set(),items:0};
 let position=0;
 const tasks=createHash('sha256'),taskTypes={};
 for(const [book,file] of files.entries()){
  assert.equal(file,'book-'+book+'.json');
  const entries=JSON.parse(await readFile(new URL(file,dir)));
  assert.ok(entries.length>0&&entries.length<=100);
  for(const u of entries){
   const questions=checkField(u,seen);
   tasks.update(JSON.stringify([u.id,questions]));
   for(const q of questions)taskTypes[q.mode]=(taskTypes[q.mode]??0)+1;
   assert.deepEqual(rows[position++],[u.id,u.kind,u.title,u.level,book]);
  }
 }
 assert.equal(position,rows.length);
 assert.equal(tasks.digest('hex'),ledger.tasks,'Keep the prompts, choices, evidence and keys for completed editions stable');
 const fields={count:position,levels:counts(rows.map(r=>r[3])),strands:counts(rows.map(r=>fieldKinds[r[1]].strand)),
   questions:seen.items,taskTypes,sentences:seen.lines.size,passages:seen.sources.size-seen.lines.size,books:files.length};
 assert.ok(original.count+fields.count>=9*1677,'Minimum new editions compared with release 488b3e20ecfb6a5fa2f2');
 return {original,fields};
}
if(resolve(process.argv[1]??'')===fileURLToPath(import.meta.url))console.log(JSON.stringify(await verifyPaths(),null,2));
