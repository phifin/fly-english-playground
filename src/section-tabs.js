import {escapeText as esc} from './ui.js';
// Keep forms, disclosures and text selections in their own panels. Switching
// sections does not re-render the page or add browser history entries.

const icons={
 speaker:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 bookmark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z',
 saved:'m4 12 5 5L20 6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 check:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2',
 play:'M6 7h12q2 0 3 5l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-5 3-5ZM6 12h4m-2-2v4m7-1h.5m2-2h.5',
 list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
 sliders:'M3 6h5m4 0h9M8 4h4v4H8zM3 17h10m4 0h4m-8-2h4v4h-4z',
 chart:'M4 20V10h3v10zm7 0V4h3v16zm7 0v-7h3v7z',
 star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 people:'M15 21v-2c0-6-12-6-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0m4-3c4 1 4 6 0 7m0 4q5 0 5 6',
 screen:'M2 4h20v13H2zM12 17v4m-5 0h10',
 save:'M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-8h9v8',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v6l4 2'
};

export function sectionIcon(icon){
 return `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[icon]}"/></svg>`;
}

export function sectionTabs(group,label,items,initial=items[0][0]){
 const id=key=>group+'-'+key;
 const controls=items.map(([key,title,icon,,count])=>
  `<button type="button" role="tab" id="tab-${id(key)}" aria-controls="panel-${id(key)}" aria-selected="${key===initial}" tabindex="${key===initial?0:-1}" data-action="section-tab" data-value="${key}">${sectionIcon(icon)}<span>${esc(title)}</span>${Number.isInteger(count)?'<small>'+count+'</small>':''}</button>`).join('');
 return `<div role="tablist" class="section-tabs" data-tabs="${group}" aria-label="${esc(label)}">${controls}</div>`+
  items.map(([key,,,body])=>`<div role="tabpanel" class="section-panel" tabindex="0" aria-labelledby="tab-${id(key)}" id="panel-${id(key)}"${key===initial?'':' hidden'}>${body}</div>`).join('');
}
export function selectTab(tab){
 const list=tab?.closest('[data-tabs]');
 if(!list)return;
 for(const button of list.children){
  const selected=button===tab;
  if(button.getAttribute('aria-selected')===String(selected))continue;
  button.tabIndex=selected?0:-1;
  button.setAttribute('aria-selected',String(selected));
  button.ownerDocument.getElementById(button.getAttribute('aria-controls')).hidden=!selected;
 }
}
export function revealTab(target){
 const panel=target?.closest('.section-panel[hidden]');
 if(panel)selectTab(panel.ownerDocument.getElementById(panel.getAttribute('aria-labelledby')));
}
export function tabKeyboard(event){
 const list=event.target.closest('[data-tabs]');
 if(!list||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
 const tabs=[...list.children],i=tabs.indexOf(event.target);
 const index={Home:0,End:tabs.length-1,ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length}[event.key];
 if(i<0||!Number.isInteger(index))return;
 event.preventDefault();
 tabs[index].click();
}
