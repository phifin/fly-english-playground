import test from 'node:test';
import assert from 'node:assert/strict';
import {bookLengths, readingProgress, vocabularyProgress, wordKey} from '../src/reading-progress.js';
import {readingBooks} from '../src/reading-books.js';
import {grammarNotes} from '../src/grammar-notes.js';
import {courseUnit, readingChecks} from '../src/course.js';

const day = 86_400_000;
const start = Date.UTC(2026, 8, 7, 10);
const event = (payload, elapsed, kind = 'mission') => ({
  id: String(elapsed), kind, payload, at: new Date(start + elapsed).toISOString(),
});

test('every reader highlight resolves to its own definition and every handbook entry opens a published exercise', () => {
  assert.deepEqual(Object.keys(bookLengths).sort(), readingBooks.map(book => book.id).sort());
  for (const book of readingBooks) {
    assert.equal(book.pages.length, bookLengths[book.id]);
    const highlights = book.pages.flatMap(page => page.paragraphs.flatMap(p => [...p.matchAll(/\[\[([^\]]+)\]\]/g)].map(match => match[1])));
    assert.deepEqual(new Set(highlights), new Set(book.words.map(word => word.term)), book.title);
    for (const word of book.words) for (const field of ['en', 'vi', 'example']) assert.ok(word[field]?.trim(), word.term);
    for (const q of book.checks) {
      assert.ok(Number.isInteger(q.key) && q.options[q.key] && q.why.trim(), book.title);
      assert.equal(new Set(q.options).size, q.options.length);
    }
  }
  assert.equal(new Set(grammarNotes.map(note => note.unit)).size, grammarNotes.length);
  assert.deepEqual(new Set(grammarNotes.map(note => courseUnit(note.unit)?.level)), new Set(['A1','A2','B1','B2','C1','C2']));
  for (const note of grammarNotes) {
    const unit = courseUnit(note.unit);
    assert.ok(unit.items.length >= 3 && unit.items.every(item => item.keys.length && item.why.length), note.unit);
  }
});

test('rereading retains the finish and the newest bookmark, ignoring malformed receipts and incoming event order', () => {
  const book = readingBooks[0].id;
  const turn = (section, finished, elapsed) => event({experience:'reading-place-v1',book,section,finished},elapsed);
  const events = [turn(0,false,1),turn(1,false,2),turn(2,true,3),turn(0,false,4),turn(1,false,5),
    turn(12,false,6),turn(0,true,7),event({experience:'reading-place-v1',book:'unknown',section:1,finished:false},8)];
  const r = readingProgress(events.reverse());
  assert.equal(r.finished.length,1);
  assert.equal(r.unfinished.length,1);
  assert.equal(r.unfinished[0].section,1);
  const complete = readingProgress([...events,turn(2,true,9)]);
  assert.equal(complete.unfinished.length,0);
  assert.equal(complete.finished.length,1);
});

test('reading checks reconstruct each open-book answer and its explanation from the protected reader edition', () => {
  const book = readingBooks[0], answers = book.checks.map(q => q.options[q.key]);
  const wrong = book.checks[0].options.find(option => option !== answers[0]);
  const record = (choices, elapsed) => event({experience:'reading-check-v1',book:book.id,answers:choices,score:50},elapsed);
  const records = [record(answers,3),record([wrong,answers[1]],1),record(['missing option',answers[1]],2),record(answers.slice(1),4)];
  const results = readingChecks(records);
  assert.equal(results.length,2);
  assert.deepEqual(results[0].correct,[false,true]);
  assert.equal(results[0].book.checks[0].why,book.checks[0].why);
  assert.deepEqual(results[1].answers,answers);
  assert.deepEqual(results[1].correct,[true,true]);
});

test('word review separates exposure and independent retrieval across days and preserves history when a word is removed and saved again', () => {
  const experience = 'word-collection-v1';
  const original = {term:'get off',meaning:'to leave a bus or train',source:'reader',context:'She had to get off at the school.',origin:'The Last Bus'};
  const save = event({experience,action:'save',...original},0);
  const recall = (answer, shown, elapsed) => event({experience,action:'recall',term:'GET  OFF',answer,shown},elapsed);
  const history = [save,recall('get off',false,5_000),recall('get off',false,day),recall('get off',false,day+8_000),
    recall('',true,2*day),recall('get off',false,2*day+20_000),recall('get off',false,3*day),recall('get off',false,4*day)];
  const card = count => vocabularyProgress(history.slice(0,count),start+4*day).cards.get('get off');
  assert.equal(card(2).independentDays,0);
  assert.equal(card(4).independentDays,1);
  assert.equal(card(6).independentDays,1);
  assert.equal(card(8).independentDays,3);
  assert.equal(card(8).streak,2);
  const nextReview = start+7*day;
  assert.equal(card(8).due,nextReview);
  assert.equal(vocabularyProgress(history,nextReview-1).due.length,0);
  assert.equal(vocabularyProgress(history,nextReview).due.length,1);
  assert.equal(wordKey(' GET   OFF '),'get off');
  history.push(event({experience,action:'remove',term:'get off'},5*day));
  assert.equal(vocabularyProgress(history).saved.length,0);
  history.push(event({experience,action:'save',...original,source:'lesson',origin:'Travel'},6*day));
  history.push(event({experience,action:'recall',term:'get off',answer:[],shown:false},7*day));
  const restored = vocabularyProgress(history.toReversed()).saved;
  assert.equal(restored.length,1);
  assert.equal(restored[0].origin,'The Last Bus');
  assert.equal(restored[0].context,original.context);
  assert.equal(restored[0].independentDays,3);
  assert.equal(restored[0].reviews,7);
});
