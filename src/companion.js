import {localDay,shiftDay} from './daily-study.js';
import {sectionIcon,sectionTabs} from './section-tabs.js';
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
 // A clock preference never changes an existing study path or creates a goal.
 const plans=events.filter(e=>e.kind==='mission'&&['learning-goal-v1','study-clock-v1'].includes(e.payload?.experience)).sort((a,b)=>b.at.localeCompare(a.at)||b.id.localeCompare(a.id));
 let tracking;
 for(const {payload:p} of plans){
  if(p.experience==='study-clock-v1'){
   if(typeof p.enabled==='boolean')tracking??=p.enabled;
   continue;
  }
  const goal=goalPayload(p.direction,p.minutes,p.weekly,tracking??p.trackTime);
  if(goal)return goal;
 }
 const exam=currentAcademicPlan(events);
 return {direction:!readerReady?'play':exam?'exam':'practice',minutes:exam?.minutes??5,weekly:3,...(tracking?{trackTime:true}:{})};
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
export function studyWeek(log,now=new Date()){
 const today=localDay(now);
 const dates=Array.isArray(log)?new Set(log.map(localDay)):null;
 return Array.from({length:7},(_,i)=>{
  const day=shiftDay(today,i-6);
  return {date:new Date(day),...(dates?{active:dates.has(day),kinds:[],lessons:0,questions:0,seconds:0}:log.get(day))};
 });
}
export function planLine(goal,week,language){
 const t=translate(language),count=week?.filter(day=>day.active).length;
 const reached=count>=goal.weekly;
 const status=!week?'':reached?t('Weekly goal reached','Đã đạt mục tiêu tuần'):
  t(count+' of '+goal.weekly+(goal.weekly===1?' day':' days')+' in the last 7 days',count+'/'+goal.weekly+' ngày học trong 7 ngày qua');
 return '<div class="study-focus'+(reached?' goal-reached':'')+'"><strong>'+t(...directions[goal.direction])+' · '+goal.minutes+t(' min',' phút')+'</strong>'+(status?'<span>'+(reached?'✓ ':'')+status+'</span>':'')+'</div>';
}
const studyKinds={
 practice:['Practice','Luyện tập'],guided:['Guided lessons','Bài học có hướng dẫn'],path:['Study paths','Lộ trình'],
 context:['English in context','Tiếng Anh theo ngữ cảnh'],course:['Everyday English','Tiếng Anh hằng ngày'],
 listening:['Listening','Luyện nghe'],conversation:['Conversations','Hội thoại'],reading:['Reading','Đọc hiểu'],
 words:['Vocabulary','Ôn từ'],exam:['Exam prep','Luyện thi'],check:['Check-ins','Kiểm tra ngắn'],games:['Games','Trò chơi']
};
export function studyDuration(seconds,t){
 if(seconds<60)return seconds?seconds+t(' sec',' giây'):t('0 min','0 phút');
 const hours=Math.floor(seconds/3600),mins=Math.floor(seconds/60)%60;
 return [hours?hours+t(' hr',' giờ'):'',mins?mins+t(' min',' phút'):''].filter(Boolean).join(' ');
}

function stamp(day,active){
 return `<svg class="day-stamp" aria-hidden="true" viewBox="0 0 56 54" width="56" height="54">
  <g transform="rotate(-7 26 26)" stroke="#335b4b" stroke-width="1.6" stroke-linecap="round">
   <rect x="5" y="9" width="41" height="37" rx="6" fill="#fffcf1"/>
   <path d="M5 20v-5q0-6 6-6h29q6 0 6 6v5z" fill="#f5ba65"/>
   <path d="M15 5v8m20-8v8" stroke-width="3"/>
   <text x="25" y="39" text-anchor="middle" stroke="none" fill="#254f40" font-size="18" font-weight="800">${day.getDate()}</text>
  </g>
  ${active?'<circle cx="46" cy="43" r="10" fill="#326851"/><path d="m41 43 3 3 6-7" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M48 25q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7" fill="#bf6e2e"/>'}
 </svg>`;
}
const clockLink=(t,on=false)=>`<button type="button" class="text-button set-clock" data-action="study-clock" data-value="${on?'off':'on'}"
 aria-description="${on?t('Keep past totals and stop recording new study time.','Giữ số liệu cũ và ngừng ghi thời gian học.'):t('Count time between actions while you study. Excludes breaks over 90 seconds.','Tính thời gian giữa các thao tác trong bài, bỏ qua lúc nghỉ quá 90 giây.')}">${sectionIcon('time')}${on?t('Stop tracking','Tắt tính giờ'):t('Track time','Bật tính giờ')}</button>`;
export function todayView(log,tracking,language){
 const t=translate(language),now=new Date(),day=log.get(localDay(now)),streak=log.streak(localDay(now));
 const status=streak>1?t(streak+' days in a row',streak+' ngày liên tiếp'):t('Studied','Đã học');
 return `<button type="button" data-action="daily-progress" class="today-link" data-tip="${t('View daily study history','Xem nhật ký học tập từng ngày')}">
   ${stamp(now,day.active)}
   <span class="today-copy">
    <span class="today-title"><strong>${t('Today','Hôm nay')}${day.active?`<span class="attendance${streak===1?' first-day':''}"> · ${status}</span>`:''}</strong>
     <span class="today-more">${t('History','Xem lịch')} <span aria-hidden="true">→</span></span>
    </span>
    <span class="today-totals"><span>${day.lessons} ${t(day.lessons===1?'activity':'activities','bài')}</span>
     <span>${day.questions} ${t(day.questions===1?'answer':'answers','câu')}</span>
     ${tracking||day.seconds?'<span>'+studyDuration(day.seconds,t)+'</span>':''}</span>
   </span>
  </button>${tracking?'':clockLink(t)}`;
}

export function weekView(log,weekly,language,selected=null,tracking=false){
 const t=translate(language),today=localDay(),day=Math.min(selected??today,today);
 // Navigate in blocks ending today, so choosing a date doesn't move its button.
 let end=today;
 while(day<shiftDay(end,-6))end=shiftDay(end,-7);
 const week=studyWeek(log,end),n=week.filter(d=>d.active).length;
 const fullDate=new Intl.DateTimeFormat(language,{month:'long',day:'numeric',year:'numeric'});
 const shortDate=new Intl.DateTimeFormat(language,{month:language==='vi'?'2-digit':'short',day:'2-digit'});
 const format=new Intl.DateTimeFormat(language,{weekday:'short'});
 const row=week.find(r=>r.date.getTime()===day);
 const buttons=week.map(({date,active})=>{
  const weekday=language==='vi'?(date.getDay()?'T'+(date.getDay()+1):'CN'):format.format(date);
  const status=active?t('Studied','Đã học'):t('No recorded activity','Chưa ghi nhận hoạt động');
  const key=date.getTime();
  return `<li class="${active?'studied':''}"><button type="button" data-action="study-date" data-value="${key}"
   aria-label="${fullDate.format(date)} · ${status}" aria-pressed="${key===day}" ${key===today?'aria-current="date"':''}>
   <span>${weekday}</span><b>${date.getDate()}</b><span aria-hidden="true">${active?'✓':'·'}</span></button></li>`;
 }).join('');
 const total=week.reduce((s,d)=>s+d.seconds,0);
 const number=(n,label,key)=>`<div><dt>${label}</dt><dd data-day-${key}>${n}</dd></div>`;
 const title=day===today?t('Today','Hôm nay'):day===shiftDay(today,-1)?t('Yesterday','Hôm qua'):'';
 const dateLabel=(title?title+' · ':'')+new Intl.DateTimeFormat(language,{day:'2-digit',month:language==='vi'?'2-digit':'short',year:'numeric'}).format(day);
 const totals=`<dl class="day-totals">
   ${number(row.lessons,t('Activities','Bài đã làm'),'lessons')}
   ${number(row.questions,t('Answers','Câu đã trả lời'),'questions')}
   ${number(row.seconds||tracking&&day===today?studyDuration(row.seconds,t):'—',t('Study time','Thời gian học'),'time')}
  </dl>`;
 return `<section class="journal-summary day-journal" aria-label="${t('Daily study','Nhật ký học tập')}">
  <div class="week-picker">
   <div class="week-controls">
    <button type="button" data-action="study-week" data-value="-7" aria-label="${t('Previous seven days','Bảy ngày trước')}">←</button>
    <h2>${end===today?t('Last seven days','Bảy ngày qua'):shortDate.format(week[0].date)+' – '+shortDate.format(end)}</h2>
    <button type="button" data-action="study-week" data-value="7" aria-label="${t('Next seven days','Bảy ngày tiếp theo')}" ${end===today?'disabled':''}>→</button>
   </div>
   <ul class="week-strip">${buttons}</ul>
   <div class="week-note"><span>${t(n+' '+(n===1?'day':'days')+' studied','Đã học '+n+' ngày')} · <span>${t('Goal '+weekly+' per week','Mục tiêu '+weekly+' ngày/tuần')}</span></span>
   ${total||tracking?'<span data-study-time>'+t('Total','Tổng')+' '+(total&&total<60?t('under one minute','dưới một phút'):studyDuration(total,t))+'</span>':''}</div>
  </div>
  <div class="day-detail">
   <div class="day-label"><strong>${stamp(row.date,row.active)}${dateLabel}</strong>
    ${day===today?'':`<button class="text-button" type="button" data-action="study-today">${t('Today','Hôm nay')}</button>`}
   </div>
   <div role="status" aria-atomic="true"><span class="sr-only">${dateLabel}</span>${totals}
    <p>${row.active?row.kinds.map(key=>t(...studyKinds[key])).join(' · '):day===today?t('Answer a question or finish an activity to mark today.','Trả lời một câu hoặc hoàn thành một bài để điểm danh hôm nay.'):t('No activity recorded for this date.','Ngày này chưa có hoạt động nào được ghi lại.')}</p>
   </div>
   <div class="day-actions">${clockLink(t,tracking)}
    <button type="button" class="context-help" aria-label="${t('How days and totals are counted','Cách điểm danh và tính số bài')}" aria-expanded="false" data-explanation="${t('A check marks a day with saved learning. Finishing an activity or submitting a paper counts once per run. Only answered questions count. A dash means no time was recorded.','Dấu ✓ cho biết bạn đã học hôm đó. Mỗi lần hoàn thành bài, chơi xong một lượt hoặc nộp đề được tính là một bài. Câu bỏ trống không được tính. Dấu gạch ngang nghĩa là chưa ghi nhận thời gian.')}">?</button>
   </div>
  </div>
 </section>`;
}
