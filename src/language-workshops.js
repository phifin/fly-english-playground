import {lessonStamp} from './lesson-art.js';
import {shelfPager,collectionHeading} from './lesson-shelf.js';
import {questionSteps,answerComparison} from './practice-feedback.js';
import {escapeText as esc,translate} from './learning-doors.js';
import {contextExperience,contextHistory} from './context-progress.js';
import {vocabularyProgress,wordKey} from './reading-progress.js';

export const topics={
 dialogues:['Everyday dialogues','Hội thoại','Follow an exchange and practise the replies.','Nghe hoặc đọc rồi tập đáp lời.'],
 grammar:['Grammar','Ngữ pháp','Find the pattern in a worked example.','Nhận ra cấu trúc câu qua ví dụ.'],
 usage:['Word choice','Cách dùng từ','Compare similar words in real sentences.','Phân biệt các từ dễ nhầm qua ví dụ.'],
 phrases:['Expressions','Thành ngữ và cụm từ','Work out what the expression means in context.','Dựa vào ngữ cảnh để hiểu cách nói.'],
 fables:['Fables','Truyện ngụ ngôn','Trace the consequences and identify the moral.','Theo dõi diễn biến và tìm bài học.'],
 places:['Places & culture','Địa danh và văn hóa','Connect details to a place or tradition.','Tìm chi tiết về địa điểm hoặc phong tục.'],
 fiction:['Classic stories','Truyện kinh điển','Follow a character’s choices and their effects.','Nhân vật đã chọn làm gì? Chuyện gì xảy ra sau đó?'],
 science:['Science','Khoa học','Find the evidence behind a discovery.','Tìm bằng chứng cho một phát hiện.'],
 history:['History','Lịch sử','Put events and decisions in context.','Tìm hiểu bối cảnh của một sự kiện.'],
 learning:['Study strategies','Cách học','Find a strategy and see how to apply it.','Chọn một cách học rồi thử áp dụng vào bài.']
};
const label=(s,t)=>t(...topics[s]);
const purpose=(s,t)=>t(...topics[s].slice(2));
const pageSize=6;
const button=(name,text,value='',style='')=>`<button type="button" data-action="context-${name}" data-value="${esc(value)}" class="${style}">${esc(text)}</button>`;
const fold=s=>s.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f’']/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
const prefix='./data/published/workshops/';
async function read(file){
 const response=await fetch(prefix+file,{credentials:'omit'});
 if(!response.ok)throw Error('Book unavailable');
 const rows=await response.json();
 if(!Array.isArray(rows))throw Error('Invalid book');
 return rows;
}
let catalog;
export async function loadShelf(owner,filter={}){
 catalog??=(await read('index.json')).map(([id,strand,title,level,words,seconds,part,terms])=>({
  id,strand,title,level,words,seconds,part,terms,keywords:fold([title,terms,...topics[strand].slice(0,2)].join(' '))
 }));
 return {owner,catalog,filter:{strand:'',level:'',query:'',page:0,status:'',...filter}};
}
export async function openText(state,id,events,again=false){
 const row=state.catalog.find(r=>r.id===id);
 if(!row||!Number.isInteger(row.part))throw Error('Unknown text');
 const unit=(await read('book-'+row.part+'.json')).find(x=>x.id===id);
 if(!unit)throw Error('Missing edition');
 const {pending,completed}=contextHistory(events);
 const saved=again?null:pending.get(id)??completed.get(id);
 const answer=Array.from({length:unit.tasks.length},(_,i)=>typeof saved?.answer[i]==='string'?saved.answer[i]:'');
 const done=!again&&!pending.has(id)&&completed.has(id)&&answer.every(Boolean);
 const index=answer.findIndex(a=>!a);
 return {owner:state.owner,filter:state.filter,catalog:state.catalog,unit,answer,
  index:index<0?answer.length:index,done,input:typeof saved?.input==='string'?saved.input:'',
  page:Number.isInteger(saved?.page)?Math.min(Math.max(0,saved.page),pages(unit).length-1):0,
  begun:!!(saved?.begun||again),help:!!saved?.help,dirty:false};
}
function selectTexts(catalog,filter,{pending,completed}){
 const {level,strand,status,query}=filter,terms=fold(query).split(' ');
 return catalog.filter(r=>(!level||r.level===level)&&(!strand||r.strand===strand)
  &&terms.every(term=>r.keywords.includes(term))&&(!status||
   (status==='new'&&!pending.has(r.id)&&!completed.has(r.id))||(status==='done'&&completed.has(r.id))
   ||(status==='resume'&&pending.has(r.id))||(status==='audio'&&r.seconds)));
}
export function contextIds({catalog,filter},events){
 return selectTexts(catalog,{...filter,query:''},contextHistory(events)).map(r=>r.id);
}
export function contextResults({catalog,filter},events,t){
 const {level,strand,status,query}=filter;
 const {pending,completed,recent}=contextHistory(events);
 const found=selectTexts(catalog,filter,{pending,completed});
 const count=found.length,max=Math.max(0,Math.ceil(count/pageSize)-1),page=Math.min(max,Math.max(0,filter.page));
 const rows=found.slice(page*pageSize,(page+1)*pageSize);
 const next=recent&&catalog.find(x=>x.id===recent.unit);
 const statusLabel=r=>pending.has(r.id)?t('In progress','Đang học'):completed.has(r.id)?t('Completed','Đã học'):'';
 const focus=r=>{
  // Surface a small sample of the actual vocabulary instead of repeating
  // the category description on every result in a filtered list.
  const terms=r.terms.split('|').filter(term=>term.length>=3&&!fold(r.title).includes(fold(term)));
  return terms.length>=2?t('Words to learn','Từ trong bài')+' · '+esc(terms.slice(0,3).join(', ')):purpose(r.strand,t);
 };
 const card=r=>`<button class="context-row" data-topic="${r.strand}" data-action="context-open" data-value="${r.id}">
  ${lessonStamp(r.title,r.strand)}<span><small>${r.level} · ${label(r.strand,t)}${statusLabel(r)?' · '+statusLabel(r):''}</small>
  <strong lang="en">${esc(r.title)}</strong><span>${focus(r)}</span></span>
  <small>${r.seconds?t('Audio ','Nghe ')+duration(r.seconds):Math.max(1,Math.ceil(r.words/115))+t(' min read',' phút đọc')} <b aria-hidden="true">→</b></small></button>`;
 return `${next&&!query&&!strand&&!level&&!status&&!page?button('open',t('Continue · ','Học tiếp · ')+next.title,next.id,'context-resume'):''}
  <div class="context-summary"><strong tabindex="-1" role="status">${count?((page*pageSize+1)+'–'+(page*pageSize+rows.length)+t(' of ',' / ')+count):t('No matching lessons','Không tìm thấy bài phù hợp')}</strong>
  ${level||strand||query||status?button('clear',t('Clear filters','Bỏ bộ lọc'),'','text-button'):''}</div>
  <div class="context-rows">${rows.map(card).join('')}</div>
  ${shelfPager('context-page',page,max+1,t)}`;
}
const duration=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
function shelf(state,events,t){
 const f=state.filter;
 const select=(name,title,options)=>`<label>${title}<select data-context-filter="${name}">${options.map(([v,msg])=>`<option value="${v}"${f[name]===v?' selected':''}>${msg}</option>`).join('')}</select></label>`;
 return `<section class="context-shelf">
 <button class="back-link" data-action="library">← ${t('Study','Học tiếng Anh')}</button>
 ${collectionHeading(t('English in context','Tiếng Anh theo ngữ cảnh'),t('Find a conversation, a story or an expression. Choose “With audio” to listen as you read.','Tìm một đoạn hội thoại, một câu chuyện hoặc cách dùng một từ. Chọn “Có bản thu” nếu bạn muốn vừa đọc vừa nghe.'),'reading')}
 <div class="context-filters"><label>${t('Find a topic or word','Tìm chủ đề hoặc từ')}<input type="search" maxlength="90" data-context-filter="query" value="${esc(f.query)}" placeholder="${t('Try “travel”','Ví dụ “travel”')}"></label>
 ${select('strand',t('Focus','Chủ đề'),[['',t('All topics','Tất cả')],...Object.keys(topics).map(s=>[s,label(s,t)])])}
 ${select('level',t('Level','Trình độ'),[['',t('Any','Tất cả')],...['A1','A2','B1','B2','C1'].map(v=>[v,v])])}
 ${select('status',t('Show','Hiển thị'),[['',t('All lessons','Tất cả')],['audio',t('With audio','Có bản thu')],['new',t('New','Chưa học')],['resume',t('In progress','Đang học')],['done',t('Completed','Đã học')]])}</div>
 <div data-context-results>${contextResults(state,events,t)}</div></section>`;
}
function pages(unit){
 const all=[[]];let size=0;
 unit.text.forEach((p,i)=>{if(size&&size+p.length>1250){all.push([]);size=0;}all.at(-1).push(i);size+=p.length;});
 return all;
}
// “Where do you live?” can introduce several different examples in one
// broadcast. Point to the exact paragraph when the cue occurs more than once.
function paragraphLabel(unit,at,t){
 const line=unit.text[at];
 if(unit.text.indexOf(line)===unit.text.lastIndexOf(line))return '';
 return t('Paragraph ','Đoạn ')+(at+1)+' · ';
}
function sourceLine(unit,at,t){
 const ref=paragraphLabel(unit,at,t);
 return `<p data-line="${at}">${ref?'<small>'+ref+'</small>':''}${esc(unit.text[at])}</p>`;
}
// A definition can recur across articles. Require the chosen sense in this
// text. Mask every occurrence, including title case and repeated mentions.
export function senseContext(unit,question){
 const escaped=question.key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 return unit.text[question.at].replace(new RegExp('(^|[^\\p{L}\\p{N}])'+escaped+'(?![\\p{L}\\p{N}])','giu'),'$1_____');
}
function contrast(u,q,a,t){
 if(q.type==='sense'){
  const other=u.gloss.find(([term])=>term===a);
  if(other)return `<p>${t('Compare the other meaning','So sánh nghĩa của từ đã chọn')} · <span lang="en">${esc(other[0])} — ${esc(other[1])}</span></p>`;
 }
 if(q.type==='link'||q.type==='reply'){
  const at=u.text.indexOf(a);
  if(at>0&&at===u.text.lastIndexOf(a)&&u.text[at-1]!==u.text[q.at-1]){
   return `<p>${t('Your choice follows a different line','Câu bạn chọn nằm sau câu khác')} · <span lang="en">${esc(u.text[at-1])}</span></p>`;
  }
 }
 if(q.type==='moral')return `<p>${t('The question asks for the editor’s closing line. What other lesson would you draw from the ending?','Câu hỏi này hỏi về lời kết trong bản in đang đọc. Từ đoạn cuối, bạn còn rút ra bài học nào khác?')}</p>`;
 return '';
}
function reading(state,events,t){
 const {unit:u,page}=state,all=pages(u),saved=vocabularyProgress(events).cards;
 const terms=u.gloss.map(([term,meaning,i],n)=>`<li><div lang="en"><strong>${esc(term)}</strong> · ${esc(meaning)}</div>${saved.get(wordKey(term))?.saved?'<small>✓ '+t('Saved','Đã lưu')+'</small>':button('word',t('Save ','Lưu ')+term,n,'text-button')}</li>`).join('');
 return `<div class="context-paper"><div lang="en" class="context-reading" tabindex="-1">${all[page].map(i=>sourceLine(u,i,t)).join('')}</div>
 ${u.moral&&page===all.length-1?`<p><small>${t('Closing moral in the 1919 edition','Lời kết trong bản in năm 1919')}</small> <em lang="en">${esc(u.moral)}</em></p>`:''}
 ${all.length>1?`<div class="context-nav">${page?button('read',t('← Back','← Trước'),page-1):''}<span>${page+1} / ${all.length}</span>${page+1<all.length?button('read',t('Read on →','Đọc tiếp →'),page+1):''}</div>`:''}
 ${terms?`<details class="context-gloss"><summary>${t('Words in this lesson','Từ trong bài')} · ${u.gloss.length}</summary><ul>${terms}</ul></details>`:''}
 <small>${t('Adapted from','Biên soạn từ')} <a target="_blank" rel="noopener noreferrer" href="${esc(u.source)}">${u.strand==='fables'?'The Aesop for Children (1919)':'VOA Learning English · learningenglish.voanews.com'} ↗</a></small></div>`;
}
const normal=s=>wordKey(s).replace(/[.!?,;:]+$/,'');
export const matches=(q,a)=>normal(a)===normal(q.key);
export function contextPrompt(u,q,t){
 switch(q.type){
 case 'sense':return [t('Which word or phrase fits this meaning and the text?','Từ hoặc cụm từ nào vừa đúng nghĩa vừa hợp với đoạn trích?'),u.gloss.find(([w])=>w===q.key)[1],senseContext(u,q)];
 case 'moral':return [t('Which moral closes the 1919 edition of this fable?','Bản in năm 1919 kết thúc truyện này bằng lời khuyên nào?'),u.title];
 case 'reply':return [paragraphLabel(u,q.at-1,t)+t('What does the next speaker say?','Người tiếp theo đáp thế nào?'),u.text[q.at-1]];
 case 'link':return [paragraphLabel(u,q.at-1,t)+t('What comes next in the text?','Đoạn nào nối tiếp câu này trong bài?'),u.text[q.at-1]];
 default:return [t('Restore the exact wording.','Điền đúng từ trong bài.'),u.text[q.at].replace(q.key,' _____ ')];
 }
}
function explanation(u,q){
 if(q.type==='moral')return [...u.text.slice(-2),u.moral].join(' ');
 if(q.type==='link'||q.type==='reply')return u.text[q.at-1]+' '+u.text[q.at];
 const prior=u.text[q.at-1];
 return (prior&&prior.length<220&&q.type==='recall'?prior+' ':'')+u.text[q.at];
}
function correction(u,q,a,t){
 const right=matches(q,a);
 const sense=u.gloss.find(([word])=>normal(word)===normal(q.key));
 const note=sense?esc(sense[1]):'';
 return `<section class="context-proof ${right?'correct':'revise'}">
 <strong>${right?t('That’s right','Chính xác'):t('Compare your answer','Đối chiếu câu trả lời')}</strong>
 ${right?`<p lang="en"><b>${esc(q.key)}</b></p>`:answerComparison(t,a,q.key,right)}
 ${note?`<p lang="en">${note}</p>`:''}
 <blockquote lang="en">${esc(explanation(u,q))}</blockquote>
 ${right?'':contrast(u,q,a,t)}
 ${button('evidence',t('Read in context','Xem trong bài'),q.at,'text-button')}</section>`;
}
const transfer=(strand,t)=>{
 if(strand==='dialogues')return t('Read both parts aloud. Then change one detail and try the exchange again.','Đọc thành tiếng lời của từng người. Đổi một chi tiết rồi tập nói lại.');
 if(strand==='fables'||strand==='fiction')return t('Retell the ending. Which choice changed what happened?','Kể lại đoạn kết. Quyết định nào đã làm thay đổi câu chuyện?');
 if(['grammar','usage','phrases'].includes(strand))return t('Choose one example and say a sentence of your own using the same pattern.','Chọn một ví dụ rồi đặt câu của riêng bạn theo mẫu đó.');
 return t('Sum up the main idea in one sentence. Which two details support it?','Nêu ý chính trong một câu. Tìm hai chi tiết minh họa.');
};
export function practice(state,t){
 const {unit:u,index,answer}=state,q=u.tasks[index];
 if(!state.begun)return `<p>${transfer(u.strand,t)}</p>`+button('begin',t('Try the questions','Làm bài tập'),'','primary');
 if(!q){
  const score=answer.filter((a,i)=>matches(u.tasks[i],a)).length;
  return `<h2 tabindex="-1">${score} / ${answer.length} · ${t('Practice complete','Đã luyện xong')}</h2>
  <p>${transfer(u.strand,t)}</p>
  <div class="context-nav">${button('again',t('Practise again','Luyện lại'))}${button('shelf',t('More lessons','Chọn bài khác'),'','primary')}</div>
  ${u.tasks.map((task,i)=>`<details><summary>${matches(task,answer[i])?'✓ ':t('Review · ','Xem lại · ')}${esc(task.key)}</summary>${correction(u,task,answer[i],t)}</details>`).join('')}`;
 }
 const [instruction,line,source]=contextPrompt(u,q,t);
 const box=answer[index]?correction(u,q,answer[index],t)+button('next',index+1<answer.length?t('Next question','Câu tiếp'):t('See results','Xem kết quả'),'','primary'):
 `<form data-form="context-check">
 ${q.choices?q.choices.map((v,i)=>`<label class="context-choice"><input type="radio" name="response" required value="${esc(v)}" ${state.input===v?'checked':''}><span lang="en">${esc(v)}</span></label>`).join(''):
 `<label>${t('Missing words','Từ cần điền')}<input name="response" lang="en" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="none" required pattern=".*\\S.*" maxlength="80" value="${esc(state.input)}"></label>`}
 <div class="context-nav"><button type="submit" class="primary">${t('Check','Kiểm tra')}</button>
 ${button('hint',t('See a clue','Xem gợi ý'),'','text-button')}</div>
 <p data-context-hint>${state.hint?hint(state,t):''}</p></form>`;
 return `${questionSteps(t,index,answer.length,i=>Boolean(answer[i]))}<h2 tabindex="-1">${instruction}</h2><p class="context-prompt" lang="en">${esc(line)}</p>${source?`<blockquote lang="en">${esc(source)}</blockquote>`:''}${box}`;
}
function hint({unit:u,index},t){
 const q=u.tasks[index];
 if(q.type==='recall')return esc(q.key.split(' ').map(w=>w[0]+'·'.repeat(w.length-1)).join(' '));
 return esc(explanation(u,q));
}
export function contextView(state,events,language){
 const t=translate(language);
 if(state.failure)return `<section class="context-shelf"><h1>${t('Lesson unavailable','Chưa mở được bài')}</h1><p>${t('Reconnect or open a downloaded lesson. Your saved work is safe.','Bài đang làm vẫn được lưu. Hãy kết nối lại hoặc mở một bài đã tải về.')}</p><div class="context-nav"><button data-action="library">${t('Study','Học tiếng Anh')}</button>${button('retry',t('Try again','Thử lại'),'','primary')}</div></section>`;
 if(!state.unit)return shelf(state,events,t);
 const u=state.unit;
 return `<article class="context-lesson">${button('shelf',t('← All lessons','← Danh sách bài'),'','back-link')}
 <h1 lang="en">${esc(u.title)}</h1><p class="context-intent">${u.level} · ${purpose(u.strand,t)}</p>
 ${u.audio?`<div class="context-stream">${button('play',t('Listen online','Nghe trực tuyến')+' · '+duration(u.audio.seconds))}<small>VOA Learning English</small></div>`:''}
 <details class="context-source" ${state.begun?'':'open'}><summary>${t('Read the text','Đọc bài')}</summary><div data-context-reader>${reading(state,events,t)}</div></details>
 <section class="context-practice" data-context-task>${practice(state,t)}</section></article>`;
}

export function contextRecord(s,complete=false){
 const {unit:u,answer,input,page,begun,help}=s;
 const payload={experience:contextExperience,activityId:'context:'+u.id,unit:u.id,title:u.title,answer:[...answer],input,page,begun,help};
 if(complete)payload.results=u.tasks.map((q,i)=>({correct:matches(q,answer[i]),key:q.key,
  prompt:contextPrompt(u,q,translate('en')).slice(1).join(' · '),evidence:explanation(u,q)}));
 return payload;
}
export function editContext(state,el,app,events,t){
 const key=el.dataset.contextFilter;
 if(key){
  state.filter[key]=el.value;state.filter.page=0;
  // Keep the search field, caret and any composing text in place.
  app.querySelector('[data-context-results]').innerHTML=contextResults(state,events,t);
 }else if(el.name==='response'){
  state.input=el.value;state.dirty=true;return true;
 }
 return false;
}
function stream(el,u,t){
 const parent=el.parentElement;
 const audio=document.createElement('audio');
 audio.controls=true;audio.preload='none';audio.crossOrigin='anonymous';
 audio.setAttribute('aria-label',u.title);
 audio.addEventListener('error',()=>{
  parent.replaceChildren(el);
  parent.append(t('Audio unavailable. You can still read and practise.','Chưa nghe được. Bạn vẫn có thể đọc và làm bài.'));
 },{once:true});
 parent.replaceChildren(audio);
 parent.insertAdjacentHTML('beforeend',button('replay',t('Back 5 seconds','Lùi 5 giây'),'','text-button'));
 audio.src=u.audio.url;
 audio.play().catch(()=>{});audio.focus();
}
export async function interact(state,name,el,{app,events,t,save,append}){
 const {unit:u,index}=state,value=el.dataset.value;
 const source=app.querySelector('.context-source'),panel=app.querySelector('[data-context-task]');
 if(name==='play'){stream(el,u,t);return;}
 if(name==='replay'){
  const track=el.parentElement.querySelector('audio');
  track.currentTime=Math.max(0,track.currentTime-5);track.play().catch(()=>{});return;
 }
 if(name==='word'){
  const [term,meaning,i]=u.gloss[Number(value)];
  await append('mission',{experience:'word-collection-v1',term,meaning,example:u.text[i],origin:u.title,action:'save',source:'lesson'});
  el.textContent=t('✓ Saved','✓ Đã lưu');el.disabled=true;return;
 }
 if(name==='read'||name==='evidence'){
  const at=Number(value);
  state.page=name==='read'?at:pages(u).findIndex(lines=>lines.includes(at));
  if(!state.done)state.dirty=true;
  const reader=app.querySelector('[data-context-reader]');
  reader.innerHTML=reading(state,events,t);
  source.open=true;
  const target=name==='read'?reader.querySelector('.context-reading'):reader.querySelector('[data-line="'+at+'"]');
  if(name==='evidence'){
   target.classList.add('context-line');target.tabIndex=-1;
   target.insertAdjacentHTML('afterend',button('return',t('Return to practice','Trở lại bài tập'),at));
   state.returnTo=el;
  }
  target.scrollIntoView({block:name==='read'?'start':'center'});target.focus({preventScroll:true});
  await save();return;
 }
 if(name==='return'){
  source.open=false;
  const back=state.returnTo?.isConnected?state.returnTo:panel.querySelector('h2');
  back?.focus({preventScroll:true});back?.scrollIntoView({block:'center'});return;
 }
 if(name==='hint'){
  state.hint=true;state.help=true;state.dirty=true;
  const area=panel.querySelector('[data-context-hint]');
  area.setAttribute('role','status');area.innerHTML=hint(state,t);
  await save();return;
 }
 if(name==='begin'){
  state.begun=true;state.dirty=true;await save();
 }else if(name==='check'&&!state.answer[index]){
  const value=String(new FormData(el).get('response')??'').trim();
  if(!value)return;
  const next={...state,input:'',answer:[...state.answer],hint:false,dirty:true};
  next.answer[index]=value;
  if(index===u.tasks.length-1){
   await append('attempt',contextRecord(next,true));
   next.done=true;next.dirty=false;
  }
  Object.assign(state,next);
  await save();
 }else if(name==='next'&&state.answer[index]){
  state.index++;
 }else return;
 source.open=false;
 panel.innerHTML=practice(state,t);
 panel.querySelector('h2')?.focus({preventScroll:true});
 panel.scrollIntoView({block:'nearest'});
}
