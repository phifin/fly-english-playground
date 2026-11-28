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
 const t=translate(language),goal=learningGoal(events,readerReady);
 const options=(values,current,label)=>values.map(v=>'<option value="'+v+'"'+(v===current?' selected':'')+'>'+label(v)+'</option>').join('');
 return '<section class="companion-page"><button class="back-link" data-action="home">← '+t('Home','Trang chính')+'</button><h1>'+t('My learning goal','Mục tiêu học tập của tôi')+'</h1><form data-form="learning-goal" class="companion-form"><label>'+t('What would you like to work on?','Bạn muốn tập trung học gì?')+'<select name="direction">'+options(Object.keys(directions),goal.direction,d=>t(...directions[d]))+'</select></label><label>'+t('Time for a typical visit','Thời gian cho mỗi buổi học')+'<select name="minutes">'+options(minutesChoices,minutesChoices.includes(goal.minutes)?goal.minutes:15,n=>n+t(' minutes',' phút'))+'</select></label><label>'+t('Days I would like to learn each week','Số ngày tôi muốn học mỗi tuần')+'<select name="weekly">'+options(weekChoices,goal.weekly,n=>n+t(n===1?' day':' days',' ngày'))+'</select></label><label class="time-consent"><input type="checkbox" name="trackTime" '+(goal.trackTime?'checked':'')+'> <span>'+t('Include active study time in my progress','Ghi thời gian học vào tiến độ của tôi')+'</span></label><small>'+t('Counts time between actions while a learning task is open. Pausing for more than 90 seconds starts a new interval.','Tính thời gian giữa các thao tác khi đang làm bài. Nếu dừng hơn 90 giây, lần thao tác sau sẽ bắt đầu khoảng mới.')+'</small><button class="primary">'+t('Save my goal','Lưu mục tiêu')+'</button></form><div class="companion-actions"><button data-action="start-placement">'+(readerReady?esc(level)+' · ':'')+t('Change my starting point','Đổi điểm bắt đầu')+'</button>'+ (readerReady?'<button data-action="academic">'+t('Plan for an exam','Lập kế hoạch luyện thi')+'</button>' :'')+'</div>'+reminder+'</section>';
}

export function dailySuggestion({events,progress,readerReady,level,quick,language,course}){
 const t=translate(language),goal=learningGoal(events,readerReady),exam=currentAcademicPlan(events);
 const suggestion=(action,art,title,copy,label,value)=>({action,art,title,copy,label,value});
 const play=()=>suggestion('little-open','pictures',t('A picture to play with','Cùng chơi với tranh'),t('Choose a picture, listen to the word and find it together.','Chọn một bức tranh, nghe từ rồi cùng tìm hình.'),t('Play with pictures','Chơi với tranh'));
 if(!readerReady||goal.direction==='play')return play();
 if(quick&&quick.index<quick.ids.length&&goal.direction==='practice')return suggestion('quick-start','practice',t('Pick up your five questions','Tiếp tục bài luyện năm câu'),t('Your place and saved answers are ready.','Chỗ đang học và câu trả lời đã được lưu.'),t('Continue practice','Làm tiếp bài đang học'));
 if(goal.direction==='exam')return suggestion('academic','manual',exam?t('Your '+(exam.track==='school'?'school exam':exam.track.toUpperCase())+' practice','Buổi luyện '+(exam.track==='school'?'thi chuyên':exam.track.toUpperCase())):t('Choose your examination','Chọn kỳ thi của bạn'),t('Choose an English paper or pick up a saved attempt.','Chọn đề tiếng Anh hoặc làm tiếp đề đang dở.'),t('Open exam practice','Vào luyện thi'),exam?.track);
 const reading=readingProgress(events),words=vocabularyProgress(events);
 if(reading.unfinished.length&&['reading','practice'].includes(goal.direction))return suggestion('course-resume-reading','stories',t('Your bookmark is waiting','Đọc tiếp từ chỗ đã đánh dấu'),t('Continue from the last part you read.','Tiếp tục từ phần bạn đã đọc lần trước.'),t('Continue reading','Đọc tiếp'));
 const courseDraft=course?.courseDrafts?.(events)?.[0];
 if(courseDraft&&['everyday','practice','listening'].includes(goal.direction))return suggestion('course-resume','practice',t('Finish your lesson','Học tiếp bài đang làm'),t('Your saved answers are ready in Everyday English.','Các câu trả lời đã lưu trong Tiếng Anh hằng ngày.'),t('Continue lesson','Học tiếp bài'),courseDraft.payload.unit);
 if(words.due.length&&['reading','practice','everyday'].includes(goal.direction))return suggestion('course-vocabulary','beginner',t('Recall your own words','Ôn những từ đã lưu'),t('Words you saved are ready for another try.','Đã đến lúc luyện nhớ những từ bạn đã lưu.'),t('Practise my words','Ôn từ của tôi'));
 const cp=course?.courseProgress(events);
 const dueCourse=cp&&[...cp.last.values()].find(r=>r.unit.level===level&&cp.due(r.unit).length);
 if(dueCourse&&['practice','everyday'].includes(goal.direction))return suggestion('course-retry','beginner',t('Revisit a recent lesson','Ôn một bài đã học'),t('Some questions from this lesson are ready to revisit.','Một số câu trong bài này đã đến lúc ôn.'),t('Review lesson','Ôn bài'),dueCourse.unit.id);
 const weak=Object.values(progress.records).filter(r=>!r.retired&&r.level===level&&r.last.result.correct===false);
 if((weak.length||progress.due.length)&&['practice','everyday'].includes(goal.direction))return suggestion('review','beginner',t('A little recall today','Hôm nay ôn lại một chút'),t('Start with something you have already practised.','Bắt đầu với nội dung bạn đã từng luyện.'),t('Open my notebook','Mở sổ tay'));
 if(goal.direction==='reading')return suggestion('course-readings','stories',t('Time for a good read','Đến giờ đọc sách'),t('Choose an English text at your level and keep words from the story.','Chọn bài đọc vừa sức và lưu từ trong bài.'),t('Choose a reading','Chọn bài đọc'));
 if(goal.direction==='listening')return goal.minutes===5?suggestion('studio-dictation','listening',t('Catch the words','Lắng nghe từng từ'),t('Write down a short recording and compare what you heard.','Chép một câu ghi âm ngắn và đối chiếu.'),t('Start dictation','Bắt đầu nghe chép')):suggestion('studio-stories','listening',t('Listen to a story','Nghe một câu chuyện'),t('Follow a recorded narrator, then try retelling a part.','Nghe giọng kể rồi thử kể lại một đoạn.'),t('Choose a story','Chọn truyện nghe'));
 if(goal.direction==='conversation')return suggestion('studio-conversations','listening',t('Take part in a conversation','Tham gia một cuộc hội thoại'),t('Choose what to say in a real-life situation.','Chọn lời đáp trong tình huống đời thường.'),t('Choose a situation','Chọn tình huống'));
 if(goal.direction==='everyday'&&course?.nextCourseUnit){
  const unit=course.nextCourseUnit(level,events);
  if(unit)return suggestion('course-unit','practice',unit.title[language==='vi'?1:0],unit.objective[language==='vi'?1:0],t('Start lesson','Vào bài'),unit.id);
 }
 if(goal.direction==='everyday'||goal.minutes>=15||events.some(e=>e.kind==='mission'&&e.payload?.experience==='course-session-v1'))return suggestion('course','practice',t('Your next English lesson','Bài tiếng Anh tiếp theo'),t('Start with a worked example and try the pattern yourself.','Xem ví dụ rồi tự thực hành theo mẫu.'),t('Everyday English','Tiếng Anh hằng ngày'));
 return suggestion('quick-start','practice',t('Five questions for today','Năm câu cho buổi học hôm nay'),t('A short mix of reading, sentence building and vocabulary at '+level+'.','Luyện đọc, xếp câu và từ vựng ở mức '+level+'.'),t('Start practice','Bắt đầu luyện tập'));
}
export function studyWeek(timestamps,now=new Date()){
 const today=new Date(now);today.setHours(0,0,0,0);
 const key=d=>[d.getFullYear(),d.getMonth(),d.getDate()].join('-');
 const days=new Set(timestamps.filter(at=>Number.isFinite(Date.parse(at))).map(at=>key(new Date(at))));
 return Array.from({length:7},(_,i)=>{const date=new Date(today);date.setDate(date.getDate()-6+i);return {date,active:days.has(key(date))};});
}
export function weekView(timestamps,weekly,language){
 const t=translate(language),week=studyWeek(timestamps),n=week.filter(d=>d.active).length,format=new Intl.DateTimeFormat(language,{weekday:'short'});
 return '<section class="journal-summary"><h2>'+t('Your last seven days','Bảy ngày vừa qua')+'</h2><p>'+t(n+' study '+(n===1?'day':'days')+' · weekly goal '+weekly+'.','Bạn đã học '+n+' ngày. Mục tiêu mỗi tuần là '+weekly+' ngày.')+'</p><ul class="week-strip">'+week.map(({date,active},i)=>'<li class="'+(active?'studied ':'')+(i===6?'today':'')+'"><span>'+format.format(date)+'</span><span aria-label="'+(active?t('Studied','Đã học'):t('No recorded activity','Chưa ghi nhận hoạt động'))+'">'+(active?'✓':'·')+'</span></li>').join('')+'</ul></section>';
}
