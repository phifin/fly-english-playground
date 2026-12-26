import {test} from 'node:test';
import assert from 'node:assert/strict';
import {academicView} from '../src/academic.js';
import {examPaths} from '../src/academic-discovery.js';
import {units} from '../src/path-model.js';
import {pathView} from '../src/path-view.js';
import {visitPath} from '../src/path-session.js';

const first={ielts:'claims',toeic:'sentences',toefl:'daily',school:'forms'};
for (const [track,{types}] of Object.entries(examPaths)) {
  const shelf=(catalog,language='vi')=>academicView({language,events:[],state:{track,catalog}});
  test(track+' offers the existing overview first and permits direct practice',async()=>{
    const unit=track+'-intro';
    for (const [language,learn,practise] of [['vi','Học từ đầu','Làm bài ngay'],['en','Start from the basics','Start practice']]){
      const html=shelf({},language);
      assert.ok(html.indexOf(learn)>0&&html.indexOf(learn)<html.indexOf(practise));
      assert.ok(html.indexOf(practise)<html.indexOf('class="exam-library"'));
      assert.ok(html.includes('data-exam-lesson data-value="'+unit+'"'));
    }
    const writes=[];
    const entry={owner:'learner',page:'program',path:track,examEntry:{unit,catalog:{}}};
    const ctx={events:[],level:'A1',history:[],write:(_,payload)=>writes.push(payload)};
    const state=await visitPath(entry,'path-unit',{dataset:{value:unit}},ctx);
    const view=pathView(state,[],'A1',[],'vi');
    assert.match(view,/data-exam-next/);
    assert.ok(view.includes('data-action="path-unit" data-value="'+track+'-'+first[track]+'"'));
    assert.deepEqual(writes,[{experience:'path-study-v1',unit}]);
  });
  test(track+' routes each question type to its own model and back to matching practice',()=>{
    for(const type of Object.keys(types)){
      const unit=track+'-'+type,catalog={type};
      assert.equal(units.get(unit)?.paper,type);
      assert.ok(shelf(catalog).includes('data-exam-lesson data-value="'+unit+'"'));
      const from={examEntry:{unit,catalog}};
      const lesson=pathView({page:'lesson',path:track,unit,from},[],'A2',[],'en');
      assert.ok(lesson.includes('data-action="path-paper" data-value="'+type+'"'));
      assert.match(lesson,/data-action="path-begin" data-value="0"/);
      assert.doesNotMatch(lesson,/data-action="academic-start"/);
    }
  });
}
