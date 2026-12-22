import {exampleText} from './lesson-shelf.js';
import {permute} from './practice-order.js';
import {courseUnits as coreUnits} from './course-bank.js';
import {expressionUnits} from './course-expressions.js';
const courseUnits=[...coreUnits,...expressionUnits];
import {listeningUnits} from './course-listening.js';
import {guideArt} from './guide-art.js';
import {libraryAction, libraryForm, libraryView, lessonLexicon, courseBack} from './reading-library.js';
import {courseHome, courseLevels, findLessons, listeningHome, selectCourseFocus, skillName, courseObjective} from './course-discovery.js';
import {courseReview, readingTask, clipAttribution, meaningPrompt} from './course-corrections.js';
import {vocabularyProgress} from './reading-progress.js';
export {readingChecks,readerIds} from './reading-library.js';

export function courseSearchScope(state){
 const audio=state.page==='listening';
 const list=audio?listeningUnits.filter(u=>Boolean(u.script)===(state.voiceMode==='message'))
  :findLessons(courseUnits,{...state,lessonQuery:''});
 return {pack:'study',kinds:[audio?'audio':'course'],ids:list.map(u=>u.id)};
}

const units=new Map([...courseUnits,...listeningUnits].map(u=>[u.id,u]));
export const courseUnit=id=>units.get(id);
const day=86400000;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>s.normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().replace(/[.!?]$/,'');
const known=(item,a)=>item.keys.some(k=>clean(k)===clean(a));
export function courseResult(p){
 const u=units.get(p?.unit);if(!u||p.experience!=='course-session-v1'||!Array.isArray(p.indices)||!p.indices.length||p.indices.length>u.items.length||new Set(p.indices).size!==p.indices.length||!Array.isArray(p.answers)||p.answers.length!==p.indices.length||typeof p.supported!=='boolean')return null;
 if(!p.indices.every(i=>Number.isInteger(i)&&i>=0&&i<u.items.length)||!p.answers.every(a=>typeof a==='string'&&a.trim()&&a.length<=240))return null;
 return {unit:u,indices:p.indices,answers:p.answers,supported:p.supported,correct:p.indices.map((i,n)=>known(u.items[i],p.answers[n]))};
}
export function courseProgress(events,now=Date.now()){
 const records=new Map(),last=new Map();
 for(const e of events.filter(e=>e.kind==='mission'&&e.payload?.experience==='course-session-v1').sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))){
  const r=courseResult(e.payload),time=Date.parse(e.at);if(!r||!Number.isFinite(time))continue;last.set(r.unit.id,{...r,at:e.at});
  r.indices.forEach((i,n)=>{const key=r.unit.id+':'+i,prior=records.get(key),ok=r.correct[n],differentDay=!prior||Math.floor(time/day)!==Math.floor(prior.time/day);
   const streak=!ok||r.supported?0:(prior?.streak??0)+(differentDay?1:0);
   records.set(key,{time,streak,due:!ok?time:time+(r.supported?1:[1,1,3,7,14,30][Math.min(streak,5)])*day,ok,supported:r.supported});});
 }
 const due=u=>u.items.map((_,i)=>i).filter(i=>(records.get(u.id+':'+i)?.due??Infinity)<=now);
 return {records,last,due};
}
const shards=new Map();
export async function referenceRows(query){
 const first=query.trim().toLowerCase()[0]||'a';
 if(!/^[a-z]$/.test(first))return {rows:[],license:''};
 if(!shards.has(first)){let response;try{response=await fetch(new URL('../data/published/reference/'+first+'.json',import.meta.url));}catch{return {rows:[],license:'',unavailable:true};}if(!response.ok)return {rows:[],license:'',unavailable:true};
  const data=await response.json();if(data.edition!=='atlas-wn30-1'||!Array.isArray(data.entries))throw Error('Invalid word list.');shards.set(first,data);}
 const data=shards.get(first);return {rows:data.entries.filter(r=>r.term.startsWith(query.trim().toLowerCase()||'a')),license:data.license};
}
export const newCourseState=(owner,level)=>({owner,level,page:'home',query:'',limit:20});
export async function handleLibraryAction(name,value,ctx){
 const s=ctx.state;
 if(name==='course-focus'){selectCourseFocus(s,value,courseUnits);return {move:false,focus:'[data-action="course-focus"][aria-pressed="true"]'};}
 if(name==='course-band'&&(value==='all'||courseLevels.includes(value))){
  s.browseAll=value==='all';
  if(!s.browseAll)s.level=value;
  s.lessonPage=0;s.page='home';
  return {move:false,focus:'[data-action="course-band"][aria-pressed="true"]'};
 }
 if(name==='course-clear-search'){
  s.lessonQuery='';s.lessonPage=0;
  return {move:true,focus:'[name="lessonQuery"]',scroll:true};
 }
 if(name==='course-all'){
  s.skill='all';s.browseAll=true;s.lessonPage=0;
  return {move:false,focus:'.course-list-label',scroll:true};
 }
 if(name==='course-result-filter'&&s.page==='results'&&['all','misses'].includes(value)){s.resultFilter=value;return {move:false,focus:'[data-action="course-result-filter"][aria-pressed="true"]'};}
 if(name==='course-voice-mode'&&['message','recorded'].includes(value)){s.voiceMode=value;s.audioPage=0;return {move:false,focus:'[data-action="course-voice-mode"][aria-pressed="true"]'};}
 if(name==='course-page'||name==='course-audio-page'){s[name==='course-page'?'lessonPage':'audioPage']=Math.max(0,parseInt(value,10)||0);return {move:false,focus:'.course-lesson-name',scroll:true};}
 return libraryAction(name,value,{...ctx,units:courseUnits,unit:units.get(s.unit),lookup:referenceRows});
}
export async function handleLibraryForm(name,data,ctx){
 if(name==='lesson-search'&&ctx.state.page==='home'){
  ctx.state.lessonQuery=String(data.get('lessonQuery')??'').trim().slice(0,80);
  ctx.state.lessonPage=0;
  return {move:false,focus:'.course-list-label',scroll:true};
 }
 return libraryForm(name,data,{...ctx,units:courseUnits,lookup:referenceRows});
}

export function courseDrafts(events){
 const latest=new Map(),finished=new Set();
 for(const e of events){
  const p=e.payload;
  if(e.kind==='mission'&&typeof p?.session==='string'&&courseResult(p))finished.add(p.session);
  if(e.kind!=='draft'||p?.experience!=='course-draft-v1')continue;
  const u=units.get(p.unit);
  if(!u||p.activityId!=='paper:'+u.id||typeof p.session!=='string'||!/^[a-zA-Z0-9.-]{1,80}$/.test(p.session)||!Array.isArray(p.indices)||!p.indices.length||p.indices.length>u.items.length||
    new Set(p.indices).size!==p.indices.length||!p.indices.every(i=>Number.isInteger(i)&&i>=0&&i<u.items.length)||
    !Array.isArray(p.answers)||p.answers.length!==p.indices.length||!p.answers.every(a=>typeof a==='string'&&a.length<=240)||typeof p.supported!=='boolean')continue;
  const prev=latest.get(u.id);
  if(!prev||prev.at<e.at||prev.at===e.at&&prev.id<e.id)latest.set(u.id,e);
 }
 return [...latest.values()].filter(e=>!finished.has(e.payload.session)).sort((a,b)=>b.at.localeCompare(a.at)||b.id.localeCompare(a.id));
}
export function courseDraftPayload(state){
 if(state?.page!=='practice'||!state.session||!state.indices?.length)return null;
 return {experience:'course-draft-v1',activityId:'paper:'+state.unit,unit:state.unit,session:state.session,indices:[...state.indices],answers:[...state.answers],supported:state.supported};
}
export function resumeCourseDraft(state,events,id){
 const event=courseDrafts(events).find(e=>e.payload.unit===id);if(!event)return false;
 const p=event.payload;openUnit(state,id);
 Object.assign(state,{page:'practice',session:p.session,indices:[...p.indices],answers:[...p.answers],supported:true,recovered:true});
 return true;
}

function exposedOnDay(events,u,indices,date){
 const dayEvents=events.filter(e=>e.at.slice(0,10)===date&&e.kind==='mission'&&e.payload?.unit===u.id);
 return dayEvents.some(e=>{
  const p=e.payload;
  if(p.experience==='course-notebook-help-v1')return indices.includes(p.index);
  if(p.experience==='course-solution-help-v1')return Array.isArray(p.indices)&&p.indices.some(i=>indices.includes(i));
  const r=courseResult(p);
  return r?.indices.some(i=>indices.includes(i));
 });
}
export function openUnit(state,id){
 const u=units.get(id);if(!u)return;Object.assign(state,{unit:id,level:u.level,page:'lesson',indices:null,answers:[],supported:false,help:false,transcript:false,heard:new Set(),session:null,draftKey:null,recovered:false,resultFilter:null,noteOrigin:null,helpRecorded:false});
}
export function startCoursePractice(state,events,review=false){
 const u=units.get(state.unit);if(!u)return;
 const indices=review?courseProgress(events).due(u):u.items.map((_,i)=>i);
 if(!indices.length)return;
 Object.assign(state,{page:'practice',session:crypto.randomUUID(),indices,answers:indices.map(()=>''),supported:exposedOnDay(events,u,indices,new Date().toISOString().slice(0,10)),help:false,transcript:false,heard:new Set()});
}
export function courseSubmission(state,data,events=[]){
 const u=units.get(state.unit);if(!u||state.page!=='practice')return null;
 const p={experience:'course-session-v1',unit:u.id,session:state.session,indices:state.indices,supported:state.supported||exposedOnDay(events,u,state.indices,new Date().toISOString().slice(0,10))||(u.kind==='listening'&&(u.script?!state.heard?.has('script'):state.indices.some(i=>!state.heard?.has(String(i))))),answers:state.indices.map((_,i)=>String(data.get('course-'+i)??'').trim())};
 return courseResult(p)?p:null;
}
function nextUnit(level,last){
 return courseUnits.find(unit=>unit.level===level&&!last.has(unit.id)&&(!unit.prerequisite||last.has(unit.prerequisite)))??null;
}
export function nextCourseUnit(level,events){return nextUnit(level,courseProgress(events).last);}

// Progress counts filled responses only. Correctness stays with courseSubmission.
export function courseNavigation(answers,t){
 const filled=answers.reduce((n,a)=>n+Number(Boolean(a.trim())),0);
 const target=answers.findIndex(a=>!a.trim());
 return {filled,target,
  status:t(`${filled} of ${answers.length} answered`,`Đã trả lời ${filled}/${answers.length} câu`),
  action:target<0?t('Go to Check','Đến nút xem kết quả'):t(`Go to question ${target+1}`,`Đến câu ${target+1}`)};
}
function courseTracker(answers,t){
 const {filled,status,action}=courseNavigation(answers,t);
 return `<div class="course-tracker"><span role="status">${status}</span>
 <progress value="${filled}" max="${answers.length}" aria-label="${t('Answers filled','Số câu đã trả lời')}"></progress>
 <button type="button" data-action="course-jump">${action}</button></div>`;
}

export function courseView({state,language,events}){
 if(!['home','listening','lesson','practice','results'].includes(state.page)){
  const library=libraryView({state,language,events,units:courseUnits});
  if(library)return library;
 }
 const vi=language==='vi',loc=v=>v[vi?1:0],t=(a,b)=>vi?b:a;
 const b=(label,action,value='',cls='')=>`<button type="button" class="${cls}" data-action="${action}" data-value="${esc(value)}">${esc(label)}</button>`;
 const back=state.noteOrigin?b('← '+t('Grammar note','Ghi chú ngữ pháp'),'course-note',state.noteOrigin,'back-link'):courseBack(state,t);
 const p=courseProgress(events),u=units.get(state.unit);
 const lex=rows=>lessonLexicon(rows,u,vocabularyProgress(events),t,vi);

 const transcript=b(t('Show or hide transcript','Xem hoặc ẩn lời thoại'),'course-transcript');
 if(state.page==='listening')return listeningHome({state,units:listeningUnits,t,loc,back,progress:p,guide:guideArt('listening')});
 if(u&&state.page==='lesson'){
  const listening=u.kind==='listening',draft=courseDrafts(events).find(e=>e.payload.unit===u.id);
  const goal=listening?loc(u.objective):courseObjective(u,t),detail=loc(u.objective);
  const action=draft?b(t('Continue my answers','Tiếp tục bài đang làm'),'course-resume',u.id,'primary'):b(listening?t('Start listening','Bắt đầu nghe'):t('Try the questions','Làm bài luyện tập'),'course-practise','','primary');
  const source=listening?(u.script?t('Device voice','Giọng đọc của thiết bị'):t('Recorded voices','Giọng thu âm')):skillName(u,t);
  return `<section class="academic-room course-lesson">${listening?b('← '+t('Listening practice','Luyện nghe'),'course-listening','','back-link'):back}<header class="academic-heading">${guideArt(listening?'listening':'manual')}<div><p class="lesson-meta"><span>${u.level} · ${esc(source)}</span> <span>${u.items.length} ${t('questions','câu hỏi')}</span></p><h1>${esc(loc(u.title))}</h1><h2 class="course-objective">${exampleText(goal)}</h2>${u.rule?`<p lang="en" class="course-formula">${exampleText(u.formula)}</p><p>${exampleText(loc(u.rule))}</p>`:''}${goal===detail?'':`<p>${exampleText(detail)}</p>`}</div></header>
   ${listening?'':u.recall?`<div class="course-examples course-word-models">${lex(u.lexicon)}</div>`:`<h2>${t('See it in use','Xem cách dùng')}</h2><ul class="course-examples" lang="en">${u.examples.map(x=>`<li>${exampleText(x)}</li>`).join('')}</ul>`}${action}${u.lexicon.length&&!u.recall?`<h2>${t('Words in this lesson','Từ và cụm từ trong bài')}</h2>${lex(u.lexicon)}`:''}</section>`;
 }
 if(u&&state.page==='practice'){
  return `<section class="academic-room course-task">${back}<header class="course-task-heading"><p>${u.level} · ${state.indices.length} ${t('questions','câu hỏi')}</p><h1>${esc(loc(u.title))}</h1></header>${state.recovered?'<p>'+t('Your unfinished answers are restored. This session counts as supported practice.','Atlas đã mở lại các câu bạn đang làm dở. Lượt này được ghi là luyện tập có hỗ trợ.')+'</p>':''}${u.kind==='listening'?`<div class="course-voice">${u.script?b(t('Play message','Nghe lời nhắn'),'course-message',u.script):''} ${transcript}${state.transcript&&u.script?`<p lang="en">${esc(u.script)}</p>`:''}</div>`:''}${u.recall?`<p class="course-recall-instruction">${t('Use words from this lesson. When you type, the first letters are clues.','Điền từ đã học trong bài. Nếu chưa nhớ, hãy nhìn chữ cái đầu của từ.')}</p>`:''}<form data-form="course-paper" class="course-paper">${courseTracker(state.answers,t)}${state.indices.map((i,n)=>{const q=u.items[i],value=state.answers[n]??'',reading=readingTask(u,q);return `<fieldset><legend lang="en">${n+1}. ${esc(reading?.question??q.prompt)}</legend>${meaningPrompt(u,q,t)}${reading?`<blockquote class="course-reading-stimulus" lang="en" translate="no">${esc(reading.source)}</blockquote>`:''}${q.clip?`<div class="course-voice"><audio controls preload="none" data-course-clip="${i}" aria-label="${t('Recording','Đoạn ghi âm')} ${n+1}" src="./assets/listening/${esc(q.clip.id)}.mp3"></audio>${state.transcript?`<p lang="en">${esc(q.clip.script)}</p>`:''}${clipAttribution(q.clip,t)}</div>`:''}${q.options?(u.script?permute(q.options,u.id+'-'+i):q.options).map(o=>`<label><input name="course-${n}" data-course-index="${n}" type="radio" value="${esc(o)}" ${o===value?'checked':''} required><span lang="en">${esc(o)}</span></label>`).join(''):`<label>${t('Your answer','Câu trả lời')}<input name="course-${n}" data-course-index="${n}" value="${esc(value)}" maxlength="240" lang="en" required autocomplete="off"></label>`}</fieldset>`;}).join('')}<div class="button-row"><button class="primary">${t('Check my work','Xem kết quả')}</button>${u.lexicon.length?b(t('Word help','Gợi ý từ vựng'),'course-help'):''}</div></form>${state.help?lex(u.lexicon):''}</section>`;
 }
 if(u&&state.page==='results'&&p.last.has(u.id)){
  return courseReview({unit:u,last:p.last.get(u.id),due:p.due(u),t,loc,art:guideArt('celebrate'),back,button:b,filter:state.resultFilter});
 }
 return courseHome({state,units:courseUnits,allUnits:[...units.values()],progress:p,draft:courseDrafts(events)[0],next:nextUnit(state.level,p.last),t,loc,back:courseBack(state,t)});
}
