import test from 'node:test';
import assert from 'node:assert/strict';
import {guideText,plainGuide} from '../src/guide-text.js';
import {guideStep} from '../src/guide-step.js';
import {guideView} from '../src/first-steps-view.js';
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
  const plain=html.replaceAll(/<strong class="guide-focus">([^<]+)<\/strong>/g,'$1').replaceAll('</p><p>','\n');
  assert.ok(plain.includes(escapeText(article.copy[1])),id);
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

test('Guidance marks only authored cues and preserves plain, searchable text in both languages',()=>{
 const marked='Choose **A & <B>** or “go”.';
 assert.equal(plainGuide(marked),'Choose A & <B> or “go”.');
 assert.equal(guideText(marked),'Choose <strong class="guide-focus">A &amp; &lt;B&gt;</strong> or “go”.');
 for(const [index,language] of ['en','vi'].entries()){
  const rows=searchGuide();
  const pages=Array.from({length:Math.ceil(rows.length/7)},(_,page)=>userGuideView({language,filter:{page}})).join('');
  assert.doesNotMatch(pages,/\*\*/);
  for(const row of rows){
   const article=pages.split('data-help-article="'+row.id+'"')[1].split('</details>')[0];
   for(const [text,part] of [[row.title[index],'summary'],[row.copy[index],'user-guide-answer']]){
    assert.doesNotMatch(text,/\*\*/);
    const body=article.split(part)[1];
    const plain=body.replaceAll('</p><p>','\n').replaceAll(/<[^>]+>/g,'');
    assert.ok(plain.includes(escapeText(text)),row.id);
   }
   if(row.example)assert.ok(article.includes('translate="no">'+escapeText(row.example)+'</p>'),row.id);
  }
 }
 const exam=userGuideView({language:'vi',filter:{query:'luyen tap hay kiem tra'}});
 assert.match(exam,/<strong class="guide-focus">Luyện tập<\/strong> hay <strong class="guide-focus">Kiểm tra<\/strong>/);
 const ielts=userGuideView({language:'vi',filter:{query:'IELTS'}});
 assert.match(ielts,/<strong class="guide-focus">Học theo dạng câu hỏi<\/strong>/);
 assert.doesNotMatch(ielts,/<strong[^>]*>(True|False|Not Given)<\/strong>/);
});

test('Nim names the actual action for each mode and never formats a request as instructions',()=>{
 for(const [kids,label] of [[true,'Thử nào'],[false,'Kiểm tra']]){
  const step=guideStep({topic:'choice',answer:'any',kids});
  const html=guideView({topic:'choice',language:'vi',step,request:'**example** <i>'});
  assert.ok(html.includes('<strong class="guide-focus">'+label+'</strong>'));
  assert.ok(html.includes('**example** &lt;i&gt;'));
 }
});
