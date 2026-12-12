import {academicSets, academicTracks, academicSkills} from './academic-content.js';
import {reviewView} from './academic-review.js';
export {handleReviewAction} from './academic-review.js';
import {examPaths, paperGuide, explorePapers, examPageSize, glossForSelection} from './academic-discovery.js';
import {academicGlosses} from './academic-glosses.js';
import {examProgress, lookupSet, nextExamStudy, trackSkills} from './academic-session.js';
import {sessionMinutes} from './academic-plan.js';
import {wordKey, vocabularyProgress} from './reading-progress.js';
export {academicResult, academicHistory, academicDraft, examProgress, lookupSet, restorePaper} from './academic-session.js';
export {academicGlosses} from './academic-glosses.js';
export {examPlan} from './academic-plan.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const english = value => '<span lang="en" translate="no">' + escape(value) + '</span>';
const button = (label, action, value = '', cls = '') =>
  '<button type="button" class="' + cls + '" data-action="' + action + '" data-value="' + escape(value) + '">' + escape(label) + '</button>';
export const isAcademicTrack = id => Object.hasOwn(academicTracks, id);
export function elapsedLabel(ms) {
  const seconds = Math.floor(ms / 1000);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}
if (globalThis.customElements && !customElements.get('practice-clock')) {
  customElements.define('practice-clock', class extends HTMLElement {
    connectedCallback() {
      const tick = () => { this.textContent = elapsedLabel(Math.max(0, Date.now() - Number(this.dataset.start))); };
      tick();
      this.timer = setInterval(tick, 1000);
    }
    disconnectedCallback() { clearInterval(this.timer); }
  });
}

function source(set) {
  const paragraphs = set.docs.map((text,index) => {
    if (set.sources) {
      const label = set.docs.length > 1 ? '<strong class="exam-document-title">Extract ' + (index + 1) + '</strong>' : '';
      return '<p data-extract="' + index + '">' + label + escape(text) + '</p>';
    }
    const split = text.indexOf('\n'), first = split < 0 ? '' : text.slice(0,split);
    const documentTitle = /^(?:[A-Z][A-Z ]+\s[—·]|\d+\s·\s|Questions?\s\d|Email to\s)/u.test(first);
    if (documentTitle) return '<p><strong class="exam-document-title">' + escape(first) + '</strong>' + escape(text.slice(split+1)) + '</p>';
    const letter = text.match(/^([A-F]\.)\s/);
    return '<p>' + (letter ? '<strong class="exam-paragraph-letter">' + letter[1] + '</strong> ' + escape(text.slice(letter[0].length)) : escape(text)) + '</p>';
  }).join('');
  return '<div class="academic-reading" lang="en" translate="no">' + paragraphs + '</div>';
}

function credits(set, submitted = false) {
  if (!set.sources) return '';
  // Keep links to the ungapped text out of an active paper.
  const titles = [...new Set(set.sources.map(s => s.title))].map(escape).join(', ');
  const links = submitted ? set.sources.map((s,i) =>
    '<a rel="noreferrer" target="_blank" href="' + escape(s.url) + '">Extract ' + (i + 1) + ' · ' + escape(s.module) + ' ↗</a>').join(' ') : '';
  return '<p class="exam-credits" lang="en" translate="no">Adapted from OpenStax, ' + titles +
    ' · <a rel="noreferrer" target="_blank" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>' +
    (links ? '<span>' + links + '</span>' : '') + '</p>';
}
const scoreText = record => record.result.score + '/' + record.result.correct.length;

function conditions(record, t) {
  if (record.evidence === 'legacy') return t('Earlier attempt · conditions unrecorded', 'Bài cũ · chưa ghi điều kiện làm bài');
  const label = {
    supported: t('Practice with word help', 'Luyện có tra từ'),
    practice: t('Practice without word help', 'Không tra từ'),
    checkpoint: t('Checkpoint without in-app help', 'Bài kiểm tra không có trợ giúp trong ứng dụng')
  }[record.evidence];
  return [label, record.familiar ? t('Previously opened', 'Đã từng mở') : t('First recorded opening', 'Lần mở đầu tiên'),
    ...(record.resumed ? [t('Resumed', 'Làm tiếp sau khi rời bài')] : [])].join(' · ');
}

export function glossBody(set, state, events, t) {
  const notes = academicGlosses(set), note = notes[state.gloss];
  const saved = note && vocabularyProgress(events).cards.get(wordKey(note.term))?.saved;
  return `<p>${t('Choose a phrase here or select it in the paper. Opening its meaning records word help for this set.','Chọn cụm từ tại đây hoặc bôi chọn trong bài. Mở nghĩa từ sẽ ghi nhận bài luyện có trợ giúp.')}</p>
    <div class="exam-terms">${notes.map((g,i) => `<button type="button" data-action="academic-gloss" data-value="${i}" aria-expanded="${i === state.gloss}" aria-controls="exam-word-note" lang="en" translate="no">${escape(g.term)}</button>`).join('')}</div>
    <div id="exam-word-note" aria-live="polite">${note ? `<div class="exam-definition"><strong lang="en" translate="no">${escape(note.term)}</strong>
      <p lang="en" translate="no">${escape(note.meaning)}</p><p lang="vi" translate="no">${escape(note.vi)}</p>
      ${saved ? `<span>${t('Saved to My vocabulary','Đã lưu vào Từ vựng của tôi')}</span>` : button(t('Save to My vocabulary','Lưu vào Từ vựng của tôi'),'academic-save-word',state.gloss)}</div>` : ''}</div>`;
}

function helpDialog(set, state, events, t) {
  if (set.checkpoint || !academicGlosses(set).length) return '';
  return `<button class="exam-selected-word" hidden type="button" data-action="academic-gloss" data-from-selection data-label="${t('Look up','Xem nghĩa')}"></button>
    <dialog class="exam-word-dialog" aria-labelledby="exam-word-heading"><header><h2 id="exam-word-heading">${t('Word help','Trợ giúp từ vựng')}</h2>
    ${button(t('Close','Đóng'),'academic-close-help','','text-button')}</header><div data-gloss-body>${glossBody(set,state,events,t)}</div></dialog>`;
}

if (globalThis.customElements && !customElements.get('exam-workspace')) {
  customElements.define('exam-workspace', class extends HTMLElement {
    connectedCallback() {
      const sheet = this.querySelector('.exam-source-sheet');
      if (sheet) {
        this.phone = matchMedia('(max-width: 740px)');
        this.resizePaper = () => {
          if (this.phone.matches || !sheet.open) return;
          this.returnId = '#exam-source';
          this.closeSource();
          this.reader.scrollTop = this.sourceTop;
        };
        this.phone.addEventListener('change',this.resizePaper);
        sheet.addEventListener('cancel', () => { this.sourceTop = this.reader.querySelector('.academic-reading').scrollTop; });
        this.returnFromSource = () => {
          if (!this.isConnected || sheet.open || this.reader?.parentNode !== sheet) return;
          this.reader.querySelector('.academic-reading').removeAttribute('tabindex');
          this.querySelector('.academic-paper').prepend(this.reader);
          if (this.wordButton) this.querySelector('.exam-word-dialog')?.before(this.wordButton);
          const target = this.querySelector(this.returnId);
          target?.focus({preventScroll:true});
        };
        sheet.addEventListener('close',this.returnFromSource);
      }
      const control = this.querySelector('[data-from-selection]');
      if (!control) return;
      const notes = academicGlosses(lookupSet(this.dataset.edition));
      this.updateSelection = () => {
        const selection = document.getSelection();
        const range = selection?.rangeCount && !selection.isCollapsed && selection.getRangeAt(0);
        const location = range && range.commonAncestorContainer;
        const origin = location?.nodeType === 1 ? location : location?.parentElement;
        const withinPaper = origin?.closest('.academic-reading,.academic-paper fieldset,.exam-instructions') && this.contains(origin);
        const index = withinPaper ? glossForSelection(selection.toString(),notes) : -1;
        if (index < 0 || this.querySelector('.exam-word-dialog[open]')) { control.hidden = true; return; }
        const bounds = range.getBoundingClientRect();
        const view = window.visualViewport;
        const topEdge = view?.offsetTop ?? 0, bottomEdge = topEdge + (view?.height ?? innerHeight);
        const leftEdge = view?.offsetLeft ?? 0, rightEdge = leftEdge + (view?.width ?? innerWidth);
        const clip = sheet?.open ? this.querySelector('.academic-reading').getBoundingClientRect() : null;
        if (bounds.bottom <= Math.max(topEdge,clip?.top ?? topEdge) || bounds.top >= Math.min(bottomEdge,clip?.bottom ?? bottomEdge)) {control.hidden = true;return;}
        control.textContent = control.dataset.label + ' “' + notes[index].term + '”';
        control.dataset.value = String(index);
        control.hidden = false;
        const rect = control.getBoundingClientRect();
        control.style.left = Math.max(leftEdge+8,Math.min(rightEdge-rect.width-8,bounds.left)) + 'px';
        const top = bounds.bottom + 6 + rect.height < bottomEdge ? bounds.bottom + 6 : bounds.top - rect.height - 6;
        control.style.top = Math.max(topEdge+8,top) + 'px';
      };
      this.queueSelection = () => {cancelAnimationFrame(this.frame);this.frame = requestAnimationFrame(this.updateSelection);};
      // The browser can clear its selection on pointer-down, before the look-up
      // button receives its click. Preserve the selection for this button only.
      control.onpointerdown = e => e.preventDefault();
      this.hideSelection = e => {if (e.key === 'Escape') control.hidden = true;};
      document.addEventListener('selectionchange',this.queueSelection);
      document.addEventListener('scroll',this.queueSelection,true);
      window.addEventListener('resize',this.queueSelection);
      window.visualViewport?.addEventListener('resize',this.queueSelection);
      window.visualViewport?.addEventListener('scroll',this.queueSelection);
      this.addEventListener('keydown',this.hideSelection);
    }
    // Use the original pinned source on wide screens. A phone gets one readable
    // surface over its current question, with both reading positions intact.
    openSource(returnId) {
      const sheet = this.querySelector('.exam-source-sheet');
      if (!sheet || !this.phone?.matches) return false;
      this.reader = this.querySelector('#exam-source');
      this.reader.querySelector('.academic-reading').tabIndex = 0;
      this.returnId = returnId;
      if (returnId.startsWith('[data-action')) this.reader.querySelector('[data-action="academic-return-question"]').textContent = this.dataset.closeSource;
      this.wordButton = this.querySelector('[data-from-selection]');
      sheet.prepend(this.reader);
      if (this.wordButton) sheet.append(this.wordButton);
      sheet.showModal();
      this.reader.focus({preventScroll:true});
      const prose = this.reader.querySelector('.academic-reading');
      prose.scrollTop = this.sourceTop ?? 0;
      const index = this.querySelector(returnId)?.dataset.extract;
      const passage = index && prose.querySelector('[data-extract="' + index + '"]');
      if (passage && (passage.getBoundingClientRect().top >= prose.getBoundingClientRect().bottom ||
          passage.getBoundingClientRect().bottom <= prose.getBoundingClientRect().top)) {
        prose.scrollTop += passage.getBoundingClientRect().top - prose.getBoundingClientRect().top - 14;
      }
      return true;
    }
    closeSource() {
      const sheet = this.querySelector('.exam-source-sheet[open]');
      if (!sheet) return false;
      this.sourceTop = this.reader.querySelector('.academic-reading').scrollTop;
      sheet.close();
      this.returnFromSource();
      return true;
    }
    disconnectedCallback() {
      this.phone?.removeEventListener('change',this.resizePaper);
      if (!this.queueSelection) return;
      cancelAnimationFrame(this.frame);
      document.removeEventListener('selectionchange',this.queueSelection);
      document.removeEventListener('scroll',this.queueSelection,true);
      window.removeEventListener('resize',this.queueSelection);
      window.visualViewport?.removeEventListener('resize',this.queueSelection);
      window.visualViewport?.removeEventListener('scroll',this.queueSelection);
      this.removeEventListener('keydown',this.hideSelection);
    }
  });
}

function paperView(set, state, events, t) {
  const guide = paperGuide(set), reading = !guide.standalone;
  const fields = set.items.map((item,index) => {
    const name = 'q' + index, answer = state.answers?.[index] ?? '';
    const input = item.options ? item.options.map(option => `<label><input type="radio" name="${name}" data-academic-index="${index}" value="${escape(option)}" required ${answer === option ? 'checked' : ''}><span>${escape(option)}</span></label>`).join('') :
      `<label class="written-answer">Your answer<input name="${name}" data-academic-index="${index}" autocomplete="off" spellcheck="false" maxlength="160" pattern=".*\\S.*" required value="${escape(answer)}"></label>`;
    return `<fieldset id="exam-question-${index}"${set.sources ? ' data-extract="'+item.doc+'"' : ''} tabindex="-1"><legend><span class="exam-question-number">${index + 1}.</span> ${escape(item.prompt)}</legend>
      ${reading ? button(t('Read source','Xem bài đọc'),'academic-source-at',index,'exam-source-link text-button') : ''}${input}</fieldset>`;
  }).join('');
  const sourceNav = reading ? `<nav class="exam-jumps" aria-label="${t('On this paper','Trong bài này')}">${button(t('Read source text','Xem bài đọc'),'academic-jump','exam-source','text-button')}${button(t('Questions','Câu hỏi'),'academic-jump','exam-questions','text-button')}</nav>` : '';
  const wordHelp = set.checkpoint || !academicGlosses(set).length ? '' : button(t('Word help','Tra từ'),'academic-word-menu','','exam-help-launch');
  return `<section class="academic-room exam-sheet">${button('← ' + t('Practice sets','Bài luyện'),'academic-track',set.track,'back-link')}
    <header class="exam-sheet-heading" lang="en" translate="no"><p>${escape(academicTracks[set.track][0])} · ${set.checkpoint ? 'Progress checkpoint' : 'Targeted practice'}</p>
    <h1>${escape(set.title[0])}</h1><p class="exam-sheet-aim">${escape(guide.objective)}</p></header>
    <exam-workspace data-edition="${escape(set.id)}" data-close-source="${t('Back to paper','Về bài làm')}">
    <div class="exam-tools">${sourceNav}${wordHelp}<span lang="en" translate="no">${set.items.length} questions</span></div>
    ${set.checkpoint ? `<p class="exam-condition" lang="en" translate="no">${state.familiar ? 'Previously opened checkpoint.' : 'First recorded opening of this checkpoint.'} Word help is closed. Explanations open after submission.${state.resumed ? ' Your answers were restored.' : ''}</p>` : ''}
    ${state.startedAt ? `<p class="practice-clock" lang="en" translate="no">Elapsed since opening <practice-clock data-start="${state.startedAt}"></practice-clock> · Suggested ${set.targetMinutes} min</p>` : ''}
    <div class="academic-paper ${reading ? 'exam-reading-task' : 'exam-language-task'}">
      ${reading ? `<section class="exam-source-pane" id="exam-source" tabindex="0" aria-labelledby="paper-source-label"><div class="exam-source-heading"><h2 id="paper-source-label" lang="en">Source text</h2>
      ${button(t('Back to questions','Về phần câu hỏi'),'academic-return-question','','exam-source-link text-button')}</div>${source(set)}${wordHelp ? '<div class="exam-source-help">'+wordHelp+'</div>' : ''}</section>` : `<div class="exam-instructions" lang="en" translate="no">${set.docs.map(p => '<p>' + escape(p) + '</p>').join('')}</div>`}
      <form id="exam-questions" tabindex="-1" data-form="academic-paper" lang="en" translate="no"><h2>Questions</h2>${fields}
      <div class="exam-submit"><button type="submit" class="primary">Check my answers</button><span class="exam-save-state" role="status" lang="${t('en','vi')}" data-academic-save>${t('Saved on this device','Đã lưu trên thiết bị')}</span></div></form>
    </div>${reading ? '<dialog class="exam-source-sheet" aria-labelledby="paper-source-label"></dialog>' : ''}${helpDialog(set,state,events,t)}</exam-workspace>${credits(set)}</section>`;
}
function planEditor(track, saved, editing, t) {
  const plan = saved?.track === track ? saved : null;
  return `<aside class="exam-plan-editor"${plan ? ' data-personal-plan' : ''}><h3>${t('My exam plan','Kế hoạch ôn thi của tôi')}</h3>
    ${plan ? `<p class="exam-schedule">${plan.minutes} min${plan.examDate ? ' · ' + escape(plan.examDate) : ''}${plan.target ? ' · ' + escape(plan.target) : ''}</p>` :
      `<p>${t('Choose a session length and a target for this track.','Đặt thời lượng mỗi buổi và mục tiêu cho kỳ thi này.')}</p>`}
    ${editing ? `<form data-form="academic-plan"><label>${t('Minutes per study session','Số phút mỗi buổi học')}<select name="minutes">${sessionMinutes.map(n =>
      '<option value="' + n + '"' + (n === (plan?.minutes ?? 15) ? ' selected' : '') + '>' + n + ' min</option>').join('')}</select></label>
      <label>${t('Exam date (optional)','Ngày thi (tùy chọn)')}<input type="date" name="examDate" value="${escape(plan?.examDate)}"></label>
      <label>${t('Personal target (optional)','Mục tiêu cá nhân (tùy chọn)')}<input name="target" maxlength="100" value="${escape(plan?.target)}"></label>
      ${saved && !plan ? `<p>${t('Saving changes your active plan from','Lưu để chuyển kế hoạch hiện tại từ')} ${english(examPaths[saved.track].label)}.</p>` : ''}
      <div class="exam-controls"><button type="submit" class="primary">${t('Save my plan','Lưu kế hoạch')}</button>
      ${button(t('Cancel','Hủy'),'academic-plan-edit','','text-button')}${plan ? button(t('Clear plan','Bỏ kế hoạch'),'academic-clear-plan','','text-button') : ''}</div></form>` :
      button(plan ? t('Edit my plan','Sửa kế hoạch') : t('Set a study plan','Lập kế hoạch ôn thi'),'academic-plan-edit','','exam-plan-trigger')}</aside>`;
}

function studySuggestion(track, progress, state, t) {
  const next = nextExamStudy(track,progress), plan = progress.plan?.track === track ? progress.plan : null;
  const guide = paperGuide(next.set);
  const reason = {
    resume:t('Your unfinished answers are saved here.','Đã lưu câu trả lời.'),
    check:t('You have practised in this track. This unopened checkpoint fits your study time.','Thử bài kiểm tra mới trong thời gian bạn đã chọn.'),
    new:plan ? t('An unopened set selected for your study time.','Bài mới, vừa thời gian bạn đã chọn.') :
      t('Start with a set you have yet to open.','Bài mới cho bạn.'),
    transfer:t('Practise a skill from a recent mistake in a different set','Luyện lại kỹ năng còn yếu'),
    revisit:t('You have opened every practice set in this track. Revisit this one.','Bạn đã xem hết các bài. Thử lại bài này nhé.')
  }[next.reason];
  return `<section class="exam-next"><div class="exam-recommendation"><h2>${next.reason === 'resume' ? t('Continue your practice','Tiếp tục bài đang làm') : t('Suggested practice','Bài luyện gợi ý')}</h2>
    <h3>${english(guide.objective)}</h3><p class="exam-rec-meta">${english(next.set.title[0])} · ${next.set.items.length} ${t('questions','câu')}</p>
    <p>${reason}${next.reason === 'transfer' ? ' · ' + english(academicSkills[next.skill][0]) : ''}</p>
    ${button(next.reason === 'resume' ? t('Resume this set','Làm tiếp') : t('Start practice','Bắt đầu luyện'),'academic-start',next.set.id,'primary')}</div>
    ${planEditor(track,progress.plan,state.planEditing,t)}</section>`;
}

const trackSymbols = {book:'<path d="M3 6q5-3 9 0 4-3 9 0v13q-5-2-9 0-4-2-9 0zM12 6v13m-6-9 3 0m6 0h3"/>',
  mail:'<path d="M3 9h15v11H3zM3 9l7.5 6L18 9M7 6h14v11"/>',
  campus:'<path d="m2 8 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m3-2v8"/>',
  pencil:'<path d="M4 20l4-1 12-12-3-3L5 16zM14 7l3 3M11 21h10"/>'};
const trackIcon = track => `<svg class="exam-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${trackSymbols[examPaths[track].icon]}</svg>`;

function setRow(set, progress, records, t) {
  const [previous, earlier] = records.filter(e => e.result.set.id === set.id);
  const open = progress.active.has(set.id), guide = paperGuide(set);
  const status = [open && t('In progress','Đang làm'),previous && t('Last result','Lần gần nhất') + ' ' + scoreText(previous),
    earlier && t('Previously','Lần trước') + ' ' + scoreText(earlier)].filter(Boolean).join(' · ');
  const statusLabel = open ? t('Resume','Làm tiếp') : previous ? t('Practise again','Luyện lại') : t('Practise','Luyện tập');
  return `<li><div><p class="exam-row-type" lang="en" translate="no">${escape(guide.types.map(id => examPaths[set.track].types[id]).join(' · '))}</p>
    <h3>${english(set.sources ? set.title[0] : guide.objective)}</h3><p class="exam-row-info">${english(set.sources ? guide.objective : set.title[0])} <span>· ${set.count ?? set.items.length} ${t('questions','câu')} · ${t('about','khoảng')} ${guide.minutes} ${t('min','phút')}${status ? ' · <b>' + escape(status) + '</b>' : ''}</span></p></div>
    ${button(statusLabel + ' →','academic-start',set.id,'exam-row-start')}</li>`;
}

function practiceLibrary(track, progress, state, records, t) {
  const filters = state.catalog ?? {}, path = examPaths[track], results = explorePapers(track,filters,progress);
  const select = (value,label,current,english = false) => `<option value="${escape(value)}"${value === current ? ' selected' : ''}${english ? ' lang="en" translate="no"' : ''}>${escape(label)}</option>`;
  const types = [['',t('All types','Tất cả')],...Object.entries(path.types)];
  return `<section class="exam-library" aria-labelledby="exam-library-heading"><div class="exam-library-title"><h2 id="exam-library-heading">${t('Find targeted practice','Chọn bài luyện')}</h2>
    <span>${t('Word help available','Có thể tra từ')}</span></div>
    <div class="exam-type-index" role="group" aria-label="${t('Question type','Dạng câu hỏi')}">
      ${types.map(([id,name]) => `<button type="button" data-action="academic-type" data-value="${id}" aria-pressed="${results.type === id}" ${id ? 'lang="en" translate="no"' : ''}>${escape(name)}</button>`).join('')}</div>
    <label class="exam-type-picker">${t('Question type','Dạng câu hỏi')}<select data-exam-type-picker>${types.map(([id,label])=>select(id,label,results.type,Boolean(id))).join('')}</select></label>
    <details class="exam-refine" data-disclosure="exam-refine-${track}"${filters.query || filters.status ? ' open' : ''}><summary>${t('Search by topic or progress','Tìm theo chủ đề hoặc tiến độ')}</summary>
    <form class="exam-filters" data-form="academic-filter"><label>${t('Find a topic or skill','Tìm chủ đề hoặc kỹ năng')}<input name="query" type="search" maxlength="90" value="${escape(filters.query)}"></label>
    <label>${t('Progress','Tiến độ')}<select name="status">${select('',t('Any progress','Tất cả'),filters.status ?? '')}${select('fresh',t('Unopened','Chưa mở'),filters.status)}${select('resume',t('In progress','Đang làm'),filters.status)}${select('completed',t('Completed','Đã làm'),filters.status)}${select('retry',t('With mistakes','Có câu sai'),filters.status)}${select('quick',t('Up to 5 min','Tối đa 5 phút'),filters.status)}</select></label>
    <button type="submit">${t('Find sets','Tìm bài')}</button></form></details>
    <div class="exam-results" tabindex="-1" id="exam-results"><p role="status">${results.total ? `${results.page * examPageSize + 1}–${Math.min((results.page+1)*examPageSize,results.total)} / ${results.total} ${t('sets','bài')}` : t('No sets match this search.','Không tìm thấy bài phù hợp.')}${results.type ? ' · ' + english(path.types[results.type]) : ''}</p>
      ${results.total ? `<ul class="exam-shelf">${results.items.map(set => setRow(set,progress,records,t)).join('')}</ul>` : ''}
      <div class="exam-controls">${results.page ? button('← ' + t('Previous','Trước'),'academic-page',results.page-1) : ''}${results.page+1 < results.pages ? button(t('Next sets','Trang sau') + ' →','academic-page',results.page+1) : ''}
      ${filters.query || results.type || filters.status ? button(t('Clear filters','Xóa bộ lọc'),'academic-filter-clear','','text-button') : ''}</div></div>
  </section>`;
}

function checkpointView(set, progress, records, t) {
  const open = progress.active.has(set.id), previous = records.find(r => r.result.set.id === set.id);
  return `<article class="exam-check"><div>
    <h3>${english(set.title[0])}</h3><p>${english(paperGuide(set).objective)}.</p>
    <p>${set.items.length} ${t('questions','câu')} · ${set.targetMinutes} ${t('min','phút')}
      · ${progress.seen.has(set.id) ? t('Previously opened','Đã từng mở') : t('Unopened','Chưa mở')}${previous ? ' · ' + t('Last result','Lần gần nhất') + ' ' + scoreText(previous) : ''}</p></div>
    <div class="exam-controls">${button(open ? t('Resume checkpoint','Làm tiếp') : t('Open checkpoint','Làm bài'),'academic-start',set.id)}
    ${open ? '' : button(t('Time this attempt','Bấm giờ'),'academic-timed',set.id,'text-button')}</div></article>`;
}
function skillSummary(records, t) {
  const skills = trackSkills(records);
  if (!skills.length) return '';
  return `<details class="exam-skill-summary"><summary>${t('Skills in your latest answers','Kỹ năng trong các bài làm gần nhất')}</summary>
    <p>${t('Each question is counted once, using the latest submitted answer to its set.', 'Mỗi câu chỉ được đếm một lần, theo bài nộp gần nhất của bộ đó.')}</p>
    <ul>${skills.map(row => `<li><strong>${english(academicSkills[row.skill][0])}</strong><span>${row.total - row.missed}/${row.total} ${t('correct','câu đúng')}${row.supported ? ' · ' + row.supported + ' ' + t('with help','câu có trợ giúp') : ''}${row.firstCheck ? ' · ' + row.firstCheck + ' ' + t('in first-opening checks','câu trong bài kiểm tra làm lần đầu') : ''}</span></li>`).join('')}</ul>
  </details>`;
}

function trackView(track, progress, state, t, language) {
  const records = progress.history.filter(e => e.result.set.track === track);
  const checks = academicSets.filter(s => s.track === track && s.checkpoint);
  const historyLimit = Math.min(records.length,Math.max(5,Number(state.historyLimit) || 5));
  const filtered = state.catalog?.type || state.catalog?.query || state.catalog?.status || state.catalog?.page;
  const suggestion = studySuggestion(track,progress,state,t);
  return `<section class="academic-room exam-workbench exam-${track}">${button('← ' + t('Exam practice','Luyện thi'),'academic-home','','back-link')}
    <header class="exam-track-heading"><span class="exam-track-emblem">${trackIcon(track)}</span><div lang="en" translate="no"><h1>${escape(academicTracks[track][0])}</h1><p>${escape(academicTracks[track][2])}</p></div></header>
    ${filtered ? '' : suggestion}
    ${practiceLibrary(track,progress,state,records,t)}
    ${filtered ? suggestion : ''}
    <section class="exam-checks"><h2>${t('Progress checkpoints','Kiểm tra tiến bộ')}</h2>
      <p>${t('Try a separate set without word help. Choose the timer to track elapsed time.','Tự làm bài riêng, không tra từ. Chọn bấm giờ nếu muốn theo dõi thời gian.')}</p>
      ${checks.map(set => checkpointView(set,progress,records,t)).join('')}
    </section>${skillSummary(records,t)}
    <section class="exam-records"><h2>${t('Your practice history','Bài đã làm')}</h2>${records.length ? `<ol class="academic-history">${records.slice(0,historyLimit).map(e =>
      `<li><div>${new Date(e.at).toLocaleDateString(language === 'vi' ? 'vi-VN' : 'en-GB')} · ${english(e.result.set.title[0])} · ${scoreText(e)}<small>${conditions(e,t)}</small></div>${button(t('Review answers','Xem bài làm'),'academic-record',e.id,'text-button')}</li>`).join('')}</ol>
      ${historyLimit < records.length ? button(t('Show earlier attempts','Xem các lần trước'),'academic-history-more',historyLimit+5) : ''}` :
      `<p>${t('Finish a set to see your answers and explanations here.','Hoàn thành một bộ luyện để xem lại đáp án và lời giải tại đây.')}</p>`}</section></section>`;
}

export function academicView({language, state, events}) {
  const t = (en,vi) => language === 'vi' ? vi : en;
  const progress = examProgress(events), record = progress.history.find(e => e.id === state.record);
  if (record) return reviewView(record,t,{conditions,elapsedLabel,source:paper=>source(paper)+credits(paper,true),progress,state});
  const set = lookupSet(state.set);
  if (set) return paperView(set,state,events,t);
  if (isAcademicTrack(state.track)) return trackView(state.track,progress,state,t,language);
  return `<section class="academic-room exam-entrance">${button('← ' + t('Study','Học tiếng Anh'),'library','','back-link')}
    <header class="exam-entrance-heading"><div><h1>${t('Exam practice','Luyện thi')}</h1><p>${t('Choose your exam, then choose a question type to practise.','Chọn kỳ thi rồi chọn dạng câu hỏi bạn muốn luyện.')}</p></div>
      <img src="./assets/atlas-scenes/exam.webp" width="320" height="192" alt="" decoding="async"></header>
    ${progress.plan ? `<div class="exam-plan-link"><strong>${t('My exam plan','Kế hoạch ôn thi của tôi')}</strong> ${english(academicTracks[progress.plan.track][0])} · ${progress.plan.minutes} min ${button(t('Continue my plan','Tiếp tục ôn theo kế hoạch'),'academic-track',progress.plan.track)}</div>` : ''}
    <div class="exam-paths">${Object.entries(examPaths).map(([id,path]) => `<button class="exam-path exam-${id}" data-action="academic-track" data-value="${id}"><span class="exam-track-emblem">${trackIcon(id)}</span><span class="exam-path-copy" lang="en" translate="no"><strong>${escape(path.label)}</strong><span>${escape(path.section)}</span><small>${escape(Object.values(path.types).slice(0,2).join(' · '))}</small></span><span class="exam-path-arrow" aria-hidden="true">→</span></button>`).join('')}</div>
    <p class="fineprint">${t('Practice and checkpoints cover selected skills. School exam formats vary by school and year.','Bài luyện và bài kiểm tra tập trung vào từng kỹ năng. Đề thi chuyên thay đổi theo trường và năm.')}</p></section>`;
}
