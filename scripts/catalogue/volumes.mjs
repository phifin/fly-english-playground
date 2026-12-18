import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {read,hash,atomic} from './register.mjs';
import {editionRows,extractTask,cleanAnswer,roundCount,sliceRound,modes,themes} from '../../src/extract-tasks.js';
import {assertNoCredentials} from '../check-credentials.mjs';

export const objectPath=sha=>'objects/'+sha.slice(0,2)+'/'+sha+'.bin';
export function readBook(base,sha){
 assert.match(sha,/^[a-f0-9]{64}$/);
 const packed=read(base,objectPath(sha));
 assert.equal(hash(packed),sha,'Corrupt volume '+sha);
 assert(packed.length<=524288,'Split this volume');
 return packed;
}
export function auditBooks({base,archives,held=new Set()},{checkpoint=false,hook}={}){
 const seen=new Set(),books=new Set(),prior=new Map();
 let audited=0;
 const rules=hash(readFileSync(import.meta.filename,'utf8')+readFileSync(new URL('../../src/extract-tasks.js',import.meta.url),'utf8'));
 for(const a of archives){
  // A revision may reference unchanged objects from an earlier edition.
  // Compare every pair of live collections, and each historical edition internally.
  const current=held.has(a.id)?new Set():seen;
  const included=held.has(a.id)?new Set():books;
  assert(a.source==='https://huggingface.co/datasets/wikimedia/wikipedia'&&a.license==='CC BY-SA 4.0'&&/^\d{8}$/.test(a.edition),'Unapproved rights');
  for(const raw of a.files)assert(raw.path.startsWith(a.edition+'.')&&/^[a-f0-9]{64}$/.test(raw.sha256),'Source digest missing');
  const signals=new Map(a.signals.map(row=>[row[0],row]));
  for(const row of signals.values())assert(row.length===5&&new Set(row).size===5&&row.every(v=>typeof v==='string'&&v.trim()));
  const prefix=hash(JSON.stringify([rules,a.signals]));
  const parents=prior.get(a.supersedes);
  prior.set(a.id,new Map(a.books.map(([sha,group])=>[sha,group])));
  for(const info of a.books){
   const [sha,group,n,counts,omit]=info;
   assert(info.length===4 || (info.length===5 && Array.isArray(omit) && omit.length &&
    parents?.get(sha)===group),'Exclusions require an accepted predecessor book');
   assert(!included.has(sha),'Duplicate book');included.add(sha);
   const [level,theme]=group.split('-');
   assert(/^[ABC][12]$/.test(level)&&Object.hasOwn(themes,theme)&&group===level+'-'+theme);
   const packed=readBook(base,sha);
   const memo=join(base,'../artifacts/catalogue-checks',hash(prefix+JSON.stringify(info)));
   let fingerprints;
   if(checkpoint&&existsSync(memo)){
    fingerprints=readFileSync(memo);
    if(fingerprints.length!==n*8+32||hash(fingerprints.subarray(32))!==fingerprints.toString('hex',0,32))fingerprints=null;
   }
   if(!fingerprints){
    const data=gunzipSync(packed,{maxOutputLength:2097152});
    assertNoCredentials(sha,data);
    const rows=editionRows(JSON.parse(data),omit);
    assert(rows.length===n&&n>0);
    fingerprints=Buffer.alloc(32+8*n);
    const actual={};
    for(const [index,row] of rows.entries()){
     const [id,title,sentence,tasks]=row;
     assert(row.length===4&&Number.isSafeInteger(id)&&id!==0&&/^[A-Za-z][A-Za-z '\-,]{1,68}$/.test(title)&&/^[A-Z][A-Za-z ,'-]+[a-z]\.$/.test(sentence),'Bad source');
     assert(tasks.length>=1&&tasks.length<=3);
     const modesSeen=new Set(),occupied=new Set();
     fingerprints.write(hash(sentence.toLowerCase().replace(/[^a-z]/g,'')),32+index*8,8,'hex');
     for(const task of tasks){
      const [mode,start,size]=task;
      assert(Object.hasOwn(modes,mode)&&!modesSeen.has(mode)&&Number.isInteger(start)&&start>=0&&Number.isInteger(size)&&size>0&&size<=7,'Invalid target');
      modesSeen.add(mode);
      for(let j=start;j<start+size;j++){assert(!occupied.has(j),'Overlapping targets');occupied.add(j);}
      const q=extractTask(row,task,signals);
      assert(q.left+q.bit+q.right===sentence&&q.bit&&q.reason.every(x=>x.length>10)&&q.key,'Unrecoverable answer');
      if(q.options){
       assert(q.options.includes(q.key)&&new Set(q.options.map(cleanAnswer)).size===3,'Unscorable options');
       if(mode==='pair')assert.equal(task[3],q.left.trim().split(' ').at(-1).toLowerCase());
      }else if(q.tiles)assert(q.tiles.length>=4&&q.tiles.join(' ')!==q.bit&&q.tiles.slice().sort().join(' ')===q.bit.split(' ').sort().join(' '));
      else if(q.base)assert(/^[a-z]+$/.test(q.base)&&q.key!==q.base);
      else if(q.letters)assert(q.letters.length>=2&&q.prefix+[...q.letters].sort().join('')===q.prefix+[...q.bit.slice(q.prefix.length)].sort().join(''));
      else assert(mode==='note'&&size>=3&&size<=4);
      actual[mode]=(actual[mode]??0)+1;
     }
    }
    assert.deepEqual(actual,counts);
    for(const c of Object.values(counts)){
     const refs=Array.from({length:c},(_,i)=>i);
     assert.deepEqual(Array.from({length:roundCount(c)},(_,i)=>sliceRound(refs,i)).flat(),refs);
    }
    fingerprints.write(hash(fingerprints.subarray(32)),0,32,'hex');
    if(checkpoint)atomic(memo,fingerprints);
    audited++;
   }
   for(let offset=32;offset<fingerprints.length;offset+=8){
    const key=fingerprints.readBigUInt64BE(offset);
    assert(!current.has(key),'Repeated passage in '+sha);
    current.add(key);
   }
   hook?.('checked-book',sha);
  }
 }
 return audited;
}
