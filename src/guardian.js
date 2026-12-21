import {sectionTabs} from './section-tabs.js';
import {escapeText as esc,translate} from './learning-doors.js';
import {readingProgress} from './reading-progress.js';
import {restoreLittleSession} from './little-play.js';

const tasks={
 pictures:['little-open','Explore a set of pictures','Khám phá một bộ tranh'],
 reading:['course-readings','Finish a reading together','Cùng đọc hết một bài'],
 lesson:['course','Finish an Everyday English lesson','Hoàn thành một bài tiếng Anh hằng ngày'],
 conversation:['studio-conversations','Finish a conversation','Hoàn thành một đoạn hội thoại']
};
const order=(a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id);
export function guardianChildren(guardian,profiles,status){
 if(!guardian||guardian.kind!=='independent'||guardian.cloudOwnerUid&&guardian.cloudOwnerUid!==status?.uid)return [];
 return profiles.filter(child=>child.kind==='dependent'&&child.guardianId===guardian.id
  &&(child.cloudOwnerUid??null)===(guardian.cloudOwnerUid??null));
}
export function assignmentTask(id,readerReady){return Object.hasOwn(tasks,id)&&(readerReady||id==='pictures');}
export function familyAssignment(child,history,{words,course,studio}={}){
 if(child?.kind!=='dependent')return null;
 const receipt=history.filter(e=>e.kind==='mission'&&e.payload?.experience==='family-assignment-v1'&&e.payload.guardian===child.guardianId
  &&(e.payload.task==='clear'||Object.hasOwn(tasks,e.payload.task))).sort(order).at(-1);
 if(!receipt||receipt.payload.task==='clear')return null;
 const task=receipt.payload.task,newer=history.filter(e=>e.kind==='mission'&&order(e,receipt)>0);
 const complete=newer.some(e=>{
  const p=e.payload;
  if(task==='lesson')return p?.experience==='course-session-v1'&&Boolean(course?.courseResult(p));
  if(task==='reading')return p?.experience==='reading-place-v1'&&readingProgress([e]).finished.length>0;
  if(task==='conversation')return p?.experience==='studio-dialogue-v1'&&studio?.latestDialogues([e]).get(p.scenarioId)?.complete===true;
  const session=p?.experience==='little-play-v1'&&words&&restoreLittleSession(p.session,words);
  return Boolean(session&&session.index===session.deck.length);
 });
 return {task,complete,receipt};
}
export function childAssignmentView(assignment,language){
 if(!assignment)return '';
 const t=translate(language),[action,en,vi]=tasks[assignment.task];
 return '<aside class="assignment-note"><strong>'+t('From your guardian','Gợi ý từ người giám hộ')+'</strong><p>'+t(en,vi)+'</p>'+
  (assignment.complete?'<span>✓ '+t('Completed','Đã hoàn thành')+'</span>':'<button data-action="'+action+'">'+t('Open activity','Vào hoạt động')+' →</button>')+'</aside>';
}
export function guardianView({guardian,children,selected,report,ready,assignment,language,roundWords=[]}){
 const t=translate(language),child=children.find(p=>p.id===selected);
 const back='<button class="back-link" data-action="account">← '+t('Account & learners','Tài khoản và người học')+'</button>';
 const head='<section class="companion-page">'+back+'<h1>'+t('Family learning','Học cùng con')+'</h1>';
 if(!children.length)return head+'<p>'+t('Create a profile for your child and select yourself as guardian. You can then choose activities and follow their progress here.','Tạo hồ sơ cho con rồi chọn tên bạn ở mục “Người giám hộ”. Sau đó bạn có thể giao bài và xem tiến độ của con.')+'</p><button data-action="start-traveler">'+t('Add a learner','Thêm hồ sơ cho con')+'</button></section>';
 const tabs='<nav class="companion-actions" aria-label="'+t('Choose a child','Chọn người học')+'">'+children.map(c=>'<button type="button" data-action="guardian-child" data-id="'+esc(c.id)+'" aria-pressed="'+(c.id===selected)+'">'+esc(c.name)+'</button>').join('')+'</nav>';
 if(!child||!report)return head+tabs+'</section>';
 const topics=report.topics.map(r=>esc(r.name)+' · '+r.seen.size).join(' / ');
 return head+tabs+sectionTabs('family',t('Family learning','Học cùng con'),[
  ['progress',t('Progress','Tiến bộ'),'chart','<section class="progress-section"><h2>'+esc(child.name)+'</h2><p>'+t('Learning recorded in the last seven days','Con đã học gì trong 7 ngày qua?')+'</p><ul class="evidence-list">'+
  '<li>'+t('Lessons practised','Bài đã luyện')+' · '+report.courseUnits.size+(topics?'<small>'+topics+'</small>':'')+'</li><li>'+t('Readings finished','Bài đọc đã hoàn thành')+' · '+report.books.finished.length+'</li>'+
  (roundWords.length?'<li>'+t('Pictures explored','Tranh đã khám phá')+'<small lang="en">'+roundWords.map(esc).join(', ')+'</small></li>':'')+'</ul>'+
  (report.mistakes.length?'<p>'+t('A point to revisit together','Nội dung có thể cùng ôn')+' · '+esc(report.mistakes[0].name)+'</p>':'')+'</section>'],
  ['assignment',t('Shared activity','Giao bài'),'book','<section class="journal-summary"><h2>'+t('A shared learning task','Cùng con luyện tập')+'</h2>'+
  (assignment?'<p>'+t(...tasks[assignment.task].slice(1))+' · '+(assignment.complete?t('Completed','Đã hoàn thành'):t('Available on their Home page','Bài đã hiện trên Trang chủ của con'))+'</p>':'')+
  '<form class="companion-form" data-form="family-assignment"><label>'+t('Suggest an activity for','Gợi ý hoạt động cho')+' '+esc(child.name)+'<select name="task">'+Object.entries(tasks).filter(([id])=>assignmentTask(id,ready)).map(([id,[,en,vi]])=>'<option value="'+id+'" '+(id===assignment?.task?'selected':'')+'>'+t(en,vi)+'</option>').join('')+'</select></label><div class="companion-actions"><button class="primary">'+t('Set task','Giao bài')+'</button>'+(assignment?'<button type="button" data-action="guardian-clear">'+t('Remove task','Gỡ hoạt động')+'</button>':'')+'</div></form></section>']])+'</section>';
}
