// Compact, versioned task specifications. The authored vocabulary, distractors,
// prompts and source text are local. A learner's answers never change the paper.
import {ieltsExtracts,ieltsChecks} from './academic-bank-ielts-extracts.js';
import {schoolExtracts,schoolChecks} from './academic-bank-school-extracts.js';
import {toeflExtracts,toeflChecks} from './academic-bank-toefl-extracts.js';
import {toeicExtracts,toeicChecks} from './academic-bank-toeic-extracts.js';
import {books,language,alternatives} from './academic-bank-extract-data.js';
import {acceptedForms, noteEvidence, revisedExtract, revisedOptions, senseInContext} from './academic-revisions.js';
import {sourceSentences} from './academic-review-evidence.js';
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
    const word = note.match(/\*(\w+)\*/)[1];
    const clue=noteEvidence[fragment.id.replace(/-v\d+$/,'')]?.[word];
    const text=fragment.text;
    const line=clue && sourceSentences(text).map(({start,end})=>text.slice(start,end)).find(t=>t.includes(clue));
    const example=localPhrase(line||text,word);
    return {...oneWord(note.replace('*'+word+'*','___'),word,
      'The note paraphrases “' + example + '”. Copy “' + word + '” without changing its form.',
      'Câu ghi chú diễn đạt lại ý “' + example + '”. Giữ nguyên từ “' + word + '” như trong bài.'), anchor:word, clue};
  });
  return [...notes,fact(claim,judgements[key],reason,vi)];
}

function languageItems(track,fragment,offset,revised,checkpoint) {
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
    const [root,role,meaning,gloss] = revised || track==='school' ? senseInContext(fragment,word,language[word]) : language[word];
    const [part,partVi] = roles[role];
    const en = 'In “' + sample + '”, “' + word + '” is ' + (part.startsWith('a') ? 'an ' : 'a ') + part + ' meaning ' + meaning + '.';
    const vi = 'Trong cụm “' + sample + '”, “' + word + '” là ' + partVi + ', nghĩa là “' + gloss + '”.';
    if (track === 'school') {
      const prompt = 'Gap ' + number + ' · Form one word from ' + root.toUpperCase() + ' (' + word.length + ' letters).';
      return {...gap('form',prompt,revised ? acceptedForms(word) : word,en,vi),part};
    }
    if(revised){
      const options = revisedOptions(fragment,word,alternatives[word],checkpoint);
      const meaningClue = word==='longer' ? 'in the expression meaning “not any more”' : meaning;
      const prompt='Gap ' + number + (checkpoint ? ' · Choose the word that best completes the text.' :
        ' · Choose the best fit for this meaning — ' + meaningClue + '.');
      return choice('grammar',prompt,options,word,en,vi);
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
  const revised = Boolean(edition.previous);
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
  const notes = checkpoint ? [] : edition.words.map(w => [w,...senseInContext(edition,w,language[w]).slice(2)]);
  return {
    id:edition.id,previous:edition.previous,track,title:[edition.title],sources,guide,format,docs,notes,count,
    skills:track === 'ielts' ? ['detail','evidence'] : [track === 'toeic' ? 'grammar' : track === 'toefl' ? 'lexis' : 'form'],
    ...(checkpoint ? {checkpoint:true,targetMinutes:guide.minutes} : {}),
    // Browsing, searching and planning only need the index. Build full response
    // sheets on demand for the opened paper, past answers or validation.
    get items(){
      if (cached) return cached;
      const items = [];
      fragments.forEach((fragment,doc) => {
        const batch = track === 'ielts' ? readingItems(fragment) : languageItems(track,fragment,items.length,revised,checkpoint);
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
// One current paper per source. Keep older, lazily scored editions addressable
// for drafts and historical review, outside search and recommendation pools.
export const archivedExtracts=[];
export const extractSets=[];
for(const [track,editions] of Object.entries({
  ielts:[...ieltsExtracts,...ieltsChecks],toeic:[...toeicExtracts,...toeicChecks],
  toefl:[...toeflExtracts,...toeflChecks],school:[...schoolExtracts,...schoolChecks]
})){
  for(const old of editions){
    const replacement=revisedExtract(track,old);
    if(replacement){
      const earlier=assemble(track,old);
      earlier.supersededBy=replacement.id;
      archivedExtracts.push(earlier);
    }
    extractSets.push(assemble(track,replacement??old));
  }
}
