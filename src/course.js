import {courseUnits as coreUnits} from './course-bank.js';
import {expressionUnits} from './course-expressions.js';
const courseUnits=[...coreUnits,...expressionUnits];
import {listeningUnits} from './course-listening.js';
import {guideArt} from './guide-art.js';
import {libraryAction, libraryForm, libraryView, lessonLexicon, courseBack} from './reading-library.js';
import {vocabularyProgress} from './reading-progress.js';
export {readingChecks} from './reading-library.js';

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
export const newCourseState=(owner,level)=>({owner,level,page:'home',query:'a',limit:20});
export async function handleLibraryAction(name,value,ctx){
 return libraryAction(name,value,{...ctx,units:courseUnits,unit:units.get(ctx.state.unit),lookup:referenceRows});
}
export async function handleLibraryForm(name,data,ctx){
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
 const u=units.get(id);if(!u)return;Object.assign(state,{unit:id,level:u.level,page:'lesson',indices:null,answers:[],supported:false,help:false,transcript:false,heard:new Set(),session:null,draftKey:null,recovered:false,noteOrigin:null,helpRecorded:false});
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
 const credits=c=>`<small><a href="https://tatoeba.org/en/sentences/show/${esc(c.id)}">Tatoeba #${esc(c.id)}</a> · ${t('Recording','Ghi âm')} ${esc(c.voice)} (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) · ${t('Text','Lời')} ${esc(c.user)} (<a href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</a>)</small>`;
 const transcript=b(t('Show or hide transcript','Xem hoặc ẩn lời thoại'),'course-transcript');
 if(state.page==='listening')return `<section class="academic-room">${back}<header class="academic-heading">${guideArt('listening')}<div><h1>${t('Listening practice','Luyện nghe')}</h1><p>${t('Choose recorded sentences or a longer message read by your device.','Chọn câu có giọng thu âm hoặc lời nhắn dài hơn do thiết bị đọc.')}</p></div></header><ol class="lesson-list">${[...listeningUnits].sort((a,b)=>a.level.localeCompare(b.level)).map(x=>`<li><div><h2>${esc(loc(x.title))}</h2><p>${x.level} · ${x.script?t('Device voice','Giọng đọc của thiết bị'):t('Recorded voices','Giọng thu âm')}</p></div>${b(t('Open lesson','Mở bài'),'course-unit',x.id)}</li>`).join('')}</ol></section>`;
 if(u?.kind==='listening'&&state.page==='lesson')return `<section class="academic-room">${b('← '+t('Listening practice','Luyện nghe'),'course-listening','','back-link')}<header class="academic-heading">${guideArt('listening')}<div><p>${u.level}</p><h1>${esc(loc(u.title))}</h1><p>${esc(loc(u.objective))}</p></div></header>${b(t('Start listening','Bắt đầu nghe'),'course-practise','','primary')}</section>`;
 if(u&&state.page==='lesson'){
  return `<section class="academic-room">${back}<header class="academic-heading">${guideArt('manual')}<div><p>${u.level}</p><h1>${esc(loc(u.title))}</h1><p>${esc(loc(u.objective))}</p></div></header><h2>${t('See it in use','Xem cách dùng')}</h2><ul class="course-examples" lang="en">${u.examples.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${b(t('Try the questions','Làm bài luyện tập'),'course-practise','','primary')}<h2>${t('Words in this lesson','Từ và cụm từ trong bài')}</h2>${lex(u.lexicon)}</section>`;
 }
 if(u&&state.page==='practice'){
  return `<section class="academic-room">${back}<h1>${esc(loc(u.title))}</h1>${state.recovered?'<p>'+t('Your unfinished answers are restored. This session counts as supported practice.','Các câu trả lời đang làm đã được khôi phục. Lượt này được ghi là luyện tập có hỗ trợ.')+'</p>':''}${u.kind==='listening'?`<div class="course-voice">${u.script?b(t('Play message','Nghe lời nhắn'),'course-message',u.script):''} ${transcript}${state.transcript&&u.script?`<p lang="en">${esc(u.script)}</p>`:''}</div>`:''}<form data-form="course-paper" class="course-paper">${state.indices.map((i,n)=>{const q=u.items[i],value=state.answers[n]??'';return `<fieldset><legend lang="en">${n+1}. ${esc(q.prompt)}</legend>${q.clip?`<div class="course-voice"><audio controls preload="none" data-course-clip="${i}" aria-label="${t('Recording','Đoạn ghi âm')} ${n+1}" src="./assets/listening/${esc(q.clip.id)}.mp3"></audio>${state.transcript?`<p lang="en">${esc(q.clip.script)}</p>`:''}${credits(q.clip)}</div>`:''}${q.options?q.options.map(o=>`<label><input name="course-${n}" data-course-index="${n}" type="radio" value="${esc(o)}" ${o===value?'checked':''} required><span lang="en">${esc(o)}</span></label>`).join(''):`<label>${t('Your answer','Câu trả lời')}<input name="course-${n}" data-course-index="${n}" value="${esc(value)}" maxlength="240" lang="en" required autocomplete="off"></label>`}</fieldset>`;}).join('')}<div class="button-row"><button class="primary">${t('Check my work','Xem kết quả')}</button>${u.lexicon.length?b(t('Word help','Gợi ý từ vựng'),'course-help'):''}</div></form>${state.help?lex(u.lexicon):''}</section>`;
 }
 if(u&&state.page==='results'&&p.last.has(u.id)){
  const last=p.last.get(u.id),due=p.due(u);
  return `<section class="academic-room">${back}<header class="academic-heading">${guideArt('celebrate')}<div><h1>${esc(loc(u.title))}</h1><p>${last.correct.filter(Boolean).length} / ${last.correct.length} · ${last.supported?t('supported practice','luyện tập có hỗ trợ'):t('independent practice','tự làm bài')}</p></div></header><ol class="academic-review">${last.indices.map((i,n)=>{const q=u.items[i];return `<li><strong>${last.correct[n]?t('Correct','Đúng'):t('Try again','Cần ôn')}</strong><p lang="en">${esc(q.prompt)}</p><p>${t('Your answer','Bạn trả lời')} <b lang="en">${esc(last.answers[n])}</b></p>${last.correct[n]?'':`<p>${t('One answer','Đáp án')} <b lang="en">${esc(q.keys[0])}</b></p>`}<p>${esc(loc(q.why))}</p></li>`}).join('')}</ol>${due.length?b(t('Practise the due questions','Ôn các câu đến hạn'),'course-retry',u.id,'primary'):back}</section>`;
 }
 const level=state.level,visible=courseUnits.filter(u=>u.level===level);
 const due=[...units.values()].filter(u=>p.due(u).length),next=nextUnit(level,p.last),draft=courseDrafts(events)[0];
 return `<section class="academic-room">${b('← '+t('Study','Học tiếng Anh'),'library','','back-link')}<header class="academic-heading">${guideArt('practice')}<div><h1>${t('Everyday English','Tiếng Anh hằng ngày')}</h1><p>${t('Learn the pattern, meet the words, then practise in a new situation.','Học cách dùng, làm quen từ mới rồi luyện trong tình huống khác.')}</p></div></header><div class="button-row course-tools">${b(t('Grammar & usage','Ngữ pháp và cách dùng'),'course-grammar')}${b(t('Word finder','Tra từ'),'course-words')}${b(t('My vocabulary','Từ vựng của tôi'),'course-vocabulary')}${b(t('Reading library','Thư viện đọc'),'course-readings')}${b(t('Listening practice','Luyện nghe'),'course-listening')}</div>${draft?b(t('Resume unfinished lesson · ','Tiếp tục bài đang làm · ')+loc(units.get(draft.payload.unit).title),'course-resume',draft.payload.unit,'primary'):''}${due.length?`<h2>${t('Ready to review','Đến lúc ôn lại')}</h2><div class="button-row">${due.map(u=>b(loc(u.title)+' · '+p.due(u).length,'course-retry',u.id)).join('')}</div>`:''}<nav class="region-strip" aria-label="${t('Practice range','Mức luyện tập')}">${['A1','A2','B1','B2','C1','C2'].map(l=>`<button data-action="course-band" data-value="${l}" aria-pressed="${level===l}">${l}</button>`).join('')}</nav>${next?`<div class="button-row">${b(t('Suggested lesson · ','Bài gợi ý · ')+loc(next.title),'course-unit',next.id,'primary')}</div>`:''}<ol class="lesson-list">${visible.map(u=>`<li><div><h2>${esc(loc(u.title))}</h2><p>${esc(loc(u.objective))}</p></div>${b(t('Open lesson','Mở bài'),'course-unit',u.id)}${p.last.has(u.id)?b(t('Last answers','Bài làm gần nhất'),'course-last',u.id,'text-button'):''}</li>`).join('')}</ol></section>`;
}

