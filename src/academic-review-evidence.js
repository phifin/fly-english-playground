// Editorial references for the published v1 papers, separate from their scored editions.
// A location is paragraph/document.sentence, optionally an inclusive range. A comma
// joins distinct excerpts in the order the reader needs them. Standalone language
// tasks use their actual completed sentence instead of the paper's general directions.
const locations = {
  'roof-v1': ['2.2,3.1', '2.1', '3.2-3', '2.4-5', '3.3-4'],
  'labels-v1': ['1.3-5', '2.1,2.3', '3.1-2', '1.4-5', '3.2'],
  'courier-v1': ['1.2-3', '1.5', '1.2-4', '1.6'],
  'training-v1': ['2.4,2.6', '1.3-4,2.4', '1.5,2.5', '1.6', '1.7,2.1,2.4'],
  'tide-clock-v1': ['1.3-4', '2.3-4', '2.5', '3.3-5', '4.3', '2.2', '3.2-4', '3.6', '4.3-5'],
  'repair-index-v1': ['1.2-3', '2.7-9', '2.3-7', '3.5', '4.2-3', '4.2-4', '2.3,2.6-9', '3.2-3,3.5-6', '4.2,4.5-6'],
  'shade-route-v1': ['1.2-4', '2.4-7', '3.2-4', '4.2-3', '4.4-5', '2.2', '2.4', '3.6', '4.6'],
  'archive-silence-v1': ['1.4-5', '2.3-4', '2.5-7', '3.4', '4.1-2', '1.5-6,2.1-3', '2.5-7', '3.2-4', '4.1-2,4.4-5'],
  'return-boxes-v1': ['1.3-5', '1.6', '1.7', '1.9-10'],
  'gallery-shifts-v1': ['1.2', '1.5', '1.7-8', '1.8-9'],
  'depot-visit-v1': ['2.2,2.7', '1.4,2.2', '1.5,2.3', '1.7-8,2.4', '1.2-3'],
  'translation-order-v1': ['1.5,2.2,3.4', '1.8,3.2-3', '3.5', '1.5-7,2.2,3.2-4', '1.2-4,2.5'],
  'campus-notices-v1': ['1.2-3', '1.4', '2.2-3', '2.3-4', '3.3-4', '3.3-4'],
  'student-exchanges-v1': ['1.2-4', '1.4', '2.2', '2.3-4', '3.2-3', '3.5'],
  'field-sketch-v1': ['1.3-4,3.3', '1.3-4', '2.1-2', '2.2-4', '3.1-2', '3.1-3'],
  'street-names-v1': ['1.1-4,3.4', '2.2', '2.2-5', '3.2-4', '3.2-4', '2.1,2.5'],
  'map-letters-v1': ['1.2', '1.3', '1.3', '1.4', '1.5', '1.6', '1.6', '1.7'],
  'school-connectors-v1': ['1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '1.8', '1.9'],
  'school-argument-v1': ['2.1-4', '1.4-5', '2.3-4', '3.1-3', '3.3', '3.4-5', '3.5-6', '2.2-4,3.6'],
  'canal-tiles-check-v1': ['1.3,1.5-6', '2.3-4', '2.7-8', '4.4-5',
    '2.6-7', '6.1,6.3-4', '5.1-3', '4.3-5', '2.5-7', '3.5-6', '5.4-6',
    '4.1-3', '4.4-7', '6.1,6.3-5'],
  'school-journal-check-v1': ['1.3-6', '2.1-3', '3.1-4', '2.5-6,3.1-4', '3.5-6',
    null, null, null, null, null, '5.2', '5.3-4', '5.5', '5.6', null, null, null, null],
  'print-room-check-v1': [null, null, null, '2.4', '2.5-6', '2.7', '2.8',
    '4.3-6', '3.3,3.5,4.3', '4.3-4', '3.6,4.1-3', '3.6-7,4.6'],
  'replica-check-v1': ['1.5-7', '1.3-4', '1.8', '2.4-8', '3.2-3',
    '4.2-3', '2.5,4.1-4', '4.2-4', '3.4-5,4.3-5', '5.4', '5.5', '5.6'],
};

// Keep the text and its original whitespace intact. The papers include paragraph
// letters, email headings, clock times and source passages with intentional line breaks.
export function sourceSentences(text) {
  const sentences = [];
  let offset = 0;
  for (const line of text.split('\n')) {
    let start = 0;
    const save = end => {
      const piece = line.slice(start, end);
      if (piece.trim()) {
        const begin = start + piece.length - piece.trimStart().length;
        sentences.push({start: offset + begin, end: offset + end - piece.length + piece.trimEnd().length});
      }
      start = end;
    };
    for (const match of line.matchAll(/[.!?](?=\s+|$)/g)) {
      const end = match.index + 1, prefix = line.slice(start, end).trim();
      if (/^[A-F]\.$/.test(prefix) || /\b(?:Dr|Mr|Mrs|Ms)\.$/.test(prefix)) continue;
      if (/\b[ap]\.m\.$/i.test(prefix) && /^\s+[a-z]/.test(line.slice(end))) continue;
      save(end);
    }
    save(line.length);
    offset += line.length + 1;
  }
  return sentences;
}

export function sourceExcerpts(set, index) {
  // A numbered gap is unique across the entire paper. A note is anchored to
  // the source word, while a claim (including unstated information) keeps the
  // complete short extract so that a learner can check its limits.
  if (set.guide?.standalone) return [];
  if (set.sources) {
    const item = set.items[index], doc = item.doc, text = set.docs[doc];
    if (item.skill === 'evidence') return [{doc,text}];
    const at = item.clue ? text.indexOf(item.clue) : item.anchor ? text.search(new RegExp('\\b'+item.anchor+'\\b','i')) : text.indexOf('['+(index+1)+']');
    const span = sourceSentences(text).find(range => range.start <= at && at < range.end);
    if (!span) throw new Error('Missing academic evidence for ' + set.id + ' question ' + (index+1));
    return [{doc,text:text.slice(span.start,span.end)}];
  }
  const anchor=set.items[index].anchor;
  if(anchor||set.groups){
    const result=[];
    for(const phrase of anchor?[anchor].flat():['['+(index+1)+']']){
      const doc=set.docs.findIndex(text=>text.includes(phrase));
      if(doc<0){
        if(!anchor)return [];
        throw new Error('Missing source phrase for '+set.id+' #'+(index+1)+' '+phrase);
      }
      const text=set.docs[doc],position=text.indexOf(phrase);
      const range=sourceSentences(text).find(({start,end})=>start<=position&&position<end);
      const excerpt=range?text.slice(range.start,range.end):text;
      if(!result.some(r=>r.doc===doc&&r.text===excerpt))result.push({doc,text:excerpt});
    }
    return result;
  }
  const location = locations[set.id]?.[index];
  if (!location) return [];
  return location.split(',').map(range => {
    const [docNumber, interval] = range.split('.');
    const [first, last = first] = interval.split('-').map(Number);
    const doc = Number(docNumber) - 1, text = set.docs[doc];
    const sentences = sourceSentences(text);
    return {doc, text: text.slice(sentences[first-1].start, sentences[last-1].end)};
  });
}

const wordRoles = {
  noun: ['reliability','inconsistency','misinterpretation','explanation','attendance','impartiality',
    'reversibility','anonymity','consultation','justification','relevance','ease'],
  adjective: ['indistinguishable','visible','inconclusive','unprecedented','imperceptible','unintended'],
  adverb: ['cautiously','systematically','deliberately','exclusively','sequentially'],
};

function modelSentence(prompt, key) {
  const sentence = prompt.includes(' → ') ? prompt.split(' → ')[1] : prompt
    .replace(/^[A-Z]+ · \d+ letters — /, '')
    .replace(/^[A-Z]+ — (?:Use a singular noun\. )?/, '')
    .replace(/^Extract \d+ · /, '')
    .replace(/^(?:Complete the note with ONE WORD from the passage|Use ONE WORD from the passage)\. /, '')
    .replace(/\. (?:Give the (?:noun|adjective)|Which verb means|Choose the (?:verb|phrase) meaning).+$/, '.');
  const [before, after] = sentence.split('___');
  const insert = before ? key : key[0].toUpperCase() + key.slice(1);
  return {before, insert, after};
}

// Directions and clue letters stay in the original paper. In the correction the
// whole reconstructed word appears in its sentence, including neighbouring gaps.
function restoreSourceGaps(quote, set, index, key) {
  const pattern = /\[(\d+)\](?: ([A-Za-z]*)_+)?/g;
  const parts = [];
  let start = 0;
  for (const match of quote.text.matchAll(pattern)) {
    const position = Number(match[1]) - 1;
    const word = (match[2] ?? '') + (position === index ? key : set.items[position].keys[0]);
    parts.push({text: quote.text.slice(start, match.index)}, {text: word, focus: position === index});
    start = match.index + match[0].length;
  }
  parts.push({text: quote.text.slice(start)});
  return {...quote, parts};
}

// Individual evidence always follows the published edition ID and item position.
// Source titles for letters and named documents make cross-document corrections
// intelligible without requiring the reader to remember which message was first.
export function documentLabel(set, doc, t) {
  const text = set.docs[doc];
  if (set.sources) return 'Extract ' + (doc + 1) + ' · OpenStax, ' + set.sources[doc].title;
  if (set.section==='reading' && set.track==='ielts') return 'Passage ' + (doc+1);
  if (set.track === 'toeic' || set.id === 'campus-notices-v1' || set.id === 'student-exchanges-v1') {
    const lines = text.split('\n');
    const heading = /^Questions \d/.test(lines[0]) ? lines[1] : lines[0];
    if (heading && lines.length > 1 && heading.length < 100 && !heading.endsWith(',')) return heading;
    return t('Document ', 'Văn bản ') + (doc + 1);
  }
  if (set.id === 'replica-check-v1') {
    return ['Campus message','Passage · ¶ 1','Passage · ¶ 2','Passage · ¶ 3','Museum register'][doc];
  }
  if (set.id === 'school-journal-check-v1' && doc === 4) return 'Editors’ text';
  return t('Paragraph ', 'Đoạn ') + (text.match(/^([A-F])\. /)?.[1] ?? (doc + 1));
}

export function academicCorrection(set, index, submitted = '') {
  const item = set.items[index], key = item.keys.find(k => k.toLowerCase() === submitted.trim().toLowerCase()) ?? item.keys[0];
  const excerpts = sourceExcerpts(set, index);
  const wordRole = item.part ?? (item.skill === 'form' ? Object.keys(wordRoles).find(role => wordRoles[role].includes(key)) : null);
  const correction = {excerpts, key, wordRole, kind: 'evidence'};
  if (excerpts.some(quote => quote.text.includes('[' + (index + 1) + ']'))) {
    return {...correction, kind: 'filledSource', excerpts: excerpts.map(q => restoreSourceGaps(q, set, index, key))};
  }
  if (item.prompt.includes('___')) {
    return {...correction, kind: item.skill === 'syntax' ? 'transformation' : 'gap', model: modelSentence(item.prompt, key)};
  }
  if (set.id === 'school-editor-v1') {
    const sentence = item.prompt.match(/“([^”]+)”/)[1];
    const edit = index === 6 ? 'which' : index === 7 ? 'has dried' : null;
    const [before, after] = edit ? sentence.split(edit) : ['', ''];
    return {...correction, kind: 'edit', model: {before, insert: key, after}};
  }
  if (set.id === 'school-precision-v1' && index === 5) {
    return {...correction, kind: 'inContext', model: {before: '', insert: 'For the time being', after: ', leave the labels as they are.'}};
  }
  if (['TRUE','YES','FALSE','NO','NOT GIVEN'].includes(key)) {
    const kind = key === 'NOT GIVEN' ? 'unstated' : ['FALSE','NO'].includes(key) ? 'contradiction' : 'support';
    return {...correction, kind};
  }
  if (/Which heading/i.test(item.prompt)) return {...correction, kind: 'heading'};
  if (item.skill === 'link' && new Set(excerpts.map(q => q.doc)).size > 1) return {...correction, kind: 'documents'};
  if (item.skill === 'lexis') return {...correction, kind: 'inContext'};
  if (/(can be inferred|most consistent|would most directly|is warranted|Which conclusion)/i.test(item.prompt)) {
    return {...correction, kind: 'inference'};
  }
  return correction;
}
