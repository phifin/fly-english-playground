import test from 'node:test';
import assert from 'node:assert/strict';
import {offsetPage,pageSlice,pageTarget,shelfPager,exampleText,syncPageJump} from '../src/lesson-shelf.js';
import {bookRoom} from '../src/book-room.js';
import {shelves} from '../src/book-study.js';
import {route,sequence} from '../src/path-model.js';
import {pathView,visitPath} from '../src/path-session.js';
import {waitLabel} from '../src/foreground-wait.js';
import {readFile} from 'node:fs/promises';
import {practiceGroups,practiceIndex} from '../src/focused-practice.js';
import {shelfArt,lessonStamp,stamp} from '../src/lesson-art.js';
const vi=(_,text)=>text;

test('a page varies repeated subjects, remembers matching attempts and starts fresh on the next render',()=>{
 const page=()=>{
  const art=shelfArt();
  const rows=Array.from({length:7},(_,i)=>art('Reading '+i,'reading','book'+i));
  assert.equal(rows[1],art('Reading 1','reading','book1'));
  assert.equal(new Set(rows).size,rows.length);
  return rows;
 };
 assert.deepEqual(page(),page());
 const history=Array.from({length:40},(_,i)=>shelfArt()('Biography '+i,'history'));
 assert.ok(new Set(history).size>=10,'A collection need not open every page with its default symbol');
 const fables=shelfArt();
 assert.equal(fables('The Wolf and the Lamb','fables'),stamp('wolf'));
 assert.equal(fables('The Wolves and the Sheep','fables'),stamp('sheep'));
 assert.equal(fables('The Monkey and the Dolphin','fables'),stamp('monkey'));
 assert.doesNotMatch(lessonStamp('A mystery','fables'),/data-sheet="wildlife"/);
 assert.equal(lessonStamp('A satellite in orbit','science'),stamp('satellite'));
 assert.equal(stamp('"><img src=x>'),stamp('books'));
});

test('Ranges, offsets and rows stay together after filtering a saved page',()=>{
 const rows=Array.from({length:15},(_,i)=>i);
 assert.deepEqual(offsetPage(rows,21,'books'),{items:[14],page:2,pages:3,start:14,end:15,total:15});
 assert.deepEqual(offsetPage(rows,7,'fields'),pageSlice(rows,1,6));
 assert.deepEqual(pageSlice([],4),{items:[],page:0,pages:0,start:0,end:0,total:0});
 assert.deepEqual(pageSlice(rows,-3).items,rows.slice(0,5));
 assert.equal(pageSlice(rows,'1.5').page,1);
 assert.throws(()=>pageSlice(rows,1,0),RangeError);
 assert.throws(()=>offsetPage(rows,1,'unknown'),RangeError);
});

test('Every book collection renders shared controls with the applicable progress filter',()=>{
 for(const kind of Object.keys(shelves)){
  const html=bookRoom({kind,rows:[],filter:{progress:'started'}},[],vi,'A1');
  for(const name of ['path','skill','level'])assert.ok(html.includes(`<select name="${name}">`),kind);
  assert.equal(html.includes('<select name="progress">'),kind!=='paper',kind);
  if(kind!=='paper')assert.match(html,/<option value="started" selected>/);
 }
});

test('Shelf destinations are bounded, with offsets only for collections that use offsets',()=>{
 for(const [action,expected] of Object.entries({'path-book-page':'14','path-field-page':'12','path-drill-page':'12','path-route-page':'2','context-page':'2','academic-page':'2','course-page':'2','studio-scene-page':'2'})){
  assert.equal(pageTarget(action,3,3),expected);
  for(const n of [0,-1,1.3,4,Infinity,NaN])assert.equal(pageTarget(action,n,3),null);
 }
 assert.equal(pageTarget('course-practise',1,2),null);
 assert.equal(pageTarget('constructor',1,2),null);
 assert.equal(shelfPager('context-page',0,1,vi),'');
 assert.doesNotMatch(shelfPager('context-page',0,10,vi),/Trang trước/);
 assert.doesNotMatch(shelfPager('context-page',9,10,vi),/Trang sau/);
});

test('A jump names its destination and only submits a different valid page',()=>{
 const submit={textContent:'Đến trang',dataset:{}};
 const form={dataset:{destination:'path-book-page'},querySelector:()=>submit};
 const input={form,defaultValue:'2',max:'14',dataset:{tip:'Chọn trang khác'}};
 for(const valueAsNumber of [2,NaN,0,15,1.5]){
  assert.equal(syncPageJump({...input,valueAsNumber}),null);
  assert.equal(submit.disabled,true);
  assert.equal(submit.dataset.tip,input.dataset.tip);
 }
 assert.equal(syncPageJump({...input,valueAsNumber:4}),'21');
 assert.equal(submit.disabled,false);
 assert.equal(submit.dataset.tip,'Đến trang 4');
 assert.match(shelfPager('context-page',1,4,vi),/Trang sau · 3 \/ 4/);
 assert.match(shelfPager('context-page',1,4,en=>en),/>Go to page<\/button>/);
});

test('IELTS lists every lesson once and returns to the same five-item group after a lesson',async()=>{
 const state={owner:'a',page:'program',path:'ielts'};
 const ids=sequence(route('ielts')).map(u=>u.id);
 const view=s=>pathView(s,[],'A2',[],'vi');
 const rows=s=>[...view(s).split('class="path-list route-list"')[1].split('</div>')[0].matchAll(/data-action="path-unit" data-value="([^"]+)"/g)].map(m=>m[1]);
 const actual=[];
 for(let n=0;n<Math.ceil(ids.length/5);n++){
  const visible=rows({...state,routePage:n});
  assert.ok(visible.length<=5);actual.push(...visible);
 }
 assert.deepEqual(actual,ids);
 const go=(s,name,value)=>visitPath(s,name,{dataset:{value}},{events:[],history:[],level:'A2',write:async()=>{}});
 const end=await go(state,'path-route-page',String(Math.ceil(ids.length/5)-1));
 const lesson=await go(end,'path-unit',ids.at(-1));
 assert.deepEqual(rows(await go(lesson,'path-return')),rows(end));
 const map=view({...state,page:'map',expand:ids.at(-1)});
 assert.match(map,/class="path-node" open/);
 assert.deepEqual(rows({...state,routeQuery:'lan dau lam quen'}),['ielts-intro']);
 assert.ok(rows({...state,routeQuery:'<img src=x>'}).length===0);
 assert.doesNotMatch(view({...state,routeQuery:'"><svg onload=x>'}),/<svg onload=x>/);
});

test('Word changes stay together without treating example text as markup',()=>{
 const model=exampleText('Some verbs change like come → came. <i>go → went</i>');
 assert.match(model,/class="word-change">come → came<\/span>\./);
 assert.match(model,/&lt;i&gt;/);
 assert.equal((model.match(/word-change/g)||[]).length,2);
 assert.equal(exampleText('A long explanation without arrows.'),'A long explanation without arrows.');
});

test('Explicit foreground requests own their wait, while edits and file downloads stay quiet',()=>{
 const label=(action,value)=>waitLabel({dataset:{action,value}},vi);
 for(const a of ['academic-track','path-open','path-book-open','path-book-another','path-deepen','path-field-open','path-drill-open','language-workshops','context-open','context-retry','course-book','history-restore'])assert.match(label(a),/^Đang /);
 assert.match(label('path-tab','books'),/kho bài/);
 for(const form of ['drill-number','book-position','word-search','reader-lookup','academic-paper','personal-check'])assert.match(waitLabel({dataset:{form}},vi),/^Đang /);
 for(const name of ['path-book-save','path-book-choice','path-answer','context-hint','course-band','context-word','path-filter','academic-page'])assert.equal(label(name),'');
});

test('Every published practice track is still reachable exactly once under its skill and situation',async()=>{
 const data=JSON.parse(await readFile(new URL('../data/published/drills/index.json',import.meta.url),'utf8'));
 const {tracks}=practiceIndex(data);
 const groups=practiceGroups(tracks);
 assert.equal(groups.length,new Set(tracks.map(r=>r.area+'/'+r.context)).size);
 assert.deepEqual(groups.flatMap(group=>group.tracks.map(track=>track.key)).sort(),tracks.map(track=>track.key).sort());
 const filtered=practiceGroups(tracks,{context:'work',area:'writing',level:'B1'});
 assert.deepEqual(filtered.flatMap(g=>g.tracks.map(t=>t.key)),['writing-work-B1']);
});
