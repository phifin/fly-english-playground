// Short previews for the other sections on this page. A section with its own
// stop in the current tour already has an explanation. Its compass still opens
// the fuller, local instructions when the learner chooses that tab.
const sections={
 exam:{
  lessons:['Start with the worked example. Choose a question type to learn how to answer it, or **continue your lesson**.',
   'Đọc ví dụ và chọn **Xem lời giải**. Sau đó chọn một dạng câu hỏi để học cách làm hoặc học tiếp bài đang dở.'],
  practice:['Search by title or question type. Choose **In progress** under Progress to find an unfinished set.',
   'Tìm bài theo tên hoặc dạng câu hỏi. Muốn làm tiếp bài dở, chọn **Đang làm** trong mục Tiến độ rồi bấm **Tìm bài**.'],
  checks:['Test yourself without word help. **Open checkpoint** lets you work at your own pace. **Time this attempt** shows elapsed time.',
   'Thử sức mà không tra từ. Chọn **Làm bài** để tự làm hoặc **Bấm giờ** để biết mình làm trong bao lâu.'],
  history:['Choose **Review answers** beside a score to compare your answers with the explanations. Each submission has its own entry.',
   'Mỗi lần nộp bài có một dòng kết quả riêng. Bấm **Xem bài làm** bên cạnh điểm số để đối chiếu đáp án và đọc lời giải.'],
  plan:['Choose how many minutes to study per session. Add your exam date or a target if you like, then **save your plan**.',
   'Chọn số phút muốn ôn mỗi buổi. Bạn có thể thêm ngày thi hoặc mục tiêu rồi bấm **Lưu kế hoạch**.']
 },
 home:{
  study:['See today’s suggestion, or choose a subject below it to find your own lesson.',
   'Mở bài gợi ý hôm nay hoặc chọn một trong các hình bên dưới để tự tìm bài.'],
  games:['Choose picture games for listening or a story adventure for reading clues.',
   'Chọn trò chơi với tranh để luyện nghe hoặc mở một chuyến phiêu lưu để tập đọc manh mối.']
 },
 study:{
  subjects:['Open a subject to see the tools for that skill, or choose **Study paths** to follow a goal.',
   'Mở một chủ đề để xem các mục bên trong. Nếu muốn học theo thứ tự gợi ý, chọn **Lộ trình học**.'],
  level:['Pick a short lesson at your current level. Use **Change level** above to adjust the list.',
   'Chọn một bài ngắn ở trình độ hiện tại. Nếu bài quá dễ hoặc quá khó, bấm **Đổi trình độ** ở đầu trang.']
 },
 everyday:{
  lessons:['Search for a topic, then choose a skill and level to narrow the lessons.',
   'Gõ chủ đề muốn học. Chọn thêm kỹ năng và trình độ để tìm bài vừa sức.'],
  tools:['Look up a word, check a grammar rule or practise the words you saved.',
   'Tra từ, xem ví dụ ngữ pháp hoặc ôn những từ bạn đã lưu.']
 },
 progress:{
  overview:['Choose a day to see your activities, answers and tracked time. The arrows change weeks.',
   'Chọn một ngày để xem số bài, số câu và thời gian đã ghi lại. Dùng mũi tên để đổi tuần.'],
  skills:['See your independent answers at each level and revisit recent writing.',
   'Xem số câu bạn tự làm đúng ở từng trình độ và đọc lại các bài viết gần đây.'],
  games:['Look back at the discoveries and creations you collected with Nim.',
   'Xem lại phần thưởng từ các câu chuyện và những gì bạn đã tạo cùng Nim.']
 },
 review:{
  due:['Practise the questions and words due today. If none are due, start a short practice.',
   'Ôn câu hỏi và từ đã đến hạn. Nếu hôm nay chưa có gì cần ôn, bạn có thể chọn **Luyện nhanh**.'],
  mistakes:['Open a past mistake to compare your answer with its explanation before trying again.',
   'Mở một câu từng làm sai để xem lại câu trả lời và đọc lời giải trước khi thử lại.']
 },
 account:{
  account:['Check where your work is saved. Open **Settings & backup** to keep a copy.',
   'Xem bài làm đang lưu ở đâu. Mở **Cài đặt và sao lưu** nếu bạn muốn tải một bản về máy.'],
  learners:['Choose your name or add a learner. Each profile has its own history.',
   'Chọn tên bạn hoặc thêm hồ sơ cho người khác. Mỗi hồ sơ có lịch sử học riêng.']
 },
 goals:{
  goal:['Choose your focus, minutes per session and days per week. Select **Save my goal**.',
   'Chọn nội dung, số phút mỗi buổi và số ngày mỗi tuần rồi bấm **Lưu mục tiêu**.'],
  reminders:['Choose the days and time for your Home reminder on this browser.',
   'Chọn những ngày và giờ bạn muốn nhận lời nhắc trên Trang chủ của trình duyệt này.']
 },
 offline:{
  downloads:['While online, download a collection and wait for it to finish before disconnecting.',
   'Khi còn mạng, chọn **Tải về** cạnh bộ bài cần học. Đợi tải xong trước khi ngắt mạng.'],
  install:['Follow the steps for this browser. Download collections separately for offline use.',
   'Xem cách thêm Atlas vào màn hình chính. Để học khi mất mạng, bạn cần tải riêng bộ bài muốn học.']
 },
 settings:{
  learn:['Choose a learning style and decide whether Nim should introduce new pages automatically.',
   'Chọn cách học và bật hoặc tắt hướng dẫn tự động khi vào một mục mới.'],
  display:['Change the interface language, sound or motion. Try Eco for fewer effects.',
   'Đổi ngôn ngữ, âm thanh hoặc chuyển động. Chọn **Tiết kiệm** nếu bạn muốn giảm hiệu ứng.'],
  backup:['Keep a private backup before clearing browser data. Check your profile before importing.',
   'Tải bản sao lưu trước khi xóa dữ liệu trình duyệt. Kiểm tra tên hồ sơ trước khi khôi phục từ tệp.'],
  family:['Open **Family learning** to see a child’s progress and choose an activity together.',
   'Mở **Học cùng con** để xem bé đã học gì và chọn bài cho bé.']
 },
 family:{
  progress:['Check the learner’s name and review the last seven days together.',
   'Kiểm tra tên bé rồi cùng xem lại những gì bé đã học trong bảy ngày qua.'],
  assignment:['Choose an activity for this learner. Select **Set task** to put it on their Home page.',
   'Chọn hoạt động cho bé rồi bấm **Giao bài**. Bé sẽ thấy bài này trên Trang chủ.']
 }
};

const emptyHistory=[
 'Scores appear here **after you submit** a set or checkpoint. Resume unfinished work in **Practice** or **Checkpoints**.',
 'Điểm và lời giải sẽ hiện ở đây **sau khi nộp bài**. Tìm bài làm dở trong **Luyện tập** hoặc **Kiểm tra**.'
];

export function addSectionPreviews(stops,origin){
 const list=origin?.closest('[data-tabs]');
 if(!list)return;
 const group=list.dataset.tabs.startsWith('exam-')?'exam':list.dataset.tabs;
 const covered=new Set([origin.id]);
 for(const {target} of stops){
  const tab=target.closest('[role=tab]');
  if(tab)covered.add(tab.id);
  const panel=target.closest('.section-panel');
  if(panel)covered.add(panel.getAttribute('aria-labelledby'));
 }
 for(const target of list.children){
  const key=target.dataset.value;
  if(covered.has(target.id)||target.disabled||target.hidden)continue;
  const copy=group==='exam'&&key==='history'&&!list.parentElement.querySelector('.academic-history')
   ?emptyHistory:sections[group]?.[key];
  if(!copy)continue;
  // Use the translated on-screen label without the counter. Do not click a
  // tab or run its actions while previewing the page.
  const label=target.querySelector('span').textContent;
  stops.push({id:'tab-'+key,selector:'#'+target.id,title:[label,label],copy,target});
 }
}
