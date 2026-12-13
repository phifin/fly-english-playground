import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {areas,contexts,levels,task,prompt,reason} from '../src/drill-tasks.js';
import {translate} from '../src/learning-doors.js';
import {practiceIndex,edition} from '../src/focused-practice.js';
import {fieldReview} from './education/field-review.mjs';
import {retiredFields} from '../src/field-library.js';

const root=new URL('../data/published/drills/',import.meta.url);
const ledger=new URL('../data/reviews/drill-editions.json',import.meta.url);
const hash=v=>createHash('sha256').update(v).digest('hex');
const same=(a,b)=>a.toLowerCase().replaceAll('’',"'")===b.toLowerCase().replaceAll('’',"'");
const skillModes={
 grammar:'present past perfect progress plural modal support expand',
 reference:'agreement owner self',listen:'hear',read:'sense',partners:'object prep noun',words:'ending',writing:'connect question action'
};
const increment=(bag,k,n=1)=>bag[k]=(bag[k]??0)+n;
export async function verifyDrills(){
 const approved=JSON.parse(await readFile(ledger));
 const contents=await readFile(new URL('index.json',root));
 assert.equal(hash(contents),approved.index,'A new edition needs its own source and exercise review');
 assert.ok(contents.length<52000);
 const directory=practiceIndex(JSON.parse(contents));
 const {lex,authors,tracks}=directory;
 assert.equal(new Set(authors).size,authors.length);
 assert.ok(lex.length%3===0&&lex.every(r=>r.length===4&&r.every(x=>x.trim())));
 for(let i=0;i<lex.length;i+=3){
  const group=lex.slice(i,i+3);
  for(const j of [1,2,3])assert.equal(new Set(group.map(r=>r[j].toLowerCase())).size,3);
 }
 assert.equal(directory.lookup.size,tracks.length);
 const required=new Set(['index.json']),refs=new Map(),spans=new Set(),phrases=new Set(),positions=[0,0,0];
 const {old,stats:field}=fieldReview();
 assert.ok(field.cycledNow/field.windows<.36&&field.cycledNow/field.windows>.31);
 const score=createHash('sha256');
 const byMode={},byLevel={},byArea={},byTopic={};
 let rounds=0,items=0,largest=0,bytes=contents.length,sharedExamples=0,sharedAssessed=0,crossed=0;
 for(const track of tracks){
  const {area,context,level,blocks,key}=track;
  assert.ok(areas[area]&&contexts[context]&&levels.includes(level));
  let number=0;
  for(const [file,count] of blocks){
   assert.match(file,/^[a-f0-9]{20}$/);
   assert.ok(!required.has(file+'.json'),'Repeated book');
   required.add(file+'.json');
   const body=await readFile(new URL(file+'.json',root));
   assert.equal(hash(body).slice(0,20),file,'Pack changed in place');
   largest=Math.max(largest,body.length);
   bytes+=body.length;
   const groups=JSON.parse(body);
   assert.equal(groups.length,count);
   assert.ok(count>0&&count<=80&&body.length<=105000);
   for(const [i,rows] of groups.entries()){
    const id=file+'.'+i;
    rounds++;number++;
    assert.equal(edition(track,number),id);
    assert.deepEqual(directory.locate(id),{file,index:i,key,number});
    assert.equal(rows.length,10);
    assert.equal(new Set(rows.map(r=>r[0])).size,10);
    for(const row of rows){
     const [ref,author,text,mode,a,n,clue]=row;
     const q=task(row,lex);
     assert.ok(Number.isSafeInteger(ref)&&ref>0&&authors[author]&&skillModes[area].split(' ').includes(mode),ref);
     assert.ok(text.length<320&&n>0&&q.span.length===n&&a>=0&&/^[A-Z][A-Za-z', ]+[.!?]$/.test(text),ref);
     assert.ok(!/[A-Za-z']$/.test(q.before)&&!/^[A-Za-z']/.test(q.after),ref);
     assert.ok(q.key.trim()&&q.key.length<=220&&q.matches(q.key)&&!q.matches(''),ref);
     if(mode==='sense'){
      assert.ok(lex[clue][1].split('~').some(v=>same(v,q.span)),ref);
      assert.ok(q.options.includes(q.key));
      positions[q.options.indexOf(q.key)]++;
     }else if(mode!=='expand')assert.equal(q.before+q.key+q.after,text);
     if(q.tiles){
      assert.ok(q.tiles.length>=4&&q.tiles.length<=6&&q.tiles.join(' ')!==q.key);
      assert.deepEqual(q.tiles.slice().sort(),q.key.split(' ').sort());
     }
     if(['listen','writing','partners'].includes(area)){
      const k=q.span.toLowerCase();
      assert.ok(!phrases.has(k),'Repeated phrase '+k);
      phrases.add(k);
     }
     for(const lang of ['en','vi']){
      const t=translate(lang),line=prompt(q,t),why=reason(q,t,q.key);
      assert.ok(line&&why.length>12&&!/undefined|\[object/.test(line+why),ref);
      if(q.options)assert.equal(new Set(q.options.map(x=>q.label(x,t))).size,3);
     }
     const existing=refs.get(ref);
     if(existing){
      assert.ok(!existing.pair&&existing.area!==area&&(existing.a+existing.n<=a||a+n<=existing.a),ref);
      assert.equal(existing.text,text);existing.pair=true;crossed++;
     }else refs.set(ref,{text,a,n,area});
     const prior=old[ref];
     if(prior){
      assert.equal(prior[4],text);
      if(prior[2]==='model')sharedExamples++;
      else{
       assert.ok(!existing&&(a+n<=prior[0]||a>=prior[1])&&prior[3]!==q.span.toLowerCase(),ref);
       sharedAssessed++;
      }
     }
     const mark=hash([text.toLowerCase(),a,n].join('|')).slice(0,20);
     assert.ok(!spans.has(mark),'Repeated target');
     spans.add(mark);
     score.update(JSON.stringify([ref,mode,q.key,q.options,q.tiles]));
     increment(byMode,mode);increment(byLevel,level);increment(byTopic,context);increment(byArea,area);items++;
    }
   }
  }
  assert.equal(track.count,number);
 }
 assert.deepEqual(required,new Set(await readdir(root)));
 assert.equal(new Set([...refs.values()].map(r=>r.text.toLowerCase())).size,refs.size);
 assert.ok(positions.every(n=>n/byMode.sense>.31&&n/byMode.sense<.36));
 assert.ok(Object.keys(areas).every(k=>byArea[k]>0&&byArea[k]<.35*items));
 assert.equal(items,approved.items);
 const scoring=score.digest('hex');
 assert.equal(scoring,approved.scoring,'Verify edition compatibility before changing answers, ordering or options');
 return {items,rounds,tracks:tracks.length,books:required.size-1,indexBytes:contents.length,bytes,largest,
  sentences:refs.size,crossed,sharedExamples,sharedAssessed,positions,byMode,byArea,byLevel,byTopic,
  fields:{...field,retired:retiredFields.size}};
}
if(resolve(process.argv[1]??'')===fileURLToPath(import.meta.url))console.log(JSON.stringify(await verifyDrills(),null,2));
