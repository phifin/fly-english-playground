// Compact, versioned task specifications. The authored vocabulary, distractors,
// prompts and source text are local. A learner's answers never change the paper.
import {ieltsExtracts,ieltsChecks} from './academic-bank-ielts-extracts.js';
import {schoolExtracts,schoolChecks} from './academic-bank-school-extracts.js';
import {toeflExtracts,toeflChecks} from './academic-bank-toefl-extracts.js';
import {toeicExtracts,toeicChecks} from './academic-bank-toeic-extracts.js';
import {books,language,alternatives} from './academic-bank-extract-data.js';
import {fact,oneWord,gap,choice} from './academic-bank-tools.js';

const tasks = {
  ielts: ['claims notes','Locate three details and test a claim','Tìm ba chi tiết và đối chiếu nhận định'],
  toeic: ['texts','Choose the wording that fits a business text','Chọn từ thích hợp trong văn bản kinh doanh'],
  toefl: ['letters','Rebuild words from spelling and context','Điền chữ còn thiếu dựa vào ngữ cảnh'],
  school: ['formation','Change each root to fit the passage','Biến đổi từ gốc cho phù hợp với đoạn văn']
};
const roles = {n:['noun','danh từ'],p:['plural noun','danh từ số nhiều'],a:['adjective','tính từ'],
  r:['adverb','trạng từ'],v:['verb','động từ']};
const judgements = {T:'TRUE',F:'FALSE',N:'NOT GIVEN'};
const targets = fragment => fragment.targets.map(token => token.replace('*',''));

function localPhrase(text,word) {
  const found = new RegExp('\\b' + word + '\\b','i').exec(text);
  const left = text.slice(0,found.index).split(/[!?;\n]|\.(?!\d)/u).pop().trim().split(/\s+/u).slice(-3);
  const right = text.slice(found.index + word.length).split(/[!?;\n]|\.(?!\d)/u)[0].trim().split(/\s+/u).slice(0,3);
  return [...left,found[0],...right].filter(Boolean).join(' ').replace(/\s+([,–—’'])/gu,'$1').replace(/[,–—]$/u,'');
}
function readingItems(fragment) {
  const [a,b,c,key,claim,reason,vi] = fragment.targets;
  const notes = [a,b,c].map(note => {
    const word = note.match(/\*(\w+)\*/)[1], example = localPhrase(fragment.text,word);
    return {...oneWord(note.replace('*'+word+'*','___'),word,
      'The note paraphrases “' + example + '”. Copy “' + word + '” without changing its form.',
      'Câu ghi chú diễn đạt lại ý “' + example + '”. Giữ nguyên từ “' + word + '” như trong bài.'), anchor:word};
  });
  return [...notes,fact(claim,judgements[key],reason,vi)];
}

function languageItems(track,fragment,offset) {
  const words = targets(fragment);
  return words.map((word,i) => {
    const target = fragment.targets[i], number = offset + i + 1;
    const sample = localPhrase(fragment.text,word);
    if (track === 'toefl') {
      const [stem,end] = target.split('*');
      const prompt = 'Gap ' + number + ' · ' + stem + '_'.repeat(end.length) + ' · Write only the missing ' +
        (end.length === 1 ? 'letter' : end.length + ' letters') + '.';
      return gap('lexis',prompt,end,
        'Adding “' + end + '” to “' + stem + '” gives “' + word + '” in “' + sample + '”.',
        'Thêm “' + end + '” vào sau “' + stem + '” để có từ “' + word + '” trong cụm “' + sample + '”.');
    }
    const [root,role,meaning,gloss] = language[word];
    const [part,partVi] = roles[role];
    const en = 'In “' + sample + '”, “' + word + '” is ' + (part.startsWith('a') ? 'an ' : 'a ') + part + ' meaning ' + meaning + '.';
    const vi = 'Trong cụm “' + sample + '”, “' + word + '” là ' + partVi + ', nghĩa là “' + gloss + '”.';
    if (track === 'school') {
      const prompt = 'Gap ' + number + ' · Form one word from ' + root.toUpperCase() + ' (' + word.length + ' letters).';
      return {...gap('form',prompt,word,en,vi),part};
    }
    // Keep the same four alternatives in the same order on every device.
    const options = [...alternatives[word]];
    const seed = [...fragment.id + word].reduce((n,ch) => (n * 31 + ch.charCodeAt(0)) >>> 0,0);
    options.splice(seed % 4,0,word);
    return choice('grammar','Gap ' + number + ' · Choose the best fit for this meaning — ' + meaning + '.',options,word,en,vi);
  });
}

function textWithGaps(track,fragment,offset) {
  if (track === 'ielts') return fragment.text;
  let text = fragment.text;
  targets(fragment).forEach((word,i) => {
    const [start,missing] = fragment.targets[i].split('*');
    const blank = missing ? ' ' + start + '_'.repeat(missing.length) : '';
    text = text.replace(new RegExp('\\b' + word + '\\b'), '[' + (offset+i+1) + ']' + blank);
  });
  return text;
}

function assemble(track,edition) {
  const checkpoint = Boolean(edition.extracts), fragments = edition.extracts ?? [edition];
  const [types,objective,translated] = tasks[track];
  const docs = [], sources = [];
  let count = 0, cached;
  for (const fragment of fragments) {
    docs.push(textWithGaps(track,fragment,count));
    const [name,module,paragraph] = fragment.source;
    const [title,slug,repo] = books[name];
    sources.push({title,slug,module,paragraph,url:repo + '/modules/' + module + '/index.cnxml'});
    count += track === 'ielts' ? 4 : fragment.targets.length;
  }
  const format = [objective,translated];
  const goal = checkpoint ? ({
    ielts:'Complete notes and evaluate claims across three extracts',
    toeic:'Choose words that fit the meaning of three workplace texts',
    toefl:'Use two academic passages to reconstruct missing letters',
    school:'Choose the right word forms in three short passages'
  })[track] : objective;
  const guide = {types:types.split(' '),objective:goal,minutes:checkpoint ? (count>14 ? 20 : 15) : count>6 ? 10 : 5};
  const notes = checkpoint ? [] : edition.words.map(w => [w,...language[w].slice(2)]);
  return {
    id:edition.id,track,title:[edition.title],sources,guide,format,docs,notes,count,
    skills:track === 'ielts' ? ['detail','evidence'] : [track === 'toeic' ? 'grammar' : track === 'toefl' ? 'lexis' : 'form'],
    ...(checkpoint ? {checkpoint:true,targetMinutes:guide.minutes} : {}),
    // Browsing, searching and planning only need the index. Build full response
    // sheets on demand for the opened paper, past answers or validation.
    get items(){
      if (cached) return cached;
      const items = [];
      fragments.forEach((fragment,doc) => {
        const batch = track === 'ielts' ? readingItems(fragment) : languageItems(track,fragment,items.length);
        for (const item of batch) {
          // A multi-text assessment needs to identify the relevant document
          // even when only the question is visible on a phone.
          const prompt = checkpoint ? 'Extract ' + (doc+1) + ' · ' + item.prompt : item.prompt;
          items.push({...item,doc,prompt});
        }
      });
      cached = items;
      return items;
    }
  };
}
export const extractSets = [
  ...[...ieltsExtracts,...ieltsChecks].map(edition => assemble('ielts',edition)),
  ...[...toeicExtracts,...toeicChecks].map(edition => assemble('toeic',edition)),
  ...[...toeflExtracts,...toeflChecks].map(edition => assemble('toefl',edition)),
  ...[...schoolExtracts,...schoolChecks].map(edition => assemble('school',edition))
];
