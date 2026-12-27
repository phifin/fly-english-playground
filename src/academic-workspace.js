import {validateEvent} from './storage.js';
import {escapeText as esc} from './learning-doors.js';
import {maxMarks, maxNote, markedText} from './passage-marks.js';
import {paperState, toolsFor, documentGroup} from './academic-paper.js';

export function sourceText(set,marks,t,review=false) {
  const part=markedText(marks,t,review);
  return set.docs.map((text,i)=>{
    const label=set.sources && set.docs.length>1?`<strong class="exam-document-title">Extract ${i+1}</strong>`:'';
    const first=text.slice(0,Math.max(0,text.indexOf('\n')));
    const title=!set.sources && /^(?:[A-Z][A-Z ]+\s[—·]|\d+\s·\s|Questions?\s\d|Passage \d|Email to\s)/u.test(first);
    const body=title ? '<strong>'+part(first)+'</strong>'+part(text.slice(first.length)) :
      /^[A-F]\.\s/u.test(text) ? '<strong class="exam-paragraph-letter">'+part(text.slice(0,2))+'</strong>'+part(text.slice(2)) : part(text);
    return `<p data-source-block="${i}"${set.sources || set.groups?' data-extract="'+i+'"':''}>${label}<span data-prose>${body}</span></p>`;
  }).join('');
}

export function paperSource(set,marks,t,review=false) {
  return '<div class="academic-reading" lang="en" translate="no">'+sourceText(set,marks,t,review)+'</div>';
}

export function highlightSummary(set,marks,t) {
  if (!marks.length) return '';
  const notes=marks.filter(m=>m.note).map(m=>`<li><q lang="en">${esc(set.docs.join('').slice(m.start,Math.min(m.end,m.start+80)))}</q> · ${esc(m.note)}</li>`).join('');
  return `<details class="mark-legend"><summary><strong>${t('Your highlights','Phần bạn tô sáng')} · ${marks.length}</strong>
    ${notes?' · '+t('Notes','Ghi chú'):''}</summary><p>${t('Yellow marks are yours. Green shows the passage linked to the explanation.','Phần bạn tô có màu vàng. Đoạn giúp giải thích đáp án có màu xanh.')}</p>
    ${notes?'<ul>'+notes+'</ul>':''}</details>`;
}

const flagIcon='<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="M4 18V3h12l-3 4 3 4H4"/></svg>';
export function flagButton(i, t) {
  return `<button type="button" data-paper-flag="${i}" class="paper-flag" lang="${t('en','vi')}" aria-pressed="false">${flagIcon}<span>${t('Mark for review','Đánh dấu xem lại')}</span></button>`;
}

export function paperNavigation(set,t,clock) {
  const sequential=clock && set.track==='toefl';
  return `<nav aria-label="${t('Move between questions','Chuyển câu hỏi')}" class="paper-navigation">
    <button type="button" data-step="-1" aria-label="${t('Previous question','Câu trước')}">←</button>
    <button type="button" data-paper-overview aria-haspopup="dialog" data-tip="${t('Review your progress before submitting','Xem số câu đã làm trước khi nộp bài')}">${sequential?t('Finish','Nộp bài'):t('Review','Xem lại')} <b data-paper-position></b></button>
    <button type="button" data-step="1" aria-label="${t('Next question','Câu sau')}">→</button>
    ${clock}
    <dialog class="paper-dialog" data-overview aria-labelledby="paper-overview-title">
      <header><h2 id="paper-overview-title">${t('Review answers','Xem lại bài làm')}</h2><button type="button" data-close>${t('Close','Đóng')}</button></header>
      <p data-progress-summary></p>
      ${clock?`<span class="paper-time">${t('Time left','Còn lại')} <b data-time-copy></b></span>`:''}
      <div class="paper-positions">${sequential?'':set.items.map((_,i)=>`<button type="button" data-position="${i}" data-tip="${t('Go to question','Đến câu')} ${i+1}"><b>${i+1}</b><span></span></button>`).join('')}</div>
      <button type="button" class="primary" data-paper-finish></button>
    </dialog>
  </nav>`;
}

export function markEditor(t) {
  return `<dialog class="paper-dialog" data-annotation aria-labelledby="annotation-title">
    <header><h2 id="annotation-title">${t('Your highlight','Phần bạn tô sáng')}</h2>
    <button type="button" data-close>${t('Close','Đóng')}</button></header>
    <blockquote lang="en" translate="no"></blockquote>
    <label>${t('Note (optional)','Ghi chú (không bắt buộc)')}<textarea autocomplete="off" rows="3" maxlength="${maxNote}"></textarea></label>
    <p>${t('This note stays with your attempt. It can be read by anyone who can open this learner.','Ghi chú được lưu cùng bài làm. Ai mở được hồ sơ này cũng đọc được ghi chú.')}</p>
    <div class="exam-controls"><button type="button" class="primary" data-note-save>${t('Save note','Lưu ghi chú')}</button>
    <button type="button" class="text-button" data-note-remove>${t('Remove highlight','Bỏ tô sáng')}</button></div>
  </dialog>`;
}

// Bind once per mounted attempt. Keep native controls and the current input
// alive while moving, marking questions, adding a note or reading a passage.
export function attachPaper(root,set) {
  const t=(en,vi)=>root.lang==='vi'?vi:en;
  const hard=root.hasAttribute('data-rehearsal');
  const single=hard && set.track!=='ielts';
  const tools=toolsFor(set,hard);
  const state=paperState(set,JSON.parse(root.dataset.paper),hard);
  const form=root.querySelector('form'), pane=root.querySelector('#exam-source');
  const prose=pane?.querySelector('.academic-reading');
  const fields=[...form.querySelectorAll('fieldset')];
  const blocks=[...root.querySelectorAll('[data-source-block]')];
  let activeGroup;
  const overview=root.querySelector('[data-overview]');
  const jumps=[...overview.querySelectorAll('[data-position]')];
  const annotation=root.querySelector('[data-annotation]');
  const emit=()=>root.dispatchEvent(new CustomEvent('paper-change',{bubbles:true,detail:structuredClone(state)}));
  const nowExpired=()=>hard && Date.now()>=Number(root.dataset.deadline);
  function update() {
    if (single) {
      const group=documentGroup(set,state.current);
      if (activeGroup!==group[0]) {
        activeGroup=group[0];
        blocks.forEach((block,i)=>{block.hidden=!group.includes(i);});
        pane.scrollTop=prose.scrollTop=root.sourceTop=0;
      }
    }
    const data=new FormData(form);
    const answered=fields.map((_,i)=>Boolean(data.get('q'+i)?.trim()));
    const total=answered.filter(Boolean).length;
    const missing=answered.indexOf(false);
    root.querySelector('[data-answered]').textContent=total;
    root.querySelector('[data-paper-position]').textContent=(state.current+1)+' / '+fields.length;
    root.querySelector('[data-step="-1"]').disabled=state.current===0;
    root.querySelector('[data-step="1"]').disabled=state.current===fields.length-1;
    const tally=total+' / '+fields.length+' '+t('answered','câu đã trả lời');
    overview.querySelector('[data-progress-summary]').textContent=tally+(tools.flag?' · '+state.flags.length+' '+t('marked','câu đã đánh dấu'):'');
    const finish=overview.querySelector('[data-paper-finish]');
    finish.textContent=missing<0?t('Submit answers','Nộp bài'):hard?
      t('Submit with '+(fields.length-total)+' unanswered','Nộp bài với '+(fields.length-total)+' câu bỏ trống'):
      t('Go to first unanswered question','Đến câu chưa trả lời đầu tiên');
    finish.dataset.missing=missing;
    fields.forEach((field,i)=>{
      const flag=field.querySelector('[data-paper-flag]');
      const flagged=state.flags.includes(i), here=i===state.current;
      if (single) field.hidden=!here;
      field.toggleAttribute('data-current',here);
      if (flag) {
        flag.setAttribute('aria-pressed',flagged);
        flag.dataset.tip=flagged?t('Remove this mark','Bỏ đánh dấu câu này'):t('Mark this question to find it again before submitting','Đánh dấu để dễ tìm lại câu này trước khi nộp bài');
        flag.querySelector('span').textContent=flagged?t('Marked for review','Đã đánh dấu'):t('Mark for review','Đánh dấu xem lại');
      }
      const jump=jumps[i];
      if (!jump) return;
      if (here) jump.setAttribute('aria-current','step'); else jump.removeAttribute('aria-current');
      jump.toggleAttribute('data-flagged',flagged);
      jump.querySelector('span').textContent=(answered[i]?t('Answered','Đã trả lời'):t('Blank','Để trống'))+
        (flagged?' · '+t('Marked','Đã đánh dấu'):'');
    });
  }
  function go(i) {
    if (!fields[i]) return;
    state.current=i;
    update();
    emit();
    fields[i].focus({preventScroll:true});
    const narrow=matchMedia('(max-width:740px)').matches;
    fields[i].scrollIntoView({block:narrow?'start':'nearest',behavior:'instant'});
    const doc=fields[i].dataset.extract;
    if (doc!==undefined && pane?.clientHeight) {
      pane.querySelector('[data-extract="'+doc+'"]')?.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  form.addEventListener('focusin',event=>{
    const i=fields.indexOf(event.target.closest('fieldset'));
    if (i<0 || state.current===i || nowExpired()) return;
    state.current=i;
    update();
    emit();
  });
  form.oninput=update;
  form.onbeforeinput=event=>{if(nowExpired())event.preventDefault();};
  function refreshMarks() {
    prose.innerHTML=sourceText(set,state.marks,t);
    emit();
  }
  function edit(i) {
    const mark=state.marks[i];
    if (!mark || !annotation) return;
    document.getSelection()?.removeAllRanges();
    annotation.dataset.edit=i;
    annotation.querySelector('blockquote').textContent=set.docs.join('').slice(mark.start,mark.end);
    const editor=annotation.querySelector('textarea');
    editor.value=mark.note;
    editor.setCustomValidity('');
    editor.oninput=()=>editor.setCustomValidity('');
    annotation.showModal();
  }
  root.onkeydown=e=>{
    if (nowExpired()) return;
    if (e.target.hasAttribute('data-mark') && ['Enter',' '].includes(e.key)) {e.preventDefault();edit(Number(e.target.dataset.mark));}
  };
  root.onclick=e=>{
    const button=e.target.closest('button,[data-mark]');
    if (!button || nowExpired()) return;
    const d=button.dataset;
    if ('step' in d) go(state.current+Number(d.step));
    if ('paperFlag' in d) {
      const i=Number(d.paperFlag);
      state.current=i;
      state.flags=state.flags.includes(i)?state.flags.filter(k=>k!==i):[...state.flags,i];
      update();emit();
    }
    if ('close' in d) button.closest('dialog')?.close();
    if ('paperOverview' in d) {update();overview.showModal();}
    if ('position' in d) {overview.close();go(Number(d.position));}
    if ('paperFinish' in d) {
      overview.close();
      if (!hard && Number(d.missing)>=0) go(Number(d.missing));
      else {root.confirmed=true;form.requestSubmit();root.confirmed=false;}
    }
    if ('highlight' in d && root.selectionMark) {
      const mark=root.selectionMark;
      const overlap=state.marks.findIndex(m=>m.start<mark.end && m.end>mark.start);
      document.getSelection()?.removeAllRanges();
      root.querySelector('[data-selection-tools]').hidden=true;
      root.selectionMark=null;
      if (overlap>=0) edit(overlap);
      else if (state.marks.length<maxMarks) {
        state.marks.push(mark);
        refreshMarks();
        pane.querySelector('[data-mark="'+(state.marks.length-1)+'"]')?.focus({preventScroll:true});
      } else {
        pane.querySelector('[data-highlight-hint]').textContent=t('Remove a highlight to add another.','Bỏ màu ở một đoạn đã tô rồi chọn đoạn mới.');
      }
    }
    if ('mark' in d && document.getSelection()?.isCollapsed) edit(Number(d.mark));
    if ('noteSave' in d || 'noteRemove' in d) {
      const index=Number(annotation.dataset.edit);
      if ('noteRemove' in d) state.marks.splice(index,1);
      else {
        const editor=annotation.querySelector('textarea'), note=editor.value.trim().slice(0,maxNote);
        try { validateEvent({id:'note',kind:'draft',at:new Date().toISOString(),payload:{note}}); }
        catch {
          editor.setCustomValidity(t('Use plain text without HTML or scripts.','Chỉ nhập nội dung ghi chú. Hãy bỏ các thẻ HTML và đoạn mã trước khi lưu.'));
          editor.reportValidity();
          return;
        }
        state.marks[index].note=note;
      }
      annotation.close();
      refreshMarks();
      ('noteRemove' in d?pane:pane.querySelector('[data-mark="'+index+'"]'))?.focus({preventScroll:true});
    }
  };
  // Hard rehearsals always offer a deliberate final review. Soft practice
  // keeps normal browser validation and its direct "check answers" button.
  if (hard) form.onsubmit=event=>{
    if (!root.confirmed && !nowExpired()) {
      event.preventDefault();event.stopPropagation();update();overview.showModal();
    }
  };
  update();
  if (state.current && !single) requestAnimationFrame(()=>{
    if (root.isConnected && form.scrollHeight>form.clientHeight) {
      form.scrollTop+=fields[state.current].getBoundingClientRect().top-form.getBoundingClientRect().top-16;
    }
  });
}
