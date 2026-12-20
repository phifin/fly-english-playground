// A tour points out real places on the current screen. Its buttons change
// the explanation only. Practice, scoring and navigation belong to the learner.
const stop = (id, selector, title, copy) => ({id, selector, title, copy});

const tours = {
  'path-room':[
    stop('books','.book-query',['Find a lesson','Tìm bài học'],['Enter a topic. Open More filters to choose a path or level, then select Search.','Nhập chủ đề. Mở Bộ lọc nếu muốn chọn lộ trình hoặc mức học, rồi bấm Tìm bài.']),
    stop('book-work','.book-study .book-quote',['Try it in context','Thử trong ngữ cảnh'],['Use the whole line and check the evidence after answering.','Đọc cả câu rồi đối chiếu dẫn chứng sau khi trả lời.']),
    stop('round','.drill-prompt',['Work with the whole sentence','Đọc trọn câu'],['Use the context, then check the highlighted evidence. Each answer is saved on this device.','Dựa vào ngữ cảnh rồi đối chiếu phần tô sáng. Mỗi câu trả lời được lưu trên máy.']),
    stop('focus','.drill-shelf',['Pick a focus','Chọn nội dung luyện'],['Choose a skill and select Find rounds. Under a situation, tap a level to open its rounds.','Chọn kỹ năng rồi bấm Tìm bài. Dưới mỗi tình huống, chọn một trình độ để xem các lượt luyện.']),
    stop('path','.path-overview .path-options',['Find a goal','Tìm mục tiêu'],['Pick an area, then a path. You can return here whenever your goal changes.','Chọn lĩnh vực rồi chọn lộ trình. Bạn có thể quay lại đây khi đổi mục tiêu.']),
    stop('mode','.path-choice .path-options, .path-settings summary',['Choose your pace','Chọn cách học'],['Start with instruction, skip familiar material or go directly to practice.','Học từ đầu, bỏ qua bài đã biết hoặc vào thẳng phần tự luyện.']),
    stop('next','.path-next h2',['A suggestion','Gợi ý cho bạn'],['Choose any step. This one takes your earlier work and available time into account.','Bạn được chọn mọi chặng. Gợi ý này dựa trên bài đã làm và thời gian bạn có.']),
    stop('filter','.route-filter',['Find a step','Lọc bài trong lộ trình'],['Use Core skills for a foundation or Unfinished to return to lessons you still need to complete.','Chọn Kỹ năng nền để ôn kiến thức cơ bản. Chọn Chưa xong để tìm bài đang học dở hoặc chưa học.']),
    stop('search','.route-search',['Search this list','Tìm theo từ khóa'],['Type a word from the lesson name or goal and press Search. You can search in English or Vietnamese.','Nhập từ trong tên bài hoặc mục tiêu rồi bấm Tìm. Bạn có thể dùng tiếng Anh hoặc tiếng Việt không dấu.']),
    stop('project','[data-action="path-group"]',['Choose a project','Chọn dự án'],['Choose an area to see what you can make with the English you know.','Chọn một chủ đề để xem bạn có thể dùng tiếng Anh làm gì.']),
    stop('map','.path-node summary',['Explore a skill','Tìm hiểu kỹ năng'],['Open a row to see evidence and supporting lessons.','Chọn một kỹ năng để xem các câu đã làm và bài nên luyện thêm.']),
    stop('find','.field-search',['Narrow the results','Lọc bài luyện'],['Try a phrase or a topic and choose a skill.','Thử tìm cụm từ hoặc chủ đề rồi chọn kỹ năng.']),
    stop('source','.field-source summary',['Look at the source','Xem bản gốc'],['Check the wording before deciding. This is open-book practice.','Xem lại cách diễn đạt trước khi trả lời. Bạn có thể tra cứu bản gốc khi luyện.']),
    stop('method','.lesson-method',['Read the method','Đọc cách làm'],['Look for the detail you will need to check in the example.','Đọc hướng dẫn rồi tìm chi tiết cần chú ý trong ví dụ.']),
    stop('try','.path-example',['Learn by example','Học qua ví dụ'],['Compare the example with its explanation, then try one with a clue.','Đối chiếu ví dụ với lời giải thích rồi thử một câu có gợi ý.']),
    stop('begin','.lesson-start .primary',['Try a question','Thử làm một câu'],['Choose an answer to see the explanation. You can return to the example after a mistake.','Chọn đáp án để xem lời giải. Nếu trả lời sai, bạn có thể quay lại xem ví dụ.']),
    stop('step','.path-list .path-line',['Open a lesson','Mở bài học'],['Read the title and goal. Select a lesson whenever you are ready.','Đọc tên bài và mục tiêu. Chọn bài bạn muốn học để bắt đầu.']),
    stop('pick','.path-tabs',['Your study tools','Công cụ học'],['Choose a route, explore a skill, find a practice set or take on a project.','Chọn lộ trình, luyện kỹ năng, tìm bài tập hoặc thử sức với dự án.']),
    stop('page','.shelf-pager',['Jump to a page','Đến trang bạn muốn'],['Use the arrows or enter a page number and choose Go. Your filters stay in place.','Bấm mũi tên để chuyển trang. Bạn cũng có thể nhập số trang rồi bấm Đi. Atlas giữ nguyên các bộ lọc.'])
  ],
  'level-options': [
    stop('basics','[data-action="entry-beginner"]',['New to English?', 'Bạn mới học tiếng Anh?'],
      ['Begin with greetings and short sentences. No test is needed. You can change your level in My study plan.',
       'Bắt đầu với lời chào và câu ngắn, không cần làm bài kiểm tra. Bạn có thể đổi trình độ trong Mục tiêu học.']),
    stop('placement','[data-action="placement-begin"]',['Unsure of your level?', 'Chưa rõ trình độ?'],
      ['Answer a few reading questions at your own pace. You decide whether to use the suggested level.',
       'Làm vài câu đọc hiểu theo nhịp của bạn. Sau đó, bạn tự quyết định có dùng mức Nim gợi ý hay không.']),
    stop('known','[data-action="entry-manual"]',['Choose by what you can do','Chọn theo khả năng'],
      ['You will see six descriptions, from simple greetings to complex texts. Pick the one that feels closest.',
       'Bạn sẽ thấy sáu mô tả, từ làm quen với tiếng Anh đến đọc văn bản phức tạp. Chọn mức gần với bạn nhất.']),
    stop('pictures','[data-action="entry-pictures"]',['Before a child can read','Khi bé chưa tự đọc'],
      ['Listen and find pictures together. This choice sets no English level. Choose a level later when your child is ready.',
       'Cùng bé nghe rồi chọn tranh. Cách chơi này không xếp trình độ tiếng Anh. Khi bé sẵn sàng, bạn có thể chọn mức học sau.'])
  ],
  offline: [
    stop('download','#tab-offline-downloads',['Keep a collection','Tải bài về máy'],
      ['Choose what to save while connected. Wait until the download finishes.', 'Khi có mạng, chọn bộ bài muốn lưu rồi đợi tải xong.']),
    stop('install','#tab-offline-install',['Open Atlas from your home screen','Mở Atlas từ màn hình chính'],
      ['Use this tab to find the installation options for this browser.', 'Chọn tab Cài ứng dụng để xem cách thêm Atlas vào màn hình chính.'])
  ],
  'family-learning': [
    stop('child','[data-action="guardian-child"][aria-pressed=true]',['Check the learner','Kiểm tra tên bé'],
      ['Choose a learner to see recent activity.', 'Chọn đúng hồ sơ của bé để xem kết quả gần đây.']),
    stop('assignment','[data-form="family-assignment"] select',['Choose an activity','Chọn bài cho bé'],
      ['Choose an activity and select Set task to show it on the learner’s Home.', 'Chọn hoạt động rồi bấm Giao bài. Bé sẽ thấy bài này trên Trang chủ.'])
  ],
  account: [
    stop('save','.account-summary > div:first-child',['Where progress is saved','Tiến độ được lưu ở đâu?'],
      ['Check which account you’re using and where your progress is saved.',
       'Xem bạn đang dùng tài khoản nào và tiến độ được lưu ở đâu.']),
    stop('plan','.account-tools [data-action="goals"]',['Your study plan','Mục tiêu học'],
      ['Set a focus, study days and optional reminders for this learner.', 'Chọn nội dung, số ngày học và giờ nhắc riêng cho hồ sơ này.']),
    stop('profiles','.learner-picker .section-heading, .learner-picker h2',['Switch learners','Đổi hồ sơ học'],
      ['Each learner keeps separate progress. Choose your own name before studying.', 'Mỗi hồ sơ có tiến độ riêng. Chọn đúng tên bạn trước khi học.'])
  ],
  goals: [
    stop('focus','[data-form="learning-goal"] label',['Choose a focus','Chọn nội dung học'],
      ['Save a goal to change the suggestions on Home and in Study. All other subjects stay open.', 'Lưu mục tiêu để đổi gợi ý trên Trang chủ và trong mục Học. Bạn vẫn có thể chọn bài khác.']),
    stop('time','.goal-times',['Your pace','Nhịp học của bạn'],
      ['Choose a session length and a weekly target. Progress shows your last seven days.', 'Chọn thời lượng mỗi buổi và số ngày học mỗi tuần. Xem bảy ngày vừa qua trong mục Tiến bộ.']),
    stop('reminder','.home-reminder-tools summary',['Optional reminders','Nhắc học tùy chọn'],
      ['Choose days and a local time. Home reminders work in this browser. Calendar events are managed separately.', 'Chọn ngày và giờ để nhận lời nhắc ở Trang chủ trên trình duyệt này. Sự kiện trong ứng dụng lịch được quản lý riêng.'])
  ],
  settings: [
    stop('study','#learn-settings h2',['Learning preferences','Cách học'],
      ['Choose a style and decide whether Nim should show new pages automatically.', 'Chọn cách học và bật hoặc tắt hướng dẫn tự động khi vào mục mới.']),
    stop('display','#device-settings h2',['Comfort and accessibility','Hiển thị và âm thanh'],
      ['Adjust motion and sound to suit this device. Eco reduces visual effects.', 'Chỉnh chuyển động và âm thanh cho phù hợp với máy. Chế độ tiết kiệm giảm hiệu ứng.']),
    stop('backup','#backup-settings h2',['Protect your work','Giữ an toàn cho dữ liệu'],
      ['Keep your backup private. On a shared device, check the active account before restoring.', 'Giữ tệp sao lưu ở nơi riêng tư. Nếu dùng chung máy, kiểm tra tài khoản trước khi khôi phục.'])
  ],
  home: [
    stop('today', '[data-home-recommended]', ['One tap to begin', 'Bắt đầu từ đây'],
      ['This button opens the suggested activity. Use Next for a tour, or × to close it and start learning.', 'Bấm nút đang sáng để mở bài được gợi ý. Bấm Tiếp để xem hướng dẫn hoặc × để tự học.']),
    stop('paths', '.home-study .study-doors', ['Pick a subject', 'Chọn nội dung học'],
      ['Open a picture to explore its lessons. For example, choose Exam preparation to find IELTS and TOEIC.', 'Chọn một hình để xem bài học. Ví dụ, muốn ôn IELTS hoặc TOEIC, bạn chọn Luyện thi.']),
    stop('play', '.home-play .play-doors', ['Play with Nim', 'Chơi cùng Nim'],
      ['Start with Picture games for a child who cannot read yet. Tap a game to play or Next to keep looking.', 'Nếu bé chưa biết đọc, hãy thử “Chơi với tranh”. Chọn một trò để bắt đầu hoặc bấm Tiếp để xem cách theo dõi tiến bộ.']),
    stop('progress', '.home-next [data-action="journal"], .main-nav [data-action="journal"]', ['Your progress', 'Tiến bộ của bạn'],
      ['Open Progress to see your study days. Use the compass beside the heading to replay this tour.', 'Mở Tiến bộ để xem những ngày đã học. Muốn xem lại hướng dẫn, bấm biểu tượng la bàn cạnh tiêu đề.'])
  ],
  learning: [
    stop('short', '.learning-actions .primary', ['A short session', 'Một buổi luyện ngắn'],
      ['Five questions give you a place to start when you have a few minutes.', 'Khi có ít thời gian, bạn có thể bắt đầu với năm câu luyện nhanh.']),
    stop('browse', '[data-study-index] summary, .skill-shelf h3', ['Find your subject', 'Tìm nội dung muốn học'],
      ['Browse by what you want to do, from learning words to reading a story or preparing for an exam.', 'Chọn theo việc bạn muốn làm, từ học từ mới, đọc truyện đến ôn thi.']),
    stop('route', '.path-entry [data-action="path-open"]', ['Follow a study path', 'Học theo lộ trình'],
      ['Choose a goal for a sequence of short lessons. Use Lesson finder below for a specific skill.', 'Chọn mục tiêu để học từng bước. Nếu đã biết muốn luyện gì, bấm Tìm bài học ngay bên dưới.']),
    stop('review', '.learning-actions [data-action="review"], [data-action="study-begin"]:not(:disabled)', ['Return to practice', 'Quay lại luyện tập'],
      ['Review gives you another try at earlier difficulties. Guided lessons follow your level.', 'Phần ôn tập giúp bạn thử lại câu từng gặp khó. Bài học theo lộ trình phù hợp với mức học đã chọn.']),
    stop('level','.guided-lessons .path-lesson',['Lessons at your level','Bài theo trình độ'],
      ['Open a short lesson here, or switch back to browse by subject.', 'Chọn bài ngắn theo trình độ hiện tại hoặc quay lại tab Theo chủ đề.'])
  ],
  progress: [
    stop('review', '[data-progress-review]', ['Review your learning', 'Ôn nội dung đã học'],
      ['Your notebook brings together mistakes and words that are due for another try.', 'Sổ tay tập hợp những câu từng sai và những từ đã đến lúc ôn lại.']),
    stop('evidence', '.metric-heading, .stats-grid .stat', ['What the numbers mean', 'Ý nghĩa các con số'],
      ['A completed practice, an answer without help, and recall on different days show different kinds of progress.', 'Hoàn thành bài tập, trả lời không cần gợi ý và nhớ lại qua nhiều ngày là những dấu hiệu tiến bộ khác nhau.']),
    stop('skills','.journal-grid h2',['Skills and writing','Kỹ năng và bài viết'],
      ['Check your independent answers by level and revisit your recent writing.', 'Xem số câu tự làm đúng theo trình độ và đọc lại bài viết gần đây.']),
    stop('world', '.creative-history > h2', ['Your discoveries', 'Khám phá của bạn'],
      ['Story rewards and things you build have their own place here.', 'Những khám phá trong truyện và tác phẩm bạn xây được lưu ở đây.'])
  ],
  review: [
    stop('again', '.review-list button, .review-word-row button, .review-empty button, .notebook-tabs button', ['What to revisit', 'Nội dung cần ôn'],
      ['This area suggests earlier material you can practise again.', 'Ở đây có gợi ý về những nội dung bạn có thể luyện lại.']),
    stop('notes', '.notebook-section h2, .notebook-tabs button', ['Look inside a mistake', 'Xem lại một câu sai'],
      ['Your notebook keeps the question and explanation together when they are available.', 'Trong sổ tay, bạn có thể xem câu hỏi cùng lời giải khi bài học có giải thích.'])
  ],
  adventure: [
    stop('next-stop', '.story-next .primary', ['Your next stop', 'Chặng tiếp theo'],
      ['Each stop has an English clue or task. You can return to your map between stops.', 'Mỗi chặng có một manh mối hoặc thử thách tiếng Anh. Bạn có thể quay về bản đồ giữa các chặng.']),
    stop('map', '.scene-stops', ['Five discoveries', 'Năm chặng khám phá'],
      ['The map shows which stops you have visited. Finish the five tasks to collect the story’s discovery.', 'Bản đồ ghi lại những chặng đã qua. Hoàn thành năm thử thách để nhận khám phá của câu chuyện.'])
  ],
  'adventure-library': [
    stop('story', '.adventure-primary', ['Travel with Nim', 'Đồng hành cùng Nim'],
      ['A story follows five stops. At each one you will use English to help uncover part of the map.', 'Mỗi câu chuyện có năm chặng. Ở mỗi chặng, bạn dùng tiếng Anh để khám phá một phần bản đồ.']),
    stop('levels', '.region-strip', ['Find a story that fits', 'Chọn truyện vừa sức'],
      ['These are reading levels. The pictures area is also open to children who want to play before they can read.', 'Đây là các mức đọc. Bé chưa biết đọc vẫn có thể chơi ở phần Tranh và âm thanh.'])
  ],
  'picture-menu': [
    stop('topic', '[data-little-topic]', ['A familiar theme', 'Một chủ đề quen thuộc'],
      ['Choose a group of pictures to explore with a child.', 'Chọn một nhóm tranh để cùng bé khám phá.']),
    stop('games', '[data-action="little-start"]', ['Ways to play', 'Những cách chơi'],
      ['Start with the pictures. You can also count, find a hidden picture or turn cards to find pairs.', 'Bắt đầu với Xem tranh, nghe từ. Bé cũng có thể đếm hình, tìm tranh bị che hoặc lật thẻ tìm đôi.'])
  ],
  'picture-count': [
    stop('count','.play-stage',['Count together','Cùng đếm nào'],['Point to each picture and count aloud. Try one, two, three.','Chỉ vào từng hình và cùng đếm bằng tiếng Anh. Thử đọc “one, two, three”.']),
    stop('dots','.play-picks',['Match the dots','Chọn thẻ chấm tròn'],['Choose the card with as many dots as pictures. You can try again.','Chọn thẻ có số chấm bằng số hình vừa đếm. Bé có thể thử lại.'])
  ],
  'picture-missing': [
    stop('look','.play-stage',['Look closely','Nhìn kỹ nhé'],['Name the pictures together. Which one did Nim hide?','Cùng gọi tên các hình. Khi Nim che một hình, bé thử nhớ xem đó là hình nào.']),
    stop('hide','[data-action="little-hide"]',['Hide a picture','Che một hình'],['When you are ready, tap here to hide a picture.','Khi đã nhớ cả ba tranh, bấm vào đây để Nim che một hình.']),
    stop('find','.play-picks',['Which one is missing?','Hình nào bị che?'],['Choose the picture missing above. Peek again if needed.','Chọn hình đang bị che ở hàng trên. Bấm Xem lại tranh nếu cần.'])
  ],
  'exam-track': [
    stop('exam', '.exam-paths [data-action="academic-track"]', ['Start with your exam', 'Chọn kỳ thi'],
      ['Each entrance lists the sections and question types you can practise for that exam.', 'Mỗi mục cho biết những phần thi và dạng câu hỏi bạn có thể luyện.'])
  ],
  'exam-library': [
    stop('sections','.exam-workbench .section-tabs',['Choose what to do','Chọn mục bạn cần'],
      ['Try a practice set, take a checkpoint without word help, review answers or plan your study.', 'Chọn Luyện tập để làm quen với đề, Kiểm tra để tự thử sức hoặc Bài đã làm để xem lời giải.']),
    stop('type', '.exam-type-picker', ['Target one question type', 'Luyện một dạng câu hỏi'],
      ['Use a question type to narrow the practice sets. Reading passages and questions stay in English.', 'Chọn dạng câu hỏi để thu gọn danh sách bài luyện. Bài đọc và câu hỏi luôn bằng tiếng Anh.']),
    stop('checkpoint', '.exam-checks h2', ['Check progress', 'Kiểm tra tiến bộ'],
      ['A checkpoint records a separate attempt. Word help is closed while you take it.', 'Bài kiểm tra ghi nhận một lần làm riêng. Bạn không thể tra từ khi đang làm bài.']),
    stop('history','.exam-records h2',['Review your work','Xem lại bài đã làm'],
      ['After you submit a set, open it here to see your answers and explanations.', 'Sau khi nộp bài, mở lại bài ở đây để xem đáp án và lời giải.']),
    stop('plan', '[data-action="academic-plan-edit"]', ['Plan a session', 'Lên kế hoạch học'],
      ['Your exam plan keeps your study time and focus together.', 'Kế hoạch ôn thi giúp bạn sắp xếp thời gian và nội dung cần luyện.']),
    stop('intro','[data-action="path-open"]',['Learn how to start','Làm quen với dạng đề'],['Open the study path to see worked examples before attempting a paper.','Mở lộ trình để xem ví dụ có lời giải và luyện từng dạng câu hỏi trước khi làm đề.'])
  ],
  everyday: [
    stop('topic','.lesson-search',['What would you like to learn?', 'Bạn muốn học gì?'],
      ['Enter a topic like “greetings” and select Search to find matching lessons.', 'Gõ một chủ đề như “chào hỏi” rồi bấm Tìm. Bạn có thể tìm bằng tiếng Việt hoặc tiếng Anh.']),
    stop('skill','.course-filters',['Choose a skill','Chọn kỹ năng'],
      ['Choose grammar, vocabulary or another skill to narrow the list.', 'Chọn kỹ năng bạn muốn luyện, chẳng hạn như ngữ pháp hoặc từ vựng.']),
    stop('level','.course-levels',['Try another level','Đổi trình độ'],
      ['If you can’t find a lesson, try All levels.', 'Nếu chưa tìm thấy bài phù hợp, hãy chọn Mọi trình độ.']),
    stop('lesson','.course-catalog .course-lesson-name',['Open a lesson','Mở bài học'],
      ['Read the goal under a title. Select the title to start.', 'Đọc mục tiêu bên dưới tên bài. Bấm vào tên bài để bắt đầu.']),
    stop('tools','.course-side [data-action="course-grammar"]',['Study tools','Công cụ học'],
      ['Use this tab for the grammar handbook, dictionary and more practice.', 'Mở tab Công cụ học để tra ngữ pháp, tìm từ hoặc luyện thêm.'])
  ],
  'listening-shelf': [
    stop('voice','.course-filters',['Choose a voice','Chọn giọng đọc'],
      ['Start with a recording or choose a message read aloud by your device.', 'Bạn có thể nghe bản thu âm hoặc chọn lời nhắn để thiết bị đọc cho bạn.']),
    stop('find','.collection-search input',['Find a listening lesson','Tìm bài nghe'],
      ['Search by level or topic. Select a title to open the lesson.', 'Tìm theo trình độ hoặc chủ đề rồi bấm tên bài để mở.'])
  ],
  'context-library': [
    stop('topic','[data-context-filter="query"]',['Find a situation','Tìm tình huống'],
      ['Try “travel” to find conversations and stories about trips.', 'Thử gõ “travel” để tìm hội thoại và truyện về du lịch.']),
    stop('audio','[data-context-filter="status"]',['Listen as you read','Vừa đọc vừa nghe'],
      ['Choose With audio to hear the text, or In progress to finish a lesson.', 'Chọn Có bản thu để nghe khi đọc. Muốn học tiếp bài còn dở, chọn Đang học.']),
    stop('open','[data-action="context-open"]',['Choose a lesson','Chọn bài học'],
      ['Open a lesson and read a little at a time.', 'Bấm vào bài bạn thích để đọc từng đoạn ngắn.'])
  ],
  'conversation-shelf': [
    stop('filter','[data-scene-filter]',['Find a conversation','Tìm đoạn hội thoại'],
      ['Choose a level or use the progress filter to find a conversation you started.', 'Chọn trình độ hoặc lọc theo tiến độ để tìm lại hội thoại đang học.']),
    stop('scene','.scene-list [data-action="studio-scenario"]',['Try a reply','Thử đáp lời'],
      ['Open a scene, read what the other person says and choose a reply.', 'Mở một tình huống, đọc lời của người đối diện rồi chọn câu trả lời.'])
  ],
  'story-shelf': [
    stop('listen','[data-action="studio-story"]',['Listen to a story','Nghe kể chuyện'],
      ['Choose a story, listen and try the questions. You can listen again.', 'Mở truyện, nghe kể rồi thử trả lời câu hỏi. Bạn có thể nghe lại bất cứ lúc nào.'])
  ],
  'help-page': [
    stop('search','[data-guide-query]',['Search for a task','Tìm theo việc bạn muốn làm'],
      ['Type “dictation” or “IELTS”. The list updates as you type.', 'Gõ “nghe chép” hoặc “IELTS”. Danh sách bên dưới sẽ đổi ngay khi bạn gõ.']),
    stop('topics','[data-help-topics]',['Browse by topic','Chọn chủ đề'],
      ['Choose Exam preparation for IELTS or TOEIC. All topics searches every section.', 'Chọn Luyện thi để tìm hướng dẫn về IELTS hoặc TOEIC. Chọn Tất cả chủ đề để tìm trong mọi mục.']),
    stop('clear','[data-action="user-guide-clear"]',['Start a new search','Tìm lại từ đầu'],
      ['Show all clears both the search and the topic filter.', 'Bấm Xem tất cả để xóa từ khóa và xem lại mọi chủ đề.']),
    stop('question','summary',['Read an answer','Mở câu trả lời'],
      ['Select the question to read the steps. Select it again to close it.', 'Bấm vào câu hỏi để xem cách làm. Bấm lại để thu gọn.']),
    stop('destination','.user-guide-links button:first-child',['Go straight there','Đi tới mục này'],
      ['The arrow takes you to this part of Atlas. Use your browser’s Back button to return to the question.', 'Bấm nút có mũi tên để mở mục này. Muốn xem lại câu hỏi, bấm Quay lại trên trình duyệt.']),
    stop('replay','[data-action="help-replay"]',['Let Nim show you','Để Nim chỉ cách làm'],
      ['This button opens the same place and highlights the controls you can use there.', 'Chọn nút này để mở mục đó và xem Nim lần lượt làm sáng các nút cần bấm.']),
    stop('pages','.user-guide-pages button:last-child',['More questions','Xem thêm câu hỏi'],
      ['Use the page arrows to see more questions with the same search and topic.', 'Dùng mũi tên để xem các câu hỏi ở trang khác. Từ khóa và chủ đề vẫn được giữ nguyên.']),
    stop('explore','.user-guide-tour',['Explore the whole app','Khám phá toàn bộ Atlas'],
      ['Use this button for a tour of Atlas. To repeat just these steps, choose How to use Help.', 'Bấm nút này để tham quan các mục của Atlas. Muốn xem lại các bước vừa rồi, chọn Cách dùng trang này.'])
  ],
  'reader-shelf': [
    stop('band', '[data-course-picker="course-shelf-band"],[data-action="course-shelf-band"]', ['Choose a reading level', 'Chọn mức đọc'],
      ['Narrow the shelf to the reading level you want.', 'Chọn mức đọc để tìm sách vừa sức.']),
    stop('book', '[data-action="course-book"]', ['Your place is kept', 'Giữ lại trang đang đọc'],
      ['Open a book to read at your own pace. You can return to your saved page.', 'Mở sách và đọc theo nhịp của bạn. Bạn có thể quay lại trang đang đọc dở.'])
  ],
  'reader-word': [
    stop('word', '[data-action="course-read-gloss"]', ['A word on this page', 'Từ trên trang này'],
      ['A marked expression opens its meaning here. You can save it for later practice.', 'Chạm vào cụm từ được đánh dấu để xem nghĩa ngay tại đây và lưu lại để ôn.']),
    stop('page', '[data-action="course-read-turn"], [data-action="course-read-finish"]', ['Keep reading', 'Tiếp tục đọc'],
      ['Turning a page saves your place in the book.', 'Khi bạn chuyển trang, vị trí đọc được lưu lại.'])
  ],
  'dictionary-search': [
    stop('lookup', '[data-form="word-search"] input', ['Look up an expression', 'Tra một từ hoặc cụm từ'],
      ['Search in English. Available meanings and examples appear below the search field.', 'Nhập từ tiếng Anh để tra. Nghĩa và ví dụ có sẵn sẽ xuất hiện bên dưới.']),
    stop('collection', '[data-action="course-vocabulary"]', ['Take words with you', 'Lưu từ để học tiếp'],
      ['Words you save from a definition or a story meet here for recall practice.', 'Từ bạn lưu khi tra cứu hoặc đọc truyện sẽ tập trung ở đây để luyện nhớ.'])
  ],
  'saved-recall': [
    stop('recall', '[data-form="word-recall"] input', ['Recall a saved word', 'Nhớ lại từ đã lưu'],
      ['When you are ready, try the English word from memory before revealing it.', 'Khi sẵn sàng, hãy thử tự nhớ từ tiếng Anh trước khi xem đáp án.'])
  ],
  'grammar-reference': [
    stop('level', '[data-action="course-grammar-band"]', ['Grammar at your level', 'Ngữ pháp theo mức học'],
      ['Choose a level to find structures and worked examples.', 'Chọn một mức học để tìm cấu trúc và ví dụ minh họa.']),
    stop('note', '[data-action="course-note"]', ['From rule to practice', 'Từ quy tắc đến luyện tập'],
      ['Each note explains a pattern and points to a related lesson.', 'Mỗi mục giải thích một cấu trúc và dẫn tới bài học liên quan.'])
  ],
  'studio-audio': [
    stop('audio', 'audio[controls]', ['Listen at your pace', 'Nghe theo nhịp của bạn'],
      ['The player lets you pause or hear a difficult part again.', 'Bạn có thể tạm dừng hoặc nghe lại đoạn khó bằng trình phát.'])
  ]
};

export function hasScreenTour(topic) {
  return Object.hasOwn(tours, topic);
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
  return {...available[index], index, total: available.length, tour: true};
}
