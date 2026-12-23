import test from 'node:test';
import assert from 'node:assert/strict';
import {positionCoach,tourOffset} from '../src/spotlight.js';
import {learningHome} from '../src/learning-home.js';
import {adventureLibrary} from '../src/adventure-library.js';
test('coach respects visual viewport offsets from zoom or an onscreen keyboard',()=>{
 const p=positionCoach({left:140,top:210,bottom:254},{height:120},{width:320,height:400,left:100,top:160});
 assert.ok(p.left>=112&&p.left+p.width<=408);assert.ok(p.top>=172&&p.top+120<=548);
});
test('coach stays on screen beside a small target at narrow and wide sizes',()=>{
 for(const width of [320,390,768,1280,1920])for(const top of [20,300,670]){
  const target={left:width-120,top,bottom:top+44},p=positionCoach(target,{height:150},{width,height:740});
  assert.ok(p.left>=12&&p.left+p.width<=width-12);assert.ok(p.top>=12&&p.top+150<=728);
  assert.ok(p.top>=target.bottom||p.top+150<=target.top,'Coach must not cover the highlighted action');
 }
});
test('learning destination exposes direct lessons, review and listening without a story prerequisite',()=>{
 const missions=[{mission:{id:'lesson-1',title:{en:'A simple lesson',vi:'Bài học đầu tiên'},objective:{en:'Read a short note',vi:'Đọc lời nhắn ngắn'}},unlocked:true,complete:false}];
 for(const language of ['en','vi']){
  const html=learningHome({language,level:'A1',missions,due:3});
  for(const action of ['quick-start','review','studio','study-begin','start-placement'])assert.match(html,new RegExp(`data-action="${action}"`));
  assert.doesNotMatch(html,/story-expedition|data-action="begin"|island-art/);assert.match(html,/data-id="lesson-1"/);
 }
});
test('direct study accepts any published lesson and its names cannot inject markup',()=>{
 const html=learningHome({missions:[{mission:{id:'valid',title:{en:'<script>'},objective:{en:'<b>unsafe</b>'}},unlocked:false}]});
 assert.match(html,/data-id="valid">/);assert.doesNotMatch(html,/<script>|<b>unsafe/);assert.match(html,/&lt;script&gt;/);
});
test('construction guidance can stay above a tray instead of covering other toys below',()=>{
 const target={left:1066,top:430,bottom:565};
 const p=positionCoach(target,{height:135},{width:1440,height:1000},{preferAbove:true});
 assert.ok(p.top+135<target.top);assert.ok(p.left+p.width<=1428);
});

test('tour only scrolls to the nearest clear side and leaves visible steps in place',()=>{
 assert.equal(tourOffset(75,48,215,568),0);
 assert.equal(tourOffset(475,48,215,568),0);
 assert.equal(tourOffset(800,48,215,568),292);
 assert.equal(tourOffset(-200,48,215,568),-212);
 assert.equal(tourOffset(115,64,180,320),63);
 assert.equal(tourOffset(0,600,200,320),-12);
});
