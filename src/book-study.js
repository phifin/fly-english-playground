import {catalogue,directoryInfo,material,recorded,volume,referenceBooks,readExcerpts,downloadBooks,clearDownloads} from './catalogue.js';
import {modes,themes,editionRows,roundCount,sliceRound,extractTask,cleanAnswer} from './extract-tasks.js';
import {recall,gapLocations,gapQuestion} from './recall.js';
import {foldTerms,lessonMatcher} from './lesson-search.js';
import {paths,skills} from './path-model.js';
import {permute} from './practice-order.js';
import {explanationFor,answerFor} from './path-revisions.js';

export const shelves={lesson:['Lessons','Bài học'],listening:['Listening','Luyện nghe'],foundation:['Foundations','Nền tảng'],extract:['Language in use','Ngữ liệu thực tế'],paper:['Exam papers','Đề luyện thi']};
export const coreSkills=new Map(skills.map(k=>[k.id,k.title]));
const discovery=new Map();
const labels={headings:'matching headings nối tiêu đề',choice:'multiple choice trắc nghiệm',claims:'true false not given',letters:'complete the words',formation:'word formation cấu tạo từ',information:'matching information',linked:'linked documents'};
const associated={
 travel:['travel','everyday','toeic'],nature:['school','advanced','toefl','ielts','academic'],places:['travel','school','academic','ielts','toefl'],
 design:['academic','advanced','everyday','school','ielts','specialist'],science:['it','software','academic','advanced','toefl','specialist'],
 work:['work','business','interviews','toeic','it','software','school','ielts','specialist'],world:['advanced','academic','everyday','school','specialist','toefl']
};
export function studyTerms(entry){
 if(recall[entry.mode])return ['recall nhớ lại từ'];
 if(entry.id.startsWith('fieldnotes-'))return ['short studies chuyên đề ngắn'];
 return [];
}
function index(entry){
 const {title,paths,summary:b,skills,level,kind}=entry;
 const terms=[...title,...paths,level,...skills,...studyTerms(entry),...skills.flatMap(k=>coreSkills.get(k)??[]),...shelves[kind],
  ...(b.goal??[]),...(b.types??[]).flatMap(k=>[k,labels[k]??'']),b.objective,b.skill?.title?.join(' '),b.track,b.section?'section':'',b.checkpoint?'reserved':'',entry.id];
 return {...entry,terms:foldTerms(terms.join(' '))};
}
export function extractEntries(groups){
 return groups.flatMap(group=>{
   const [level,subject]=group.subject.split('-');
   return Object.keys(group.counts).map(mode=>{
    const info=recall[mode]?.label??modes[mode];
    return {
    id:[group.id,group.subject,mode].join(':'),title:info.slice(0,2),level,paths:associated[subject],
    skills:[info[2]],kind:'extract',group,mode,active:group.active,summary:{items:group.counts[mode],rounds:group.rounds[mode],goal:themes[subject]}
   };});
  });
}
export async function listing(kind){
 if(discovery.has(kind))return discovery.get(kind);
 let rows;
 if(kind==='extract'){
  rows=extractEntries((await directoryInfo()).extracts);
 }else{
  rows=(await catalogue(kind==='foundation'?'lesson':kind)).entries;
  for(const r of rows)if(r.active&&r.summary.skill)coreSkills.set(r.summary.skill.id,r.summary.skill.title);
  if(kind==='foundation')rows=rows.filter(r=>r.summary.skill);
 }
 const items=rows.map(index).sort((x,y)=>x.level.localeCompare(y.level)||(x.summary.order??0)-(y.summary.order??0));
 discovery.set(kind,items);
 return items;
}
export function results(rows,filter={}){
 const match=lessonMatcher(filter.q);
 return rows.filter(r=>r.active&&(!filter.level||r.level===filter.level)&&(!filter.skill||r.skills.includes(filter.skill))
  &&(!filter.path||r.paths.includes(filter.path))&&match(r.terms));
}
// Low-stakes suggestions use only work on current editions. Repetition of
// one question does not add a new item to the evidence.
export function suggestion(rows,history,level){
 const byId=new Map(rows.filter(r=>r.active).map(r=>[r.id,r]));
 const pending=[...history.ongoing.values()].filter(r=>byId.has(r.entry)).sort((a,b)=>b.at.localeCompare(a.at))[0];
 if(pending)return {entry:byId.get(pending.entry),record:pending,reason:'resume'};
 const done=[...history.done.values()].filter(d=>byId.has(d.entry));
 const seen=new Set(done.map(d=>d.entry));
 const fresh=rows.filter(r=>r.active&&!seen.has(r.id));
 const last=done.sort((a,b)=>b.at.localeCompare(a.at))[0];
 if(last){
  const sample=last.answers.filter(a=>!a[2]);
  const previous=byId.get(last.entry);
  if(sample.filter(a=>!a[1]).length>=2&&previous.kind!=='extract'){
   const next=fresh.find(r=>r.level<=previous.level&&r.skills.some(k=>previous.skills.includes(k)));
   if(next)return {entry:next,reason:'related'};
  }
 }
 const entry=fresh.find(r=>r.level===level)??fresh[0]??rows[0];
 return {entry,reason:entry?.level===level?'level':'selection'};
}
export function bookHistory(events){
 const done=new Map(),ongoing=new Map();
 for(const event of events){
  const p=event.payload;
  if(p?.experience!=='book-study-v1'||typeof p.unit!=='string'||!Array.isArray(p.answers)||p.answers.length>32||
    !p.answers.every(a=>Array.isArray(a)&&a.length===3&&typeof a[0]==='string'&&a[0].length<=220&&typeof a[1]==='boolean'&&typeof a[2]==='boolean'))continue;
  const record={...p,at:event.at};
  if(event.kind==='mission'&&p.finished){
   if(!done.has(p.unit)||done.get(p.unit).at<=event.at)done.set(p.unit,record);
   if(ongoing.get(p.unit)?.turn===p.turn)ongoing.delete(p.unit);
  }else if(event.kind==='draft'&&done.get(p.unit)?.turn!==p.turn&&(!ongoing.has(p.unit)||ongoing.get(p.unit).at<=event.at))ongoing.set(p.unit,record);
 }
 return {done,ongoing};
}
export function bookDraft(s){
 if(!s?.study||!s.turn||s.finished)return;
 return {experience:'book-study-v1',activityId:'book:'+s.unit,unit:s.unit,turn:s.turn,answers:s.answers,index:s.index,
  typed:s.typed??'',read:!!s.read,heard:!!s.heard,support:!!s.support,kind:s.entry.kind,entry:s.entry.id,position:s.position,version:s.entry.version??1};
}
const base=s=>({page:'books',owner:s.owner,path:s.path,kind:s.kind,filter:s.filter,offset:s.offset,rows:s.rows});
async function browse(s,kind,filter={}){
 if(!Object.hasOwn(shelves,kind))return;
 const state={...base(s),kind,filter,rows:null,offset:0};
 try{return {...state,rows:await listing(kind)};}catch{return {...state,failure:'search'};}
}
function lessonTasks(body,entry){
 return body.tasks.map((q,i)=>{
  const choices=[1,2,...(q[5]?[3]:[])];
  return {prompt:q[0],options:permute(choices,entry.id+'/'+i).map(k=>answerFor(q,k)),key:q[1],
   reason:q.slice(3,5),alternative:q[5]?[q[5][0],explanationFor(q,3)]:null,evidence:body.evidence?.[i]};
 });
}
export async function extractRound(entry,position=1){
 if(!Number.isInteger(position)||position<1||position>entry.summary.rounds)throw Error('Unknown round');
 let cursor=position-1;
 for(const [sha,counts,omit] of await referenceBooks(entry.group)){
  if(!counts[entry.mode])continue;
  const count=roundCount(counts[entry.mode]);
  if(cursor>=count){cursor-=count;continue;}
  if(recall[entry.mode]){
   const {vocabulary,volumes}=entry.group;
   const [rows,words]=await Promise.all([volume(sha),volume(vocabulary)]);
   const matches=gapLocations(editionRows(rows,omit),entry.mode,new Set(words));
   if(matches.length!==counts[entry.mode])throw Error('Gap inventory changed');
   const questions=sliceRound(matches,cursor).map(([row,i])=>gapQuestion(row,i,entry.mode));
   return {unit:[entry.id,sha,cursor].join(':'),questions,volumes:[sha,vocabulary,volumes]};
  }
  const {rows,signals}=await readExcerpts(sha,entry.group.signals);
  const indices=[];
  for(const row of editionRows(rows,omit)){
   const task=row[3].find(t=>t[0]===entry.mode);
   if(task)indices.push([row,task]);
  }
  if(indices.length!==counts[entry.mode])throw Error('Round missing');
  const qs=sliceRound(indices,cursor).map(([r,t])=>extractTask(r,t,signals));
  return {unit:[entry.id,sha,cursor].join(':'),questions:qs,volumes:[sha,entry.group.signals,entry.group.volumes]};
 }
 throw Error('Unknown book');
}
async function open(s,entry,events,position=1,replay=false,review=false){
 const state=base(s);
 try{
  let study;
  if(entry.kind==='extract')study=await extractRound(entry,position);
  else{
   const {body}=await material(entry);
   study={unit:entry.id,questions:lessonTasks(body,entry),body,volumes:[entry.volume]};
   if(body.audio)study.audio=await recorded(body.audio);
  }
  const {ongoing,done}=bookHistory(events);
  const saved=!replay&&(review?done:ongoing).get(study.unit);
  if(!entry.active&&!saved)return state;
  if(saved&&(saved.answers.length>study.questions.length||!Number.isInteger(saved.index)||saved.index<0||saved.index>=study.questions.length))return state;
  return {...state,...study,study:true,entry,position,index:saved?.index??-1,answers:saved?.answers??[],typed:saved?.typed??'',
   read:!!saved?.read,heard:!!saved?.heard,support:saved?.support??false,turn:saved?.turn,finished:!!saved?.finished,resumed:!!saved};
 }catch{
  return {...state,failure:'open',retry:{entry,position,replay,review}};
 }
}
export async function visitBook(s,name,el,{events,write,speak,paper}){
 const {value,kind}=el.dataset;
 if(name==='path-books'||name==='path-tab'&&value==='books'){
  const path=name==='path-books'&&paths.some(p=>p.id===value)?value:'';
  return browse(s,kind||'lesson',{path,q:el.dataset.query??''});
 }
 if(name==='path-book-kind')return browse(s,value,{path:s.filter?.path??''});
 if(name==='path-book-retry'){
  const r=s.retry;
  return r?open(s,r.entry,events,r.position,r.replay,r.review):browse(s,s.kind,s.filter);
 }
 if(name==='path-book-filter'){
  const input=Object.fromEntries(new FormData(el));
  return {...base(s),offset:0,filter:{...input,q:(input.q??'').trim().slice(0,96)}};
 }
 if(name==='path-book-clear')return browse(s,s.kind);
 if(name==='path-book-page')return {...base(s),offset:Math.max(0,Number(value)||0)};
 if(name==='path-book-list')return base(s);
 if(name==='path-book-history')return {...s,historyLimit:(s.historyLimit??6)+12};
 if(name==='path-book-unpin')return {...base(s),notice:'confirm'};
 if(name==='path-book-clean'&&s.notice==='confirm'){
  await clearDownloads();
  return {...base(s),notice:'clear'};
 }
 if(['path-book-open','path-book-resume','path-book-review','path-book-required'].includes(name)){
  const other=name==='path-book-required';
  const target=other?await browse(s,'lesson'):s;
  const entry=target.rows?.find(row=>row.id===value);
  if(!entry)return target;
  if(entry.kind==='paper'){if(entry.active)await paper(entry.summary.track,null,value,entry.summary.checkpoint);return;}
  return open(target,entry,events,Number(el.dataset.number)||1,false,name==='path-book-review');
 }
 if(!s.study)return;
 if(name==='path-book-position')return open(s,s.entry,events,Number(new FormData(el).get('position')));
 if(name==='path-book-another')return open(s,s.entry,events,s.position+1);
 if(name==='path-book-repeat')return open(s,s.entry,events,s.position,true);
 if(name==='path-book-save'){
  try{
   const ok=await downloadBooks(s.entry.kind,s.volumes,s.body?.audio);
   return {...s,notice:ok?'saved':'full'};
  }catch{return {...s,notice:'failed'};}
 }
 if(s.finished)return;
 const active=bookHistory(events);
 if(s.turn&&active.done.get(s.unit)?.turn===s.turn)return open(s,s.entry,events,s.position,false,true);
 async function change(update,finished=false){
  const next={...s,...update,dirty:false,turn:s.turn??crypto.randomUUID()};
  await write(finished?'mission':'draft',{...bookDraft(next),finished});
  return {...next,finished};
 }
 if(name==='path-book-start'&&s.index<0)return change({index:0});
 const q=s.questions[s.index];
 if(!q)return;
 if(name==='path-book-cover'&&!s.answers[s.index])return change({read:true});
 if(name==='path-book-speak'){
  speak(q.sentence);
  if(q.focus&&!s.answers[s.index]&&!s.heard)return change({heard:true});
  return;
 }
 if(name==='path-book-help'&&!s.answers[s.index])return change({support:true});
 if(name==='path-book-next'&&s.answers[s.index]){
  if(s.index===s.questions.length-1)return change({},true);
  return change({index:s.index+1,support:false,heard:false,read:false,typed:''});
 }
 if(!['path-book-answer','path-book-choice'].includes(name)||s.answers[s.index]||s.answers.length!==s.index)return;
 const answer=q.options?q.options[Number(value)]:String(new FormData(el).get('answer')??'').trim().slice(0,220);
 if(!answer)return;
 const correct=q.options?answer===q.key:cleanAnswer(answer)===q.key;
 return change({answers:[...s.answers,[answer,correct,!!s.heard||!!s.support||!!s.body&&s.index===0]],typed:''});
}
