import test from 'node:test';
import assert from 'node:assert/strict';
import {academicSets} from '../src/academic-content.js';
import {academicGlosses} from '../src/academic-glosses.js';
import {examPaths,explorePapers,examPageSize,paperGuide,glossForSelection} from '../src/academic-discovery.js';

test('every ordinary edition has an actionable objective and a reachable, track-specific type',()=>{
  for(const [track,path] of Object.entries(examPaths)){
    const sets=academicSets.filter(s=>s.track===track&&!s.checkpoint);
    const discovered=new Set();
    for(const set of sets){
      const guide=paperGuide(set);
      assert.notEqual(guide.objective,set.title[0]);
      assert.ok(guide.minutes>=5);
      assert.ok(guide.types.length);
      for(const type of guide.types)assert.ok(path.types[type],set.id);
    }
    for(const type of Object.keys(path.types)){
      const first=explorePapers(track,{type});
      assert.ok(first.total>0,type);
      for(let page=0;page<first.pages;page++){
        const result=explorePapers(track,{type,page});
        assert.ok(result.items.length<=examPageSize);
        for(const set of result.items){assert.ok(paperGuide(set).types.includes(type));discovered.add(set.id);}
      }
    }
    assert.equal(discovered.size,sets.length);
  }
  assert.deepEqual(explorePapers('ielts',{type:'headings'}).items.map(s=>s.id),['repair-index-v1']);
  assert.equal(explorePapers('toeic',{type:'linked'}).total,3);
  assert.equal(explorePapers('school',{type:'forms'}).items.every(s=>paperGuide(s).standalone),true);
  assert.equal(paperGuide(academicSets.find(s=>s.id==='school-connectors-v1')).standalone,false);
});

test('catalog navigation bounds results and respects title, objective and learner history',()=>{
  const progress={seen:new Set(['roof-v1']),active:new Map([['roof-v1',{}]])};
  assert.equal(explorePapers('ielts',{status:'resume'},progress).items[0].id,'roof-v1');
  assert.equal(explorePapers('ielts',{status:'fresh',query:'garden'},progress).total,0);
  assert.equal(explorePapers('ielts',{query:'observation'},progress).items[0].id,'labels-v1');
  assert.equal(explorePapers('ielts',{query:'Matching Headings'},progress).items[0].id,'repair-index-v1');
  assert.equal(explorePapers('ielts',{page:29}).page,14);
  assert.equal(explorePapers('school',{query:'journal'}).total,0,'Reserved material stays out of assisted practice');
});

test('selection resolves complete, authored terms in supported practice only',()=>{
  const notes=academicGlosses(academicSets.find(s=>s.id==='labels-v1'));
  assert.equal(glossForSelection(' “On  alternate mornings” ',notes),0);
  assert.equal(glossForSelection('pottery.',notes),1);
  assert.equal(glossForSelection('alternate',notes),-1);
  assert.equal(glossForSelection('pottery was blue',notes),-1);
  assert.equal(glossForSelection('pottery',academicGlosses(academicSets.find(s=>s.checkpoint))),-1);
});
