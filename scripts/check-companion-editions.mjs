import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {checkEditions} from '../src/check-ins.js';
import {readingBooks} from '../src/reading-books.js';
import {dialogues} from '../src/studio-dialogues.js';
import {narrations,recordings} from '../src/studio-recordings.js';

export async function companionEditions(){
 const rows=[
  ...[...checkEditions.values()].map(f=>['check/'+f.id,f.items]),
  ...readingBooks.map(b=>['reading/'+b.id,[b.level,b.pages,b.checks]]),
  ...dialogues.map(d=>['dialogue/'+d.id,d.nodes]),
  ...narrations.map(n=>['narration/'+n.id,[n.questions,n.passages]]),
  ...recordings.map(r=>['dictation/'+r.id,r.script])
 ];
 if(new Set(rows.map(([id])=>id)).size!==rows.length)throw Error('Duplicate companion edition');
 for(const [folder,items] of [['narration',narrations],['listening',recordings]]){
  for(const {id,media} of items){
   const bytes=await readFile(new URL(media?'../'+media:'../assets/'+folder+'/'+id+'.mp3',import.meta.url));
   rows.push(['audio/'+folder+'/'+id,createHash('sha256').update(bytes).digest('hex')]);
  }
 }
 for(const {id,code,pages,title,credit,words} of readingBooks.filter(book=>book.code)){
  rows.push(['picture-source/'+id,[code,title,credit,words]]);
  const hash=createHash('sha256');
  const files=['0.webp','read.mp3',...pages.flatMap((_,i)=>[(i+1)+'.webp',(i+1)+'.mp3'])];
  for(const name of files){
   const bytes=await readFile(new URL('../assets/picture-readers/'+code+'/'+name,import.meta.url));
   hash.update(createHash('sha256').update(bytes).digest());
  }
  rows.push(['picture-media/'+id,hash.digest('hex')]);
 }
 return Object.fromEntries(rows.map(([id,value])=>[id,createHash('sha256').update(JSON.stringify(value)).digest('hex')]));
}
export async function verifyCompanionEditions(){
 const previous=JSON.parse(await readFile(new URL('../data/reviews/companion-editions.json',import.meta.url),'utf8'));
 const current=await companionEditions();
 for(const key of new Set([...Object.keys(previous),...Object.keys(current)])){
  if(previous[key]!==current[key])throw Error('Preserve or register the companion edition: '+key);
 }
}
