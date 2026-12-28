import {sectionIcon} from './section-tabs.js';
import {foldTerms,lessonMatcher,collectionSearch} from './lesson-search.js';
import {sourceReview,sourceLink} from './source-review.js';
import {pageHighlights, changeHighlight, markList, selectionTools} from './book-highlights.js';
import {markedText} from './passage-marks.js';
import {readingBooks} from './reading-books.js';
import {grammarNotes} from './grammar-notes.js';
import {readingProgress, vocabularyProgress, wordKey} from './reading-progress.js';
import {storyCover, storyCredits, storyPlayer, storyReplay, storySpread} from './picture-library-view.js';
import {bookCover} from './course-reader-art.js';
import {readerEvidence} from './course-reader-evidence.js';
import {courseLevels as levels,levelLabel} from './lesson-shelf.js';
import {pageSlice,pager} from './course-discovery.js';
import {guideArt} from './guide-art.js';

const books = new Map(readingBooks.map(book => [book.id, book]));
const notes = new Map(grammarNotes.map(note => [note.unit, note]));
const marker = /\[\[([^\]]+)\]\]/g;
const plain = text => text.replace(marker, '$1');
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button = (text, action, value = '', cls = '', attrs = '', icon = '') => `<button type="button" class="${cls}" data-action="${action}" data-value="${escape(value)}" ${attrs}>${icon ? sectionIcon(icon) : ''}${escape(text)}</button>`;
const en = text => `<span lang="en" translate="no">${escape(text)}</span>`;
const title = (art, heading, intro) => `<header class="academic-heading">${guideArt(art)}<div><h1>${heading}</h1><p>${intro}</p></div></header>`;
const section = html => `<section class="academic-room companion-library">${html}</section>`;
const backTo = (text, action, value = '') => button('← '+text, action, value, 'back-link');
export function courseBack(state,t){
  const originLabels={home:['Home','Trang chính'], library:['Study','Học tiếng Anh'], journal:['My progress','Tiến bộ của tôi'], review:['Review','Ôn tập'], studio:['Listening & conversation','Nghe và hội thoại']};
  const labels=originLabels[state.origin];
  if(labels && state.page===state.entryPage)return backTo(t(...labels),state.origin);
  return state.page==='home'?backTo(t('Study','Học tiếng Anh'),'library'):backTo(t('Everyday English','Tiếng Anh hằng ngày'),'course-home');
}

// All entry points save through this same event. A card keeps the sense and the context first chosen.
export function wordEntry(entry, source, origin, context = '') {
  return {term:entry.term, meaning:entry.en ?? entry.meaning, vi:entry.vi ?? '', example:entry.example ?? '', partOfSpeech:entry.pos ?? '', source, origin, context};
}

function visibleEntries(query, units) {
  const needle = wordKey(query), seen = new Set(), entries = [];
  if (!needle) return entries;
  for (const [source, origin, words] of [
    ...units.map(unit => ['lesson',unit.title[0],unit.lexicon]),
    ...readingBooks.map(book => ['reader',book.title,book.words]),
  ]) {
    for (const word of words) {
      const key = wordKey(word.term);
      if (!key.startsWith(needle) || seen.has(key)) continue;
      entries.push(wordEntry(word, source, origin));
      seen.add(key);
    }
  }
  return entries.sort((a,b) => Number(wordKey(b.term) === needle) - Number(wordKey(a.term) === needle) || a.term.localeCompare(b.term));
}

function wordControl(entry, code, vocabulary, t) {
  const saved = vocabulary.cards.get(wordKey(entry.term))?.saved === true;
  return button(saved ? t('Saved','Đã lưu') : t('Save word','Lưu từ'), 'course-save-word', code, 'word-save', saved ? 'disabled' : '', saved ? 'saved' : 'bookmark');
}

function entryDefinition(entry, code, vocabulary, t, vi) {
  return `<div class="dictionary-entry"><dt>${en(entry.term)} ${entry.partOfSpeech?'<small>'+escape(entry.partOfSpeech)+'</small>':''}</dt><dd><p lang="${vi && entry.vi ? 'vi' : 'en'}">${escape(vi && entry.vi ? entry.vi : entry.meaning)}</p>${entry.example ? `<small lang="en" translate="no">${escape(entry.example)}</small>` : ''}<div class="word-tools">${button(t('Hear word','Nghe từ'),'course-speak',entry.term,'text-button','','speaker')}${wordControl(entry,code,vocabulary,t)}</div></dd></div>`;
}

export function lessonLexicon(words, unit, vocabulary, t, vi) {
  // The authoring order is also the answer sequence. Teach by headword,
  // retaining the original index for word saves and existing bookmarks.
  const entries=words.map((word,i)=>({word,i}));
  if(unit.recall)entries.sort((a,b)=>a.word.term.localeCompare(b.word.term,'en'));
  return `<dl class="course-words">${entries.map(({word,i}) => entryDefinition(wordEntry(word,'lesson',unit.title[0]),'lesson:'+i,vocabulary,t,vi)).join('')}</dl>`;
}

function referenceEntry(state, code, units, currentUnit) {
  const [source, indexText] = code.split(':'), i = Number(indexText);
  if (source === 'gloss') return state.page === 'reader' ? state.gloss : null;
  if (!Number.isInteger(i) || i < 0) return null;
  if (source === 'lesson' && currentUnit?.lexicon[i] && ['lesson','practice'].includes(state.page)) return wordEntry(currentUnit.lexicon[i], 'lesson', currentUnit.title[0]);
  if (state.page !== 'words') return null;
  if (source === 'authored') return visibleEntries(state.query, units)[i];
  if (source === 'reference' && state.reference?.rows[i]) return wordEntry(state.reference.rows[i], 'wordnet', 'Princeton WordNet 3.0');
  return null;
}

function contextFor(page, term) {
  const key = wordKey(term);
  for (const paragraph of page.paragraphs) {
    const sentences = plain(paragraph).match(/[^.!?]+[.!?]+[’”"]?|[^.!?]+$/g) ?? [];
    const match = sentences.find(sentence => wordKey(sentence).includes(key));
    if (match) return match.trim();
  }
  return '';
}

function readerParagraph(text, selected, paragraph, part) {
  let html = '', cursor = 0, occurrence = 0;
  for (const match of text.matchAll(marker)) {
    const anchor = paragraph + '-' + occurrence++;
    html += part(text.slice(cursor,match.index))+`<button type="button" class="reading-word" data-action="course-read-gloss" data-value="${escape(match[1])}" data-reader-word="${anchor}" aria-expanded="${selected===anchor}">${part(match[1])}</button>`;
    cursor = match.index + match[0].length;
  }
  return html + part(text.slice(cursor));
}

export function readingChecks(events) {
  const results = [];
  for (const e of events) {
    if (e.kind !== 'mission' || e.payload?.experience !== 'reading-check-v1' || !Number.isFinite(Date.parse(e.at))) continue;
    const book = books.get(e.payload.book), answers = e.payload.answers;
    if (!book || !Array.isArray(answers) || answers.length !== book.checks.length ||
      !answers.every((answer,i)=>book.checks[i].options.includes(answer))) continue;
    const correct = book.checks.map((q,i)=>answers[i] === q.options[q.key]);
    results.push({id:e.id, at:e.at, book, answers, correct});
  }
  return results.sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id));
}

const inPlace = {move:false};
const newPage = {move:true};
const collectionPages={vocabulary:'wordPage',listening:'audioPage',grammar:'notePage'};
function filterCollection(state,query){
  state[state.page+'Query']=query.trim().slice(0,80);
  state[collectionPages[state.page]]=0;
  return {move:!query,focus:query?'.collection-summary':'.collection-search input',scroll:true};
}
export async function libraryAction(name, value, ctx) {
  const {state, events, units, unit, save, lookup, active} = ctx;
  if (name==='course-collection-clear'&&Object.hasOwn(collectionPages,state.page))return filterCollection(state,'');
  if (name==='course-collection-page'&&Object.hasOwn(collectionPages,state.page)){
    state[collectionPages[state.page]]=Math.max(0,parseInt(value,10)||0);
    return {move:false,focus:'.collection-summary',scroll:true};
  }
  if (name === 'course-words') {
    const reference = state.query ? await lookup(state.query) : null;
    if (active()) Object.assign(state, {page:'words', reference, limit:20});
    return newPage;
  }
  if (name === 'course-shelf-clear') {
    state.shelfQuery='';state.shelfPage=0;return {move:false,focus:'[name="shelfQuery"]',scroll:true};
  }
  if (name === 'course-shelf-band' && ['all','illustrated','basic','independent','advanced'].includes(value)) {
    state.shelfBand=value;state.shelfPage=0;return {move:false,focus:'[data-action="course-shelf-band"][aria-pressed="true"]'};
  }
  if (name === 'course-shelf-page') {state.shelfPage=Math.max(0,parseInt(value,10)||0);return {move:false,focus:'.reading-shelf [data-action="course-book"]',scroll:true};}
  if (name === 'course-book-corrections' && ['all','misses'].includes(value)) {state.bookFilter=value;return {move:false,focus:'[data-action="course-book-corrections"][aria-pressed="true"]'};}
  if (name === 'course-readings' || name === 'course-resume-reading') {
    const last = name === 'course-resume-reading' && readingProgress(events).unfinished[0];
    if (last) return libraryAction('course-book',last.book,ctx);
    if(value==='illustrated') Object.assign(state,{shelfBand:value,shelfPage:0,shelfQuery:''});
    state.page = 'readings'; return newPage;
  }
  if (name === 'course-book' || name === 'course-read-turn') {
    const book = books.get(name === 'course-book' ? value : state.book);
    if (!book) return inPlace;
    const history = readingProgress(events), previous = history.books.get(book.id);
    const index = name === 'course-book' ? (previous?.currentDone ? 0 : previous?.section ?? 0) : Number(value);
    if (!book.pages[index]) return inPlace;
    if (!previous || previous.currentDone || previous.section !== index || history.unfinished[0]?.book !== book.id) await save({experience:'reading-place-v1',book:book.id,section:index,finished:false});
    if (active()) Object.assign(state,{page:'reader',book:book.id,section:index,gloss:null,glossTrigger:null,glossAnchor:null,glossTop:null,lookupQuery:'',lookupMissing:false});
    return newPage;
  }
  const book = books.get(state.book), page = book?.pages[state.section];
  if (state.page==='reader' && page && ['course-mark','course-unmark'].includes(name)) {
    const current=pageHighlights(book,state.section,events);
    const marks=changeHighlight(current,value,name==='course-unmark');
    if (!marks) return {render:false};
    await save({experience:'reading-highlights-v1',book:book.id,section:state.section,key:current.key,marks});
    if (active() && typeof document!=='undefined') {
      // Keep the current recording, expression and inline dictionary in place.
      const sheet=document.querySelector('.reader-sheet');
      if (sheet) {
        const t=(en,vi)=>sheet.querySelector('reader-selection').lang==='vi'?vi:en;
        const part=markedText(marks,t,true);
        const list=sheet.querySelector('[data-reader-marks]');
        const expanded=list.querySelector('details')?.open;
        const focused=list.contains(document.activeElement);
        document.getSelection()?.removeAllRanges();
        sheet.querySelectorAll('[data-prose]').forEach((p,i)=>{
          p.innerHTML=readerParagraph(page.paragraphs[i],state.gloss?state.glossAnchor:null,i,part);
        });
        sheet.querySelector('reader-selection').dataset.marks=JSON.stringify(marks);
        sheet.querySelector('[data-selection-tools]').hidden=true;
        list.innerHTML=markList({...current,marks},t);
        if (expanded && marks.length) list.querySelector('details').open=true;
        if (focused) (list.querySelector('summary')??list).focus({preventScroll:true});
      }
    }
    return {render:false};
  }
  if (state.page==='reader' && page && name==='course-selected-lookup') {
    const data=new FormData();
    data.set('term',value);
    return libraryForm('reader-lookup',data,ctx);
  }
  if (name === 'course-read-gloss' && state.page === 'reader') {
    const word = book?.words.find(word => word.term === value);
    if (word) Object.assign(state,{gloss:wordEntry(word,'reader',book.title,contextFor(page,word.term)),glossTrigger:value,lookupMissing:false});
    return {move:false,focus:'.reading-gloss',scroll:true};
  }
  if (name === 'course-gloss-close') {
    state.gloss = null;
    const trigger = state.glossTrigger;
    return {move:false,focus:trigger && state.glossAnchor ? `[data-reader-word="${state.glossAnchor}"]` : trigger ? `[data-action="course-read-gloss"][data-value="${CSS.escape(trigger)}"]` : '[data-form="reader-lookup"] input',scroll:true,returnTop:trigger ? state.glossTop : null};
  }
  if (name === 'course-read-voice' && page) { ctx.speak(page.paragraphs.map(plain).join(' ')); return {render:false}; }
  if (name === 'course-read-stop') { globalThis.speechSynthesis?.cancel(); return {render:false}; }
  if (name === 'course-read-finish' && page && state.section === book.pages.length - 1) {
    if (!readingProgress(events).books.get(book.id)?.currentDone) await save({experience:'reading-place-v1',book:book.id,section:state.section,finished:true});
    if (active()) {state.page = 'book-end';state.checkAnswers = null;}
    return newPage;
  }
  if (name === 'course-read-check' && book) {state.page = 'book-check';state.checkAnswers = null;state.bookFilter='all';return newPage;}
  if (name === 'course-read-result' && books.has(value)) {
    const answers = readingChecks(events).findLast(r=>r.book.id===value)?.answers;
    if (answers) Object.assign(state,{page:'book-check',book:value,checkAnswers:answers,bookFilter:'all'});
    return newPage;
  }
  if (name === 'course-save-word') {
    const entry = referenceEntry(state,value,units,unit);
    if (entry && !vocabularyProgress(events).cards.get(wordKey(entry.term))?.saved) await save({experience:'word-collection-v1',action:'save',...entry});
    return state.page === 'reader' && value === 'gloss' ? {move:false,focus:'[data-action="course-gloss-close"]'} : inPlace;
  }
  if (name === 'course-vocabulary') {state.page = 'vocabulary';return newPage;}
  if (name === 'course-word-remove' && state.page === 'vocabulary') {
    const card = vocabularyProgress(events).cards.get(wordKey(value));
    if (card?.saved) await save({experience:'word-collection-v1',action:'remove',term:card.term});
    return {move:false,focus:'#vocabulary-heading'};
  }
  if (name === 'course-word-round') {
    const progress = vocabularyProgress(events), queue = (progress.due.length ? progress.due : progress.saved).slice(0,5).map(card => wordKey(card.term));
    if (queue.length) Object.assign(state,{page:'word-practice',queue,turn:0,wordFeedback:null,wordCorrect:0,wordShown:0});
    else state.page = 'vocabulary';
    return newPage;
  }
  if (name === 'course-word-show' && state.page === 'word-practice' && !state.wordFeedback) {
    return recordRecall(ctx, '', true);
  }
  if (name === 'course-word-next' && state.page === 'word-practice' && state.wordFeedback) {
    state.turn++; state.wordFeedback = null;
    if (state.turn >= state.queue.length) state.page = 'word-end';
    return newPage;
  }
  if (name === 'course-grammar') {state.page = 'grammar';state.grammarBand ??= state.level;return newPage;}
  if (name === 'course-grammar-band' && levels.includes(value)) {state.grammarBand = value;state.notePage=0;return inPlace;}
  if (name === 'course-note' && notes.has(value)) {state.page = 'grammar-note';state.grammarNote = value;state.grammarBand=notes.get(value).level;return newPage;}
  return null;
}

async function recordRecall({state,events,save,active}, answer, shown) {
  const card = vocabularyProgress(events).cards.get(state.queue?.[state.turn]);
  if (!card?.saved) {state.page = 'vocabulary';return newPage;}
  const correct = !shown && wordKey(card.term) === wordKey(answer);
  await save({experience:'word-collection-v1',action:'recall',term:card.term,answer,shown});
  if (active()) {
    state.wordFeedback = {answer,shown,correct};
    if (correct) state.wordCorrect++;
    if (shown) state.wordShown++;
  }
  return {move:false,focus:'.word-feedback',scroll:true};
}

export async function libraryForm(name, data, ctx) {
  const {state,units,save,lookup,active} = ctx;
  if (name==='collection-search'&&Object.hasOwn(collectionPages,state.page))return filterCollection(state,String(data.get('text')??''));
  if (name === 'shelf-search' && state.page === 'readings') {
    state.shelfQuery=String(data.get('shelfQuery')??'').trim().slice(0,80);
    state.shelfPage=0;return {move:false,focus:'.shelf-count',scroll:true};
  }
  if (name === 'word-recall' && state.page === 'word-practice' && !state.wordFeedback) {
    const answer = String(data.get('answer') ?? '').trim().slice(0,120);
    return answer ? recordRecall(ctx,answer,false) : inPlace;
  }
  if (name === 'reader-lookup' && state.page === 'reader') {
    const query = wordKey(data.get('term')).slice(0,60), book = books.get(state.book), page = book?.pages[state.section];
    if (!page || !query) return inPlace;
    let entry = visibleEntries(query,units).find(entry => wordKey(entry.term) === query);
    const reference = entry ? null : await lookup(query);
    if (!active()) return inPlace;
    const row = reference?.rows.find(row => wordKey(row.term) === query);
    if (row) entry = wordEntry(row,'wordnet','Princeton WordNet 3.0');
    // Inline highlights always resolve to the author's sense. General searches are labelled as dictionary results.
    const own = book.words.find(word => wordKey(word.term) === query);
    if (own) entry = wordEntry(own,'reader',book.title);
    Object.assign(state,{lookupQuery:query,lookupMissing:!entry,lookupUnavailable:reference?.unavailable,glossTrigger:null,
      gloss:entry ? {...entry,origin:book.title,context:contextFor(page,query)} : null});
    return {move:false,focus:entry ? '.reading-gloss' : '.reading-lookup-status',scroll:true};
  }
  if (name === 'reading-check' && state.page === 'book-check' && !state.checkAnswers) {
    const book = books.get(state.book);
    if (!book) return inPlace;
    const answers = book.checks.map((q,i) => data.get('check-'+i) ?? '');
    if (answers.some((answer,i) => !book.checks[i].options.includes(answer))) return inPlace;
    await save({experience:'reading-check-v1',book:book.id,answers});
    if (active()) state.checkAnswers = answers;
    return newPage;
  }
  return null;
}

function correctionSources(book,evidence,t){
  const sources=[evidence,...(evidence.related??[])].sort((a,b)=>a.page-b.page);
  return sources.map(({page,source,excerpt})=>`<figure class="course-source">
    <figcaption>${t('From page','Trích trang')} ${page+1} · ${en(source.title)}</figcaption>
    <blockquote lang="en" translate="no">${escape(excerpt)}</blockquote>
    ${book.code?storyPlayer(book,page+1,t):''}</figure>`).join('');
}

function readingCorrections(book,state,t,events){
  const correct=book.checks.map((q,i)=>state.checkAnswers[i]===q.options[q.key]);
  const missed=correct.filter(ok=>!ok).length,onlyMisses=state.bookFilter==='misses'&&missed>0;
  const filters=missed&&missed<correct.length?`<div class="course-filters" role="group" aria-label="${t('Show answers','Hiện câu trả lời')}">${button(t('All answers','Tất cả'),'course-book-corrections','all','',`aria-pressed="${!onlyMisses}"`)}${button(t('To revisit','Cần ôn')+' · '+missed,'course-book-corrections','misses','',`aria-pressed="${onlyMisses}"`)}</div>`:'';
  const text=book.pages.map((page,i)=>{
    const {marks}=pageHighlights(book,i,events),part=markedText(marks,t,true);
    return `<section lang="en" translate="no" data-source-block="${i}"><h3>${i+1} · ${escape(page.title||book.title)}</h3>
      ${marks.length?`<small class="mark-legend" lang="${t('en','vi')}">${t('Your current highlights in yellow','Phần bạn đang tô sáng có màu vàng')}</small>`:''}
      ${page.paragraphs.map(p=>`<p>${part(plain(p))}</p>`).join('')}</section>`;
  }).join('');
  const rows=filters+'<ol class="academic-review course-review-list">'+book.checks.map((q,i)=>{
    if(onlyMisses&&correct[i])return '';
    const evidence=readerEvidence(book,i);
    return `<li class="${correct[i]?'course-right':'course-revisit'}" value="${i+1}"><strong class="course-verdict">${correct[i]?t('Correct','Đúng'):t('To revisit','Cần ôn')}</strong><h3>${en(q.prompt)}</h3><dl><div><dt>${t('Your answer','Bạn trả lời')}</dt><dd>${en(state.checkAnswers[i])}</dd></div>${correct[i]?'':`<div><dt>${t('Correct answer','Đáp án đúng')}</dt><dd>${en(q.options[q.key])}</dd></div>`}</dl>
      ${evidence?correctionSources(book,evidence,t):''}<p>${en(q.why)}</p>${sourceLink(t('Full story','Xem toàn bài'),evidence?[evidence.page,...(evidence.related??[]).map(p=>p.page)]:[])}</li>`;
  }).join('')+'</ol>';
  return sourceReview(rows,book.title,text,t);
}

function matchingBooks(active,query){
    const range={basic:['A1','A2'],independent:['B1','B2'],advanced:['C1','C2']};
    const search=lessonMatcher(query);
    return readingBooks.filter(b=>(active==='all'||(active==='illustrated'&&b.code)||range[active]?.includes(b.level))
      &&(!query||search(foldTerms([b.level,b.title,b.topicVi,...b.intro,...b.words.flatMap(w=>[w.term,w.vi])].join(' ')))));
}
export const readerIds=state=>matchingBooks(state.shelfBand??'all','').map(b=>b.id);

export function libraryView({state,language,events,units,unit}) {
  const vi = language === 'vi', t = (a,b) => vi ? b : a, loc = value => value[vi ? 1 : 0];
  const back = courseBack(state,t);
  const shelf = backTo(t('Reading library','Thư viện bài đọc'),'course-readings');
  const vocabulary = vocabularyProgress(events), reading = readingProgress(events);
  const myWords = button(t('My vocabulary','Từ vựng của tôi'),'course-vocabulary');
  if (state.page === 'words') {
    const matches = visibleEntries(state.query,units), reference = state.reference;
    return section(`${back}${title('placement',t('Word finder','Tra từ'),t('Look up an English word or the beginning of an expression.','Tra một từ tiếng Anh hoặc phần đầu của một cụm từ.'))}
      <div class="reference-search"><form data-form="word-search"><label>${t('English word','Từ tiếng Anh')}<input name="query" maxlength="60" required value="${escape(state.query)}" lang="en" autocapitalize="none"></label><button class="primary">${t('Find words','Tra từ')}</button></form>${myWords}</div>
      ${matches.length ? `<h2>${t('From lessons and stories','Từ bài học và truyện đọc')}</h2><dl class="course-words">${matches.slice(0,15).map((entry,i)=>entryDefinition(entry,'authored:'+i,vocabulary,t,vi)).join('')}</dl>` : ''}
      ${reference ? `<h2>${t('English reading reference','Tra nghĩa bằng tiếng Anh')}</h2><p>${reference.unavailable ? t('This letter is unavailable offline. Reconnect to search the full word list.','Bạn chưa tải các từ bắt đầu bằng chữ cái này. Hãy kết nối mạng để tra toàn bộ từ điển.') : `${reference.rows.length} ${t('entries','mục từ')}`}</p>` : ''}
      <dl class="course-words">${(reference?.rows ?? []).slice(0,state.limit).map((row,i)=>entryDefinition(wordEntry(row,'wordnet','Princeton WordNet 3.0'),'reference:'+i,vocabulary,t,vi)).join('')}</dl>
      ${reference?.rows.length > state.limit ? button(t('Show more words','Xem thêm từ'),'course-more') : ''}
      ${reference?.license ? `<details><summary>WordNet 3.0 · Princeton University</summary><pre class="reference-license">${escape(reference.license)}</pre></details>` : ''}`);
  }
  if (state.page === 'readings') {
    const last = reading.unfinished[0], recent = last && books.get(last.book);
    const checked = new Set(readingChecks(events).map(result=>result.book.id));
    const bands={all:['All books','Tất cả'],illustrated:['Picture books with audio','Truyện tranh có lời đọc'],basic:['A1–A2','A1–A2'],independent:['B1–B2','B1–B2'],advanced:['C1–C2','C1–C2']};
    const active=state.shelfBand??'all';
    const found=matchingBooks(active,state.shelfQuery);
    const view=pageSlice(found,state.shelfPage,6);
    return section(`${back}<header class="academic-heading course-mast reader-mast"><div><h1>${t('Reading library','Thư viện bài đọc')}</h1><p>${t('Stories, field notes and essays.','Truyện, bút ký và tiểu luận.')}</p><div class="word-tools">${button(t('Listen to fables','Nghe truyện ngụ ngôn'),'studio-stories','','text-button')}</div></div><img class="course-scene" src="./assets/atlas-scenes/reading.webp" alt="" width="560" height="373" decoding="async"></header>
      ${recent ? `<div class="reader-resume"><span>${t('Your bookmark','Trang đang đọc')} · ${last.section+1}/${recent.pages.length}</span>${button(t('Continue','Đọc tiếp')+' · '+recent.title,'course-book',recent.id,'primary')}</div>` : ''}
      <h2 class="shelf-title">${t('Choose a book','Chọn bài đọc')}</h2><div class="course-filters" role="group" aria-label="${t('Reading level','Trình độ bài đọc')}">${Object.entries(bands).map(([key,labels])=>button(t(...labels),'course-shelf-band',key,'',`aria-pressed="${key===active}"`)).join('')}</div>
      <form class="reference-search shelf-search" data-form="shelf-search"><label>${t('Title, word or topic','Tên truyện, từ vựng hoặc chủ đề')}<input type="search" name="shelfQuery" maxlength="80" value="${escape(state.shelfQuery)}"></label><button>${t('Search','Tìm')}</button>${state.shelfQuery?button(t('Clear search','Xóa tìm kiếm'),'course-shelf-clear','','text-button'):''}</form>
      <p class="shelf-count" tabindex="-1" role="status">${found.length?t(found.length===1?'1 book':found.length+' books',found.length+' bài đọc'):t('No matches. Try a different word or level.','Chưa tìm thấy. Hãy thử từ khóa hoặc trình độ khác.')}</p>
      <div class="reading-shelf illustrated-shelf">${view.items.map(book => `<article>${book.code?storyCover(book):bookCover(book.id)}<div><p class="book-meta">${book.level} · ${book.code?t('Narrated','Có giọng đọc')+' · '+book.pages.length+t(' pages',' trang'):escape(loc(book.genre))}</p><h3 lang="en" translate="no">${escape(book.title)}</h3><p>${escape(loc(book.intro))}</p>${button(reading.books.get(book.id)?.currentDone ? t('Read again','Đọc lại') : reading.books.has(book.id) ? t('Continue reading','Đọc tiếp') : t('Open book','Mở bài đọc'),'course-book',book.id,'reader-open')}${checked.has(book.id)?button(t('Last reading check','Bài đọc hiểu gần nhất'),'course-read-result',book.id,'text-button'):''}</div></article>`).join('')}</div>${pager(view,'course-shelf-page',t)}
      <nav class="reading-further" aria-label="${t('More to explore','Khám phá thêm')}">
        ${button(t('Fables in English','Đọc truyện ngụ ngôn'),'language-workshops','','text-button','data-strand="fables"')}
        ${button(t('Explore places','Khám phá địa danh'),'language-workshops','','text-button','data-strand="places"')}
        ${button(t('Listening lessons','Bài luyện nghe'),'course-listening','','text-button')}
      </nav>`);
  }
  const book = books.get(state.book), page = book?.pages[state.section];
  if (state.page === 'reader' && page) {
    const gloss = state.gloss;
    const definition = gloss ? `<aside class="reading-gloss" tabindex="-1" aria-label="${t('Word help','Giải nghĩa từ')}"><h2 lang="en" translate="no">${escape(gloss.term)}</h2><p lang="${vi && gloss.vi ? 'vi' : 'en'}">${escape(vi && gloss.vi ? gloss.vi : gloss.meaning)}</p>${gloss.example ? `<p lang="en" translate="no">${escape(gloss.example)}</p>` : ''}${gloss.source === 'wordnet' ? '<small>Princeton WordNet 3.0</small>' : ''}<div class="word-tools">${wordControl(gloss,'gloss',vocabulary,t)}${button(t('Hear word','Nghe từ'),'course-speak',gloss.term,'text-button')}${button(t('Close','Đóng'),'course-gloss-close','','text-button')}</div></aside>` : '';
    const anchor = gloss && state.glossTrigger ? state.glossAnchor : null;
    const highlights=pageHighlights(book,state.section,events),part=markedText(highlights.marks,t,true);
    const prose=page.paragraphs.map((text,i)=>`<p lang="en" translate="no" data-prose>${readerParagraph(text,anchor,i,part)}</p>${anchor?.startsWith(i+'-') ? definition : ''}`).join('');
    return section(`${shelf}<article class="reader-sheet${book.code?' illustrated-reader':''}">${book.code?`<p class="book-meta">${book.level} · ${t('Page','Trang')} ${state.section+1}/${book.pages.length}</p><h1 lang="en" translate="no">${escape(book.title)}</h1>${storySpread(book,state.section,prose,t)}`:`<header class="reader-chapter"><div class="reader-chapter-title"><p class="book-meta">${book.level} · ${en(book.title)} · ${t('Page','Trang')} ${state.section+1}/${book.pages.length}</p><h1 lang="en" translate="no">${escape(page.title)}</h1></div>${bookCover(book.id)}</header>
      <div class="reader-prose">${prose}</div>`}
      ${anchor ? '' : definition}
      ${selectionTools(highlights,t)}<div data-reader-marks tabindex="-1">${markList(highlights,t)}</div>

      ${state.lookupMissing ? `<p class="reading-lookup-status" tabindex="-1">${state.lookupUnavailable ? t('This dictionary letter is unavailable offline.','Chữ cái này chưa tải về để tra ngoại tuyến.') : t('No exact entry here. Try the base form, such as “walk” for “walking”.','Chưa tìm thấy từ này. Thử tra dạng gốc, chẳng hạn “walk” nếu bạn đang tìm “walking”.')}</p>` : ''}
      <details class="reader-tools"><summary>${t('Look up another word','Tra từ khác')}</summary><form data-form="reader-lookup"><label>${t('Word or expression','Từ hoặc cụm từ')}<input lang="en" name="term" maxlength="60" required value="${escape(state.lookupQuery)}" autocapitalize="none"></label><button>${t('Look up','Tra từ')}</button></form></details>
      <div class="reader-navigation">${state.section > 0 ? button('← '+t('Previous','Trang trước'),'course-read-turn',state.section-1) : ''}${state.section+1 < book.pages.length ? button(t('Next page','Trang tiếp')+' →','course-read-turn',state.section+1,'primary') : button(t('Finish reading','Đọc xong'),'course-read-finish','','primary')}</div>
      ${book.code?storyCredits(book,t):`<div class="word-tools">${button(t('Listen to this page','Nghe trang này'),'course-read-voice','','text-button')}${button(t('Stop audio','Dừng đọc'),'course-read-stop','','text-button')}</div>`}</article>`);
  }
  if (state.page === 'book-end' && book) return section(`${shelf}${title('celebrate',t('You finished','Bạn đã đọc xong')+' '+en(book.title),t('Your reading is saved. You can revisit the story or try two questions about it.','Atlas đã lưu bài đọc. Bạn có thể đọc lại truyện hoặc thử trả lời hai câu hỏi về nội dung.'))}<div class="button-row">${button(t('Try the reading check','Thử câu hỏi đọc hiểu'),'course-read-check','','primary')}${myWords}${button(t('Choose another book','Chọn bài đọc khác'),'course-readings')}</div>${book.code?storyReplay(book,t):''}`);
  if (state.page === 'book-check' && book) return section(`${shelf}<h1>${t('Reading check','Kiểm tra đọc hiểu')} · ${en(book.title)}</h1><p>${t('Open-book practice','Luyện tập có thể xem lại bài đọc')}</p>
    ${state.checkAnswers ? `${readingCorrections(book,state,t,events)}${button(t('Choose another book','Chọn bài đọc khác'),'course-readings','','primary')}` : `<details><summary>${t('Read the story again','Xem lại bài đọc')}</summary><div class="reader-prose" lang="en" translate="no">${book.pages.flatMap(page=>page.paragraphs.map(p=>`<p>${escape(plain(p))}</p>`)).join('')}</div></details><form data-form="reading-check" class="course-paper">${book.checks.map((q,i)=>`<fieldset><legend>${en(q.prompt)}</legend>${q.options.map(o=>`<label><input type="radio" name="check-${i}" value="${escape(o)}" required>${en(o)}</label>`).join('')}</fieldset>`).join('')}<button class="primary">${t('Check my answers','Kiểm tra câu trả lời')}</button></form>`}`);
  if (state.page === 'vocabulary') {
    const list=vocabulary.saved,match=lessonMatcher(state.vocabularyQuery);
    const found=state.vocabularyQuery?list.filter(c=>match(foldTerms([c.term,c.vi,c.meaning,c.origin,c.example,c.context].join(' ')))):list;
    const view=pageSlice(found,state.wordPage,8);
    return section(`${back}<header class="academic-heading">${guideArt('practice')}<div><h1 id="vocabulary-heading" tabindex="-1">${t('My vocabulary','Từ vựng của tôi')}</h1><p>${list.length ? t(`${list.length} saved · ${vocabulary.due.length} ready to review`,`Đã lưu ${list.length} mục · ${vocabulary.due.length} mục đến lúc ôn`) : t('Save a word from a story, lesson, exam or dictionary to practise it here.','Khi đọc truyện, học bài, luyện thi hay tra từ điển, bạn có thể lưu từ để quay lại đây ôn.')}</p></div></header>
      <div class="button-row">${list.length ? button(vocabulary.due.length ? t('Review my words','Ôn các từ của tôi') : t('Practise early','Ôn sớm'),'course-word-round','','primary') : ''}${button(t('Find a word','Tra một từ'),'course-words')}${button(t('Read a story','Đọc một truyện'),'course-readings')}</div>
      ${list.length?collectionSearch(state.vocabularyQuery,t('Word, meaning or source','Từ, nghĩa hoặc tên bài'),found.length,t):''}
      <ul class="vocabulary-list">${view.items.map(card=>`<li><div><h2>${en(card.term)}</h2><p>${escape(vi && card.vi ? card.vi : card.meaning)}</p>${card.context || card.example ? `<blockquote lang="en" translate="no">${escape(card.context || card.example)}</blockquote>` : ''}<small>${escape(card.origin)}${card.source === 'wordnet' && card.origin !== 'Princeton WordNet 3.0' ? ' · Princeton WordNet 3.0' : ''}</small><p class="word-evidence">${card.reviews ? t(`Recalled from a cue on ${card.independentDays} day(s)`,`Nhớ lại từ gợi ý trong ${card.independentDays} ngày`) : t('Awaiting first recall','Chưa ôn lần đầu')}${card.due > Date.now() ? ' · '+t('Review','Ôn lại')+' '+escape(new Date(card.due).toLocaleDateString(vi?'vi':'en',{month:'short',day:'numeric'})) : ''}</p></div><div>${button(t('Hear word','Nghe từ'),'course-speak',card.term,'text-button')}${button(t('Remove','Bỏ lưu'),'course-word-remove',card.term,'text-button')}</div></li>`).join('')}</ul>${pager(view,'course-collection-page',t)}`);
  }
  if (state.page === 'word-practice') {
    const card = vocabulary.cards.get(state.queue?.[state.turn]), feedback = state.wordFeedback;
    if (!card?.saved) return section(`${back}<h1>${t('This card has changed','Thẻ từ này đã thay đổi')}</h1>${myWords}`);
    const cue = vi && card.vi ? card.vi : card.meaning;
    const escapedTerm = card.term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const masked = cue.replace(new RegExp('(^|[^a-z])'+escapedTerm+'(?![a-z])','gi'),'$1___');
    return section(`${backTo(t('My vocabulary','Từ vựng của tôi'),'course-vocabulary')}<div class="recall-card"><p class="book-meta">${state.turn+1} / ${state.queue.length}</p><h1>${t('Recall your saved entry','Nhớ lại từ đã lưu')}</h1><p lang="${vi && card.vi ? 'vi' : 'en'}">${escape(masked)}</p>
      ${feedback ? `<div class="word-feedback" tabindex="-1"><h2>${feedback.shown ? t('Word revealed','Đã xem từ') : feedback.correct ? t('You recalled it','Bạn đã nhớ đúng') : t('One to revisit','Cần ôn lại')}</h2><p>${t('Saved entry','Từ đã lưu')} · ${en(card.term)}</p>${feedback.answer && !feedback.correct ? `<p>${t('Your answer','Bạn trả lời')} · ${en(feedback.answer)}</p>` : ''}${card.context || card.example ? `<blockquote lang="en" translate="no">${escape(card.context || card.example)}</blockquote>` : ''}${button(state.turn+1 < state.queue.length ? t('Next word','Từ tiếp theo') : t('Finish','Hoàn thành'),'course-word-next','','primary')}</div>` : `<form data-form="word-recall"><label>${t('Type the English word or phrase you saved','Nhập từ hoặc cụm từ tiếng Anh đã lưu')}<input lang="en" name="answer" maxlength="120" required autocapitalize="none" autocomplete="off" spellcheck="false"></label><div class="button-row"><button class="primary">${t('Check','Kiểm tra')}</button>${button(t('Show the word','Xem từ'),'course-word-show','','text-button')}</div></form>`}</div>`);
  }
  if (state.page === 'word-end') return section(`${backTo(t('My vocabulary','Từ vựng của tôi'),'course-vocabulary')}${title('celebrate',t('Vocabulary review finished','Đã ôn xong từ vựng'),t(`You typed ${state.wordCorrect} of ${state.queue.length} saved entries from their cues. ${state.wordShown} revealed.`,`Bạn đã nhớ và nhập đúng ${state.wordCorrect}/${state.queue.length} mục từ. Đã xem đáp án ${state.wordShown} mục.`))}${myWords}`);
  if (state.page === 'grammar') {
    const band = state.grammarBand ?? state.level,match=lessonMatcher(state.grammarQuery);
    const found=grammarNotes.filter(note=>note.level===band&&match(foldTerms([...note.title,note.pattern].join(' '))));
    const view=pageSlice(found,state.notePage,8);
    return section(`${back}${title('manual',t('Grammar & usage','Ngữ pháp và cách dùng'),t('Choose a pattern, compare examples, then try it in a lesson.','Chọn một mẫu, so sánh các ví dụ rồi áp dụng vào bài luyện.'))}
      <nav class="region-strip" aria-label="${t('Handbook level','Mức của sổ tay')}">${levels.map(level=>button(level,'course-grammar-band',level,'',`aria-label="${levelLabel(level,t)}" aria-pressed="${level===band}"`)).join('')}</nav>
      ${collectionSearch(state.grammarQuery,t('Grammar rule or pattern','Quy tắc hoặc mẫu câu'),found.length,t)}
      <ul class="grammar-list">${view.items.map(note=>`<li><div><h2>${escape(loc(note.title))}</h2><p>${en(note.pattern)}</p></div>${button(t('Read note','Xem cách dùng'),'course-note',note.unit)}</li>`).join('')}</ul>${pager(view,'course-collection-page',t)}`);
  }
  const note = notes.get(state.grammarNote);
  if (state.page === 'grammar-note' && note) {
    const lesson = units.find(unit => unit.id === note.unit);
    return section(`${backTo(t('Grammar & usage','Ngữ pháp và cách dùng'),'course-grammar')}<article class="reader-sheet"><p class="book-meta">${note.level}</p><h1>${escape(loc(note.title))}</h1><p>${escape(loc(lesson.objective))}</p><h2>${t('Pattern','Cấu trúc')}</h2><p class="grammar-pattern">${en(note.pattern)}</p><ul class="course-examples" lang="en" translate="no">${note.examples.map(example=>`<li>${escape(example)}</li>`).join('')}</ul><p>${escape(loc(note.notice))}</p>${button(t('Practise this pattern','Luyện cấu trúc này'),'course-note-practice',note.unit,'primary')}</article>`);
  }
  return null;
}
