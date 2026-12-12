import {test} from 'node:test';
import assert from 'node:assert/strict';
import {verifyContext,verifyText} from '../scripts/check-context.mjs';
import {contextHistory} from '../src/context-progress.js';
import {contextRecord,contextView,matches,practice} from '../src/language-workshops.js';
import {translate} from '../src/learning-doors.js';
import {STORE_LIMITS} from '../src/storage.js';
import {startAtlasTour,rememberStop} from '../src/atlas-tour.js';
import {weekView} from '../src/companion.js';

test('every discoverable context text renders a complete exercise and preserves the original evidence',async()=>{
 const units=await verifyContext();
 assert.ok(units.length>=1080);
 for(const unit of units){
  const answer=unit.tasks.map(q=>q.key),s={unit,index:0,page:0,answer,begun:true,input:'',help:false};
  for(const [i,q] of unit.tasks.entries()){
   s.index=i;
   assert.ok(matches(q,q.choices?q.key:q.key.toUpperCase()));
   const view=practice(s,translate('vi'));
   assert.match(view,/context-proof correct/);
   assert.ok(view.includes('data-action="context-evidence"'));
   if(q.type==='sense')assert.ok(!unit.gloss.find(g=>g[0]===q.key)[1].toLowerCase().includes(q.key.toLowerCase()),unit.id+' reveals '+q.key);
  }
  const record=contextRecord(s,true);
  assert.ok(Buffer.byteLength(JSON.stringify(record))+512<STORE_LIMITS.eventBytes);
  assert.ok(record.results.every(r=>r.correct&&r.prompt&&r.evidence));
  assert.equal(record.text,undefined);
  const draft={kind:'draft',at:'2026-01-01',payload:{...record,input:'partial'}};
  const attempt={kind:'attempt',at:'2026-01-02',payload:record};
  assert.equal(contextHistory([draft]).recent.input,'partial');
  assert.equal(contextHistory([draft,attempt]).pending.size,0);
  assert.equal(contextHistory([attempt,attempt]).completed.size,1);
  const reading=contextView({...s,begun:false},[],'en');
  assert.ok(reading.includes('context-begin')&&!reading.includes('<audio'));
 }
 const broken=structuredClone(units[0]);broken.tasks[0].at=-1;
 assert.throws(()=>verifyText(broken));
 const cut=structuredClone(units.find(u=>u.tasks.some(q=>q.type==='recall')));
 const gap=cut.tasks.find(q=>q.type==='recall');
 cut.text[gap.at]='They have a lot in common — including a love of stories.';
 for(const key of ['ommon','in common —']){
  gap.key=key;
  assert.throws(()=>verifyText(cut),/whole-word gap/);
 }
});
test('time strip and tour routes remain specific to the reader and the selected language',()=>{
 for(const language of ['en','vi'])assert.equal(weekView([new Date().toISOString()],3,language).match(/<li /g)?.length,7);
 const a=startAtlasTour('a',true,'home',0),b=startAtlasTour('b',false,'home',0);
 assert.equal(a.route.length,20);
 assert.deepEqual([...new Set(b.route.map(s=>s.route))],['home','journal','help','account']);
 rememberStop('a','collection');
 const resumed=startAtlasTour('a',true,'home',0);
 assert.equal(resumed.route[resumed.index].id,'collection');
 assert.equal(startAtlasTour('b',true,'home',0).index,0);
 rememberStop('a',null);
});
