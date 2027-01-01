// Run on demand for a complete check of the actual question renderer.
// No prompts, answers or sampled text are exported by the default mode.
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {root,assemble} from './register.mjs';
import {readBook} from './volumes.mjs';
import {edition} from './close-reading.mjs';
import {targets} from '../../src/close-reading.js';
import {editionRows,cleanAnswer,roundCount} from '../../src/extract-tasks.js';
import {gapQuestion} from '../../src/recall.js';

const {archives,held}=assemble();
const meta=edition(root,archives),allowed=new Set(meta.vocabulary);
const counts={},sample=new Map();
const quick=process.argv.includes('--sample');
let rounds=0,checked=0;
for(const archive of archives){
 if(!meta.origins[archive.id])continue;
 assert(!held.has(archive.id));
 for(const [sha,subject,,,omit] of archive.books){
  const level=subject.split('-')[0];
  if(quick&&sample.get(level)?.size===9)continue;
  const rows=editionRows(JSON.parse(gunzipSync(readBook(root,sha))),omit);
  const perBook={};
  for(const row of rows){
   const seen=new Set();
   targets(row,(mode,i,key)=>{
    if(!allowed.has(key))return;
    if(quick&&sample.get(level)?.has(mode))return;
    assert(!row[3].some(([,start,n])=>i>=start&&i<start+n));
    assert(!seen.has(key));seen.add(key);
    const q=gapQuestion(row,i,mode);
    assert.equal(q.left+q.bit+q.right,row[2]);
    assert.equal(cleanAnswer(q.bit),key);
    assert(q.bit.startsWith(q.prefix));
    assert(q.reason.every(s=>s.trim()&&(!s.includes('undefined')||q.sentence.includes('undefined'))));
    if(q.options){
     assert.equal(new Set(q.options).size,3);
     assert(q.options.includes(q.key)&&q.key===q.bit);
    }else assert.equal(q.key,key);
    if(!sample.has(level))sample.set(level,new Set());
    if(quick)console.log(level,mode,q.left+'___'+q.right,q.options??q.prefix);
    sample.get(level).add(mode);
    checked++;
    perBook[mode]=(perBook[mode]??0)+1;
    counts[mode]=(counts[mode]??0)+1;
   });
  }
  if(!quick)assert.deepEqual(perBook,meta.books[sha]);
  for(const n of Object.values(perBook))rounds+=roundCount(n);
 }
}
if(!quick){
 assert.deepEqual(counts,meta.modes);
 assert.equal(checked,meta.count);
 assert.equal(rounds,meta.rounds);
}
console.log({checked,rounds});
