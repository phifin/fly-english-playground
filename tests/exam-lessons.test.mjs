import {test} from 'node:test';
import assert from 'node:assert/strict';
import {academicView} from '../src/academic.js';
import {examPaths} from '../src/academic-discovery.js';
import {units} from '../src/path-model.js';
import {pathView} from '../src/path-view.js';
import {visitPath} from '../src/path-session.js';

test('every opening and worked example has its own illustration, distinct from all method symbols',()=>{
  const scenes=new Set(),featured=new Set(),methods=new Set();
  for(const [track,{types}] of Object.entries(examPaths)){
    const render=events=>{
      const html=academicView({language:'vi',events,state:{track}});
      const panel=html.split('id="panel-exam-'+track+'-lessons">')[1].split('id="panel-exam-'+track+'-practice"')[0];
      scenes.add(html.match(/atlas-scenes\/atlas-(\w+)\.webp/)[1]);
      return [...panel.matchAll(/data-stamp="(\w+)"/g)].map(m=>m[1]);
    };
    const [intro,...icons]=render([]);
    featured.add(intro);
    assert.equal(icons.length,Object.keys(types).length);
    for(const name of icons)methods.add(name);
    for(const type of Object.keys(types)){
      const [example,...shelf]=render([{id:'visit',at:'2026-11-01T00:00:00Z',kind:'mission',
        payload:{experience:'path-study-v1',unit:track+'-'+type}}]);
      assert.deepEqual(shelf,icons);
      if(type==='claims')assert.equal(example,'rain');
      featured.add(example);
    }
  }
  const count=Object.values(examPaths).reduce((n,path)=>n+Object.keys(path.types).length,0);
  assert.equal(scenes.size,Object.keys(examPaths).length);
  assert.equal(methods.size,count);
  assert.equal(featured.size,count+scenes.size);
  assert.equal(new Set([...methods,...featured]).size,count*2+scenes.size);
});

const first={ielts:'claims',toeic:'sentences',toefl:'daily',school:'forms'};
for (const [track,{types}] of Object.entries(examPaths)) {
  const shelf=(catalog,language='vi')=>academicView({language,events:[],state:{track,catalog}});
  test(track+' offers the existing overview first and permits direct practice',async()=>{
    const unit=track+'-intro';
    for (const [language,learn,practise] of [['vi','Học từ đầu','Làm bài ngay'],['en','Start from the basics','Start practice']]){
      const html=shelf({},language);
      assert.ok(html.includes('id="panel-exam-'+track+'-lessons">'));
      assert.ok(html.includes('id="panel-exam-'+track+'-practice" hidden>'));
      assert.equal((html.match(/id="lesson-/g)||[]).length,Object.keys(types).length);
      assert.match(html,/data-action="path-open" data-value="zero"/);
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
      const filtered=shelf(catalog);
      assert.ok(filtered.includes('id="panel-exam-'+track+'-practice">'));
      assert.ok(filtered.split('id="panel-exam-'+track+'-practice">')[1].includes('data-exam-lesson data-value="'+unit+'"'));
      const from={examEntry:{unit,catalog}};
      const lesson=pathView({page:'lesson',path:track,unit,from},[],'A2',[],'en');
      assert.ok(lesson.includes('data-action="path-paper" data-value="'+type+'"'));
      assert.match(lesson,/data-action="path-begin" data-value="0"/);
      assert.doesNotMatch(lesson,/data-action="academic-start"/);
    }
  });
}

test('an exam draft and a pending lesson have separate resume controls and never replace each other',async()=>{
  const events=[];
  const record=(experience,data,kind='mission')=>events.push({id:'e'+events.length,at:new Date(events.length*1000).toISOString(),kind,payload:{experience,...data}});
  const paper={setId:'roof-v1',sessionId:'first'};
  record('academic-open-v1',paper);
  record('academic-draft-v1',{...paper,activityId:'academic-paper:roof-v1',answers:['unsure','','','','']},'draft');
  const view=()=>academicView({state:{track:'ielts'},language:'vi',events}).split('id="panel-exam-ielts-lessons">')[1].split('id="panel-exam-ielts-practice"')[0];
  assert.match(view(),/Học từ đầu/);
  assert.match(view(),/exam-resume-link[\s\S]*data-value="roof-v1"/);
  const unit='ielts-claims';
  record('path-study-v1',{unit:'ielts-intro'});
  assert.match(view(),/Học cách làm/);
  record('path-study-v1',{unit});
  const question={unit,index:1,turn:'pending'};
  record('path-open-v1',question);
  assert.match(view(),/data-resume-lesson>Học tiếp câu 2/);
  const button={dataset:{value:unit},hasAttribute:name=>name==='data-resume-lesson'};
  const ctx={events,history:[],level:'A1',write:()=>assert.fail('Resume cannot start a new attempt')};
  const resumed=await visitPath({page:'program',path:'ielts'},'path-unit',button,ctx);
  assert.equal(resumed.turn,question.turn);
  assert.equal(resumed.index,question.index);
  assert.equal(resumed.resumed,true);
  record('path-answer-v1',{...question,answer:1});
  assert.doesNotMatch(view(),/data-resume-lesson/);
  assert.match(view(),/Học tiếp/);
  assert.match(view(),/exam-resume-link/);
});
