import {foldTerms as fold} from './lesson-search.js';
import {escapeText as esc,translate} from './learning-doors.js';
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
const topic=(id,to,title,copy,keywords='',example='')=>({id,to,title,copy,keywords,example});
const topics = {
 start:[
  topic('level','entry-options',['Where should I start?','Nên bắt đầu từ đâu?'],
   ['Start with the basics for short phrases and familiar words. If you know your level, pick it directly. You can change it later in your study plan.',
    'Chọn học từ đầu để làm quen với từ và câu ngắn. Nếu đã biết trình độ, bạn có thể chọn ngay. Muốn đổi mức học, vào Mục tiêu học.'],'level CEFR A1 A2 B1 B2 C1 C2 trình độ'),
  topic("profile", "account", ["Create a learner", "Tạo hồ sơ học"], ["Choose guest play and enter a name. Pick the way you enjoy learning. This changes the presentation, and you choose your English level separately.", "Chọn chơi ngay, nhập tên rồi chọn cách học bạn thích. Bạn sẽ chọn trình độ tiếng Anh ở bước sau."], "name play style preference tên cách học"),
  topic("placement", "entry-options", ["Try a placement check", "Thử sức để chọn trình độ"], ["Select “Help me choose”. Read each prompt and submit one answer at a time. You can leave and resume. Accept the suggested level or choose your own.", "Chọn “Thử vài câu để chọn mức học”. Đọc đề và trả lời từng câu. Bạn có thể dừng rồi làm tiếp. Sau cùng, chọn mức gợi ý hoặc tự chọn."], "test assessment A1 CEFR xếp lớp kiểm tra đầu vào"),
  topic("home", "home", ["Resume from Home", "Học tiếp từ Trang chủ"], ["Use the large button beside the harbor for the current suggestion. Switch between Study today and Games with Nim at the top. On your first visit to a section, pause to see the tour. Choose Next or Skip, or select the compass beside the title to replay it.", "Bấm nút lớn cạnh bến cảng để học bài gợi ý. Chọn Học hôm nay hoặc Chơi cùng Nim ở đầu trang. Lần đầu vào một mục, hãy đợi một chút để Nim chỉ bạn cách dùng. Bấm Tiếp hoặc Bỏ qua. Muốn xem lại, bấm la bàn cạnh tiêu đề."], "navigation tiếp tục trang chính"),
  topic("tour", "home", ["Pause or replay Explore Atlas", "Xem lại hoặc tạm dừng Khám phá Atlas"], ["Select Explore Atlas. Use the highlighted tab or Next. Use the heading to jump, × to save your place and Skip to end. Reopen from Help.", "Chọn Khám phá Atlas. Chạm vào mục được làm nổi bật hoặc bấm Tiếp. Chạm tiêu đề để chuyển phần, × để tạm dừng hoặc Bỏ qua để kết thúc. Mở lại từ Hướng dẫn."], "guide tutorial spotlight hướng dẫn"),
  topic("path", "library", ["Follow a path or pick a skill", "Học theo lộ trình hoặc chọn kỹ năng"], ["In Study, select By subject for skills and study paths, or By level for short lessons. You can return to your place with Back.", "Trong mục Học, chọn Theo chủ đề để tìm kỹ năng hoặc lộ trình. Chọn Theo trình độ để luyện các bài ngắn. Bấm Quay lại để trở về vị trí cũ."], "structured navigation lesson học tiếng anh bài học"),
 ],
 course:[
  topic('finder','path-tab:books',['Find and save a lesson','Tìm và lưu bài học'],['Choose lessons, foundations, listening, exam papers or Language in use. Open More filters to choose a skill or level. Select In progress to resume a lesson. Open a title for a model, then try a guided example. Read the transcript if needed. Atlas records help separately. Keep offline saves the public book on this device. Return to the same collection for unfinished work and corrections.','Chọn bài học, nền tảng, nghe, đề thi hoặc ngữ liệu thực tế. Mở Bộ lọc để chọn kỹ năng hoặc mức học. Muốn học tiếp bài đang làm, chọn Đang học trong mục Tiến độ rồi bấm Tìm bài. Mở bài để xem mẫu rồi thử có hướng dẫn. Xem lời thoại khi cần. Atlas ghi riêng lượt có hỗ trợ. Giữ ngoại tuyến lưu gói công khai trên máy. Mở lại bộ bài để học tiếp hoặc xem lời giải.'],'lesson finder download listening language in use transcript ngoại tuyến luyện nghe nền tảng'),
  topic("study-paths","path-open",["Choose your starting point","Chọn cách bắt đầu"],["Choose a goal and pace. Your choice updates Home. Filter by Core skills or Unfinished. Search for a word in the title or goal in English or Vietnamese. Open a worked example, then pick a question. Selecting an answer saves it and shows the explanation.","Chọn mục tiêu và cách học để đổi gợi ý trên Trang chủ. Chọn Kỹ năng nền hoặc Chưa xong. Nhập từ khóa trong tên bài hay mục tiêu rồi bấm Tìm. Bạn có thể gõ tiếng Việt không dấu. Mở một bài để xem cách làm và ví dụ. Khi bạn chọn đáp án, Atlas lưu câu trả lời và hiện lời giải ngay."],"software travel IELTS IT business kids interview zero lộ trình kỹ sư nhập môn bài chưa xong"),
  topic("map","path-tab:map",["Read the skill map","Đọc bản đồ kỹ năng"],["Open a skill to see useful foundations and practise it. A tick records participation. Only new examples answered independently count here. Try the last question after three days to check recall. Several mistakes can suggest where to practise, but cannot identify a cause.","Mở một kỹ năng để xem phần nền tảng và luyện tập. Dấu ✓ ghi nhận bạn đã làm bài. Chỉ câu mới tự làm mới tính vào kết quả độc lập. Hãy thử câu cuối sau ba ngày để kiểm tra trí nhớ. Nhiều lần sai giúp gợi ý phần nên ôn, chưa đủ để kết luận nguyên nhân."],"skill lab mastery recall progress mistakes phòng luyện ghi nhớ lỗi sai"),
  topic("projects","path-tab:projects",["Complete a practical project","Thực hiện dự án"],["Choose a situation. Use the brief to make four decisions. Give your own response before opening the model. The model is for self-review. You can revisit each decision.","Chọn tình huống rồi đọc dữ kiện để đưa ra bốn quyết định. Hãy tự trả lời trước khi mở bài mẫu để đối chiếu. Bạn có thể xem lại từng lựa chọn."],"mission job interview travel công việc du lịch"),
  topic("field-library","path-tab:fields",["Find a practice set","Tìm bài luyện theo cụm từ"],["Search by topic or expression, or open Focused practice. Choose a skill. Under each situation, select a level to see its rounds. Resume a saved round or enter its number. Check the source or listen to the device voice. This counts as supported practice. For offline use, download Study paths for the text library and Focused practice for ten-question rounds.","Tìm theo chủ đề, cụm từ hoặc mở Luyện theo kỹ năng. Chọn kỹ năng, tìm tình huống bạn muốn luyện rồi bấm vào trình độ để xem các lượt luyện. Tiếp tục lượt đã lưu hoặc nhập số lượt. Xem bản gốc hoặc nghe giọng máy. Đây là bài luyện có hỗ trợ. Để học ngoại tuyến, tải bộ Lộ trình cho kho văn bản và bộ Luyện theo kỹ năng cho các lượt mười câu."],"phrases reconstruction search kho bài luyện focused practice dictation luyện theo kỹ năng"),
  topic("lessons", "course", ["Find a vocabulary lesson", "Tìm bài học từ vựng"], ["Search Everyday English for a word or topic. Read the examples, then try the questions. Use the progress bar to jump to the first unanswered question. Review your answers before checking. Change the level filter to explore other lessons without changing your starting level.", "Tìm từ hoặc chủ đề trong Tiếng Anh hằng ngày. Đọc ví dụ rồi bấm Làm bài luyện tập. Nút cạnh thanh tiến độ đưa bạn đến câu đầu tiên còn trống. Bạn có thể sửa đáp án trước khi bấm Xem kết quả. Lọc theo trình độ để tìm thêm bài mà vẫn giữ mức học hiện tại."], "search expressions phrase cụm từ"),
  topic("grammar", "course-grammar", ["Check a grammar rule", "Tra một điểm ngữ pháp"], ["Use the handbook to compare examples by level. Open the related lesson to practise building sentences with that rule.", "Mở sổ tay, chọn mức học rồi so sánh các ví dụ. Vào bài liên quan để tập đặt câu theo quy tắc đó."], "grammar handbook tenses thì cấu trúc"),
  topic("dictionary", "course-words", ["Look up a word", "Tra từ điển"], ["Search for an English word. Try the base form if the exact phrase is missing. Save the entry to review its meaning later.", "Nhập từ tiếng Anh. Nếu không thấy cụm cần tìm, thử dạng gốc của từ. Lưu từ để ôn nghĩa sau."], "dictionary glossary tra nghĩa"),
  topic("words", "course-vocabulary", ["Practise saved words", "Ôn từ đã lưu"], ["Save a word in a story or dictionary. In your collection, recall it before revealing the answer. Come back when it is due for another try.", "Lưu từ khi đọc truyện hoặc tra từ điển. Mở bộ từ đã lưu, thử nhớ lại trước khi xem đáp án. Quay lại khi đến ngày ôn."], "personal vocabulary spaced repetition ôn tập"),
 ],
 skills:[
  topic("read", "course-readings", ["Read a book and keep your place", "Đọc sách và đánh dấu trang"], ["Choose a book and turn a page to save your place. Select a marked expression to see its meaning. After reading, you can check your understanding and revisit the relevant page.", "Chọn sách rồi lật trang để lưu vị trí. Chạm cụm từ được đánh dấu để xem nghĩa. Đọc xong, bạn có thể trả lời câu hỏi và xem lại trang có đáp án."], "reading library bookmark truyện thư viện"),
  topic("context", "language-workshops", ["Use English in context", "Học tiếng Anh theo ngữ cảnh"], ["Search for a topic or word. To skip ahead, enter a page number below the results and choose Go. Read the text or play an available recording online. When asked for exact wording, copy the words from the text. Reopen the highlighted line to check.", "Tìm chủ đề hoặc từ. Muốn đến nhanh một trang, nhập số trang dưới danh sách rồi bấm Đi. Đọc bài hoặc nghe bản thu trực tuyến nếu có. Khi đề yêu cầu điền đúng từ, dùng nguyên văn trong bài. Mở dòng được đánh dấu để đối chiếu."], "VOA idioms glossary"),
  topic("listen", "course-listening", ["Listen for a detail", "Luyện nghe chi tiết"], ["Play the clip before answering. Listen again for the key detail. After checking, compare your answer with the script. Some activities use the voice on your device.", "Nghe trước khi trả lời. Nghe lại để tìm chi tiết chính. Sau khi kiểm tra, đối chiếu với lời thoại. Một số bài dùng giọng đọc trên máy."], "listening audio nghe"),
  topic("dictation", "studio-dictation", ["Take dictation and shadow a speaker", "Nghe chép và nói theo"], ["Play one recording. Type what you hear, replay the difficult part and check the words. Then say the line with the speaker, following the same rhythm.", "Nghe một câu rồi gõ lại. Nghe lại chỗ khó và kiểm tra từng từ. Sau đó nói cùng người đọc, bắt chước nhịp điệu của câu."], "dictation shadowing chính tả"),
  topic("dialogue", "studio-conversations", ["Practise a conversation", "Tập hội thoại"], ["Choose a scene. Read your partner’s line and pick a reply that fits your purpose. A different reply can lead to another ending.", "Chọn tình huống, đọc lời của người đối thoại và chọn câu đáp phù hợp. Thử cách trả lời khác để xem câu chuyện thay đổi ra sao."], "conversation role play giao tiếp"),
  topic("narration", "studio-stories", ["Listen to a story", "Nghe kể chuyện"], ["Choose a story. Pause to predict what happens next, then replay a section or compare the words with the text.", "Chọn truyện và nghe. Tạm dừng để đoán diễn biến tiếp theo, rồi nghe lại một đoạn hoặc đối chiếu với lời kể."], "narration fables audio truyện"),
  topic("aloud", "studio", ["Read aloud", "Luyện đọc thành tiếng"], ["Read a short passage aloud. Where recording is available, allow the microphone only if you want to listen back. Compare your own rhythm and sounds. Atlas gives no automated pronunciation score.", "Đọc to một đoạn ngắn. Nếu máy hỗ trợ ghi âm, chỉ cấp quyền micrô khi muốn nghe lại. Tự so sánh nhịp đọc và âm của mình. Atlas không chấm điểm phát âm."], "speak microphone ghi âm"),
 ],
 practice:[
  topic("submit", "library", ["Check an answer and try again","Kiểm tra rồi thử lại"],
   ["Finish the answer and select Check. If a box is empty, go to the marked question. Compare your answer with the explanation, then try again or continue.",
    "Trả lời xong, chọn Kiểm tra. Nếu bỏ trống, hãy quay lại câu được đánh dấu. Đối chiếu với lời giải rồi thử lại hoặc làm tiếp."], "submit feedback nộp bài sai"),
  topic("choice", "library", ["Choose and check an answer", "Chọn và kiểm tra đáp án"], ["Select one option. You can change it before checking. In a paper, complete all questions and use the submit button at the end.", "Chọn một phương án. Bạn có thể đổi trước khi kiểm tra. Với bài thi, làm hết các câu rồi bấm nộp ở cuối bài."], "multiple choice submit trắc nghiệm nộp bài"),
  topic("matching", "library", ["Match pairs", "Ghép cặp"], ["Open the list next to each item and choose its partner. Check all rows together. If two rows look alike, compare their meaning in context.", "Mở danh sách cạnh từng mục rồi chọn phần tương ứng. Ghép xong tất cả các hàng mới kiểm tra. Nếu hai hàng gần giống nhau, hãy đọc lại ngữ cảnh."], "matching ghép đôi nối", "borrow → take for a while · lend → give for a while"),
  topic("order", "library", ["Put a sentence in order", "Sắp xếp câu"], ["Use the arrows beside a piece to move it up or down. Read the whole sentence, then check it.", "Dùng mũi tên cạnh từng phần để chuyển lên hoặc xuống. Đọc lại cả câu rồi kiểm tra."], "construction reorder arrangement xếp từ", "at noon / We / eat → We eat at noon."),
  topic("gap", "library", ["Fill a gap", "Điền vào chỗ trống"], ["Read both sides of the gap and follow the word limit. Enter only the missing part, then check the completed sentence.", "Đọc cả phần trước và sau chỗ trống. Nhập đúng phần còn thiếu, chú ý số từ cho phép rồi kiểm tra cả câu."], "gap fill cloze written", "She ___ a red bag. → has"),
  topic("writing", "library", ["Review your writing", "Tự sửa bài viết"], ["Write in your own words. Check each point on the list against your draft. Use the example to revise. You assess your own writing.", "Viết bằng lời của bạn. Đối chiếu từng tiêu chí với bản nháp. Xem bài mẫu để sửa rồi tự đánh giá bài viết."], "essay written checklist"),
 ],
 exams:[
  topic("highlight","academic",["Highlight a passage and keep notes","Tô sáng đoạn văn và ghi chú"],["Select text and choose Highlight. Select a highlight again to add a note or remove it. Review keeps your yellow marks alongside the green evidence. In books, remove marks under Your highlights. Notes are available on papers only.","Chọn một đoạn rồi nhấn Tô sáng. Chọn lại phần đã tô để thêm ghi chú hoặc xóa. Khi chữa bài, màu vàng là phần bạn chọn, màu xanh là căn cứ của lời giải. Với sách, hãy xóa ở mục Phần đã tô sáng. Ghi chú chỉ có trong đề."],"annotation selection đánh dấu văn bản ghi chú"),
  topic("rehearsal","academic",["Use a timed rehearsal","Làm bài giới hạn giờ"],["Use the question numbers or arrows. Where offered, flag a question and return through Review. Look for a full reading section in IELTS or TOEIC. Other timed sets cover selected tasks. Time away counts and the paper submits when time expires. IELTS permits marks and notes here. TOEIC keeps flags. TOEFL uses arrows within this set. There is no vocabulary help in a checkpoint.","Dùng số câu hoặc mũi tên. Nếu có cờ, đánh dấu câu rồi quay lại qua mục Xem lại. Bạn có thể làm trọn phần Đọc ở IELTS hoặc TOEIC. Các bài giới hạn giờ khác chỉ gồm một số dạng câu. Đồng hồ vẫn chạy khi rời bài và bài tự nộp khi hết giờ. IELTS cho tô sáng và ghi chú, TOEIC có cờ, TOEFL dùng mũi tên trong bộ câu này. Bài kiểm tra không có trợ giúp từ vựng."],"timer flags navigation thi thử bấm giờ đánh dấu câu"),
  topic("exam", "academic", ["Choose practice or a check", "Chọn bài luyện hay bài kiểm tra"], ["Choose an exam. In Practice, filter by question type. Choose Checkpoints to test yourself without word help. History shows submitted answers and explanations. These results are for practice only.", "Chọn kỳ thi. Vào Luyện tập để lọc theo dạng câu hỏi hoặc Kiểm tra để tự làm bài mà không tra từ. Sau khi nộp, vào Bài đã làm để xem đáp án và lời giải. Điểm chỉ dùng để tham khảo."], "assessment test checkpoint timed bấm giờ"),
  topic("ielts", "academic-track:ielts", ["Getting started with IELTS Reading", "Bắt đầu luyện đọc IELTS"], ["Open IELTS, choose Study plan, then select Learn the format and strategies. The first lesson compares a claim with a passage. For True, False or Not Given, check the same person, time and quantity. A contradiction means False. If you cannot tell either way, choose Not Given. For matching headings, summarise the whole paragraph.", "Bấm Mở IELTS, vào tab Kế hoạch rồi chọn Dạng đề và cách làm. Bài đầu hướng dẫn bạn đối chiếu nhận định với bài đọc. Kiểm tra xem hai câu có nói về cùng người, thời điểm và số lượng không. Nếu bài nói ngược lại, chọn False. Nếu chưa đủ dữ kiện để kết luận, chọn Not Given. Khi ghép tiêu đề, hãy tóm tắt cả đoạn."], "matching headings đúng sai TFNG not given khởi đầu nhập môn", "The shop opens at nine. → It closes at five. → Not Given"),
  topic("toeic", "academic-track:toeic", ["TOEIC workplace texts", "Đọc văn bản công việc TOEIC"], ["Practise completing sentences in Part 5 and texts in Part 6. For Part 7 compare dates, names and instructions across all linked documents.", "Phần 5 luyện hoàn thành câu, phần 6 luyện điền đoạn văn. Ở phần 7, đối chiếu ngày, tên và chỉ dẫn giữa các tài liệu liên quan."], "emails linked documents"),
  topic("toefl", "academic-track:toefl", ["TOEFL missing letters", "Điền chữ cái trong bài TOEFL"], ["Read the whole sentence and use the visible letters to work out the word. Follow the prompt for the part to type. You can also practise campus and academic reading.", "Đọc cả câu và dựa vào chữ cái có sẵn để đoán từ. Nhập đúng phần đề yêu cầu. Bạn cũng có thể luyện đọc thông báo trong trường và văn bản học thuật."], "complete words academic"),
  topic("formation", "academic-track:school", ["Word formation for school exams", "Biến đổi dạng từ khi thi chuyên"], ["Decide what part of speech fits the gap. Change the given word, then check spelling, number and meaning.", "Xác định từ loại cần điền, biến đổi từ cho sẵn rồi kiểm tra chính tả, số ít hoặc số nhiều và nghĩa của câu."], "word formation cấu tạo từ loại học sinh giỏi", "She replied ___ (polite). → politely"),
  topic("rewrite", "academic-track:school", ["Transform a sentence", "Viết lại câu"], ["Keep the meaning of the first sentence. Use the required word and enter only the part the prompt asks for.", "Giữ nguyên nghĩa câu gốc. Dùng từ bắt buộc và chỉ nhập phần đề yêu cầu."], "transformation rewrite thi chuyên", "It is too cold to swim. → It is not warm enough to swim."),
  topic("correction", "academic", ["Check the evidence behind an answer","Xem dẫn chứng cho đáp án"],
   ["Open a result in practice history and choose a question. Compare the excerpt with the full passage. Highlighted paragraphs give context. For Not Given, the missing fact cannot be inferred from them. Close to return.",
    "Mở bài đã làm và chọn câu muốn xem lại. Đối chiếu đoạn trích với phần đánh dấu trong toàn bài. Với Not Given, bài đọc chưa đủ thông tin để kết luận. Bấm Đóng để quay lại."],"full text original paper chữa bài văn bản gốc"),
  topic("paper", "academic", ["Read beside the questions", "Vừa đọc vừa làm bài"], ["On a wide screen scroll each side separately. On a phone open the passage and return to your question. Select a supported phrase for a definition. Using a definition is recorded as help.", "Trên màn hình rộng, cuộn riêng từng bên. Trên điện thoại, mở bài đọc rồi quay lại câu đang làm. Bôi chọn cụm từ có chú giải để xem nghĩa. Atlas ghi nhận khi bạn dùng chú giải."], "toolbar assistance lookup nguồn tra từ"),
 ],
 track:[
  topic("goal", "goals", ["Set a weekly goal", "Đặt mục tiêu tuần"], ["Choose a focus, minutes per session and days per week. Save to update the suggestion on Home. Progress compares the last seven days with your plan.", "Chọn nội dung, số phút mỗi buổi và số ngày học mỗi tuần. Lưu để cập nhật gợi ý trên Trang chủ. Xem kết quả bảy ngày qua ở mục Tiến bộ."], "goals preferences plan"),
  topic("calendar", "goals", ["Add a reminder to a calendar","Thêm lời nhắc vào lịch"],
   ["Open Reminders, then choose a time and repeat schedule. Download the calendar file once and import it in your calendar app. Check its alert settings. Edit or delete the event there. Importing again can create a duplicate.",
    "Vào tab Nhắc học, chọn giờ và lịch lặp lại. Tải tệp lịch một lần rồi mở trong ứng dụng lịch. Kiểm tra thông báo và sửa hoặc xóa sự kiện trong ứng dụng đó. Nhập lại có thể tạo hai lời nhắc."],"ics calendar notification thông báo lịch học"),
  topic("time", "goals", ["How study time works","Cách tính thời gian học"],
   ["Turn on time tracking to see an estimate in Progress. It measures time between actions in an activity and excludes long pauses. Time alone cannot tell you what you remember.",
    "Bật tính giờ để xem thời gian học ước tính trong mục Tiến bộ. Atlas tính thời gian giữa các thao tác trong bài, bỏ qua những lúc nghỉ lâu. Thời gian học không cho biết bạn đã nhớ được bao nhiêu."],"minutes active time số phút"),
  topic("schedule", "goals", ["Change or stop reminders", "Đổi lịch hoặc tắt nhắc học"], ["Choose Reminders, then Home reminders. Pick local days and time, then turn reminders on. They appear on Home in this browser. Turn them off here. If you import a calendar file, change or delete that event in your calendar separately.", "Chọn tab Nhắc học rồi mở Nhắc học trên Trang chủ. Chọn ngày, giờ trên máy rồi bật nhắc. Lời nhắc chỉ hiện trên Trang chủ trong trình duyệt này. Tắt tại đây. Nếu đã nhập tệp lịch, hãy sửa hoặc xóa sự kiện trong ứng dụng lịch."], "notification reminder lịch calendar email"),
  topic("plan", "academic", ["Set an exam date", "Đặt ngày thi"], ["Choose an exam, open the Study plan tab and select the time available. Add the date and target if known. Save to see a practice suggestion.", "Chọn kỳ thi, vào tab Kế hoạch và chọn thời gian mỗi buổi. Thêm ngày thi và mục tiêu nếu đã biết. Lưu để xem gợi ý luyện tập."], "IELTS exam plan target lịch thi"),
  topic("progress", "journal", ["Understand progress", "Đọc kết quả học tập"], ["A study day records activity. Answering without help and remembering after several days are separate measures. Choose Skills for writing and results by level, or Creations for games and discoveries.", "Ngày học cho biết bạn đã luyện tập. Số câu tự làm đúng và số câu còn nhớ sau vài ngày được tính riêng. Chọn Kỹ năng để xem bài viết và kết quả theo trình độ. Mở Bộ sưu tập để xem phần thưởng và tác phẩm."], "mastery independent recall tiến độ"),
  topic("mistakes", "review", ["Review mistakes", "Xem lại câu sai"], ["Choose the Mistakes tab and filter for items that still need practice. Open an answer to compare it with the explanation. A later correct answer can change its status.", "Chọn tab Sổ câu sai, lọc các câu cần ôn. Mở đáp án để đối chiếu với lời giải. Khi bạn làm đúng ở lần sau, trạng thái câu có thể thay đổi."], "mistake notebook errors ôn tập"),
  topic("check", "check-ins", ["Take a short check", "Làm bài kiểm tra ngắn"], ["Start a check, answer the three questions without hints and submit. Return to an unfinished check to complete it. Review your answers afterwards.", "Bắt đầu bài kiểm tra, trả lời ba câu không có gợi ý rồi nộp. Nếu đang làm dở, bạn có thể quay lại làm tiếp. Nộp xong hãy xem lại đáp án."], "periodic assessment"),
 ],
 games:[
  topic("nim", "home", ["Meet Nim and choose a game","Làm quen với Nim và chọn trò chơi"],
   ["Nim is your guide to the harbor. On Home, select Games with Nim to see the games. Picture games work with a grown-up before reading. Story adventures use written clues. You can study without playing.",
    "Nim là bạn dẫn đường ở bến cảng. Ở đầu Trang chủ, chọn Chơi cùng Nim để xem các trò chơi. Bé chưa biết đọc có thể chơi với tranh cùng người lớn. Phần phiêu lưu có gợi ý bằng chữ. Bạn có thể học mà không cần chơi."],"games readiness trẻ em"),
  topic("pictures", "little-open", ["Picture games before reading", "Chơi với tranh khi bé chưa biết đọc"], ["Choose a theme. Tap a picture to hear its name or listen and find a picture. For Count with Nim, count the pictures together and choose the card with as many dots. In What disappeared?, name the three pictures, hide one and find it below. Use Peek again for another look. Open For grown-ups below the game for ideas. Choose Change game to leave a round.", "Chọn chủ đề rồi chạm vào tranh để nghe từ. Với Đếm cùng Nim, chỉ vào từng hình và cùng đếm bằng tiếng Anh. Chọn thẻ có số chấm bằng số hình. Với Tranh nào biến mất?, gọi tên ba hình rồi bấm Che một hình. Để bé tìm hình bị che trong hàng dưới. Nếu cần, bấm Xem lại tranh. Mở mục Dành cho người lớn bên dưới trò chơi để xem gợi ý. Bấm Đổi trò chơi để quay về danh sách."], "child pre-reader picture trò chơi trẻ em đếm cùng nim tranh nào biến mất count missing"),
  topic("memory", "memory-open", ["Find matching cards", "Lật thẻ tìm đôi"], ["Turn over two cards. Remember where the pictures are and try to find each pair. Say the names together. An unfinished round can be resumed.", "Lật hai thẻ, nhớ vị trí các hình rồi tìm từng cặp giống nhau. Cùng bé đọc tên hình. Bạn có thể chơi tiếp ván đang dở."], "memory game"),
  topic("build", "atlas", ["Build with Nim", "Xây cùng Nim"], ["Choose a toy and tap a place, or drag it there. Tap the same toy again to cancel. Choose × to put a toy away. In a request, listen for the toy and the place. The counter shows how many are in place. You can try again or decorate freely.", "Chọn một món đồ rồi chạm vào chỗ muốn đặt. Chạm lại món đồ để bỏ chọn, bấm × để cất đồ. Khi giúp Nim, hãy nghe tên món đồ và nơi cần đặt. Mục Đặt đúng cho biết bạn đã làm được bao nhiêu phần của lời nhắn. Bạn có thể thử lại hoặc tự trang trí."], "construction workshop drag kéo thả bến cảng"),
  topic("adventure", "adventures", ["Explore a story map", "Khám phá bản đồ truyện"], ["Choose a story and follow its five stops. Read the clues, solve the English tasks and collect your discovery. Return to Progress to see your collection.", "Chọn truyện rồi đi qua năm chặng. Đọc gợi ý, làm bài tiếng Anh và nhận phần thưởng. Mở Tiến bộ để xem bộ sưu tập."], "adventure rewards phiêu lưu"),
 ],
 account:[
  topic("shared", "account", ["Leave a shared device safely","Khi dùng chung thiết bị"],
   ["Check the learner and wait for confirmation after syncing. Sign out of Google in Account. Guest profiles and downloaded backups can still be opened by other people on this device.",
    "Kiểm tra hồ sơ và chờ báo đồng bộ xong. Đăng xuất Google trong mục Tài khoản. Người dùng chung máy vẫn có thể mở hồ sơ khách và các tệp sao lưu đã tải."],"log out sign out privacy đăng xuất"),
  topic("profiles", "account", ["Switch learners safely", "Đổi hồ sơ an toàn"], ["In Account, choose Learners, then select your name. Guest records are visible to others using this browser. Use separate browser profiles for privacy on a shared device.", "Trong Tài khoản, chọn tab Người học rồi chọn đúng tên bạn. Người dùng chung trình duyệt có thể xem hồ sơ khách. Nếu cần riêng tư, hãy dùng các hồ sơ trình duyệt khác nhau."], "account privacy dùng chung"),
  topic("sync", "account", ["Sign in and sync", "Đăng nhập và đồng bộ"], ["Sign in with the invited Google account and check access. If a guest learner needs linking, confirm the name and account first. Wait for a successful save before opening on another device.", "Đăng nhập bằng tài khoản Google được mời và kiểm tra quyền truy cập. Trước khi liên kết hồ sơ khách, xác nhận tên và tài khoản. Chờ lưu thành công rồi mới mở trên máy khác."], "cloud synchronization lost recovery"),
  topic("settings", "settings", ["Adjust display and sound", "Chỉnh giao diện và âm thanh"], ["Change the interface language, visual quality, motion or read-aloud assistance. Eco reduces effects. English papers remain in English. Under Learning preferences, turn off first-visit tours for this profile on this device. The compass still works.", "Đổi ngôn ngữ, chất lượng hiển thị, chuyển động hoặc giọng đọc. Chế độ tiết kiệm giảm hiệu ứng. Đề thi giữ nguyên tiếng Anh. Trong phần Cách học, bạn có thể tắt hướng dẫn tự mở cho hồ sơ này trên thiết bị này. Bạn vẫn xem lại được bằng nút la bàn."], "accessibility settings eco cài đặt hướng dẫn tự động la bàn first visit tour"),
  topic("family", "guardian", ["Help a child practise", "Cùng con học"], ["Use an adult learner profile. In Family learning choose a child you supervise. Check Progress, then open Shared activity to suggest a task. Check the child’s name before changing the assignment.", "Dùng hồ sơ người lớn. Vào Học cùng con và chọn bé do bạn phụ trách. Xem tab Tiến bộ rồi mở Giao bài để chọn hoạt động phù hợp. Kiểm tra tên bé trước khi đổi bài."], "guardian child permissions gia đình giám hộ"),
  topic("offline", "offline-learning", ["Download for offline use", "Tải bài học ngoại tuyến"], ["While online, open Downloads and wait for setup. Download a collection and check that it is ready before disconnecting. Resume interrupted downloads here. Online recordings still require a connection.", "Khi có mạng, mở Bài đã tải và chờ chuẩn bị xong. Tải từng bộ bài, kiểm tra trạng thái sẵn sàng rồi mới ngắt mạng. Nếu bị gián đoạn, bấm tải tiếp. Bản thu trực tuyến vẫn cần mạng."], "offline PWA install cài ứng dụng"),
  topic("backup", "settings", ["Back up or restore progress", "Sao lưu và khôi phục tiến độ"], ["In Settings, open Profile & backup to export before clearing browser data. Store the file privately because it contains names and answers. To restore, sign in to the same account for linked records and choose the file. Check the result before deleting any copy.", "Trong Cài đặt, chọn Hồ sơ & sao lưu. Xuất tệp trước khi xóa dữ liệu trình duyệt. Tệp có tên và câu trả lời nên cần giữ riêng. Để khôi phục hồ sơ đã liên kết, đăng nhập đúng tài khoản rồi chọn tệp. Kiểm tra kết quả trước khi xóa bản cũ."], "import merge backup recovery khôi phục dữ liệu"),
 ]
};
const indexed=Object.entries(topics).flatMap(([group,items])=>items.map(item=>{
 const title=fold(item.title.join(' '));
 const hints=fold(item.keywords);
 const content=fold([title,hints,...item.copy,item.example,...sections[group]].join(' '));
 return {...item,group,titleIndex:title,hints,content};
}));

export function searchGuide({query='',group=''}={}){
 const terms=fold(query).split(' ').filter(Boolean);
 const matches=indexed.filter(row=>(!group||group===row.group)&&terms.every(term=>row.content.includes(term)));
 if(!terms.length)return matches;
 const score=row=>terms.reduce((n,key)=>n+(row.titleIndex.includes(key)?4:row.hints.includes(key)?2:0),0);
 return matches.sort((a,b)=>score(b)-score(a));
}

const button=(action,label,value='',cls='')=>'<button type="button" data-action="'+action+'"'+(value!==''?' data-value="'+value+'"':'')+(cls?' class="'+cls+'"':'')+'>'+esc(label)+'</button>';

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
 const rows=searchGuide(filter),pages=Math.ceil(rows.length/perPage);
 const page=Math.max(0,Math.min(pages-1,Number(filter.page)||0));
 const start=page*perPage,visible=rows.slice(start,start+perPage);
 const count=rows.length?t((start+1)+'–'+(start+visible.length)+' of '+rows.length,(start+1)+'–'+(start+visible.length)+' / '+rows.length):t('No matching guides','Không tìm thấy hướng dẫn');
 const clear=filter.query||filter.group?button('user-guide-clear',t('Show all','Xem tất cả'),'','text-button'):'';
 const cards=visible.map(row=>'<details name="help-topic" data-help-article="'+row.id+'"'+(filter.open===row.id?' open':'')+'>'+
  '<summary>'+esc(t(...row.title))+'</summary><div class="user-guide-answer"><p>'+esc(t(...row.copy))+'</p>'+
  (row.example?'<p class="user-guide-example" lang="en" translate="no">'+esc(row.example)+'</p>':'')+
  links(row.to,options,t)+'</div></details>').join('');
 const next=page<pages-1?button('user-guide-page',t('Next →','Trang sau →'),page+1):'';
 const prev=page>0?button('user-guide-page',t('← Previous','← Trang trước'),page-1):'';
 return '<div class="user-guide-count"><span role="status">'+esc(count)+'</span>'+clear+'</div>'+
  (cards||'<p class="user-guide-empty">'+t('Try a shorter phrase, such as “word formation”, or look in another section.','Thử nhập cụm từ ngắn như “dạng từ” hoặc chọn mục khác.')+'</p>')+
  (pages>1?'<div class="user-guide-pages">'+prev+next+'</div>':'');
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
