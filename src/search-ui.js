import {escapeText as esc} from './learning-doors.js';

const magnifier='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
export function searchButton(t){
 const label=t('Find lessons','Tìm bài học');
 const key=navigator.platform?.includes('Mac')?'⌘':'Ctrl';
 return `<button type="button" class="open-search" data-action="find-lessons" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k" data-tip="${t('Search all lessons','Tìm trong tất cả bài học')} · ${key} K">${magnifier}<span>${label}</span><kbd>${key} K</kbd></button>`;
}

function palette(t){
 const dialog=document.createElement('dialog');
 dialog.className='lesson-finder';
 dialog.setAttribute('aria-labelledby','finder-heading');
 dialog.innerHTML=`<div class="finder-body">
  <div class="finder-heading"><h2 id="finder-heading">${t('Search all lessons','Tìm trong tất cả bài học')}</h2>
   <button type="button" data-close aria-label="${t('Close search','Đóng tìm kiếm')}">×</button></div>
  <label class="finder-input">${magnifier}<input type="search" maxlength="96" autofocus spellcheck="false" enterkeyhint="search" aria-labelledby="finder-heading" placeholder="${t('Lesson, skill or question type','Tên bài, kỹ năng hoặc dạng câu hỏi')}"></label>
  <div class="finder-start"><strong>${t('Try a search','Thử tìm theo chủ đề')}</strong><div>
  ${[t('IELTS headings','IELTS ghép tiêu đề'),'TOEIC Part 5',t('A2 grammar','Ngữ pháp A2'),t('Dictation','Nghe chép')].map(text=>`<button type="button" data-example>${text}</button>`).join('')}
  </div><p>${t('Search in English or Vietnamese, with or without accents.','Bạn có thể gõ tiếng Anh hoặc tiếng Việt có dấu hay không dấu.')}</p></div>
 </div>`;
 return dialog;
}

const inline='form:is([data-form="academic-filter"],[data-form="lesson-search"],[data-form="book-filter"],[data-form="route-search"],[data-form="shelf-search"],[data-form="drill-filter"],[data-form="field-search"],[data-form="scene-search"]) input[type="search"],input[data-context-filter="query"],input[data-clip-query]';
function enhance(input){
 input.setAttribute('role','combobox');
 input.setAttribute('aria-autocomplete','list');
 input.setAttribute('aria-expanded','false');
 input.setAttribute('autocomplete','off');
 input.setAttribute('spellcheck','false');
}

// One input and one result list own the current request. Never replace an
// editor while typing. A stale response cannot take over another screen.
export function installSearch({app,t,scopeFor,select,shortcut}){
 let worker,fallback=false,serial=0,timer,active,dialog,menu,hits=[],cursor=-1,composing=false,scope,request;
 function show({id,items,failed,partial}){
  if(id!==serial||!active?.isConnected)return;
  hits=items;cursor=-1;
  const count=items.length;
  const message=failed?t('Search is unavailable. Reconnect and try again.','Chưa tải được danh mục. Hãy kiểm tra kết nối rồi thử lại.'):
   count?t(count===1?'1 suggestion':count+' suggestions',count+' gợi ý'):
   dialog?t('No match. Try fewer words or a different title.','Chưa tìm thấy bài phù hợp. Thử rút ngắn từ khóa hoặc gõ tên bài khác.'):
   t('No match. Try fewer words or clear a filter.','Chưa tìm thấy bài phù hợp. Thử gõ ít từ hơn hoặc bỏ bớt bộ lọc.');
  menu.querySelector('[role=status]').textContent=message+(partial&&!failed?t(' Some collections are unavailable.',' Một số bộ bài chưa tải được.'):'');
  const list=menu.querySelector('[role=listbox]');
  list.innerHTML=items.map(({title,kind,label,level},i)=>{
   const text=typeof title==='string'?title:kind==='paper'?title[0]:t(...title);
   const category={type:t('Question type','Dạng câu hỏi'),paper:t('Practice set','Đề luyện'),track:t('All sets','Tất cả bài luyện')}[kind];
   const meta=[t(...label),category,level].filter(Boolean).join(' · ');
   return `<div role="option" aria-selected="false" data-index="${i}" id="lesson-hit-${i}" data-kind="${kind}"><span>
    <small>${esc(meta)}</small><strong${['type','paper'].includes(kind)?' lang="en" translate="no"':''}>${esc(text)}</strong>
    ${kind==='paper'&&title[1]&&title[0]!==title[1]?t('',`<small class="finder-note">${esc(title[1])}</small>`):''}</span><span aria-hidden="true">${kind==='type'?'↳':'→'}</span></div>`;
  }).join('');
  list.scrollTop=0;
  active.setAttribute('aria-expanded',String(count>0));
  if((dialog||active.hasAttribute('data-clip-query'))&&count)highlight(0);
  position();
 }
 function lookup(data){
  if(!fallback)try{
   if(!worker){
    worker=new Worker(new URL('./search-worker.js',import.meta.url),{type:'module'});
    worker.onmessage=event=>show(event.data);
    worker.onerror=event=>{
     event.preventDefault();worker.terminate();worker=null;fallback=true;
     if(request?.id===serial)lookup(request);
    };
   }
   worker.postMessage(data);return;
  }catch{fallback=true;}
  import('./search-provider.js').then(m=>m.lookup(data)).then(result=>show({id:data.id,...result}))
   .catch(()=>show({id:data.id,items:[],failed:true}));
 }
 function position(){
  if(!active||!menu||(menu.hidden&&!dialog))return;
  const vp=window.visualViewport,top=vp?.offsetTop??0,height=vp?.height??innerHeight;
  if(dialog){
   dialog.style.setProperty('--finder-height',height+'px');
   dialog.style.setProperty('--finder-offset',top+'px');
   return;
  }
  const r=active.getBoundingClientRect();
  if(!active.isConnected||!r.width||r.bottom<top||r.top>top+height){dismiss();return;}
  const below=top+height-r.bottom-14,above=r.top-top-14;
  const up=below<220&&above>below;
  const width=Math.min(innerWidth-24,Math.max(380,r.width));
  Object.assign(menu.style,{width:width+'px',maxHeight:Math.max(70,up?above:below)+'px',
   left:Math.max(12,Math.min(r.left,innerWidth-width-12))+'px',
   top:(r.bottom+6)+'px'});
  if(up)menu.style.top=r.top-6-menu.offsetHeight+'px';
 }
 function dismiss(){
  clearTimeout(timer);serial++;request=null;hits=[];cursor=-1;
  if(!active)return;
  active.removeAttribute('aria-activedescendant');
  active.setAttribute('aria-expanded','false');
  active.removeAttribute('aria-controls');
  menu?.remove();menu=null;
  active=null;scope=null;composing=false;
 }
 function close(){
  dismiss();
  if(dialog){dialog.close();dialog.remove();dialog=null;}
 }
 function highlight(i){
  if(!hits.length)return;
  cursor=(i+hits.length)%hits.length;
  const options=menu.querySelectorAll('[role=option]');
  options.forEach((item,j)=>item.setAttribute('aria-selected',String(cursor===j)));
  const next=options[cursor];
  active.setAttribute('aria-activedescendant',next.id);
  next.scrollIntoView({block:'nearest'});
 }
 function accept(i){
  const hit=hits[i];
  if(!hit||!active?.isConnected)return;
  const input=dialog?null:active;
  close();select(hit,input);
 }
 function search(input){
  if(active!==input){
   dismiss();active=input;scope=dialog?{}:scopeFor(input);
   menu=document.createElement('div');menu.className='finder-menu'+(dialog?'':' inline-suggestions');
   menu.innerHTML=`<div class="finder-menu-top"><div role="status" aria-live="polite"></div>${dialog?'':`<button type="button" tabindex="-1" data-hide>${t('Hide','Ẩn gợi ý')}</button>`}</div><div role="listbox" id="lesson-options" aria-label="${t('Suggested lessons','Gợi ý bài học')}"></div>`;
   input.setAttribute('aria-controls','lesson-options');
   (dialog?.firstElementChild??document.body).append(menu);
   menu.addEventListener('mousedown',e=>e.preventDefault());
   menu.addEventListener('click',e=>{
    if(e.target.closest('[data-hide]')){dismiss();return;}
    const option=e.target.closest('[data-index]');
    if(option)accept(+option.dataset.index);
   });
  }
  clearTimeout(timer);
  const id=++serial,query=input.value.trim();
  hits=[];cursor=-1;input.removeAttribute('aria-activedescendant');input.setAttribute('aria-expanded','false');
  if(dialog)dialog.querySelector('.finder-start').hidden=!!query;
  menu.hidden=!query;
  menu.querySelector('[role=listbox]').replaceChildren();
  menu.querySelector('[role=status]').textContent=t('Finding lessons…','Đang tìm bài…');
  if(!query){if(dialog)position();return;}
  position();
  timer=setTimeout(()=>{if(id===serial)lookup(request={id,query,scope});},65);
 }
 function open(){
  if(dialog||document.querySelector('dialog[open]'))return;
  dismiss();dialog=palette(t);
  const input=dialog.querySelector('input');
  enhance(input);
  dialog.addEventListener('click',e=>{
   if(e.target===dialog||e.target.closest('[data-close]'))close();
   else if(e.target.closest('[data-example]')){
    input.value=e.target.textContent;input.focus();search(input);
   }
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  document.body.append(dialog);dialog.showModal();input.focus();
  search(input);
  lookup({id:-1,query:'',scope:{}});
 }
 const supported=input=>input?.matches?.('input[type=search][role=combobox]')&&(app.contains(input)||dialog?.contains(input));
 document.addEventListener('compositionstart',e=>{if(supported(e.target)){dismiss();composing=true;}});
 document.addEventListener('compositionend',e=>{if(supported(e.target)){composing=false;search(e.target);}});
 document.addEventListener('focusout',e=>{
  if(supported(e.target))composing=false;
 });
 document.addEventListener('input',e=>{if(!composing&&!e.isComposing&&supported(e.target))search(e.target);});
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||composing||e.isComposing||e.keyCode===229)return;
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
   const trigger=app.querySelector('[data-action="find-lessons"]');
   if(trigger){e.preventDefault();shortcut(trigger);}
   return;
  }
  if(e.target!==active){
   if(e.key==='ArrowDown'&&supported(e.target)&&e.target.value){e.preventDefault();search(e.target);}
   return;
  }
  if(e.key==='Escape'){e.preventDefault();close();}
  else if(hits.length&&['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();highlight(cursor<0?(e.key==='ArrowDown'?0:hits.length-1):cursor+(e.key==='ArrowDown'?1:-1));
  }else if(e.key==='Enter'&&cursor>=0){e.preventDefault();accept(cursor);}
 },true);
 document.addEventListener('pointerdown',e=>{if(!dialog&&active&&e.target!==active&&!menu.contains(e.target))dismiss();},true);
 document.addEventListener('focusin',e=>{if(!dialog&&active&&e.target!==active)dismiss();});
 document.addEventListener('scroll',position,true);
 window.addEventListener('resize',position);
 window.visualViewport?.addEventListener('resize',position);
 window.visualViewport?.addEventListener('scroll',position);
 return {open,bind(includeCollection){
  close();
  for(const input of app.querySelectorAll(inline+(includeCollection?',form[data-form="collection-search"] input':'')))enhance(input);
 }};
}
