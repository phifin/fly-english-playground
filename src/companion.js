import {sectionTabs} from './section-tabs.js';
import {contextHistory} from './context-progress.js';
import {currentAcademicPlan} from './academic-plan.js';
import {readingProgress,vocabularyProgress} from './reading-progress.js';
import {escapeText as esc,translate} from './learning-doors.js';

export const directions={
 practice:['A little of everything','Luyện nhiều kỹ năng'],everyday:['Everyday English','Tiếng Anh hằng ngày'],
 reading:['Reading and vocabulary','Đọc và học từ'],conversation:['Practical conversations','Hội thoại thực tế'],
 listening:['Listening and dictation','Nghe và chép chính tả'],exam:['Exam preparation','Luyện thi'],
 play:['Pictures and shared play','Chơi cùng tranh và âm thanh']
};
const minutesChoices=[5,15,30],weekChoices=[1,3,5,7];
export function goalPayload(direction,minutes,weekly,trackTime=false){
 if(!Object.hasOwn(directions,direction)||!minutesChoices.includes(minutes)||!weekChoices.includes(weekly))return null;
 return {experience:'learning-goal-v1',direction,minutes,weekly,...(trackTime===true?{trackTime:true}:{})};
}
export function learningGoal(events,readerReady){
 const plans=events.filter(e=>e.kind==='mission'&&e.payload?.experience==='learning-goal-v1').sort((a,b)=>b.at.localeCompare(a.at)||b.id.localeCompare(a.id));
 for(const {payload:p} of plans){const goal=goalPayload(p.direction,p.minutes,p.weekly,p.trackTime);if(goal)return goal;}
 const exam=currentAcademicPlan(events);
 return {direction:!readerReady?'play':exam?'exam':'practice',minutes:exam?.minutes??5,weekly:3};
}
export function goalsView({events,readerReady,language,level,reminder=''}){
 const t=translate(language), goal=learningGoal(events,readerReady);
 const options=(values,current,label)=>values.map(value=>
  `<option value="${value}"${value===current?' selected':''}>${label(value)}</option>`
 ).join('');
 const timeHelp=t('We count the time between actions in a lesson. Breaks longer than 90 seconds are excluded.',
  'Atlas chỉ tính khoảng thời gian giữa các thao tác trong bài. Thời gian nghỉ quá 90 giây được bỏ qua.');
 return `<section class="companion-page goals-page">
  <button class="back-link" data-action="home">← ${t('Home','Trang chính')}</button>
  <h1>${t('My study plan','Mục tiêu học')}</h1>
  ${sectionTabs('goals',t('My study plan','Mục tiêu học'),[
   ['goal',t('My goal','Mục tiêu'),'check',`<div class="goal-layout">
   <form data-form="learning-goal" class="companion-form">
    <label>${t('What would you like to practise?','Bạn muốn luyện gì?')}
     <select name="direction">${options(Object.keys(directions),goal.direction,d=>t(...directions[d]))}</select>
    </label>
    <div class="goal-times">
     <label>${t('Per session','Mỗi buổi')}
      <select name="minutes">${options(minutesChoices,minutesChoices.includes(goal.minutes)?goal.minutes:15,n=>n+t(' minutes',' phút'))}</select>
     </label>
     <label>${t('Each week','Mỗi tuần')}
      <select name="weekly">${options(weekChoices,goal.weekly,n=>n+t(n===1?' day':' days',' ngày'))}</select>
     </label>
    </div>
    <div class="goal-time-row">
     <label class="time-consent"><input type="checkbox" name="trackTime" ${goal.trackTime?'checked':''}>
      <span>${t('Track my study time','Ghi lại thời gian học')}</span>
     </label>
     <button type="button" class="context-help" aria-label="${t('How study time is counted','Cách tính thời gian học')}" aria-expanded="false" data-explanation="${esc(timeHelp)}"><span aria-hidden="true">?</span></button>
    </div>
    <button class="primary">${t('Save my goal','Lưu mục tiêu')}</button>
   </form>
   <section class="goal-tools">
    <h2>${t('Adjust your plan','Tùy chỉnh kế hoạch')}</h2>
    <button data-action="start-placement">${readerReady?esc(level)+' · ':''}${t('Change starting level','Đổi mức học')}</button>
    ${readerReady?`<button data-action="path-open">${t('Choose a study path','Chọn lộ trình học')}</button><button data-action="academic">${t('Plan for an exam','Lên lịch ôn thi')}</button>`:''}
   </section>
  </div>`],
   ['reminders',t('Reminders','Nhắc học'),'time',`<section class="goal-tools">${reminder}</section>`]
  ])}
 </section>`;
}

export function dailySuggestion({events,progress,readerReady,level,quick,language,course}){
 const t=translate(language),goal=learningGoal(events,readerReady),exam=currentAcademicPlan(events);
 const suggestion=(action,art,title,copy,label,value)=>({action,art,title,copy,label,value});
 const play=()=>suggestion('little-open','pictures',t('A picture to play with','Cùng chơi với tranh'),t('Choose a picture, listen to the word and find it together.','Chọn một bức tranh, nghe từ rồi cùng tìm hình.'),t('Play with pictures','Chơi với tranh'));
 if(!readerReady||goal.direction==='play')return play();
 if(quick&&quick.index<quick.ids.length&&goal.direction==='practice')return suggestion('quick-start','practice',t('Continue your five questions','Làm tiếp bài luyện nhanh'),t('Your answers are saved.','Câu trả lời trước đã được lưu.'),t('Continue practice','Làm tiếp bài đang học'));
 if(goal.direction==='exam'){
  const label=exam?.track==='school'?t('School exam','Thi chuyên'):exam?.track.toUpperCase();
  const date=exam?.examDate&&new Date(exam.examDate+'T23:59:59')>=new Date()?
   t('Exam on ','Ngày thi ')+new Intl.DateTimeFormat(language,{dateStyle:'medium'}).format(new Date(exam.examDate+'T12:00:00'))+' · ':'';
  return suggestion(exam?'academic-track':'academic','manual',
   exam?label+' · '+t('Your practice plan','Kế hoạch ôn thi'):t('Choose your exam','Chọn kỳ thi'),
   date+t('Choose a skill or continue a saved set.','Chọn kỹ năng hoặc làm tiếp bài đang dở.'),
   exam?t('Open plan','Ôn theo kế hoạch')+' · '+label:t('Open exam practice','Vào luyện thi'),exam?.track);
 }
 const unfinished=contextHistory(events).recent;
 if(unfinished&&['practice','reading'].includes(goal.direction))return suggestion('language-workshops','stories',t('Continue learning','Học tiếp'),unfinished.title,t('Resume lesson','Tiếp tục'),unfinished.unit);
 const reading=readingProgress(events),words=vocabularyProgress(events);
 if(reading.unfinished.length&&['reading','practice'].includes(goal.direction))return suggestion('course-resume-reading','stories',t('Your bookmark is waiting','Đọc tiếp từ chỗ đã đánh dấu'),t('Continue from the last part you read.','Tiếp tục từ phần bạn đã đọc lần trước.'),t('Continue reading','Đọc tiếp'));
 const courseDraft=course?.courseDrafts?.(events)?.[0];
 if(courseDraft&&['everyday','practice'].includes(goal.direction))return suggestion('course-resume','practice',t('Finish your lesson','Học tiếp bài đang làm'),t('Pick up where you left off.','Tiếp tục từ câu đang làm dở.'),t('Continue lesson','Học tiếp bài'),courseDraft.payload.unit);
 if(words.due.length&&['reading','practice','everyday'].includes(goal.direction))return suggestion('course-vocabulary','beginner',t('Recall your own words','Ôn những từ đã lưu'),t('Words you saved are ready for another try.','Đã đến lúc luyện nhớ những từ bạn đã lưu.'),t('Practise my words','Ôn từ đã lưu'));
 const cp=course?.courseProgress(events);
 const dueCourse=cp&&[...cp.last.values()].find(r=>r.unit.level===level&&cp.due(r.unit).length);
 if(dueCourse&&['practice','everyday'].includes(goal.direction))return suggestion('course-retry','beginner',t('Revisit a recent lesson','Ôn một bài đã học'),t('Some questions from this lesson are ready to revisit.','Một số câu trong bài này đã đến lúc ôn.'),t('Review lesson','Ôn bài'),dueCourse.unit.id);
 const weak=Object.values(progress.records).filter(r=>!r.retired&&r.level===level&&r.last.result.correct===false);
 if((weak.length||progress.due.length)&&['practice','everyday'].includes(goal.direction))return suggestion('review','beginner',t('Time for a review','Hôm nay ôn lại một chút'),t('Revisit a missed question or one due for review.','Xem lại câu sai hoặc câu đã đến lúc ôn.'),t('Open my notebook','Mở sổ tay'));
 if(goal.direction==='reading')return suggestion('course-readings','stories',t('Time for a good read','Đến giờ đọc sách'),t('Choose an English text at your level and keep words from the story.','Chọn bài đọc vừa sức và lưu từ trong bài.'),t('Choose a reading','Chọn bài đọc'));
 if(goal.direction==='listening')return goal.minutes===5?suggestion('studio-dictation','listening',t('Catch the words','Nghe và chép lại'),t('Write down a short recording and compare what you heard.','Nghe một câu ngắn, chép lại rồi so với lời gốc.'),t('Start dictation','Bắt đầu nghe chép')):suggestion('studio-stories','listening',t('Listen to a story','Nghe kể chuyện'),t('Follow a recorded narrator, then try retelling a part.','Nghe giọng kể rồi thử kể lại một đoạn.'),t('Choose a story','Chọn truyện nghe'));
 if(goal.direction==='conversation')return suggestion('studio-conversations','listening',t('Try a conversation','Luyện hội thoại'),t('Choose what to say in a real-life situation.','Chọn lời đáp trong tình huống đời thường.'),t('Choose a situation','Chọn tình huống'));
 if(goal.direction==='everyday'&&course?.nextCourseUnit){
  const unit=course.nextCourseUnit(level,events);
  if(unit)return suggestion('course-unit','practice',unit.title[language==='vi'?1:0],unit.objective[language==='vi'?1:0],t('Start lesson','Vào bài'),unit.id);
 }
 if(goal.direction==='everyday'||goal.minutes>=15||!goal.experience&&events.some(e=>e.kind==='mission'&&e.payload?.experience==='course-session-v1'))return suggestion('course','practice',t('Your next English lesson','Bài tiếng Anh tiếp theo'),t('Start with a worked example and try the pattern yourself.','Xem ví dụ rồi tự thực hành theo mẫu.'),t('Everyday English','Tiếng Anh hằng ngày'));
 return suggestion('quick-start','practice',t('Five questions for today','Hôm nay luyện 5 câu'),t(level+' · Read, practise words and build sentences.',level+' · Luyện đọc, học từ và xếp câu.'),t('Start practice','Bắt đầu'));
}
export function studyWeek(timestamps,now=new Date()){
 const today=new Date(now);today.setHours(0,0,0,0);
 const key=d=>[d.getFullYear(),d.getMonth(),d.getDate()].join('-');
 const days=new Set(timestamps.filter(at=>Number.isFinite(Date.parse(at))).map(at=>key(new Date(at))));
 return Array.from({length:7},(_,i)=>{const date=new Date(today);date.setDate(date.getDate()-6+i);return {date,active:days.has(key(date))};});
}
export function planLine(goal,week,language){
 const t=translate(language),count=week?.filter(day=>day.active).length;
 const reached=count>=goal.weekly;
 const status=!week?'':reached?t('Weekly goal reached','Đã đạt mục tiêu tuần'):
  t(count+' of '+goal.weekly+(goal.weekly===1?' day':' days')+' in the last 7 days',count+'/'+goal.weekly+' ngày học trong 7 ngày qua');
 return '<div class="study-focus'+(reached?' goal-reached':'')+'"><strong>'+t(...directions[goal.direction])+' · '+goal.minutes+t(' min',' phút')+'</strong>'+(status?'<span>'+(reached?'✓ ':'')+status+'</span>':'')+'</div>';
}
export function weekView(timestamps,weekly,language){
 const t=translate(language),week=studyWeek(timestamps),n=week.filter(d=>d.active).length;
 const format=new Intl.DateTimeFormat(language,{weekday:'short'});
 const days=week.map(({date,active},i)=>{
  const day=language==='vi'?(date.getDay()?'T'+(date.getDay()+1):'CN'):format.format(date);
  const status=active?t('Studied','Đã học'):t('No recorded activity','Chưa ghi nhận hoạt động');
  return `<li class="${active?'studied ':''}${i===6?'today':''}" aria-label="${day} · ${status}"><span>${day}</span><span aria-hidden="true">${active?'✓':'·'}</span></li>`;
 });
 return `<section class="journal-summary"><h2>${t('Your last seven days','Bảy ngày qua')}</h2>
  <p>${t(n+' study '+(n===1?'day':'days')+' · weekly goal '+weekly,'Đã học '+n+' ngày · Mục tiêu '+weekly+' ngày/tuần')}</p>
  <ul class="week-strip">${days.join('')}</ul></section>`;
}
