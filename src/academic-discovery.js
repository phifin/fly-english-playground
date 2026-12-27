// The index describes what learners do in each published edition. It does not
// change its prompts, scoring, history, difficulty or availability offline.
import {availablePapers} from './academic-catalogue.js';
import {academicSkills} from './academic-content.js';
import {foldTerms,lessonMatcher} from './lesson-search.js';

export const examPaths = {
  ielts: {
    label: 'IELTS', section: 'Academic Reading', vi: ['IELTS','Đọc hiểu văn bản học thuật'],
    types: {claims:'True / False / Not Given', views:'Yes / No / Not Given', headings:'Matching headings', information:'Matching information', notes:'Note completion', choice:'Multiple choice'}
  },
  toeic: {
    label: 'TOEIC', section: 'Workplace reading', vi: ['TOEIC','Đọc email và tài liệu công việc'],
    types: {sentences:'Part 5 · Incomplete sentences', texts:'Part 6 · Text completion', single:'Part 7 · Single document', linked:'Part 7 · Multiple documents'}
  },
  toefl: {
    label: 'TOEFL iBT', section: 'Campus and academic reading', vi: ['TOEFL iBT','Đọc thông báo và bài học thuật'],
    types: {daily:'Read in Daily Life', passage:'Read an Academic Passage', letters:'Complete the Words'}
  },
  school: {
    label: 'Competitive English', section: 'Specialist-school preparation', vi: ['Thi chuyên Anh','Từ vựng, ngữ pháp và đọc hiểu'],
    types: {formation:'Word formation in a passage', forms:'Word formation', transforms:'Sentence transformation', lexis:'Vocabulary and collocations', cloze:'Open cloze', editing:'Sentence editing', argument:'Argument and inference'}
  }
};

// Show the additional skill filter only when its catalogue is available.
export const warmupLabel='Vocabulary scanning · warm-up';
let typedPapers, ieltsTypes;
export function questionTypes(track) {
  if (track!=='ielts') return examPaths[track]?.types;
  const sets=availablePapers();
  if (typedPapers!==sets) {
    typedPapers=sets;
    const hasVocabulary=sets.some(s=>s.track==='ielts' && s.guide?.types.includes('vocabulary'));
    ieltsTypes=hasVocabulary ? {...examPaths.ielts.types, vocabulary:warmupLabel} : examPaths.ielts.types;
  }
  return ieltsTypes;
}

const entries = {
  'roof-v1': ['Check claims against a garden trial', 'claims notes'],
  'labels-v1': ['Separate observation from assumption', 'claims notes'],
  'tide-clock-v1': ['Trace the evidence behind a historical claim', 'claims notes choice'],
  'repair-index-v1': ['Identify the writer’s view and the main idea of a paragraph', 'headings views'],
  'shade-route-v1': ['Locate details across paragraphs and complete field notes', 'information notes'],
  'archive-silence-v1': ['Judge what a weather record can establish', 'claims choice'],
  'courier-v1': ['Find collection rules in a workplace notice', 'single'],
  'training-v1': ['Reconcile an invitation with a later reply', 'linked'],
  'office-sentences-v1': ['Choose the form that fits a workplace sentence', 'sentences', true],
  'project-sentences-v1': ['Use grammar and collocations in project updates', 'sentences', true],
  'return-boxes-v1': ['Connect ideas in a supplier’s message', 'texts'],
  'gallery-shifts-v1': ['Fit sentences into a staff briefing', 'texts'],
  'depot-visit-v1': ['Plan a visit using a notice and a message', 'linked'],
  'translation-order-v1': ['Track a revised order across three documents', 'linked'],
  'campus-notices-v1': ['Find the action a campus notice requires', 'daily'],
  'student-exchanges-v1': ['Work out what changes in a series of campus messages', 'daily'],
  'field-sketch-v1': ['Follow a researcher’s examples and inferences', 'passage'],
  'street-names-v1': ['Weigh the evidence behind a place name', 'passage'],
  'map-letters-v1': ['Reconstruct missing letters using the surrounding text', 'letters'],
  'forms-v1': ['Build the word form a sentence needs', 'forms', true],
  'rewrites-v1': ['Rephrase a sentence while keeping its meaning', 'transforms', true],
  'school-precision-v1': ['Choose a precise collocation or expression', 'lexis', true],
  'school-derivation-v1': ['Change a root word to fit grammar and meaning', 'forms', true],
  'school-recast-v1': ['Keep a key word when transforming a sentence', 'transforms', true],
  'school-connectors-v1': ['Supply one word to connect the parts of an argument', 'cloze'],
  'school-editor-v1': ['Repair a grammatical error without changing the message', 'editing', true],
  'school-argument-v1': ['Interpret a writer’s stance and use of examples', 'argument'],
  'canal-tiles-check-v1': ['Check your reading across one extended passage', ''],
  'print-room-check-v1': ['Check sentence completion, text completion and linked reading', ''],
  'replica-check-v1': ['Check campus reading, an academic passage and missing letters', ''],
  'school-journal-check-v1': ['Check close reading, word choice and sentence transformation', '']
};

export function paperGuide(set) {
  if (set.guide) return set.guide;
  const [objective = set.format?.[0] ?? set.title[0], tags = '', standalone = false] = entries[set.id] ?? [];
  const words = set.docs.join(' ').trim().split(/\s+/u).length;
  const minutes = set.targetMinutes ?? Math.max(5, Math.ceil((set.items.length + words / 100) / 5) * 5);
  return {objective, types: tags ? tags.split(' ') : [], standalone, minutes};
}

// These terms are only for finding a set. They never translate the question,
// serialize responses or resolve the lazily constructed bank of scored items.
export const typeKeywords = {
  vocabulary:'Vocabulary scanning lexical meaning từ vựng dò tìm từ',
  claims:'TFNG T F NG True False Not Given Đúng sai không có thông tin không đề cập đối chiếu nhận định',
  views:'YNNG Y N NG Yes No Not Given Ý kiến quan điểm tác giả đồng ý không đề cập',
  headings:'Main idea paragraph heading Ghép nối tiêu đề với đoạn văn chọn ý chính',
  information:'Locate details Ghép nối thông tin với đoạn văn tìm chi tiết',
  notes:'Notes complete the notes điền từ vào chỗ trống hoàn thành ghi chú',
  choice:'MCQ Trắc nghiệm nhiều lựa chọn chọn đáp án',
  sentences:'Part 5 phần 5 điền từ hoàn thành câu ngữ pháp',
  texts:'Part 6 phần 6 điền từ hoàn thành đoạn văn',
  single:'Part 7 phần 7 đọc hiểu một đoạn văn bản đơn',
  linked:'Part 7 phần 7 đọc hiểu văn bản kép ghép nhiều tài liệu đối chiếu',
  daily:'Campus messages đọc thông báo email tin nhắn đời sống hằng ngày',
  passage:'Academic reading đọc hiểu đoạn văn học thuật',
  letters:'Complete words điền chữ cái còn thiếu hoàn thành từ',
  formation:'Word forms dạng từ cấu tạo từ biến đổi từ loại điền từ vào đoạn văn',
  forms:'Word forms dạng từ cấu tạo từ biến đổi từ loại theo câu',
  transforms:'Key word transformations rewrite viết lại câu chuyển đổi cấu trúc câu giữ nguyên nghĩa',
  lexis:'Word choice từ vựng cụm từ kết hợp từ cách dùng từ',
  cloze:'Gap fill điền từ vào chỗ trống',
  editing:'Find errors tìm và sửa lỗi sai trong câu',
  argument:'Reading đọc hiểu lập luận và suy luận'
};
const indexes = new WeakMap();
function paperIndex(set) {
  if (!indexes.has(set)) {
    const path = examPaths[set.track], {objective,types} = paperGuide(set);
    const skills = set.skills ?? [...new Set(set.items.map(item => item.skill))];
    const labels = [path.label, path.section, ...set.title, objective,
      ...types.flatMap(id => [questionTypes(set.track)[id], typeKeywords[id]]),
      ...skills.flatMap(id => academicSkills[id] ?? []),
      ...(set.sources ?? []).map(s => s.title),
      ...(set.notes ?? []).flatMap(([word,,vi]) => [word,vi])];
    indexes.set(set, foldTerms(labels.join(' ')));
  }
  return indexes.get(set);
}

export const examPageSize = 4;
export function matchingPapers(track, filters = {}, progress = {}) {
  const path = examPaths[track];
  if (!path) return [];
  const search = lessonMatcher(String(filters.query??'').replace(/(part|phần|phan)([567])/gi,'$1 $2'));
  const type = Object.hasOwn(questionTypes(track), filters.type) ? filters.type : '';
  const latest = new Map();
  for (const entry of progress.history ?? []) {
    const id = entry.result.set.id;
    if (!latest.has(id)) latest.set(id,entry.result);
  }
  return availablePapers().filter(set => {
    if (set.track !== track || set.checkpoint) return false;
    const {types} = paperGuide(set);
    if (type && !types.includes(type)) return false;
    if (filters.status === 'completed' && !latest.has(set.id)) return false;
    if (filters.status === 'retry' && !latest.get(set.id)?.correct.includes(false)) return false;
    if (filters.status === 'quick' && paperGuide(set).minutes > 5) return false;
    if (filters.status === 'fresh' && progress.seen?.has(set.id)) return false;
    if (filters.status === 'resume' && !progress.active?.has(set.id)) return false;
    if (filters.paper) return set.id === filters.paper;
    return !filters.query || search(paperIndex(set));
  });
}

export function explorePapers(track, filters = {}, progress = {}) {
  if (!examPaths[track]) return {items:[],total:0,page:0,pages:0};
  const type = Object.hasOwn(questionTypes(track), filters.type) ? filters.type : '';
  const matches = matchingPapers(track,filters,progress);
  const pages = Math.ceil(matches.length / examPageSize);
  const page = Math.max(0, Math.min(Math.trunc(Number(filters.page)) || 0, pages - 1));
  return {items:matches.slice(page * examPageSize,(page + 1) * examPageSize),total:matches.length,page,pages,type};
}

export function glossForSelection(value, notes) {
  const normalize = s => String(s).toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'').replace(/\s+/gu,' ').trim();
  const selected = normalize(value);
  return selected && selected.length < 100 ? notes.findIndex(note => normalize(note.term) === selected) : -1;
}
