import {academicSkills, academicTracks} from './academic-content.js';
import {academicCorrection, documentLabel} from './academic-review-evidence.js';
import {nextExamStudy} from './academic-session.js';
import {sourceReview,sourceLink} from './source-review.js';
import {guideArt} from './guide-art.js';
import {escapeText as escape} from './learning-doors.js';

const english = content => '<span lang="en" translate="no">' + escape(content) + '</span>';
const button = (label, action, value = '', cls = '') => '<button type="button" class="' + cls +
  '" data-action="' + action + '" data-value="' + escape(value) + '">' + escape(label) + '</button>';

const evidenceTitles = {
  support: ['What supports the claim', 'Chi tiết xác nhận nhận định'],
  contradiction: ['What contradicts the claim', 'Chi tiết bác bỏ nhận định'],
  unstated: ['What the passage does say', 'Điều văn bản có nêu'],
  heading: ['The paragraph’s main idea', 'Ý chính của đoạn'],
  documents: ['Read these documents together', 'Đối chiếu các văn bản'],
  inference: ['Clues to the inference', 'Căn cứ để suy luận'],
  inContext: ['The expression in context', 'Cách diễn đạt trong ngữ cảnh'],
  filledSource: ['With the gap filled', 'Đoạn văn đã điền'],
  gap: ['Where the word comes from', 'Từ được dùng trong bài đọc'],
  evidence: ['From the original text', 'Trích từ văn bản gốc'],
};
const modelTitles = {
  transformation: ['The transformed sentence', 'Câu sau khi viết lại'],
  edit: ['The revised sentence', 'Câu sau khi sửa'],
  inContext: ['The expression in context', 'Cách diễn đạt trong ngữ cảnh'],
  gap: ['The completed sentence', 'Câu hoàn chỉnh'],
};

function evidenceView(set, correction, t) {
  const {excerpts, kind, model} = correction;
  const example = model ? '<div class="correction-model"><h3>' + t(...modelTitles[kind]) +
    '</h3><p lang="en" translate="no">' + escape(model.before) + '<mark>' + escape(model.insert) +
    '</mark>' + escape(model.after) + '</p></div>' : '';
  if (!excerpts.length) return example;
  const quotes = excerpts.map(q => {
    const text = q.parts ? q.parts.map(part => part.focus ? '<mark>' + escape(part.text) + '</mark>' : escape(part.text)).join('') : escape(q.text);
    const sourceName = documentLabel(set, q.doc, (en) => en);
    return '<figure><figcaption lang="en" translate="no">' + escape(sourceName) + '</figcaption>' +
      '<blockquote lang="en" translate="no">' + text + '</blockquote></figure>';
  }).join('');
  return '<div class="correction-source"><h3>' + t(...(evidenceTitles[kind] ?? evidenceTitles.evidence)) + '</h3>' +
    quotes + '</div>' + example + sourceLink(
      kind === 'documents' ? t('All documents','Xem các văn bản') : t('Full passage','Xem toàn bài'),
      excerpts.map(q=>q.doc));
}

function correctionRow({record, index, open, earlier, t}) {
  const {set, correct, answers} = record.result;
  const item = set.items[index], answer = answers[index] ?? '', correction = academicCorrection(set, index, answer);
  const status = !answer.trim() ? 'unanswered' : correct[index] ? 'correct' : 'missed';
  const stateLabel = {correct:t('Correct','Đúng'), missed:t('Incorrect','Sai'), unanswered:t('Unanswered','Chưa trả lời')}[status];
  const glyph = {correct:'✓', missed:'×', unanswered:'–'}[status];
  const skill = academicSkills[item.skill][0];
  const answerRow = '<div><dt>' + t('Your answer','Bạn trả lời') + '</dt><dd>' +
    (answer.trim() ? english(answer) : t('No answer entered','Chưa nhập câu trả lời')) + '</dd></div>';
  const solution = status === 'correct' ? '' : '<div><dt>' +
    (item.keys.length > 1 ? t('Accepted answers','Các đáp án được chấp nhận') : t('Correct answer','Đáp án đúng')) +
    '</dt><dd>' + item.keys.map(english).join(' / ') + '</dd></div>';
  const reasoning = correction.kind === 'unstated' ? t('What remains unknown','Điều chưa được nêu') :
    correction.kind === 'heading' ? t('Why this heading fits','Vì sao tiêu đề này phù hợp') :
    correction.kind === 'transformation' || correction.kind === 'edit' ? t('How the structure works','Cách dùng cấu trúc') :
    t('Why this works','Vì sao đáp án phù hợp');
  const role = correction.wordRole ? '<p class="correction-word-role" lang="en" translate="no">' +
    escape(correction.key) + ' · ' + escape(correction.wordRole) + '</p>' : '';
  return `<li value="${index + 1}" data-correction="${status}" data-question="${index + 1}">
    <details class="correction-detail"${open ? ' open' : ''}>
      <summary><span class="correction-number">${index + 1}</span><span class="correction-title">
        <span class="correction-meta"><b class="correction-status"><span aria-hidden="true">${glyph}</span> ${stateLabel}</b> · ${english(skill)}${record.workspace?.flags.includes(index)?' · '+t('Marked for review','Đã đánh dấu'):''}</span>
        <span class="correction-prompt" lang="en" translate="no">${escape(item.prompt)}</span></span>
        <span class="correction-toggle" aria-hidden="true">⌄</span></summary>
      <div class="correction-body"><dl class="correction-answer">${answerRow}${solution}</dl>
        <div class="correction-material">${evidenceView(set, correction, t)}</div>
        <div class="correction-why"><h3>${reasoning}</h3>${role}<p lang="en" translate="no">${escape(item.why[0])}</p>
        ${earlier ? '<p class="correction-earlier">' + t('Previous misses','Số lần sai trước đó') + ' · ' + earlier + '</p>' : ''}
        <details class="exam-explanation"><summary lang="vi">Lời giải tiếng Việt</summary><p lang="vi" translate="no">${escape(item.why[1])}</p></details>
        ${status==='missed'&&!set.supersededBy?`<button type="button" class="text-button exam-study-link" data-action="path-open" data-value="${set.track}" data-skill="${item.skill}">${t('Study this skill','Học kỹ năng này')} →</button>`:''}</div>
      </div>
    </details></li>`;
}

export function handleReviewAction(state, name, filter) {
  if (!state.record || name !== 'academic-review-filter' || !['all','mistakes'].includes(filter)) return false;
  state.reviewFilter = filter;
  state.reviewFilterFor = state.record;
  delete state.reviewQuestion;
  return true;
}

export function reviewView(record, t, {conditions, elapsedLabel, source, sourceTools, progress, state = {}}) {
  const {set, correct, score, elapsedMs} = record.result;
  const missed = correct.length - score, firstMiss = correct.indexOf(false);
  const filter = state.reviewFilterFor === record.id && missed && state.reviewFilter === 'mistakes' ? 'mistakes' : 'all';
  const choices = [['all', t('All answers','Tất cả câu') + ' · ' + correct.length]];
  if (missed) choices.push(['mistakes', t('Mistakes','Câu cần ôn') + ' · ' + missed]);
  const filters = choices.map(([id,label]) => '<button type="button" data-action="academic-review-filter" data-value="' + id +
    '" aria-controls="answer-corrections" aria-pressed="' + (id === filter) + '"' + (id === filter ? ' data-review-focus' : '') + '>' + label + '</button>').join('');
  const history = progress?.history ?? [];
  const position = history.findIndex(row => row.id === record.id);
  const earlier = position < 0 ? [] : history.slice(position + 1).filter(row => row.result.set.id === set.id);
  const next = progress && nextExamStudy(set.track, progress);
  const transfer = next?.reason === 'transfer' && next.set.id !== set.id;
  const requested = state.reviewQuestion;
  const selected = Number.isInteger(requested) && requested >= 0 && requested < correct.length &&
    (filter === 'all' || !correct[requested]) ? requested : Math.max(0,firstMiss);
  const rows = set.items.map((item,index) => {
    if (filter === 'mistakes' && correct[index]) return '';
    return correctionRow({record, index, open:index === selected,
      earlier:earlier.reduce((n,row) => n + Number(row.result.answers[index].trim() && !row.result.correct[index]), 0), t});
  }).join('');
  const back = button('← ' + t('Practice sets','Danh sách bài luyện'),'academic-track',set.track,'back-link');
  return `<section class="academic-room correction-room">${back}
    <header class="academic-heading correction-heading"><div class="correction-result-title"><p>${t('Answer review','Xem lại đáp án')} · ${english(academicTracks[set.track][0])}</p>
      <h1>${english(set.title[0])}</h1><strong>${score} / ${correct.length} · ${t('correct in this set','câu đúng')}</strong>
      <p class="correction-conditions">${conditions(record,t)}${elapsedMs == null ? '' : ' · ' + elapsedLabel(elapsedMs)}</p></div>
      ${guideArt(missed ? 'practice' : 'celebrate')}</header>
    ${typeof set.supersededBy==='string'?button(t('Open the revised edition','Mở phiên bản đã sửa'),'academic-start',set.supersededBy,'text-button'):''}
    <div class="correction-tools"><h2 id="correction-heading">${t('Your answers','Bài làm của bạn')}</h2>
      <div class="correction-filters" role="group" aria-label="${t('Show answers','Hiển thị câu trả lời')}">${filters}</div></div>
    ${sourceReview(`<ol class="academic-review correction-list" id="answer-corrections" aria-labelledby="correction-heading">${rows}</ol>
      ${sourceLink(t('Original paper','Xem đề gốc'))}`,set.title[0],source(set),t,sourceTools)}
    <footer class="correction-footer">
      <button type="button" class="text-button exam-study-link" data-action="path-open" data-value="${set.track}">${t('Open study path','Mở lộ trình học')} →</button>
      ${transfer ? '<div><p>' + t('More practice in','Luyện thêm kỹ năng') + ' ' + english(academicSkills[next.skill][0]) +
        '</p>' + button(next.set.title[0] + ' →','academic-start',next.set.id,'primary') + '</div>' :
        button(t('Back to practice sets','Về danh sách bài luyện'),'academic-track',set.track,'primary')}
      ${missed ? button(t('My mistake notebook','Sổ câu sai'),'review','','text-button') : ''}
    </footer></section>`;
}
