import {taskTours} from './task-tours.js';
// A tour points out real places on the current screen. Its buttons change
// the explanation only. Practice, scoring and navigation belong to the learner.
const stop = (id, selector, title, copy) => ({id, selector, title, copy});

const tours = {
  ...taskTours,
  'path-room':[
    stop('books','.book-query',['Find a lesson','Tìm bài học'],['Enter a topic. Open **More filters** to choose a path or level, then select Search.','Nhập chủ đề rồi bấm “Tìm bài”. Để chọn lộ trình hoặc trình độ, mở **Bộ lọc**.']),
    stop('path','.path-overview .path-options',['Find a goal','Bạn học tiếng Anh để làm gì?'],['Pick an area, then a path. You can return here whenever your goal changes.','Chọn lĩnh vực bạn quan tâm rồi mở một lộ trình. Bạn có thể quay lại đây để đổi mục tiêu.']),
    stop('mode','.path-choice .path-options, .path-settings summary',['Choose your pace','Chọn cách học'],['Start with instruction, skip familiar material or go directly to practice.','Chọn **Học từ đầu** để ôn kiến thức cơ bản. Nếu đã quen với chủ đề này, chọn **Tự luyện**.']),
    stop('next','.path-next h2',['A suggestion','Gợi ý cho bạn'],['Choose any step. This one takes your earlier work and available time into account.','Atlas gợi ý bài dựa trên kết quả trước đây và thời gian bạn có. Bạn vẫn có thể chọn bài khác.']),
    stop('filter','.route-filter',['Find a step','Lọc bài trong lộ trình'],['Use **Core skills** for a foundation or **Unfinished** to return to lessons you still need to complete.','Chọn **Kỹ năng nền** để ôn kiến thức cơ bản. Chọn **Chưa xong** để xem bài chưa học và bài làm dở.']),
    stop('search','.route-search',['Search this list','Tìm theo từ khóa'],['Type a word from the lesson name or goal and press **Search**. You can search in English or Vietnamese.','Gõ một vài từ trong tên bài hoặc mục tiêu rồi bấm **Tìm**. Bạn có thể gõ tiếng Việt không dấu.']),
    stop('project','[data-action="path-group"]',['Choose a project','Chọn dự án'],['Choose an area to see what you can make with the English you know.','Chọn một chủ đề để thử dùng tiếng Anh trong tình huống thực tế.']),
    stop('map','.path-node summary',['Explore a skill','Tìm hiểu kỹ năng'],['Open a row to see evidence and supporting lessons.','Mở một kỹ năng để xem bạn đã làm những câu nào và nên luyện thêm phần nào.']),
    stop('find','.field-search',['Narrow the results','Lọc bài luyện'],['Try a phrase or a topic and choose a skill.','Nhập chủ đề hoặc cụm từ cần tìm. Chọn thêm kỹ năng nếu có quá nhiều kết quả.']),
    stop('step','.path-list .path-line',['Open a lesson','Mở bài học'],['Read the title and goal. Select a lesson whenever you are ready.','Xem mỗi bài giúp bạn làm được gì rồi chọn tên bài để bắt đầu.']),
    stop('pick','.path-tabs',['Your study tools','Chọn cách tìm bài'],['Choose a route, explore a skill, find a practice set or take on a project.','Mở lộ trình để học theo thứ tự, chọn một kỹ năng để luyện riêng hoặc thử làm dự án.']),
    stop('page','.shelf-pager',['Jump to a page','Chuyển trang'],['Use the arrows for nearby pages. Enter a page number and choose **Go to page** or press Enter to jump. Your filters stay in place.','Dùng mũi tên để sang trang trước hoặc sau. Để đến một trang cụ thể, nhập số trang rồi bấm **Đến trang** hoặc nhấn Enter. Bộ lọc vẫn được giữ nguyên.'])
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
    stop('install','#tab-offline-install',['Open Atlas from your home screen','Mở Atlas từ màn hình chính'],
      ['Use this tab to find the installation options for this browser.', 'Mở **Cài ứng dụng** để xem cách thêm Atlas vào màn hình chính nếu trình duyệt hỗ trợ.'])
  ],
  'family-learning': [
    stop('child','[data-action="guardian-child"][aria-pressed=true]',['Check the learner','Kiểm tra tên bé'],
      ['Choose a learner to see recent activity.', 'Chọn tên bé để xem các hoạt động gần đây. Kiểm tra lại tên trước khi giao bài.']),
    stop('assignment','[data-form="family-assignment"] select',['Choose an activity','Chọn bài cho bé'],
      ['Choose an activity and select **Set task** to show it on the learner’s Home.', 'Chọn hoạt động rồi bấm **Giao bài**. Khi mở Trang chủ, bé sẽ thấy bài bạn vừa chọn.'])
  ],
  account: [
    stop('save','.account-summary > div:first-child',['Where progress is saved','Tiến độ được lưu ở đâu?'],
      ['Check which account you’re using and where your progress is saved.',
       'Kiểm tra tên tài khoản và xem bài làm mới nhất đã lưu trên máy hay đã đồng bộ.']),
    stop('plan','.account-tools [data-action="goals"]',['Your study plan','Mục tiêu học'],
      ['Set a focus, study days and optional reminders for this learner.', 'Chọn nội dung muốn luyện và số ngày học mỗi tuần. Bạn cũng có thể đặt giờ nhắc học.']),
    stop('profiles','.learner-picker .section-heading, .learner-picker h2',['Switch learners','Đổi hồ sơ học'],
      ['Each learner keeps separate progress. Choose your own name before studying.', 'Chọn tên của bạn trước khi bắt đầu. Atlas lưu riêng bài làm của từng người.'])
  ],
  goals: [
    stop('focus','[data-form="learning-goal"] label',['Choose a focus','Chọn nội dung học'],
      ['Save a goal to change the suggestions on Home and in Study. All other subjects stay open.', 'Chọn nội dung muốn luyện rồi lưu mục tiêu. Atlas sẽ cập nhật bài gợi ý trên Trang chủ và trong mục Học.']),
    stop('time','.goal-times',['Your pace','Bạn muốn học bao lâu?'],
      ['Choose a session length and a weekly target. **Progress** shows your last seven days.', 'Chọn số phút mỗi buổi và số ngày mỗi tuần. Vào **Tiến bộ** để xem bạn đã học mấy ngày trong tuần qua.']),
    stop('reminder','.home-reminder-tools summary',['Optional reminders','Đặt lời nhắc'],
      ['Choose days and a local time. Home reminders work in this browser. Calendar events are managed separately.', 'Chọn ngày và giờ để Atlas nhắc bạn trên Trang chủ. Nếu đã thêm vào lịch điện thoại, hãy đổi giờ trong ứng dụng lịch.'])
  ],
  settings: [
    stop('study','#learn-settings h2',['Learning preferences','Cách học'],
      ['Choose a style and decide whether Nim should show new pages automatically.', 'Chọn cách học bạn thích. Tại đây, bạn có thể **bật hoặc tắt hướng dẫn** khi vào mục mới.']),
    stop('display','#device-settings h2',['Comfort and accessibility','Hiển thị và âm thanh'],
      ['Adjust motion and sound to suit this device. **Eco** reduces visual effects.', 'Đổi ngôn ngữ hướng dẫn, âm thanh hoặc hiệu ứng. Nếu máy chạy chậm, thử chế độ **Tiết kiệm**.']),
    stop('backup','#backup-settings h2',['Protect your work','Sao lưu và khôi phục'],
      ['Keep your backup private. On a shared device, **check the active account** before restoring.', 'Tải bản sao lưu **trước khi xóa dữ liệu trình duyệt**. Giữ tệp ở nơi riêng tư và kiểm tra tài khoản trước khi khôi phục.'])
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
    stop('browse', '[data-study-index] summary, .skill-shelf h3', ['Find your subject', 'Tìm nội dung muốn học'],
      ['Browse by what you want to do, from learning words to reading a story or preparing for an exam.', 'Chọn một mục để xem các bài bên trong. Ví dụ, mở **Đọc, nghe và nói** để tìm truyện hoặc bài nghe.']),
    stop('route', '.path-entry [data-action="path-open"]', ['Follow a study path', 'Học theo lộ trình'],
      ['Choose a goal for a sequence of short lessons. Use the **magnifying glass** at the top to search all lessons.', 'Chọn mục tiêu để học theo thứ tự gợi ý. Nếu đã biết tên bài, bấm **kính lúp** ở đầu trang để tìm nhanh.']),
    stop('review', '.learning-actions [data-action="review"], [data-action="study-begin"]:not(:disabled)', ['Return to practice', 'Làm lại câu từng sai'],
      ['Review gives you another try at earlier difficulties. Guided lessons follow your level.', 'Mở phần ôn tập để xem câu bạn từng trả lời sai. Đọc lời giải rồi thử lại.']),
    stop('level','.guided-lessons .path-lesson',['Lessons at your level','Bài theo trình độ'],
      ['Open a short lesson here, or switch back to browse by subject.', 'Chọn tên bài để luyện theo trình độ hiện tại. Muốn tìm nội dung khác, chọn **Theo chủ đề**.'])
  ],
  progress: [
    stop('days','.week-strip',['Pick a date','Chọn ngày muốn xem'],
      ['A check marks a day you studied. Choose a date to see the totals. The arrows move by seven days.', 'Ngày bạn đã học có dấu ✓. Bấm một ngày để xem số bài, số câu và thời gian học. Dùng hai mũi tên để xem bảy ngày khác.']),
    stop('review', '[data-progress-review]', ['Review your learning', 'Ôn nội dung đã học'],
      ['Your notebook brings together mistakes and words that are due for another try.', 'Mở phần ôn tập để xem các từ đã đến ngày ôn và tìm lại những câu từng làm sai.']),
    stop('evidence', '.metric-heading, .stats-grid .stat', ['What the numbers mean', 'Đọc kết quả học tập'],
      ['A completed practice, an answer without help, and recall on different days show different kinds of progress.', 'Xem bạn đã làm bao nhiêu bài, tự trả lời đúng bao nhiêu câu và còn nhớ gì sau vài ngày.']),
    stop('skills','.journal-grid h2',['Skills and writing','Kỹ năng và bài viết'],
      ['Check your independent answers by level and revisit your recent writing.', 'Xem số câu bạn tự làm đúng ở từng trình độ và đọc lại các bài viết gần đây.']),
    stop('world', '.creative-history > h2', ['Your discoveries', 'Bộ sưu tập của bạn'],
      ['Story rewards and things you build have their own place here.', 'Xem lại phần thưởng trong truyện và những gì bạn đã tạo khi chơi cùng Nim.'])
  ],
  review: [
    stop('again', '.review-list button, .review-word-row button, .review-empty button, .notebook-tabs button', ['What to revisit', 'Nội dung cần ôn'],
      ['This area suggests earlier material you can practise again.', 'Chọn một mục đến hạn để ôn. Thử nhớ câu trả lời trước khi xem đáp án.']),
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
      ['Start with **Meet the pictures**. You can also count, find a hidden picture or look for matching pairs.', 'Bắt đầu với **Xem tranh, nghe từ**. Sau đó, bé có thể đếm hình, tìm tranh bị che hoặc lật thẻ tìm đôi.'])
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
      ['Pick an exam to see the first lesson and a short example. You can choose a practice set later.', 'Chọn kỳ thi để xem bài học đầu tiên và một ví dụ có lời giải. Khi nào sẵn sàng, bạn có thể chuyển sang luyện tập.'])
  ],
  'exam-lessons': [
    stop('learn','#exam-learn-now',['Start with a lesson','Bắt đầu với bài học'],
      ['Open the introduction or continue the lesson you started. See how to answer one question at a time, without a timer.',
       'Bấm vào đây để làm quen với kỳ thi hoặc học tiếp bài đang dở. Bạn có thể xem ví dụ và thử từng câu, không giới hạn thời gian.']),
    stop('sample','.exam-sample summary',['Try a short example','Đọc thử một ví dụ'],
      ['Read the sentence, then choose **Show explanation** to see how to reason through it.',
       'Đọc câu ví dụ rồi chọn **Xem lời giải** để hiểu vì sao lại trả lời như vậy.']),
    stop('basics','.exam-foundation button',['New to English?','Bạn mới học tiếng Anh?'],
      ['Start with greetings and simple sentences. Come back to the exam lessons when you are ready.',
       'Nếu câu ví dụ còn khó, bạn có thể học cách chào hỏi và đặt câu đơn giản trước rồi quay lại đây.']),
    stop('methods','.exam-course li button',['Pick a question type','Học từng dạng câu hỏi'],
      ['Each lesson has a worked example and a first question with a clue. Select any topic to begin.',
       'Chọn dạng bạn muốn học. Mỗi bài đều có ví dụ kèm lời giải và một câu hỏi có gợi ý.']),
    stop('practice','.exam-workbench [role=tab][data-value="practice"]',['Ready to practise?','Muốn tự làm bài?'],
      ['Switch to **Practice** to find a set. Return to **Lessons** whenever you want to review a method.',
       'Chọn **Luyện tập** để tìm đề. Khi cần xem lại cách làm, bạn có thể quay về **Bài học**.'])
  ],
  'exam-library': [
    stop('continue','.exam-suggestion .exam-recommendation [data-action="academic-start"]',['Your next practice set','Bài luyện của bạn'],
      ['Open the suggested set or resume your saved work. Use **Review the basics** to see a worked example.',
       'Bấm vào đây để mở bài gợi ý hoặc làm tiếp bài đang dở. Để xem ví dụ, chọn **Xem lại bài mở đầu**.']),
    stop('sections','.exam-workbench:not(:has(.exam-suggestion)) .section-tabs',['Choose what to do','Chọn mục bạn cần'],
      ['Choose Practice for a question type or Checkpoints to test yourself.','Chọn **Luyện tập** để luyện từng dạng hoặc **Kiểm tra** để tự thử sức.']),
    stop('find', '.exam-filters input[name=query]', ['Find a set or a question type', 'Tìm đề hoặc dạng câu hỏi'],
      ['Type a few letters. Choose a **question type** to filter the list or a **title** to preview a set.', 'Gõ vài chữ để xem gợi ý. Chọn **dạng câu hỏi** để lọc danh sách hoặc **tên đề** để xem trước khi làm.']),
    stop('type', '.exam-type-picker', ['Target one question type', 'Luyện một dạng câu hỏi'],
      ['Choose a type to see matching sets. Where available, **How to answer** opens a worked example.', 'Chọn một dạng để lọc bài. Nếu có mục **Xem cách làm**, bấm vào tên dạng bài để học qua ví dụ.']),
    stop('checkpoint', '.exam-checks h2', ['Check progress', 'Kiểm tra tiến bộ'],
      ['Checkpoints have **no word help**. Each attempt is saved separately for review.', 'Bài kiểm tra **không có chức năng tra từ**. Atlas lưu riêng kết quả từng lần làm để bạn xem lại.']),
    stop('history','.exam-records h2',['Review your work','Xem lại bài đã làm'],
      ['After you submit a set, open it here to see your answers and explanations.', 'Chọn một bài đã nộp để xem câu trả lời của bạn, đáp án và lời giải.']),
    stop('plan', '[data-action="academic-plan-edit"]', ['Plan a session', 'Lên kế hoạch học'],
      ['Your exam plan keeps your study time and focus together.', 'Chọn số phút bạn muốn ôn mỗi buổi. Bạn có thể thêm ngày thi và mục tiêu rồi lưu kế hoạch.']),
    stop('intro','.exam-resources [data-action="path-open"]',['Learn how to start','Làm quen với dạng đề'],['Open **Learn the format and strategies** for worked examples before trying a paper.','Mở **Dạng đề và cách làm** để xem ví dụ có lời giải. Thử làm từng dạng câu hỏi trước khi làm cả đề.'])
  ],
  everyday: [
    stop('start','.course-next .primary',['Start with this lesson','Bắt đầu từ bài gợi ý'],
      ['Select this title to open the suggested lesson or continue where you left off. Choose **Next** to find a different lesson.','Bấm vào **tên bài** để bắt đầu hoặc học tiếp. Nếu muốn tự chọn bài khác, bấm “Tiếp” để xem cách tìm.']),
    stop('topic','.lesson-search',['What would you like to learn?', 'Bạn muốn học gì?'],
      ['Enter a topic like “greetings” and select **Search** to find matching lessons.', 'Gõ một chủ đề như “chào hỏi” rồi bấm **Tìm**. Bạn có thể dùng tiếng Việt hoặc tiếng Anh.']),
    stop('skill','.course-filters',['Choose a skill','Chọn kỹ năng'],
      ['Choose grammar, vocabulary or another skill to narrow the list.', 'Chọn **Từ vựng** hoặc **Ngữ pháp** để xem các bài luyện tương ứng.']),
    stop('level','.course-levels',['Try another level','Lọc theo trình độ'],
      ['If you can’t find a lesson, try **All levels**.', 'Chọn **Mọi trình độ** để xem thêm bài. Bộ lọc này không làm thay đổi trình độ của bạn.']),
    stop('lesson','.course-catalog [data-action=course-unit]',['Open a lesson','Mở bài học'],
      ['Read the goal under a title. Select the title to start.', 'Đọc mục tiêu ngay dưới tên bài. Nếu muốn học, bấm vào tên bài đó.']),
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
    stop('audio','[data-context-filter="status"]',['Listen as you read','Vừa đọc vừa nghe'],
      ['Choose **With audio** to hear the text, or **In progress** to finish a lesson.', 'Chọn **Có bản thu** để tìm bài có âm thanh. Chọn **Đang học** để mở lại bài còn dở.']),
    stop('open','[data-action="context-open"]',['Choose a lesson','Chọn bài học'],
      ['Open a lesson and read a little at a time.', 'Bấm tên bài để bắt đầu. Bạn sẽ đọc từng đoạn ngắn và trả lời câu hỏi.'])
  ],
  'conversation-shelf': [
    stop('filter','[data-scene-filter]',['Find a conversation','Tìm đoạn hội thoại'],
      ['Choose a level or use the progress filter to find a conversation you started.', 'Chọn trình độ để tìm hội thoại vừa sức. Muốn tìm lại đoạn đang luyện, lọc theo tiến độ.']),
    stop('scene','.scene-list [data-action="studio-scenario"]',['Try a reply','Thử đáp lời'],
      ['Open a scene, read what the other person says and choose a reply.', 'Chọn một tình huống. Đọc lời người kia nói rồi chọn cách bạn muốn đáp lại.'])
  ],
  'story-shelf': [
    stop('listen','[data-action="studio-story"]',['Listen to a story','Nghe kể chuyện'],
      ['Choose a story, listen and try the questions. You can listen again.', 'Chọn một truyện, nghe rồi trả lời câu hỏi. Bạn có thể nghe lại đoạn chưa rõ.'])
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
    stop('band', '[data-course-picker="course-shelf-band"],[data-action="course-shelf-band"]', ['Choose a reading level', 'Tìm sách vừa sức'],
      ['Narrow the shelf to the reading level you want.', 'Chọn trình độ để xem những cuốn sách phù hợp với bạn.']),
    stop('book', '[data-action="course-book"]', ['Your place is kept', 'Đọc tiếp từ trang đã lưu'],
      ['Open a book to read at your own pace. You can return to your saved page.', 'Mở một cuốn sách để đọc. Khi trở lại, bạn có thể đọc tiếp ở trang đang dở.'])
  ],
  'reader-word': [
    stop('read','.reader-prose p, .story-spread .story-player audio',['Read one page at a time','Đọc từng trang'],
      ['Read the page. If it has a recording, press Play to listen as you read.','Đọc từng đoạn trên trang. Nếu có bản thu, bấm **Phát** để vừa đọc vừa nghe.']),
    stop('word', '[data-action="course-read-gloss"]', ['A word on this page', 'Từ trên trang này'],
      ['A marked expression opens its meaning here. You can save it for later practice.', 'Chọn cụm từ được đánh dấu để xem nghĩa. Bạn có thể lưu lại để ôn sau.']),
    stop('page', '[data-action="course-read-turn"], [data-action="course-read-finish"]', ['Keep reading', 'Tiếp tục đọc'],
      ['Turning a page saves your place in the book.', 'Cứ lật trang để đọc tiếp. Atlas tự nhớ trang bạn vừa mở.'])
  ],
  'dictionary-search': [
    stop('lookup', '[data-form="word-search"] input', ['Look up an expression', 'Tra một từ hoặc cụm từ'],
      ['Search in English. Available meanings and examples appear below the search field.', 'Nhập từ cần tra bằng tiếng Anh. Xem nghĩa và câu ví dụ bên dưới nếu có.']),
    stop('collection', '[data-action="course-vocabulary"]', ['Take words with you', 'Ôn những từ đã lưu'],
      ['Words you save from a definition or a story meet here for recall practice.', 'Mở mục này để ôn những từ bạn đã lưu khi đọc truyện hoặc tra từ điển.'])
  ],
  'saved-recall': [
    stop('feedback','.word-feedback h2',['Compare your word','So với từ đã lưu'],
      ['Read the feedback, then continue with the button below.','Đối chiếu câu trả lời với từ đã lưu rồi bấm nút bên dưới để tiếp tục.']),
    stop('recall', '[data-form="word-recall"] input', ['Recall a saved word', 'Nhớ lại từ đã lưu'],
      ['When you are ready, try the English word from memory before revealing it.', 'Thử nói hoặc viết lại từ tiếng Anh rồi mới xem đáp án.'])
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

export function tourStep(topic, position, root) {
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
  if (!available.length) return null;
  const index = Math.min(Math.max(0, position), available.length - 1);
  return {...available[index], next: available[index+1], index, total: available.length, tour: true};
}
