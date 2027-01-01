import {assemble,root,read,hash,atomic} from './register.mjs';
import {edition} from './close-reading.mjs';
import {readBook} from './volumes.mjs';
import {gzipSync} from 'node:zlib';
import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {roundCount} from '../../src/extract-tasks.js';
import {assertNoCredentials} from '../check-credentials.mjs';
export const anchor='data/published/catalogue.json';
export const volumePath=(sha,type='bin')=>'volumes/'+sha.slice(0,2)+'/'+sha+'.'+type;
const plus=(bag,key,n=1)=>bag[key]=(bag[key]??0)+n;
const raw=v=>Buffer.from(JSON.stringify(v));
const ceiling=192*1024;
export function publication({base=root,directory=null,hook}={}){
 const {files,archives,held,withdrawn,questions,head}=assemble(base);
 if(!head)return;
 const paths=new Map(),listings={lesson:[],listening:[],paper:[]};
 const counters={modes:{},levels:{},subjects:{},paths:{},exams:{},types:{},kinds:{},checkpoints:0,reserved:0,sections:0,seconds:0,skills:0,books:0,excerpts:0,rounds:0,exercises:0,authored:questions,authoredPractice:0,examples:0,guided:0,teaching:0,assessment:0,passages:0};
 const storage={objects:0,bytes:0,media:0,index:0,largest:0,largestAudio:0};
 const put=(sha,bytes,kind='text')=>{
  assert.equal(hash(bytes),sha,'Media changed during publication');
  const audio=kind==='audio',path=volumePath(sha,audio?'mp3':'bin');
  if(paths.has(path))return sha;
  assert(bytes.length<=(audio?2097152:524288),'Split oversized '+kind);
  paths.set(path,bytes.length);
  storage.objects++;storage.bytes+=bytes.length;
  if(audio){storage.media+=bytes.length;storage.largestAudio=Math.max(storage.largestAudio,bytes.length);}
  else storage.largest=Math.max(storage.largest,bytes.length);
  if(kind==='index')storage.index+=bytes.length;
  if(directory){
   const target=join(directory,path);
   if(!existsSync(target)||hash(readFileSync(target))!==sha)atomic(target,bytes);
   hook?.('published-object',path);
  }
  return sha;
 };
 const pack=(data,kind='text')=>{
  const clear=raw(data);
  assert(clear.length<=2097152,'Split oversized data');
  assertNoCredentials('publication',clear);
  const bytes=gzipSync(clear,{level:6});
  return put(hash(bytes),bytes,kind);
 };
 const split=(rows,limit)=>{
  const parts=[];let group=[],bytes=0;
  for(const e of rows){
   const size=raw(e).length+1;
   if(group.length&&bytes+size>limit){parts.push(group);bytes=0;group=[];}
   bytes+=size;group.push(e);
  }
  if(group.length)parts.push(group);
  return parts;
 };
 for(const {rows,media} of files.values()){
  if(!rows)continue;
  const publish=block=>{
   const records=block.map(({review,...r})=>{
    const b=r.body;
    if(r.kind==='listening'){
     const sha=media[b.audio];
     return {...r,body:{...b,audio:put(sha,read(base,'media/'+b.audio),'audio')}};
    }
    return r;
   });
   const volume=pack(records);
   for(const {id,body:b,version,level,skills,kind,title,paths,supersedes,license} of records){
    const active=!held.has(id);
    const summary=kind==='paper'?{track:b.track,checkpoint:!!b.checkpoint,minutes:b.guide.minutes,items:b.items.length,types:b.guide.types,objective:b.guide.objective,section:b.section}:
     {items:b.tasks.length,order:b.order,requires:b.requires,skill:b.skill,goal:b.goal,seconds:b.seconds};
    listings[kind].push({id,version,kind,level,skills,title,paths,volume,active,summary,supersedes,license});
    if(!active)continue;
    plus(counters.kinds,kind);
    plus(counters.levels,level,summary.items);
    for(const path of paths)plus(counters.paths,path);
    if(kind==='paper'){
     counters.assessment+=summary.items;
     plus(counters.exams,b.track,summary.items);
     for(const type of b.guide.types)plus(counters.types,type);
     if(!b.guide.standalone)counters.passages+=b.docs.length;
     if(b.checkpoint){counters.checkpoints++;counters.reserved+=summary.items;}
     if(b.section)counters.sections++;
    }else{
     counters.examples++;counters.guided++;counters.teaching+=summary.items;
     if(b.skill)counters.skills++;
     if(b.seconds)counters.seconds+=b.seconds;
    }
   }
  };
  const retained=rows.filter(r=>!withdrawn.has(r.id));
  for(const group of split(retained.filter(r=>!r.body.checkpoint),100000))publish(group);
  for(const r of retained.filter(r=>r.body.checkpoint))publish([r]);
 }
 const directoryIndex=Object.fromEntries(Object.entries(listings).map(([k,rows])=>[k,split(rows,750000).map(group=>pack(group,'index'))]));
 const extracts=[];
 const gaps=edition(base,archives);
 let wordlist;
 counters.recall=0;
 counters.recallRounds=0;
 for(const {books,id,signals,edition,license} of archives){
  if(withdrawn.has(id))continue;
  const active=!held.has(id),subjects={};
  for(const [sha,subject,n,counts,omit] of books){
   put(sha,readBook(base,sha));
   const extra=gaps?.origins[id]?gaps.books[sha]:undefined;
   const totals=extra?{...counts,...extra}:counts;
   (subjects[subject]??=[]).push(omit?[sha,totals,omit]:[sha,totals]);
   if(!active)continue;
   counters.books++;counters.excerpts+=n;
   for(const [mode,count] of Object.entries(totals)){
    if(extra?.[mode]){counters.recall+=count;counters.recallRounds+=roundCount(count);}
    plus(counters.modes,mode,count);plus(counters.levels,subject.split('-')[0],count);plus(counters.subjects,subject,count);
    counters.exercises+=count;counters.rounds+=roundCount(count);
   }
  }
  for(const [subject,list] of Object.entries(subjects)){
   const counts={},rounds={};
   for(const [,modes] of list)for(const [mode,count] of Object.entries(modes)){
    plus(counts,mode,count);plus(rounds,mode,roundCount(count));
   }
   const vocabulary=gaps?.origins[id]?(wordlist??=pack(gaps.vocabulary,'index')):undefined;
   extracts.push({id,active,subject,edition,license,vocabulary,volumes:pack(list,'index'),signals:pack(signals,'index'),counts,rounds});
  }
 }
 counters.seconds=+counters.seconds.toFixed(3);
 counters.authoredPractice=questions-counters.reserved;
 counters.total=questions+counters.exercises;
 assert.equal(counters.assessment+counters.teaching,counters.authored);
 const witness=pack([...paths],'index');
 const document=raw({schema:1,head,directory:directoryIndex,extracts,witness,counters,storage});
 assert(gzipSync(document).length<=30000,'Partition the subject index');
 assert(storage.objects<=10000&&storage.bytes<680000000,'Switch publication storage before growing further');
 if(storage.bytes>490000000||storage.largest>ceiling)console.warn('Catalogue close to hosting or book target',storage);
 return {document,paths,storage,counters,head,listings,extracts};
}
