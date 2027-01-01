# The Unfolding Atlas

Learn English with Nim through picture play, stories, everyday lessons and English-first exam practice. Home offers a next step based on the learner’s goals and saved work. Study brings together reading, listening, conversations, grammar and vocabulary. Progress holds the mistake notebook, skill history and periodic check-ins.

[Play The Unfolding Atlas](https://phifin.github.io/fly-english-playground/) · [Kiến trúc hệ thống](#kiến-trúc-hệ-thống) · [Play locally](#play-locally) · [Verify and deploy](#verify-and-deploy)

## Play locally

Use Node.js 24 or newer. The release build and its tests use a pinned copy of esbuild. The browser runs native ES modules.

```sh
npm ci --ignore-scripts
npm run build
npm run preview
```

Open **http://127.0.0.1:4173/** while the preview process is running. Create a
traveler, choose your experience and guidance language, then start exploring.
The optional short orientation suggests a practice range; every band is available.
Use `npm run dev` for a source preview without the installed offline release.
The preserved P0 light-and-mirror sandbox is at `/observatory.html`.

## Kiến trúc hệ thống

Atlas là **ứng dụng web tĩnh**. GitHub Pages phân phối giao diện, dữ liệu khởi động và danh mục gốc. [Cloudflare Static Assets](docs/scale-free.md) phân phối các gói bài, tệp âm thanh và chỉ mục tìm kiếm. Nhánh `atlas-content` lưu bản dự phòng riêng cho những tệp công khai này. Mã nguồn học liệu để kiểm duyệt và dựng lại vẫn nằm trong repo. Trình duyệt tìm bài, chấm câu trả lời và lưu lịch sử. Firebase phục vụ đăng nhập và đồng bộ khi người học liên kết tài khoản.

### 1. Các thành phần khi chạy

Sơ đồ mô tả bản phát hành khi service worker đã tiếp quản trang. Với `npm run dev`, trình duyệt lấy tệp trực tiếp từ máy chủ phát triển.

```mermaid
flowchart TB
    site["GitHub Pages · frontend/"] -->|Ứng dụng và danh mục| app
    archive["GitHub · atlas-content"] -->|Dự phòng| lessons
    archive -->|Dự phòng| sw
    site -->|Cài đặt| sw
    edge["Cloudflare · atlas-content"] -->|Gói bài và MP3| lessons
    edge -->|JSON và MP3 tùy chọn| sw
    subgraph browser["Trình duyệt"]
        app["index.html → main.js<br/>Điều hướng"]
        app --> finder["Tìm bài<br/>Web Worker"]
        app --> rooms["Học, luyện thi<br/>và chơi cùng Nim"]
        app <--> store["storage.js<br/>Dữ liệu hồ sơ"]
        finder -->|Tải chỉ mục| sw["sw.js<br/>Tệp theo phiên bản"]
        rooms --> lessons["catalogue.js<br/>Bài học và âm thanh"]
        store <--> db[("IndexedDB<br/>Hồ sơ và sự kiện")]
        sw <--> cache[("Cache Storage<br/>Tệp công khai")]
        lessons <--> cache
        store <--> sync["cloud.js<br/>Đồng bộ tùy chọn"]
    end
    sync <--> firebase["Firebase Auth<br/>Firestore"]
    classDef service fill:#e6f0ed,stroke:#396859,color:#173d32
    classDef data fill:#fff2d9,stroke:#956833,color:#543712
    class site,edge,firebase,app service
    class db,cache data
    style browser fill:transparent,stroke:#879b93
```

Khi **mở trang**, hàm `boot()` trong [main.js](src/main.js) vừa tải [dữ liệu nền](src/warm-library.js) vừa mở IndexedDB. Ứng dụng khôi phục hồ sơ phù hợp hoặc hiện màn hình chọn hồ sơ. Sau lần hiển thị đầu tiên, bản phát hành đăng ký service worker nếu trình duyệt hỗ trợ. Các khu vực lớn như luyện thi và thư viện bài học được nạp riêng qua `import()`.

Khi **tìm bài**, [search-ui.js](src/search-ui.js) gửi từ khóa và bộ lọc đến [Web Worker](src/search-worker.js). [Bảng tra theo tiền tố](scripts/search-shards.mjs) chọn các gói có thể khớp tất cả từ. [search-provider.js](src/search-provider.js) tải tối đa bốn gói cùng lúc và xếp hạng trên thiết bị. Khi tìm trong IELTS, chỉ mục của kỳ thi khác được loại ngay từ đầu. Nếu Web Worker không khả dụng, ứng dụng dùng cùng thuật toán trên luồng chính.

Khi **chọn bài**, người học xem tên bài, dạng câu hỏi và số câu từ danh mục tóm tắt. Với bài thuộc kho nội dung lớn, [catalogue.js](src/catalogue.js) chỉ tải gói cần dùng, kiểm tra mã băm SHA-256 rồi đối chiếu mã bài, phiên bản và loại bài. Đề đã có trong bộ nhớ được mở trực tiếp. Với các bài luyện đủ điều kiện, trỏ chuột hoặc đặt tiêu điểm bàn phím lên nút trong 180 ms sẽ tải trước một gói văn bản. Không tạo lần làm bài hoặc tự tải đề kiểm tra. Xem [số liệu và cách kiểm tra học liệu](docs/fieldnotes.md).

### 2. Một lượt luyện IELTS Reading

Khi chọn một gợi ý tìm đề IELTS, người học đến danh sách **Luyện tập**. Khi người học mở đề, hệ thống mới bắt đầu một lượt làm bài hoặc khôi phục lượt đang dở. Sau khi nộp, người học có thể xem lại kết quả trong **Bài đã làm**.

```mermaid
sequenceDiagram
    actor U as Người học
    participant A as main.js
    participant E as Luyện thi
    participant C as catalogue.js
    participant D as storage.js
    U->>A: Chọn bài luyện
    A->>E: loadPaper(setId)
    opt Cần tải gói đề
        E->>C: material(entry)
        C-->>E: Đúng phiên bản
    end
    E-->>A: Đề và quy tắc
    A->>D: Đọc lịch sử và bản nháp
    alt Lượt mới
        A->>D: Ghi academic-open-v1
    else Làm tiếp
        A->>E: Khôi phục phiên cũ
    end
    U->>A: Điền câu trả lời
    A->>D: Lưu bản nháp theo bài
    U->>A: Nộp bài
    A->>E: Kiểm tra và chấm
    E-->>A: Kết quả hợp lệ
    A->>D: Ghi kết quả theo sessionId
    D-->>A: Đọc lại lịch sử
    A-->>U: Điểm và lời giải
```

- [academic-catalogue.js](src/academic-catalogue.js) tìm đề. [academic-paper.js](src/academic-paper.js) quản lý điều kiện làm bài và thời gian. [academic-session.js](src/academic-session.js) chấm bài và dựng lại lịch sử theo [quy tắc của từng phiên bản](src/academic-policy.js).
- Khi nộp, `main.js` dùng mã sự kiện `exam-result:<sessionId>`. Nếu gửi lại cùng một lượt, hệ thống chỉ giữ một kết quả. Ứng dụng đọc lại bản ghi trước khi mở [màn hình xem bài](src/academic-review.js).
- [daily-study.js](src/daily-study.js) tổng hợp hoạt động theo ngày trên thiết bị. [study-time.js](src/study-time.js) tính thời gian khi người học bật tính giờ. Bản nháp giúp học tiếp và không được tính là bài hoàn thành.

### 3. Dữ liệu trên thiết bị và đồng bộ

**Lịch sử sự kiện** là cơ sở để tính lại tiến độ. Ví dụ, trong trò chơi khám phá, [learning.js](src/learning.js) tính kết quả học từ các lần trả lời, còn [expedition.js](src/expedition.js) phát lại các bước di chuyển để xác nhận người chơi đã giải câu đố. [journey.js](src/journey.js) kết hợp hai kết quả để xác định phần thưởng. Giải được câu đố không tự làm tăng điểm tiếng Anh.

| Dữ liệu | Nơi quản lý | Cách sử dụng |
| --- | --- | --- |
| Hồ sơ, lịch sử, bản nháp | [storage.js](src/storage.js) · IndexedDB `unfolding-atlas-learning` | Ba kho `profiles`, `events`, `meta`. Mỗi hồ sơ giữ bản nháp mới nhất cho từng hoạt động. |
| Lựa chọn ban đầu | [main.js](src/main.js) và [guidance.js](src/guidance.js) · localStorage | Ghi nhớ hồ sơ đang dùng và ngôn ngữ hướng dẫn. |
| Giao diện và bộ bài ngoại tuyến | [sw.js](sw.js) · Cache Storage | Đối chiếu tệp với `offline-manifest.json` của bản phát hành. Có thể tải thêm từng bộ nội dung. |
| Bài học lớn và âm thanh | [catalogue.js](src/catalogue.js) · Cache Storage | Ưu tiên bản đã ghim, sau đó đến bản dùng gần đây, cuối cùng mới tải từ mạng. |
| Hồ sơ đã liên kết | [cloud.js](src/cloud.js) · Firebase Auth và Firestore | Đăng nhập Google, kiểm tra quyền và đồng bộ theo chủ sở hữu. Ứng dụng bỏ qua bản nháp khi đồng bộ và giữ chúng trong bản sao lưu cục bộ. |

**Khi có bản mới**, [offline.js](src/offline.js) đợi đến lúc có thể tạm dừng an toàn rồi yêu cầu tải lại. Các thẻ Atlas đang mở phải lưu xong bản nháp và thời gian học trước khi chuyển phiên bản.

Xóa dữ liệu trình duyệt có thể làm mất cả tiến độ cục bộ lẫn nội dung đã tải. Xem [sao lưu và khôi phục](docs/storage.md), [quyền truy cập gia đình](docs/family-guide.md) và [quy tắc Firestore](cloud/firestore.rules).

### 4. Từ mã nguồn đến bản phát hành

```mermaid
flowchart TB
    code["src/ · assets/<br/>HTML và CSS"]
    core["data/published/<br/>Nhiệm vụ và bản đồ"]
    review["content/<br/>Nội dung đã duyệt"]
    code --> build["scripts/build.mjs"]
    core --> build
    review --> build
    build --> app["Mô-đun ES và CSS<br/>offline-manifest.json"]
    build --> index["Chỉ mục tìm kiếm<br/>theo nhóm bài"]
    build --> volumes["catalogue.json<br/>volumes/"]
    app --> dist["dist/"]
    index --> dist
    volumes --> dist
    dist --> test["Kiểm thử trình duyệt<br/>và hiệu năng"]
    test --> publish["Cloudflare Static Assets<br/>Học liệu công khai theo mã băm"]
    rules["Kiểm thử Auth và<br/>quy tắc Firestore"] --> publish
    publish --> check["Đọc lại tệp<br/>SHA-256 và CORS"]
    test --> backup["Nhánh atlas-content<br/>Bản sao đã kiểm tra"]
    backup --> deploy["GitHub Pages · frontend/"]
    check --> deploy
    deploy --> verify["Kiểm tra bản đang chạy"]
    classDef stage fill:#e6f0ed,stroke:#396859,color:#173d32
    classDef gate fill:#fff2d9,stroke:#956833,color:#543712
    class build,dist,deploy stage
    class test,rules,check,verify gate
```

1. [register.mjs](scripts/catalogue/register.mjs) ghi nhận **nội dung đã duyệt** và quan hệ giữa các phiên bản. [publish.mjs](scripts/catalogue/publish.mjs) tạo `data/published/catalogue.json` và các gói `volumes/` trong thư mục đầu ra.
2. Khi **đóng gói**, [build.mjs](scripts/build.mjs) chọn [tệp công khai được phép](scripts/public-files.mjs), dùng [esbuild](scripts/interface-modules.mjs) để tách mã dùng chung, rồi tính mã bản phát hành. [search-catalogue.mjs](scripts/search-catalogue.mjs) tự tạo lại chỉ mục. Khi thêm bài vào nhóm đã hỗ trợ, người biên soạn không phải cập nhật danh sách gợi ý bằng tay.
3. [GitHub Actions](.github/workflows/pages.yml) kiểm tra mã nguồn, nội dung, luồng sử dụng trên trình duyệt, hiệu năng và quyền truy cập. Trên `main`, [quy trình học liệu](.github/workflows/content.yml) dựng lại cùng phiên bản, cập nhật kho tĩnh khi có thay đổi và đọc lại từng tệp. Tác vụ riêng kiểm tra và lưu bản dự phòng trên nhánh `atlas-content`. Khi cả hai tác vụ thành công, hệ thống chỉ đưa `frontend/` lên Pages rồi [kiểm tra lại](scripts/verify-deployment.mjs) cả giao diện và học liệu.

### 5. Bắt đầu đọc mã ở đâu?

| Muốn tìm hiểu | Điểm vào |
| --- | --- |
| Trang chủ, gợi ý học và tiến độ | [home-view.js](src/home-view.js) · [journey.js](src/journey.js) · [progress-view.js](src/progress-view.js) |
| Tiếng Anh hằng ngày, bài theo ngữ cảnh và luyện nghe | [course.js](src/course.js) · [language-workshops.js](src/language-workshops.js) · [studio-room.js](src/studio-room.js) |
| Lộ trình và kho bài | [path-session.js](src/path-session.js) · [book-room.js](src/book-room.js) · [book-study.js](src/book-study.js) |
| Bài học và luyện thi | [exam-lessons.js](src/exam-lessons.js) · [academic.js](src/academic.js) · [academic-workspace.js](src/academic-workspace.js) |
| Học và chơi cùng Nim | [learning.js](src/learning.js) · [expedition.js](src/expedition.js) · [workshop.js](src/workshop.js) · [little-play.js](src/little-play.js) |
| Danh sách, phân trang, tab và minh họa | [lesson-shelf.js](src/lesson-shelf.js) · [section-tabs.js](src/section-tabs.js) · [lesson-art.js](src/lesson-art.js) |
| Hướng dẫn từng bước và trợ giúp | [screen-tour.js](src/screen-tour.js) · [spotlight.js](src/spotlight.js) · [user-guide.js](src/user-guide.js) |

Xem [phương án mở rộng kho học liệu 100 lần với ngân sách 0 đồng](docs/scale-free.md) để chạy lại mô phỏng dung lượng và xem giới hạn cần thử trước khi triển khai.

Xem thêm [thiết kế chi tiết](docs/architecture.md), [quy ước dữ liệu](docs/runtime-contract.md), [cách đo hiệu năng](docs/performance.md) và [quy trình bổ sung bài học](docs/content-engine.md).

## Included

In **Study → Study paths**, choose a starting point, practise individual skills or go straight to a project or paper. Open a skill on the map to see the evidence behind a suggestion. **Practice library** searches examples and passages separately from exams. Under **Account → Offline learning**, download Study paths and any other collections you plan to use away from a network.

Guest learning works on the device. The dedicated Firebase Spark project supports optional Google accounts, family approval and synchronization. A guardian can give a linked learner a task and read a weekly learning summary. See the [family guide](docs/family-guide.md) and [cloud setup and verification status](docs/production-status.md).

- Six regions, **24 expeditions, 120 activities and 24 optional route puzzles**:
  four expeditions and 20 activities in each A1–C2 practice band.
- Choice, constrained gaps, sentence construction, contextual matching, and
  rubric-based writing. Writing is self-reviewed; it is not automatically scored.
- Explanations, mistake repair, scheduled retrieval, a field journal, provisional
  placement and personalized practice suggestions. No certified CEFR scores.
- Independent Kids/Balanced/Serious, English/Vietnamese-assisted, quality and
  motion preferences. Changing them preserves evidence and accomplishments.
- IndexedDB profiles, guardian/dependent links, recoverable drafts, validated
  export/import and scoped offline assets after successful installation.
- Optional allowlisted Google/Firebase synchronization through the dedicated Spark project.
  Pending users stay signed in, request family access and recheck approval. A trusted
  owner can manage requests in the game once the reviewed rules are activated.
  A guardian manages dependent profiles under one cloud identity. Local profile
  selection is a convenience on a trusted browser, not a password boundary.
- Six original illustrated vocabulary items for adult-assisted shared play,
  stored separately from assessed language evidence.
- Six original graded readers, eighteen grammar notes, six branching dialogues, recorded dictation, three narrated stories and personal vocabulary retrieval.
- English-first practice for four exam tracks with contextual glosses, raw score history, preparation plans and reserved checkpoints.
- Optional downloadable collections and exportable calendar reminders.

The [learning companion guide](docs/learning-companion.md) describes the library, assessment evidence, offline use and coverage limits.

See the [current inventory, verification and limits](docs/content-release.md) and the [content authoring and recovery guide](docs/content-engine.md). Open **Study → Study paths → Lesson finder** for lessons, recordings, foundations, exam papers and language practice. Save individual lessons for offline use. Use the [built preview](#play-locally) for the complete catalogue.

See the [earlier study paths and curriculum report](docs/education-release.md) for the previous inventory, assessment boundaries, sources and release checks. The [earlier curriculum review](docs/atlas-release.md) covers the previous expansion.

For learner-facing changes, start with [project instructions](AGENTS.md) and the [product design and browser verification standard](docs/product-design.md).

## Verify and deploy

```sh
npm test
npm run validate:content
npm run build
npm run measure
```

`npm run test:browser` uses separately installed Playwright tooling against a
running built preview. It downloads nothing. The included GitHub Actions workflow
installs build and test tooling and requires browser/axe and Firestore rules checks
before publishing the public subset to Cloudflare and deploying `frontend/` to GitHub Pages. The post-deployment job checks the actual URL and expected release ID.

Keep `dist/` for local checks. The production workflow exports `frontend/` for Pages and a data-only archive for recovery. The static Worker serves only the [verified subset](scripts/edge/static.mjs) and a version marker. Staging, docs, experiments, tests and learner exports
must not be published. Public game content includes answer keys. Learner data
stays in browser storage unless explicitly exported or synchronized.

- [Family guide](docs/family-guide.md)
- [Release report and remaining setup](docs/release-report.md)
- [Live deployment and cloud connection status](docs/production-status.md)
- [Static deployment and optional cloud setup](cloud/DEPLOYMENT.md)
- [Architecture](docs/architecture.md), [storage](docs/storage.md),
  [content and world contracts](docs/runtime-contract.md)
- [Current state and continuation instructions](docs/PROJECT_STATE.md)
- [CI verification](docs/ci-verification.md)

Native Luna prepares bounded educational batches in `data/staging/`. Sol reviews
the actual files and records accepted hashes before publication. Submitted
approval flags never authorize content. This autonomous workflow supersedes the
historical manual-handoff and milestone approval gates in Phase 1/P0 documents.
