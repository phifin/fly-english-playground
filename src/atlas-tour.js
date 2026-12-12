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
  ['Your next activity is here. Come back to Home to resume saved work, or choose another activity below.',
   'Trang chủ gợi ý bài phù hợp. Bạn có thể học tiếp bài đang làm hoặc tự chọn bài bên dưới.']),
 step('goal','home','.daily-actions [data-action="goals"]',['Set your pace','Học theo lịch của bạn'],
  ['Choose what to practise, how long to study and when to see a reminder on Home.',
   'Chọn nội dung, thời lượng mỗi buổi và giờ nhắc học trên Trang chủ.']),
 step('play','home',game('little-open'),['Meet Nim','Làm quen với Nim'],
  ['Nim is your guide to the harbor. Listen and pick a picture, or turn over two matching cards. No reading needed.',
   'Nim là bạn dẫn đường ở bến cảng. Bé có thể nghe rồi chỉ tranh hoặc lật thẻ tìm đôi khi chưa biết đọc.']),
 step('build','home',game('atlas'),['Build at the harbor','Xây bến cảng'],
  ['Place toys wherever you like. Readers can also follow short instructions in English.',
   'Tự chọn chỗ đặt đồ chơi. Khi biết đọc, bé có thể thử làm theo gợi ý bằng tiếng Anh.']),
 step('adventure','home',game('adventures'),['Read and explore','Đọc và khám phá'],
  ['Follow clues through five challenges. Find the things you collect in Progress.',
   'Đọc gợi ý để vượt qua năm thử thách. Xem lại bộ sưu tập ở mục Tiến bộ.'],{reader:true}),
 tab('to-study','home','library',['Home → Study','Trang chủ → Học'],
  ['Select Study above to find a lesson by skill. You can also use Next for any step.',
   'Chọn Học trên thanh menu để tìm bài theo kỹ năng. Bạn cũng có thể bấm Tiếp ở bất kỳ bước nào.'],true),
 step('path','library','.guided-lessons .path-lesson',['Your path in Study','Lộ trình trong mục Học'],
  ['Each lesson names the skill you will practise. Follow the path or choose a subject instead.',
   'Mỗi bài đều ghi rõ kỹ năng sẽ luyện. Bạn có thể học lần lượt hoặc chọn chủ đề riêng.'],{reader:true}),
 step('open-words','library','[data-study-category="everyday"]',['Open Words & grammar','Mở Từ vựng và ngữ pháp'],
  ['Select this row to see its lessons and tools. Opening a subject does not start a lesson.',
   'Chạm vào hàng này để xem các bài học và công cụ tra cứu. Bạn chưa cần bắt đầu làm bài.'],{reader:true,expand:'everyday'}),
 step('words','library','[data-action="course-focus"][data-value="expressions"]',['Words and grammar','Học từ và ngữ pháp'],
  ['Lessons include examples and practice. The handbook explains rules and the dictionary gives meanings.',
   'Bài học có ví dụ và bài tập. Mở sổ tay để xem ngữ pháp, dùng từ điển để tra nghĩa.'],{reader:true,area:'everyday'}),
 step('collection','library','[data-action="course-vocabulary"]',['Review saved words','Ôn từ đã lưu'],
  ['Save words as you read. Return here to try recalling them before you see the answer.',
   'Lưu từ khi đọc. Quay lại đây để thử nhớ từ trước khi xem đáp án.'],{reader:true,area:'everyday'}),
 step('sound','library','[data-study-category="reading"]',['Read, listen & speak','Đọc, nghe và nói'],
  ['Open this subject in Study for books, recordings, dictation and conversations.',
   'Trong mục Học, mở nhóm này để đọc truyện, nghe chép hoặc luyện hội thoại.'],{reader:true}),
 step('open-exams','library','[data-study-category="exam"]',['Find exam practice','Tìm bài luyện thi'],
  ['Select Exam preparation to see the four exams and your planning tools.',
   'Chọn Luyện thi để xem bốn kỳ thi và cách lập kế hoạch ôn tập.'],{reader:true,expand:'exam'}),
 step('exams','library','[data-action="academic"]',['Choose a question type','Luyện từng dạng bài'],
  ['Open the overview here or choose an exam above. Search for a skill or try a separate check without hints.',
   'Mở danh sách kỳ thi ở đây hoặc chọn một kỳ thi bên trên. Tìm dạng bài cần luyện hoặc tự kiểm tra mà không dùng gợi ý.'],{reader:true,area:'exam'}),
 tab('to-progress','library','journal',['Study → Progress','Học → Tiến bộ'],
  ['Choose Progress on this bar to see your week and revisit mistakes.',
   'Chọn Tiến bộ trên thanh menu để xem tuần học và ôn câu sai.'],true),
 tab('play-progress','home','journal',['Home → Progress','Trang chủ → Tiến bộ'],
  ['Select Progress to see your week and your creations. Next works too.',
   'Chọn Tiến bộ để xem tuần học và tác phẩm của bé. Bạn cũng có thể bấm Tiếp.'],false),
 step('week','journal','.journal-summary:has(.week-strip)',['Your last seven days','Bảy ngày qua'],
  ['Compare your practice days with your goal. The counts for independent answers are separate.',
   'Xem số ngày đã học so với mục tiêu. Các câu tự làm đúng được tính riêng.']),
 step('review','journal','[data-progress-review]',['Revisit an answer','Xem lại câu sai'],
  ['From Progress, open Review for explanations and a chance to try again.',
   'Trong mục Tiến bộ, mở phần ôn tập để xem lời giải và thử lại.'],{reader:true}),
 tab('to-help','journal','help',['Progress → Help','Tiến bộ → Hướng dẫn'],
  ['Select Help for instructions on just one task, without repeating the tour.',
   'Chọn Hướng dẫn để tra cách làm một việc mà không cần xem lại cả chuyến tham quan.']),
 step('help','help','.help-search',['Find a quick answer','Tra cứu nhanh'],
  ['Try typing “dictation” or “backup”. Open an article for an example or a shortcut to that feature.',
   'Thử gõ “nghe chép” hoặc “sao lưu”. Mở một mục để xem cách làm và đường dẫn đến tính năng đó.']),
 tab('to-account','help','account',['Help → Account','Hướng dẫn → Tài khoản'],
  ['Choose your name to find learners, settings and downloads.',
   'Chọn tên bạn để đổi hồ sơ, chỉnh cài đặt hoặc tải bài học.']),
 step('account','account','.account-tools [data-action="settings"]',['Your settings','Cài đặt của bạn'],
  ['Manage display, sound and backups here. Finish to return, or replay this tour later from Help.',
   'Chỉnh giao diện, âm thanh và sao lưu ở đây. Bấm Xong để quay lại. Bạn có thể xem lại chuyến tham quan trong Hướng dẫn.'])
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
    <p id="guide-tour-copy">${t(...step.copy)}</p>
    <div class="tour-actions">
      <button type="button" data-action="atlas-skip">${t('Skip tour','Bỏ qua')}</button>
      ${index?`<button type="button" data-action="atlas-back">${t('Back','Trước')}</button>`:''}
      <button type="button" data-action="${last?'atlas-finish':'atlas-next'}" data-guide-forward aria-describedby="guide-tour-title guide-tour-copy">${last?t('Finish','Xong'):t('Next','Tiếp')} →</button>
    </div></aside>`;
}
