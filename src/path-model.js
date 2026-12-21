import {anotherExample} from './path-support.js';
import {purposes} from './path-purposes.js';
import {projects} from './path-projects.js';
import {exams} from './path-exams.js';
import {skills} from './path-skills.js';
import {labs,extensions} from './path-practice.js';
import {changedTask,validChoice} from './path-revisions.js';
import {learningGoal} from './companion.js';
import {currentAcademicPlan} from './academic-plan.js';
import {translate} from './learning-doors.js';

export {skills, purposes, projects, exams};
export const paths = [...purposes,...exams];
skills.push(...labs);
for(const u of extensions){
 const p=paths.find(x=>u.id.startsWith(x.id+'-'));
 u.path=p.id;
 p.lessons.push(u);
 for(const skill of labs)if(u.requires.includes(skill.id)&&!p.skills.includes(skill.id))p.skills.push(skill.id);
}
for(const p of paths.filter(x=>['everyday','travel','ielts','toefl','toeic'].includes(x.id)))p.skills.push('dictation');
export const units = new Map([...paths.flatMap(p=>p.lessons),...projects,...skills].map(u=>[u.id,u]));
export const route = id => paths.find(p=>p.id===id);
export const track = p => p?.id==='specialist'?'school':p?.sources?p.id:null;
export const skillFor = key => ({grammar:'clause',discourse:'gist',lexis:'context',cohesion:'cohesion',evidence:'evidence',
 detail:'scan',purpose:'inference',link:'scan',form:'form',syntax:'meaning'})[key];
export const courseFor = goal => ({reading:'academic',listening:'everyday',conversation:'travel',everyday:'everyday'})[goal.direction];
export const planModes = ['start','focus','free'];
export const retentionDelay = 3 * 86400000;
export const byDate=(a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id);
export function pathChoice(events) {
 let current=null,direction=null;
 for(const e of events.filter(e=>['path-plan-v1','learning-goal-v1','academic-plan-v1'].includes(e.payload?.experience)).sort(byDate)){
  if(e.kind!=='mission')continue;
  const p=e.payload;
  if(p?.experience==='path-plan-v1'&&route(p.path)&&planModes.includes(p.mode))current=e;
  if(p?.experience==='learning-goal-v1'){
   if(direction!==p.direction)current=null;
   direction=p.direction;
  }
  if(p?.experience==='academic-plan-v1'&&p.track!==track(route(current?.payload.path)))current=null;
 }
 return current?.payload;
}
export function sequence(p){
 const ordered=new Set([p.lessons[0]]);
 function include(id){
  const skill=units.get(id);
  if(!skill||ordered.has(skill))return;
  for(const prerequisite of skill.requires??[])include(prerequisite);
  ordered.add(skill);
 }
 // Introduce each exam foundation directly before the first task that uses
 // it. Other shared drills stay available ahead of independent practice.
 if(p.sources)p.lessons.slice(1).forEach(u=>include(u.id));
 p.skills.forEach(include);
 if(!p.sources)p.lessons.slice(1).forEach(u=>include(u.id));
 const project=projects.find(x=>x.path===p.id);
 if(project)ordered.add(project);
 return [...ordered];
}
export const stageLabel = (key,t) => ({
 unseen:t('No evidence yet','Chưa có dữ liệu'), introduced:t('Introduced','Đã xem bài'),
 practising:t('In practice','Đang luyện'), review:t('Worth revisiting','Nên ôn lại'),
 first:t('One independent answer','Đã tự trả lời đúng một câu'),
 applied:t('Applied to new examples','Đã vận dụng vào ví dụ mới'),
 retained:t('Recalled days later','Đã nhớ lại sau vài ngày')
})[key];
export function progressFor(events,history=[],now=Date.now()){
 const rows=new Map(),open=new Map(),seen=new Set(),patterns=new Map();
 const row=id=>{
  if(!rows.has(id))rows.set(id,{id,state:'unseen',first:[],last:new Map(),all:[]});
  return rows.get(id);
 };
 const ordered=events.filter(e=>e.kind==='mission'&&['path-study-v1','path-revisit-v1','path-open-v1','path-answer-v1','path-transcript-v1'].includes(e.payload?.experience)).sort(byDate);
 for(const {at,payload:p} of ordered){
  const unit=units.get(p.unit);
  if(!unit)continue;
  const r=row(unit.id);
  if(p.experience==='path-revisit-v1'){r.revisited=at;continue;}
  if(p.experience==='path-study-v1'){
   r.intro=at;
   continue;
  }
  const i=p.index,key=unit.id+'/'+i;
  if(!Number.isInteger(i)||!unit.tasks[i]||typeof p.turn!=='string'||!p.turn)continue;
  if(p.experience==='path-open-v1'){
   if(open.has(p.turn))continue;
   const fresh=!seen.has(key);
   open.set(p.turn,{key,fresh,at,previous:!!changedTask(unit,i)&&p.revision!==2});seen.add(key);
   r.pending={index:i,turn:p.turn,at};
   continue;
  }
  const source=open.get(p.turn);
  if(source?.key!==key||source.done)continue;
  if(p.experience==='path-transcript-v1'){
   if(unit.audio?.[i]){
    source.supported=true;
    if(r.pending?.turn===p.turn)r.pending.supported=true;
   }
   continue;
  }
  if(!validChoice(unit.tasks[i],p.answer))continue;
  source.done=true;
  if(r.pending?.turn===p.turn)delete r.pending;
  const answer={index:i,at,choice:p.answer,ok:p.answer===1,turn:p.turn,previous:source.previous,
   guided:i===0,supported:!!source.supported,fresh:source.fresh,resumed:p.resumed!==false,opened:source.at};
  r.last.set(i,answer);r.all.push(answer);
  if(!answer.previous&&!answer.guided&&!answer.supported&&answer.fresh&&!answer.resumed)r.first.push(answer);
 }
 for(const r of rows.values()){
  const u=units.get(r.id),first=r.first;
  const right=first.filter(x=>x.ok);
  const latest=first.at(-1);
  r.count=right.length;
  r.finished=(u.scenario?[0,1,2,3]:[0,1,2]).every(i=>r.last.has(i));
  r.due=!u.scenario&&r.finished&&!r.last.has(u.tasks.length-1)&&now-Date.parse(r.last.get(2).at)>=retentionDelay;
  r.stumbles=first.slice(-3).filter(x=>!x.ok).length;
  r.state=!r.all.length&&!r.pending?'introduced':latest&&!latest.ok?'review':
   right.length>=2&&Date.parse(right.at(-1).opened)-Date.parse(right[0].at)>=retentionDelay?'retained':
   right.length>=2?'applied':right.length?'first':'practising';
 }
 // Count a skill once per new independent paper. A blank is a timing event.
 // Clean later papers can retire an earlier suggestion. No inference about a cause.
 for(const h of [...history].sort(byDate)){
  if(h.familiar!==false||h.resumed||!['practice','checkpoint'].includes(h.evidence))continue;
  const {set,correct,answers}=h.result;
  const skills=new Map();
  set.items.forEach((q,i)=>{
   const id=skillFor(q.skill);
   if(id&&answers[i]?.trim())skills.set(id,Boolean(skills.get(id)||!correct[i]));
  });
  for(const [id,miss] of skills){
   const evidence=patterns.get(id)??[];
   if(!evidence.some(x=>x.set===set.id))evidence.push({at:h.at,set:set.id,miss,track:set.track});
   patterns.set(id,evidence.slice(-3));
  }
 }
 return {rows,patterns,now};
}
export function needsReview(proof,id){
 const papers=proof.patterns.get(id)??[],r=proof.rows.get(id);
 return r?.stumbles>=2&&r.state==='review'||(papers.filter(p=>p.miss).length>=2&&papers.at(-1)?.miss&&
   !(r?.first.at(-1)?.ok&&r.first.at(-1).at>papers.at(-1).at));
}
export function recommend(p,proof,{mode='start',minutes=15,near=false,level='A1'}={}){
 const list=sequence(p),row=u=>proof.rows.get(u.id);
 if(mode==='free')return {reason:'free'};
 const paused=list.filter(u=>row(u)?.pending).sort((a,b)=>row(b).pending.at.localeCompare(row(a).pending.at))[0];
 if(paused)return {unit:paused,reason:'paused'};
 const next=list.find(u=>!row(u)?.finished&&(mode!=='focus'||u!==p.lessons[0]));
 if(mode==='start'&&!row(list[0])?.finished)return {unit:list[0],reason:'start'};
 const due=list.find(u=>row(u)?.due);
 if(due)return {unit:due,reason:'due'};
 const weak=[...new Set([...list,...[...proof.patterns.keys()].filter(id=>proof.patterns.get(id).some(x=>x.track===track(p))).map(id=>units.get(id))])].find(u=>u&&needsReview(proof,u.id));
 if(weak){
  const base=weak.requires?.map(id=>units.get(id)).find(u=>u&&!row(u)?.finished);
  if(base)return {unit:base,reason:'base',weak};
  if(!row(weak)?.finished)return {unit:weak,reason:'weak'};
  const miss=[row(weak).first.at(-1)?.at,proof.patterns.get(weak.id)?.at(-1)?.at].filter(Boolean).sort().at(-1);
  if(anotherExample[weak.id]&&(!row(weak).revisited||row(weak).revisited<miss))return {unit:weak,reason:'alternative'};
 }
 if(near&&track(p)&&minutes>=10&&p.lessons.some(u=>row(u)?.finished))return {reason:'near'};
 if(mode==='focus'&&track(p)&&level>='B2'){
  const applied=p.lessons.slice(1).find(u=>!row(u)?.finished);
  if(applied)return {unit:applied,reason:'focus'};
 }
 if(minutes<=5&&next?.scenario&&!row(next)?.all.length)return {unit:next,reason:'part'};
 if(next)return {unit:next,reason:'next'};
 return {reason:'extend'};
}
export function learnerPlan(events,level,history=[],selected,mode,now=Date.now()){
 const goal=learningGoal(events,true),exam=currentAcademicPlan(events),choice=pathChoice(events);
 const p=route(selected)??route(choice?.path)??route(goal.direction==='exam'?exam?.track:courseFor(goal))??route(level==='A1'?'zero':'everyday');
 const plan=track(p)&&track(p)===exam?.track?exam:null;
 const date=plan?.examDate?Date.parse(plan.examDate+'T23:59:59'):null;
 const options={mode:mode??(p.id===choice?.path?choice.mode:'start'),level,minutes:plan?.minutes??goal.minutes,near:date>=now&&date-now<7*86400000};
 const proof=progressFor(events,history,now);
 return {p,choice,proof,plan,options,next:recommend(p,proof,options)};
}
export function whyNext(reason,t){
 return ({
  paused:t('Continue where you paused.','Tiếp tục từ câu bạn đang làm.'),
  start:t('Start with the basics and a worked example.','Xem ví dụ có lời giải trước khi làm câu đầu tiên.'),
  alternative:t('Several new examples were difficult. Try a second explanation, then change contexts.','Bạn gặp khó ở một vài câu mới. Hãy xem thêm một cách giải thích rồi thử lại với ví dụ khác.'),
  base:t('A related skill has come up in several errors. Try this building block first.','Có vài câu bạn chưa làm đúng cùng dùng một kỹ năng. Thử ôn kỹ năng này trước nhé.'),
  weak:t('Several answers point here. This is one possible area to practise.','Bạn vừa làm sai vài câu có liên quan. Hãy thử luyện thêm kỹ năng này.'),
  due:t('A few days have passed. Try a new example from memory.','Đã vài ngày kể từ lần học trước. Thử một câu mới xem bạn còn nhớ cách làm không nhé.'),
  near:t('Your exam is within a week. Practise under time pressure.','Còn một tuần hoặc ít hơn là đến ngày thi. Bạn có thể bấm giờ để tập phân chia thời gian.'),
  next:t('Build on your previous lesson with a new task.','Thử áp dụng điều vừa học vào bài tiếp theo.'),
  focus:t('Try a question type first. Return to its foundations whenever you like.','Chọn một dạng câu hỏi để làm thử. Bạn có thể quay lại ôn kiến thức cơ bản bất cứ lúc nào.'),
  part:t('Try the first step now. Come back to finish the project.','Hôm nay bạn có thể làm bước đầu tiên và để phần còn lại của dự án cho buổi sau.'),
  free:t('Choose your own practice.','Tự chọn bài bạn muốn luyện.'),
  extend:t('Apply what you learned to unfamiliar material.','Thử dùng điều vừa học trong một tình huống khác.')
 })[reason];
}
export function pathSuggestion(events,level,history,language){
 if(!pathChoice(events))return;
 const t=translate(language);
 const {p,next}=learnerPlan(events,level,history);
 return {action:'path-open',value:p.id,art:'manual',title:t(...(next.unit??p).title),
  label:t('Open my path','Vào lộ trình'),copy:whyNext(next.reason,t)};
}
