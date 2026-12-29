import {addSectionPreviews} from './tour-sections.js';
import {taskTours} from './task-tours.js';
// A tour points out real places on the current screen. Its buttons change
// the explanation only. Practice, scoring and navigation belong to the learner.
const stop = (id, selector, title, copy) => ({id, selector, title, copy});

const pager=stop('page','.shelf-pager',['Jump to a page','Chuyển trang'],['Use the arrows for nearby pages. Enter a page number and choose **Go to page** or press Enter to jump. Your filters stay in place.','Dùng mũi tên để sang trang trước hoặc sau. Để đến một trang cụ thể, nhập số trang rồi bấm **Đến trang** hoặc nhấn Enter. Bộ lọc vẫn được giữ nguyên.']);
// These links load another page. Explain them without following them.
const pathTools=[
 ['overview',['Study paths','Lộ trình'],['Choose a goal and a study pace. Follow the steps in order or pick a specific lesson.','Chọn mục tiêu và cách học rồi học theo thứ tự gợi ý hoặc tự chọn bài.']],
 ['map',['Skill map','Bản đồ kỹ năng'],['Open a skill to see what you’ve tried and which lessons practise it.','Chọn một kỹ năng để tìm bài luyện liên quan và xem lại những câu đã làm.']],
 ['books',['Lesson finder','Tìm bài học'],['Search across collections by title, skill or topic. Filter the results by level.','Tìm bài theo tên, kỹ năng hoặc chủ đề. Mở **Bộ lọc** nếu muốn chọn thêm trình độ.']],
 ['fields',['Practice library','Kho bài luyện'],['Pick a topic to practise with excerpts. Try the worked example before you answer.','Chọn chủ đề để luyện qua các đoạn trích. Xem ví dụ có lời giải trước khi tự làm.']],
 ['projects',['Projects','Dự án'],['Apply what you’ve learned to a real situation. Choose an area to explore the projects.','Chọn một lĩnh vực để xem các dự án giúp bạn dùng tiếng Anh trong tình huống thực tế.']]
].map(([key,title,copy])=>stop('tool-'+key,'.path-tabs [data-value="'+key+'"]:not([aria-current])',title,copy));
// The papers link moves from the header to the next action in independent mode.
const pathPapers=area=>stop('papers',area+' [data-action="academic-track"]',['Ready for a paper?','Khi nào nên vào kho đề?'],
      ['Choose **Practice** for exercises or **Checkpoints** to test yourself. Opening the library does not start a timer.',
       'Vào kho đề rồi chọn **Luyện tập** để tìm bài hoặc **Kiểm tra** để thử sức. Đồng hồ chưa chạy khi bạn mở kho đề.']);
const routeSearch=stop('search','.route-search',['Search this list','Tìm theo từ khóa'],['Type a word from the lesson name or goal and press **Search**. You can search in English or Vietnamese.','Gõ một vài từ trong tên bài hoặc mục tiêu rồi bấm **Tìm**. Bạn có thể gõ tiếng Việt không dấu.']);
const studioModes=[
 ['studio-conversations',['Conversations','Hội thoại'],['Pick a situation and choose a reply to see how the conversation unfolds.','Chọn tình huống rồi thử các cách đáp để xem cuộc trò chuyện thay đổi thế nào.']],
 ['studio-dictation',['Dictation & shadowing','Nghe chép và nói theo'],['Listen, type what you hear and check your version. Then speak along with the recording.','Nghe một câu, gõ lại rồi đối chiếu với lời thoại. Sau đó thử nói theo bản thu.']],
 ['studio-stories',['Recorded stories','Truyện có giọng đọc'],['Follow a story, replay a short passage and answer questions about it.','Nghe truyện, phát lại đoạn chưa rõ rồi thử trả lời câu hỏi về nội dung.']],
 ['studio',['Retell a passage','Nghe và kể lại'],['Listen for the main idea. Use the prompts to retell it in your own words.','Nghe để nắm ý chính rồi dựa vào câu hỏi gợi ý để kể lại bằng lời của bạn.']]
].map(([key,title,copy])=>stop('mode-'+key,'.studio-modes [data-action="'+key+'"]:not([aria-current])',title,copy));

const tours = {
  ...taskTours,
  'path-program':[
    stop('mode','.path-hero + .path-choice [data-action="path-plan"][data-value="start"]',['Where should I start?','Nên bắt đầu từ đâu?'],
      ['New to this goal? Choose **Teach me from the start** for guided lessons. Your choice updates the suggestion on Home.',
       'Nếu mới làm quen với chủ đề này, chọn **Học từ đầu**. Atlas sẽ gợi ý bài trên Trang chủ.']),
    stop('change','.path-settings > summary',['Adjust your plan','Đổi cách học'],
      ['Open **Change** to start from the basics or practise on your own. Your earlier work stays saved.',
       'Mở dòng có chữ **Đổi** để chọn lại cách học. Bạn có thể học từ đầu hoặc tự luyện mà vẫn giữ kết quả cũ.']),
    stop('next','.path-next [data-action="path-unit"]',['Your next lesson','Mở bài gợi ý'],
      ['Use this button to open the suggested lesson or resume your work. To pick a different lesson, see **Your route**.',
       'Bấm nút này để mở bài gợi ý hoặc học tiếp bài đang làm dở. Muốn tự chọn bài, xem **Các chặng học**.']),
    pathPapers('.path-next'),
    stop('independent','.path-next > .path-link:not([data-action="academic-track"])',['Independent practice','Tự luyện'],
      ['Open this activity to practise on your own. All lessons under **Your route** are still available.',
       'Bấm vào đây để tự luyện. Bạn vẫn có thể chọn từng bài trong **Các chặng học**.']),
    stop('focus','.path-next [data-action="path-deepen"]',['Practise one skill','Luyện một kỹ năng'],
      ['Choose a skill, then a situation and a level for a short practice round.',
       'Chọn kỹ năng muốn ôn, rồi chọn tình huống và mức độ phù hợp để làm một lượt bài ngắn.']),
    stop('more','.path-next .path-actions',['More lessons and listening','Tìm thêm bài và luyện nghe'],
      ['Find more lessons for this goal or choose **Listening** to go straight to the recordings.',
       'Chọn **Thêm bài theo mục tiêu** để tìm bài cùng chủ đề. Muốn tập nghe, chọn **Luyện nghe**.']),
    stop('sources','.path-source > summary',['Check the exam format','Xem cấu trúc đề thi'],
      ['Expand this row for links to the exam provider. Links open in a new tab.',
       'Mở mục này để xem các liên kết đến trang của đơn vị tổ chức thi. Mỗi liên kết mở trong một thẻ mới.']),
    stop('progress','.path-columns .path-count',['Track your progress','Bạn đã học đến đâu?'],
      ['The first number counts completed lessons. The second is the total for this path, even when you filter the list.',
       'Số đầu là số bài đã hoàn thành. Số sau là tổng số bài trong lộ trình, kể cả khi bạn đang lọc danh sách.']),
    stop('filter','.route-filter',['Narrow the list','Lọc bài trong lộ trình'],
      ['Choose **Core skills** to review the basics or **Unfinished** to find lessons you haven’t completed. **All** clears the filter.',
       'Chọn **Kỹ năng nền** để ôn kiến thức cơ bản hoặc **Chưa xong** để tìm bài chưa học và bài làm dở.']),
    routeSearch,
    stop('step','.route-list [data-action="path-unit"]',['Choose a lesson','Tự chọn bài'],
      ['Select a title to see the example and questions. A check mark means you finished this lesson.',
       'Chọn tên bài để xem ví dụ và thử trả lời câu hỏi. Dấu ✓ bên cạnh tên bài cho biết bạn đã học xong bài đó.']),
    pager,
    pathPapers('.path-hero'),
    stop('paths','.path-nav .back-link',['Explore another goal','Chọn lộ trình khác'],
      ['Return to **All paths** to explore other goals. You can come back to this path later.',
       'Chọn **Mọi lộ trình** để xem các mục tiêu khác. Bạn có thể quay lại lộ trình này bất cứ lúc nào.']),
    ...pathTools
  ],
  'path-room':[
    stop('collection','.book-nav [aria-pressed=true]',['Choose a collection','Chọn bộ bài'],
      ['Choose what to practise before searching. The results below belong to the selected collection.','Chọn bộ bài muốn học trước khi tìm. Danh sách bên dưới sẽ đổi theo bộ bài bạn chọn.']),
    stop('books','.book-query',['Find a lesson','Tìm bài học'],['Enter a title, skill or topic. Select **Search** to find matching lessons.','Nhập tên bài, kỹ năng hoặc chủ đề rồi bấm **Tìm bài**.']),
    stop('more','.book-refine summary',['Refine your search','Chọn bài vừa sức'],
      ['Open **More filters** to select a skill or level. Apply with **Search** or choose **Clear** to start over.','Mở **Bộ lọc** để chọn kỹ năng hoặc trình độ. Bấm **Tìm bài** để áp dụng. Muốn chọn lại, bấm **Đặt lại**.']),
    stop('path','.path-overview .path-options',['Find a goal','Bạn học tiếng Anh để làm gì?'],['Pick an area, then a path. You can return here whenever your goal changes.','Chọn lĩnh vực bạn quan tâm rồi mở một lộ trình. Bạn có thể quay lại đây để đổi mục tiêu.']),
    routeSearch,
    stop('project','[data-action="path-group"]',['Choose a project','Chọn dự án'],['Choose an area to see what you can make with the English you know.','Chọn một chủ đề để thử dùng tiếng Anh trong tình huống thực tế.']),
    stop('map','.path-node summary',['Explore a skill','Tìm hiểu kỹ năng'],['Open a row to see evidence and supporting lessons.','Mở một kỹ năng để xem bạn đã làm những câu nào và nên luyện thêm phần nào.']),
    stop('find','.field-search',['Narrow the results','Lọc bài luyện'],['Try a phrase or a topic and choose a skill.','Nhập chủ đề hoặc cụm từ cần tìm. Chọn thêm kỹ năng nếu có quá nhiều kết quả.']),
    stop('step','.path-list .path-line',['Open a lesson','Mở bài học'],['Read the title and goal. Select a lesson whenever you are ready.','Xem mỗi bài giúp bạn làm được gì rồi chọn tên bài để bắt đầu.']),
    stop('past','.book-history summary',['Return to your work','Tìm lượt học trước'],
      ['Expand a list to find a round you started or review your earlier answers.','Mở danh sách để tìm lượt đang học dở hoặc xem lại câu trả lời trong lượt đã hoàn thành.']),
    pager,
    ...pathTools
  ],
  'level-options': [
    stop('basics','[data-action="entry-beginner"]',['New to English?', 'Bạn mới học tiếng Anh?'],
      ['Choose **Start with the basics** to practise greetings and short sentences. You can change your level later in Study.',
       'Chọn **Học từ đầu** để tập chào hỏi và nói câu ngắn. Sau này, bạn có thể đổi trình độ trong mục “Học”.']),
    stop('placement','[data-action="placement-begin"]',['Unsure of your level?', 'Chưa rõ trình độ?'],
      ['Answer a few reading questions at your own pace. You decide whether to use the suggested level.',
       'Thử vài câu đọc hiểu, không giới hạn thời gian. Sau đó, bạn có thể chọn mức Nim gợi ý hoặc tự chọn.']),
    stop('known','[data-action="entry-manual"]',['Choose by what you can do','Bạn đã biết trình độ?'],
      ['You will see six descriptions, from simple greetings to complex texts. Pick the one that feels closest.',
       'Đọc mô tả của sáu mức từ A1 đến C2. Chọn mức gần nhất với những gì bạn làm được bằng tiếng Anh.']),
    stop('pictures','[data-action="entry-pictures"]',['Before a child can read','Học cùng bé chưa biết đọc'],
      ['Listen and find pictures together. This choice sets no English level. Choose a level later when your child is ready.',
       'Cùng bé nghe và chọn tranh. Trò chơi này không dùng để xếp trình độ. Bạn có thể chọn mức học cho bé sau.'])
  ],
  offline: [
    stop('download','#tab-offline-downloads',['Keep a collection','Tải bài về máy'],
      ['Choose what to save while connected. **Wait until the download finishes**.', 'Chọn **Tải về** ở bộ bài bạn cần. Giữ trang mở đến khi tải xong rồi mới ngắt mạng.']),
    stop('save','[data-action="offline-download"]',['Check available space','Kiểm tra dung lượng'],
      ['Check the size beside the button. Keep the page open until the download finishes.','Xem dung lượng ghi trên nút tải. Giữ trang mở đến khi tải xong bộ bài.']),
    stop('install','#tab-offline-install',['Open Atlas from your home screen','Mở Atlas từ màn hình chính'],
      ['Use this tab to find the installation options for this browser.', 'Mở **Cài ứng dụng** để xem cách thêm Atlas vào màn hình chính nếu trình duyệt hỗ trợ.'])
  ],
  'family-learning': [
    stop('child','[data-action="guardian-child"][aria-pressed=true]',['Check the learner','Kiểm tra tên bé'],
      ['Choose a learner to see recent activity.', 'Chọn tên bé để xem các hoạt động gần đây. Kiểm tra lại tên trước khi giao bài.']),
    stop('results','#panel-family-progress .progress-section h2',['Review the week','Xem kết quả của bé'],
      ['See the last seven days together before choosing the next activity.','Xem những gì bé đã học trong bảy ngày qua rồi cùng chọn nội dung tiếp theo.']),
    stop('assignment','[data-form="family-assignment"] select',['Choose an activity','Chọn bài cho bé'],
      ['Choose an activity and select **Set task** to show it on the learner’s Home.', 'Chọn hoạt động rồi bấm **Giao bài**. Khi mở Trang chủ, bé sẽ thấy bài bạn vừa chọn.'])
  ],
  account: [
    stop('save','.account-summary > div:first-child',['Where progress is saved','Tiến độ được lưu ở đâu?'],
      ['Check which account you’re using and where your progress is saved.',
       'Kiểm tra tên tài khoản và xem bài làm mới nhất đã lưu trên máy hay đã đồng bộ.']),
    stop('plan','.account-tools [data-action="goals"]',['Your study plan','Mục tiêu học'],
      ['Set a focus, study days and optional reminders for this learner.', 'Chọn nội dung muốn luyện và số ngày học mỗi tuần. Bạn cũng có thể đặt giờ nhắc học.']),
    stop('family','.account-tools [data-action=guardian]',['Study with a child','Học cùng con'],
      ['Check a child’s recent progress or send an activity to their Home page.','Chọn hồ sơ của bé để xem kết quả gần đây hoặc giao một hoạt động trên Trang chủ của bé.']),
    stop('downloads','.account-tools [data-action=offline-learning]',['Prepare for offline study','Học khi không có mạng'],
      ['Choose collections to keep on this device. Download them before going offline.','Chọn bộ bài muốn giữ trên thiết bị rồi tải về khi còn mạng.']),
    stop('settings','.account-tools [data-action=settings]',['Settings and backup','Cài đặt và sao lưu'],
      ['Adjust language, sound and tours. Open **Profile & backup** to save a copy.','Vào đây để chỉnh ngôn ngữ, âm thanh và hướng dẫn tự động. Mở **Hồ sơ & sao lưu** để tải bản sao bài làm.']),
    stop('profiles','.learner-picker .section-heading, .learner-picker h2',['Switch learners','Đổi hồ sơ học'],
      ['Each learner keeps separate progress. Choose your own name before studying.', 'Chọn tên của bạn trước khi bắt đầu. Atlas lưu riêng bài làm của từng người.'])
  ],
  goals: [
    stop('focus','[data-form="learning-goal"] label',['Choose a focus','Chọn nội dung học'],
      ['Save a goal to change the suggestions on Home and in Study. All other subjects stay open.', 'Chọn nội dung muốn luyện rồi lưu mục tiêu. Atlas sẽ cập nhật bài gợi ý trên Trang chủ và trong mục Học.']),
    stop('time','.goal-times',['Your pace','Bạn muốn học bao lâu?'],
      ['Choose a session length and a weekly target. **Progress** shows your last seven days.', 'Chọn số phút mỗi buổi và số ngày mỗi tuần. Vào **Tiến bộ** để xem bạn đã học mấy ngày trong tuần qua.']),
    stop('save','[data-form=learning-goal] .primary',['Apply your changes','Lưu thay đổi'],
      ['Decide whether to track time, then select **Save my goal**. Check Home for your new suggestion.','Chọn có ghi lại thời gian học hay không rồi bấm **Lưu mục tiêu**. Về Trang chủ để xem bài gợi ý mới.']),
    stop('reminder','.home-reminder-tools summary',['Optional reminders','Đặt lời nhắc'],
      ['Choose days and a local time. Home reminders work in this browser. Calendar events are managed separately.', 'Chọn ngày và giờ để Atlas nhắc bạn trên Trang chủ. Nếu đã thêm vào lịch điện thoại, hãy đổi giờ trong ứng dụng lịch.'])
  ],
  settings: [
    stop('study','#learn-settings h2',['Learning preferences','Cách học'],
      ['Choose a style and decide whether Nim should show new pages automatically.', 'Chọn cách học bạn thích. Tại đây, bạn có thể **bật hoặc tắt hướng dẫn** khi vào mục mới.']),
    stop('display','#device-settings h2',['Comfort and accessibility','Hiển thị và âm thanh'],
      ['Adjust motion and sound to suit this device. **Eco** reduces visual effects.', 'Đổi ngôn ngữ hướng dẫn, âm thanh hoặc hiệu ứng. Nếu máy chạy chậm, thử chế độ **Tiết kiệm**.']),
    stop('backup','#backup-settings h2',['Protect your work','Sao lưu và khôi phục'],
      ['Keep your backup private. On a shared device, **check the active account** before restoring.', 'Tải bản sao lưu **trước khi xóa dữ liệu trình duyệt**. Giữ tệp ở nơi riêng tư và kiểm tra tài khoản trước khi khôi phục.']),
    stop('automatic','[data-auto-tours]',['First visits','Hướng dẫn khi mới vào trang'],
      ['Turn this off to explore on your own. The **compass** still opens a tour when you need it.','Bỏ dấu chọn nếu muốn tự khám phá khi vào trang mới. Bạn vẫn có thể bấm **la bàn** cạnh tiêu đề để xem hướng dẫn.'])
  ],
  home: [
    stop('today', '[data-home-recommended]', ['One tap to begin', 'Bắt đầu từ đây'],
      ['This button opens the suggested activity. Use **Next** for a tour, or × to close it and start learning.', 'Bấm nút đang sáng để mở bài gợi ý. Chọn **Tiếp** nếu bạn muốn xem thêm các mục trên Trang chủ.']),
    stop('paths', '.home-study .study-doors', ['Pick a subject', 'Chọn nội dung học'],
      ['Open a picture to explore its lessons. For example, choose **Exam preparation** to find IELTS and TOEIC.', 'Chọn một hình để xem các bài trong mục đó. Ví dụ, để ôn IELTS hoặc TOEIC, chọn **Luyện thi**.']),
    stop('play', '.home-play .play-doors', ['Play with Nim', 'Chơi cùng Nim'],
      ['Start with **Picture games** for a child who cannot read yet. Tap a game to play or Next to keep looking.', 'Bé chưa biết đọc có thể bắt đầu với **Chơi với tranh**. Chọn một trò để chơi ngay hoặc bấm Tiếp để xem cách theo dõi tiến bộ.']),
    stop('progress', '.today-link', ['Your day at a glance', 'Hôm nay bạn đã học gì?'],
      ['Choose **History** to see activities and answers for any day. Turn on **Track time** to include study time.', 'Bấm **Xem lịch** để xem số bài và số câu từng ngày. Muốn biết mình đã học bao lâu, chọn **Bật tính giờ** nếu bạn chưa bật.'])
  ],
  learning: [
    stop('short', '.learning-actions .primary', ['Start practising', 'Bắt đầu học'],
      ['Open the suggested activity here. Choose **Next** to browse by subject.', 'Bấm vào đây để học bài gợi ý. Muốn tự chọn bài, bấm **Tiếp** để xem các chủ đề.']),
    stop('change','[data-action="start-placement"]',['Too easy or too hard?','Đổi trình độ'],
      ['Choose a new level or try the short placement activity. Your earlier work stays saved.','Mở **Đổi trình độ** để tự chọn mức học hoặc làm vài câu thử sức. Các bài đã làm vẫn được lưu.']),
    stop('browse', '[data-study-index] summary, .skill-shelf h3', ['Find your subject', 'Tìm nội dung muốn học'],
      ['Browse by what you want to do, from learning words to reading a story or preparing for an exam.', 'Chọn một mục để xem các bài bên trong. Ví dụ, mở **Đọc, nghe và nói** để tìm truyện hoặc bài nghe.']),
    stop('route', '.path-entry [data-action="path-open"]', ['Follow a study path', 'Học theo lộ trình'],
      ['Choose a goal for a sequence of short lessons. Use the **magnifying glass** at the top to search all lessons.', 'Chọn mục tiêu để học theo thứ tự gợi ý. Nếu đã biết tên bài, bấm **kính lúp** ở đầu trang để tìm nhanh.']),
    stop('books','.path-entry [data-value=books]',['Search collections','Tìm bài theo nhu cầu'],
      ['Search by title or skill. Filter by study path, level or progress.','Gõ tên bài hoặc kỹ năng. Mở bộ lọc để chọn trình độ, lộ trình hoặc tìm bài đang học dở.']),
    stop('skills','.path-entry [data-value=map]',['Practise one skill','Luyện một kỹ năng'],
      ['Choose a skill to see related lessons and what you’ve already tried.','Chọn một kỹ năng để xem các câu đã làm và những bài nên luyện thêm.']),
    stop('library','.path-entry [data-value=fields]',['Pick a practice set','Tự chọn bài luyện'],
      ['Pick a topic and a skill to practise with examples from the library.','Tìm một chủ đề rồi chọn kỹ năng muốn luyện. Nếu cần ôn cách làm, đọc ví dụ trước.']),
    stop('review', '.learning-actions [data-action="review"]', ['Return to practice', 'Làm lại câu từng sai'],
      ['Review gives you another try at earlier difficulties. Guided lessons follow your level.', 'Mở phần ôn tập để xem câu bạn từng trả lời sai. Đọc lời giải rồi thử lại.']),
    stop('level','.guided-lessons .path-lesson',['Lessons at your level','Bài theo trình độ'],
      ['Open a short lesson here, or switch back to browse by subject.', 'Chọn tên bài để luyện theo trình độ hiện tại. Muốn tìm nội dung khác, chọn **Theo chủ đề**.'])
  ],
  progress: [
    stop('days','.week-strip',['Pick a date','Chọn ngày muốn xem'],
      ['A check marks a day you studied. Choose a date to see the totals. The arrows move by seven days.', 'Ngày bạn đã học có dấu ✓. Bấm một ngày để xem số bài, số câu và thời gian học. Dùng hai mũi tên để xem bảy ngày khác.']),
    stop('clock','[data-action="study-clock"]',['Track time','Tính thời gian học'],
      ['Track the time between study actions. Pauses longer than 90 seconds are excluded.','Bật tính giờ để ghi lại thời gian giữa các thao tác học. Atlas bỏ qua khoảng nghỉ dài hơn 90 giây.']),
    stop('review', '[data-progress-review]', ['Review your learning', 'Ôn nội dung đã học'],
      ['Your notebook brings together mistakes and words that are due for another try.', 'Mở phần ôn tập để xem các từ đã đến ngày ôn và tìm lại những câu từng làm sai.']),
    stop('evidence', '.metric-heading, .stats-grid .stat', ['What the numbers mean', 'Đọc kết quả học tập'],
      ['A completed practice, an answer without help, and recall on different days show different kinds of progress.', 'Xem bạn đã làm bao nhiêu bài, tự trả lời đúng bao nhiêu câu và còn nhớ gì sau vài ngày.']),
    stop('totals','.study-totals button',['Revisit an activity','Học tiếp từ thống kê'],
      ['Each total links to its collection. Choose a row to return there.','Bấm vào một dòng trong **Bài đã học** để mở lại đúng mục đó.']),
    stop('skills','.journal-grid h2',['Skills and writing','Kỹ năng và bài viết'],
      ['Check your independent answers by level and revisit your recent writing.', 'Xem số câu bạn tự làm đúng ở từng trình độ và đọc lại các bài viết gần đây.']),
    stop('world', '.creative-history > h2', ['Your discoveries', 'Bộ sưu tập của bạn'],
      ['Story rewards and things you build have their own place here.', 'Xem lại phần thưởng trong truyện và những gì bạn đã tạo khi chơi cùng Nim.'])
  ],
  review: [
    stop('again', '.review-list button, .review-word-row button', ['What to revisit', 'Nội dung cần ôn'],
      ['This area suggests earlier material you can practise again.', 'Chọn một mục đến hạn để ôn. Thử nhớ câu trả lời trước khi xem đáp án.']),
    stop('empty','.review-empty button',['No review due','Hôm nay chưa có bài cần ôn'],
      ['Use **Start practice** for five questions at your level while you wait for your next review.', 'Trong lúc chờ đến ngày ôn, bạn có thể bấm **Luyện nhanh** để làm năm câu vừa sức.']),
    stop('notes', '.notebook-section h2, .notebook-tabs button', ['Look inside a mistake', 'Xem lại một câu sai'],
      ['Your notebook keeps the question and explanation together when they are available.', 'Mở **Sổ câu sai** rồi chọn một câu để xem lại câu trả lời của bạn và lời giải nếu có.'])
  ],
  adventure: [
    stop('next-stop', '.story-next .primary', ['Your next stop', 'Chặng tiếp theo'],
      ['Each stop has an English clue or task. You can return to your map between stops.', 'Đọc manh mối rồi làm thử thách tiếng Anh. Sau mỗi chặng, bạn có thể quay lại bản đồ.']),
    stop('map', '.scene-stops', ['Five discoveries', 'Năm chặng khám phá'],
      ['The map shows which stops you have visited. Finish the five tasks to collect the story’s discovery.', 'Xem trên bản đồ những chặng bạn đã qua. Hoàn thành cả năm chặng để nhận phần thưởng của truyện.'])
  ],
  'adventure-library': [
    stop('story', '.adventure-primary', ['Travel with Nim', 'Đi qua năm chặng cùng Nim'],
      ['A story follows five stops. At each one you will use English to help uncover part of the map.', 'Chọn truyện rồi dùng tiếng Anh để giải từng câu đố trên bản đồ.']),
    stop('levels', '.region-strip', ['Find a story that fits', 'Chọn truyện vừa sức'],
      ['These are reading levels. The pictures area is also open to children who want to play before they can read.', 'Chọn truyện theo trình độ đọc. Nếu bé chưa biết đọc, về Trang chủ và chọn Chơi cùng Nim rồi chọn **Chơi với tranh**.'])
  ],
  'picture-menu': [
    stop('topic', '[data-little-topic]', ['A familiar theme', 'Chọn chủ đề tranh'],
      ['Choose a group of pictures to explore with a child.', 'Chọn nhóm tranh bé thích. Cùng bé nghe và gọi tên từng hình.']),
    stop('games', '[data-action="little-start"]', ['Ways to play', 'Chọn trò chơi'],
      ['Start with **Meet the pictures**. You can also count, find a hidden picture or look for matching pairs.', 'Bắt đầu với **Xem tranh, nghe từ**. Sau đó, bé có thể đếm hình, tìm tranh bị che hoặc lật thẻ tìm đôi.']),
    stop('find','.little-game[data-value=find]',['Hear and find','Nghe và tìm'],
      ['Play a word and let your child point to its picture. Listen again if needed.','Mở **Nghe và tìm**. Cùng nghe từ rồi để bé tự chọn hình. Có thể nghe lại nếu bé chưa chắc.']),
    stop('match','.little-game[data-value=match]',['Match a picture','Ghép tranh'],
      ['Look at the model picture together. Let your child pick the matching one.','Chỉ cho bé tranh mẫu, sau đó để bé tìm hình giống hệt trong các lựa chọn.']),
    stop('count','.little-game[data-value=count]',['Count with Nim','Đếm cùng Nim'],
      ['Count aloud together, then choose the card with that many dots.','Cùng bé đếm hình bằng tiếng Anh rồi chọn thẻ có số chấm bằng số hình.']),
    stop('missing','.little-game[data-value=missing]',['What disappeared?','Tranh nào biến mất?'],
      ['Name the three pictures, then hide one and ask which is missing.','Cùng bé gọi tên ba hình. Che một hình rồi để bé đoán hình nào đã biến mất.']),
    stop('pairs','.little-play [data-action=memory-open]',['Memory pairs','Lật thẻ tìm đôi'],
      ['Turn over two cards at a time. Try to remember where each picture is.','Mỗi lượt, bé lật hai thẻ. Nếu chưa trùng, cùng bé nhớ vị trí để tìm đôi ở lượt sau.']),
    stop('read','.little-story-door',['Listen to a picture book','Nghe truyện tranh'],
      ['Pick a book, listen together and turn the pages at your child’s pace.','Chọn truyện, cùng bé nghe và xem tranh. Đợi bé xem xong rồi lật sang trang tiếp theo.'])
  ],
  'picture-count': [
    stop('count','.play-stage',['Count together','Cùng đếm nào'],['Point to each picture and count aloud. Try one, two, three.','Cùng bé chỉ vào từng hình và đếm bằng tiếng Anh, chẳng hạn “one, two, three”.']),
    stop('dots','.play-picks',['Match the dots','Chọn thẻ chấm tròn'],['Choose the card with as many dots as pictures. You can try again.','Có mấy hình thì chọn thẻ có bấy nhiêu chấm. Chưa đúng thì mình đếm lại nhé!'])
  ],
  'picture-missing': [
    stop('look','.play-stage',['Look closely','Nhìn kỹ nhé'],['Name the pictures together. Which one did Nim hide?','Cùng bé gọi tên cả ba hình. Lát nữa Nim sẽ che một hình để bé đoán.']),
    stop('hide','[data-action="little-hide"]',['Hide a picture','Che một hình'],['When you are ready, tap here to hide a picture.','Khi bé đã nhìn kỹ cả ba hình, bấm vào đây để Nim che một hình.']),
    stop('find','.play-picks',['Which one is missing?','Hình nào bị che?'],['Choose the picture missing above. **Peek again** if needed.','Nhìn hàng trên xem thiếu hình nào rồi chọn hình đó ở hàng dưới. Cần nhìn lại thì bấm **Xem lại tranh**.'])
  ],
  'exam-track': [
    stop('exam', '.exam-paths [data-action="academic-track"]', ['Start with your exam', 'Chọn kỳ thi'],
      ['Pick an exam to see the first lesson and a short example. You can choose a practice set later.', 'Chọn kỳ thi để xem bài học đầu tiên và một ví dụ có lời giải. Khi nào sẵn sàng, bạn có thể chuyển sang luyện tập.']),
    stop('active','.exam-plan-link button',['Return to your plan','Ôn theo kế hoạch'],
      ['Open the exam you chose earlier. The minutes shown are for one session.','Mở lại kỳ thi đã chọn. Số phút bên cạnh tên kỳ thi là thời lượng mỗi buổi ôn.'])
  ],
  'exam-lessons': [
    stop('learn','#exam-learn-now',['Start with a lesson','Bắt đầu với bài học'],
      ['Open the introduction or continue the lesson you started. See how to answer one question at a time, without a timer.',
       'Mở bài để làm quen với kỳ thi hoặc học tiếp bài đang dở. Bạn có thể thử từng câu mà không cần bấm giờ.']),
    stop('sample','.exam-sample summary',['Try the example','Thử trả lời'],
      ['Read the example, then choose **Show explanation** to check your thinking.',
       'Đọc ví dụ và tự trả lời trước khi chọn **Xem lời giải**.']),
    stop('review-basics','.exam-walkthrough .text-button',['Revisit the first lesson','Xem lại bài mở đầu'],
      ['Select **Review the basics** to revisit the exam format before continuing with this question type.',
       'Chọn **Xem lại bài mở đầu** để ôn cấu trúc đề trước khi học tiếp dạng câu hỏi này.']),
    stop('resume','.exam-resume-link button',['Return to your set','Làm tiếp bài luyện'],
      ['**Resume set** returns to the answers you saved. The lesson above teaches the method.',
       'Bấm **Làm tiếp** để mở lại bài luyện với các câu trả lời đã lưu. Muốn ôn cách làm, chọn bài học ở phía trên.']),
    stop('basics','.exam-foundation button',['New to English?','Bạn mới học tiếng Anh?'],
      ['Start with greetings and simple sentences. Come back to the exam lessons when you are ready.',
       'Nếu câu ví dụ còn khó, bạn có thể học cách chào hỏi và đặt câu đơn giản trước rồi quay lại đây.']),
    stop('methods','.exam-course li button',['Pick a question type','Học từng dạng câu hỏi'],
      ['Each lesson has a worked example and a first question with a clue. Select any topic to begin.',
       'Chọn dạng bạn muốn học. Mỗi bài đều có ví dụ kèm lời giải và một câu hỏi có gợi ý.']),
    stop('route','.exam-learn > .exam-lesson-actions [data-action=path-open]',['See the full path','Xem toàn bộ lộ trình'],
      ['See the lessons in order. Start at the beginning or go straight to a skill.','Xem danh sách các bài theo thứ tự. Bạn có thể **học từ đầu** hoặc chọn ngay kỹ năng cần luyện.'])
  ],
  'exam-library': [
    stop('continue','.exam-suggestion .exam-recommendation [data-action="academic-start"]',['Your next practice set','Bài luyện của bạn'],
      ['Open the suggested set or resume your saved work. Use **Review the basics** to see a worked example.',
       'Bấm vào đây để mở bài gợi ý hoặc làm tiếp bài đang dở. Muốn ôn cách làm, chọn **Xem lại bài mở đầu**.']),
    stop('sections','.exam-workbench:not(:has(.exam-suggestion)) .exam-basics-link',['Review the basics','Xem lại cách làm'],
      ['Open the first lesson for a worked example before practising.','Mở bài đầu tiên để xem ví dụ có lời giải trước khi tự luyện.']),
    stop('find', '.exam-filters input[name=query]', ['Find a set or a question type', 'Tìm đề hoặc dạng câu hỏi'],
      ['Type a few letters. Choose a **question type** to filter the list or a **title** to preview a set.', 'Gõ vài chữ để xem gợi ý. Chọn **dạng câu hỏi** để lọc danh sách hoặc **tên đề** để xem trước khi làm.']),
    stop('type', '.exam-type-picker', ['Target one question type', 'Luyện một dạng câu hỏi'],
      ['Choose a type to see matching sets. Where available, **How to answer** opens a worked example.', 'Chọn một dạng để lọc bài. Nếu có mục **Xem cách làm**, bấm vào tên dạng bài để học qua ví dụ.']),
    stop('status','.exam-filters select[name=status]',['Filter by progress','Lọc theo tiến độ'],
      ['Choose **In progress** for unfinished sets or **Unopened** for new ones. Select **Find sets**.','Chọn **Đang làm** để tìm bài dở hoặc **Chưa mở** để tìm bài mới. Sau đó bấm **Tìm bài**.']),
    stop('open','.exam-shelf .exam-row-start',['Pick a set','Chọn bài vừa sức'],
      ['Check the question type, number of questions and suggested time. Open a set when you’re ready.','Xem dạng câu hỏi, số câu và thời gian dự kiến rồi chọn bài phù hợp. Bạn có thể làm tiếp bài đã mở.']),
    stop('clear','[data-action="academic-filter-clear"]',['Start a new search','Tìm lại từ đầu'],
      ['Choose **Clear filters** to see the full list again.','Bấm **Xóa bộ lọc** để xem lại tất cả bài luyện.'])
  ],
  everyday: [
    stop('start','.course-next .primary',['Start with this lesson','Bắt đầu từ bài gợi ý'],
      ['Select this title to open the suggested lesson or continue where you left off. Choose **Next** to find a different lesson.','Bấm vào **tên bài** để bắt đầu hoặc học tiếp. Muốn tự chọn bài, bấm **Tiếp** để xem cách tìm.']),
    stop('topic','.lesson-search',['What would you like to learn?', 'Bạn muốn học gì?'],
      ['Enter a topic like “greetings” and select **Search** to find matching lessons.', 'Gõ một chủ đề như “chào hỏi” rồi bấm **Tìm**. Bạn có thể dùng tiếng Việt hoặc tiếng Anh.']),
    stop('skill','.course-filters',['Choose a skill','Chọn kỹ năng'],
      ['Choose grammar, vocabulary or another skill to narrow the list.', 'Chọn **Từ vựng** hoặc **Ngữ pháp** để xem các bài luyện tương ứng.']),
    stop('level','.course-levels',['Try another level','Lọc theo trình độ'],
      ['If you can’t find a lesson, try **All levels**.', 'Chọn **Mọi trình độ** để xem thêm bài. Bộ lọc này không làm thay đổi trình độ của bạn.']),
    stop('lesson','.course-catalog [data-action=course-unit]',['Open a lesson','Mở bài học'],
      ['Read the goal under a title. Select the title to start.', 'Đọc mục tiêu ngay dưới tên bài. Nếu muốn học, bấm vào tên bài đó.']),
    pager,
    stop('tools','#tab-everyday-tools',['Study tools','Công cụ học'],
      ['Use this tab for the grammar handbook, dictionary and more practice.', 'Chọn **Công cụ học** để mở sổ tay ngữ pháp, tra từ hoặc ôn từ đã lưu.'])
  ],
  'listening-shelf': [
    stop('voice','.course-filters',['Choose a voice','Chọn cách nghe'],
      ['Start with a recording or choose a message read aloud by your device.', 'Bạn có thể nghe bản thu sẵn hoặc để thiết bị đọc lời nhắn thành tiếng.']),
    stop('find','.collection-search input',['Find a listening lesson','Tìm bài nghe'],
      ['Search by level or topic. Select a title to open the lesson.', 'Tìm theo chủ đề hoặc trình độ rồi chọn tên bài muốn nghe.'])
  ],
  'context-library': [
    stop('topic','[data-context-filter="query"]',['Find a situation','Tìm tình huống'],
      ['Try “travel” to find conversations and stories about trips.', 'Thử gõ “travel” để tìm các đoạn hội thoại và câu chuyện về du lịch.']),
    stop('level','[data-context-filter=level]',['Narrow by level','Chọn trình độ'],
      ['Choose a focus and level. Select **Any** to include other levels again.','Chọn chủ đề và trình độ. Nếu có ít bài phù hợp, đổi trình độ về **Tất cả**.']),
    stop('audio','[data-context-filter="status"]',['Listen as you read','Vừa đọc vừa nghe'],
      ['Choose **With audio** to hear the text, or **In progress** to finish a lesson.', 'Chọn **Có bản thu** để tìm bài có âm thanh. Chọn **Đang học** để mở lại bài còn dở.']),
    stop('open','[data-action="context-open"]',['Choose a lesson','Chọn bài học'],
      ['Open a lesson and read a little at a time.', 'Bấm tên bài để bắt đầu. Bạn sẽ đọc từng đoạn ngắn và trả lời câu hỏi.'])
  ],
  'conversation-shelf': [
    stop('filter','[data-scene-filter]',['Find a conversation','Tìm đoạn hội thoại'],
      ['Choose a level or use the progress filter to find a conversation you started.', 'Chọn trình độ để tìm hội thoại vừa sức. Muốn tìm lại đoạn đang luyện, lọc theo tiến độ.']),
    stop('search','[data-form=scene-search] input',['Find a conversation','Tìm tình huống'],
      ['Type a topic to find a scene, then narrow the results by level or progress.','Nhập chủ đề để tìm tình huống muốn tập nói. Chọn thêm trình độ hoặc tiến độ để lọc kết quả.']),
    stop('scene','.scene-list [data-action="studio-scenario"]',['Try a reply','Thử đáp lời'],
      ['Open a scene, read what the other person says and choose a reply.', 'Chọn một tình huống. Đọc lời người kia nói rồi chọn cách bạn muốn đáp lại.'])
  ],
  'story-shelf': [
    stop('listen','[data-action="studio-story"]',['Listen to a story','Nghe kể chuyện'],
      ['Choose a story, listen and try the questions. You can listen again.', 'Chọn một truyện, nghe rồi trả lời câu hỏi. Bạn có thể nghe lại đoạn chưa rõ.']),
    stop('illustrated','.studio-room [data-action=course-readings]',['Prefer pictures?','Nghe truyện có tranh'],
      ['Choose a picture book to listen and follow the story one page at a time.','Bấm **Nghe truyện tranh** để vừa xem tranh vừa nghe câu chuyện theo từng trang.'])
  ],
  'help-page': [
    stop('search','[data-guide-query]',['Search for a task','Tìm hướng dẫn'],
      ['Type “dictation” or “IELTS”. The list updates **as you type**.', 'Gõ “nghe chép” hoặc “IELTS”. Danh sách câu hỏi sẽ thay đổi **ngay khi bạn gõ**.']),
    stop('topics','[data-help-topics]',['Browse by topic','Chọn chủ đề'],
      ['Choose **Exam preparation** for IELTS or TOEIC. **All topics** searches every section.', 'Chọn **Luyện thi** để tìm hiểu về IELTS hay TOEIC. Chọn **Tất cả chủ đề** để tìm trong mọi mục.']),
    stop('clear','[data-action="user-guide-clear"]',['Start a new search','Tìm lại từ đầu'],
      ['**Show all** clears both the search and the topic filter.', 'Bấm **Xem tất cả** để xóa từ khóa và bỏ lọc theo chủ đề.']),
    stop('question','summary',['Read an answer','Mở câu trả lời'],
      ['**Select the question** to read the steps. Select it again to close it.', 'Chọn **tiêu đề câu hỏi** để đọc hướng dẫn từng bước. Chọn lại để thu gọn.']),
    stop('destination','.user-guide-links button:first-child',['Go straight there','Đi tới mục này'],
      ['The arrow takes you to this part of Atlas. Use your browser’s **Back** button to return to the question.', 'Nút có mũi tên mở mục vừa giới thiệu. Dùng nút **Quay lại** của trình duyệt để trở về câu hỏi này.']),
    stop('replay','[data-action="help-replay"]',['Let Nim show you','Để Nim chỉ cách làm'],
      ['This button opens the same place and highlights the controls you can use there.', 'Nút này mở mục bạn muốn tìm hiểu. Nim sẽ **làm sáng từng nút** và giải thích cách dùng.']),
    stop('pages','.user-guide-pages button:enabled',['Browse more questions','Chuyển trang hướng dẫn'],
      ['Use the page arrows to see more questions with the same search and topic.', 'Dùng mũi tên để chuyển trang. Bạn không cần nhập lại từ khóa hay chọn lại chủ đề.']),
    stop('explore','.user-guide-tour',['Explore the whole app','Khám phá toàn bộ Atlas'],
      ['Use this button for a tour of Atlas. To repeat just these steps, choose **How to use Help**.', 'Chọn **Khám phá Atlas** để xem các mục chính. Để xem lại các bước vừa rồi, chọn **Cách dùng trang này**.'])
  ],
  'reader-shelf': [
    stop('resume','.reader-resume button',['Your bookmark','Mở trang đang đọc'],
      ['Return directly to the last page of your unfinished book.','Bấm vào đây để đọc tiếp từ trang đã lưu.']),
    stop('band', '[data-course-picker="course-shelf-band"],[data-action="course-shelf-band"]', ['Choose a reading level', 'Tìm sách vừa sức'],
      ['Narrow the shelf to the reading level you want.', 'Chọn trình độ để xem những cuốn sách phù hợp với bạn.']),
    stop('query','.shelf-search input',['Find a book','Tìm truyện hoặc bài đọc'],
      ['Search for a title, word or topic within the chosen level.','Gõ tên truyện, một từ hoặc chủ đề để tìm trong trình độ đã chọn.']),
    stop('book', '.reading-shelf [data-action="course-book"]', ['Your place is kept', 'Đọc tiếp từ trang đã lưu'],
      ['Open a book to read at your own pace. You can return to your saved page.', 'Mở một cuốn sách để đọc. Khi trở lại, bạn có thể đọc tiếp ở trang đang dở.'])
  ],
  'reader-word': [
    stop('read','.reader-prose p, .story-spread .story-player audio',['Read one page at a time','Đọc từng trang'],
      ['Read the page. If it has a recording, press Play to listen as you read.','Đọc từng đoạn trên trang. Nếu có bản thu, bấm **Phát** để vừa đọc vừa nghe.']),
    stop('listen','[data-action="course-read-voice"]',['Listen to the page','Nghe trang này'],
      ['Ask your device to read this page. Follow along and stop whenever you like.','Bấm **Nghe trang này** để thiết bị đọc thành tiếng. Nhìn theo từng câu và bấm **Dừng đọc** khi cần.']),
    stop('word', '[data-action="course-read-gloss"]', ['A word on this page', 'Từ trên trang này'],
      ['A marked expression opens its meaning here. You can save it for later practice.', 'Chọn cụm từ được đánh dấu để xem nghĩa. Bạn có thể lưu lại để ôn sau.']),
    stop('other','.reader-tools summary',['Look up another word','Tra thêm từ'],
      ['Open this field to look up an English word without leaving your page.','Mở **Tra từ khác** rồi nhập từ tiếng Anh. Bạn có thể xem nghĩa ngay trên trang đang đọc.']),
    stop('page', '.reader-navigation .primary', ['Keep reading', 'Tiếp tục đọc'],
      ['Turning a page saves your place in the book.', 'Cứ lật trang để đọc tiếp. Atlas tự nhớ trang bạn vừa mở.'])
  ],
  'dictionary-search': [
    stop('lookup', '[data-form="word-search"] input', ['Look up an expression', 'Tra một từ hoặc cụm từ'],
      ['Search in English. Available meanings and examples appear below the search field.', 'Nhập từ cần tra bằng tiếng Anh. Xem nghĩa và câu ví dụ bên dưới nếu có.']),
    stop('save','[data-action="course-save-word"]',['Keep a useful word','Lưu từ muốn ôn'],
      ['Read the example to check the meaning, then choose **Save word**. Find it later in My vocabulary.','Đọc câu ví dụ để chọn đúng nghĩa rồi bấm **Lưu từ**. Bạn sẽ tìm lại từ này trong mục Từ vựng của tôi.']),
    stop('collection', '[data-action="course-vocabulary"]', ['Take words with you', 'Ôn những từ đã lưu'],
      ['Words you save from a definition or a story meet here for recall practice.', 'Mở mục này để ôn những từ bạn đã lưu khi đọc truyện hoặc tra từ điển.'])
  ],
  'saved-recall': [
    stop('feedback','.word-feedback h2',['Compare your word','So với từ đã lưu'],
      ['Read the feedback, then continue with the button below.','Đối chiếu câu trả lời với từ đã lưu rồi bấm nút bên dưới để tiếp tục.']),
    stop('recall', '[data-form="word-recall"] input', ['Recall a saved word', 'Nhớ lại từ đã lưu'],
      ['When you are ready, try the English word from memory before revealing it.', 'Thử nói hoặc viết lại từ tiếng Anh rồi mới xem đáp án.']),
    stop('reveal','[data-action="course-word-show"]',['If you can’t recall it','Nếu chưa nhớ ra'],
      ['Select **Show the word** to check it. A revealed word is recorded separately from recall.','Bấm **Xem từ** để đối chiếu. Từ đã xem được tính riêng với từ bạn tự nhớ đúng.'])
  ],
  'grammar-reference': [
    stop('search','[data-form="collection-search"] input',['Find a pattern','Tìm cấu trúc'],
      ['Type a word from a grammar topic, or browse by level below.','Nhập tên cấu trúc muốn tìm. Bạn cũng có thể chọn trình độ để xem các chủ điểm phù hợp.']),
    stop('level', '[data-action="course-grammar-band"]', ['Grammar at your level', 'Tìm cấu trúc ngữ pháp'],
      ['Choose a level to find structures and worked examples.', 'Chọn trình độ rồi tìm cấu trúc bạn muốn học. Mỗi cấu trúc đều có câu ví dụ.']),
    stop('note', '[data-action="course-note"]', ['From rule to practice', 'Luyện cách dùng'],
      ['Each note explains a pattern and points to a related lesson.', 'Đọc cách dùng và so sánh các ví dụ. Sau đó, mở bài liên quan để tự đặt câu.'])
  ]
};

for(const topic of ['reader-shelf','listening-shelf','grammar-reference','saved-words','context-library','conversation-shelf','exam-library','exam-matches','drill-shelf']){
  tours[topic]=[...tours[topic],pager];
}
for(const topic of ['conversation-shelf','dictation','story-shelf','retell']){
  tours[topic]=[...tours[topic],...studioModes];
}

export function hasScreenTour(topic) {
  return Object.hasOwn(tours, topic);
}

// For a launcher, finding the first control is enough. Resolve visibility,
// panels, upcoming stops and step counts only when the coach actually opens.
export function tourEntry(topic, root) {
  for (const stop of tours[topic] ?? []) {
    for (const target of root.querySelectorAll(stop.selector)) {
      if (!target.disabled && !target.closest('[hidden]:not(.section-panel)')) return {target};
    }
  }
  return null;
}

export function tourStep(topic, position, root, origin) {
  const help = topic === 'help-page';
  const article = help && (root.querySelector('[data-help-article][open]') ?? root.querySelector('[data-help-article]'));
  const available = (tours[topic] ?? []).map(stop => {
    // Keep the same question throughout the demo, even when the answer is
    // collapsed. Only the two link steps temporarily disclose that answer.
    if (help && ['question','destination','replay'].includes(stop.id)) {
      const target = article?.querySelector(stop.selector);
      return target && {...stop, target};
    }
    const target = [...root.querySelectorAll(stop.selector)].find(element => !element.disabled &&
      (element.getClientRects().length || (element.closest('.section-panel[hidden]') && !element.closest('details:not([open]) :not(summary)'))));
    return target && {...stop, target};
  }).filter(Boolean);
  addSectionPreviews(available,origin);
  if (!available.length) return null;
  const index = Math.min(Math.max(0, position), available.length - 1);
  return {...available[index], next: available[index+1], index, total: available.length, tour: true,
    chapters: available.map(({id,title})=>({id,title}))};
}
