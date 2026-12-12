import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {contextId} from '../src/context-progress.js';
import {matches} from '../src/language-workshops.js';
const dir=new URL('../data/published/workshops/',import.meta.url);
const read=async name=>JSON.parse(await readFile(new URL(name,dir),'utf8'));
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const plain=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const strands=['dialogues','grammar','usage','phrases','fables','places','fiction','science','history','learning'];

export function verifyText(u){
 const {id,text,gloss,tasks,strand,audio}=u;
 assert.ok(contextId(id)&&strands.includes(strand)&&u.title.trim()&&['A1','A2','B1','B2','C1'].includes(u.level),id);
 assert.ok(text.length>=4&&text.every(t=>t.trim()===t&&t&&!/[<>]|https?:\/\/|@|_{4,}|\u200B|\uFFFD/i.test(t)),id+' paragraphs');
 assert.ok(text.join(' ').split(/\s+/u).length>=55&&tasks.length>=4,id+' depth');
 if(strand==='fables'){
  assert.ok(u.source.startsWith('https://www.gutenberg.org/files/19994/19994-h/19994-h.htm#')&&u.moral,id);
 }else{
  assert.ok(u.source.startsWith('https://learningenglish.voanews.com/a/')&&u.source.endsWith('/'+id.split('-')[1]+'.html'),id);
 }
 if(audio){
  assert.match(audio.url,/^https:\/\/voa-audio\.voanews\.eu\/(?:vle|lere)\/[a-zA-Z\d./_-]+\.mp3$/);
  assert.ok(audio.seconds>=30&&audio.seconds<=1250&&audio.bytes>0&&audio.bps>=16000,id);
 }
 assert.equal(new Set(tasks.map(q=>plain(q.key))).size,tasks.length,id+' repeated answer');
 for(const [word,meaning,at] of gloss)assert.ok(meaning.trim().length>8&&text[at].toLowerCase().includes(word.toLowerCase()),id+' gloss '+word);
 for(const q of tasks){
  const sentence=text[q.at];
  assert.ok(Number.isInteger(q.at)&&sentence&&q.key.trim()&&matches(q,q.key),id);
  if(q.type!=='recall'){
   assert.equal(q.choices.length,3,id);
   assert.equal(new Set(q.choices.map(plain)).size,3,id+' ambiguous choices');
   assert.equal(q.choices.filter(a=>matches(q,a)).length,1,id);
  }
  switch(q.type){
  case 'recall':case 'bank':{
   const start=sentence.indexOf(q.key),end=start+q.key.length;
   assert.ok(start>=0&&sentence.length>q.key.length+8&&q.key.length<80,id+' missing gap');
   // The reader blanks the first occurrence. A substring can cut a word in
   // half or require copying punctuation that belongs in the surrounding text.
   const adjacent=(sentence[start-1]??'')+(sentence[end]??'');
   assert.ok(!/[\p{L}\p{M}\p{N}]/u.test(adjacent)&&/^[\p{L}\p{N}](?:.*[\p{L}\p{M}\p{N}])?$/u.test(q.key),id+' needs a whole-word gap');
   break;
  }
  case 'reply':case 'link':
   assert.ok(q.at>0&&sentence===q.key&&q.choices.every(c=>text.includes(c)),id+' sequence');break;
  case 'sense':
   assert.ok(gloss.some(([word,,at])=>word===q.key&&q.at===at)&&q.choices.every(c=>gloss.some(([word])=>word===c)),id+' meaning');break;
  case 'moral':assert.ok(strand==='fables'&&q.key===u.moral,id);break;
  default:throw Error('Unknown activity in '+id);
  }
 }
}

export async function verifyContext(){
 const ledger=await read('../../reviews/context-editions.json');
 const index=await read('index.json'),seen=new Set(),texts=new Set(),audio=new Set();
 const rows=new Map(index.map(row=>[row[0],row]));
 assert.equal(rows.size,index.length);
 const units=[];
 for(const file of await readdir(dir)){
  if(file==='index.json')continue;
  assert.match(file,/^book-\d+\.json$/);
  for(const u of await read(file)){
   const {id}=u;
   verifyText(u);
   assert.ok(!seen.has(id)&&!texts.has(plain(u.text.join(' '))),id+' duplicate text');
   if(u.audio){assert.ok(!audio.has(u.audio.url),id+' duplicate recording');audio.add(u.audio.url);}
   seen.add(id);texts.add(plain(u.text.join(' ')));
   assert.equal(digest(u),ledger[id],'Preserve the accepted edition of '+id);
   assert.deepEqual(rows.get(id),[id,u.strand,u.title,u.level,u.words,u.audio?.seconds??0,Number(file.slice(5,-5)),u.gloss.map(g=>g[0]).join('|')],id+' discovery metadata');
   units.push(u);
  }
 }
 assert.deepEqual(new Set(Object.keys(ledger)),seen);
 assert.equal(seen.size,index.length);
 return units;
}
if(resolve(process.argv[1]??'')===fileURLToPath(import.meta.url))console.log((await verifyContext()).length+' verified editions');
