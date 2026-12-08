// A foreground navigation or explicit save owns its wait. Typing, background
// synchronization and small local interactions never mount a waiting surface.
export function waitLabel(control,t) {
 const action=control?.dataset?.action, form=control?.closest?.('form')?.dataset.form;
 if (['academic','academic-track','academic-resume','academic-start','academic-record'].includes(action)) return t('Opening exam practice','Đang mở bài luyện thi');
 if (['course','course-focus','course-readings','course-book','course-words','course-grammar','course-listening','course-vocabulary','course-resume','course-unit'].includes(action)) return t('Opening your study materials','Đang mở học liệu');
 if (['studio','studio-stories','studio-dictation','studio-conversations','studio-story'].includes(action)) return t('Preparing listening practice','Đang chuẩn bị bài luyện nghe');
 if (['journal','review','guardian','guardian-child','checks'].includes(action)) return t('Gathering your learning record','Đang mở sổ học tập');
 if (['begin','study-begin','quick-start','little-open','adventures'].includes(action)) return t('Preparing your activity','Đang chuẩn bị hoạt động');
 if (['cloud-restore','cloud-sync','cloud-link-confirm'].includes(action)) return t('Connecting your saved progress','Đang kết nối tiến độ đã lưu');
 if (['academic-paper','course-paper','check-in'].includes(form)) return t('Saving your answers','Đang lưu câu trả lời');
 return '';
}

export function foregroundWait(control,t) {
 const message=waitLabel(control,t);
 if (!message) return ()=>{};
 let dialog, recovery;
 const delay=setTimeout(()=>{
  if (document.querySelector('dialog[open]')||document.hidden) return;
  dialog=document.createElement('dialog');
  dialog.className='atlas-wait';dialog.setAttribute('aria-labelledby','atlas-wait-title');
  const emblem=document.createElement('img');emblem.alt='';emblem.width=54;emblem.height=54;emblem.src='./assets/atlas-mark.svg';
  const heading=document.createElement('h2');heading.id='atlas-wait-title';heading.tabIndex=-1;heading.textContent=message;
  const trail=document.createElement('div');trail.className='wait-trail';trail.setAttribute('aria-hidden','true');trail.append(document.createElement('i'),document.createElement('i'),document.createElement('i'));
  dialog.append(emblem,heading,trail);document.body.append(dialog);dialog.showModal();
  heading.focus({preventScroll:true});dialog.addEventListener('cancel',event=>event.preventDefault());
  recovery=setTimeout(()=>{
   const note=document.createElement('p');note.textContent=t('This is taking longer than usual. You can wait or reopen the app.','Có thể mất thêm một lúc. Bạn có thể chờ hoặc mở lại ứng dụng.');
   const reopen=document.createElement('button');reopen.type='button';reopen.textContent=t('Reopen Atlas','Mở lại Atlas');reopen.addEventListener('click',()=>location.reload());
   dialog.append(note,reopen);
  },12000);
 },450);
 return ()=>{
  clearTimeout(delay);clearTimeout(recovery);
  if(!dialog)return;
  const hadFocus=dialog.contains(document.activeElement);
  dialog.close();dialog.remove();dialog=null;
  if(hadFocus&&!control?.isConnected&&!document.querySelector('dialog[open]'))document.querySelector('main h1')?.focus({preventScroll:true});
 };
}
