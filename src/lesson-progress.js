import {changedTask,validChoice} from './path-revisions.js';

export const retentionDelay = 3 * 86400000;
export const byDate=(a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id);

// The later recall question is optional for completing the first pass.
export const lessonStepCount=unit=>unit.scenario?4:3;

// Both the study path and the exam shelf read the same saved turns.
export function lessonRows(events,units,now=Date.now()){
 const rows=new Map(),open=new Map(),seen=new Set();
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
  r.finished=[0,1,2,3].slice(0,lessonStepCount(u)).every(i=>r.last.has(i));
  r.due=!u.scenario&&r.finished&&!r.last.has(u.tasks.length-1)&&now-Date.parse(r.last.get(2).at)>=retentionDelay;
  r.stumbles=first.slice(-3).filter(x=>!x.ok).length;
  r.state=!r.all.length&&!r.pending?'introduced':latest&&!latest.ok?'review':
   right.length>=2&&Date.parse(right.at(-1).opened)-Date.parse(right[0].at)>=retentionDelay?'retained':
   right.length>=2?'applied':right.length?'first':'practising';
 }
 return rows;
}
