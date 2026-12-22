import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {searchCatalogue} from '../scripts/search-catalogue.mjs';
import {indexLessons,suggestions} from '../src/search-index.js';
import {matchingPapers} from '../src/academic-discovery.js';
import {retiredFields} from '../src/field-library.js';

const read=name=>JSON.parse(readFileSync(new URL('../data/published/'+name+'.json',import.meta.url)));
const sample={id:'new-id',active:true,title:['A new orchard','Vườn cây mới'],level:'B1',paths:[],skills:[],
 summary:{track:'ielts',types:['headings'],objective:'Explore a garden'},body:{keys:['PRIVATE-ANSWER']}};
const publication={listings:{lesson:[],listening:[],paper:[sample,{...sample,id:'held',active:false},{...sample,id:'reserved',summary:{checkpoint:true}}]},extracts:[]};
const packs=searchCatalogue(publication,read);
const indexes=Object.values(packs).map(indexLessons);
const find=(q,scope)=>suggestions(indexes,q,scope);

test('published metadata brings in new practice titles without manual entries or assessment content',()=>{
 const data=JSON.stringify(packs.exams);
 assert.ok(!data.includes('PRIVATE-ANSWER'));
 const papers=packs.exams.filter(g=>g.kind==='paper').flatMap(g=>g.rows.map(r=>r[0]));
 assert.ok(papers.includes('new-id'));
 for(const id of ['reserved','held'])assert.ok(!papers.includes(id));
 for(const row of matchingPapers('ielts'))assert.ok(papers.includes(row.id));
 assert.equal(find('vuon cay moi')[0].id,'new-id');
 assert.equal(find('IELTS orch')[0].id,'new-id');
 const replacement={...sample,title:['A revised orchard','Vườn cây đã sửa']};
 const revised=indexLessons(searchCatalogue({...publication,listings:{...publication.listings,paper:[replacement]}},read).exams);
 assert.equal(suggestions([revised],'vuon cay moi').length,0);
 assert.equal(suggestions([revised],'vuon cay da sua')[0].id,'new-id');
});
test('exam intent and bilingual prefixes outrank related lessons and keep each exam separate',()=>{
 for(const [term,id] of [['ielts ghep tieu đ','headings'],['ielts tfng','claims'],['toeic PART5','sentences'],
  ['Toefl complete','letters'],['thi chuyên viết lại câu','transforms'],['TOEIC phần 6','texts']]){
  assert.equal(find(term)[0]?.id,id,term);
 }
 assert.deepEqual(find('toeic part 7').slice(0,2).map(r=>r.id).sort(),['linked','single']);
 const scope={tag:'ielts',kinds:['paper','type'],ids:['new-id'],types:['headings']};
 assert.deepEqual(find('ghep tieu de',scope).map(r=>r.id),['headings','new-id']);
 assert.equal(find('part 7',scope).length,0);
 assert.equal(find('garden',{...scope,ids:[]}).length,0);
 assert.equal(matchingPapers('ielts',{paper:'roof-v1'}).length,1);
 assert.equal(matchingPapers('toeic',{paper:'roof-v1'}).length,0);
});
test('bounded suggestions filter by the selected shelf and exclude retired sets',()=>{
 assert.equal(find('  ').length,0);
 assert.equal(find('qzxqzxyz').length,0);
 assert.equal(find('a').length,7);
 assert.deepEqual(find('a'),find('a'));
 assert.equal(find('ke chuyen cuoi tuan',{kinds:['course'],level:'A2'})[0].title[1],'Kể chuyện cuối tuần');
 assert.ok(find('the',{kinds:['field'],tag:'words',level:'A2'}).every(r=>r.level==='A2'&&r.tag==='words'&&r.kind==='field'));
 assert.ok(packs.fields.flatMap(g=>g.rows).every(([id])=>!retiredFields.has(id)));
});

test('every prefix must belong to the same record, even when all exist separately',()=>{
 const index=indexLessons([{kind:'course',tag:'',label:['Lessons','Bài học'],terms:'',
  rows:[['tea','Morning tea'],['school','A new classroom']]}]);
 assert.deepEqual(suggestions([index],'morning class'),[]);
 assert.deepEqual(suggestions([index],'new tea'),[]);
 assert.deepEqual(suggestions([index],'new class').map(r=>r.id),['school']);
});
