// Author six cases per decision. One introduces it, one is saved for transfer.
// Mark the source phrase that warrants each interpretation with [brackets].
// Asterisk is the one missing expression in a completion.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,rename,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {skills as core} from '../../src/path-model.js';
import {validateGraph,validateRecord} from '../catalogue/schema.mjs';
import {foundations} from './foundations.mjs';
import {extensions} from './extensions.mjs';

const here=fileURLToPath(new URL('.',import.meta.url));
const base=here+'../../content/sources/teaching/';
const records=extensions();
const skills=new Map([...core.map(s=>[s.id,s]),...[...foundations(),...records.filter(r=>r.body.skill)].map(u=>[u.body.skill.id,u])]);
const bi=x=>{
 const pair=x.split('/');
 assert(pair.length===2&&pair.every(s=>s.trim()===s&&s));
 return pair;
};
const apply={
 reply:['Act out a new exchange. Ask a follow-up that would make the other reply useful.','Đóng vai trong đoạn mới. Hỏi thêm một câu để có thể dùng lời đáp kia.'],
 case:['Decide what the next message shows. Change the evidence to support the opposite reading.','Xem lời nhắn sau cho biết gì. Thay dữ kiện để có căn cứ cho cách hiểu ngược lại.'],
 edit:['Complete the sentence. Write a second one with the alternative and explain what changed.','Hoàn thành câu. Đặt câu khác với cách nói còn lại rồi giải thích thay đổi.']
};
const recovery={
 reply:['Follow the request, then say the reply aloud.','Xem người kia cần gì rồi đọc to câu đáp.'],
 case:['Underline the evidence. What can you safely conclude?','Gạch dưới căn cứ. Có thể kết luận được điều gì?'],
 edit:['Read on both sides of the gap. Test each expression in the full sentence.','Đọc hai bên chỗ trống. Thử từng cách diễn đạt trong cả câu.']
};
const quote=x=>'“'+x+'”';
const upper=x=>x[0].toUpperCase()+x.slice(1);
const slug=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const rank=x=>['A1','A2','B1','B2','C1','C2'].indexOf(x);
function lesson([mode,level,paths,links],line){
 const [topic,terms,first,second,rule,...cases]=line.split('|').map(x=>x.trim());
 const title=bi(topic),labels=bi(terms),senses=[bi(first),bi(second)],method=bi(rule);
 assert(labels[0]!==labels[1]);
 assert.equal(cases.length,6);
 assert(Object.hasOwn(apply,mode)&&rank(level)>=0);
 const id='apply-'+slug(title[0]);
 const seed=createHash('sha256').update(id).digest();
 const entries=cases.map((s,j)=>{
  const m=/\[([^\[\]*]+)\]/u.exec(s);
  assert(m,'Mark one exact clue');
  const evidence=m[1],source=s.replace(m[0],evidence);
  assert(!/[\[\]]/.test(source));
  assert.equal(source.split('*').length,mode==='edit'?2:1);
  const k=Math.floor(j/3);
  const [right,wrong]=/(^|[.!?] )\*/.test(source)?[upper(labels[k]),upper(labels[1-k])]:[labels[k],labels[1-k]];
  const prompt=mode==='edit'?source.replace('*','___'):mode==='reply'?source+' — ___':source;
  const full=mode==='edit'?source.replace('*',right):source+(mode==='reply'?' — ':' → ')+right;
  const why=[0,1].map(i=>i?
   'Dấu hiệu '+quote(evidence)+' giúp chọn '+quote(right)+' ('+senses[k][i]+'). So sánh với '+quote(wrong)+' ('+senses[1-k][i]+').':
   quote(evidence)+' points to '+quote(right)+' ('+senses[k][i]+'). Compare '+quote(wrong)+' ('+senses[1-k][i]+').');
  const display=mode==='case'?'':full+(/[.!?]$/.test(full)?' ':'. ');
  const task=[prompt,right,wrong,...why.map(r=>display+r)];
  return {evidence,task,prompt,full,why};
 });
 assert.equal(new Set(entries.map(e=>e.prompt)).size,6,'Overlapping situations');
 const base=seed[0]%2?0:3,example=entries[base],transfer=entries[3-base];
 const tests=[entries[1],entries[2],entries[4],entries[5]];
 for(let i=3;i>0;i--){
  const pick=seed[i]%(i+1);
  [tests[i],tests[pick]]=[tests[pick],tests[i]];
 }
 const tag=links.split(',');
 const requires=tag.map(k=>skills.get(k)).filter(s=>s&&rank(s.level)<=rank(level)).map(s=>s.id);
 const goal=[0,1].map(i=>(mode==='case'?(i?'Phân biệt ':'Tell apart '):mode==='reply'?(i?'Chọn lời đáp giữa ':'Choose between '):(i?'Chọn cách dùng giữa ':'Choose between '))+
   quote(labels[0])+(i?' và ':' and ')+quote(labels[1])+'.');
 const teach=[0,1].map(i=>method[i]+' '+labels.map((w,j)=>quote(w)+' → '+senses[j][i]+'.').join(' '));
 const hint=[0,1].map(i=>recovery[mode][i]+' '+(i?'Chú ý đến ':'Look at ')+quote(tests[0].evidence)+'.');
 const body={goal,teach,example:example.full,why:example.why,hint,
  apply:apply[mode].map(w=>w+' '+transfer.prompt.replace('___','…')),model:transfer.full,
  tasks:tests.map(e=>e.task),requires,order:1000*(rank(level)+1)+500+records.length};
 return {kind:'lesson',id,version:1,title,level,paths:paths.split(','),skills:tag,license:'original',source:'Atlas Original',
   review:'Original situation study with six distinct examples, bilingual explanations and marked evidence. See docs/teaching.md for sampling.',body};
}
for(const f of (await readdir(here)).filter(f=>f.endsWith('.cases')).sort()){
 let config;
 for(const [n,row] of (await readFile(here+f,'utf8')).split(/\r?\n/).entries()){
  const line=row.trim();
  if(!line||line.startsWith('#'))continue;
  if(line.startsWith('@')){config=line.slice(1).split(' ');continue;}
  try{records.push(lesson(config,line));}catch(error){console.error(f,n+1,line);throw error}
 }
}
const prev=(await readFile(base+'contrasts.ndjson','utf8')).trim().split('\n').map(x=>JSON.parse(x));
for(const u of records)validateRecord(u);
validateGraph([...prev,...records],new Set());
const file=base+'applications.ndjson';
const bytes=records.map(x=>JSON.stringify(x)+'\n').join('').normalize('NFC');
if(process.argv.includes('--check'))assert((await readFile(file,'utf8'))===bytes,'Compiled lessons changed');
else{await writeFile(file+'.tmp',bytes);await rename(file+'.tmp',file);}
console.log(records.length,'applications');
