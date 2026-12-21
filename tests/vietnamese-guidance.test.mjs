import test from 'node:test';
import assert from 'node:assert/strict';
import {searchGuide,userGuideView} from '../src/user-guide.js';
import {units} from '../src/path-model.js';
import {pathView} from '../src/path-view.js';
import {methodFor,hintFor,explainExample,modelTranslation} from '../src/lesson-coaching.js';
import {translate,escapeText} from '../src/learning-doors.js';

test('Vietnamese help puts the task ahead of incidental partial matches, even without accents',()=>{
 for(const [query,id] of [
  ['đổi trình độ','level'],['doi trinh do','level'],['nghe viet','dictation'],
  ['thu am','aloud'],['xem lai cau sai','mistakes'],['chuyen may','sync'],['dong bo','sync'],
  ['hoc ngoai tuyen','offline'],['tắt hướng dẫn','settings'],['kiem tra tien bo','exam'],
  ['bản đồ kỹ năng','map'],['tranh nao bien mat','pictures'],['bấm giờ','rehearsal'],
  ['IELTS','ielts'],['toeic','toeic'],['toefl','toefl']
 ]){
  const article=searchGuide({query})[0];
  assert.equal(article?.id,id,query);
  const html=userGuideView({language:'vi',filter:{query,open:id}});
  assert.ok(html.includes(escapeText(article.copy[1])),id);
 }
 assert.ok(searchGuide({group:'account',query:'đồng bộ'}).every(r=>r.group==='account'));
 assert.equal(searchGuide({query:'   '}).length,searchGuide().length);
});

test('each Vietnamese path lesson has a method and a first-question clue without changing the edition',()=>{
 const vi=translate('vi'),en=translate('en');
 for(const [id,u] of units){
  const method=methodFor(u,vi),hint=hintFor(u,vi);
  for(const line of [method,hint]){
   assert.match(line,/[ăâêôơưđ]|[\u0300-\u036f]|[\u1ea0-\u1ef9]/iu,id);
   assert.equal(line.trim(),line,id);
   assert.doesNotMatch(line,/undefined|\s{2}|\s[,.!?]|\?\./,id);
  }
  // Distinguish an authored presentation from falling back to the archived version.
  const copy={...u,teach:['first','second'],hint:['first','second']};
  assert.equal(methodFor(copy,vi),method,id);
  assert.equal(hintFor(copy,vi),hint,id);
  if(id!=='ielts-intro')assert.equal(methodFor(u,en),u.teach[0],id);
  assert.equal(hintFor(u,en),u.hint[0],id);
  const state={page:'lesson',unit:id,path:u.path??'zero'};
  const render=index=>pathView({...state,index},[],u.level,[],'vi');
  const intro=render(null);
  const text=html=>html.replace(/<[^>]+>/g,'');
  assert.ok(text(intro).includes(escapeText(method)),id);
  assert.ok(text(render(0)).includes(escapeText(hint)),id);
  if(id!=='ielts-intro'){
   assert.equal(explainExample(u,en),u.why[0],id);
   assert.equal(modelTranslation(u,en),Array.isArray(u.example)?u.example[0]:u.example,id);
   assert.ok(text(intro).includes(escapeText(explainExample(u,vi))),id);
  }
  if(id==='toeic-intro'){
   assert.match(intro,/<span class="lesson-quantity">Phần 5<\/span>/);
   assert.match(intro,/<span class="lesson-quantity">Part 7<\/span>/);
  }
  if(id==='toefl-intro')assert.match(intro,/<span class="lesson-quantity">1–6<\/span>/);
  assert.doesNotMatch(render(1),/class="path-clue"/,id);
 }
});
