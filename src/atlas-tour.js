import {guideText} from './guide-text.js';
import {guidePortrait} from './guide-art.js';
import {translate} from './learning-doors.js';

// Each stop visits a real destination. A tour never dispatches a lesson action.
// A navigation stop still belongs to the page the learner is leaving.
// Only these safe transitions may be completed by activating the real target.
const step=(id,route,target,title,copy,extra={})=>({id,route,target,title,copy,...extra});
const tab=(id,route,action,title,copy,reader=false)=>step(id,route,
 action==='account'?'.masthead .account-pill':'.main-nav [data-action="'+action+'"]',title,copy,{action,reader});
const game=action=>'.game-choice:has([data-action="'+action+'"])';
const stops = [
 step('today','home','.daily-actions',['Start on Home','Bắt đầu ở Trang chủ'],
  ['Your next activity is here. Come back to Home to resume saved work, or switch to **Games with Nim**.',
   'Mở bài gợi ý để học tiếp. Nếu muốn chơi, chọn **Chơi cùng Nim** ở đầu trang.']),
 step('goal','home','.daily-actions [data-action="goals"]',['Set your pace','Đặt mục tiêu học'],
  ['Choose what to practise, how long to study and when to see a reminder on Home.',
   'Chọn nội dung và số phút muốn học mỗi buổi. Mở **Nhắc học** để đặt ngày và giờ nhắc trên Trang chủ.']),
 step('play','home',game('little-open'),['Meet Nim','Làm quen với Nim'],
  ['Nim is your guide to the harbor. Listen and pick a picture, or turn over two matching cards. No reading needed.',
   'Nếu bé chưa biết đọc, hãy cùng bé nghe tên đồ vật rồi chọn tranh. Bé cũng có thể thử lật thẻ tìm đôi.']),
 step('build','home',game('atlas'),['Build at the harbor','Xây cùng Nim'],
  ['Place toys wherever you like. Readers can also follow short instructions in English.',
   'Chọn đồ chơi rồi đặt ở bến cảng. Muốn thử thách hơn, nghe hoặc đọc lời nhắn của Nim rồi đặt đồ theo lời nhắn.']),
 step('adventure','home',game('adventures'),['Read and explore','Đọc và khám phá'],
  ['Follow clues through five challenges. Find the things you collect in **Progress**.',
   'Đọc gợi ý và giải câu đố ở từng chặng. Sau khi đi hết năm chặng, vào **Tiến bộ** để xem phần thưởng.'],{reader:true}),
 tab('to-study','home','library',['Home → Study','Trang chủ → Học'],
  ['Select **Study** above to find a lesson by skill. You can also use **Next** for any step.',
   'Chọn **Học** ở đầu trang để tìm bài theo kỹ năng. Bạn cũng có thể bấm **Tiếp** để Nim mở giúp.'],true),
 step('path','library','.guided-lessons .path-lesson',['Your path in Study','Tìm bài theo trình độ'],
  ['Each lesson names the skill you will practise. Follow the path or choose a subject instead.',
   'Trong mục **Theo trình độ**, bạn có thể học lần lượt hoặc chọn bài theo tên kỹ năng mình muốn luyện.'],{reader:true}),
 step('open-words','library','[data-study-category="everyday"]',['Open Words & grammar','Mở Từ vựng và ngữ pháp'],
  ['Select this row to see its lessons and tools. Opening a subject does not start a lesson.',
   'Chọn mục này để xem các bài học, sổ tay ngữ pháp và từ điển.'],{reader:true,expand:'everyday'}),
 step('words','library','[data-action="course-focus"][data-value="expressions"]',['Words and grammar','Học từ và ngữ pháp'],
  ['Lessons include examples and practice. The handbook explains rules and the dictionary gives meanings.',
   'Chọn một bài để xem ví dụ và làm thử. Khi cần, bạn có thể mở sổ tay ngữ pháp hoặc tra từ điển.'],{reader:true,area:'everyday'}),
 step('collection','library','[data-action="course-vocabulary"]',['Review saved words','Ôn từ đã lưu'],
  ['Save words as you read. Return here to try recalling them before you see the answer.',
   'Khi đọc truyện, bạn có thể lưu từ mới. Vào đây để ôn lại, thử nhớ nghĩa trước khi xem đáp án.'],{reader:true,area:'everyday'}),
 step('sound','library','[data-study-category="reading"]',['Read, listen & speak','Đọc, nghe và nói'],
  ['Open this subject in Study for books, recordings, dictation and conversations.',
   'Mở mục này để tìm truyện, nghe và chép lại từng câu hoặc tập trả lời trong hội thoại.'],{reader:true}),
 step('open-exams','library','[data-study-category="exam"]',['Find exam practice','Tìm bài luyện thi'],
  ['Select **Exam preparation** to see the four exams and your planning tools.',
   'Mở **Luyện thi** để chọn kỳ thi bạn muốn ôn. Bạn có thể luyện từng dạng bài hoặc lập kế hoạch ôn thi.'],{reader:true,expand:'exam'}),
 step('exams','library','[data-action="academic"]',['Choose a question type','Luyện từng dạng bài'],
  ['Choose an exam. Open **Practice** to find a question type or **Checkpoints** to try a set without word help.',
   'Chọn kỳ thi rồi vào **Luyện tập** để tìm dạng câu hỏi. Muốn tự làm bài không dùng gợi ý, chọn **Kiểm tra**.'],{reader:true,area:'exam'}),
 tab('to-progress','library','journal',['Study → Progress','Học → Tiến bộ'],
  ['Choose **Progress** on this bar to see your week and revisit mistakes.',
   'Chọn **Tiến bộ** để xem mình đã học mấy ngày trong tuần và tìm lại những câu từng làm sai.'],true),
 tab('play-progress','home','journal',['Home → Progress','Trang chủ → Tiến bộ'],
  ['Select **Progress** to see your week and your creations. Next works too.',
   'Chọn **Tiến bộ** để xem bé đã học những ngày nào và đã tạo được gì. Bạn cũng có thể bấm Tiếp.'],false),
 step('week','journal','.journal-summary:has(.week-strip)',['Your last seven days','Bảy ngày qua'],
  ['Compare your practice days with your goal. The counts for independent answers are separate.',
   'So sánh số ngày đã học với mục tiêu tuần. Atlas tính riêng số câu bạn làm đúng mà không xem gợi ý.']),
 step('review','journal','[data-progress-review]',['Revisit an answer','Xem lại câu sai'],
  ['From Progress, open **Review** for explanations and a chance to try again.',
   'Mở phần ôn tập rồi chọn **Sổ câu sai** để xem lời giải và thử lại.'],{reader:true}),
 tab('to-help','journal','help',['Progress → Help','Tiến bộ → Hướng dẫn'],
  ['Select **Help** for instructions on just one task, without repeating the tour.',
   'Chọn **Hướng dẫn** để tìm cách làm một việc cụ thể, chẳng hạn như lưu từ mới.']),
 step('help','help','.help-search',['Find a quick answer','Tra cứu nhanh'],
  ['Try typing “dictation” or “backup”. Open an article for an example or a shortcut to that feature.',
   'Gõ “nghe chép” hoặc “sao lưu”. Chọn một câu hỏi để đọc cách làm và mở mục liên quan.']),
 tab('to-account','help','account',['Help → Account','Hướng dẫn → Tài khoản'],
  ['Choose **your name** to find learners, settings and downloads.',
   'Chọn **tên bạn** ở đầu trang để đổi người học, mở cài đặt hoặc tải bài về máy.']),
 step('account','account','.account-tools [data-action="settings"]',['Your settings','Cài đặt của bạn'],
  ['Manage display, sound and backups here. **Finish** to return, or replay this tour later from **Help**.',
   'Mở cài đặt để chỉnh âm thanh, giao diện hoặc sao lưu bài làm. Bấm **Xong** để quay lại. Để xem lại, vào “Hướng dẫn” và chọn **Khám phá Atlas**.'])
];

const memory = new Map();
const key = owner => 'atlas-tour-v1:' + owner;
function resumeId(owner) {
  if (memory.has(owner)) return memory.get(owner);
  try { return localStorage.getItem(key(owner)); } catch { return null; }
}
export function rememberStop(owner,id) {
  memory.set(owner,id);
  try {
    if (id) localStorage.setItem(key(owner),id);
    else localStorage.removeItem(key(owner));
  } catch { /* Guidance is still available in this tab. */ }
}
export function startAtlasTour(owner,readerReady,origin,y) {
  const route = stops.filter(stop => readerReady ? stop.id!=='play-progress' : !stop.reader);
  const index = Math.max(0,route.findIndex(stop => stop.id === resumeId(owner)));
  return {owner, origin, y, route, index};
}
export function labelTourEntry(root,owner,language) {
  if (!owner || !resumeId(owner)) return;
  for (const button of root.querySelectorAll('main [data-action="atlas-tour"]')) {
    button.dataset.tourContinue='true';
    button.textContent=translate(language)('Continue tour','Xem tiếp hướng dẫn');
  }
}
export function tourTarget(root,step) {
  const group = root.querySelector('[data-study-category="'+step.area+'"]')?.closest('details');
  if(step.route==='library'){
    for(const item of root.querySelectorAll('.study-area'))item.open=item===group;
  }
  return (group??root).querySelector(step.target);
}
export function atlasCoach({route,index},language) {
  const t=translate(language), step=route[index], last=index===route.length-1;
  const label=t('Explore Atlas','Khám phá Atlas');
  return `<aside class="guide-bubble screen-tour product-tour" data-guide-mode="atlas" data-guide-topic="atlas" data-guide-step="${step.id}" aria-label="${label}">
    <div class="tour-heading">${guidePortrait()}<div class="tour-chapters">
      <span class="guide-step-count">${label} · ${index+1}/${route.length} ⌄</span>
      <strong id="guide-tour-title">${t(...step.title)}</strong>
      <select data-tour-jump aria-label="${t('Jump to another part of the tour','Chuyển đến mục khác')}">
       ${route.map((stop,i)=>`<option value="${stop.id}" ${index===i?'selected':''}>${i+1}. ${t(...stop.title)}</option>`).join('')}
      </select>
    </div></div>
    <button type="button" class="tour-close" data-action="atlas-pause" aria-label="${t('Pause tour','Tạm dừng hướng dẫn')}">×</button>
    <p id="guide-tour-copy">${guideText(t(...step.copy))}</p>
    <div class="tour-actions">
      <button type="button" data-action="atlas-skip">${t('Skip tour','Bỏ qua')}</button>
      ${index?`<button type="button" data-action="atlas-back">${t('Back','Trước')}</button>`:''}
      <button type="button" data-action="${last?'atlas-finish':'atlas-next'}" data-guide-forward aria-describedby="guide-tour-title guide-tour-copy">${last?t('Finish','Xong'):t('Next','Tiếp')} <span data-guide-arrow aria-hidden="true">→</span></button>
    </div></aside>`;
}
