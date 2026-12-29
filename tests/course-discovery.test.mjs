import test from 'node:test';
import assert from 'node:assert/strict';
import {courseUnits} from '../src/course-bank.js';
import {expressionUnits} from '../src/course-expressions.js';
import {readingBooks} from '../src/reading-books.js';
import {courseView,newCourseState} from '../src/course.js';
import {pageSlice} from '../src/lesson-shelf.js';
import {selectCourseFocus,matchesSkill} from '../src/course-discovery.js';
import {completedSentence,readingTask} from '../src/course-corrections.js';
import {readerEvidence} from '../src/course-reader-evidence.js';

test('a skill can open directly at a useful level and every published lesson is reachable within a bounded library',()=>{
  const units=[...courseUnits,...expressionUnits],state=newCourseState('learner','A1');
  selectCourseFocus(state,'reading',units);assert.equal(state.level,'B1');assert.equal(state.skill,'reading');
  for(const level of ['A1','A2','B1','B2','C1','C2']){
    state.level=level;selectCourseFocus(state,'all',units);
    const lessons=units.filter(u=>u.level===level&&matchesSkill(u,'all'));
    const first=pageSlice(lessons,0),gathered=[];
    for(let page=0;page<first.pages;page++){
      const visible=pageSlice(lessons,page);assert.ok(visible.items.length<=5);gathered.push(...visible.items);
      const html=courseView({state:{...state,lessonPage:page},language:'vi',events:[]});
      assert.ok(visible.items.every(unit=>html.includes(`data-value="${unit.id}"`)));
    }
    assert.deepEqual(gathered,lessons);
  }
});

test('each open-book correction quotes its published page, and sentence completions retain the source wording',()=>{
  for(const book of readingBooks)for(const [i] of book.checks.entries())assert.ok(readerEvidence(book,i)?.source===book.pages[readerEvidence(book,i).page]);
  const first=courseUnits[0];assert.equal(completedSentence(first.items[0]),'I am Tom.');assert.equal(completedSentence(first.items[1]),'');
});

test('an inline reading task keeps the exact original source and question together',()=>{
  const reading=courseUnits.find(u=>u.id==='course-b2-refunds-v1'),q=reading.items[0];
  const parts=readingTask(reading,q);assert.equal(parts.source+' '+parts.question,q.prompt);assert.match(parts.source,/ten days for store credit/);
  assert.equal(readingTask(courseUnits[0],courseUnits[0].items[1]),null);
});
