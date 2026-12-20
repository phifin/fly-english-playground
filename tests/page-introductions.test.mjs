import assert from 'node:assert/strict';
import test from 'node:test';
import {introductionKey,pageIntroductions} from '../src/page-introductions.js';

function local(){
 const store=new Map();
 return {getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value),removeItem:key=>store.delete(key)};
}
test('a tour belongs to a section, never an individual learner answer or search',()=>{
 assert.equal(introductionKey('home'),null);
 assert.equal(introductionKey('memory'),'memory');
 const path=extra=>introductionKey('path-room',extra);
 assert.equal(path({page:'books',query:'apples'}),path({page:'books',query:'family'}));
 assert.notEqual(path({page:'overview'}),path({page:'program'}));
 assert.notEqual(path({page:'fields'}),path({page:'fields',drills:[]}));
 for(const state of [{page:'lesson'},{page:'books',study:{}},{round:{}},{field:{}},{failure:true},{trackKey:'exam'}])assert.equal(path(state),null);
});
test('a displayed or manually requested introduction is remembered for just that learner',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const db=local(),visits=pageIntroductions(()=>db),shown=[];
 function enter(owner,scope,session=visits){
  session.enter(owner,scope);
  session.offer(()=>shown.push([owner,scope]));
  t.mock.timers.tick(900);
 }
 enter('a','study');
 enter('a','account');
 enter('a','study',pageIntroductions(()=>db));
 enter('b','study');
 visits.enter('b','help');
 visits.remember();
 enter('b','help');
 visits.forget('a');
 enter('a','study');
 assert.deepEqual(shown,[['a','study'],['a','account'],['b','study'],['a','study']]);
});
test('interaction and history stay quiet through redraws, navigation cancels stale offers',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const db=local(),visits=pageIntroductions(()=>db);
 const seen=[];
 function open(name,back=false){
  visits.enter('a',name,back);
  visits.offer(()=>seen.push(name));
 }
 open('first');t.mock.timers.tick(400);
 open('second');visits.quiet();open('second');t.mock.timers.tick(900);
 open('third',true);open('third');t.mock.timers.tick(900);
 open('leaving');visits.enter(null,null);t.mock.timers.tick(900);
 assert.deepEqual(seen,[]);
 open('first');t.mock.timers.tick(900);
 open('second');t.mock.timers.tick(900);
 assert.deepEqual(seen,['first','second']);
});
test('failed display is retryable and disabling tours does not erase prior views',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const db=local(),visits=pageIntroductions(()=>db);
 const seen=[];
 function visit(id,topic,visible=true){
  visits.enter(id,topic);visits.offer(()=>visible&&seen.push(topic));
  t.mock.timers.tick(900);
 }
 visit('a','help',false);
 visit('a','learning');
 visits.setEnabled('a',false);
 visit('a','help');
 visit('b','account');
 visits.setEnabled('a',true);
 visit('a','help');
 visit('a','learning');
 assert.deepEqual(seen,['learning','account','help']);
});
test('storage denial or quota errors keep a working preference for this tab',()=>{
 const db=local();
 db.setItem('atlas-page-tours-v1:a','{"enabled":true,"seen":[]}');
 db.setItem=()=>{throw new Error('full');};
 for(const access of [()=>db,()=>{throw new Error('blocked');}]){
  const visits=pageIntroductions(access);
  visits.setEnabled('a',false);
  assert.equal(visits.enabled('a'),false);
  assert.equal(visits.enabled('b'),true);
  visits.forget('a');
  assert.equal(visits.enabled('a'),true);
 }
});
