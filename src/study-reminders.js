// A reminder belongs to this browser and the active learner. It never creates
// a learning event, requests notification permission or starts background work.
const weekdays=[1,2,3,4,5,6,0];
const timePattern=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
export const reminderKey=owner=>'atlas-home-reminder-v1:'+owner;
const dayKey=now=>[now.getFullYear(),now.getMonth()+1,now.getDate()].join('-');

export function schedule(time,days){
 if(typeof time!=='string'||!timePattern.test(time)||!Array.isArray(days)||!days.length||!days.every(n=>weekdays.includes(n)))return null;
 return {time,days:weekdays.filter(n=>days.includes(n))};
}
export function loadReminder(owner){
 try{
  if(!owner)return null;
  const saved=JSON.parse(localStorage.getItem(reminderKey(owner)));
  const value=schedule(saved?.time,saved?.days);
  if(value&&typeof saved.dismissed==='string')value.dismissed=saved.dismissed;
  return value;
 }catch{return null;}
}
export function storeReminder(owner,value){
 if(!owner)return false;
 try{
  const key=reminderKey(owner);
  if(!value)localStorage.removeItem(key);
  else localStorage.setItem(key,JSON.stringify(value));
  return localStorage.getItem(key)===(value?JSON.stringify(value):null);
 }catch{return false;}
}
export function dismissReminder(owner,now=new Date()){
 const value=loadReminder(owner);
 return !value||storeReminder(owner,{...value,dismissed:dayKey(now)});
}
export function dueReminder(value,week,weekly,now=new Date()){
 if(!value||week.at(-1)?.active||week.filter(x=>x.active).length>=weekly)return false;
 const [hour,minute]=value.time.split(':').map(Number);
 return value.days.includes(now.getDay())&&value.dismissed!==dayKey(now)&&
  now.getHours()*60+now.getMinutes()>=hour*60+minute;
}

const shortDay=(n,t)=>t(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][n],n?'T'+(n+1):'CN');
const fullDay=(n,t)=>t(['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][n],
 ['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'][n]);
export function reminderStatus(value,t){
 return !value?t('Off','Tắt'):value.time+' · '+(value.days.length===7?t('Every day','Hằng ngày'):value.days.map(n=>shortDay(n,t)).join(', '));
}
export function reminderSettings(t,value,weekly){
 const active=value?.days??({1:[1],3:[1,3,5],5:[1,2,3,4,5],7:weekdays})[weekly]??[1,3,5];
 return `<details class="home-reminder-tools" data-disclosure="home-reminder">
  <summary><span>${t('Home reminders','Nhắc học trên Trang chủ')}<small data-reminder-status>${reminderStatus(value,t)}</small></span></summary>
  <p>${t('A reminder appears on Home after your chosen time, only in this browser. It stays quiet once you practise today or meet your weekly goal.',
   'Chỉ nhắc trong trình duyệt này. Atlas sẽ bỏ qua nếu hôm nay bạn đã học hoặc đã đạt mục tiêu tuần.')}</p>
  <form class="companion-form" data-form="home-reminder">
   <label>${t('Local time','Giờ địa phương')}<input name="remindTime" type="time" required value="${value?.time??'19:00'}"></label>
   <fieldset><legend>${t('Remind me on','Chọn ngày nhắc')}</legend>
    <div class="reminder-days">${weekdays.map(n=>`<label><input name="weekday" type="checkbox" value="${n}" aria-label="${fullDay(n,t)}" ${active.includes(n)?'checked':''}><span aria-hidden="true">${shortDay(n,t)}</span></label>`).join('')}</div>
   </fieldset>
   <div class="reminder-actions">
    <button type="submit" class="primary" name="intent" value="save">${value?t('Save changes','Lưu thay đổi'):t('Turn on reminders','Bật nhắc học')}</button>
    <button type="submit" class="text-button" name="intent" value="off" formnovalidate ${value?'':'hidden'}>${t('Turn off','Tắt nhắc học')}</button>
   </div>
   <div role="status" data-reminder-feedback></div>
  </form>
 </details>`;
}
export function saveReminderForm(owner,form,data,t){
 const message=form.querySelector('[data-reminder-feedback]');
 const off=data.get('intent')==='off';
 const next=off?null:schedule(data.get('remindTime'),data.getAll('weekday').map(Number));
 if(!off&&!next){
  message.textContent=t('Choose a time and at least one day.','Hãy chọn giờ và ít nhất một ngày.');
  form.querySelector('[name="weekday"]')?.focus({preventScroll:true});
  return;
 }
 if(!storeReminder(owner,next)){
  message.textContent=t('Cannot save the change in this browser. Check site storage and try again.','Chưa lưu được. Hãy kiểm tra quyền lưu dữ liệu của trình duyệt rồi thử lại.');
  return;
 }
 form.closest('details').querySelector('[data-reminder-status]').textContent=reminderStatus(next,t);
 const save=form.querySelector('[value="save"]');
 save.textContent=off?t('Turn on reminders','Bật nhắc học'):t('Save changes','Lưu thay đổi');
 form.querySelector('[value="off"]').hidden=off;
 if(off)save.focus({preventScroll:true});
 message.textContent=off?t('Home reminders are off.','Đã tắt nhắc học ở Trang chủ.'):t('Reminders are on in this browser.','Đã bật nhắc học trong trình duyệt này.');
}

// Reread the local clock on each minute boundary to respect time-zone changes.
// Replace only the status, never the lesson, focus or an in-progress tutorial.
export function watchStudyDate(root,owner,html,onChange){
 if(!root||!owner)return;
 const date=()=>new Date().toDateString()+' '+Intl.DateTimeFormat().resolvedOptions().timeZone;
 const initial=date();
 // Home already rendered the initial plan. Compare from the next tick
 // instead of deriving it twice more during the same navigation.
 let timer,current=html?root.innerHTML:undefined;
 const schedule=()=>{timer=setTimeout(update,60000-Date.now()%60000);};
 const update=()=>{
  clearTimeout(timer);
  if(!root.isConnected||document.hidden)return;
  if(date()!==initial){onChange();return;}
  const next=html?.();
  if(next!==current){
   current=next;
   root.innerHTML=next;
  }
  schedule();
 };
 const changed=e=>{if(!e.key||e.key===reminderKey(owner))update();};
 document.addEventListener('visibilitychange',update);
 window.addEventListener('storage',changed);
 if(!document.hidden)schedule();
 return ()=>{
  clearTimeout(timer);
  document.removeEventListener('visibilitychange',update);
  window.removeEventListener('storage',changed);
 };
}
