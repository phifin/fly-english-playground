// The index describes what learners do in each published edition. It does not
// change its prompts, scoring, history, difficulty or availability offline.
import {academicSets} from './academic-content.js';

export const examPaths = {
  ielts: {
    label: 'IELTS', section: 'Academic Reading', icon: 'book',
    types: {claims:'True / False / Not Given', views:'Yes / No / Not Given', headings:'Matching headings', information:'Matching information', notes:'Note completion', choice:'Multiple choice'}
  },
  toeic: {
    label: 'TOEIC', section: 'Workplace reading', icon: 'mail',
    types: {sentences:'Part 5 · Incomplete sentences', texts:'Part 6 · Text completion', single:'Part 7 · Single document', linked:'Part 7 · Multiple documents'}
  },
  toefl: {
    label: 'TOEFL iBT', section: 'Campus and academic reading', icon: 'campus',
    types: {daily:'Read in Daily Life', passage:'Read an Academic Passage', letters:'Complete the Words'}
  },
  school: {
    label: 'Competitive English', section: 'Specialist-school preparation', icon: 'pencil',
    types: {formation:'Word formation in a passage', forms:'Word formation', transforms:'Sentence transformation', lexis:'Vocabulary and collocations', cloze:'Open cloze', editing:'Sentence editing', argument:'Argument and inference'}
  }
};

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

export const examPageSize = 4;
export function explorePapers(track, filters = {}, progress = {}) {
  const path = examPaths[track];
  if (!path) return {items:[],total:0,page:0,pages:0};
  const query = String(filters.query ?? '').trim().toLocaleLowerCase('en');
  const type = Object.hasOwn(path.types, filters.type) ? filters.type : '';
  const latest = new Map();
  for (const entry of progress.history ?? []) {
    const id = entry.result.set.id;
    if (!latest.has(id)) latest.set(id,entry.result);
  }
  const matches = academicSets.filter(set => {
    if (set.track !== track || set.checkpoint) return false;
    const {objective, types} = paperGuide(set);
    if (type && !types.includes(type)) return false;
    if (filters.status === 'completed' && !latest.has(set.id)) return false;
    if (filters.status === 'retry' && !latest.get(set.id)?.correct.includes(false)) return false;
    if (filters.status === 'quick' && paperGuide(set).minutes > 5) return false;
    if (filters.status === 'fresh' && progress.seen?.has(set.id)) return false;
    if (filters.status === 'resume' && !progress.active?.has(set.id)) return false;
    return !query || [set.title[0],objective,...(set.sources ?? []).map(s => s.title),...(set.notes ?? []).flatMap(([term,,vi]) => [term,vi]),...types.map(id => path.types[id])].join(' ').toLocaleLowerCase('en').includes(query);
  });
  const pages = Math.ceil(matches.length / examPageSize);
  const page = Math.max(0, Math.min(Math.trunc(Number(filters.page)) || 0, pages - 1));
  return {items:matches.slice(page * examPageSize,(page + 1) * examPageSize),total:matches.length,page,pages,type};
}

export function glossForSelection(value, notes) {
  const normalize = s => String(s).toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'').replace(/\s+/gu,' ').trim();
  const selected = normalize(value);
  return selected && selected.length < 100 ? notes.findIndex(note => normalize(note.term) === selected) : -1;
}
