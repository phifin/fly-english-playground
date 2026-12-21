import {foldTerms,lessonMatcher,collectionSearch} from './lesson-search.js';
import {contextHistory,contextExperience,contextId} from './context-progress.js';
import {guideArt} from './guide-art.js';
import {assess,solution} from './learning.js';
import {escapeText as esc,translate} from './learning-doors.js';
import {readingProgress,vocabularyProgress} from './reading-progress.js';
import {weekView,learningGoal,planLine} from './companion.js';
import {observedStudySeconds} from './study-time.js';

const related=[
 ['a1-read-place-clues','a1-find-a-place-in-a-short-note'],['a1-match-object-and-place','a1-match-things-to-locations'],
 ['a1-there-be-singular','a1-there-are-with-plural-nouns'],['a1-follow-simple-route','a1-follow-three-simple-directions'],
 ['a1-identify-a-personal-choice','a1-find-a-stated-personal-choice'],['a1-follow-a-simple-making-sequence','a1-order-steps-from-sequence-words'],
 ['b1-form-a-purpose-phrase-before-an-infinitive','b1-use-an-infinitive-of-purpose'],['b1-match-actions-to-stated-purposes','b1-connect-choices-and-purposes'],
 ['b2-backshift-reported-present-continuous','b2-backshift-a-present-continuous-report'],
 ['c2-match-pragmatic-functions-to-wording','c2-match-pragmatic-force-to-phrasing','c2-distinguish-pragmatic-effects-of-editorial-phrases'],
 ['c2-organise-evidence-with-a-qualified-conclusion','c2-order-independent-evidence-before-a-limited-inference']
];
const button=(action,label,value='',id='')=>'<button type="button" data-action="'+action+'" data-value="'+esc(value)+'" data-id="'+esc(id)+'">'+esc(label)+'</button>';
function shownAnswer(a,value){
 if(a.type==='choice')return a.options.find(o=>o.id===value)?.text??'';
 if(a.type==='order')return value.map(id=>a.tokens.find(t=>t.id===id)?.text).join(' ');
 if(a.type==='match')return a.pairs.map(p=>p.left+' → '+(a.pairs.find(right=>right.id===value[p.id])?.right??'')).join(' · ');
 return String(value);
}
function addMiss(map,key,info,correct){
 const prior=map.get(key);
 if(!correct)map.set(key,{...info,misses:(prior?.misses??0)+1,resolved:false});
 else if(prior){prior.resolved=true;prior.lastSupported=info.supported;}
}
export function learningEvidence({events,progress,activities,course,academic,checks,studio,language='en',now=Date.now()}){
 const t=translate(language),misses=new Map(),topics=new Map(),dates=[],courseUnits=new Set(),examRecords=academic?.academicHistory(events)??[];
 const topic=(id,name)=>{if(!topics.has(id))topics.set(id,{name,seen:new Set(),independent:new Set(),spaced:new Set()});return topics.get(id);};
 const text=a=>a?.[language]??a?.en??'';
 const pair=a=>a?.[language==='vi'?1:0]??a?.[0]??'';
 // A journal records participation even when an old edition is offline or
 // retired. Its answer flags are never converted to mastery or a level.
 const completedBooks=new Map();
 const sorted=[...events].sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id));
 const familiarity=new Set(sorted.flatMap(e=>e.kind==='placement'?(e.payload?.responses??[]).map?.(r=>r?.activityId)??[]:[]));
 for(const e of sorted){
  const p=e.payload??{},date=e.at;
  if((e.kind==='mission'&&p.experience==='path-answer-v1'&&[1,2,3].includes(p.answer))||
    (e.kind==='attempt'&&p.experience==='focus-v1'&&Array.isArray(p.answer)&&p.answer.length===10)||
    (e.kind==='attempt'&&p.experience==='field-study-v1'&&Array.isArray(p.answer)&&p.answer.length===5))dates.push(date);
  if(['draft','support','attempt'].includes(e.kind)&&activities.has(p.activityId))familiarity.add(p.activityId);
  if(e.kind==='attempt'&&p.experience===contextExperience&&contextId(p.unit)&&Array.isArray(p.results)&&Array.isArray(p.answer)){
   dates.push(date);
   p.results.slice(0,8).forEach((q,i)=>{
    if(typeof q?.correct!=='boolean')return;
    addMiss(misses,'context:'+p.unit+':'+i,{kind:'context',ref:p.unit,index:i,at:date,name:p.title,prompt:q.prompt,answer:p.answer[i],key:q.key,why:q.evidence,supported:true},q.correct);
   });
  }
  if(e.kind==='attempt'){
   const a=activities.get(p.activityId);if(!a)continue;
   let result;try{result=assess(a,p.answer);}catch{continue;}
   if(!result.complete)continue;
   dates.push(date);if(!result.automatic)continue;
   const row=topic(a.skill,a.skill==='reading'?t('Guided reading','Đọc theo hướng dẫn'):t('Grammar and sentence use','Ngữ pháp và cách dùng câu'));
   row.seen.add(a.id);if(progress.records[a.id]?.independent)row.independent.add(a.id);
   if(progress.records[a.id]?.streak>=3)row.spaced.add(a.id);
   addMiss(misses,'guided:'+a.id,{kind:'guided',ref:a.id,at:date,name:a.focus.replace(/^[a-z]\d-/,'').replaceAll('-',' '),prompt:a.prompt,answer:shownAnswer(a,p.answer),key:solution(a),why:text(a.explanation),supported:p.supported,activity:a},result.correct);
  }
  if(e.kind!=='mission')continue;
  if(p.experience==='book-study-v1'&&p.finished===true&&typeof p.unit==='string'&&p.activityId==='book:'+p.unit&&
    ['lesson','listening','extract'].includes(p.kind)&&Number.isInteger(p.index)&&Array.isArray(p.answers)&&
    p.answers.length===p.index+1&&p.answers.length>0&&p.answers.length<=32&&p.answers.every(a=>
      Array.isArray(a)&&a.length===3&&typeof a[0]==='string'&&a[0].length<=220&&typeof a[1]==='boolean'&&typeof a[2]==='boolean')){
   dates.push(date);
   completedBooks.set(p.unit,p.answers);
  }
  if(p.experience==='course-session-v1'){
   const r=course?.courseResult(p);if(!r)continue;dates.push(date);courseUnits.add(r.unit.id);
   const id=r.unit.kind,row=topic('course-'+id,({grammar:t('Lesson grammar','Ngữ pháp trong bài'),reading:t('Lesson reading','Đọc hiểu trong bài'),communication:t('Everyday communication','Giao tiếp hằng ngày'),listening:t('Listening questions','Câu hỏi nghe hiểu'),expressions:t('Words and expressions','Từ và cụm từ'),expression:t('Words and expressions','Từ và cụm từ')})[id]??t('Everyday language use','Cách dùng tiếng Anh hằng ngày'));
   r.indices.forEach((i,n)=>{
    const q=r.unit.items[i],key=r.unit.id+':'+i;row.seen.add(key);
    addMiss(misses,'course:'+key,{kind:'course',ref:r.unit.id,index:i,at:date,name:pair(r.unit.title),prompt:q.prompt,answer:r.answers[n],key:q.keys[0],why:pair(q.why),supported:r.supported},r.correct[n]);
   });
  }

 }
 if(courseUnits.size){
  const records=course.courseProgress(events,now).records;
  for(const [id,row] of topics)if(id.startsWith('course-'))for(const key of row.seen){const r=records.get(key);if(r?.ok&&!r.supported&&r.streak>0)row.independent.add(key);if(r?.streak>=3)row.spaced.add(key);}
 }
 for(const row of [...examRecords].reverse()){
  dates.push(row.at);
  const {set,answers,correct}=row.result;
  if(set.supersededBy)continue;
  set.items.forEach((q,i)=>answers[i]?.trim()&&addMiss(misses,'exam:'+set.id+':'+i,{kind:'exam',ref:row.id,index:i,at:row.at,name:set.title[0],prompt:q.prompt,answer:answers[i],key:q.keys[0],why:q.why?.[0]??'',supported:row.evidence==='supported'},correct[i]));
 }
 const conversations=studio?[...studio.completedDialogues(events)]:[];
 const dictations=studio?[...studio.dictationHistory(events).last.values()]:[];
 const storyQuestions=studio?studio.narrations.reduce((n,story)=>n+studio.storyAnswers(events,story).size,0):0;
 for(const e of studio?.studioStudyEvents(events)??[]){
  dates.push(e.at);
  const p=e.payload;
  if(p.experience==='studio-story-v1'){
   const story=studio.storyFor(p.storyId),q=story.questions[p.index];
   addMiss(misses,'narration:'+story.id+':'+p.index,{kind:'story',ref:story.id,at:e.at,name:story.title,prompt:q.prompt,answer:q.options[p.choice],key:q.options[q.key],why:q.why,supported:true},p.choice===q.key);
  }
  if(p.experience==='studio-dictation-v1'){
   const clip=studio.recordingFor(p.clipId);
   addMiss(misses,'dictation:'+clip.id,{kind:'dictation',ref:clip.id,at:e.at,name:pair(clip.label),prompt:t('Write the words you heard.','Viết lại những từ bạn đã nghe.'),answer:p.answer,key:clip.script,why:pair(clip.tip),supported:p.transcriptUsed},p.correct);
  }
 }
 const books=readingProgress(events),words=vocabularyProgress(events,now);
 for(const r of course?.readingChecks?.(events)??[]){
  dates.push(r.at);
  r.book.checks.forEach((q,i)=>addMiss(misses,'reader:'+r.book.id+':'+i,{kind:'reader',ref:r.book.id,at:r.at,name:r.book.title,prompt:q.prompt,answer:r.answers[i],key:q.options[q.key],why:q.why,supported:true},r.correct[i]));
 }
 for(const e of sorted){
  const p=e.payload;
  if(e.kind!=='mission')continue;
  if(p?.experience==='word-collection-v1'&&p.action==='recall'&&typeof p.answer==='string'&&words.cards.has(String(p.term).toLowerCase())&&(p.shown===true||p.answer.trim()))dates.push(e.at);
  if(p?.experience==='reading-place-v1'&&books.books.has(p.book)&&Number.isInteger(p.section)&&(p.section>0||p.finished===true))dates.push(e.at);
  if(p?.experience==='little-play-v1'&&Array.isArray(p.session?.deck)&&p.session.deck.length>=3&&p.session.index===p.session.deck.length)dates.push(e.at);
 }
 const checksDone=checks?[...checks.checkHistory(events).sessions.values()].filter(r=>r.done).sort((a,b)=>a.at.localeCompare(b.at)):[];
 for(const r of checksDone){
  dates.push(r.at);
  if(checks.checkForms&&!checks.checkForms.has(r.form.id))continue;
  r.form.items.forEach((q,i)=>addMiss(misses,'check:'+r.form.id+':'+i,{kind:'check',ref:r.session,at:r.at,name:r.form.level+' · '+t('Reading & language check-in','Kiểm tra ngắn'),prompt:q.prompt,answer:r.answers[i],key:q.keys[0],why:q.why,supported:false},r.correct[i]));
 }
 const mistakes=[...misses.entries()].map(([id,m])=>({id,...m})).sort((a,b)=>Number(a.resolved)-Number(b.resolved)||b.misses-a.misses||b.at.localeCompare(a.at));
 for(const m of mistakes.filter(m=>m.kind==='guided')){
  const group=related.find(g=>g.includes(m.activity.focus));
  const other=group&&[...activities.values()].find(a=>!a.retired&&a.id!==m.ref&&!familiarity.has(a.id)&&group.includes(a.focus));
  if(other)m.alternative=other.id;
 }
 const weekStart=new Date(now);weekStart.setHours(0,0,0,0);weekStart.setDate(weekStart.getDate()-6);
 let assisted=0,own=0;
 for(const answers of completedBooks.values())for(const [, ,support] of answers){if(support)assisted++;else own++;}
 return {finder:{completed:completedBooks.size,assisted,own},conversations,dictations,storyQuestions,dates,topics:[...topics.values()],mistakes,courseUnits,examRecords,books,words,checksDone,studySeconds:observedStudySeconds(events,weekStart.getTime(),now)};
}
export function evidenceView(report,{events,readerReady,language}){
 const t=translate(language),goal=learningGoal(events,readerReady);
 const {topics,courseUnits,examRecords,books,words,checksDone}=report;
 const completed=contextHistory(events).completed.size;
 const finder=report.finder;
 const participation=finder?.completed?'<p data-finder-summary>'+t('Latest answers in each completed lesson or round','Câu trả lời gần nhất trong từng bài hoặc lượt đã hoàn thành')+' · '+t('With guidance','Có hỗ trợ')+' '+finder.assisted+' · '+t('Without hints','Không dùng gợi ý')+' '+finder.own+'</p>':'';
 const counts=[
  ...(finder?.completed?[[finder.completed,t('lessons or rounds completed in Lesson finder','bài hoặc lượt đã hoàn thành trong Tìm bài học'),'path-books']]:[]),
  ...(completed?[[completed,t('context lessons completed','bài theo ngữ cảnh đã học'),'language-workshops']]:[]),
  [courseUnits.size,t('everyday lessons practised','bài tiếng Anh hằng ngày đã luyện'),'course'],
  [books.finished.length,t('readings finished','bài đọc đã đọc xong'),'course-readings'],
  [words.saved.length,t('words in my collection','từ trong bộ sưu tập'),'course-vocabulary'],
  [examRecords.length,t('exam papers submitted','lượt nộp bài luyện thi'),'academic'],
  [report.conversations.length,t('conversations completed','hội thoại đã hoàn thành'),'studio-conversations'],
  [report.dictations.length,t('recordings transcribed','đoạn ghi âm đã chép'),'studio-dictation'],
  [report.storyQuestions,t('story questions answered','câu hỏi truyện kể đã trả lời'),'studio-stories']
 ];
 const duration=report.studySeconds<60?t('under one minute','dưới một phút'):Math.floor(report.studySeconds/60)+t(' min',' phút');
 const activityTime=goal.trackTime||report.studySeconds?'<p data-study-time>'+t('Active study time in the last seven days','Thời gian học trong bảy ngày qua')+' · '+(report.studySeconds?duration:t('No time recorded yet','Chưa ghi nhận'))+'</p>':'';
 return (goal.experience||goal.direction==='exam'?planLine(goal,null,language):'')+weekView(report.dates,goal.weekly,language)+activityTime+'<section class="progress-section"><div class="shelf-heading"><h2>'+t('Learning across the Atlas','Bài đã học')+'</h2>'+button('goals',t('My learning goal','Mục tiêu học'))+'</div><div class="companion-actions">'+counts.filter(([n])=>n).map(([n,label,action])=>button(action,n+' '+label)).join('')+'</div>'+
 participation+(topics.length?'<h3>'+t('Skills you have practised','Kỹ năng đã luyện')+'</h3><ul class="evidence-list">'+topics.map(row=>'<li><strong>'+esc(row.name)+'</strong>'+t('Distinct questions','Câu đã gặp')+' · '+row.seen.size+' &nbsp; '+t('Correct without help','Đúng khi tự làm')+' · '+row.independent.size+' &nbsp; '+t('Recalled across days','Nhớ lại qua nhiều ngày')+' · '+row.spaced.size+'</li>').join('')+'</ul>':participation?'':'<p>'+t('Your lesson responses will build a record of reading, grammar and listening practice here.','Làm bài đầu tiên để xem các kỹ năng đã luyện.')+'</p>')+
 (readerReady?'<div class="companion-actions">'+button('review',t('Mistake notebook','Sổ tay ôn tập'))+button('check-ins',t('Reading & language check-in','Kiểm tra ngắn'))+'</div>':'')+
 (checksDone.length?'<p>'+t('Completed check-ins','Bài kiểm tra đã hoàn thành')+' · '+checksDone.length+'</p>':'')+'</section>';
}
export function notebookView(report,{language,opened,limit=12,filter='all',query=''}){
 const t=translate(language),m=report.mistakes;
 const heading='<section class="progress-section notebook-section" id="mistake-notebook"><h2>'+t('Mistake notebook','Sổ câu sai')+'</h2>';
 if(!m.length)return heading+'<p>'+t('You’ll find missed questions and explanations here.','Bạn sẽ thấy câu sai và lời giải ở đây.')+'</p></section>';
 const match=lessonMatcher(query);
 const visible=m.filter(r=>(filter==='all'||(filter==='resolved'?r.resolved:!r.resolved))&&
  (!query||match(foldTerms(r.name+' '+r.prompt))));
 const search=collectionSearch(query,t('Lesson or question','Tên bài hoặc câu hỏi'),visible.length,t,{notebook:true});
 const choices=[['all',t('All entries','Tất cả')],['open',t('To revisit','Cần ôn')],['resolved',t('Later answered correctly','Đã trả lời đúng')]];
 const filters='<div class="notebook-tabs" role="group" aria-label="'+t('Filter notebook','Lọc sổ tay')+'">'+choices.map(([value,label])=>'<button type="button" data-action="notebook-filter" data-value="'+value+'" aria-pressed="'+(value===filter)+'">'+label+'</button>').join('')+'</div>';
 if(!visible.length)return heading+filters+search+'</section>';
 return heading+filters+search+'<ol class="evidence-list">'+visible.slice(0,limit).map(r=>{
  const open=r.id===opened;
  return '<li><strong>'+esc(r.name)+'</strong><small>'+t('Missed','Số lần sai')+' · '+r.misses+' · '+(r.resolved?(r.lastSupported?t('Later correct with support','Đã làm đúng với hỗ trợ'):t('Later answered correctly','Lần sau đã trả lời đúng')):t('Needs another try','Cần luyện lại'))+'</small><p lang="en">'+esc(r.prompt)+'</p><div class="companion-actions">'+button('notebook-details',open?t('Close explanation','Đóng lời giải'):t('My answer & explanation','Câu trả lời và lời giải'),r.id)+
  (r.kind==='guided'&&!r.activity.retired?button('review-item',t('Try again','Thử lại'),'',r.ref):'')+
  (r.kind==='context'?button('language-workshops',t('Review lesson','Xem lại bài'),r.ref):'')+
  (r.kind==='course'?button('course-unit',t('Revisit lesson','Xem lại bài'),r.ref):'')+
  (r.kind==='exam'?button('academic-record',t('Read the correction','Đọc lại phần chữa bài'),r.ref,String(r.index)):'')+
  (r.kind==='check'?button('check-record',t('Review check-in','Xem lại bài kiểm tra'),'',r.ref):'')+
  (r.alternative?button('review-item',t('Try a different example','Thử ví dụ khác'),'',r.alternative):'')+'</div>'+
  (open?'<div class="journal-summary"><p>'+t('Your earlier answer','Câu trả lời trước đây')+' · <span lang="en">'+esc(r.answer)+'</span></p><p>'+t('One accepted answer','Một đáp án được chấp nhận')+' · <span lang="en">'+esc(r.key)+'</span></p><p>'+esc(r.why)+'</p></div>':'')+'</li>';
 }).join('')+'</ol>'+(visible.length>limit?button('notebook-more',t('Show more entries','Xem thêm mục')):'')+'</section>';
}

export function fieldNotes(report,language){
 const t=translate(language);
 const stamps=[
  [report.books.finished.length>0,'stories',t('Story keeper','Người giữ chuyện'),t('Finish a reading in the library.','Đọc hết một bài trong thư viện.')],
  [report.words.saved.some(w=>w.independentDays>=3),'beginner',t('Word gardener','Người trồng từ'),t('Recall a saved word without a reveal on three different days.','Tự nhớ một từ đã lưu vào ba ngày khác nhau.')],
  [report.conversations.length>=2,'listening',t('Conversation partner','Bạn hội thoại'),t('Reach an ending in two different conversations.','Đọc và chọn lời đáp đến cuối hai cuộc trò chuyện khác nhau.')],
  [report.checksDone.some(r=>!r.familiar&&r.correct.every(Boolean)),'placement',t('Careful reader','Người đọc kỹ'),t('Answer all three questions correctly on a first-seen check-in.','Trả lời đúng cả ba câu trong lần đầu làm một bài kiểm tra.')],
  [report.examRecords.some(r=>r.evidence==='checkpoint'&&!r.familiar&&!r.resumed&&r.result.answers.every(a=>a.trim())),'manual',t('Exam explorer','Người khám phá đề thi'),t('Finish a fresh exam checkpoint in one sitting.','Hoàn thành một bài kiểm tra luyện thi mới trong một lượt.')]
 ];
 const earned=stamps.filter(s=>s[0]),next=stamps.find(s=>!s[0]);
 return '<section class="progress-section"><h2>'+t('Nim’s field notes','Sổ khám phá của Nim')+'</h2><div class="stamp-shelf">'+earned.map(([,art,name,detail])=>'<article>'+guideArt(art,{compact:true})+'<strong>'+name+'</strong><p>'+detail+'</p></article>').join('')+'</div>'+(next?'<p>'+t('A discovery to try','Một khám phá để thử')+' · '+next[3]+'</p>':'')+'</section>';
}
