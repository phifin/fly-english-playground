import {escapeText as esc} from './learning-doors.js';
import {maxMarks,selectionMark,sourceKey,validMarks,watchSelection} from './passage-marks.js';

// A page belongs to an immutable book edition. A learner's latest page marks
// survive rereading and backup, independently of bookmarks and check results.
export function pageHighlights(book,section,events) {
  const source={id:book.id+'-'+section,docs:book.pages[section].paragraphs.map(p=>p.replace(/\[\[([^\]]+)\]\]/g,'$1'))};
  const key=sourceKey(source);
  const latest=events.filter(({kind,payload:p})=>kind==='mission' && p?.experience==='reading-highlights-v1' &&
    p.book===book.id && p.section===section && p.key===key && Array.isArray(p.marks))
    .sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id)).at(-1)?.payload;
  const marks=validMarks(source,latest);
  return {key,marks,text:source.docs.join('')};
}

export function changeHighlight(page,value,remove) {
  const [start,end]=value.split('-').map(Number);
  if (!Number.isInteger(start) || !Number.isInteger(end) || start<0 || end<=start || end>page.text.length) return null;
  const existing=page.marks.find(m=>m.start<end && m.end>start);
  if (remove) return existing?page.marks.filter(m=>m!==existing):null;
  if (existing || page.marks.length>=maxMarks || !page.text.slice(start,end).trim()) return null;
  return [...page.marks,{start,end,note:''}];
}

export function markList({marks,text},t) {
  if (!marks.length) return `<p class="reader-mark-hint">${t('Select text to highlight it or look up a word.','Chọn văn bản để tô sáng hoặc tra từ.')}</p>`;
  const rows=marks.map(m=>`<li><q lang="en" translate="no">${esc(text.slice(m.start,m.end))}</q>
    <button type="button" class="text-button" data-action="course-unmark" data-value="${m.start}-${m.end}">${t('Remove','Bỏ tô sáng')}</button></li>`).join('');
  return `<details class="reader-mark-list"><summary>${t('Your highlights','Phần đã tô sáng')} · ${marks.length}</summary>
    ${marks.length>=maxMarks?`<p>${t('Remove a highlight to add another.','Bỏ một phần tô sáng để chọn đoạn khác.')}</p>`:''}<ul>${rows}</ul></details>`;
}

export function selectionTools(page,t) {
  return `<reader-selection lang="${t('en','vi')}" data-marks="${esc(JSON.stringify(page.marks))}">
    <div data-selection-tools hidden>
      <button type="button" data-highlight aria-keyshortcuts="Alt+H"></button>
      <button type="button" data-action="course-selected-lookup">${t('Look up','Tra từ')}</button>
    </div></reader-selection>`;
}

if (globalThis.customElements && !customElements.get('reader-selection')) {
  customElements.define('reader-selection',class extends HTMLElement {
    connectedCallback() {
      const prose=this.closest('.reader-sheet').querySelector('.reader-prose');
      const control=this.querySelector('[data-selection-tools]');
      const highlight=control.querySelector('[data-highlight]'),lookup=control.querySelector('[data-action="course-selected-lookup"]');
      const t=(en,vi)=>this.lang==='vi'?vi:en;
      this.stop=watchSelection(prose,control,(_,range,selection)=>{
        const mark=selectionMark(prose,range);
        if (!mark) return false;
        const marks=JSON.parse(this.dataset.marks);
        const overlap=marks.some(m=>m.start<mark.end && m.end>mark.start);
        highlight.hidden=!overlap && marks.length>=maxMarks;
        highlight.textContent=overlap?t('Remove highlight','Bỏ tô sáng'):t('Highlight','Tô sáng');
        highlight.dataset.action=overlap?'course-unmark':'course-mark';
        highlight.dataset.value=mark.start+'-'+mark.end;
        const term=selection.toString().trim().replace(/^[^a-z]+|[^a-z]+$/giu,'');
        lookup.hidden=!term || term.length>60 || !/^[a-z’' -]+$/iu.test(term);
        lookup.dataset.value=term;
        return !(highlight.hidden && lookup.hidden);
      });
    }
    disconnectedCallback(){this.stop?.();}
  });
}
