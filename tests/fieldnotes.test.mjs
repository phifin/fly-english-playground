import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {academicCorrection} from '../src/academic-review-evidence.js';
import {examPaths} from '../src/academic-discovery.js';
import {gapQuestion,gapLocations,recall} from '../src/recall.js';
import {targets} from '../src/close-reading.js';
import {validateRecord} from '../scripts/catalogue/schema.mjs';
import {shardCatalogue} from '../scripts/search-shards.mjs';
import {selectedBlocks} from '../src/search-provider.js';
import {indexLessons,normalize,suggestions} from '../src/search-index.js';
import {searchCatalogue} from '../scripts/search-catalogue.mjs';

const base=new URL('../content/sources/fieldnotes/',import.meta.url);
const notes=readdirSync(base).flatMap(f=>readFileSync(new URL(f,base),'utf8').trim().split('\n').map(line=>JSON.parse(line)));
test('Fieldnotes v1 has a bilingual explanation, a valid task and an evidence trail for every key',()=>{
 const totals={},paths=new Set();
 for(const row of notes){
  validateRecord(row);
  const b=row.body;
  if(row.kind==='lesson'){
   for(const p of row.paths)paths.add(p);
   for(const [prompt,answer,other,en,vi] of b.tasks){
    assert.notEqual(answer,other);
    assert.ok(prompt.length&&en!==vi&&vi.length>25);
   }
   continue;
  }
  assert(!b.checkpoint);
  assert.ok(b.guide.types.every(type=>Object.hasOwn(examPaths[b.track].types,type)));
  totals[b.track]=(totals[b.track]??0)+b.items.length;
  b.items.forEach((item,index)=>{
   const {key,kind,excerpts,model}=academicCorrection(b,index);
   assert.ok(item.why[1].length>30&&item.why[1]!==item.why[0]);
   if(b.guide.standalone)assert.equal(model.insert.toLowerCase(),key.toLowerCase());
   else assert.ok(excerpts.length>0&&excerpts.every(q=>b.docs[q.doc].includes(q.text)));
   if(item.prompt.startsWith('Use ONE WORD')){
    assert.match(key,/^[a-z]+$/i);
    assert.ok(excerpts.some(q=>q.text.toLowerCase().includes(key.toLowerCase())));
   }
   if(key==='NOT GIVEN')assert.equal(kind,'unstated');
   if(key==='FALSE')assert.equal(kind,'contradiction');
  });
 }
 assert.deepEqual(totals,{ielts:40,school:23,toeic:26,toefl:7});
 assert.equal(paths.size,16);
});

test('Recall excludes previous spans, duplicates, fragments and rare terms, and restores the original punctuation',()=>{
 const row=[1,'Title','The gardens, and the trees were near our school in May.',[['old',4,2]]];
 const all=[];
 targets(row,(mode,i,key)=>all.push({mode,i,key}));
 assert.equal(all.filter(t=>t.key==='the').length,1);
 assert.ok(!all.some(t=>['trees','were','may'].includes(t.key)));
 assert.ok(!gapLocations([row],'lexical',new Set()).length);
 for(const {mode,i} of all){
  const q=gapQuestion(row,i,mode);
  assert.equal(q.left+q.bit+q.right,row[2]);
  if(q.options)assert.ok(q.options.includes(q.key));
  assert.ok(q.reason.every(text=>text.includes(q.bit)||text.includes(q.bit.toLowerCase())));
 }
 assert.equal(Object.keys(recall).length,9);
});

test('Content-derived shards preserve ranked results with aliases, filters and Vietnamese prefixes',()=>{
 const packs=searchCatalogue({listings:{lesson:[],listening:[],paper:[]},extracts:[]},
  name=>JSON.parse(readFileSync(new URL('../data/published/'+name+'.json',import.meta.url))));
 const parts=[];
 const router=shardCatalogue(packs,(name,groups)=>parts.push(indexLessons(groups))-1);
 const full=Object.fromEntries(Object.entries(packs).map(([name,rows])=>[name,indexLessons(rows)]));
 for(const scope of [{},{pack:'exams',tag:'ielts'},{pack:'fields',level:'B1'},{pack:'study',kinds:['course']}]){
  for(const query of ['IELTS ghép tiêu đề','toeic part5','tfng','a','z','t','thi','the','chuyen','c2','đọc','ngữ pháp','garden above','constructor','xxyyzz']){
   const selected=selectedBlocks(router,normalize(query),scope);
   const reference=scope.pack?[full[scope.pack]]:Object.values(full);
   assert.deepEqual(suggestions(selected.map(id=>parts[id]),query,scope),suggestions(reference,query,scope),query);
  }
 }
 assert.equal(selectedBlocks(router,'qzxxx',{}).length,0);
 assert.ok(selectedBlocks(router,'ielts ghep tieu de',{}).length<parts.length);
});

// Same-author second pass with keys and explanations hidden. Check the
// actual selected option, including after an accidental option reordering.
test('Sampled answers for all 28 Fieldnotes units match the published keys',()=>{
 const responses={
  reef:'B',orchard:'C',echo:'A',clay:'C',roof:'B',map:'tower',seed:'C',ink:'C',
  absence:'False',cutoff:'Yes',fronting:'could we',causes:'is associated with',near:'are',directions:'No',handover:'for',
  signals:'misleading',paraphrase:'D',collocations:'D',debate:'A',studio:'D',plots:'B',
  proof:'A',repair:'C',booth:'C',training:'D',linen:'A',ride:'B',partfive:'B'
 };
 assert.equal(notes.length,Object.keys(responses).length);
 for(const {id,body:{tasks,items}} of notes){
  const selected=responses[id.slice(11,-3)];
  if(tasks)assert.equal(tasks[2][1],selected,id);
  else{
   const q=items[items.length===3?1:2];
   assert.ok(q.keys.includes(q.options?q.options['ABCD'.indexOf(selected)]:selected),id);
  }
 }
});
