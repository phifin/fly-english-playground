import {assess} from './learning.js';
import {contextExperience,contextId} from './context-progress.js';
import {bookLengths} from './reading-progress.js';
import {lessonRows,lessonStepCount} from './lesson-progress.js';
import {studyTimeByDay} from './study-time.js';

export function localDay(value=Date.now()){
 return new Date(value).setHours(0,0,0,0);
}
export function shiftDay(day,offset){
 const date=new Date(day);
 date.setDate(date.getDate()+offset);
 return localDay(date);
}
export function completedBook(p){
 return p?.experience==='book-study-v1'&&p.finished===true&&typeof p.unit==='string'&&p.activityId==='book:'+p.unit&&
  ['lesson','listening','extract'].includes(p.kind)&&Number.isInteger(p.index)&&Array.isArray(p.answers)&&
  p.answers.length===p.index+1&&p.answers.length>0&&p.answers.length<=32&&p.answers.every(a=>
   Array.isArray(a)&&a.length===3&&typeof a[0]==='string'&&a[0].length<=220&&typeof a[1]==='boolean'&&typeof a[2]==='boolean');
}
const text=value=>typeof value==='string'&&!!value.trim();
const responses=list=>Array.isArray(list)&&list.length>0&&list.every(text);

// Participation only. Home must not download previous papers or mark old answers
// against a different edition just to show today's activity.
export function studyLog(events,{activities=new Map(),missions,units,now=Date.now()}={}){
 const dates=[],days=new Map(),time=studyTimeByDay(events,now);
 const seen=new Set(),groups=new Map(),checks=new Map();
 function record(at,kind,questions=0,lessons=0){
  const key=localDay(at);
  if(!Number.isFinite(key))return;
  dates.push(at);
  const day=days.get(key)??{questions:0,lessons:0,kinds:new Set()};
  day.questions+=questions;
  day.lessons+=lessons;
  day.kinds.add(kind);
  days.set(key,day);
 }
 function once(kind,id){
  if(!text(id))return true; // older editions only have an event id
  const key=kind+':'+id;
  if(seen.has(key))return false;
  seen.add(key);
  return true;
 }
 // Several distinct answers can finish one lesson, even across midnight.
 function part(key,index,total){
  if(!total)return 0;
  const answered=groups.get(key)??new Set();
  answered.add(index);
  if(answered.size===total){groups.delete(key);return 1;}
  groups.set(key,answered);
  return 0;
 }
 const sorted=events.filter(e=>(e.kind==='mission'&&e.payload?.experience!=='study-time-v1'||e.kind==='attempt')&&typeof e.at==='string').sort((a,b)=>a.at.localeCompare(b.at));
 for(const {at,kind,payload:p,id} of sorted){
  if(!p||!Number.isFinite(Date.parse(at))||!once('event',id))continue;
  const type=p.experience;
  if(kind==='attempt'){
   if((type==='focus-v1'&&p.answer?.length===10)||(type==='field-study-v1'&&p.answer?.length===5)){
    if(Array.isArray(p.answer)&&text(p.unit))record(at,'practice',p.answer.length,1);
   }else if(type===contextExperience&&contextId(p.unit)&&Array.isArray(p.answer)&&p.answer.length>=4&&Array.isArray(p.results)&&p.results.length===p.answer.length){
    record(at,'context',p.answer.length,1);
   }else{
    const a=activities.get(p.activityId);
    if(!a)continue;
    try{if(!assess(a,p.answer).complete)continue;}catch{continue;}
    if(text(p.quickSessionId)){
     if(!Number.isInteger(p.quickIndex)||p.quickIndex<0||p.quickIndex>=5||!once('quick:'+p.quickSessionId,String(p.quickIndex)))continue;
     record(at,'practice',1,part('quick:'+p.quickSessionId,p.quickIndex,5));
    }else{
     record(at,'guided',1,a.retired?0:part('mission:'+a.missionId,a.id,missions?.get(a.missionId)?.activities.length));
    }
   }
   continue;
  }
  switch(type){
   case 'path-answer-v1':
    if(!units&&[1,2,3].includes(p.answer)&&once(type,p.turn))record(at,'path',1);
    break;
   case 'book-study-v1':
    if(completedBook(p)&&once(type,p.turn))record(at,'practice',p.answers.length,1);
    break;
   case 'course-session-v1':
    if(text(p.unit)&&responses(p.answers)&&Array.isArray(p.indices)&&p.indices.length===p.answers.length&&once(type,p.session))record(at,'course',p.answers.length,1);
    break;
   case 'academic-practice-v1':{
    if(!text(p.setId)||!Array.isArray(p.answers)||!p.answers.every(a=>typeof a==='string'))break;
    const answered=p.answers.filter(text).length;
    if(answered&&once(type,p.sessionId))record(at,'exam',answered,1);
    break;
   }
   case 'personal-check-v1':
    if(!text(p.session)||!text(p.form))break;
    if(p.phase==='open')checks.set(p.session,p.form);
    if(p.phase==='finish'&&checks.get(p.session)===p.form&&responses(p.answers)&&p.answers.length===3&&once(type,p.session))record(at,'check',p.answers.length,1);
    break;
   case 'studio-dialogue-v1':
    if(p.complete===true&&p.choices?.length&&text(p.scenarioId)&&once(type,p.run))record(at,'conversation',0,1);
    break;
   case 'studio-dictation-v1':
    if(text(p.answer)&&text(p.clipId)&&once(type,p.run))record(at,'listening',1,1);
    break;
   case 'studio-story-v1':
    if(text(p.storyId)&&Number.isInteger(p.index)&&Number.isInteger(p.choice))record(at,'listening',1);
    break;
   case 'reading-check-v1':
    if(Object.hasOwn(bookLengths,p.book)&&responses(p.answers))record(at,'reading',p.answers.length,1);
    break;
   case 'reading-place-v1':
    if(Object.hasOwn(bookLengths,p.book)&&Number.isInteger(p.section)&&p.section>=0&&p.section<bookLengths[p.book]&&
       (p.finished===true?p.section===bookLengths[p.book]-1:p.section>0))record(at,'reading',0,Number(p.finished===true));
    break;
   case 'word-collection-v1':
    if(p.action==='recall'&&text(p.term)&&(p.shown===true||text(p.answer)))record(at,'words',Number(text(p.answer)));
    break;
   case 'little-play-v1':
    if(Array.isArray(p.session?.deck)&&p.session.deck.length>=3&&p.session.index===p.session.deck.length)record(at,'games',0,1);
    break;
   case 'memory-pairs-v1':
    if(Array.isArray(p.session?.cards)&&p.session.cards.length===6&&Array.isArray(p.session.found)&&p.session.found.length===3&&p.session.turns>=3)record(at,'games',0,1);
    break;
  }
 }
 if(units)for(const [id,row] of lessonRows(sorted,units,now)){
  const total=lessonStepCount(units.get(id));
  for(const answer of row.all)record(answer.at,'path',1,answer.index<total?part('path:'+id,answer.index,total):0);
 }
 function get(day){
  const entry=days.get(day);
  return {active:!!entry,lessons:entry?.lessons??0,questions:entry?.questions??0,kinds:[...(entry?.kinds??[])],seconds:Math.floor((time.get(day)??0)/1000)};
 }
 function streak(end){
  let count=0;
  for(let day=end;days.has(day);day=shiftDay(day,-1))count++;
  return count;
 }
 return {dates,get,streak};
}
