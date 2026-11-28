import {academicSets, academicTracks, academicSkills} from './academic-content.js';
import {guideArt} from './guide-art.js';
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

const source = set => '<div class="academic-reading" lang="en" translate="no">' +
  set.docs.map(p => '<p>' + escape(p) + '</p>').join('') + '</div>';
const format = set => set.format?.[0] ?? (set.track === 'school' ? 'Advanced language use' : 'Close reading');
const scoreText = record => record.result.score + '/' + record.result.correct.length;

function conditions(record, t) {
  if (record.evidence === 'legacy') return t('Earlier attempt · conditions unrecorded', 'Bài cũ · chưa ghi điều kiện làm bài');
  const label = {
    supported: t('Practice with word help', 'Luyện có tra từ'),
    practice: t('Practice without word help', 'Luyện không tra từ'),
    checkpoint: t('Checkpoint without in-app help', 'Bài kiểm tra không có trợ giúp trong ứng dụng')
  }[record.evidence];
  return [label, record.familiar ? t('Previously opened', 'Đã từng mở') : t('First recorded opening', 'Lần mở đầu tiên được ghi nhận'),
    ...(record.resumed ? [t('Resumed', 'Làm tiếp sau khi rời bài')] : [])].join(' · ');
}

function glossTools(set, state, events, t) {
  if (set.checkpoint) return '';
  const notes = academicGlosses(set), note = notes[state.gloss];
  if (!notes.length) return '';
  const saved = note && vocabularyProgress(events).cards.get(wordKey(note.term))?.saved;
  return `<aside class="exam-gloss" aria-labelledby="exam-word-heading">
    <h2 id="exam-word-heading">${t('Word help','Trợ giúp từ vựng')}</h2>
    <p>${t('Choose a phrase to see its meaning. This marks the set as assisted practice.', 'Chọn một cụm từ để xem nghĩa. Bài này sẽ được ghi là luyện có trợ giúp.')}</p>
    <div class="exam-terms">${notes.map((g,i) => `<button type="button" data-action="academic-gloss" data-value="${i}" aria-expanded="${i === state.gloss}" aria-controls="exam-word-note" lang="en" translate="no">${escape(g.term)}</button>`).join('')}</div>
    <div id="exam-word-note" aria-live="polite">${note ? `<div class="exam-definition"><strong lang="en" translate="no">${escape(note.term)}</strong>
      <p lang="en" translate="no">${escape(note.meaning)}</p><p lang="vi" translate="no">${escape(note.vi)}</p>
      <div class="exam-controls">${saved ? `<span>${t('Saved to My vocabulary','Đã lưu vào Từ vựng của tôi')}</span>` : button(t('Save to My vocabulary','Lưu vào Từ vựng của tôi'),'academic-save-word',state.gloss)}
      ${button(t('Close meaning','Đóng nghĩa từ'),'academic-gloss',state.gloss,'text-button')}</div></div>` : ''}</div>
  </aside>`;
}

function paperView(set, state, events, t) {
  const fields = set.items.map((item, index) => {
    const name = 'q' + index, answer = state.answers?.[index] ?? '';
    const input = item.options ? item.options.map(option => `<label><input type="radio" name="${name}"
      data-academic-index="${index}" value="${escape(option)}" required ${answer === option ? 'checked' : ''}><span>${escape(option)}</span></label>`).join('') :
      `<label class="written-answer">Your answer<input name="${name}" data-academic-index="${index}" autocomplete="off"
        spellcheck="false" maxlength="160" pattern=".*\\S.*" required value="${escape(answer)}"></label>`;
    return `<fieldset><legend>${index + 1}. ${escape(item.prompt)}</legend>${input}</fieldset>`;
  }).join('');
  const notice = set.checkpoint ?
    `<p class="exam-condition" lang="en" translate="no">${state.familiar ? 'Previously opened checkpoint.' : 'First recorded opening of this checkpoint.'} Word help is closed. Explanations open after submission.${state.resumed ? ' Your answers were restored.' : ''}</p>` : '';
  return `<section class="academic-room">${button('← ' + t('Practice sets','Danh sách bài luyện'),'academic-track',set.track,'back-link')}
    <header class="task-heading" lang="en" translate="no"><div><p>${escape(academicTracks[set.track][0])} · ${escape(format(set))}</p><h1>${escape(set.title[0])}</h1></div></header>
    ${notice}${state.startedAt ? `<p class="practice-clock" lang="en" translate="no">Elapsed since opening <practice-clock data-start="${state.startedAt}"></practice-clock> · Suggested ${set.targetMinutes} min</p>` : ''}
    <nav class="exam-jumps" aria-label="${t('On this paper','Trong bài này')}">${button(t('Source text','Văn bản'),'academic-jump','exam-source','text-button')}${button(t('Questions','Câu hỏi'),'academic-jump','exam-questions','text-button')}</nav>
    <div class="academic-paper"><div id="exam-source" tabindex="-1">${source(set)}${glossTools(set,state,events,t)}</div>
      <form id="exam-questions" tabindex="-1" data-form="academic-paper" lang="en" translate="no">
        <p>Answer every question, then check your work.</p>${fields}
        <button type="submit" class="primary">Check my answers</button>
        <span class="exam-save-state" role="status" lang="${t('en','vi')}" data-academic-save>${t('Saved on this device','Đã lưu trên thiết bị')}</span>
      </form></div></section>`;
}

function reviewView(record, t) {
  const {set, answers, correct, score, elapsedMs} = record.result;
  return `<section class="academic-room">${button('← ' + t('Practice sets','Danh sách bài luyện'),'academic-track',set.track,'back-link')}
    <header class="academic-heading">${guideArt('celebrate')}<div><p>${t('Answer review','Xem lại đáp án')}</p><h1>${english(set.title[0])}</h1>
      <strong>${score} / ${correct.length}${elapsedMs === null ? '' : ' · ' + elapsedLabel(elapsedMs)} · ${t('correct in this set','câu đúng trong bộ này')}</strong>
      <p>${conditions(record,t)}</p></div></header>
    <details class="academic-reference"><summary>${t('Read the source again','Đọc lại văn bản')}</summary>${source(set)}</details>
    <ol class="academic-review">${set.items.map((item,i) => `<li>
      <strong>${correct[i] ? t('✓ Correct','✓ Đúng') : t('Review','Cần ôn')} · ${english(academicSkills[item.skill][0])}</strong>
      <p lang="en" translate="no">${escape(item.prompt)}</p><p>${t('Your answer','Bạn trả lời')} <b lang="en" translate="no">${escape(answers[i])}</b></p>
      ${correct[i] ? '' : `<p>${t('Answer','Đáp án')} <b lang="en" translate="no">${escape(item.keys[0])}</b></p>`}
      <p lang="en" translate="no">${escape(item.why[0])}</p>
      <details class="exam-explanation"><summary lang="vi">Lời giải tiếng Việt</summary><p lang="vi" translate="no">${escape(item.why[1])}</p></details>
    </li>`).join('')}</ol>${button(t('Back to practice sets','Về danh sách bài luyện'),'academic-track',set.track,'primary')}</section>`;
}

function planEditor(track, saved, t) {
  const plan = saved?.track === track ? saved : null;
  return `<details class="exam-plan-editor"><summary>${plan ? t('Edit my exam plan','Sửa kế hoạch ôn thi') : t('Plan my preparation','Lập kế hoạch ôn thi')}</summary>
    <form data-form="academic-plan"><label>${t('Minutes per study session','Số phút mỗi buổi học')}<select name="minutes">${sessionMinutes.map(n =>
      '<option value="' + n + '"' + (n === (plan?.minutes ?? 15) ? ' selected' : '') + '>' + n + ' min</option>').join('')}</select></label>
    <label>${t('Exam date (optional)','Ngày thi (tùy chọn)')}<input type="date" name="examDate" value="${escape(plan?.examDate)}"></label>
    <label>${t('Personal target (optional)','Mục tiêu cá nhân (tùy chọn)')}<input name="target" maxlength="100" value="${escape(plan?.target)}" placeholder="${t('e.g. Read long passages more confidently','Ví dụ: Tự tin hơn khi đọc đoạn dài')}"></label>
    <div class="exam-controls"><button type="submit" class="primary">${t('Save my plan','Lưu kế hoạch')}</button>${plan ? button(t('Clear plan','Bỏ kế hoạch'),'academic-clear-plan','','text-button') : ''}</div>
    </form></details>`;
}

function studySuggestion(track, progress, t) {
  const next = nextExamStudy(track, progress), plan = progress.plan?.track === track ? progress.plan : null;
  const reason = {
    resume: t('Continue with the answers you already entered.', 'Làm tiếp từ những câu trả lời đã lưu.'),
    check: t('A reserved checkpoint fits your preparation and session time.', 'Bạn có thể thử bài kiểm tra riêng trong thời lượng buổi học này.'),
    new: t('A fresh practice set for this track.', 'Một bộ câu hỏi mới cho mục tiêu này.'),
    transfer: t('Try a different set to practise','Luyện một bộ khác để củng cố'),
    revisit: t('You have opened every ordinary set. Revisit an earlier one.', 'Bạn đã mở tất cả bộ luyện thường. Hãy thử lại một bộ cũ.')
  }[next.reason];
  return `<section class="exam-next"><div><h2>${plan ? t('My exam plan','Kế hoạch ôn thi của tôi') : t('Suggested practice','Bài luyện gợi ý')}</h2>
    ${plan ? `<p class="exam-schedule">${plan.minutes} min${plan.examDate ? ' · ' + escape(plan.examDate) : ''}${plan.target ? ' · ' + escape(plan.target) : ''}</p>` : ''}
    <h3>${english(next.set.title[0])}</h3>
    <p${next.skill ? ' class="academic-note"' : ''}>${reason}${next.reason === 'transfer' ? ' ' + english(academicSkills[next.skill][0]) + '.' : ''}</p>
    ${button(next.reason === 'resume' ? t('Resume this set','Làm tiếp bộ này') : t('Open suggested set','Mở bộ gợi ý'),'academic-start',next.set.id,'primary')}
    </div>${planEditor(track,progress.plan,t)}</section>`;
}

function setCard(set, progress, records, t) {
  const previous = records.filter(e => e.result.set.id === set.id);
  const open = progress.active.has(set.id);
  return `<article><h3>${english(set.title[0])}</h3><p>${set.items.length} ${t('questions','câu')} · ${english(format(set))}</p>
    ${previous.length ? `<p>${t('Latest','Lần gần nhất')} <b>${scoreText(previous[0])}</b>${previous[1] ? ' · ' + t('Previously','Lần trước') + ' ' + scoreText(previous[1]) : ''}<br><small>${conditions(previous[0],t)}</small></p>` : ''}
    <div class="exam-controls">${button(open ? t('Resume this set','Làm tiếp bộ này') : previous.length ? t('Practise again','Luyện lại') : t('Start this set','Bắt đầu luyện'),'academic-start',set.id)}
    ${set.checkpoint && !open ? button(t('Time this attempt','Bấm giờ làm bài') + ' · ' + set.targetMinutes + ' min','academic-timed',set.id) : ''}</div></article>`;
}

function skillSummary(records, t) {
  const skills = trackSkills(records);
  if (!skills.length) return '';
  return `<details class="exam-skill-summary"><summary>${t('Skills in your latest answers','Kỹ năng trong các bài làm gần nhất')}</summary>
    <p>${t('Each question is counted once, using the latest submitted answer to its set.', 'Mỗi câu chỉ được đếm một lần, theo bài nộp gần nhất của bộ đó.')}</p>
    <ul>${skills.map(row => `<li><strong>${english(academicSkills[row.skill][0])}</strong><span>${row.total - row.missed}/${row.total} ${t('correct','câu đúng')}${row.supported ? ' · ' + row.supported + ' ' + t('with help','câu có trợ giúp') : ''}${row.firstCheck ? ' · ' + row.firstCheck + ' ' + t('in first-opening checks','câu trong bài kiểm tra làm lần đầu') : ''}</span></li>`).join('')}</ul>
  </details>`;
}

function trackView(track, progress, t, language) {
  const sets = academicSets.filter(s => s.track === track), records = progress.history.filter(e => e.result.set.track === track);
  return `<section class="academic-room">${button('← ' + t('Exam practice','Luyện thi'),'academic-home','','back-link')}
    <header class="task-heading" lang="en" translate="no"><div><h1>${escape(academicTracks[track][0])}</h1><p>${escape(academicTracks[track][2])}</p></div></header>
    ${studySuggestion(track,progress,t)}${skillSummary(records,t)}
    <h2>${t('Practice sets','Các bộ luyện tập')}</h2><div class="academic-sets">${sets.filter(s => !s.checkpoint).map(s => setCard(s,progress,records,t)).join('')}</div>
    <h2>${t('Progress checkpoint','Kiểm tra tiến bộ')}</h2>
    <p>${t('Open this when you want to try reserved questions without in-app help. Later visits are labelled as familiar.', 'Mở khi bạn muốn thử câu hỏi dành riêng cho kiểm tra, không có trợ giúp trong ứng dụng. Các lần sau sẽ được đánh dấu là đã mở.')}</p>
    <div class="academic-sets exam-checks">${sets.filter(s => s.checkpoint).map(s => setCard(s,progress,records,t)).join('')}</div>
    <h2>${t('Your practice history','Lịch sử luyện tập')}</h2>${records.length ? `<ol class="academic-history">${records.map(e =>
      `<li><span>${new Date(e.at).toLocaleDateString(language === 'vi' ? 'vi-VN' : 'en-GB')} · ${english(e.result.set.title[0])} · ${scoreText(e)}</span>
        <small>${conditions(e,t)}</small>${button(t('Review answers','Xem bài làm'),'academic-record',e.id,'text-button')}</li>`).join('')}</ol>` :
      `<p>${t('Your first completed set will appear here.', 'Bài luyện đầu tiên sẽ xuất hiện ở đây sau khi bạn hoàn thành.')}</p>`}</section>`;
}

export function academicView({language, state, events}) {
  const t = (en,vi) => language === 'vi' ? vi : en;
  const progress = examProgress(events), record = progress.history.find(e => e.id === state.record);
  if (record) return reviewView(record,t);
  const set = lookupSet(state.set);
  if (set) return paperView(set,state,events,t);
  if (isAcademicTrack(state.track)) return trackView(state.track,progress,t,language);
  return `<section class="academic-room">${button('← ' + t('Study','Học tiếng Anh'),'library','','back-link')}
    <header class="academic-heading">${guideArt('manual')}<div><h1>${t('Exam practice','Luyện thi')}</h1>
    <p>${t('Choose a reading or language-use track. Each has practice sets and a reserved checkpoint.', 'Chọn mục tiêu luyện đọc hoặc sử dụng ngôn ngữ. Mỗi mục tiêu có bài luyện và bài kiểm tra riêng.')}</p></div></header>
    ${progress.plan ? `<div class="exam-plan-link"><strong>${t('My exam plan','Kế hoạch ôn thi của tôi')}</strong> ${english(academicTracks[progress.plan.track][0])} · ${progress.plan.minutes} min ${button(t('Continue my plan','Tiếp tục ôn theo kế hoạch'),'academic-track',progress.plan.track)}</div>` : ''}
    <div class="academic-tracks">${Object.entries(academicTracks).map(([id,track]) => `<button data-action="academic-track" data-value="${id}">
      <strong lang="en" translate="no">${escape(track[0])}</strong><span lang="en" translate="no">${escape(track[2])}</span><b aria-hidden="true">→</b></button>`).join('')}</div>
    <p class="fineprint">${t('Original Atlas practice. Results show correct answers on the selected set. Each checkpoint samples part of a section. School exam formats vary by school and year.',
      'Bài tập do Atlas biên soạn. Kết quả là số câu đúng trong bộ đã chọn. Mỗi bài kiểm tra chỉ bao quát một phần kỹ năng. Đề thi chuyên thay đổi theo trường và năm.')}</p></section>`;
}
