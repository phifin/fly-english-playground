import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pictureReaders} from '../src/picture-readers.js';
import {readerEvidence} from '../src/course-reader-evidence.js';
import {pictureBookView,turnPictureBook,storyCredits} from '../src/picture-library-view.js';
import {readingProgress} from '../src/reading-progress.js';
import {recordings} from '../src/studio-recordings.js';
import {offlineCollections} from '../scripts/offline-collections.mjs';

const t=(en,vi)=>vi;
test('narrated books keep title credits, local alternatives and evidence-page references',()=>{
 const sources=new Set();
 for(const book of pictureReaders){
  assert.match(book.code,/^\d{4}$/);
  assert.ok(!sources.has(book.code));sources.add(book.code);
  const credit=storyCredits(book,t);
  assert.ok(credit.includes('https://www.storybookscanada.ca/stories/en/'+book.code+'/'));
  for(const k of ['author','illustrator','voice','license']){
   assert.ok(book.credit[k].trim()&&credit.includes(book.credit[k].replaceAll('&','&amp;')),book.code+' '+k);
  }
  assert.match(book.credit.license,/^https:\/\/creativecommons\.org\/licenses\/by(-nc)?\/(3|4)\.0\/$/);
  assert.ok(book.pages.length>=4&&book.checks.length>=2&&book.words.length>=2);
  for(const page of book.pages){
   assert.ok(page.alt?.trim(),book.code);
   assert.equal(page.paragraphs.length,1,book.code+' requires one audio segment per page');
  }
  for(const [index,q] of book.checks.entries()){
   const reference=readerEvidence(book,index);
   assert.equal(reference.page,q.page);
   const excerpts=[reference,...reference.related];
   assert.equal(new Set(excerpts.map(row=>row.page)).size,excerpts.length);
   for(const {page,excerpt} of excerpts)assert.equal(excerpt,book.pages[page].paragraphs[0].replace(/[\[\]]/g,''));
  }
 }
 const weather=pictureReaders.find(b=>b.code==='0231');
 const next=readerEvidence(weather,0);
 assert.deepEqual([next.related[0].excerpt,next.excerpt],['It is cloudy.','It is cold.']);
});

test('shared readers offer six covers at a time, reuse the reading bookmark and keep scoring voluntary',async()=>{
 const events=[];
 const open=async(action,value,state)=>turnPictureBook(action,value,state,events,async payload=>{
  events.push({kind:'mission',id:String(events.length),at:new Date(events.length).toISOString(),payload});
 });
 const shared=pictureReaders.filter(b=>b.level==='A1');
 let html='';
 for(let i=0;i<Math.ceil(shared.length/6);i++){
  const shelf=pictureBookView(await open('little-books',i),events,t);
  assert.ok(shelf.match(/class="shared-story"/g).length<=6);
  html+=shelf;
 }
 for(const book of pictureReaders)assert.equal(html.includes('data-value="'+book.id+'"'),book.level==='A1');
 const book=shared[0];
 let state=await open('little-book-open',book.id);
 state=await open('little-book-page',1,state);
 assert.equal((await open('little-book-open',book.id)).section,1);
 assert.ok(!pictureBookView(state,events,t).includes('reading-check'));
 assert.equal(await open('little-book-end',null,state),state);
 state=await open('little-book-page',book.pages.length-1,state);
 state=await open('little-book-end',null,state);
 assert.equal(readingProgress(events).finished.length,1);
 assert.match(pictureBookView(state,events,t),/read\.mp3/);
 assert.equal((await open('little-book-open',book.id)).section,0);
 assert.ok(events.every(e=>e.payload.experience==='reading-place-v1'));
});

test('picture media is optional, except the menu thumbnail, with exact dictation clips shared',()=>{
 const files=new Map();
 for(const book of pictureReaders){
  const base='assets/picture-readers/'+book.code+'/';
  for(const path of ['0.webp','read.mp3',...book.pages.flatMap((_,i)=>[(i+1)+'.webp',(i+1)+'.mp3'])]){
   files.set(base+path,null);
  }
 }
 for(const path of ['src/reading-library.js','src/course.js','src/studio-room.js','src/picture-library-view.js','src/picture-readers.js']){
  files.set(path,readFileSync(new URL('../'+path,import.meta.url)));
 }
 const groups=offlineCollections(files);
 const dictation=new Set(recordings.filter(c=>c.book).map(c=>c.media));
 for(const path of files.keys()){
  if(path==='assets/picture-readers/0009/0.webp'){assert.ok(!groups.has(path));continue;}
  if(path.startsWith('src/')){
   if(path!=='src/studio-room.js')assert.ok(groups.get(path).includes('books'),path);
   continue;
  }
  assert.ok(groups.get(path).includes('books'));
  assert.ok(!groups.get(path).includes('stories'));
  assert.equal(groups.get(path).includes('audio'),dictation.has(path));
 }
});
