import {escapeText as esc, selectOption, textButton} from './ui.js';

const levels = {
  A1:['First steps','Mới bắt đầu'], A2:['Everyday basics','Cơ bản'], B1:['Independent','Trung cấp'],
  B2:['Upper intermediate','Trên trung cấp'], C1:['Advanced','Nâng cao'], C2:['Proficient','Thành thạo'],
};
export const courseLevels=Object.keys(levels);
export const levelName=(level,t)=>t(...levels[level]);
export const levelLabel=(level,t)=>level+' · '+levelName(level,t);

// The displayed range, results and pager must always describe the same page,
// including after filtering or restoring a saved position in a smaller list.
export function pageSlice(rows,requested,size=5){
 if(!Number.isSafeInteger(size)||size<=0)throw new RangeError('Invalid page size');
 const total=rows.length,pages=Math.ceil(total/size);
 const page=Math.max(0,Math.min(Math.trunc(Number(requested))||0,pages-1));
 const start=page*size,end=Math.min(total,start+size);
 return {items:rows.slice(start,end),start,end,total,page,pages};
}

export function shelfSelect(t,name,caption,current,items,all=t('All','Tất cả')){
 return `<label><span>${esc(caption)}</span><select name="${name}">${selectOption('',all,current)}${items.map(([id,text])=>selectOption(id,text,current)).join('')}</select></label>`;
}

// Some catalogues keep offsets in history, others keep zero-based pages.
export const shelfSizes={books:7,fields:6,drills:6};
const steps={'academic-page':1,'studio-scene-page':1,'course-page':1,'course-shelf-page':1,'course-audio-page':1,'course-collection-page':1,
 'path-route-page':1,'path-book-page':shelfSizes.books,'path-field-page':shelfSizes.fields,'path-drill-page':shelfSizes.drills,'context-page':1};
export function offsetPage(rows,offset,shelf){
 if(!Object.hasOwn(shelfSizes,shelf))throw new RangeError('Unknown collection');
 const size=shelfSizes[shelf];
 return pageSlice(rows,Math.floor((offset??0)/size),size);
}

export function pathButton(action,value,title,classes){
 return textButton(title,'path-'+action,value,classes);
}

export function practiceResults(view,t,{clear,empty,render,heading='',unit='',action}){
 const {start,end,total,items,page,pages}=view;
 const count=total?`${start+1}–${end} / ${total}${unit?' '+unit:''}`:empty;
 return `<div class="path-count"><span class="shelf-results" tabindex="-1" role="status">${esc(count)}</span>${textButton(t('Clear filters','Bỏ bộ lọc'),clear,'','text-button')}</div>
 ${heading}<div class="path-list shelf-list wide-shelf">${items.map(render).join('')}</div>
 ${shelfPager(action,page,pages,t)}`;
}

export function pageTarget(action,number,pages){
 if(!Object.hasOwn(steps,action)||!Number.isInteger(number)||number<1||number>pages||!Number.isSafeInteger(pages))return null;
 return String((number-1)*steps[action]);
}
// The displayed page stays the reference even while a learner edits the field.
export function syncPageJump(input){
 const form=input.form,number=input.valueAsNumber;
 const target=pageTarget(form.dataset.destination,number,Number(input.max));
 const submit=form.querySelector('[type=submit]');
 submit.disabled=target===null||number===Number(input.defaultValue);
 submit.dataset.tip=submit.disabled?input.dataset.tip:submit.textContent+' '+number;
 return submit.disabled?null:target;
}
export function shelfPager(action,page,pages,t){
 if(pages<=1)return '';
 const current=page+1;
 const button=(n,label,glyph)=>n<1||n>pages?'':
  `<button type="button" aria-label="${label}" data-tip="${label} · ${n} / ${pages}" data-action="${action}" data-value="${pageTarget(action,n,pages)}">${glyph}</button>`;
 const tip=t(`Enter a different page from 1 to ${pages}, then press Enter or select Go to page.`,
  `Nhập số trang khác từ 1 đến ${pages}, rồi nhấn Enter hoặc chọn Đến trang.`);
 return `<nav class="shelf-pager" aria-label="${t('Results pages','Các trang kết quả')}">
 ${button(current-1,t('Previous page','Trang trước'),'←')}
 <form data-form="shelf-page" data-destination="${action}">
 <label><span>${t('Page','Trang')}</span> <input name="page" type="number" inputmode="numeric" enterkeyhint="go" required min="1" max="${pages}" value="${current}" aria-label="${t('Page number','Số trang')}" data-tip="${tip}"></label>
 <span>/ ${pages}</span><button type="submit" disabled data-tip="${tip}">${t('Go to page','Đến trang')}</button>
 </form>${button(current+1,t('Next page','Trang sau'),'→')}</nav>`;
}

// Short lists use the same page count and actions, without an editable field.
export function pageLinks(action,page,pages,t){
 if(pages<=1)return '';
 const help=action==='user-guide-page';
 const label=help?t('Help pages','Các trang hướng dẫn'):t('Guided lessons','Bài học theo lộ trình');
 const link=(target,name,content)=>`<button type="button" aria-label="${name}" data-action="${action}" data-value="${target}"${target<0||target>=pages?' disabled':''}>${content}</button>`;
 return `<nav class="page-links ${help?'user-guide-pages':'path-pages'}" aria-label="${label}">
  ${link(page-1,t('Previous page','Trang trước'),'← <span>'+t('Previous','Trước')+'</span>')}
  <span>${page+1} / ${pages}</span>
  ${link(page+1,t('Next page','Trang sau'),'<span>'+t('Next','Sau')+'</span> →')}
 </nav>`;
}

// Short transformations should travel together. Keep arbitrary prose wrappable.
export function exampleText(value){
 return esc(value).replace(/\b([a-zA-Z]{1,14}) → ([a-zA-Z]{1,14})\b/g,
  '<span lang="en" class="word-change">$1 → $2</span>');
}
export function collectionHeading(title,description,scene,credit=''){
 return `<header class="collection-heading"><div><h1>${esc(title)}</h1><p>${esc(description)}</p>${credit?'<small>'+esc(credit)+'</small>':''}</div>
 <img src="./assets/atlas-scenes/${scene}.webp" alt="" decoding="async" width="560" height="373"></header>`;
}

// The original topic sheet has hand-cropped cells. Coordinates are
// [left, top, width, height] in the original 1254 by 1254 illustration.
const stamps = {
  bridge:[23,24,245,240], planet:[273,39,229,211], camera:[502,52,250,197],
  houses:[753,27,244,239], garden:[999,24,236,239],
  painting:[46,265,211,252], clock:[287,265,197,252], notes:[502,277,252,239],
  boat:[754,270,236,238], weather:[993,264,245,245],
  mail:[25,541,237,188], work:[266,525,236,209], market:[503,525,236,210],
  campus:[740,507,250,238], map:[991,519,247,217],
  telescope:[32,748,231,255], lab:[296,749,182,253], globe:[509,745,213,257],
  fox:[733,767,265,231], nature:[1000,749,232,259],
  cafe:[19,1022,247,206], talk:[267,1015,237,213], audio:[507,1008,221,224],
  books:[733,1011,252,222], typing:[989,1008,245,225]
};
export const topicName=name=>Object.hasOwn(stamps,name)?name:'books';
export function topicStamp(topic){
  const name=topicName(topic);
  const [x,y,w,h]=stamps[name];
  return `<i class="lesson-stamp" aria-hidden="true" data-stamp="${name}" style="--sx:${x};--sy:${y};--sw:${w};--sh:${h}"></i>`;
}
