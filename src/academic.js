import {lessonStamp} from './lesson-art.js';
import {guideText} from './guide-text.js';
import {guideArt} from './guide-art.js';
import {sectionTabs,sectionIcon} from './section-tabs.js';
import {shelfPager} from './lesson-shelf.js';
import {availablePapers} from './academic-catalogue.js';
export {editionPolicy} from './academic-policy.js';
import {scoredPaper} from './academic-policy.js';
export {preparePapers,loadPaper} from './academic-catalogue.js';
import {academicTracks, academicSkills} from './academic-content.js';
import {attachPaper, paperNavigation, paperSource, highlightSummary, flagButton, markEditor} from './academic-workspace.js';
import {selectionMark, watchSelection} from './passage-marks.js';
import {paperDeadline, documentGroup, paperState, supportsRehearsal, toolsFor, paperOptions} from './academic-paper.js';
export {paperDeadline, paperSubmission, supportsRehearsal} from './academic-paper.js';
import {reviewView} from './academic-review.js';
export {handleReviewAction} from './academic-review.js';
import {examPaths, matchingPapers, questionTypes, paperGuide, explorePapers, examPageSize, glossForSelection} from './academic-discovery.js';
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
      const tick = () => {
        const root=this.closest('exam-workspace');
        if (!root?.hasAttribute('data-deadline')) {
          this.textContent=elapsedLabel(Math.max(0,Date.now()-Number(this.dataset.start)));
          return;
        }
        const left=Math.max(0,Number(root.dataset.deadline)-Date.now());
        this.textContent=elapsedLabel(Math.ceil(left/1000)*1000);
        this.toggleAttribute('data-urgent',left<60000);
        for (const mirror of root.querySelectorAll('[data-time-copy]')) mirror.textContent=this.textContent;
        if (left || this.sent || this.closest('[aria-busy="true"]')) return;
        this.sent=true;
        for (const dialog of root.querySelectorAll('dialog[open]')) dialog.close();
        for (const field of root.querySelectorAll('fieldset')) field.disabled=true;
        root.querySelector('#exam-questions').requestSubmit();
      };
      this.checkTime=tick;
      document.addEventListener('visibilitychange',tick);
      tick();
      this.timer = setInterval(tick, 1000);
    }
    disconnectedCallback() { clearInterval(this.timer);document.removeEventListener('visibilitychange',this.checkTime); }
  });
}

function credits(set, submitted = false) {
  if (!set.sources) return '';
  // Keep links to the ungapped text out of an active paper.
  const titles = [...new Set(set.sources.map(s => s.title))].map(escape).join(', ');
  const links = submitted ? set.sources.map((s,i) =>
    '<a rel="noreferrer" target="_blank" href="' + escape(s.url) + '">' + (set.guide?.standalone?'Sentence ':'Extract ') + (i + 1) + ' · ' + escape(s.module) + ' ↗</a>').join(' ') : '';
  return '<p class="exam-credits" lang="en" translate="no">Adapted from OpenStax, ' + titles +
    ' · <a rel="noreferrer" target="_blank" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>' +
    (links ? '<span>' + links + '</span>' : '') + '</p>';
}
const scoreText = record => record.result.score + '/' + record.result.correct.length;

function conditions(record, t) {
  if(record.evidence==='superseded')return t('Earlier edition · original score retained and excluded from study suggestions','Đề cũ · giữ điểm gốc và loại khỏi gợi ý học tập');
  if (record.evidence === 'legacy') return t('Earlier attempt · conditions unrecorded', 'Bài cũ · chưa ghi điều kiện làm bài');
  const label = {
    supported: t('Practice with word help', 'Luyện có tra từ'),
    practice: t('Practice without word help', 'Không tra từ'),
    checkpoint: t('Checkpoint without in-app help', 'Khi làm bài kiểm tra, bạn không thể dùng gợi ý của Atlas.')
  }[record.evidence];
  const timing=record.rehearsal?[record.result.elapsedMs === record.result.set.targetMinutes*60000?
    t('Timed rehearsal · time up','Thi thử · hết giờ'):t('Timed rehearsal','Thi thử tính giờ')]:[];
  return [label, ...timing, record.familiar ? t('Previously opened', 'Đã từng mở') : t('First recorded opening', 'Lần mở đầu tiên'),
    ...(record.resumed ? [t('Resumed', 'Làm tiếp sau khi rời bài')] : [])].join(' · ');
}

export function glossBody(set, state, events, t) {
  const notes = academicGlosses(set), note = notes[state.gloss];
  const saved = note && vocabularyProgress(events).cards.get(wordKey(note.term))?.saved;
  return `<p>${t('Choose a phrase here or select it in the paper. Opening its meaning records word help for this set.','Chọn cụm từ ở đây hoặc bôi đen trong bài đọc. Nếu bạn xem nghĩa, Atlas sẽ ghi lại rằng bạn đã dùng trợ giúp.')}</p>
    <div class="exam-terms">${notes.map((g,i) => `<button type="button" data-action="academic-gloss" data-value="${i}" aria-expanded="${i === state.gloss}" aria-controls="exam-word-note" lang="en" translate="no">${escape(g.term)}</button>`).join('')}</div>
    <div id="exam-word-note" aria-live="polite">${note ? `<div class="exam-definition"><strong lang="en" translate="no">${escape(note.term)}</strong>
      <p lang="en" translate="no">${escape(note.meaning)}</p><p lang="vi" translate="no">${escape(note.vi)}</p>
      ${saved ? `<span>${t('Saved to My vocabulary','Đã lưu vào Từ vựng của tôi')}</span>` : button(t('Save to My vocabulary','Lưu vào Từ vựng của tôi'),'academic-save-word',state.gloss)}</div>` : ''}</div>`;
}

function helpDialog(set, state, events, t) {
  if (set.checkpoint || !academicGlosses(set).length) return '';
  return `<dialog class="exam-word-dialog" aria-labelledby="exam-word-heading"><header><h2 id="exam-word-heading">${t('Word help','Trợ giúp từ vựng')}</h2>
    ${button(t('Close','Đóng'),'academic-close-help','','text-button')}</header><div data-gloss-body>${glossBody(set,state,events,t)}</div></dialog>`;
}

if (globalThis.customElements && !customElements.get('exam-workspace')) {
  customElements.define('exam-workspace', class extends HTMLElement {
    connectedCallback() {
      const set=lookupSet(this.dataset.edition);
      attachPaper(this,set);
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
          if (this.wordButton) this.append(this.wordButton);
          const target = this.querySelector(this.returnId);
          target?.focus({preventScroll:true});
        };
        sheet.addEventListener('close',this.returnFromSource);
      }
      const control = this.querySelector('[data-selection-tools]');
      const highlight = control?.querySelector('[data-highlight]');
      const word = control?.querySelector('[data-from-selection]');
      if (!control) return;
      const notes = word ? academicGlosses(set) : [];
      this.stopSelection=watchSelection(this,control,(origin,range,selection)=>{
        const withinPaper = origin?.closest('.academic-reading,.academic-paper fieldset,.exam-instructions') && this.contains(origin);
        const index = withinPaper ? glossForSelection(selection.toString(),notes) : -1;
        this.selectionMark = highlight && selectionMark(this.querySelector('.academic-reading'),range);
        if ((index < 0 && !this.selectionMark) || this.querySelector('.paper-dialog[open],.exam-word-dialog[open]')) return false;
        if (highlight) highlight.hidden=!this.selectionMark;
        if (word) {
          word.hidden=index<0;
          if (index>=0) {
            word.textContent = word.dataset.label + ' “' + notes[index].term + '”';
            word.dataset.value = String(index);
          }
        }
        return true;
      });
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
      this.wordButton = this.querySelector('[data-selection-tools]');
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
      this.stopSelection?.();
    }
  });
}

function paperView(set, state, events, t) {
  const guide = paperGuide(set), reading = !guide.standalone;
  const deadline=paperDeadline(state,set), hard=deadline!==null;
  const workspace=paperState(set,state.workspace,hard);
  const tools=toolsFor(set,hard);
  const highlight=reading && tools.highlight;
  const clock=hard?`<span class="paper-time">${t('Time left','Còn lại')} <practice-clock role="timer"></practice-clock></span>`:'';
  const mobile=t('Mobile practice','Luyện trên điện thoại');
  const fields = set.items.map((item,index) => {
    const name = 'q' + index, answer = state.answers?.[index] ?? '';
    const input = item.options ? paperOptions(set,index,state).map(option => `<label><input type="radio" name="${name}" data-academic-index="${index}" value="${escape(option)}" required ${answer === option ? 'checked' : ''}><span>${escape(option)}</span></label>`).join('') :
      `<label class="written-answer">Your answer<input name="${name}" data-academic-index="${index}" autocomplete="off" spellcheck="false" maxlength="160" pattern=".*\\S.*" required value="${escape(answer)}"></label>`;
    const sourceBlock=reading&&(set.sources||set.groups)?documentGroup(set,index)[0]:undefined;
    return `<fieldset id="exam-question-${index}"${sourceBlock!=null ? ' data-extract="'+sourceBlock+'"' : ''} tabindex="-1"><legend><span class="exam-question-number">${index + 1}.</span> ${escape(item.prompt)}</legend>
      ${reading ? button(t('Read source','Xem bài đọc'),'academic-source-at',index,'exam-source-link text-button') : ''}${input}${tools.flag?flagButton(index,t):''}</fieldset>`;
  }).join('');
  const sourceNav = reading ? `<nav class="exam-jumps" aria-label="${t('On this paper','Trong bài này')}">${button(t('Read source text','Xem bài đọc'),'academic-jump','exam-source','text-button')}${button(t('Questions','Câu hỏi'),'academic-jump','exam-questions','text-button')}</nav>` : '';
  const wordHelp = set.checkpoint || !academicGlosses(set).length ? '' : button(t('Word help','Tra từ'),'academic-word-menu','','exam-help-launch');
  const selectionTools=highlight||wordHelp?`<div data-selection-tools hidden>
    ${highlight?`<button type="button" data-highlight aria-keyshortcuts="Alt+H">${t('Highlight','Tô sáng')}</button>`:''}
    ${wordHelp?`<button class="exam-selected-word" hidden type="button" data-action="academic-gloss" data-from-selection data-label="${t('Look up','Xem nghĩa')}"></button>`:''}</div>`:'';
  return `<section class="academic-room exam-sheet${hard?' exam-rehearsal':''}">${button('← ' + t('Practice sets','Bài luyện'),'academic-track',set.track,'back-link')}
    <header class="exam-sheet-heading" lang="en" translate="no"><p>${escape(academicTracks[set.track][0])} · ${hard?(set.section==='reading'?'Timed rehearsal · full reading section':'Timed rehearsal · partial set'):set.checkpoint ? 'Progress checkpoint' : 'Targeted practice'}</p>
    <h1>${escape(set.title[0])}</h1><p class="exam-sheet-aim">${escape(guide.objective)}</p></header>
    <exam-workspace lang="${t('en','vi')}" data-paper="${escape(JSON.stringify(workspace))}"${hard?` data-rehearsal data-deadline="${deadline}"`:''} data-edition="${escape(set.id)}" data-close-source="${t('Back to paper','Về bài làm')}">
    ${hard?`<span class="paper-adaptation">${mobile}</span>`:''}
    ${set.checkpoint && !hard ? `<p class="exam-condition" lang="en" translate="no">${state.familiar ? 'Previously opened checkpoint.' : 'First recorded opening of this checkpoint.'} Word help is closed. Explanations open after submission.${state.resumed ? ' Your answers were restored.' : ''}</p>` : ''}
    ${state.startedAt && !hard ? `<p class="practice-clock" lang="en" translate="no">Elapsed since opening <practice-clock data-start="${state.startedAt}"></practice-clock> · Suggested ${set.targetMinutes} min</p>` : ''}
    ${state.startedAt!=null?`<p class="exam-clock-guide">${hard?
      guideText(t('Use the arrows to change questions. **Atlas submits when time runs out.**','Dùng mũi tên để chuyển câu. **Hết giờ, Atlas tự nộp bài.**')):
      guideText(t('Use the arrows to change questions. Choose **Review** when you are ready to submit.','Dùng mũi tên để chuyển câu. Khi muốn nộp bài, chọn **Xem lại**.'))}</p>`:''}
    <div class="paper-bar">
      ${paperNavigation(set,t,clock)}
      <div class="exam-tools">${sourceNav}${wordHelp}<span><b data-answered>0</b> / ${set.items.length} ${t('answered','câu đã trả lời')}</span></div>
    </div>
    ${hard?`<p class="exam-condition" lang="en" translate="no">${state.familiar?'Previously opened':'First opening'} · No word help${state.resumed?' · Saved answers restored':''}</p>`:''}
    <div class="academic-paper ${reading ? 'exam-reading-task' : 'exam-language-task'}">
      ${reading ? `<section class="exam-source-pane" id="exam-source" tabindex="0" aria-labelledby="paper-source-label"><div class="exam-source-heading"><h2 id="paper-source-label" lang="en">Source text${hard?'<span class="paper-time-reader"> · <span data-time-copy></span></span>':''}</h2>
      ${button(t('Back to questions','Về phần câu hỏi'),'academic-return-question','','exam-source-link text-button')}</div>${highlight?`<p class="paper-hint" data-highlight-hint>${t('Select text to highlight it. Tap a highlight to add a note or remove it.','Chọn đoạn văn rồi bấm Tô sáng. Chọn lại đoạn đã tô để thêm ghi chú hoặc bỏ màu.')}</p>`:''}${paperSource(set,workspace.marks,t)}${wordHelp ? '<div class="exam-source-help">'+wordHelp+'</div>' : ''}</section>` : `<div class="exam-instructions" lang="en" translate="no">${set.docs.map(p => '<p>' + escape(p) + '</p>').join('')}</div>`}
      <form id="exam-questions" ${hard?'novalidate ':''}aria-label="Questions" tabindex="0" data-form="academic-paper" lang="en" translate="no"><h2>Questions</h2>${fields}
      <div class="exam-submit"><button type="submit" class="primary">${hard?'Review and submit':'Check my answers'}</button><span class="exam-save-state" role="status" lang="${t('en','vi')}" data-academic-save>${t('Saved on this device','Đã lưu trên thiết bị')}</span></div></form>
    </div>${reading ? '<dialog class="exam-source-sheet" aria-labelledby="paper-source-label"></dialog>' : ''}${selectionTools}${highlight?markEditor(t):''}${helpDialog(set,state,events,t)}</exam-workspace>${credits(set)}</section>`;
}
function planEditor(track, saved, editing, t) {
  const plan = saved?.track === track ? saved : null;
  return `<aside class="exam-plan-editor"${plan ? ' data-personal-plan' : ''}><h3>${t('My exam plan','Kế hoạch ôn thi của tôi')}</h3>
    ${plan ? `<p class="exam-schedule">${plan.minutes} min${plan.examDate ? ' · ' + escape(plan.examDate) : ''}${plan.target ? ' · ' + escape(plan.target) : ''}</p>` :
      `<p>${t('Choose a session length and a target for this track.','Chọn số phút bạn muốn ôn mỗi buổi. Bạn có thể thêm mục tiêu của kỳ thi này.')}</p>`}
    ${editing ? `<form data-form="academic-plan"><label>${t('Minutes per study session','Số phút mỗi buổi học')}<select name="minutes">${sessionMinutes.map(n =>
      '<option value="' + n + '"' + (n === (plan?.minutes ?? 15) ? ' selected' : '') + '>' + n + ' min</option>').join('')}</select></label>
      <label>${t('Exam date (optional)','Ngày thi (tùy chọn)')}<input type="date" name="examDate" value="${escape(plan?.examDate)}"></label>
      <label>${t('Personal target (optional)','Mục tiêu cá nhân (tùy chọn)')}<input name="target" maxlength="100" value="${escape(plan?.target)}"></label>
      ${saved && !plan ? `<p>${t('Saving changes your active plan from','Lưu để chuyển kế hoạch hiện tại từ')} ${english(examPaths[saved.track].label)}.</p>` : ''}
      <div class="exam-controls"><button type="submit" class="primary">${t('Save my plan','Lưu kế hoạch')}</button>
      ${button(t('Cancel','Hủy'),'academic-plan-edit','','text-button')}${plan ? button(t('Clear plan','Bỏ kế hoạch'),'academic-clear-plan','','text-button') : ''}</div></form>` :
      button(plan ? t('Edit my plan','Sửa kế hoạch') : t('Set a study plan','Lập kế hoạch ôn thi'),'academic-plan-edit','','exam-plan-trigger')}</aside>`;
}

// Link directly into the existing lesson edition. Only load the path module
// when a learner chooses a lesson, never just to display the exam catalogue.
const firstLesson = {
  ielts:['Read a claim and check it against the passage. Learn when to choose Not Given.',
    'Xem ví dụ để phân biệt True, False và Not Given, rồi thử một câu có gợi ý.'],
  toeic:['Get to know Parts 5–7, then try filling a gap in a workplace sentence.',
    'Làm quen với Phần 5–7 rồi tập chọn từ điền vào một câu trong Phần 5.'],
  toefl:['Explore the reading tasks, then find out who needs to act on a campus notice.',
    'Làm quen với các dạng bài đọc rồi tập tìm xem thông báo trong trường yêu cầu ai làm gì.'],
  school:['Check which paper your school uses, then practise choosing the right word form.',
    'Tìm hiểu cấu trúc đề của trường bạn rồi tập chọn dạng từ phù hợp để điền vào câu.']
};
function lessonLink(track, type, label, style) {
  return `<button type="button" data-action="path-unit" data-exam-lesson data-value="${track}-${type}" class="${style}">${label}</button>`;
}

function studySuggestion(track, progress, t) {
  const next = nextExamStudy(track,progress), plan = progress.plan?.track === track ? progress.plan : null;
  const guide = paperGuide(next.set);
  const fresh = next.reason==='new' && !progress.history.some(row=>row.result.set.track===track);
  if (fresh) {
    return `<section class="exam-start" aria-label="${t('Choose how to start','Chọn cách bắt đầu')}">
      <div class="exam-walkthrough">
        ${guideArt('practice',{compact:true})}
        <div><h2>${t('Learn with a worked example','Học có hướng dẫn')}</h2>
        <p>${t(...firstLesson[track])}</p>
        ${lessonLink(track,'intro',t('Start from the basics','Học từ đầu')+' →','primary')}</div>
      </div>
      <div class="exam-recommendation">
        <h2>${t('Practise on your own','Tự luyện')}</h2>
        <p>${english(next.set.title[0])} <span class="exam-count">${next.set.count ?? next.set.items.length} ${t('questions','câu')}</span></p>
        ${button(t('Start practice','Làm bài ngay')+' →','academic-start',next.set.id,'exam-direct')}
      </div>
    </section>`;
  }
  const reason = {
    check:t('You have practised in this track. This unopened checkpoint fits your study time.','Thử một bài kiểm tra mới vừa với thời gian bạn đã chọn.'),
    new:plan ? t('An unopened set selected for your study time.','Bài mới, vừa thời gian bạn đã chọn.') :
      t('You haven’t opened this set yet.','Bạn chưa làm bài này.'),
    transfer:t('Practise a skill from a recent mistake in a different set','Luyện lại kỹ năng còn yếu'),
    revisit:t('You have opened every practice set in this track. Revisit this one.','Bạn đã mở hết các bài. Hãy thử làm lại bài này.')
  }[next.reason];
  const total = next.set.count ?? next.set.items.length;
  const saved = progress.active.get(next.set.id)?.draft?.answers;
  const answered = saved?.filter(value=>value.trim()).length ?? 0;
  const resume = next.reason === 'resume';
  const message = resume ? `<p class="exam-saved"><progress aria-hidden="true" max="${total}" value="${answered}"></progress>${t(`${answered} of ${total} answered`,`Đã trả lời ${answered}/${total} câu`)}</p>` :
    `<p>${reason}${next.reason === 'transfer' ? ' · ' + english(academicSkills[next.skill][0]) : ''}</p>`;
  return `<section class="exam-next exam-suggestion"><div class="exam-recommendation">
    ${paperStamp(next.set)}
    <h2>${resume ? t('Continue your practice','Tiếp tục bài đang làm') : t('Suggested practice','Bài luyện gợi ý')}</h2>
    <h3>${english(guide.objective)}</h3>
    <p class="exam-rec-meta">${english(next.set.title[0])}${resume?'':` <span class="exam-count">${total} ${t('questions','câu')}</span>`}</p>
    ${message}
    ${button(resume ? t('Resume this set','Làm tiếp') : t('Start practice','Bắt đầu luyện'),'academic-start',next.set.id,'primary')}
    ${lessonLink(track,'intro',t('Review the basics','Xem lại hướng dẫn từ đầu')+' →','text-button exam-basics')}
    </div></section>`;
}

const paperStamp = set => lessonStamp(set.title[0],set.track);
function paperStats(set,t,minutes,approximate=false) {
  const questions = set.count ?? set.items.length;
  const time = approximate ? t('about','khoảng')+' ' : '';
  return `<span class="exam-count">${sectionIcon('list')}${questions} ${t('questions','câu')}</span><span class="exam-minutes">${sectionIcon('time')}${time}${minutes} ${t('min','phút')}</span>`;
}

function setRow(set, progress, records, t) {
  const [previous, earlier] = records.filter(e => e.result.set.id === set.id);
  const open = progress.active.has(set.id), guide = paperGuide(set);
  const status = [open && t('In progress','Đang làm'),previous && t('Last result','Lần gần nhất') + ' ' + scoreText(previous),
    earlier && t('Previously','Lần trước') + ' ' + scoreText(earlier)].filter(Boolean).join(' · ');
  const statusLabel = open ? t('Resume','Làm tiếp') : previous ? t('Practise again','Luyện lại') : t('Practise','Luyện tập');
  return `<li>${paperStamp(set)}<div><p class="exam-row-type" lang="en" translate="no">${escape(guide.types.map(id => questionTypes(set.track)[id]).join('\u00a0· '))}</p>
    <h3>${english(set.sources || set.indexed ? set.title[0] : guide.objective)}</h3>
    <p class="exam-row-info">${english(set.sources || set.indexed ? guide.objective : set.title[0])}</p>
    <p class="exam-row-info exam-stats">${paperStats(set,t,guide.minutes,true)}${status ? '<b>' + escape(status) + '</b>' : ''}</p></div>
    ${button(statusLabel + ' →','academic-start',set.id,'exam-row-start')}</li>`;
}

export function examSearchScope(track,status,type,events){
  const papers=matchingPapers(track,{status,type},examProgress(events));
  return {pack:'exams',tag:track,kinds:['type','paper'],ids:papers.map(p=>p.id),
    types:[...new Set(papers.flatMap(p=>paperGuide(p).types))]};
}
export const isPracticePaper=(track,id)=>availablePapers().some(p=>p.id===id&&p.track===track&&!p.checkpoint);

function practiceLibrary(track, progress, state, records, t, basics) {
  const filters = state.catalog ?? {}, kinds = questionTypes(track), results = explorePapers(track,filters,progress);
  const select = (value,label,current,english = false) => `<option value="${escape(value)}"${value === current ? ' selected' : ''}${english ? ' lang="en" translate="no"' : ''}>${escape(label)}</option>`;
  const types = [['',t('All types','Tất cả')],...Object.entries(kinds)];
  const focused = filters.paper && results.items.find(set=>set.id===filters.paper);
  const methods = (results.type ? [results.type] : focused ? paperGuide(focused).types : [])
    .filter(type=>Object.hasOwn(examPaths[track].types,type));
  const lessons = methods.length ? `<div class="exam-methods"${filters.fromMethod?' data-from-method':''}><strong>${t('How to answer','Xem cách làm')}</strong>
    ${methods.map(type=>lessonLink(track,type,english(kinds[type])+' →','exam-method')).join('')}</div>` : '';
  return `<section class="exam-library" aria-labelledby="exam-library-heading"><div class="exam-library-title"><h2 id="exam-library-heading">${t('Find practice sets','Chọn bài luyện')}</h2>
    ${basics||`<span>${t('Word help on selected sets','Một số bài có tra từ')}</span>`}</div>
    <form class="exam-filters" data-form="academic-filter"><label>${t('Title, topic or question type','Tên bài, chủ đề hoặc dạng câu hỏi')}<input name="query" type="search" placeholder="${t('Start typing…','Nhập từ khóa…')}" maxlength="90" value="${escape(filters.query)}"></label>
    <label class="exam-type-picker">${t('Question type','Dạng câu hỏi')}<select data-exam-type-picker>${types.map(([id,label])=>select(id,label,results.type,Boolean(id))).join('')}</select></label>
    <label>${t('Progress','Tiến độ')}<select name="status">${select('',t('Any progress','Tất cả'),filters.status ?? '')}${select('fresh',t('Unopened','Chưa mở'),filters.status)}${select('resume',t('In progress','Đang làm'),filters.status)}${select('completed',t('Completed','Đã làm'),filters.status)}${select('retry',t('With mistakes','Có câu sai'),filters.status)}${select('quick',t('Up to 5 min','Tối đa 5 phút'),filters.status)}</select></label>
    <button type="submit">${t('Find sets','Tìm bài')}</button></form>
    <div class="exam-results" tabindex="-1" id="exam-results">${lessons}<p role="status">${results.total ? `${results.page * examPageSize + 1}–${Math.min((results.page+1)*examPageSize,results.total)} / ${results.total} ${t('sets','bài')}` : t('No sets match this search.','Không tìm thấy bài phù hợp.')}${results.type ? ' · ' + english(kinds[results.type]) : ''}</p>
      ${results.total ? `<ul class="exam-shelf">${results.items.map(set => setRow(set,progress,records,t)).join('')}</ul>` : ''}
      ${shelfPager('academic-page',results.page,results.pages,t)}
      <div class="exam-controls">
      ${filters.query || results.type || filters.status ? button(t('Clear filters','Xóa bộ lọc'),'academic-filter-clear','','text-button') : ''}</div></div>
  </section>`;
}

function checkpointView(set, progress, records, t) {
  const open = progress.active.has(set.id), previous = records.find(r => r.result.set.id === set.id);
  return `<article class="exam-check">${paperStamp(set)}<div>
    <h3>${english(set.title[0])}</h3><p>${set.section==='reading'?'<strong>'+t('Full reading section','Trọn phần Đọc')+'</strong> · ':''}${english(paperGuide(set).objective)}.</p>
    <p class="exam-stats">${paperStats(set,t,set.targetMinutes)}
      <span>${progress.seen.has(set.id) ? t('Previously opened','Đã từng mở') : t('Unopened','Chưa mở')}</span>${previous ? '<span>' + t('Last result','Lần gần nhất') + ' ' + scoreText(previous) + '</span>' : ''}</p></div>
    <div class="exam-controls">${button(open ? t('Resume checkpoint','Làm tiếp') : t('Open checkpoint','Làm bài'),'academic-start',set.id)}
    ${open ? '' : button(t('Time this attempt','Bấm giờ'),'academic-timed',set.id,'text-button')}
    ${!open && supportsRehearsal(set)?button(t('Timed rehearsal','Thi thử tính giờ'),'academic-rehearse',set.id,'text-button'):''}</div></article>`;
}
function skillSummary(records, t) {
  const skills = trackSkills(records);
  if (!skills.length) return '';
  return `<details class="exam-skill-summary"><summary>${t('Skills in your latest answers','Kỹ năng trong các bài làm gần nhất')}</summary>
    <p>${t('Each question is counted once, using the latest submitted answer to its set.', 'Nếu làm một bộ đề nhiều lần, Atlas chỉ tính câu trả lời ở lần nộp gần nhất. Mỗi câu được tính một lần.')}</p>
    <ul>${skills.map(row => `<li><strong>${english(academicSkills[row.skill][0])}</strong><span>${row.total - row.missed}/${row.total} ${t('correct','câu đúng')}${row.supported ? ' · ' + row.supported + ' ' + t('with help','câu có trợ giúp') : ''}${row.firstCheck ? ' · ' + row.firstCheck + ' ' + t('in first-opening checks','câu trong bài kiểm tra làm lần đầu') : ''}</span></li>`).join('')}</ul>
  </details>`;
}

function trackView(track, progress, state, t, language) {
  const records = progress.history.filter(e => e.result.set.track === track);
  const checks = availablePapers().filter(s => s.track === track && s.checkpoint);
  const historyLimit = Math.min(records.length,Math.max(5,Number(state.historyLimit) || 5));
  const filtered = state.catalog?.type || state.catalog?.query || state.catalog?.status || state.catalog?.page;
  const [title,localTitle,description,localDescription]=academicTracks[track];
  const heading=escape(t(title,localTitle)).replace(/ · (.+)$/u,' <span class="exam-parts">($1)</span>');
  const basics = filtered && lessonLink(track,'intro',t('Start from the basics','Học từ đầu')+' →','text-button exam-basics-link');
  return `<section class="academic-room exam-workbench exam-${track}">
    <header class="exam-track-heading">${button('← ' + t('Exam practice','Luyện thi'),'academic-home','','back-link')}
      <div><h1>${heading}</h1><p>${escape(t(description,localDescription))}</p></div>
      <img src="./assets/atlas-scenes/atlas-town.webp" width="870" height="290" alt="" decoding="async"></header>
    ${sectionTabs('exam-'+track,t('Exam preparation','Luyện thi'),[
     ['practice',t('Practice','Luyện tập'),'book',`
    ${filtered?'':studySuggestion(track,progress,t)}
    ${practiceLibrary(track,progress,state,records,t,basics)}`],
     ['checks',t('Checkpoints','Kiểm tra'),'check',`
    <section class="exam-checks"><h2>${t('Progress checkpoints','Kiểm tra tiến bộ')}</h2>
      <p>${guideText(t('Choose **Open checkpoint** to work at your own pace or **Time this attempt** to track elapsed time. Word help is off for both.','Chọn **Làm bài** để bắt đầu hoặc **Bấm giờ** để xem mình làm bài mất bao lâu. Bạn không thể tra từ trong bài kiểm tra.'))}</p>
      ${track==='school'?'':`<details class="exam-timing"><summary>${t('How timed rehearsals work','Cách tính giờ và chấm điểm khi thi thử')}</summary><p>${guideText(t('In a timed rehearsal, the countdown continues if you leave. **Atlas submits when time runs out.** Unanswered questions score zero. Only “Full reading section” sets use the full length and time.','Khi chọn “Thi thử tính giờ”, đồng hồ đếm ngược kể cả khi bạn rời bài. **Hết giờ, Atlas tự nộp bài.** Câu bỏ trống không được điểm. Chỉ đề ghi “Trọn phần Đọc” mới có đủ số câu và thời gian của cả phần thi.'))}</p></details>`}
      ${checks.map(set => checkpointView(set,progress,records,t)).join('')}
    </section>`,checks.length],
     ['history',t('History','Bài đã làm'),'history',`${skillSummary(records,t)}
    <section class="exam-records"><h2>${t('Your practice history','Bài đã làm')}</h2>${records.length ? `<ol class="academic-history">${records.slice(0,historyLimit).map(e =>
      `<li>${paperStamp(e.result.set)}<div>${new Date(e.at).toLocaleDateString(language === 'vi' ? 'vi-VN' : 'en-GB')} · ${english(e.result.set.title[0])} · ${scoreText(e)}<small>${conditions(e,t)}</small></div>${button(t('Review answers','Xem bài làm'),'academic-record',e.id,'text-button')}</li>`).join('')}</ol>
      ${historyLimit < records.length ? button(t('Show earlier attempts','Xem các lần trước'),'academic-history-more',historyLimit+5) : ''}` :
      `<p>${t('Finish a set to see your answers and explanations here.','Sau khi nộp bài, bạn có thể mở lại từng câu ở đây để xem đáp án và lời giải.')}</p>`}</section>`,records.length],
     ['plan',t('Study plan','Kế hoạch'),'sliders',`<div class="exam-next exam-planning">
     ${planEditor(track,progress.plan,state.planEditing,t)}
     <div class="exam-resources"><h2>${t('Study resources','Tài liệu ôn thi')}</h2>
    <button type="button" class="text-button exam-study-link" data-action="path-open" data-value="${track}">${t('Learn the format and strategies','Dạng đề và cách làm')} →</button>
    ${button(t('Browse related lessons and papers','Tìm bài học và đề luyện')+' →','path-books',track,'text-button exam-study-link')}
     </div></div>`]
    ])}</section>`;
}

export function academicView({language, state, events}) {
  const t = (en,vi) => language === 'vi' ? vi : en;
  const progress = examProgress(events), record = progress.history.find(e => e.id === state.record);
  if (record) return reviewView(record,t,{conditions,elapsedLabel,source:paper=>paperSource(paper,record.workspace?.marks??[],t,true)+credits(paper,true),
    sourceTools:highlightSummary(record.result.set,record.workspace?.marks??[],t),progress,state});
  const set = lookupSet(state.set);
  if (set) return paperView(scoredPaper(set,state),state,events,t);
  if (isAcademicTrack(state.track)) return trackView(state.track,progress,state,t,language);
  return `<section class="academic-room exam-entrance">${button('← ' + t('Study','Học tiếng Anh'),'library','','back-link')}
    <header class="exam-entrance-heading"><div><h1>${t('Exam practice','Luyện thi')}</h1><p>${t('Choose a skill or resume a paper.','Chọn kỹ năng hoặc làm tiếp bài đang dở.')}</p></div>
      <img src="./assets/atlas-scenes/exam.webp" width="320" height="192" alt="" decoding="async"></header>
    ${progress.plan ? `<div class="exam-plan-link"><strong>${t('My exam plan','Kế hoạch ôn thi của tôi')}</strong> ${english(academicTracks[progress.plan.track][0])} · ${progress.plan.minutes} min ${button(t('Continue my plan','Tiếp tục ôn theo kế hoạch'),'academic-track',progress.plan.track)}</div>` : ''}
    <div class="exam-paths">${Object.entries(examPaths).map(([id,path]) => `<button class="exam-path exam-${id}" data-action="academic-track" data-value="${id}">${lessonStamp('',id)}<span class="exam-path-copy" lang="en" translate="no"><strong>${escape(path.label)}</strong><span>${escape(path.section)}</span></span><span class="exam-path-arrow" aria-hidden="true">→</span></button>`).join('')}</div>
    <p class="fineprint">${t('Practice and checkpoints cover selected skills. School exam formats vary by school and year.','Mỗi bài giúp bạn luyện một số kỹ năng. Cấu trúc đề thi chuyên có thể khác nhau tùy trường và năm thi.')}</p></section>`;
}
