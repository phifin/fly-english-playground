// Optional audit against the source snapshots, outside the offline build.
// bzip2 -dc eng_sentences_detailed.tsv.bz2 | node scripts/check-path-sources.mjs train-v1.1.json
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createInterface} from 'node:readline';

assert.ok(process.argv[2]&&!process.stdin.isTTY,'Pipe the detailed English TSV and supply the SQuAD 1.1 training file');
const dir=new URL('../data/published/fields/',import.meta.url);
const sentences=new Map(),readings=new Set(),authors=new Set(),articles=new Set();
for(const book of (await readdir(dir)).filter(name=>name.startsWith('book-'))){
 for(const u of JSON.parse(await readFile(new URL(book,dir)))){
  if(u.source){
   articles.add(u.article);
   readings.add(JSON.stringify([u.article,u.source]));
  }else for(const [id,author,text] of u.lines){
   authors.add(author);
   sentences.set(String(id),{author,text});
  }
 }
}
const selected={sentences:sentences.size,passages:readings.size,authors:authors.size,articles:articles.size};
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
 const [id,language,text,author]=line.split('\t');
 const row=sentences.get(id);
 if(language==='eng'&&row?.text===text&&row?.author===author)sentences.delete(id);
}
for(const {title,paragraphs} of JSON.parse(await readFile(process.argv[2])).data){
 for(const {context} of paragraphs)readings.delete(JSON.stringify([decodeURIComponent(title),context]));
}
console.log({...selected,missingSentences:sentences.size,missingPassages:readings.size});
assert.equal(sentences.size,0,'Sentence, author or ID differs from the selected source');
assert.equal(readings.size,0,'Passage or article differs from the selected source');
