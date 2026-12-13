import test from 'node:test';
import assert from 'node:assert/strict';
import {ieltsExtracts,ieltsChecks} from '../src/academic-bank-ielts-extracts.js';
import {schoolExtracts,schoolChecks} from '../src/academic-bank-school-extracts.js';
import {toeflExtracts,toeflChecks} from '../src/academic-bank-toefl-extracts.js';
import {toeicExtracts,toeicChecks} from '../src/academic-bank-toeic-extracts.js';
import {academicResult,academicView,lookupSet} from '../src/academic.js';
import {academicCorrection} from '../src/academic-review-evidence.js';
import {explorePapers} from '../src/academic-discovery.js';

const editions=[...ieltsExtracts,...ieltsChecks,...schoolExtracts,...schoolChecks,
 ...toeicExtracts,...toeicChecks,...toeflExtracts,...toeflChecks];

test('each new paper restores its distinct edited source, including all adjacent gaps and document boundaries',()=>{
 const sources=new Set(),readings=new Set();
 for(const edition of editions){
  const set=lookupSet(edition.id);
  assert.match(set.id,/^[a-z0-9-]+-v\d+$/);
  assert.equal(set.items.length,set.count);
  const originals=edition.extracts??[edition];
  assert.equal(set.docs.length,originals.length);
  let n=0;
  originals.forEach((original,index)=>{
   const id=original.source.join('/');
   assert.ok(!sources.has(id)&&!readings.has(original.text),id);
   sources.add(id);readings.add(original.text);
   const source=set.sources[index];
   assert.match(source.url,/^https:\/\/github\.com\/openstax\/osbooks-[a-z-]+\/blob\/[a-f0-9]{40}\/modules\/m\d+\/index\.cnxml$/);
   assert.equal(source.module,original.source[1]);
   assert.equal(source.paragraph,original.source[2]);
   assert.ok(original.text.split(/\s+/u).length>=40,id);
   const restored=set.docs[index].replace(/\[(\d+)\](?: ([a-z]+)(_+))?/g,(_,position,stem='',blanks)=>{
    const q=set.items[n],answer=q.keys[0];
    assert.equal(++n,Number(position),id);
    assert.equal(q.doc,index,id);
    if(set.track==='toefl'){
     assert.equal(answer.length,blanks.length,id);
     assert.ok(q.prompt.includes(stem+blanks));
    }
    if(set.track==='school'){
     assert.ok(q.prompt.includes('('+answer.length+' letters)'));
     assert.notEqual(q.prompt.match(/from ([A-Z]+) /)[1],answer.toUpperCase());
    }
    if(set.track==='toeic')assert.equal(q.options.length,4);
    return stem+answer;
   });
   assert.equal(restored,original.text,id);
  });
  if(set.track!=='ielts')assert.equal(n,set.count);
  const answers=set.items.map((q,i)=>{
   const key=q.keys[0],a=academicCorrection(set,i,key);
   assert.ok(q.why.every(line=>line.length>=8),set.id);
   assert.equal(a.excerpts[0].doc,q.doc);
   if(set.track==='ielts'){
    if(q.skill==='detail')assert.ok(a.excerpts[0].text.toLowerCase().includes(key.toLowerCase()),set.id);
    else assert.ok(['support','contradiction','unstated'].includes(a.kind));
   }else{
    const highlighted=a.excerpts[0].parts.find(segment=>segment.focus);
    assert.ok(highlighted.text.endsWith(key),set.id);
    assert.ok(originals[q.doc].text.includes(highlighted.text),set.id);
   }
   return key;
  });
  assert.equal(academicResult({experience:'academic-practice-v1',setId:set.id,answers}).score,set.count);
  const active=academicView({state:{set:set.id,answers:[]},events:[],language:'vi'});
  assert.match(active,/OpenStax/);assert.match(active,/CC BY 4.0/);
  assert.doesNotMatch(active,/github.com\/openstax/,'Hide links to full answer texts until submission');
  if(set.checkpoint){
   assert.ok(set.items.every(q=>q.prompt.startsWith('Extract '+(q.doc+1)+' · ')));
   const track=academicView({state:{track:set.track},events:[],language:'vi'});
   assert.ok(track.includes('data-action="academic-timed" data-value="'+(set.supersededBy??set.id)+'"'));
   assert.equal(explorePapers(set.track,{query:set.title[0]}).items.find(x=>x.id===set.id),undefined);
  }
 }
});

test('completion, errors and short practice filters apply to the latest attempt without exposing a checkpoint',()=>{
 const first=lookupSet(toeicExtracts[0].id),set=lookupSet(first.supersededBy??first.id);
 const history=[{result:{set,correct:[false,true,true,true]}}];
 for(const status of ['completed','retry'])assert.deepEqual(explorePapers(set.track,{status},{history}).items,[set]);
 history.unshift({result:{set,correct:[true,true,true,true]}});
 assert.equal(explorePapers(set.track,{status:'retry'},{history}).total,0);
 assert.ok(explorePapers(set.track,{status:'quick'}).items.every(s=>!s.checkpoint));
});
