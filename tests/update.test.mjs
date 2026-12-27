import {test} from 'node:test';
import assert from 'node:assert/strict';
import {releaseGate} from '../src/offline.js';

test('updates wait for a boundary, block once, persist before activation, recover and reload once',async t=>{
 const old=globalThis.document;
 globalThis.document=new EventTarget();
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document;});
 let paused=false,accept,opens=0,reloads=0,saves=0,attempts=0;
 const notices=[];
 const gate=releaseGate({
  canPause:()=>paused,t:en=>en,
  showDialog:(_,action)=>{opens++;accept=action;return message=>notices.push(message);},
  flush:async()=>{if(++saves===1)throw Error('storage');},
  reload:()=>reloads++
 });
 const update={activate:async()=>{
  assert(saves>=2);
  if(++attempts===1)return 'busy';
  if(attempts===2)throw Error('network');
  return 'activating';
 }};
 gate.offer(update);
 assert.equal(gate.locked(),false);
 assert.equal(await gate.readyToActivate(),false);
 paused=true;
 gate.check();
 gate.offer(update);
 assert.equal(gate.locked(),true);
 assert.equal(opens,1);
 await accept();
 assert.equal(attempts,0);
 assert.match(notices.at(-1),/Saving failed/);
 await accept();
 assert.match(notices.at(-1),/other Atlas tabs/);
 await accept();
 assert.match(notices.at(-1),/Could not update/);
 await accept();
 assert.equal(reloads,0);
 assert.equal(await gate.readyToActivate(),true);
 assert.equal(saves,2,'Ready tabs reuse the completed write until reload');
 gate.offer({activated:true});
 gate.offer({activated:true});
 assert.equal(reloads,1);
});

test('an activation observed during a task waits for a safe page before reloading',t=>{
 const old=globalThis.document;
 globalThis.document=new EventTarget();
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document;});
 let inPaper=true,reloads=0;
 const gate=releaseGate({canPause:()=>!inPaper,showDialog:assert.fail,flush:assert.fail,reload:()=>reloads++});
 gate.offer({activated:true});
 assert.equal(reloads,0);
 inPaper=false;
 gate.check();
 gate.check();
 assert.equal(reloads,1);
});
