# Guided learning, search and personal plans

This review compares the guided experience with [21be6be](https://github.com/phifin/fly-english-playground/tree/21be6beeb132500ea875581074d5de21f6eb4f41), the source for release `7f7146a1e02636587c8f`. The earlier [curriculum report](atlas-release.md) describes the increase from 164 to 1,677 units. This change preserves those editions, including 311 exam sets and 1,117 English in Context lessons. It adds no counted lessons, assessment questions or proficiency claims.

## From a first visit to a second try

### Switching sections

The [GOV.UK tabs guidance](https://design-system.service.gov.uk/components/tabs/) informed the use of tabs for independent tasks. Reading passages, exam questions, feedback and other material needed together stay in the same workspace. Study paths and communication practice keep their existing navigation because they load separate destinations.

| Page | Tabs in English | Tabs in Vietnamese |
| --- | --- | --- |
| Home | Study today, Games with Nim | Học hôm nay, Chơi cùng Nim |
| Study | By subject, By level | Theo chủ đề, Theo trình độ |
| Everyday English | Lessons, Study tools | Bài học, Công cụ học |
| Each exam | Lessons, Practice, Checkpoints, History, Study plan | Bài học, Luyện tập, Kiểm tra, Bài đã làm, Kế hoạch |
| Progress | Overview, Skills, Creations | Tổng quan, Kỹ năng, Bộ sưu tập |
| Review | Due for review, Mistakes | Đến lúc ôn, Sổ câu sai |
| Account | Account, Learners | Tài khoản, Người học |
| Settings | Learning, Display & sound, Profile & backup, Family | Cách học, Hiển thị & âm thanh, Hồ sơ & sao lưu, Gia đình |
| Study plan | My goal, Reminders | Mục tiêu, Nhắc học |
| Family learning | Progress, Shared activity | Tiến bộ, Giao bài |
| Offline learning | Downloads, Install app | Bài đã tải, Cài ứng dụng |

The [W3C tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) describes the keyboard controls. Tab enters at the selected section. Left and Right switch sections, Home and End jump to the first and last, and Tab moves into the panel. On narrow phones, exam tabs wrap onto two rows. Switching tabs keeps unsaved fields in the page. Browser Back returns to the tab you left. A tour opens the panel it needs, then restores the original tab on dismissal.

**Browser observations.** At 320 px, the TOEFL tabs occupied two rows. After scrolling down Checkpoints, selecting Practice brought the first suggestion back into view. The search text and the unsaved exam goal survived a switch. In the learner picker, the 40-character display name wrapped within its row. The header abbreviated it. Progress showed all seven dates on one line. At 125% text the IELTS introduction lit the three choices with Skip and Next still visible. In the gap exercise, the coach had covered Show an answer. At 360 px it now sat below both actions and at 1440 px it sat beside the input. These checks used simulated viewports. They do not establish how a physical phone keyboard or a first-time learner will respond.

In the [360 × 640 publication check](https://github.com/phifin/fly-english-playground/actions/runs/50611682137), wider Vietnamese lettering pushed **Ôn câu sai** below **Luyện nhanh 5 câu**. The bottom of **Luyện thi** fell outside the viewport. The two actions now share a row. A personalized recommendation gets a row of its own. With wider lettering in Chrome the Vietnamese exam row ended at 625 px. WebKit also showed all three categories. At 320 px with 125% text, labels wrapped inside the buttons and the page scrolled vertically. The mobile test repeats the check with wider action labels.

### Creating a learner

Enter a nickname or leave the field blank for **Explorer**. Select a whole row to choose a learning style. **Learn & play** is selected initially. Choose **Continue** to pick a starting level. The compass replays both steps without clearing your choices.

Nhập biệt danh hoặc để trống để dùng tên **Nhà khám phá**. Bấm vào một trong ba hàng để chọn cách học. Atlas chọn sẵn **Học và chơi**. Bấm **Tiếp tục** để chọn mức học. Bấm biểu tượng la bàn để xem lại hướng dẫn mà vẫn giữ tên và cách học đã chọn.

### First visits to a section

Nim highlights the first action as soon as a new screen is ready. Select it directly or use **Next / Tiếp** to see more. **Skip / Bỏ qua**, × and Escape close the explanation. The compass beside the heading replays it. In **Settings → Learning preferences** (**Cài đặt → Cách học**) clear the first-visit option to stop automatic page tours for this profile on this device.

For a tour with three or more steps, open **Jump to** beside Nim to choose a step by name. On a page with tabs, you can preview other sections before leaving the one you are in. Finish or dismiss the tour to return to the original tab. Select a tab yourself and use its compass for more detail. Previewing a tab does not start a paper, submit an answer or save a plan.

Với hướng dẫn từ ba bước trở lên, bấm **Chọn bước** cạnh Nim để đến thẳng phần bạn quan tâm. Bạn có thể xem trước các mục khác trên cùng trang. Khi kết thúc hoặc đóng hướng dẫn, bạn sẽ trở về mục ban đầu. Muốn tìm hiểu kỹ một mục, hãy mở mục đó rồi bấm **la bàn** cạnh tiêu đề.

**Browser observations, 2026-12-29.** We visited 61 page and tab states across Vietnamese mobile and English desktop layouts, including all five sections for each exam, the lesson finder, dictation, games, family learning and Help. On the TOEFL page the down arrow in the step picker moved to the example. Jumping to another section and pressing Escape restored the unsaved exam goal. Skipping a tour preserved the practice search. After resuming and submitting an IELTS set, History guided the learner to the saved answers instead of the empty state. At 360 × 740 with 125% text, the opening Study hint sat below both tabs and we could tap **By level** without dismissing it. At 320 × 568 with 125% text, the learner picker left both account tabs tappable in Chrome. In WebKit the close hint cleared the highlighted History tab and its explanation. These were simulated screens.

On pages with a **?** beside the heading, select it or use Tab to focus it for a brief explanation. This closes the automatic tour. Press Escape to dismiss the explanation. Use the compass to replay the steps. In **Mistakes / Sổ câu sai**, Nim points to **To revisit / Cần ôn** when entries exist and explains where corrections will appear when the notebook is empty.

When the next control is outside the visible area, **Next** points up or down. Select it to follow the step. Moving the pointer never advances the explanation. Scrolling by hand interrupts the movement. **Return to step** brings the same target back into view.

Nếu bước sau nằm ngoài màn hình, mũi tên cạnh **Tiếp** cho biết trang sẽ cuộn lên hay xuống. Bấm **Tiếp** khi bạn đã đọc xong. Bạn có thể tự cuộn để dừng lại. Nếu đã cuộn qua vùng sáng, bấm **Về bước đang xem** để tìm lại đúng chỗ.

From **Everyday English / Tiếng Anh hằng ngày**, select the suggested lesson to start. To choose another, search for `chào tạm biệt` and open **Gặp gỡ và chào tạm biệt**. Nim points to the example sentences, a word card with audio and save controls, then **Làm bài luyện tập**. Starting practice introduces answering, finding blanks and checking. Returning to a saved lesson highlights **Tiếp tục bài đang làm**. Advancing the explanation alone never starts an attempt or reveals a solution.

- `src/page-guide.js` maps the current screen, selected tab and exercise phase to a tour. A direct search result gets the same introduction as a lesson reached through its collection. Entry, lesson, response, result, review and independent tools can each have a different first step. Use `src/task-tours.js` and `src/screen-tour.js` for bilingual copy anchored to real controls.
- A visible introduction or manual replay counts once per browser profile and type of task. A different page of results, lesson of the same kind or level filter does not repeat it. A new exam track gets its own introduction. The preference excludes answers, lesson IDs and search terms. Before profile creation it belongs to the browser. Blocked storage falls back to the current tab.
- Background renders cannot postpone the offer indefinitely. A hidden tab or pending foreground operation waits until ready. Typing, scrolling, playing media and using a control take priority. Browser history, an open dialog and Explore Atlas stay undisturbed. Timed papers show a short reminder beside their clock and offer the compass on request. Placement and checkpoints explain controls only. Home and interactive game prompts retain their own completion rules.
- When adding a destination, update the router and run `node --test tests/page-introductions.test.mjs`. Exercise the actual targets using `scripts/browser-introductions.mjs`, `scripts/browser-lesson-search.mjs` and `scripts/browser-context.mjs` through the release browser suite. Check a direct link, saved answers, a panel that updates in place, Back, Escape and replay with automatic tours disabled.

The standalone `observatory.html` puzzle has a separate entry point. Its **How to play / Cách chơi** button replays the note, destination, tools, ordering and run steps without moving a piece or starting an attempt. The 404 page keeps a single bilingual return link.

**Browser observations.** At 320 px with 125% text and at 1542 px, the examples, first word card and practice button in the greeting lesson remained clear of the coach. We entered an answer, left the exercise and found it again using an unaccented global search. The highlighted resume button restored the answer. At 320 px the seven-day strip showed all seven days. A 40-character name wrapped within its learner button. An offline audio lesson exposed a case where the coach could cover the first answer. The position calculation now reserves that space. The standalone puzzle kept the controls usable at 320 px with enlarged type in both WebKit and Chromium. Device keyboards and real learner comprehension still need observation on physical devices.

The short Home tour highlights the actual subject and game buttons. On a short screen it can point to the example in the instruction, such as Exam preparation or Picture games. The compass restarts the tour. A question mark beside a single control explains that control. Escape or × closes the tour. Following the highlighted destination is optional. Next moves through the explanation without starting work.

Study offers short lessons at the learner’s level, a direct Lesson finder link and longer Study paths. Within a path, filter by core skills, topic or exam lessons, or unfinished work. The meter counts completed lessons across the whole path. The filtered count shows how many entries are visible. Choosing a filter leaves the saved study plan and evidence alone.

### A first exam lesson

From **Study → Exam preparation** (**Học → Luyện thi**), choose IELTS, TOEIC, TOEFL or school English. **Lessons / Bài học** comes first even with an unfinished paper. Read the quick example, reveal its explanation or choose **Start from the basics / Học từ đầu**. New English learners can open the introductory English path. A returning learner can resume an open question, continue a method or review the introduction. An unfinished paper has a separate resume link.

From **Lessons**, use **Jump to** to preview **Practice**, **Checkpoints**, **History** or **Study plan**. The checkpoint tour explains untimed checks, elapsed time and the countdown where available. Before the first submission, History explains where scores will appear. Afterwards it points out the review button and, when present, the skill summary and earlier attempts.

On the first two tour steps, Nim highlights the lesson and then the whole example, including its question and **Show explanation / Xem lời giải**. The guide sits alongside the highlighted area on wide screens and above or below it on phones. When large text leaves too little room, the highlight narrows to the action. Tap the highlighted **Show explanation** or focus it and press Enter to close the tour and read the answer, including during replay.

1. **Overview / Làm quen** explains the task and shows an example. The questions about the exam are optional.
2. **Method / Cách làm** opens a worked example for one question type. The first question offers a clue. Read the explanation after answering, retry a mistake or continue independently.
3. **Practice / Tự luyện** lists matching sets. Selecting a set starts or resumes a paper. Opening the guide, reading examples and filtering sets leave the exam clock and exam history untouched.

Choose a method under **Learn by question type / Học theo dạng câu hỏi** or follow the link to the full study path. **Practice / Luyện tập** offers paper search and a suggestion. Search results and links from lessons can open this tab directly. Use **How to answer / Xem cách làm** for a matching method. Returning from a lesson restores the original tab, applied search, filters and page.

**Browser observations.** In Vietnamese at 1280 × 600 in Chrome, the IELTS example and its prompt shared a vertical centre, 15 CSS pixels apart. At a simulated 320 × 568 with 125% text, the prompt sat above the full example. Pressing Enter on **Xem lời giải** during replay dismissed the guide and opened the explanation without recording an attempt.

In Vietnamese at 1440 × 900 in Chrome and 360 × 640 in WebKit, the highlights left their controls clear. After typing an IELTS answer and re-entering from Study, **Học từ đầu** appeared above a separate resume link. Opening the beginner path and using Back, Forward and Back preserved the typed answer. Resuming a guided question and choosing a wrong answer opened correction feedback. At 320 px with 125% text, the English tabs fit in two rows. These checks used browser viewports and local profiles. They did not cover a physical phone or cross-device sync.

Each study path introduces itself once per learner on this browser when automatic tours are on. Visiting TOEIC or the exam library first still leaves the IELTS path introduction available. **Path guide** / **Xem hướng dẫn** beside **All paths** / **Mọi lộ trình** replays it. New learners see the starting option. A saved plan points to **Change** / **Đổi**. The tour covers the suggested lesson, extra practice, progress, filters, search, and other study tools. It shows exam links only where available. Navigating the tour leaves the plan, searches, attempts and tests untouched.

In the local release preview, opening all 16 paths in one Vietnamese profile brought up the appropriate guide for each. The five exam paths included a paper link. The other eleven omitted it. At 320 × 568 with text at 125%, the saved-plan highlight stayed clear of the controls, including after moving to the paper link. In independent mode the spotlight followed that link into Suggested next. These checks used simulated phone viewports.

Open **Học → Lộ trình học → Luyện thi → IELTS Academic**. In the first lesson, compare “on weekdays” with “every day”. The text gives no weekend hours. Atlas explains why the correct conclusion for this example is *Not Given*. The English audio control uses the device voice to read the same two sentences shown on screen. The format summary folds away. Learners can start at a chosen question. A path answer opens feedback immediately, including the answer given, a correction when needed and the reason. Try again creates a new turn and preserves the original. Learners can reopen the example or proceed to the next question.

In five-question practice, read the source, edit the response and select Check. The task heading and markers identify the current question. On a wide screen the source stays beside the response. Daily English counts nonblank answers in the current form. The jump button focuses the first unanswered item or the final check button, without submitting. The count says nothing about correctness. Practice library, books, English in Context and focused practice share the comparison of answers and retain their own explanations and evidence.

## Playing together

From **Trang chủ → Chơi cùng Nim → Chơi với tranh**, choose a topic. **Đếm cùng Nim** pairs one to three pictures with dot patterns, numerals and spoken number words. In **Tranh nào biến mất?**, look at three pictures together, hide one and choose it from the tray. Peek again restores the preview. Play is untimed, mistakes allow another try and the visual actions work without a voice. Use Change game to switch. A saved round remembers the hidden picture. These activities record play only. Search Help for `tranh nao bien mat`, open Picture games and use browser Back to return to the article.

In **Xây cùng Nim**, listen to the request or read it. The guide lights the entire tray first. Pick a toy, then a + in the scene. Selecting the same toy again cancels a pending selection. Move a misplaced toy by selecting it and choosing another destination. The request stays in the guide while the scene is dimmed. Read the count of correct placements, then use Next request after success. Free creation remains available separately.

## Find a lesson and keep your place

### Suggestions as you type

A learner who remembers an exercise but has forgotten where to find it can use **Find lessons / Tìm bài học** in the header. On small screens, tap the magnifying glass. Ctrl + K and ⌘ + K also open the search dialog. Try `ielts ghep tieu de`, `TOEIC part5` or `ke chuyen cuoi tuan`. A question type filters the practice shelf. A paper title shows the selected set and its start button. Opening the search or previewing a set leaves the attempt count unchanged.

To stay in one collection, type in the search field beside its filters. The same matching code runs in exam practice, Everyday English, listening lessons, reading, grammar, conversations, dictation, study paths, Lesson finder, Practice library, Focused practice and English in context. Selecting a level or progress filter restricts the eligible titles. The ranking uses lesson metadata only. The existing dictionary, Help articles and private notebooks keep their own search scopes. The header search stays out of placement, personal checks and open exam papers.

The [WAI combobox guidance](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) and [modal dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) informed focus and keyboard behaviour. Suggestions leave the caret in the input. Use the arrows to select a row, Enter to accept it, or Escape to dismiss it. Ordinary shelf forms still submit the typed query on Enter until a row is selected. Global search and the recording picker highlight the first match. Vietnamese composition finishes before lookup. Tap **Ẩn gợi ý** to see the controls below the local field.

### Publishing and verification

`scripts/search-catalogue.mjs` reads the public catalogues and active publication at build time. A new title in an existing collection enters the next build automatically. Held editions, retired practice sets, reserved checkpoints, answer keys and drafts stay outside the search data. A new collection format needs a metadata adapter and an opening route. Six content-addressed files keep unrelated additions out of the exam download. The source preview generates the same data on demand. Restart the preview after changing content.

Each collection loads on first use. Opening global search warms all six. A [Web Worker](https://web.dev/articles/off-main-thread) builds a sorted vocabulary and inverted lists once per collection. Each word prefix narrows the candidate set. The UI shows at most seven matches and ignores stale responses. Static requests carry no search text. Previously cached data can work offline. An uncached collection needs a connection, and an unavailable collection is identified by a partial-results notice.

Run `npm run build` then `node scripts/measure-search.mjs` for a local baseline. On 22 December 2026, the catalogue contained 20,042 searchable entries including groups and question types. The six files measured 453,698 bytes combined with gzip, including 48,588 bytes for exams. A Node 24 run over 600 queries took 5.34 ms at the 95th percentile after indexing. On local Chrome 158 the first global result appeared in 215 ms. The next 30 input-to-result updates took 77 ms at the 95th percentile, including a 65 ms typing delay. Server latency, browser caching and device speed affect these numbers.

The release browser check covers search by Vietnamese prefixes, switching to the correct exam type, selecting a title without starting a paper and touch selection at 320 px with 125% text. Manual checks also covered WebKit, returning to an open Help article, keyboard dismissal, offline reload, a failed exam catalogue request with subsequent recovery and a browser without Worker support. A 40-character account name now uses the avatar at the narrowest width. The first design stacked the search icon above the input. Keeping the icon beside the text preserved space for the first suggestion.

### Saving a lesson

Open **Study → Study paths → Lesson finder** or **Học → Lộ trình → Tìm bài học**. Search Help for “find and save” or “tìm và lưu”. Choose Foundations, Lessons, Listening, Language in use or Exam papers. Open **More filters** (**Bộ lọc**) to select a skill, study path or level. On collections with progress, choose **In progress** (**Đang học**) and search to resume saved work. For excerpts, progress refers to practice rounds within a topic. Open a title to see its worked example. A learner who already knows the idea can skip the prerequisite. A guided attempt or transcript request is recorded as support. Look under Progress for distinct completed lessons and rounds, and under the original category for resumable work and corrections. Exam timing, support restrictions and review stay in the exam room.

On a lesson introduction, choose **Keep offline** or **Giữ ngoại tuyến** and wait for confirmation before disconnecting. Removing pins affects shared public downloads on the device. Profile answers are stored separately. The [content guide](content-engine.md) covers limits and recovery.

## Finding a starting point

The [current curriculum report](quality.md) covers the later expansion. From Study paths or Practice library, open **Focused practice**. Pick a skill, find a situation, then select one of the levels under its title. Each level shows how many rounds are available. Open the suggested ten-question round or choose a round number. Return to the same learner to continue an unfinished answer. Feedback shows the source, the evidence and a reason. **Show** lets the learner check the wording or read the transcript when device speech is unavailable. These rounds are supported practice. A path or Skill lab may suggest a relevant filter. The learner can change it or return to the original lesson. Download the separate collection in Account for offline access. Speech still depends on an installed voice.

For the new edition see the [study paths report](education-release.md). Study offers a bilingual entrance to Study paths, Skill lab and Practice library. A learner can also start at My study plan, open a skill from an exam correction, or follow a suggestion on Home. The first choice on a path controls the suggestion. It leaves every step open. The skill map connects evidence to foundations, further examples and other uses of the skill. Shared play keeps its shorter, adult-assisted route.

Help includes a searchable article for the lesson finder. Search for `ban do ky nang` or `timed`, open a destination and return with browser Back. The Study paths tour explains the live controls. The training workspace distinguishes untimed support, reserved checks and partial rehearsals. Selecting text offers a highlight only where the current format permits it. Press Alt+H with an active selection when the control is visible. On a practice paper, open a highlight with Enter to edit or remove it. A saved note belongs to the learner’s record. Keep personal information out of notes.

The first decision is how to start. Nim explains why the choice matters. Compare my options walks through four real choices. A learner can start with familiar words, take an untimed reading check, pick a description of what they can do or join an adult for picture play without a reading level. They can leave the walkthrough and choose freely. The compass beside supported headings starts a tour of that screen. The question mark explains one control. A tutorial inside an activity can react to actions without requiring a correct answer.

Explore Atlas on Home, Account and Help has 20 stops for readers and 10 for shared play. It identifies a destination **before** moving there. Choose the highlighted navigation control, open a subject or use Next. The title opens a list of stops. Back revisits a stop, × or Escape saves the current one for this learner, and Finish or Skip clears it and returns to the origin. It does not open an exam paper or submit an answer. The shorter route skips independent reading. Play previews include Nim, picture matching, pairs, harbor construction and following written clues. The spotlight measures the whole game preview and its explanation. It reserves room for the coach on one side and tracks scrolling and resizing.

Help / Hướng dẫn is the fourth navigation item, with a public link before profile creation. Search in either language, omit Vietnamese accents if useful or choose one of eight topics. The guide shows up to seven articles per results page. It covers setup, study, references, activity mechanics, the four exam tracks, corrections, goals, reminders, games, family access, synchronization, offline use and recovery. Examples and links open on request. Available actions depend on whether a learner is present and ready to read. A backup search followed by a Settings walkthrough and browser Back returns to the expanded article.

### Opening the first guide and moving between steps

- The release builder walks the static imports of the entry module for [module preloads](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/modulepreload). It preloads the three required data files as fetch requests. Lesson bundles, recordings and search packs stay on demand. The local profile read can run alongside the data requests.
- Each first visit has one cancellable frame request. Input wins, including selecting text to highlight a passage. An unfinished operation defers the offer until its controls are ready. The guide does not compete with a completion dialog or the clock in a timed paper.
- When a learner changes steps, keep the current scroll position if the target and its explanation fit. Otherwise move to the nearest fitting position. Keep the explanation still while the page moves. The highlight follows the real control. The [W3C guidance on interaction-triggered motion](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) informs the immediate placement used with reduced motion. Eco and reduced data use the same behavior.
- At 320 × 568 in Chrome and WebKit, the Help tour reached the question, its destination and the paging controls. Scrolling away from the final step and tapping the return button brought back that same step. The motion check samples intermediate positions and interrupts a return with a wheel event. The family and offline checks exercise the assignment button and the next illustrated page while a guide is open.

**Cold visits measured on 26 December 2026.** Run `node scripts/measure-first-visit.mjs` with `ATLAS_BASELINE_URL`, `ATLAS_URL` and `ATLAS_PLAYWRIGHT_MODULE` set to the previous preview, the new preview and the Playwright module. Each preview used five fresh Chrome contexts at 390 × 844, alternating order, with service workers blocked, 75 ms simulated latency and a download limit of 1.5 MB/s.

| Median time | Release `71cd4afa3c0722a30c3d` | Release `8141b7c96ce38302c432` |
| --- | ---: | ---: |
| Navigation to first library request | 542 ms | 95 ms |
| Navigation to app ready | 1,891 ms | 1,734 ms |
| App ready to positioned guide | 189 ms | 13 ms |
| Navigation to positioned guide | 2,081 ms | 1,747 ms |

Each row is a separate median. Every visit requested the three startup data files once. The release copies went from 483,802 to 365,473 bytes before transport compression, with identical parsed data. The timing probe records the first nonempty spotlight rectangle alongside a visible guide in the DOM. A lab run cannot predict network timing on Pages, physical phone performance or how quickly a learner understands the next step.

### How to use Help · Cách dùng trang này

On your first visit to **Help**, Nim highlights the search field. Choose **How to use Help** beside the title to repeat the walkthrough. Use **Next** to see the topic picker and a question. The tour previews the answer so you can see which button goes to the destination and which shows another walkthrough. Select a highlighted control to use it immediately. **Back**, **Skip**, **Finish** and Escape leave your previous search, page and open question intact. The tour also points out the page arrows, **Show all** and **Explore Atlas** when available. Visitors without a learner profile see only the actions they can use.

Lần đầu bạn mở **Hướng dẫn**, Nim sẽ làm sáng ô tìm kiếm. Muốn xem lại, bấm **Cách dùng trang này** cạnh tiêu đề. Chọn **Luyện thi**, gõ “IELTS” rồi mở câu hỏi **Bắt đầu luyện đọc IELTS**. Bấm **Mở IELTS** để đến phần luyện thi. Dùng nút Quay lại của trình duyệt để đọc tiếp câu trả lời. Với những mục có nút **Giới thiệu mục này**, chọn nút đó để Nim chỉ từng bước ngay tại nơi bạn học. **Khám phá Atlas** dẫn bạn đi tham quan toàn bộ ứng dụng.

The earlier desktop tour stopped after search because its only other target was a hidden mobile select. In a 1463 × 927 browser window the second step now highlights **Luyện thi**. Resizing to 360 × 640 moves the highlight to the topic selector. In Chrome and WebKit, opening IELTS from the preview and going back restored the expanded answer and filter. At 320 px with 125% text, the highlighted backup link stayed clear of the coach. These observations used simulated viewports.

## Choosing and reviewing work

In the Skill lab lesson **Catch the words between beats**, the voice button plays a different message for each question. Reveal the transcript when needed. A transcript opened before answering marks that turn as supported, including on return. After an answer the full message is available for comparison.

A single visible question-type menu replaces the desktop wall of exam buttons. Search and progress sit alongside it. Try `ghep tieu de` in IELTS or `bien doi tu loai` in school English. Both search the published practice index. A separate checkpoint stays outside ordinary results. English prompts, mark schemes and assistance restrictions are unchanged. The existing context catalogue still uses a separate compact index and loads a lesson when selected. The course, reading shelf, listening lessons, grammar notes, saved words and mistake notebook accept multiple words in any order. Saved-word search filters the display. Due recall uses the learner’s full schedule.

The desktop reading workspace has separate keyboard-focusable scrolling columns at 741 px and wider when height permits. Phones retain the question link and temporary reading sheet. Selecting a supported word offers optional help in practice. The answered count is completion feedback only. Review keeps the short evidence, then opens the full paper or book in a single dialog with the relevant blocks highlighted. For absent facts the highlighted material provides context only. Closing returns focus to the same correction with filters, explanation and answers intact. Linked TOEIC evidence can highlight several documents. Readers retain illustrated page audio. Everyday short situations already include their full prompt or situation inline. English in Context keeps its existing return from the original source.

## Opening a lesson after an interruption

The offline worker keeps matching copies of the app modules for Home, study sections, exams and games before activating a release. The page still imports individual sections on demand. Large collections and audio keep their separate downloads. An active lesson can continue on its original release while the next one waits.

Atlas retries a failed section download once. Choose **Try again** to reopen the same entry. If the browser retains a failed download, **Reload and retry** reopens the selected study section for the same learner. The temporary destination expires after two minutes and is consumed on reload. No paper is started or submitted.

### When Atlas has an update

Choose **Update and reload** to continue. Finish an open task or save a form first. The prompt appears at a safe point and blocks new actions. If a second tab is busy, finish there and choose **Try again** in the first tab. Close any unused Atlas tabs, including ones still running a version without this prompt. A timed paper keeps its original start time.

Khi thấy thông báo **Atlas đã có bản mới**, chọn **Cập nhật và tải lại** để học tiếp. Nếu bạn đang làm bài hoặc nhập thông tin, Atlas sẽ chờ bạn hoàn tất hoặc rời bài. Nếu có nhiều thẻ Atlas, hãy làm xong bài ở các thẻ khác hoặc đóng những thẻ không còn dùng rồi chọn **Thử lại**. Đồng hồ của bài thi tính giờ vẫn chạy khi bạn rời bài.

The [update check](../scripts/browser-update.mjs) switches between two local releases. It checks a form in another tab, keyboard and touch dismissal attempts, a timed paper, a restored answer, the session ID and the number of reloads. See [performance and update checks](performance.md).

## Daily study history

Home shows **Today** above Study and Games for the active learner. Choose **History** (Xem lịch) or **Progress → Overview** (Tiến bộ → Tổng quan). A check marks a day with recorded learning. Consecutive study days ending today appear on Home from the second day. Pick a date to see activities, responses, time and subjects. The arrows move seven days at a time. **Today** returns to the latest date. Back and Forward restore the selected date within the same learner's visit.

**Track time** (Bật tính giờ) opts this learner in directly. **Stop tracking** (Tắt tính giờ) in Progress keeps earlier totals. The same preference is available in My study plan. The day rolls over at local midnight, including after the tab has been asleep. Search Help for “điểm danh” or “study time” to open the relevant guide.

**Browser observations, 2026-12-29.** At 1428 px the returning learner saw Nim and the paused tour beside the daily totals. At 320 px with a long Vietnamese name and 125% text, time tracking moved below the totals. The name wrapped and both controls remained readable. In a saved profile the seven dates fit on one row and the check left the date legible. In English and Vietnamese, Enter opened History, switching days preserved the learner, and the Help search opened Progress with a working route back to the article. Phone checks used simulated Chrome and WebKit viewports.

## Personal choices and reminders

Previously, goals influenced Home, the progress strip and some choices, including short dictation versus stories. Exam plans already used attempts, time and the exam date. The new views connect a saved focus to both daily suggestions and Study while retaining quick practice and all subjects. An unfinished reading no longer overrides a listening or conversation goal. A saved exam plan can lead straight to its track with the upcoming date. Participation in the last seven days appears beside the goal, with recognition on reaching it. It uses existing activity evidence. Independent accuracy, help and recall on different days remain separate. Minutes describe the learner’s intended session, not a guaranteed duration.

Home reminders are off initially. Choose weekdays and local time in My study plan. A due reminder appears on Home in this browser after the chosen time. It rechecks the clock while visible, when returning and when another tab updates the schedule. It stays quiet after participation today, after reaching the rolling weekly goal and after dismissal for the day. A local schedule is keyed to one learner and contains just time, days and optional dismissal date. It is outside progress backups and sync. Shared browser storage is accessible to other users of the same browser. Turning it off removes the schedule. Clearing site data removes it too.

The existing calendar file is a separate option for a calendar app to alert while Atlas is closed. Alerts and duplicate imports depend on that app. Edit or remove the event there. There is no email or background push service and no change to billing. Firebase documents the [SMTP connection required to send email](https://firebase.google.com/docs/extensions/official/firestore-send-email), [billing for scheduled functions](https://firebase.google.com/docs/functions/schedule-functions) and [trusted sender for cloud messaging](https://firebase.google.com/docs/cloud-messaging/server-environment). No sender credentials belong in a public site.

## Interface review on 19 December 2026

Two partial Vietnamese Home screenshots showed a gap between Nim and the game heading and a spotlight across the subject heading that cut into the images. The original viewport, capture date and deployed revision were unknown. No raw screenshot is stored here. Both layouts reproduced locally on `main` at `22d459b`. The last recorded public probe was `732bad841eb278220159`. The local review used guest profiles and the project URL prefix. It did not change the public site.

- At 1353 × 760, check the spacing of Nim against the heading in `assets/guidance.css` and the target of Home steps 2 and 3 in `src/screen-tour.js`. The cards now sit inside the light area. Enlarging text after rotating to 740 × 360 originally pushed the highlighted card off-screen. With the updated `src/spotlight.js`, the card and coach were visible side by side at 125%. At 320 × 568 with enlarged text, the exam card and first game each had room for the guide above them.
- In the harbor, the first request used to highlight a lantern while asking for a boat. The tray now lets the player choose. At 360 px, moving the boat from sand to water updated the request count and exposed Next request. On the small-screen review the placement badge originally overlapped the toy label. Moving the badge to the picture side kept the label readable.
- In the IELTS introduction, a wrong first choice followed by a successful retry left two distinct turns. The format and teaching text live in `src/lesson-coaching.js`. The original course IDs, keys and test clocks are unchanged. In English in Context, a wrong reply now has two explicit labels above the source lines. At 320 px they stacked without cutting off the English text.
- At 320 px and 390 px, full-page screenshots taken after scrolling showed the unfocused skip link over the audio player. Clipping it until focus removed that obstruction in Chrome and WebKit. At 200% text, the focused link remained visible and hit-testable. In a matching exercise, a reconnect notice could obscure part of the next selector. The notice now follows the draft status in the response column.

The local browser release check runs motion and layout checks even without a deployment ID. The mobile check follows six journeys in Chrome and WebKit, including a counting retry, revealing and hiding a picture again, and moving the boat by touch. The book check covers 320 px offline and 1250 px online in Chrome, with an additional 390 px WebKit run when `ATLAS_BOOK_WEBKIT=1`. These checks use emulated viewports. Real-device keyboards, device speech quality and how children understand the games still require observation.

For a rollback, revert this interface change and rebuild the previous application without deleting learner data. Older clients cannot resume the two new picture modes. Recheck an unfinished round after restoring the current client.

## Finding lessons in growing collections · 20 December 2026

The last public revision before this review was `22d459b`. The local comparison for the catalogue starts at `89f1b5c`, which already includes the changes to the Home tour, activities and practice feedback described above. One additional Vietnamese screenshot showed the A2 lesson **Kể chuyện cuối tuần** with `come` separated from `→ came`. Its viewport and deployed revision were unknown. The original image is not stored in the repository.

Icon buttons use their accessible names for short hints. Use a mouse or the Tab key to read a hint, and Escape to dismiss it. The question mark also opens a longer explanation on tap. Touching an action button still activates it directly. When a label needs more context, supply a bilingual `data-tip` with the action’s effect. Picture choices and hidden cards must never disclose the answer.

A learner returning to a large collection can narrow the results before paging. The [GOV.UK pagination guidance](https://design-system.service.gov.uk/components/pagination/) informed the decision to keep the search and filters across page changes. Enter a page number and select **Go to page** (**Đến trang**) or press Enter. The jump button is enabled only for a different, valid page. The arrows move a single page. The results receive focus after the jump. On study paths and the skill map, search titles and learning goals in English or Vietnamese, including Vietnamese without tone marks. A correction linking to a later skill opens its group directly.

- The 25 IELTS lessons remain in sequence, five per page. The first suggestion and direct access to papers stay available. The exercise verifies that every original lesson appears exactly once and returning from a later lesson retains its group.
- The 139 focused practice tracks share 42 skill and situation headings. The level buttons retain the track keys, round counts and saved answers. The Practice library has 15,392 visible sets. Jumping to page 2,566 at 320 px showed the last two sets. The last of 187 English in Context pages held the final one of 1,117 lessons.
- The distinction between a blocking wait and local progress follows [Carbon’s loading guidance](https://www.carbondesignsystem.com/building-blocks/core/patterns/loading). The centered message appears after 450 ms of a foreground wait. It offers reopening after another 12 seconds. Offline downloads keep their own progress. In Chrome and WebKit we delayed the practice library index, a text, the context index and a context lesson. A simulated HTTP 503 removed the waiting surface. Retry fetched the requested title. A separate Chrome check delayed the lesson directory and the selected lesson volume.
- We checked the [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) against narrow layouts. In the A2 lesson, the example stayed on one line at 1,320 and 360 CSS px and at 320 px with 125% root text. The question count wraps as a unit. The mobile progress filter also revealed a repeated suggestion when the first result was already the learner’s unfinished lesson. The compact view now shows that lesson once in the results.

The regression cases live in `tests/lesson-shelf.test.mjs` and the mobile, book, path and drill browser journeys. The browser checks use disposable local profiles. Network delays and failures are controlled simulations. Reading comfort, child engagement and physical keyboard behavior still require observation on real devices.

## Picture-game help on narrow screens

In [the first publication check](https://github.com/phifin/fly-english-playground/actions/runs/50536047256), a floating Vietnamese note for grown-ups intercepted the tap on the three-dot card at 320 px and 125% text. The picture games now place **For grown-ups** (**Dành cho người lớn**) in a disclosure below the play controls. Count and missing-picture rounds have separate suggestions. The mobile check opens the note, checks its position below the choices, tries both incorrect cards, then chooses the correct one. This exercises all three positions regardless of the random count.

## Vietnamese guidance · 21 December 2026

Compared with the [previous public version](https://github.com/phifin/fly-english-playground/tree/3ae6a61588fb1b74f06861a75c39f6e47b9638ea), all 58 Vietnamese Help answers changed. The review also covered the page tours, Explore Atlas, activity hints, the 48 everyday course introductions, the grammar handbook, shared play, storage and account recovery. Of 133 path lessons, 118 have a revised method and 127 a revised first-question hint. Some existing IELTS explanations already fit the question. The reviewed lesson editions, English prompts, scoring keys and recorded attempts are unchanged.

### Writing the next instruction

- Start with the decision the reader faces. In the TOEIC introduction, someone who has trouble filling a single blank in a sentence now knows to start with Phần 5. A hint in the phrasal verbs lesson asks where to put “them” after replacing “the keys”. Keep that hint on the guided question only.
- Quote a button's visible Vietnamese label when explaining a sequence. For example, “Muốn đổi sau này, vào ‘Học’ và chọn ‘Đổi trình độ’.” Use “bạn” for the learner, speak directly to a child during play, and say “bé” when guiding an adult. Refer to the learner record as “hồ sơ”, the signed-in identity as “tài khoản” and saved learning as “tiến độ”. Explain what is saved and how to recover if something fails.
- Read each instruction aloud in Vietnamese. Check the surrounding example, the actual controls and the state after the learner acts. The [Vietnamese localization guide](https://download.microsoft.com/download/b/f/e/bfecb1b4-21ab-48fd-a48c-c2471b026f8f/vie-vnm-StyleGuide.pdf#page=43) informed terminology and natural phrasing. [W3C writing guidance](https://www.w3.org/WAI/tips/writing/) and [Vietnamese Classroom help](https://support.google.com/edu/classroom/answer/6020284?co=GENIE.Platform%3DAndroid&hl=vi) informed the short steps and control labels.

### Repeating the checks

Run `node --test tests/vietnamese-guidance.test.mjs tests/guided-learning.test.mjs tests/paths.test.mjs`. In Help, try “doi trinh do”, “dong bo”, “nghe viet”, “hoc ngoai tuyen” and “xem lai cau sai”. Each task appeared first in Chromium and WebKit. Restrict the search to Luyện thi, type TOEIC, and follow Nim to the highlighted Mở TOEIC button. Browser Back restored the open article and its search.

In the TOEIC, TOEFL and specialist English introductions, we tried a wrong first choice, read the comparison and tried again successfully. At 320 px with 125% text, the short step counter fit on one line and the Help bubble cleared both the topic selector and the destination button. At 1463 px, the English example had originally split “Part 7” between lines. The revised English and Vietnamese section numbers and score ranges each occupied one line at both sizes. These observations come from browser profiles with touch emulation. Readability for children and first-time learners still needs observation with people on their own devices.

## Scanning instructions and moving between pages · 22 December 2026

When choosing a test, a learner needs to know which timer submits the paper. Help now contrasts **Bấm giờ** with **Thi thử tính giờ** and explains the consequence in a separate paragraph. The first tracks elapsed time. Only the countdown submits the attempt at expiry. In the IELTS introduction the cue is **Dạng đề và cách làm**, the control that opens the examples. The words True, False and Not Given keep their original weight.

Use short, descriptive headings as recommended in [W3C writing guidance](https://www.w3.org/WAI/tips/writing/). Following [Microsoft’s guidance on formatting instructions](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/formatting-text-in-instructions), use the control’s visible label. Mark a key action with paired double asterisks in authored guidance only. Leave a simple sentence plain. When comparing two choices, mark the two names. Use a newline between tasks. Search reads the plain wording. Route lesson text, examples, questions, typed responses and requests through their existing renderers.

In the [previous build](https://github.com/phifin/fly-english-playground/tree/38e14d1041ec94394d1c073eb01972907dbf6e45), the page field on IELTS page 2 sat 13 CSS pixels below the arrows in a 390 px WebKit viewport. The visible label inherited a column layout. The shared pager now measures the space between its arrows, keeps the field on the same line and retains its accessible name “Số trang” when the visible label disappears. The question count and duration start together below each practice description. Help and guided lessons use a shorter row with a centered page count.

Repeat the page 2 check with Enter, both arrows and the last page. On WebKit in Vietnamese and Chromium in English the controls shared a center line at 320 px with 125% text and at 375, 390, 768 and 1366 px. Opening IELTS from Help and using Back restored the article and query. A separate check found the two Vietnamese Help buttons stacking at 320 px. Check both on page 2 with large text. These are browser simulations. A physical iPhone and comprehension by new learners still need human testing.

## Design and release checks

The separation of a short optional introduction, task instruction and searchable reference follows the use of contextual tips in [Apple’s onboarding guidance](https://developer.apple.com/design/human-interface-guidelines/onboarding) and [TipKit](https://developer.apple.com/documentation/tipkit/). [Libby’s reader controls](https://help.libbyapp.com/en-us/6063.htm) informed the decision to keep a place while inspecting material. The coach moves subtly while the spotlight stays attached to the real target. Motion is interruptible, following [WCAG guidance for interaction animation](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

Rendered review caught the new sign-in section pushing the returning learner below the first phone viewport. Grouping the sign-in action with account status kept the learner picker visible. At enlarged Vietnamese text size a fourth navigation tab had wrapped by itself. The four tabs now share a row with wrapping inside each label. The reminder’s last day was stranded on its own line. Smaller views now use two balanced rows. A saved exam plan also exposed a navigation ambiguity. Its shortcut names the exam and leaves the general exam overview available.

The guide is a lazy-loaded bilingual module. Its coverage test compares the actual Study links with the article destinations. The release browser journeys exercise the level choices, Help search and return, spotlight and navigation targets, drafts, calendar download, local reminder controls, miss review, linked documents and the complete reader. They run against a built preview and the published release. Run `node scripts/release-inventory.mjs` for a fresh educational count. Recheck the workflow and deployment report for the particular build before declaring it live.

These are browser and automated checks with visual inspection. They cannot establish how a child will interpret the choices, how a real phone keyboard will behave or how an external calendar delivers alerts. Live Google sign-in, production data access, billing, API key restrictions and owner-only security controls require separate verification.
