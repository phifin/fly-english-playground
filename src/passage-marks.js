import {escapeText as esc} from './learning-doors.js';

// Workspace data is optional on existing drafts and results. An immutable set
// ID anchors the attempt. A second guard over the whole ordered source prevents
// replaying offsets against accidentally edited paragraphs of the same edition.
export function sourceKey(set) {
  const text = JSON.stringify(set.docs);
  let hash = 2166136261;
  for (let i=0; i<text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i),16777619);
  return set.id + '/' + text.length + '-' + (hash >>> 0).toString(16);
}

export const maxMarks = 18;
export const maxNote = 120;

export function validMarks(set,input) {
  const marks = [];
  if (input?.key === sourceKey(set) && Array.isArray(input.marks)) {
    const size = set.docs.join('').length;
    for (const mark of input.marks.slice(0,maxMarks)) {
      const {start,end,note} = mark ?? {};
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > size || end <= start
        || typeof note !== 'string' || note.length > maxNote
        || marks.some(m => m.start < end && m.end > start)) continue;
      marks.push({start,end,note});
    }
  }
  return marks;
}

// Raw UTF-16 text offsets match DOM Range. Generated labels stay outside the
// measured span. A selection can cross paragraphs, existing marks and headings.
export function markedText(marks,t,review=false) {
  let offset = 0;
  const intervals = marks.map((m,i) => ({...m,i})).sort((a,b)=>a.start-b.start);
  return function part(text) {
    let html='', from=offset;
    const end=offset+text.length;
    for (const m of intervals) {
      if (m.end <= offset || m.start >= end) continue;
      const start=Math.max(offset,m.start), stop=Math.min(end,m.end);
      html+=esc(text.slice(from-offset,start-offset));
      const label=esc(text.slice(start-offset,stop-offset));
      const action=review?'':` role="button" tabindex="0" data-mark="${m.i}" aria-label="${label} · ${t('Edit highlight','Sửa phần tô sáng')} ${m.i+1}"`;
      html+=`<mark class="paper-mark${m.note?' has-note':''}"${action}>${label}</mark>`;
      from=stop;
    }
    html+=esc(text.slice(from-offset));
    offset=end;
    return html;
  };
}

function sourceOffset(prose,node,position) {
  let offset=0;
  for (const span of prose.querySelectorAll('[data-prose]')) {
    if (span.contains(node)) {
      const prefix=document.createRange();
      prefix.selectNodeContents(span);
      prefix.setEnd(node,position);
      return offset+prefix.toString().length;
    }
    offset+=span.textContent.length;
  }
  return null;
}

export function selectionMark(prose,range) {
  if (!prose || !range || !prose.contains(range.commonAncestorContainer)) return null;
  const start=sourceOffset(prose,range.startContainer,range.startOffset);
  const end=sourceOffset(prose,range.endContainer,range.endOffset);
  return start!==null && end!==null && end>start && range.toString().trim() ? {start,end,note:''} : null;
}

// Keep the prompt next to the selected line without cancelling normal touch
// handling or scroll. It follows the visual viewport and the active pane.
export function watchSelection(root,control,show) {
  const lifetime = new AbortController();
  const signal=lifetime.signal;
  let frame;
  function update() {
    const selection = document.getSelection();
    const range = selection?.rangeCount && !selection.isCollapsed && selection.getRangeAt(0);
    const location = range && range.commonAncestorContainer;
    const origin = location?.nodeType === 1 ? location : location?.parentElement;
    if (!range || !origin || !root.contains(origin) || !show(origin,range,selection)) {
      control.hidden=true;
      return;
    }
    const bounds=range.getBoundingClientRect();
    const view=window.visualViewport;
    const topEdge=view?.offsetTop ?? 0, bottomEdge=topEdge+(view?.height ?? innerHeight);
    const leftEdge=view?.offsetLeft ?? 0, rightEdge=leftEdge+(view?.width ?? innerWidth);
    const clip=origin.closest('.exam-source-sheet[open] .academic-reading,#exam-source,#exam-questions')?.getBoundingClientRect();
    if (bounds.bottom<=Math.max(topEdge,clip?.top ?? topEdge) || bounds.top>=Math.min(bottomEdge,clip?.bottom ?? bottomEdge)) {
      control.hidden=true;
      return;
    }
    control.hidden=false;
    const rect=control.getBoundingClientRect();
    control.style.left=Math.max(leftEdge+8,Math.min(rightEdge-rect.width-8,bounds.left))+'px';
    const touch=matchMedia('(max-width:740px)').matches;
    const below=bounds.bottom+(touch?32:6);
    const top=below+rect.height<bottomEdge?below:bounds.top-rect.height-(touch?18:6);
    control.style.top=Math.max(topEdge+8,Math.min(bottomEdge-rect.height-8,top))+'px';
  }
  const queue=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
  // A mouse can collapse selection before the corresponding click.
  control.onmousedown=e=>e.preventDefault();
  document.addEventListener('selectionchange',queue,{signal});
  document.addEventListener('scroll',queue,{capture:true,signal});
  window.addEventListener('resize',queue,{signal});
  window.visualViewport?.addEventListener('resize',queue,{signal});
  window.visualViewport?.addEventListener('scroll',queue,{signal});
  document.addEventListener('keydown',event=>{
    if (control.hidden) return;
    if (event.key==='Escape') control.hidden=true;
    if (event.altKey && event.key.toLowerCase()==='h') {
      const button=control.querySelector('[data-highlight]:not([hidden])');
      if (button) {event.preventDefault();button.click();}
    }
  },{signal});
  return ()=>{lifetime.abort();cancelAnimationFrame(frame);};
}
