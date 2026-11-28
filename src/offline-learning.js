import {translate} from './learning-doors.js';

const collections={
 lessons:['Lessons, readers & grammar','Bài học, bài đọc và ngữ pháp'],exams:['Exam preparation','Bài luyện thi'],
 audio:['Listening lessons & recorded sentences','Bài luyện nghe và câu ghi âm'],stories:['Narrated stories & conversations','Truyện kể có thu âm và hội thoại'],
 dictionary:['English dictionary & vocabulary tools','Từ điển tiếng Anh và công cụ học từ']
};
export function offlineMessage(collection){
 const worker=navigator.serviceWorker?.controller;
 if(!worker)return Promise.resolve(null);
 return new Promise((resolve,reject)=>{
  const channel=new MessageChannel();
  const timeout=setTimeout(()=>{channel.port1.close();reject(Error('Download timed out. / Đã hết thời gian tải.'));},120000);
  channel.port1.onmessage=e=>{clearTimeout(timeout);channel.port1.close();e.data?.error?reject(Error('Download interrupted. Reconnect and try again. / Tải bị gián đoạn. Hãy kết nối mạng rồi thử lại.')):resolve(e.data.rows);};
  worker.postMessage(collection?{type:'DOWNLOAD_COLLECTION',collection}:{type:'COLLECTION_STATUS'},[channel.port2]);
 });
}
export function offlineView({language,rows,installable,installed}){
 const t=translate(language);
 return '<section class="companion-page"><button class="back-link" data-action="account">← '+t('Account','Tài khoản')+'</button><h1>'+t('Offline learning','Học ngoại tuyến')+'</h1>'+
  '<p>'+t('Keep the collections you want on this device. Lessons and words you open online are also saved as space allows.','Chọn bộ học liệu muốn lưu trên thiết bị. Bài học và từ bạn đã mở khi có mạng cũng được lưu khi còn dung lượng.')+'</p>'+
  (rows?'<ul class="evidence-list">'+rows.filter(row=>row.total&&collections[row.id]).map(row=>'<li><strong>'+t(...collections[row.id])+'</strong>'+(row.ready?'✓ '+t('Ready offline','Đã sẵn sàng ngoại tuyến'):'<button data-action="offline-download" data-value="'+row.id+'">'+t('Download','Tải về')+' · '+Math.ceil(row.remaining/1024)+' KB</button>')+'</li>').join('')+'</ul>':'<p>'+t('Keep the published app open online while its offline library is installed.','Hãy mở ứng dụng chính thức khi có mạng để cài thư viện ngoại tuyến.')+'</p><button data-action="offline-learning">'+t('Check availability','Kiểm tra lại')+'</button>')+
  '<h2>'+t('On your home screen','Trên màn hình chính')+'</h2>'+(installed?'<p>'+t('Running as an installed app.','Bạn đang dùng ứng dụng đã cài.')+'</p>':installable?'<button data-action="install-atlas">'+t('Install The Unfolding Atlas','Cài The Unfolding Atlas')+'</button>':'<p>'+t('Use Install app or Add to Home Screen in your browser menu when available.','Trong trình duyệt hỗ trợ, mở trình đơn rồi chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính.')+'</p>')+'</section>';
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
 return '<details class="evidence-detail"><summary>'+t('Calendar reminder','Nhắc học qua lịch')+'</summary><p>'+t('Download a recurring study time and add it to your calendar. You can change or remove its alert there.','Tải lịch học lặp lại và thêm vào ứng dụng lịch. Bạn có thể đổi hoặc xóa nhắc nhở trong lịch.')+'</p><form class="companion-form" data-form="study-reminder"><label>'+t('Local time','Giờ địa phương')+'<input type="time" name="time" value="19:00" required></label><label>'+t('Repeat','Lặp lại')+'<select name="frequency"><option value="weekdays">'+t('Weekdays','Các ngày trong tuần')+'</option><option value="daily">'+t('Every day','Mỗi ngày')+'</option></select></label><button>'+t('Download calendar reminder','Tải lịch nhắc học')+'</button></form></details>';
}
