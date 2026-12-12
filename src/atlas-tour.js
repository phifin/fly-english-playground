import {guidePortrait} from './guide-art.js';
import {translate} from './learning-doors.js';

// Each stop visits a real destination. A tour never dispatches a lesson action.
const stops = [
  {id:'today', route:'home', target:'[data-home-recommended]',
    title:['Pick up where you left off','Học tiếp từ lần trước'],
    copy:['Home suggests a next step from your goal and saved work. You can always choose another activity.',
      'Atlas gợi ý bài tiếp theo dựa vào mục tiêu và bài đang học. Bạn vẫn có thể tự chọn bài khác.']},
  {id:'goal', route:'home', target:'.daily-actions [data-action="goals"]',
    title:['Set your own pace','Chọn nhịp học'],
    copy:['Choose a focus, session length and study days. You can also add a reminder to your calendar.',
      'Chọn nội dung, thời lượng mỗi buổi và số ngày học. Bạn cũng có thể đặt lịch nhắc học.']},
  {id:'play', route:'home', target:'.game-link[data-action="little-open"]',
    title:['Play together','Chơi cùng Nim'],
    copy:['Listen and find a picture, or turn over matching pairs. Both work before a child can read.',
      'Bé có thể nghe và chọn tranh hoặc lật thẻ tìm đôi, kể cả khi chưa biết đọc.']},
  {id:'build',route:'home',target:'.game-link[data-action="atlas"]',
    title:['Make a little world','Tự tay xây bến cảng'],
    copy:['Place toys in the harbor. Follow Nim’s requests when you feel ready to read.',
      'Đặt đồ chơi quanh bến cảng. Khi đã biết đọc, bé có thể thử làm theo lời nhờ của Nim.']},
  {id:'adventure',route:'home',target:'.game-link[data-action="adventures"]',reader:true,
    title:['Follow a story','Theo chân Nim'],
    copy:['Read clues and solve five English tasks on each journey. You can revisit your discoveries in Progress.',
      'Đọc manh mối và vượt qua năm thử thách tiếng Anh. Xem lại những gì bạn tìm được ở mục Tiến bộ.']},
  {id:'path',route:'library',target:'#study-path-heading',reader:true,
    title:['Study at your level','Học theo lộ trình'],
    copy:['Follow the lessons in order or go straight to the skill you need. For a short session, try five quick questions.',
      'Học lần lượt hoặc chọn ngay kỹ năng bạn cần. Khi ít thời gian, thử luyện nhanh năm câu.']},
  {id:'words',route:'library',area:'everyday',target:'[data-action="course-focus"][data-value="expressions"]',reader:true,
    title:['Learn words and grammar','Học từ và ngữ pháp'],
    copy:['Lessons include examples and practice. Use the handbook for a rule or the dictionary for a meaning.',
      'Bài học có ví dụ và bài tập. Mở sổ tay để xem ngữ pháp, dùng từ điển để tra nghĩa.']},
  {id:'collection',route:'library',area:'everyday',target:'[data-action="course-vocabulary"]',reader:true,
    title:['Keep words for later','Ôn từ đã lưu'],
    copy:['Save expressions while reading or looking up a word. Come here to recall them from memory.',
      'Lưu từ, cụm từ khi đọc hoặc tra cứu. Quay lại đây để thử nhớ trước khi xem đáp án.']},
  {id:'sound',route:'library',area:'reading',target:'[data-action="course-readings"]',reader:true,
    title:['Read, listen and reply','Đọc, nghe và đáp lời'],
    copy:['Readers remember your page. In this same section, listen to stories, take dictation or practise a conversation.',
      'Thư viện ghi nhớ trang đang đọc. Cũng tại đây, bạn có thể nghe kể chuyện, nghe chép hoặc luyện hội thoại.']},
  {id:'exams',route:'library',area:'exam',target:'[data-action="academic"]',reader:true,
    title:['Prepare for your exam','Ôn đúng dạng đề'],
    copy:['Choose an exam, plan your study and practise a question type. Separate checkpoints let you try fresh questions without hints.',
      'Chọn kỳ thi, lập kế hoạch và luyện từng dạng câu hỏi. Bài kiểm tra riêng có câu hỏi mới và không có gợi ý.']},
  {id:'week',route:'journal',target:'.journal-summary h2',
    title:['Follow your week','Nhìn lại tuần học'],
    copy:['See which days you practised and compare them with your goal. Your creations are here too.',
      'Xem những ngày đã học, đối chiếu với mục tiêu tuần và tìm lại các tác phẩm của bạn.']},
  {id:'review',route:'journal',target:'[data-progress-review]',reader:true,
    title:['Learn from a mistake','Học từ câu sai'],
    copy:['Revisit an answer with its explanation, then try again. A separate check-in helps you see what you remember.',
      'Xem lời giải cho câu sai rồi thử lại. Dùng bài kiểm tra ngắn để xem bạn còn nhớ gì.']},
  {id:'account',route:'account',target:'.account-tools [data-action="settings"]',
    title:['Make Atlas yours','Cài đặt theo ý bạn'],
    copy:['Account holds your learners, preferences, offline downloads and backups. You can replay this tour from Home.',
      'Trong Tài khoản, bạn có thể đổi hồ sơ, chỉnh cài đặt, tải bài học và sao lưu. Mở lại chuyến tham quan từ Trang chính.']}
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
  const route = stops.filter(stop => readerReady || !stop.reader);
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
  if (group) group.open=true;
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
