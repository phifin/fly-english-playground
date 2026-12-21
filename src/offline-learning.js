import {sectionTabs} from './section-tabs.js';
import {translate} from './learning-doors.js';

const collections={
 lessons:['Lessons, readers & grammar','Bài học, bài đọc và ngữ pháp'],exams:['Exam preparation','Bài luyện thi'],
 audio:['Listening lessons & recorded sentences','Bài luyện nghe và câu ghi âm'],stories:['Narrated stories & conversations','Truyện kể có thu âm và hội thoại'],
 books:['Picture books with audio','Truyện tranh có lời đọc'],
 paths:['Study paths, skill lab & practice library','Lộ trình, kỹ năng và kho bài luyện'],
 drills:['Focused practice · ten questions at a time','Luyện theo kỹ năng · mỗi lượt mười câu'],
 workshops:['English in context · texts & exercises','Tiếng Anh theo ngữ cảnh · bài đọc và bài tập'],
 dictionary:['English dictionary & vocabulary tools','Từ điển tiếng Anh và công cụ học từ']
};
export function offlineMessage(collection,onProgress){
 const worker=navigator.serviceWorker?.controller;
 if(!worker)return Promise.resolve(null);
 return new Promise((resolve,reject)=>{
  const channel=new MessageChannel();
  let timeout;
  const resetTimeout=()=>{clearTimeout(timeout);timeout=setTimeout(()=>{channel.port1.close();reject(Error('Download timed out.'));},120000);};
  resetTimeout();
  channel.port1.onmessage=e=>{
   if (e.data?.progress) {resetTimeout();onProgress?.(e.data.progress);return;}
   clearTimeout(timeout);channel.port1.close();
   if(e.data?.error)reject(Error('Download interrupted.'));else resolve(e.data.rows);
  };
  worker.postMessage(collection?{type:'DOWNLOAD_COLLECTION',collection}:{type:'COLLECTION_STATUS'},[channel.port2]);
 });
}
export function offlineProgressText(job,t){
 return job.total?t(`Saved ${job.saved} of ${job.total} files`,`Đã lưu ${job.saved}/${job.total} tệp`):t('Preparing download…','Đang chuẩn bị tải…');
}
function collectionRow(row,t,job){
 let action;
 if(row.ready)action='<span class="offline-ready">✓ '+t('Ready offline','Đã sẵn sàng ngoại tuyến')+'</span>';
 else if(job?.id===row.id&&!job.failed)action='<span data-download-progress role="status">'+offlineProgressText(job,t)+'</span>';
 else {
  const failed=job?.id===row.id&&job.failed;
  const partial=row.saved>0&&row.saved<row.total;
  const status=failed?t('Download paused. Files already saved are kept.','Quá trình tải bị gián đoạn. Các tệp đã tải vẫn còn trên máy.'):
   partial?offlineProgressText(row,t):'';
  const label=failed?t('Resume download','Tải tiếp'):partial?t('Download remaining files','Tải phần còn lại'):t('Download','Tải về');
  action=(status?'<span role="status">'+status+'</span>':'')+
   '<button data-action="offline-download" data-value="'+row.id+'"'+(job&&!job.failed?' disabled':'')+'>'+label+' · '+(row.remaining>1048576?(row.remaining/1048576).toFixed(1)+' MB':Math.ceil(row.remaining/1024)+' KB')+'</button>';
 }
 return '<li data-offline-collection="'+row.id+'"><strong>'+t(...collections[row.id])+'</strong><div>'+action+'</div></li>';
}
export function offlineView({language,rows,job,installable,installed}){
 const t=translate(language);
 return '<section class="companion-page"><button class="back-link" data-action="account">← '+t('Account','Tài khoản')+'</button><h1>'+t('Offline learning','Học ngoại tuyến')+'</h1>'+
  sectionTabs('offline',t('Offline learning','Học ngoại tuyến'),[
  ['downloads',t('Downloads','Bài đã tải'),'save','<p>'+t('Keep the collections you want on this device. Lessons and words you open online are also saved as space allows.','Tải trước những bộ bài bạn cần khi không có mạng. Atlas cũng lưu các bài bạn đã mở nếu máy còn chỗ.')+'</p>'+
  (rows?'<ul class="evidence-list offline-collections">'+rows.filter(row=>row.total&&collections[row.id]).map(row=>collectionRow(row,t,job)).join('')+'</ul>':'<p>'+t('Keep the published app open online while its offline library is installed.','Hãy kết nối mạng và giữ trang này mở để Atlas chuẩn bị các tệp cần tải.')+'</p><button data-action="offline-learning">'+t('Check availability','Kiểm tra lại')+'</button>')],
  ['install',t('Install app','Cài ứng dụng'),'screen','<h2>'+t('On your home screen','Trên màn hình chính')+'</h2>'+(installed?'<p>'+t('Running as an installed app.','Bạn đang dùng ứng dụng đã cài.')+'</p>':installable?'<button data-action="install-atlas">'+t('Install The Unfolding Atlas','Cài The Unfolding Atlas')+'</button>':'<p>'+t('Use Install app or Add to Home Screen in your browser menu when available.','Mở trình đơn của trình duyệt. Nếu thấy “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”, hãy chọn mục đó.')+'</p>')]])+'</section>';
}
const two=n=>String(n).padStart(2,'0');
export function calendarReminder(time,frequency,language,uid,now=new Date(),minutes=15){
 if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)||!['daily','weekdays'].includes(frequency)||!/^[a-zA-Z0-9-]+$/.test(uid)||![5,10,15,20,30].includes(minutes))throw TypeError('Invalid reminder');
 const t=translate(language),date=new Date(now),[hour,minute]=time.split(':').map(Number);
 date.setHours(hour,minute,0,0);if(date<=now)date.setDate(date.getDate()+1);
 if(frequency==='weekdays')while([0,6].includes(date.getDay()))date.setDate(date.getDate()+1);
 const local=date.getFullYear()+two(date.getMonth()+1)+two(date.getDate())+'T'+two(hour)+two(minute)+'00';
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Unfolding Atlas//Study//EN','BEGIN:VEVENT','UID:'+uid+'@unfolding-atlas',
  'DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+local,'DURATION:PT'+minutes+'M',
  'RRULE:'+(frequency==='daily'?'FREQ=DAILY':'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR'),
  'SUMMARY:'+t('English with The Unfolding Atlas','Học tiếng Anh với The Unfolding Atlas'),
  'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:English practice','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
export function reminderForm(t){
 return '<details class="evidence-detail"><summary>'+t('Calendar reminder','Nhắc học qua lịch')+'</summary><p>'+t('Download a recurring study time and add it to your calendar. You can change or remove its alert there.','Tải tệp rồi mở trong ứng dụng lịch để nhận lời nhắc. Muốn đổi giờ hay xóa lời nhắc, hãy chỉnh trong ứng dụng lịch.')+'</p><form class="companion-form" data-form="study-reminder"><label>'+t('Local time','Giờ địa phương')+'<input type="time" name="time" value="19:00" required></label><label>'+t('Repeat','Lặp lại')+'<select name="frequency"><option value="weekdays">'+t('Weekdays','Các ngày trong tuần')+'</option><option value="daily">'+t('Every day','Mỗi ngày')+'</option></select></label><button>'+t('Download calendar reminder','Tải lịch nhắc học')+'</button></form></details>';
}
