import {sourceKey,validMarks,markedText,watchSelection,selectionMark,maxMarks} from './passage-marks.js';
import {escapeText as esc} from './learning-doors.js';
import {lessonMatcher,foldTerms} from './lesson-search.js';
import {fieldKinds,strands,models,fieldTasks,norm} from './field-tasks.js';

const root='./data/published/fields/';
let catalog;
const experience='field-study-v1';
const button=(action,value,title,cls='')=>`<button type="button" data-action="path-${action}" data-value="${esc(value)}" class="${cls}">${esc(title)}</button>`;
async function load(name){
 const response=await fetch(root+name+'.json');
 if(!response.ok)throw Error('Collection unavailable');
 return response.json();
}
export async function loadFields(s){
 try{
  catalog??=(await load('catalog')).map(([id,kind,title,level,book])=>({id,kind,title,level,book,
   index:foldTerms([title,level,...strands[fieldKinds[kind].strand]].join(' '))}));
  return {...s,page:'fields',field:null,failure:null};
 }catch{return {...s,page:'fields',failure:'index'};}
}
function records(events){
 const drafts=new Map(),done=new Map();
 for(const e of events){
  const p=e.payload;
  if(p?.experience!==experience||!/^f-[a-f0-9]{16}$/.test(p.unit)||p.activityId!=='field:'+p.unit||
   !Array.isArray(p.answer)||p.answer.length>5||!p.answer.every(x=>typeof x==='string'&&x.length<=220))continue;
  if(e.kind==='draft')drafts.set(p.unit,p);
  if(e.kind==='attempt'&&p.answer.length===5){done.set(p.unit,p);drafts.delete(p.unit);}
 }
 return {drafts,done};
}
const baseState=s=>({owner:s.owner,path:s.path,page:'fields',filter:s.filter,offset:s.offset});
async function openField(s,id,events,again){
 const item=catalog.find(x=>x.id===id);
 if(!item)return baseState(s);
 const base=baseState(s);
 try{
  const field=(await load('book-'+item.book)).find(x=>x.id===id);
  if(!field)throw Error('Edition unavailable');
  const {drafts,done}=records(events),saved=again?null:drafts.get(id)??done.get(id);
  return {...base,field,answers:saved?.answer??[],step:saved?saved.answer.length:-1};
 }catch{return {...base,failure:id};}
}
export function matching(list,filter={}){
 const match=lessonMatcher(filter.q);
 return list.filter(r=>(!filter.strand||fieldKinds[r.kind].strand===filter.strand)&&(!filter.level||r.level===filter.level)&&match(r.index));
}
export async function fieldAction(s,name,el,{events,write,speak}){
 const value=el.dataset.value,base=baseState(s);
 if(name==='path-field-search'){
  const data=new FormData(el);
  return {...base,filter:{q:String(data.get('q')).trim().slice(0,80),strand:data.get('strand'),level:data.get('level')},offset:0};
 }
 if(name==='path-field-clear')return {...base,filter:{},offset:0};
 if(name==='path-field-shelf')return base;
 if(name==='path-field-page')return {...base,offset:+value};
 if(name==='path-field-open'||name==='path-field-again')return openField(s,value,events,name.endsWith('again'));
 if(!s.field)return;
 const tasks=fieldTasks(s.field),q=tasks[s.step];
 if(s.field.source&&['path-field-mark','path-field-remove'].includes(name)){
  const {marks,key}=annotations(s.field,events);
  if(name==='path-field-remove')marks.splice(+value,1);
  else{
   const [start,end]=value.split('-').map(Number);
   if(marks.length>=maxMarks||marks.some(m=>m.start<end&&m.end>start))return;
   marks.push({start,end,note:''});
  }
  const typed=el.closest('.path-room')?.querySelector('.field-answer input')?.value??'';
  await write('mission',{experience:'field-marks-v1',key,marks});
  return {...s,typed};
 }
 if(name==='path-field-hear'){speak(value==='sample'?models(s.field)[0][0]:q.excerpt);return;}
 if(name==='path-field-next')return {...s,step:s.answers.length};
 if(!q||s.answers.length!==s.step)return;
 if(!['path-field-pick','path-field-answer'].includes(name))return;
 const result=q.options?q.options[+value]:String(new FormData(el).get('answer')).trim().slice(0,220);
 if(!result)return;
 const answers=[...s.answers,result],unit=s.field.id;
 await write(answers.length===5?'attempt':'draft',{activityId:'field:'+unit,experience,unit,answer:answers});
 return {...s,answers};
}
function shelf(s,events,t){
 const filter=s.filter??{},rows=matching(catalog,filter),start=Math.min(Math.max(0,s.offset||0),Math.max(0,rows.length-1)),perPage=6;
 const {drafts,done}=records(events);
 if(filter.strand)rows.sort((a,b)=>Number(done.has(a.id))-Number(done.has(b.id)));
 const recentId=[...drafts.keys()].at(-1),recent=catalog.find(x=>x.id===recentId);
 const option=(k,label,value)=>`<option value="${k}" ${value===k?'selected':''}>${esc(label)}</option>`;
 const row=r=>`<button class="path-line" data-action="path-field-open" data-value="${r.id}"><span>${r.level}</span><span><strong lang="en">${esc(r.title)}</strong><small>${t(...strands[fieldKinds[r.kind].strand])} · ${drafts.has(r.id)?t('In progress','Đang làm'):done.has(r.id)?t('Completed','Đã làm'):t('5 activities','5 hoạt động')}</small></span><b aria-hidden="true">›</b></button>`;
 return `<h1>${t('Practice library','Kho bài luyện')}</h1>
 <p>${t('Compare real examples and rebuild the wording. Open-book practice for independent readers.','So sánh cách dùng rồi khôi phục lời văn gốc. Dành cho người đã tự đọc được, có thể xem lại văn bản.')}</p>
 ${recent?`<div class="path-resume">${button('field-open',recent.id,t('Continue','Tiếp tục')+' · '+recent.title,'text-button')}</div>`:''}
 <form class="field-search" role="search" data-form="field-search">
 <label>${t('Word, phrase or topic','Từ, cụm từ hoặc chủ đề')}<input type="search" maxlength="80" name="q" placeholder="e.g. airport" value="${esc(filter.q||'')}"></label>
 <label>${t('Focus','Kỹ năng')}<select name="strand">${option('',t('All skills','Mọi kỹ năng'))}${Object.entries(strands).map(([k,label])=>option(k,t(...label),filter.strand)).join('')}</select></label>
 <label>${t('Level','Mức học')}<select name="level">${option('',t('All','Tất cả'))}${['A2','B1','B2','C1'].map(x=>option(x,x,filter.level)).join('')}</select></label>
 <button class="primary">${t('Search','Tìm')}</button></form>
 <div class="path-count"><span role="status">${rows.length?`${start+1}–${Math.min(start+perPage,rows.length)} / ${rows.length}`:t('No results. Try fewer words.','Chưa có kết quả. Thử tìm bằng ít từ hơn.')}</span>${button('field-clear','',t('Clear filters','Bỏ bộ lọc'),'text-button')}</div>
 <div class="path-list">${rows.slice(start,start+perPage).map(row).join('')}</div>
 <div class="path-actions">${start?button('field-page',start-perPage,t('← Previous','← Trang trước')):''}${rows.length>start+perPage?button('field-page',start+perPage,t('Next →','Trang sau →')):''}</div>`;
}
const mark=(line,word)=>esc(line).replace(esc(word),m=>'<mark>'+m+'</mark>');
function credit(u,t){
 if(u.source)return `<small lang="en">Historical extract · <a target="_blank" rel="noreferrer" href="https://en.wikipedia.org/wiki/${encodeURIComponent(u.article)}?action=history">${esc(u.article.replaceAll('_',' '))} contributors</a> via <a href="https://rajpurkar.github.io/SQuAD-explorer/" target="_blank" rel="noreferrer">SQuAD 1.1</a>. Selection and activities · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></small>`;
 return `<small lang="en">Tatoeba · <a target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</a> · ${u.lines.map(([id,author],i)=>`<a href="https://tatoeba.org/en/sentences/show/${id}" target="_blank" rel="noreferrer">${i+1}. ${esc(author)}</a>`).join(' · ')}</small>`;
}
function annotations(u,events){
 const set={id:u.id,docs:[u.source]},key=sourceKey(set);
 const latest=events.findLast(e=>e.kind==='mission'&&e.payload?.experience==='field-marks-v1'&&e.payload.key===key);
 return {key,marks:validMarks(set,latest?.payload)};
}
if(globalThis.customElements&&!customElements.get('field-source')){
 customElements.define('field-source',class extends HTMLElement{
  connectedCallback(){
   const control=this.querySelector('[data-selection-tools]');
   const button=control.querySelector('button');
   this.stop=watchSelection(this,control,(_,range)=>{
    const mark=selectionMark(this,range);
    if(!mark)return false;
    button.dataset.value=mark.start+'-'+mark.end;
    return true;
   });
  }
  disconnectedCallback(){this.stop?.();}
 });
}
function passage(u,events,t){
 const {marks}=annotations(u,events);
 const remove=marks.map((m,i)=>button('field-remove',i,t('Remove','Bỏ')+' · '+u.source.slice(m.start,Math.min(m.end,m.start+35)),'text-button')).join('');
 return `<field-source><p lang="en" data-prose>${markedText(marks,t,true)(u.source)}</p>
 <div data-selection-tools hidden><button type="button" data-highlight data-action="path-field-mark">${t('Highlight','Tô sáng')}</button></div></field-source>
 ${marks.length?`<details><summary>${t('My highlights','Phần đã tô sáng')} · ${marks.length}/${maxMarks}</summary>${remove}</details>`:''}`;
}
const fullSource=(u,t,events)=>`<details class="field-source" ${u.source?'open':''}><summary>${t('Original text & credits','Bản gốc và nguồn')}</summary>${u.source?passage(u,events,t):`<ol lang="en">${u.lines.map(line=>'<li>'+mark(line[2],line[3])+'</li>').join('')}</ol>`}${credit(u,t)}</details>`;
function instruction(q,t){
 return ({
  copy:t('Which words complete the original?','Chọn từ còn thiếu trong bản gốc.'),
  type:t('Type the missing words exactly as written.','Gõ phần còn thiếu theo đúng bản gốc.'),
  form:t('Which form fits the original sentence?','Dạng từ nào khớp với câu gốc?'),
  opening:t('How does the original sentence start?','Câu gốc bắt đầu bằng từ gì?'),
  start:t('Match this ending to its original beginning.','Ghép phần cuối với phần đầu của câu gốc.'),
  end:t('Find the original ending for this sentence.','Tìm phần cuối đúng với câu gốc.'),
  meaning:q.gloss?t('Find the word in the original that means “'+q.gloss[0]+'”.','Tìm từ trong câu gốc mang nghĩa “'+q.gloss[1]+'”.'):'',
  between:t('Which phrase occurs between these two in the passage?','Cụm nào xuất hiện giữa hai cụm này trong bài đọc?'),
  next:t('What word comes immediately after this part?','Từ nào đứng ngay sau phần này?'),
  previous:t('What word comes immediately before this part?','Từ nào đứng ngay trước phần này?'),
  before:t('Which of these occurs earlier in the text?','Cụm nào trong ba lựa chọn xuất hiện trước phần này?'),
  after:t('Which of these occurs later in the text?','Cụm nào trong ba lựa chọn xuất hiện sau phần này?'),
  hear:t('Listen or read, then restore the exact word.','Nghe hoặc đọc rồi chọn từ đúng theo bản gốc.')
 })[q.mode];
}
export function fieldView(s,events,t){
 if(s.failure)return `<h1>${t('This lesson is unavailable','Chưa mở được bài')}</h1><p>${t('Reconnect or download Study paths for offline use.','Hãy kết nối mạng hoặc tải bộ Lộ trình để học ngoại tuyến.')}</p>${s.failure==='index'?button('tab','fields',t('Retry','Thử lại'),'primary'):button('field-open',s.failure,t('Retry','Thử lại'),'primary')}${button('tab','overview',t('Back to lessons','Về danh sách bài'))}`;
 const u=s.field;
 if(!u)return shelf(s,events,t);
 const guide=fieldKinds[u.kind],tasks=fieldTasks(u),q=tasks[s.step],answer=s.answers[s.step];
 const top=button('field-shelf','',t('← Practice library','← Kho bài luyện'),'back-link')+
  `<p class="path-cap">${esc(u.level)} · ${t(...strands[guide.strand])}</p><h1 lang="en">${esc(u.title)}</h1>`;
 const source=fullSource(u,t,events);
 if(s.step<0){
  return top+`<p>${t(...guide.teach)}</p><div class="path-example"><strong>${t('Notice the pattern','Quan sát cách dùng')}</strong>
  ${models(u).map(([line,bit])=>`<p lang="en">${mark(line,bit)}</p>`).join('')}
  ${u.source?'':button('field-hear','sample',t('Hear an example','Nghe câu mẫu'),'text-button')}</div>
  <div class="path-actions">${button('field-next','',t('Practise','Bắt đầu luyện'),'primary')}${button('unit',guide.skill,t('Learn the skill','Học cách làm'),'text-button')}</div>${u.source?credit(u,t):source}`;
 }
 if(!q)return top+`<h2>${t('Use it yourself','Thử vận dụng')}</h2><p>${t(...guide.apply)}</p>${source}
 <h2>${t('Review your work','Xem lại bài làm')}</h2>
 ${tasks.map((task,i)=>`<article><strong>${i+1} · ${norm(task.key)===norm(s.answers[i])?'✓':esc(s.answers[i])+' → '+esc(task.key)}</strong><p lang="en">${esc(task.evidence)}</p></article>`).join('')}
 <div class="path-actions">${button('unit',guide.skill,t('Practise the skill','Luyện kỹ năng'),'primary')}${button('field-again',u.id,t('Try again','Làm lại'))}</div>`;
 const result=answer?`<div class="path-example" role="status"><h2>${norm(q.key)===norm(answer)?t('That matches','Đúng với bản gốc'):t('Compare the original','Đối chiếu bản gốc')}</h2>
 <p>${esc(answer)} ${norm(q.key)===norm(answer)?'✓':'→ '+esc(q.key)}</p><p lang="en">${mark(q.evidence,q.key)}</p></div>
 ${button('field-next','',s.step===4?t('Apply & review','Vận dụng và xem lại'):t('Continue','Tiếp tục'),'primary')}`:
 q.options?`<div class="path-answers" lang="en">${q.options.map((label,i)=>button('field-pick',i,label)).join('')}</div>`:
 `<form data-form="field-answer" class="field-answer"><input required pattern=".*\\S.*" aria-label="${t('Missing text','Phần còn thiếu')}" name="answer" value="${esc(s.typed??'')}" autocomplete="off" autocapitalize="none" maxlength="220"><button class="primary">${t('Check','Kiểm tra')}</button></form>`;
 return top+`<div class="field-layout"><div>${source}</div><div><small>${s.step+1}/5 ${q.number?t(' · Source sentence ',' · Câu gốc số ')+q.number:''}</small>
 <h2>${instruction(q,t)}</h2><p lang="en" class="path-prompt">${esc(q.focus)}</p>
 ${q.number?button('field-hear','',t('Play device voice','Nghe giọng đọc của máy'),'text-button'):''}
 ${result}</div></div>`;
}
