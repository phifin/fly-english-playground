import {escapeText as esc, translate, markupButton} from './ui.js';
import {pageLinks,pageSlice} from './lesson-shelf.js';
import {guideText,plainGuide} from './guide-text.js';
import {foldTerms as fold} from './lesson-search.js';
import {guidePortrait} from './guide-art.js';

// One bilingual article per task. Destinations open an existing screen.
// No control here submits a learning response or confirms an account change.
const sections = {
 start:['Getting started','Bắt đầu học'],
 course:['Words & grammar','Từ vựng và ngữ pháp'],
 skills:['Reading & listening','Đọc, nghe và nói'],
 practice:['Answering questions','Cách làm bài'],
 exams:['Exam preparation','Luyện thi'],
 track:['Goals & progress','Mục tiêu và tiến bộ'],
 games:['Games & stories','Trò chơi và truyện'],
 account:['Account & devices','Tài khoản và thiết bị']
};
export const guideDestinations = {
 'entry-options':['Choose a level','Chọn mức học'],
 account:['Open Account','Mở Tài khoản'],
 settings:['Open settings','Mở cài đặt'],
 guardian:['Family learning','Học cùng con'],
 'offline-learning':['Offline learning','Học ngoại tuyến'],
 goals:['My study plan','Mục tiêu học'],
 home:['Go to Home','Về Trang chủ'],
 journal:['See progress','Xem tiến bộ'],
 review:['Open review','Mở phần ôn tập'],
 'check-ins':['See check-ins','Xem bài kiểm tra ngắn'],
 library:['Open Study','Mở mục Học'],
 'find-lessons':['Search all lessons','Tìm trong tất cả bài học'],
 'path-open':['Study paths','Lộ trình học'],
 'path-tab:map':['Skill map','Bản đồ kỹ năng'],
 'path-tab:projects':['Learning projects','Dự án thực hành'],
 'path-tab:fields':['Practice library','Kho bài luyện'],
 'path-tab:books':['Lesson finder','Tìm bài học'],
 course:['Find a lesson','Tìm bài học'],
 'course-grammar':['Grammar handbook','Sổ tay ngữ pháp'],
 'course-vocabulary':['My saved words','Từ đã lưu'],
 'course-words':['Dictionary','Từ điển'],
 'course-listening':['Listening lessons','Bài luyện nghe'],
 'course-readings':['Reading library','Thư viện bài đọc'],
 'language-workshops':['English in context','Tiếng Anh theo ngữ cảnh'],
 'studio-stories':['Recorded stories','Truyện có giọng đọc'],
 'studio-dictation':['Dictation','Nghe chép'],
 'studio-conversations':['Conversations','Luyện hội thoại'],
 studio:['Read aloud','Luyện đọc thành tiếng'],
 academic:['Explore exams','Xem các kỳ thi'],
 'academic-track:ielts':['Open IELTS','Mở IELTS'],
 'academic-track:toeic':['Open TOEIC','Mở TOEIC'],
 'academic-track:toefl':['Open TOEFL','Mở TOEFL'],
 'academic-track:school':['School entrance English','Tiếng Anh thi chuyên'],
 'little-open':['Picture games','Chơi với tranh'],
 'memory-open':['Memory pairs','Lật thẻ tìm đôi'],
 adventures:['Story adventures','Phiêu lưu qua truyện'],
 atlas:['Build with Nim','Xây cùng Nim']
};
export const replays = new Set(['path-open','entry-options','home','library','settings','account','memory-open','little-open','adventures','journal','review','course-grammar','course-words','course-readings','academic','goals']);
const early = new Set(['entry-options','home','journal','little-open','memory-open','atlas','account','guardian','settings','offline-learning','goals']);
const perPage=7;
const topic=(id,to,title,copy,keywords='',example='')=>({
 id,to,title:title.map(plainGuide),copy:copy.map(plainGuide),keywords,example,
 heading:title,instructions:copy
});
const topics = {
 start:[
  topic('level','entry-options',['Where should I start?','Mới học tiếng Anh, nên **bắt đầu từ đâu**?'],
   ['**Start with the basics** for short phrases and familiar words. If you know your level, pick it directly. To switch later, open Study and choose **Change level**.',
    'Chọn **Học từ đầu** để tập nói câu ngắn và làm quen với các từ thông dụng. Nếu đã biết trình độ của mình, chọn “Tôi đã biết trình độ” rồi đọc mô tả từng mức.\nĐể đổi mức học, vào “Học” rồi chọn **Đổi trình độ**.'],'level CEFR A1 A2 B1 B2 C1 C2 trình độ đổi trình độ mức học mất gốc học từ đầu'),
  topic("profile", "account", ["Create a learner", "Tạo hồ sơ cho người học"], ["Choose **Play without signing in** or **Create a learner**. Type a nickname or leave it blank to use Explorer.\nChoose **Play with Nim** for pictures, **Learn & play** for lessons and games, or **Focus on English** for practice. Choose **Continue** to pick your starting point. Use a separate profile for each person on a shared device.", "Ở màn hình chào, chọn **Chơi ngay** hoặc **Tạo hồ sơ học**. Nhập biệt danh hoặc để trống để dùng tên Nhà khám phá.\nChọn **Chơi cùng Nim** nếu thích học qua tranh, **Học và chơi** nếu thích xen kẽ bài học với trò chơi, hoặc **Học tập trung** để làm bài và xem lời giải. Bấm **Tiếp tục** để chọn mức học.\nNếu dùng chung máy, hãy tạo hồ sơ riêng cho từng người để lưu kết quả riêng."], "name play style preference tên cách học"),
  topic("placement", "entry-options", ["How do I **choose a level**?", "Chưa biết **trình độ** thì chọn thế nào?"], ["Choose **Help me choose** and answer one question at a time. You can pause and come back. At the end, accept the suggested level or choose your own.", "Chọn **Thử vài câu để chọn mức học**. Nếu gặp câu khó, bạn có thể chọn “Tôi chưa chắc”. Bạn cũng có thể dừng rồi quay lại làm tiếp.\nCuối bài, xem mức đọc mà Atlas gợi ý hoặc tự chọn mức khác."], "test assessment A1 CEFR xếp lớp kiểm tra đầu vào thử vài câu"),
  topic("home", "home", ["**Resume** a lesson from Home", "**Học tiếp** bài đang làm"], ["On Home, open **Study today** and choose the suggested activity. To play, switch to Games with Nim.\nSelect the **compass** beside a page title for a tour. When **Jump to** appears, select the step number to pick a topic.", "Trên Trang chủ, mở **Học hôm nay** rồi chọn bài gợi ý. Để chơi, chuyển sang “Chơi cùng Nim”.\nKhi Nim hướng dẫn, chọn “Tiếp” để xem từng bước hoặc “Bỏ qua” để tự khám phá. Nếu thấy **Chọn bước**, bấm vào đó để xem ngay mục bạn cần. Bấm biểu tượng la bàn cạnh tiêu đề trang để xem lại hướng dẫn."], "navigation jump to compass chọn bước hướng dẫn trang này la bàn tiếp tục trang chính bài đang dở học tiếp"),
  topic("tour", "home", ["Pause or replay **Explore Atlas**", "Tạm dừng hoặc xem lại **Khám phá Atlas**"], ["Select the highlighted control to start, or choose **Next** to see another step. An up or down arrow shows where to look. Scroll at any time to stop the movement. Choose Skip to close the tour or the compass to replay it.\nIf you see a **?** beside the heading, select it for a quick explanation. This closes the automatic tour.\nFor a tour of the whole site choose **Explore Atlas**. Select the tour heading to jump to a section. Use × to pause. Skip ends the tour. You can restart it from Help.", "Bấm vào vùng sáng để bắt đầu. Muốn xem bước sau, chọn **Tiếp**. Nếu mũi tên chỉ lên hoặc xuống, trang sẽ cuộn theo hướng đó. Bạn có thể tự cuộn để dừng lại bất cứ lúc nào.\nChọn “Bỏ qua” để tự làm. Nếu có **dấu hỏi** cạnh tiêu đề, bạn có thể bấm vào đó để đọc giải thích ngắn. Hướng dẫn tự động sẽ đóng lại. Muốn xem lại từng bước, bấm biểu tượng la bàn.\nĐể xem các mục chính của trang web, mở **Khám phá Atlas**. Bấm tiêu đề trong khung hướng dẫn để đến thẳng mục cần xem.\nBấm × để tạm dừng. Khi quay lại, chọn “Xem tiếp hướng dẫn”. Nếu bấm “Bỏ qua”, lần sau bạn sẽ xem từ đầu."], "guide tutorial spotlight hướng dẫn xem lại hướng dẫn cách dùng trang này"),
  topic("path", "library", ["Follow a path or pick a skill", "Tìm bài theo chủ đề hoặc trình độ"], ["In Study, select **By subject** for skills and study paths, or **By level** for short lessons. You can return to your place with Back.", "Trong “Học”, chọn **Theo chủ đề** để luyện một kỹ năng hoặc **Theo trình độ** để tìm bài vừa sức.\nNếu muốn học theo thứ tự gợi ý, mở “Lộ trình học”. Dùng nút Quay lại của trình duyệt để về danh sách vừa xem."], "structured navigation lesson học tiếng anh bài học danh sách bài"),
 ],
 course:[
  topic('lesson-search','find-lessons',['Search **all lessons** or **one collection**','Tìm bài **trên toàn trang** hoặc **trong một mục**'],
   ['Select the **magnifying glass** at the top or press Ctrl + K (⌘ + K on Mac). Type part of a title, skill or question type. Tap a suggestion or use the arrow keys and Enter.\nTo search one collection, use **its search box**. Clear filters if a set is missing.',
    'Bấm **kính lúp** ở đầu trang hoặc nhấn Ctrl + K (⌘ + K trên máy Mac). Gõ vài chữ trong tên bài, kỹ năng hoặc dạng câu hỏi rồi chọn một gợi ý. Bạn có thể gõ không dấu.\nĐể chỉ tìm trong một mục, dùng **ô tìm kiếm của mục đó**. Thử bỏ bớt bộ lọc nếu chưa thấy bài cần tìm.'],
    'kính lúp tìm kiếm gợi ý tên bài search suggestions shortcut'),
  topic('finder','path-tab:books',['Find and save a lesson','Tìm và lưu **bài đang học**'],['Open More filters and select **In progress** to find unfinished work. Open a title for a model, then try a guided example. Atlas records help such as transcripts separately.\nSearch for **short studies** for worked lessons and exam practice. Under **Language in use**, search for “recall”. Read the highlighted word, choose **Hide and recall**, then restore the original word. A different answer might work in a different context.\nChoose **Keep offline** when available to save the book on this device. Return to the collection for unfinished work and corrections.','Mở “Bộ lọc”, chọn **Đang học** trong mục “Tiến độ” rồi bấm “Tìm bài”. Atlas ghi riêng các lượt dùng gợi ý hoặc xem lời thoại.\nTìm **chuyên đề ngắn** để xem bài mẫu hoặc chọn đề luyện thi. Trong **Ngữ liệu thực tế**, tìm “nhớ lại từ”. Đọc từ được tô sáng, chọn **Ẩn và nhớ lại** rồi điền từ vừa đọc. Atlas đối chiếu với câu gốc. Cách diễn đạt khác vẫn có thể đúng trong ngữ cảnh khác.\nNếu có nút **Giữ ngoại tuyến**, bạn có thể lưu bài và âm thanh trên máy.'],'lesson finder download listening language in use transcript recall nhớ lại từ ngữ liệu thực tế ngoại tuyến luyện nghe nền tảng bài đang học bộ lọc'),
  topic("study-paths","path-open",["Find a lesson on a **study path**","Chọn **lộ trình** và tìm bài"],["Open a path and select **Path guide** beside All paths to replay the tour. Choose how to study to update the suggestion on Home. Use **Change** to switch later.\nOpen the suggested lesson or filter by **Core skills** or **Unfinished**. Search by title or goal in English or Vietnamese. Try the example, then answer a question to see the explanation.","Mở lộ trình rồi chọn **Xem hướng dẫn** cạnh Mọi lộ trình để xem lại từng bước. Chọn cách học để Atlas gợi ý bài trên Trang chủ. Muốn chọn lại, mở dòng có chữ **Đổi**.\nMở bài gợi ý hoặc chọn **Chưa xong** để tìm bài còn dang dở. Bạn có thể gõ tên bài không dấu rồi bấm **Tìm**. Đọc ví dụ rồi trả lời câu hỏi để xem lời giải."],"software travel IELTS IT business kids interview zero lộ trình kỹ sư nhập môn bài chưa xong"),
  topic("map","path-tab:map",["Read the skill map","Dấu ✓ trên **bản đồ kỹ năng** nghĩa là gì?"],["Open a skill to see useful foundations and practise it. A tick records participation. Only new examples answered independently count here. Try the last question **after three days** to check recall. Several mistakes can suggest where to practise, but cannot identify a cause.","Dấu ✓ cho biết bạn đã làm bài đó. Chọn một kỹ năng để xem bài nên học trước. Atlas tính riêng các câu mới bạn tự làm và gợi ý ôn khi bạn sai nhiều lần.\n**Sau ba ngày**, hãy thử câu cuối để xem mình còn nhớ gì."],"skill lab mastery recall progress mistakes phòng luyện ghi nhớ lỗi sai"),
  topic("projects","path-tab:projects",["Complete a practical project","Làm một dự án bằng tiếng Anh"],["Choose a situation. Use the brief to make four decisions. Give your own response **before opening the model**. The model is for self-review. You can revisit each decision.","Chọn một tình huống, đọc thông tin cho sẵn rồi quyết định cách xử lý ở từng bước. Sau bốn lựa chọn, **mở bài mẫu** để so sánh với cách làm của bạn. Bạn có thể xem lại từng bước để biết vì sao một cách xử lý phù hợp hơn."],"mission job interview travel công việc du lịch"),
  topic("field-library","path-tab:fields",["Find a practice set","Tìm bài luyện theo cụm từ hoặc kỹ năng"],["Search by topic or expression, or open Focused practice. Choose a skill. Under each situation, select a level to see its rounds. **Resume a saved round** or enter its number. Check the source or listen to the device voice. This counts as supported practice. For offline use, download Study paths for the text library and Focused practice for ten-question rounds.","Trong **Kho bài luyện**, tìm theo chủ đề hoặc cụm từ. Với **Luyện theo kỹ năng**, chọn tình huống và trình độ rồi làm tiếp hoặc nhập số thứ tự lượt muốn mở.\nĐây là bài luyện có hỗ trợ. Để học khi mất mạng, vào “Bài đã tải” và tải bộ bài tương ứng."],"phrases reconstruction search kho bài luyện focused practice dictation luyện theo kỹ năng"),
  topic("lessons", "course", ["Find a vocabulary lesson", "Tìm và làm bài từ vựng"], ["In Everyday English, start with the suggested lesson or choose **Vocabulary** and search for a word. Changing the filter leaves your starting level alone.\nRead the examples. Use **Hear word** or **Save word** on a word card. Choose **Try the questions**. The button beside the progress bar finds the next blank. You can edit your answers before checking.", "Trong “Tiếng Anh hằng ngày”, bấm vào bài gợi ý để học ngay. Muốn tự tìm bài, chọn **Từ vựng** rồi gõ từ hoặc chủ đề. Bộ lọc trình độ chỉ thay đổi danh sách bài.\nĐọc câu mẫu. Trên thẻ từ, bấm “Nghe từ” để nghe cách đọc hoặc “Lưu từ” để ôn sau.\nChọn **Làm bài luyện tập**. Nút cạnh thanh tiến độ đưa bạn đến câu còn trống. Sửa lại đáp án nếu cần rồi bấm **Xem kết quả**."], "search expressions phrase cụm từ"),
  topic("grammar", "course-grammar", ["Check a grammar rule", "Tra ngữ pháp và luyện đặt câu"], ["Use the handbook to compare examples by level. Open the **related lesson** to practise building sentences with that rule.", "Mở “**Sổ tay ngữ pháp**”, chọn trình độ rồi tìm cấu trúc muốn học. Đọc các câu ví dụ và để ý phần thay đổi giữa chúng. Mở bài học liên quan để thử dùng cấu trúc đó."], "grammar handbook tenses thì cấu trúc lý thuyết mẫu câu"),
  topic("dictionary", "course-words", ["Look up a word", "Tra nghĩa của từ hoặc cụm từ"], ["Search for an English word. Try the **base form** if the exact phrase is missing. Save the entry to review its meaning later.", "Nhập từ tiếng Anh vào ô tra cứu. Nếu chưa tìm thấy, thử nhập **dạng gốc**, chẳng hạn “go” thay cho “went”. Chọn lưu từ nếu bạn muốn ôn lại sau."], "dictionary glossary tra nghĩa"),
  topic("words", "course-vocabulary", ["Practise saved words", "Ôn lại từ đã lưu"], ["Save a word in a story or dictionary. In your collection, recall it **before revealing the answer**. Come back when it is due for another try.", "Khi đọc truyện hoặc tra từ điển, bạn có thể lưu từ mới. Mở **Từ đã lưu**, thử nhớ nghĩa của từng từ rồi mới xem đáp án. Quay lại đây khi đến ngày ôn."], "personal vocabulary spaced repetition ôn tập"),
 ],
 skills:[
  topic("read", "course-readings", ["Read a book and **keep your place**", "Đọc sách và **tìm lại trang đang đọc**"], ["Choose a book and turn a page to save your place. Select a **marked expression** to see its meaning. After reading, you can check your understanding and revisit the relevant page.", "Chọn sách rồi lật trang. Atlas tự nhớ trang bạn đọc gần nhất. Chọn **cụm từ được đánh dấu** để xem nghĩa. Khi đọc xong, thử trả lời câu hỏi. Nếu chưa hiểu lời giải, mở lại trang có chi tiết liên quan."], "reading library bookmark truyện thư viện"),
  topic("context", "language-workshops", ["Use English in context", "Học qua bài đọc và đoạn hội thoại"], ["Search by topic or word. To jump to a page, type a different page number below the list. Select **Go to page** or press Enter.\nRead the text or play an available recording online. When asked for exact wording, copy the words from the text. Reopen the highlighted line to check.", "Mở “Tiếng Anh theo ngữ cảnh” và tìm theo chủ đề. Dùng mũi tên để xem trang liền kề. Muốn chuyển nhanh, nhập số trang khác vào ô dưới danh sách rồi bấm **Đến trang** hoặc nhấn Enter.\nĐọc bài hoặc nghe bản thu nếu có. Nếu đề yêu cầu lấy từ trong bài, chép đúng từ đó. Làm xong, xem dòng tô sáng để đối chiếu."], "VOA idioms glossary"),
  topic("listen", "course-listening", ["Listen for a detail", "Nghe để tìm thông tin"], ["Play the clip before answering. Listen again for the key detail. After checking, **compare your answer with the script**. Some activities use the voice on your device.", "Nghe một lượt để biết ai đang nói và họ nói về việc gì. Đọc câu hỏi rồi nghe lại để tìm đúng chi tiết, chẳng hạn giờ hẹn hoặc địa điểm. Sau khi kiểm tra đáp án, **mở lời thoại** để xem chỗ nào bạn nghe chưa rõ. Một số bài dùng giọng đọc của thiết bị."], "listening audio nghe"),
  topic("dictation", "studio-dictation", ["Take dictation and shadow a speaker", "Nghe chép rồi đọc theo"], ["Play one recording. **Type what you hear**, replay the difficult part and check the words. Then say the line with the speaker, following the same rhythm.", "Nghe hết câu, sau đó **gõ lại những gì bạn nghe được**. Nghe lại đoạn khó rồi kiểm tra từng từ. Cuối cùng, bật lại câu và đọc theo, chú ý chỗ người nói nhấn giọng hoặc ngắt hơi."], "dictation shadowing chính tả nghe viết nghe chép câu"),
  topic("dialogue", "studio-conversations", ["Practise a conversation", "Tập trả lời trong hội thoại"], ["Choose a scene. Read your partner’s line and pick a reply that fits your purpose. A different reply can lead to another ending.", "Chọn một tình huống và đọc lời người kia nói. Chọn câu bạn sẽ dùng để đáp lại rồi xem cuộc trò chuyện tiếp diễn thế nào. Thử một câu trả lời khác để so sánh."], "conversation role play giao tiếp"),
  topic("narration", "studio-stories", ["Listen to a story", "Nghe truyện và xem lời kể"], ["Choose a story. Pause to predict what happens next, then replay a section or compare the words with the text.", "Chọn truyện rồi bật bản thu. Thử tạm dừng để đoán điều gì sẽ xảy ra tiếp theo. Nếu bỏ lỡ một chi tiết, nghe lại đoạn đó rồi mở lời kể để đối chiếu."], "narration fables audio truyện"),
  topic("aloud", "studio", ["Read aloud", "Đọc thành tiếng và **nghe lại giọng mình**"], ["Read a short passage aloud. Where recording is available, allow the microphone only if you want to listen back. Compare your own rhythm and sounds. Atlas gives **no automated pronunciation score**.", "Đọc to một đoạn ngắn. Nếu muốn nghe lại và thiết bị hỗ trợ ghi âm, hãy cho phép dùng micrô. Nghe lại để tự so sánh cách phát âm, nhấn giọng và ngắt câu. Atlas **không chấm điểm phát âm**."], "speak microphone ghi âm thu âm luyện phát âm micro"),
 ],
 practice:[
  topic("submit", "library", ["Check an answer and try again","Kiểm tra đáp án và làm lại câu sai"],
   ["Finish your answer and select **Check answer**. If a box is empty, go to the marked question. Compare your answer with the explanation, then try again or continue.",
    "Trả lời xong, bấm **Kiểm tra** (hoặc “Thử nào” khi chơi cùng bé). Nếu còn thiếu, điền vào ô được đánh dấu. Đọc lời giải để biết cần sửa ở đâu, rồi thử lại hoặc chuyển sang câu tiếp theo."], "submit feedback nộp bài sai"),
  topic("choice", "library", ["Choose and check an answer", "Chọn hoặc đổi đáp án"], ["Select one option. You can change it **before checking**. In a paper, complete all questions and use the submit button at the end.", "Chọn một đáp án. Bạn có thể đổi ý **trước khi kiểm tra**. Khi làm đề thi, bạn nộp cả bài sau khi trả lời các câu hỏi."], "multiple choice submit trắc nghiệm nộp bài"),
  topic("matching", "library", ["Match pairs", "Ghép hai phần sao cho đúng"], ["Open the **list next to each item** and choose its partner. Check all rows together. If two rows look alike, compare their meaning in context.", "Ở mỗi dòng, đọc phần cho sẵn rồi **mở danh sách bên cạnh** để chọn phần phù hợp. Nếu hai lựa chọn gần giống nhau, đọc lại cả câu sau khi ghép. Ghép đủ các dòng rồi bấm “Kiểm tra”."], "matching ghép đôi nối", "borrow → take for a while · lend → give for a while"),
  topic("order", "library", ["Put a sentence in order", "Sắp xếp các từ thành câu"], ["Use the **arrows** beside a piece to move it up or down. Read the whole sentence, then check it.", "Bấm **↑** để đưa một từ hoặc cụm từ lên trên, bấm **↓** để chuyển xuống dưới. Đọc các phần từ trên xuống dưới xem đã thành câu có nghĩa chưa, rồi bấm “Kiểm tra”."], "construction reorder arrangement xếp từ", "at noon / We / eat → We eat at noon."),
  topic("gap", "library", ["Fill a gap", "Điền từ còn thiếu"], ["Read both sides of the gap and follow the **word limit**. Enter only the missing part, then check the completed sentence.", "Đọc cả câu, nhất là những từ ngay trước và sau chỗ trống. Gõ phần còn thiếu vào ô. Trước khi kiểm tra, **đếm lại số từ** nếu đề có giới hạn và đọc cả câu một lần nữa."], "gap fill cloze written", "She ___ a red bag. → has"),
  topic("writing", "library", ["Review your writing", "Viết và tự kiểm tra bài"], ["Write in your own words. Check each point on the list against your draft. Use the example to revise. **You assess your own writing**.", "Viết câu trả lời bằng lời của bạn. Đọc lại từng yêu cầu và đánh dấu những mục đã kiểm tra. So bài của bạn với bài mẫu để tìm cách diễn đạt khác. Bạn tự đánh giá phần viết này. Atlas **không chấm điểm tự động**."], "essay written checklist tự chấm bài viết"),
 ],
 exams:[
  topic("highlight","academic",["Highlight a passage and keep notes","Tô sáng đoạn văn và **thêm ghi chú**"],["Select text and **choose Highlight**. Select a highlight again to add a note or remove it. Review keeps your yellow marks alongside the green evidence. In books, remove marks under **Your highlights**. Notes are available on papers only.","Chọn đoạn văn rồi bấm **Tô sáng**. Trong đề thi, chọn lại đoạn đã tô để ghi chú hoặc bỏ dấu tô. Khi chữa bài, màu vàng là phần bạn đã đánh dấu, màu xanh là phần giúp giải thích đáp án.\nKhi đọc sách, mở **Phần đã tô sáng** để bỏ dấu tô."],"annotation selection đánh dấu văn bản ghi chú bút đánh dấu"),
  topic("rehearsal","academic",["Time an attempt or take a **timed rehearsal**","**Bấm giờ** và **Thi thử tính giờ** khác nhau thế nào?"],["Choose **Time this attempt** to see how long you take. You decide when to submit.\nIn a timed rehearsal, the countdown continues if you leave. **Atlas submits when time runs out.** Only sets marked “Full reading section” cover the whole section. Word help is off in all checkpoints. You can use notes in IELTS, flags in TOEIC and arrows in TOEFL.","Bấm giờ cho biết bạn đã làm bài bao lâu. Bạn **tự chọn lúc nộp bài**.\nKhi thi thử tính giờ, đồng hồ đếm ngược kể cả khi bạn rời bài. **Hết giờ, Atlas tự nộp bài.** Chỉ đề ghi “Trọn phần Đọc” mới có đủ số câu của cả phần thi.\nBài kiểm tra không cho tra từ. Bạn có thể ghi chú trong đề IELTS, cắm cờ câu TOEIC hoặc chuyển câu TOEFL bằng mũi tên."],"timer flags navigation thi thử bấm giờ đánh dấu câu đồng hồ nộp tự động hết giờ"),
  topic("exam", "academic", ["Choose **Practice** or **Checkpoints**", "Nên chọn **Luyện tập** hay **Kiểm tra**?"], ["Choose an exam. In **Lessons**, try the example and choose **Show explanation** to check your answer. If you are new to English, follow the link to simple words and sentences.\nUse **Practice** to work on a set. Choose **Checkpoints** to test yourself without word help.\nAfter submitting, open **History** and select **Review answers**. Scores are for practice only.\nIn **Study plan**, set the time per session and save your goal.", "Chọn kỳ thi rồi vào **Bài học**. Đọc ví dụ, thử trả lời rồi chọn **Xem lời giải** để kiểm tra. Nếu mới học tiếng Anh, chọn “Bắt đầu với từ và câu đơn giản”.\nChọn **Luyện tập** khi muốn làm bài theo chủ đề hoặc dạng câu hỏi. Chọn **Kiểm tra** khi muốn tự thử sức mà không tra từ.\nSau khi nộp bài, mở **Bài đã làm** rồi chọn **Xem bài làm** để đọc lời giải. Điểm số chỉ để bạn tham khảo.\nVào **Kế hoạch** để chọn thời lượng mỗi buổi, thêm mục tiêu và lưu lại."], "assessment test checkpoint timed bấm giờ luyện thi đề thi kiểm tra tiến bộ"),
  topic("ielts", "academic-track:ielts", ["Getting started with **IELTS** Reading", "Bắt đầu luyện đọc **IELTS**"], ["In **Lessons**, choose **Start from the basics**. Look at the library hours and try the first question with a clue. To focus on one skill, choose a lesson under Learn by question type.\nFor True, False or Not Given, compare the person, time and detail in the statement with the passage. Choose True for a match, False for a contradiction and Not Given when the passage does not say.", "Trong **Bài học**, chọn **Học từ đầu**. Đọc ví dụ về giờ mở cửa thư viện, rồi chọn “Học cách làm” để thử một câu có gợi ý.\nNếu đã biết mình muốn học gì, chọn bài ở mục **Học theo dạng câu hỏi**.\nVới dạng True, False hay Not Given, hãy tìm đúng người, thời điểm và sự việc trong bài đọc. Nếu hai ý khớp nhau, chọn True. Nếu bài nói ngược lại, chọn False. Nếu chưa đủ thông tin để kết luận, chọn Not Given."], "matching headings đúng sai TFNG not given khởi đầu nhập môn", "The shop opens at nine. → It closes at five. → Not Given"),
  topic("toeic", "academic-track:toeic", ["**TOEIC** workplace texts", "Luyện đọc **TOEIC** từ Phần 5 đến Phần 7"], ["In **Lessons**, choose **Start from the basics** for an overview. Under Learn by question type, choose Part 5 to complete one sentence or Part 6 to fill gaps in a text.\nFor Part 7, compare dates, names and instructions across the documents.", "Vào **Bài học** và chọn **Học từ đầu** để làm quen với ba phần thi Đọc. Muốn học riêng một phần, chọn bài ở mục “Học theo dạng câu hỏi”.\nỞ Phần 5, đọc cả câu trước khi điền từ. Ở Phần 6, đọc thêm các câu xung quanh để chọn từ hoặc câu nối tiếp.\nỞ Phần 7, nếu có nhiều văn bản, hãy đối chiếu tên người, ngày tháng và yêu cầu trong từng văn bản trước khi trả lời."], "emails linked documents"),
  topic("toefl", "academic-track:toefl", ["**TOEFL** missing letters", "Điền chữ còn thiếu trong bài đọc **TOEFL**"], ["In **Lessons**, choose **Complete the Words** under Learn by question type. Read the whole sentence and use the visible letters to work out the word. Check which part to type.\nYou can also practise campus and academic reading.", "Trong **Bài học**, chọn **Điền chữ cái còn thiếu** ở mục “Học theo dạng câu hỏi”. Đọc cả câu để đoán nghĩa của từ. Dựa vào các chữ cái đã cho để xác định cách viết.\nXem kỹ đề yêu cầu nhập cả từ hay chỉ phần còn thiếu. Bạn cũng có thể luyện đọc thông báo trong trường hoặc bài đọc học thuật."], "complete words academic điền chữ cái"),
  topic("formation", "academic-track:school", ["**Word formation** for school exams", "Chọn đúng **dạng từ** khi thi chuyên Anh"], ["In **Lessons**, choose **Word formation · a single gap**. Decide what part of speech fits the gap. Change the given word, then check spelling, number and meaning.", "Trong **Bài học**, chọn **Cấu tạo từ · điền một chỗ trống**. Đọc các từ trước và sau chỗ trống để xem cần danh từ, động từ, tính từ hay trạng từ.\nĐổi từ cho sẵn sang dạng phù hợp. Đọc lại cả câu để kiểm tra nghĩa, chính tả và số ít hay số nhiều."], "word formation cấu tạo từ loại học sinh giỏi", "She replied ___ (polite). → politely"),
  topic("rewrite", "academic-track:school", ["Transform a sentence", "Viết lại câu sao cho nghĩa không đổi"], ["In **Lessons**, choose **Sentence transformation**. Keep the meaning of the original sentence. Use any required word and enter only the part the prompt asks for.", "Trong **Bài học**, chọn **Viết lại câu giữ nguyên nghĩa**. Đọc câu gốc và xác định ý cần giữ. Nếu đề cho một từ bắt buộc, hãy dùng từ đó theo đúng yêu cầu.\nChỉ nhập phần còn thiếu. Ghép phần vừa viết với phần cho sẵn rồi so sánh nghĩa với câu gốc."], "transformation rewrite thi chuyên", "It is too cold to swim. → It is not warm enough to swim."),
  topic("correction", "academic", ["Check the evidence behind an answer","Vì sao đáp án này đúng?"],
   ["Open **History** and choose a question. Compare the excerpt with the full passage. For Not Given, identify which detail the passage leaves out. Close the explanation to return.",
    "Mở kỳ thi, chọn **Bài đã làm** rồi chọn câu cần xem lại. Đọc đoạn trích trong lời giải và mở bài đọc để xem những câu xung quanh.\nNếu đáp án là Not Given, hãy tìm chi tiết có trong nhận định nhưng bài đọc chưa cho biết. Bấm “Đóng” để quay lại câu hỏi."],"full text original paper chữa bài văn bản gốc sửa bài xem lại đáp án lời giải"),
  topic("paper", "academic", ["Read beside the questions", "Chuyển giữa bài đọc và câu hỏi"], ["On a wide screen scroll each side separately. **On a phone** open the passage and return to your question. Select a supported phrase for a definition. Using a definition is recorded as help.", "Trên màn hình rộng, bạn có thể cuộn riêng phần bài đọc và phần câu hỏi. **Trên điện thoại**, mở bài đọc rồi quay lại câu đang làm. Trong bài luyện có hỗ trợ, chọn cụm từ có chú giải để xem nghĩa. Atlas ghi lại việc bạn đã dùng chú giải."], "toolbar assistance lookup nguồn tra từ"),
 ],
 track:[
  topic("goal", "goals", ["Set a weekly goal", "Đặt mục tiêu học mỗi tuần"], ["Choose a focus, minutes per session and days per week. Save to update the suggestion on Home. **Progress** compares the last seven days with your plan.", "Mở **Mục tiêu**. Chọn nội dung muốn luyện, số phút mỗi buổi và số ngày muốn học mỗi tuần. Lưu lại để Trang chủ gợi ý bài phù hợp.\nVào **Tiến bộ** để xem trong bảy ngày qua bạn đã học mấy ngày."], "goals preferences plan"),
  topic("calendar", "goals", ["Add a reminder to a **calendar**","Thêm **lịch học** vào điện thoại hoặc máy tính"],
   ["Open Reminders, then choose a time and repeat schedule. Download the calendar file **once** and import it in your calendar app. Check its alert settings. Edit or delete the event there. Importing again can create a duplicate.",
    "Mở “Nhắc học”, chọn giờ và các ngày muốn học. Tải tệp lịch rồi mở tệp trong ứng dụng lịch của bạn. **Chỉ nhập tệp một lần** để tránh trùng lịch. Muốn đổi giờ, bật thông báo hoặc xóa lịch đã nhập, hãy chỉnh trong ứng dụng lịch."],"ics calendar notification thông báo lịch học"),
  topic("time", "journal", ["See **study time** by day","Xem **thời gian học** từng ngày"],
   ["Choose **Track time** on Home or in Progress. Atlas estimates study time between actions while a learning activity is visible. It skips breaks over 90 seconds and counts overlapping time only once.\nTracking starts when you turn it on. In Progress, choose **Stop tracking** to keep your previous totals and stop recording new time.",
    "Chọn **Bật tính giờ** trên Trang chủ hoặc trong mục Tiến bộ. Atlas tính thời gian giữa các thao tác khi bạn đang học, bỏ qua lúc nghỉ quá 90 giây. Nếu bạn mở nhiều thẻ cùng lúc, khoảng thời gian trùng nhau chỉ được tính một lần.\nAtlas chỉ ghi thời gian từ khi bạn bật tính giờ. Để dừng, vào Tiến bộ và chọn **Tắt tính giờ**. Bạn vẫn xem được số liệu đã ghi."],"minutes active time số phút giờ học tính giờ thời lượng"),
  topic("schedule", "goals", ["Change or stop reminders", "Bật, đổi giờ hoặc tắt nhắc học"], ["Choose Reminders, then **Home reminders**. Pick local days and time, then turn reminders on. They appear on Home in this browser. Turn them off here. If you import a calendar file, change or delete that event **in your calendar** separately.", "Vào “Nhắc học”, mở **Nhắc học trên Trang chủ**. Chọn giờ và ít nhất một ngày rồi bấm “Bật nhắc học”. Lời nhắc chỉ hiện trên Trang chủ của trình duyệt này. Bạn có thể đổi giờ hoặc tắt tại đây.\nNếu đã thêm lịch vào điện thoại, hãy chỉnh riêng trong **ứng dụng lịch**."], "notification reminder lịch calendar email"),
  topic("plan", "academic", ["Set an exam date", "Lập kế hoạch ôn thi"], ["Choose an exam, open the **Study plan** tab and select the time available. Add the date and target if known. Save to see a practice suggestion.", "Chọn kỳ thi, mở “Kế hoạch” rồi bấm **Lập kế hoạch ôn thi**. Chọn thời lượng mỗi buổi. Bạn có thể nhập thêm ngày thi hoặc mục tiêu.\nBấm **Lưu kế hoạch** rồi quay lại “Luyện tập” để xem bài gợi ý."], "IELTS exam plan target lịch thi"),
  topic("progress", "journal", ["Check your **daily study history**", "Xem **điểm danh** và số bài đã làm"],
   ["Open **History** on Home or choose Progress. Select a date to see completed activities, answers and recorded time. Use the arrows to browse seven days at a time. **Today** takes you back.\nA check appears automatically when Atlas saves learning activity. Each completed round or paper counts once. Skipped questions and drafts do not count as answers. Open Skills for writing or Creations for games.",
    "Trên Trang chủ, bấm **Xem lịch** hoặc vào Tiến bộ. Chọn một ngày để xem số bài, số câu đã trả lời và thời gian học. Dùng hai mũi tên để xem từng nhóm bảy ngày. Bấm **Hôm nay** để quay lại ngày hiện tại.\nAtlas tự đánh dấu ✓ khi ghi nhận hoạt động học. Mỗi lượt làm xong một bài, nộp đề hoặc chơi hết một vòng được tính là một bài. Câu bỏ trống và bản nháp không được tính vào số câu đã trả lời.\nVào Kỹ năng để xem bài viết hoặc Bộ sưu tập để xem phần thưởng."], "mastery independent recall tiến độ tiến bộ thống kê điểm danh nhật ký học tập hôm nay số bài đã học daily activity attendance"),
  topic("mistakes", "review", ["Review mistakes", "Tìm và làm lại **câu sai**"], ["Choose the **Mistakes** tab and filter for items that still need practice. Open an answer to compare it with the explanation. A later correct answer can change its status.", "Mở phần ôn tập rồi chọn **Sổ câu sai**. Lọc những câu cần ôn rồi mở từng câu để xem lại câu trả lời. Đọc lời giải, tìm chỗ mình nhầm rồi thử lại. Khi bạn làm đúng, Atlas có thể cập nhật trạng thái của câu đó."], "mistake notebook errors ôn tập sổ câu sai xem lại câu sai"),
  topic("check", "check-ins", ["Take a short check", "Tự kiểm tra bằng ba câu hỏi"], ["Start a check, answer the three questions **without hints** and submit. Return to an unfinished check to complete it. Review your answers afterwards.", "Bắt đầu bài kiểm tra ngắn và tự trả lời ba câu. Trong lúc làm, bạn sẽ **không có gợi ý**. Nếu phải dừng, bạn có thể quay lại làm tiếp. Nộp bài để xem lại đáp án."], "periodic assessment"),
 ],
 games:[
  topic("nim", "home", ["Meet Nim and choose a game","Chọn trò chơi phù hợp cho bé"],
   ["Nim is your guide to the harbor. On Home, select **Games with Nim** to see the games. Picture games work with a grown-up before reading. Story adventures use written clues. You can study without playing.\nIn the light puzzle, choose **How to play** to find the notes and try a plan.",
    "Trên Trang chủ, chọn **Chơi cùng Nim**. Nếu bé chưa biết đọc, hãy cùng bé nghe và chọn tranh hoặc lật thẻ tìm đôi. Nếu bé đọc được câu ngắn, thử “Phiêu lưu qua truyện”.\nĐể trở lại bài học, chọn **Học hôm nay**.\nTrong trò “Một ánh sáng nhỏ”, chọn **Cách chơi** để xem cách tìm ghi chú và thử kế hoạch cùng Nim."],"games readiness trẻ em chơi cùng Nim"),
  topic("pictures", "little-open", ["Picture games before reading", "Cùng bé nghe, đếm và tìm tranh"], ["Choose a theme. Tap a picture to hear its name or listen and find a picture. For **Count with Nim**, count the pictures together and choose the card with as many dots. In **What disappeared?**, name the three pictures, hide one and find it below. Use Peek again for another look. Open For grown-ups below the game for ideas. Choose Change game to leave a round.", "Chọn chủ đề rồi chạm vào tranh để nghe tên. Với **Đếm cùng Nim**, cùng bé đếm hình và tìm thẻ có số chấm tương ứng.\nVới **Tranh nào biến mất?**, gọi tên ba hình, bấm “Che một hình” rồi tìm hình bị che. Chọn “Xem lại tranh” nếu bé muốn nhìn lại. Mở “Dành cho người lớn” để xem cách chơi."], "child pre-reader picture trò chơi trẻ em đếm cùng nim tranh nào biến mất count missing"),
  topic("memory", "memory-open", ["Find matching cards", "Chơi lật thẻ tìm đôi"], ["Turn over two cards. Remember where the pictures are and try to find each pair. Say the names together. An unfinished round can be resumed.", "Lật một thẻ rồi chọn thêm một thẻ. Nếu hai hình khác nhau, nhớ vị trí của chúng để thử lại. Khi tìm được một đôi, cùng bé đọc tên hình bằng tiếng Anh. Bạn có thể dừng và chơi tiếp ván này sau."], "memory game ghép cặp"),
  topic("build", "atlas", ["Build with Nim", "Trang trí bến cảng cùng Nim"], ["Choose a toy and **tap a place**, or drag it there. Tap the same toy again to cancel. Choose **×** to put a toy away. In a request, listen for the toy and the place. The counter shows how many are in place. You can try again or decorate freely.", "Chọn một món đồ rồi chạm vào **dấu +** để đặt. Chạm lại món đang chọn để bỏ chọn. Muốn cất đồ đã đặt, bấm **×**.\nKhi giúp Nim, hãy nghe hoặc đọc lời nhắn để biết cần đặt món gì, ở đâu. Mục “Đặt đúng” cho biết bạn đã đặt đúng bao nhiêu món."], "construction workshop drag kéo thả bến cảng xây cùng Nim đặt đồ"),
  topic("adventure", "adventures", ["Explore a story map", "Chơi Phiêu lưu qua truyện"], ["Choose a story and follow its five stops. Read the clues, solve the English tasks and collect your discovery. Return to **Progress** to see your collection.", "Chọn truyện rồi mở chặng đầu tiên trên bản đồ. Ở mỗi chặng, đọc gợi ý và giải câu đố tiếng Anh để đi tiếp. Truyện có năm chặng. Muốn xem lại phần thưởng, vào “Tiến bộ” rồi chọn “**Bộ sưu tập**”."], "adventure rewards phiêu lưu chặng bản đồ"),
 ],
 account:[
  topic("shared", "account", ["Leave a **shared device** safely","Làm gì trước khi rời **máy dùng chung**?"],
   ["Check the learner and wait for confirmation after syncing. **Sign out of Google** in Account. Guest profiles and downloaded backups can still be opened by other people on this device.",
    "Nếu đang lưu bài vào tài khoản, chờ Atlas báo đã đồng bộ rồi **đăng xuất Google** trong mục “Tài khoản”. Người dùng chung máy vẫn có thể mở hồ sơ khách và tệp sao lưu trên máy. Hãy cất tệp ở nơi chỉ bạn truy cập được."],"log out sign out privacy đăng xuất"),
  topic("profiles", "account", ["Switch learners safely", "Đổi người học trên cùng thiết bị"], ["In Account, choose **Learners**, then select your name. Guest records are visible to others using this browser. Use separate browser profiles for privacy on a shared device.", "Vào “Tài khoản”, chọn “Người học” rồi chọn tên của bạn. Trước khi làm bài, **kiểm tra lại tên ở đầu trang** để tránh lưu nhầm hồ sơ. Nếu cần giữ riêng dữ liệu, mỗi người nên dùng một hồ sơ trình duyệt khác nhau."], "account privacy dùng chung chuyển hồ sơ"),
  topic("sync", "account", ["Sign in and sync", "Học tiếp trên **thiết bị khác**"], ["Sign in with the invited Google account and check access. If a guest learner needs linking, confirm the name and account first. **Wait for a successful save** before opening on another device.", "Đăng nhập Google và kiểm tra quyền gia đình. Chọn đúng hồ sơ, liên kết nếu cần rồi bấm **Lưu và đồng bộ hồ sơ**. Câu đang làm dở chỉ lưu trên máy này.\nChờ Atlas báo đã lưu. Trên máy khác, đăng nhập cùng tài khoản rồi chọn **Khôi phục hồ sơ đã lưu**."], "cloud synchronization lost recovery đồng bộ chuyển máy đổi máy đăng nhập google liên kết tài khoản lưu trực tuyến"),
  topic("settings", "settings", ["Change the language, sound or **automatic tours**", "Đổi ngôn ngữ, âm thanh hoặc **tắt hướng dẫn tự động**"], ["Change the interface language, visual quality, motion or read-aloud assistance. **Eco** reduces effects. English papers remain in English. Under **Learning preferences**, turn off first-visit tours for this profile on this device. The compass still works.", "Trong “Cài đặt và sao lưu”, mở **Hiển thị & âm thanh** để đổi ngôn ngữ, giọng đọc hoặc hiệu ứng. Đề thi vẫn bằng tiếng Anh.\nMuốn tắt hướng dẫn tự động, vào “Cách học” và bỏ chọn **Tự mở hướng dẫn khi vào mục mới**. Bạn vẫn có thể bấm la bàn để xem lại."], "accessibility settings eco cài đặt hướng dẫn tự động la bàn first visit tour tắt hướng dẫn đổi tiếng Việt"),
  topic("family", "guardian", ["Help a child practise", "Xem tiến độ và giao bài cho con"], ["Use an adult learner profile. In **Family learning** choose a child you supervise. Check Progress, then open **Shared activity** to suggest a task. Check the child’s name before changing the assignment.", "Dùng hồ sơ người lớn, mở “**Học cùng con**” rồi chọn tên bé. Chọn “Tiến bộ” để xem bé đã luyện những gì. Muốn giao bài, mở “**Giao bài**”, chọn hoạt động và kiểm tra lại tên bé trước khi xác nhận. Bé sẽ thấy bài ở Trang chủ."], "guardian child permissions gia đình giám hộ cha mẹ phụ huynh"),
  topic("offline", "offline-learning", ["Download for **offline use**", "Tải bài để **học khi không có mạng**"], ["While online, open **Downloads** and wait for setup. Download a collection and check that it is ready before disconnecting. Resume interrupted downloads here. Online recordings still require a connection.\nWhen a new version is ready, finish your work in any other Atlas tabs, then choose **Update and reload**.", "Khi có mạng, vào “Tài khoản” rồi chọn **Bài đã tải**. Chọn “Tải về” ở bộ bài bạn cần và giữ trang mở đến khi tải xong. Nếu bị ngắt, chọn **Tải tiếp**.\nKiểm tra trạng thái từng bộ trước khi ngắt mạng. Một số bản thu chỉ nghe được khi có mạng.\nKhi Atlas báo có bản mới, hãy làm xong bài ở các thẻ Atlas khác rồi chọn **Cập nhật và tải lại**."], "offline PWA install cài ứng dụng học ngoại tuyến tải về tải bài mất mạng update reload cập nhật tải lại"),
  topic("backup", "settings", ["Back up or restore progress", "Sao lưu và khôi phục tiến độ"], ["In Settings, open **Profile & backup** to export before clearing browser data. Store the file privately because it contains names and answers. To restore, sign in to the same account for linked records and choose the file. Check the result **before deleting any copy**.", "Mở “Cài đặt và sao lưu”, chọn “Hồ sơ & sao lưu” rồi bấm **Tải bản sao lưu**. Cất tệp ở nơi riêng tư vì có tên và bài làm của bạn.\nĐể khôi phục, đăng nhập đúng tài khoản nếu đã liên kết, rồi chọn **Khôi phục từ tệp**. Kiểm tra tiến độ trước khi xóa bản cũ."], "import merge backup recovery khôi phục dữ liệu"),
 ]
};
const indexed=Object.entries(topics).flatMap(([group,items])=>items.map(item=>{
 const title=fold(item.title.join(' '));
 const hints=fold(item.keywords);
 const content=fold([title,hints,...item.copy,item.example,...sections[group]].join(' '));
 return {...item,group,titleIndex:title,hints,content};
}));

export function searchGuide({query='',group=''}={}){
 const phrase=fold(query);
 const terms=phrase.split(' ').filter(Boolean);
 const matches=indexed.filter(row=>(!group||group===row.group)&&terms.every(term=>row.content.includes(term)));
 if(!terms.length)return matches;
 // Prefer a complete task name over unrelated fragments after removing accents.
 const contains=(text,words)=>(' '+text+' ').includes(' '+words+' ');
 const score=row=>{
  const exact=contains(row.titleIndex,phrase)?3:contains(row.hints,phrase)?2:contains(row.content,phrase)?1:0;
  return terms.reduce((n,key)=>n+(contains(row.titleIndex,key)?4:contains(row.hints,key)?2:0),exact*(4*terms.length+1));
 };
 return matches.map(row=>({row,score:score(row)})).sort((a,b)=>b.score-a.score).map(hit=>hit.row);
}

const button=(action,label,value,cls)=>markupButton(esc(label),action,value?`data-value="${esc(value)}"`:'',cls);

function links(to,{hasProfile,readerReady,established,dependent},t){
 if(!hasProfile||dependent&&to==='guardian')return '';
 const action=(!established&&!['settings','account','entry-options'].includes(to)||!readerReady&&!early.has(to))?'entry-options':to;
 const [name,value]=action.split(':');
 const label=action!==to?t('Choose a starting point first','Chọn mức học trước'):t(...guideDestinations[action]);
 const replay=action==='memory-open'?t('Show me how to play','Hướng dẫn cách chơi'):t('Show me around','Giới thiệu mục này');
 return '<div class="user-guide-links">'+button(name,label+' →',value)+
  (action===to&&replays.has(action)?button('help-replay',replay,action,'text-button'):'')+'</div>';
}

function results(filter,options,t){
 const {items:visible,page,pages,start,end,total}=pageSlice(searchGuide(filter),filter.page,perPage);
 const count=total?t((start+1)+'–'+end+' of '+total,(start+1)+'–'+end+' / '+total):t('No matching guides','Không tìm thấy hướng dẫn');
 const clear=filter.query||filter.group?button('user-guide-clear',t('Show all','Xem tất cả'),'','text-button'):'';
 const cards=visible.map((row,i)=>'<details name="help-topic" data-help-article="'+row.id+'"'+(filter.open===row.id?' open':'')+'>'+
  '<summary><span class="guide-number" aria-hidden="true">'+String(start+i+1).padStart(2,'0')+'</span><span>'+guideText(t(...row.heading))+'</span></summary><div class="user-guide-answer">'+
  t(...row.instructions).split('\n').map(line=>'<p>'+guideText(line)+'</p>').join('')+
  (row.example?'<p class="user-guide-example" lang="en" translate="no">'+esc(row.example)+'</p>':'')+
  links(row.to,options,t)+'</div></details>').join('');
 return '<div class="user-guide-count"><span role="status">'+esc(count)+'</span>'+clear+'</div>'+
  (cards||'<p class="user-guide-empty">'+t('Try a shorter phrase, such as “word formation”, or look in another section.','Thử nhập cụm từ ngắn như “dạng từ” hoặc chọn mục khác.')+'</p>')+
  pageLinks('user-guide-page',page,pages,t);
}

export function userGuideView({language='en',filter={},readerReady=true,established=true,hasProfile=true,dependent=false}={}){
 const t=translate(language),options={readerReady,established,hasProfile,dependent};
 const groups=[['',[ 'All topics','Tất cả chủ đề']],...Object.entries(sections)];
 const selected=filter.group||'';
 const tour=hasProfile&&established?'<button type="button" class="user-guide-tour" data-action="atlas-tour">'+guidePortrait()+t('Explore Atlas','Khám phá Atlas')+' <span aria-hidden="true">→</span></button>':'';
 const menu=groups.map(([value,label])=>'<button type="button" data-action="user-guide-group" data-value="'+value+'" aria-pressed="'+(selected===value)+'">'+esc(t(...label))+'</button>').join('');
 const list=groups.map(([value,label])=>'<option value="'+value+'"'+(selected===value?' selected':'')+'>'+esc(t(...label))+'</option>').join('');
 return '<section class="user-guide" data-guide-lang="'+language+'" data-ready="'+readerReady+'" data-started="'+established+'" data-profile="'+hasProfile+'" data-dependent="'+dependent+'">'+
  '<header><h1>'+t('Help','Hướng dẫn')+'</h1>'+tour+'</header>'+
  '<div class="help-search"><label>'+t('What would you like to do?','Bạn muốn làm gì?')+
  '<input type="search" autocomplete="off" data-guide-query maxlength="100" value="'+esc(filter.query||'')+'" placeholder="'+t('Try “IELTS”','Thử gõ “IELTS”')+'"></label></div>'+
  '<div class="user-guide-grid"><div data-help-topics><div class="user-guide-sections" role="group" aria-label="'+t('Topics','Chủ đề')+'">'+menu+'</div>'+
  '<select aria-label="'+t('Topic','Chủ đề')+'" data-help-group>'+list+'</select></div>'+
  '<div class="user-guide-results">'+results(filter,options,t)+'</div></div></section>';
}

// Next may show where an article leads, without changing the learner's
// search, recording a choice or following a link on their behalf.
export function previewHelpAnswer(target){
 const card=target.closest('.user-guide-links')?.closest('[data-help-article]');
 if(!card||card.open)return;
 card.setAttribute('data-help-preview','');
 card.open=true;
 return ()=>{
  if(!card.hasAttribute('data-help-preview'))return;
  card.open=false;
  card.removeAttribute('data-help-preview');
 };
}

// Update only the result region to preserve search caret, IME and the native keyboard.
export function handleUserGuide(el,filter){
 const root=el.closest('.user-guide');
 if(!root)return;
 const d=root.dataset;
 if(el.hasAttribute('data-help-article')){
  if(el.hasAttribute('data-help-preview'))return;
  if(el.open)filter.open=el.dataset.helpArticle;
  else if(filter.open===el.dataset.helpArticle)filter.open='';
  return;
 }
 const query=root.querySelector('[data-guide-query]'),group=root.querySelector('[data-help-group]');
 const action=el.dataset.action;
 if(el===query)filter.query=query.value;
 else if(el===group||action==='user-guide-group')filter.group=el===group?el.value:el.dataset.value;
 else if(action==='user-guide-clear'){
  filter.query='';filter.group='';query.value='';query.focus();
 }else if(action!=='user-guide-page')return;
 filter.page=action==='user-guide-page'?Number(el.dataset.value):0;
 filter.open='';
 group.value=filter.group||'';
 root.querySelectorAll('[data-action="user-guide-group"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===group.value)));
 const area=root.querySelector('.user-guide-results');
 area.innerHTML=results(filter,{dependent:d.dependent==='true',hasProfile:d.profile==='true',readerReady:d.ready==='true',established:d.started==='true'},translate(d.guideLang));
 if(action==='user-guide-page')area.querySelector('summary')?.focus();
}
