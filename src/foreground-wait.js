// A foreground navigation or explicit save owns its wait. Typing, background
// synchronization and small local interactions never mount a waiting surface.
// Use the initiating control even after a navigation replaces its screen.
// Submit events identify the form explicitly (Enter and touch need no focused button).
const labels=[
 [['Opening exam practice','Đang mở bài luyện thi'],'academic academic-track academic-resume academic-start academic-record academic-rehearse academic-home academic-index path-paper'],
 [['Opening your study path','Đang mở lộ trình học'],'path-open path-plan path-lab path-evidence path-return path-area path-tab'],
 [['Finding lessons','Đang tìm bài học'],'path-books path-book-kind path-book-clear path-book-list path-book-retry path-related path-deepen language-workshops context-shelf context-clear'],
 [['Opening your lesson','Đang mở bài học'],'open-search-hit path-unit path-begin path-book-open path-book-resume path-book-start path-book-required path-book-review path-book-another path-book-repeat path-field-open path-field-again path-drill-open path-drill-again context-open context-again context-retry course-unit course-resume course-practise course-retry course-last'],
 [['Opening your study materials','Đang mở học liệu'],'library course course-focus course-readings course-book course-words course-grammar course-listening course-vocabulary course-resume-reading course-note-practice course-home course-read-result'],
 [['Preparing listening practice','Đang chuẩn bị bài luyện nghe'],'studio studio-stories studio-dictation studio-conversations studio-story studio-scenario studio-replay studio-narration studio-passage studio-dictation-next studio-change-recording'],
 [['Gathering your learning record','Đang mở sổ học tập'],'daily-progress journal review guardian guardian-child checks check-start check-record'],
 [['Preparing your activity','Đang chuẩn bị hoạt động'],'begin activity study-begin quick-start little-open little-books little-book-open adventures atlas memory-open picture-play start-placement'],
 [['Returning to your page','Đang mở lại trang'],'history-restore'],
 [['Opening Help','Đang mở hướng dẫn'],'help help-replay atlas-tour'],
 [['Connecting your saved progress','Đang kết nối tiến độ đã lưu'],'cloud-restore cloud-sync cloud-link-confirm']
];
const byAction=new Map(labels.flatMap(([copy,actions])=>actions.split(' ').map(action=>[action,copy])));
export function waitLabel(control,t) {
 const {action,value}=control?.dataset??{};
 if(action==='path-tab'&&['fields','books'].includes(value))return t('Opening the lesson collection','Đang mở kho bài học');
 const copy=byAction.get(action);
 if(copy)return t(...copy);
 if(action)return '';
 const form=control?.dataset?.form??control?.closest?.('form')?.dataset.form;
 if(form==='book-filter')return t('Finding lessons','Đang tìm bài học');
 if(['word-search','reader-lookup'].includes(form))return t('Looking up this word','Đang tra từ');
 if(['drill-number','book-position'].includes(form))return t('Opening your practice round','Đang mở lượt luyện tập');
 if(['academic-paper','course-paper','check-in','personal-check','reading-check'].includes(form))return t('Saving your answers','Đang lưu câu trả lời');
 return '';
}

export function foregroundWait(control,t) {
 const message=waitLabel(control,t);
 if (!message) return ()=>{};
 let dialog,recovery;
 function show(){
  if(document.hidden){document.addEventListener('visibilitychange',show,{once:true});return;}
  if(dialog||document.querySelector('dialog[open]'))return;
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
 }
 const delay=setTimeout(show,450);
 return ()=>{
  document.removeEventListener('visibilitychange',show);
  clearTimeout(delay);clearTimeout(recovery);
  if(!dialog)return;
  const hadFocus=dialog.contains(document.activeElement);
  dialog.close();dialog.remove();dialog=null;
  if(hadFocus&&!control?.isConnected&&!document.querySelector('dialog[open]'))document.querySelector('main h1')?.focus({preventScroll:true});
 };
}
