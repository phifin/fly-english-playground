import test from 'node:test';
import assert from 'node:assert/strict';
import {english,helpButton,escapeText,markupButton,selectOption,textButton,translate} from '../src/ui.js';
import {lessonIndex,lessonMatcher} from '../src/lesson-search.js';

test('Shared controls keep authored markup separate from lesson and learner text',()=>{
 const text=`"Mi" & O'Neil <span>`,encoded='&quot;Mi&quot; &amp; O&#39;Neil &lt;span&gt;';
 assert.equal(escapeText(text),encoded);
 assert.equal(escapeText(0),'0');
 assert.equal(escapeText(null),'');
 assert.ok(helpButton(text,text).includes(`data-explanation="${encoded}"`));
 assert.equal(english(text),`<span lang="en" translate="no">${encoded}</span>`);
 const control=textButton(text,'open',text,'primary','aria-pressed="true"','<svg></svg>');
 assert.equal(control,markupButton('<svg></svg>'+encoded,'open',`data-value="${encoded}" aria-pressed="true"`,'primary'));
 assert.equal(selectOption(text,text,text,true),`<option value="${encoded}" selected lang="en" translate="no">${encoded}</option>`);
 assert.equal(translate('vi')('Start','Bắt đầu'),'Bắt đầu');
 assert.equal(translate('en')('Start','Bắt đầu'),'Start');
});

test('Search indexes each immutable edition once even when another edition has the same id',()=>{
 let reads=0;
 const index=lessonIndex(row=>{reads++;return row.title;});
 const old={id:1,title:['Directions','Đường đi']};
 assert.equal(reads,0);
 assert.ok(lessonMatcher('duong di')(index(old)));
 assert.ok(lessonMatcher('directions')(index(old)));
 assert.equal(reads,1);
 assert.equal(lessonMatcher('duong')(index({...old,title:['Weather','Thời tiết']})),false);
 assert.equal(reads,2);
});
