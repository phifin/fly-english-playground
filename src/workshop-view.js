import {escapeText as escape, markupButton as button, translate} from './ui.js';
import {animateVisual} from './motion.js';
import {guidePortrait} from './guide-art.js';
import {pictureArt} from './picture-play.js';

const props={lantern:['lantern','đèn lồng'],bell:['bell','chuông'],boat:['boat','thuyền'],shell:['shell','vỏ sò'],kite:['kite','diều'],leaf:['leaf','lá']};
const spots={water:['Water','Mặt nước'],sand:['Sand','Bãi cát'],tree:['Tree','Cây'],sky:['Sky','Bầu trời']};
const localized=(value,language)=>value?.[language]??value?.en??'';

export function creationPreview(placement){return `<div class="workshop-scene workshop-mini" aria-hidden="true">${harborArt()}${Object.entries(spots).map(([slot])=>props[placement[slot]]?`<span class="workshop-spot workshop-spot-${slot}"><span class="workshop-placed">${pictureArt(placement[slot])}</span></span>`:'').join('')}</div>`;}

/** Original lightweight scene art, with no remote images, fonts or SVG IDs. */
export function harborArt(){return `<svg class="workshop-landscape" viewBox="0 0 900 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
 <path d="M0 0h900v460H0Z" fill="#d7eef0"/>
 <circle cx="160" cy="88" r="42" fill="#f8d991"/><circle cx="160" cy="88" r="58" fill="#f8d991" opacity=".18"/>
 <g fill="#fffdf4" opacity=".9"><path d="M340 77c-5-25 35-36 44-10 20-11 37-1 37 15H340Z"/><path d="M30 151c1-18 29-25 37-9 17-15 42-3 39 15H30Z"/><path d="M660 53c1-24 36-28 46-8 17-13 42 0 39 19h-85Z"/></g>
 <path d="M0 240c120-40 214-13 324-39 84-20 199-2 277 36v223H0Z" fill="#97c5bb"/>
 <path d="M0 267c103-33 194-8 305-22 122-15 202-9 287 32l-33 183H0Z" fill="#81bcc8"/>
 <path d="M900 205c-119-44-229-27-317 22-47 26-83 58-96 93-17 43-3 79-68 140h481Z" fill="#f5e0ae"/>
 <path d="M900 205c-119-44-229-27-317 22-47 26-83 58-96 93-17 43-3 79-68 140" stroke="#fff7df" stroke-width="15" fill="none"/>
 <g fill="none" stroke="#e8f7f5" stroke-width="4" stroke-linecap="round" opacity=".8"><path d="M35 292h72m75-25h87m38 69h67M80 391h88m93 35h72M353 274h42M22 440h60"/></g>
 <path d="m375 249 199 36-7 35-201-41Z" fill="#b88e5d" stroke="#755c40" stroke-width="3"/>
 <path d="m402 255-7 30m35-24-7 30m35-25-7 31m35-24-7 30m35-24-7 30m35-25-7 31" stroke="#e7bf85" stroke-width="4"/>
 <path d="M394 269v39m161-9v40" stroke="#755c40" stroke-width="9"/>
 <path d="M735 262c-3-51-8-105 1-151m-3 77 34-37m-32 15-30-30" stroke="#795c40" stroke-width="19" fill="none" stroke-linecap="round"/>
 <path d="M657 137c-32-54 17-112 66-88 22-37 85-17 82 22 60-3 78 65 26 84-51 27-122 14-174-18Z" fill="#739b64"/>
 <path d="M650 112c-7-41 30-67 65-49 25-26 65-8 63 22 37 5 46 39 29 54-37 22-114 8-157-27Z" fill="#8bb477"/>
 <g fill="#6d975d"><path d="m610 407 4-25 9 23 6-33 9 34Z"/><path d="m832 305 4-25 9 23 6-33 9 34Z"/></g>
 <g fill="#c9ad79"><ellipse cx="802" cy="405" rx="18" ry="7"/><ellipse cx="650" cy="339" rx="12" ry="5"/><ellipse cx="872" cy="353" rx="8" ry="4"/></g>
 <g transform="translate(590 371)"><ellipse cy="35" rx="29" ry="9" fill="#947e58" opacity=".16"/><path d="M-23 5c0-40 46-40 46 0v28h-46Z" fill="#f3c96e" stroke="#4e6d51" stroke-width="3"/><path d="M-11-20c-3-11 18-15 23-6" fill="none" stroke="#4e6d51" stroke-width="3"/><circle cx="-8" cy="4" r="3" fill="#304f41"/><circle cx="9" cy="4" r="3" fill="#304f41"/><path d="M-5 15q6 7 13-1" fill="none" stroke="#304f41" stroke-width="3" stroke-linecap="round"/><path d="m-23 14-11-7m57 6 11-10" stroke="#4e6d51" stroke-width="4" stroke-linecap="round"/></g>
 </svg>`;}

function spotLabel(names,prop,chosen,t){
 const name=names[1];
 return chosen?t(`Put the ${props[chosen][0]} here: ${names[0]}`,`Đặt ${props[chosen][1]} ở đây: ${name}`)
  :prop?t(`${names[0]}: ${props[prop][0]}. Choose a toy to change this place.`,`${name}: ${props[prop][1]}. Chọn đồ vật để thay đổi nơi này.`)
  :t(`${names[0]}. Choose a toy first.`,`${name}. Chọn đồ vật trước nhé.`);
}

function handHint(chosen,firstPlay,t){
 const instruction=chosen?t(`Choose a spot for the ${props[chosen][0]}. Tap the toy again to cancel.`,`Chọn chỗ đặt ${props[chosen][1]}. Chạm lại món đồ để bỏ chọn.`)
  :t('Pick a toy, then a place. You can also drag the toy.','Chọn một món đồ rồi chọn nơi đặt. Bạn cũng có thể kéo món đồ đến đó.');
 return `<div class="workshop-hand ${firstPlay&&!chosen?'is-first-play':''}">${chosen?`<span class="workshop-hand-prop" aria-hidden="true">${pictureArt(chosen)}</span><span>${instruction}</span>`:firstPlay?`<span class="workshop-guide-pictures" aria-hidden="true">${pictureArt('boat')}<span>↗</span><span class="workshop-guide-target">＋</span></span><span>${instruction}</span>`:`<span>${instruction}</span>`}</div>`;
}

function response({finished,settled,feedback,building,placed,matches},t){
  if(finished)return settled?t('You helped Nim! Your scene is saved.','Nim cảm ơn bạn! Đã lưu bức tranh của bạn.'):t('Saving your scene…','Đang lưu bức tranh…');
  if(feedback==='pick-first')return t('Pick a toy below first.','Chọn một món đồ trong khay trước nhé.');
  if(feedback==='try-again')return t('Try another place. Pick the toy again and look for a place in the message.','Thử nơi khác nhé. Nim muốn đặt món đồ ở đâu? Đọc lại lời nhắn rồi chọn lại món đồ.');
  if(feedback==='moved'&&!building)return matches?t('One in place! Read on to find the other toy.','Đúng một món rồi! Nim còn nhắc đến món nào nữa nhỉ?'):t('Check the name of the toy in the message.','Đọc lại xem Nim nhắc đến món đồ nào nhé.');
  if(building&&placed===4)return t('Your harbor is full! Choose a toy to move it.','Cả bốn chỗ đều có đồ rồi. Muốn chuyển món nào, bạn chọn lại món đó nhé.');
  if(feedback==='moved'||feedback==='saved')return t('Saved. Tap × to put a toy away.','Đã lưu. Chạm × nếu muốn cất đồ.');
  return '';
}

// Picking up or releasing a toy changes neither the landscape nor placements.
// Keep focus, the pointer's target and any ongoing scene animation intact.
export function updateWorkshopSelection(scene,{selected,placement,language,firstPlay,free,finished,settled}){
 const t=translate(language);
 scene.classList.toggle('has-selection',Boolean(selected));
 for(const toy of scene.querySelectorAll('.workshop-toy')){
  const pressed=toy.dataset.value===selected;
  if(toy.getAttribute('aria-pressed')===String(pressed))continue;
  toy.setAttribute('aria-pressed',String(pressed));
  if(pressed)animateVisual(toy,[{transform:'scale(.97)'},{transform:'none'}]);
 }
 for(const spot of scene.querySelectorAll('.workshop-place')){
  const slot=spot.dataset.value;
  spot.setAttribute('aria-label',spotLabel(spots[slot],placement[slot],selected,t));
  const empty=spot.querySelector('.workshop-empty-spot');
  if(empty)empty.textContent=selected?'＋':'·';
 }
 scene.querySelector('.workshop-hand').outerHTML=handHint(selected,firstPlay,t);
 const result=scene.querySelector('.workshop-result');
 if(result.dataset.feedback){
  const message=response({finished,settled,building:free,placed:Object.keys(placement).length},t);
  result.dataset.feedback='';
  result.querySelector('.workshop-status').textContent=message;
  result.hidden=!message&&!result.querySelector('.workshop-next');
 }
}

/** Presentation only: the engine decides completion and persists placements. */
export function workshopView({language='en',mode='balanced',brief=null,placement={},selected=null,feedback=null,finished=false,free=false,completedCount=0,availableBriefs=0,index=0,help=false,settled=false,firstPlay=true}={}){
 const t=translate(language),langIndex=language==='vi'?1:0;
 const building=free||!brief,chosen=Object.hasOwn(props,selected??'')?selected:null;
 const count=Number.isSafeInteger(completedCount)&&completedCount>0?completedCount:0;
 const slotButtons=Object.entries(spots).map(([slot,names])=>{
  const prop=Object.hasOwn(props,placement?.[slot]??'')?placement[slot]:null;
  const name=names[langIndex],label=spotLabel(names,prop,chosen,t);
  return `<div class="workshop-spot workshop-spot-${slot} ${prop?'has-prop':''}" data-slot="${slot}">${button(`${prop?`<span class="workshop-placed" data-prop="${prop}">${pictureArt(prop)}</span>`:`<span class="workshop-empty-spot" aria-hidden="true">${chosen?'＋':'·'}</span>`}<span class="workshop-spot-label"><span lang="en">${names[0]}</span>${language==='vi'?`<small>${name}</small>`:''}</span>`,'workshop-place',`data-value="${slot}" aria-label="${escape(label)}"`,'workshop-place')}${prop?button('×','workshop-remove',`data-value="${slot}" aria-label="${escape(t(`Remove the ${props[prop][0]} from ${names[0]}`,`Cất ${props[prop][1]} khỏi ${name}`))}"`,'workshop-remove'):''}</div>`;
 }).join('');
 const placed=Object.keys(placement).length;
 const matches=building?0:brief.placements.filter(({prop,slot})=>placement[slot]===prop).length;
 const progress=building?t(`${placed} of 4 spaces filled`,`Đã trang trí ${placed}/4 vị trí`)
  :t(`Request ${index+1} of ${availableBriefs} · ${brief.level}`,`Lời nhắn ${index+1}/${availableBriefs} · ${brief.level}`);
 const message=response({finished,settled,feedback,building,placed,matches},t);
 const primaryNext=building?button(t('Try a request →','Thử giúp Nim →'),'workshop-request','','workshop-next'):finished&&settled?button(t('Next request →','Lời nhắn tiếp theo →'),'workshop-next','','workshop-next'):'';
 return `<section class="workshop workshop-${mode==='kids'?'kids':'balanced'} ${chosen?'has-selection':''} ${finished?'is-finished':''}" data-brief-id="${building?'':escape(brief.id)}" data-workshop-mode="${building?'free':'request'}">
 <header class="workshop-heading"><div><p class="workshop-kicker">${progress}</p><h1>${t('Nim’s little harbor','Bến cảng nhỏ của Nim')}</h1></div>${count?`<span class="workshop-keepsake" aria-label="${escape(t(`${count} requests completed`,`${count} lời nhờ đã hoàn thành`))}"><span aria-hidden="true">✦</span> ${count}</span>`:''}</header>
 <div class="workshop-request ${building?'is-free':''}"><span class="workshop-nim" aria-hidden="true">${guidePortrait(finished)}</span><div>${building?`<p>${t('Where should we put the toys? You decide!','Mình cùng trang trí bến cảng nhé. Bạn thích đặt đồ ở đâu cũng được!')}</p>`:`<p class="workshop-brief" lang="en" translate="no">${escape(brief.request)}</p>`}${!building?`<div class="workshop-request-tools">${button(`<span aria-hidden="true">◖))</span> ${t('Hear Nim','Nghe lời nhắn')}`,'workshop-listen','','workshop-listen')}${button(t('Get a hint','Xem gợi ý'),'workshop-help',`aria-expanded="${Boolean(help)}" aria-controls="workshop-help"`,'workshop-help-button')}<span class="request-count" aria-live="polite">${t('In place','Đặt đúng')} ${matches}/${brief.placements.length}</span></div>`:''}</div></div>
 ${help&&!building?`<aside class="workshop-help" id="workshop-help"><p>${escape(localized(brief.help,language))}</p></aside>`:''}
 <div class="workshop-scene" aria-label="${escape(t('Your harbor. Choose a toy, then choose water, sand, tree or sky.','Bến cảng của bạn. Chọn đồ vật rồi chọn mặt nước, bãi cát, cây hoặc bầu trời.'))}">${harborArt()}${slotButtons}<span class="workshop-scene-spark" aria-hidden="true">${finished?'✦':''}</span></div>
 ${handHint(chosen,firstPlay,t)}
 <div class="workshop-tray" role="group" aria-label="${escape(t('Choose a toy','Chọn đồ vật'))}">${Object.entries(props).map(([id,names])=>button(`${pictureArt(id)}<span lang="en">${names[0]}</span>${Object.values(placement).includes(id)?'<i class="toy-in-scene" aria-hidden="true">✓</i>':''}`,'workshop-select',`data-value="${id}" aria-pressed="${chosen===id}" aria-label="${escape(t(`Choose the ${names[0]}`,`Chọn ${names[1]} — ${names[0]}`))}"`,'workshop-toy')).join('')}</div>
 <div class="workshop-result" data-feedback="${escape(feedback??'')}"${message||primaryNext?'':' hidden'}><p class="workshop-status" role="status" aria-live="polite">${escape(message)}</p>${primaryNext}</div>
 ${finished&&settled&&!building?`<div class="workshop-after"><p>${escape(localized(brief.after,language))}</p>${button(t('Decorate freely','Tự trang trí'),'workshop-free','','workshop-free-link')}</div>`:''}
 <div class="workshop-footer-actions">${building?button(t('Start fresh','Làm lại từ đầu'),'workshop-reset','','workshop-quiet'):finished?'':button(t('Decorate freely','Tự trang trí'),'workshop-free','','workshop-quiet')}${button(t('English practice','Luyện tiếng Anh'),'library','','workshop-quiet')}</div>
 <template class="workshop-grownup" data-context-help="${t('Playing together','Cùng bé chơi')}"><p>${t('Name the toys together. When a visitor asks for help, read their request aloud.','Cùng bé gọi tên từng món đồ. Khi có khách nhờ giúp, bạn đọc lời nhắn cho bé nghe nhé.')}</p><p>${t('Drag a toy, or tap a toy and then a place. Use Tab and Enter on a keyboard. Choose × to put it away.','Kéo món đồ đến nơi muốn đặt hoặc chạm lần lượt vào món đồ và chỗ đặt. Nếu dùng bàn phím, nhấn Tab để di chuyển và Enter để chọn. Chọn × để cất đồ.')}</p>${!building?`<p>${escape(t(`Request ${Math.max(0,Number(index)||0)+1} of ${Math.max(0,Number(availableBriefs)||0)} · ${brief.level} reading practice. Creations record play, not language mastery.`,`Lời nhờ ${Math.max(0,Number(index)||0)+1}/${Math.max(0,Number(availableBriefs)||0)} · luyện đọc ${brief.level}. Atlas lưu lại tranh bé đã làm và không dùng tranh để đánh giá trình độ tiếng Anh.`))}</p>`:''}</template>
 </section>`;
}
