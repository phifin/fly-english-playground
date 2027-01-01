# Atlas ở quy mô 100 lần với ngân sách 0 đồng

## Phân phối học liệu hiện tại

Trang [Atlas](https://phifin.github.io/fly-english-playground/) giữ nguyên địa chỉ để trình duyệt vẫn truy cập được lịch sử, bản nháp và bản tải ngoại tuyến. Từ đợt [Chuyên đề ngắn](fieldnotes.md), bản triển khai tách thành ba phần.

| Nơi lưu | Phạm vi | Dung lượng đo khi dựng |
| --- | --- | ---: |
| GitHub Pages | Giao diện, hình ảnh, dữ liệu khởi động, danh mục và mã phiên bản | 12,17 MB |
| Cloudflare Static Assets | 3.319 gói công khai theo mã SHA-256, gồm tệp bài, chỉ mục và MP3 | 240,60 MB |
| Nhánh `atlas-content` trên GitHub | Bản sao cùng các gói công khai, lịch sử độc lập với nhánh ứng dụng | 240,60 MB trước khi Git nén |

Đây là dung lượng lưu trữ của từng bản dựng, không phải số byte trình duyệt tải lúc vào trang. [Công cụ xuất bản](../scripts/edge/static.mjs) tạo thư mục giao diện mới từ danh sách tệp đã kiểm tra. Bản đầy đủ `dist/` chỉ dùng để kiểm thử và chạy tại chỗ. Mã nguồn biên soạn, bản quyền và biên nhận vẫn nằm trong repo. Sao lưu phân phối có thể dùng khi Cloudflare gặp sự cố, nhưng không bảo vệ khỏi việc mất cả tài khoản GitHub.

### Trình duyệt đọc dữ liệu

1. [Trình đọc](../src/catalogue.js) giữ sáu gói đã giải nén gần nhất. Các thao tác mở cùng gói dùng chung một lần tải và giải nén. Trình đọc kiểm tra gói ghim (48 MiB) rồi gói vừa mở (24 MiB), đối chiếu kích thước và SHA-256. Khi ghi cache, ứng dụng chỉ đọc thêm thông tin kích thước cho các tệp chưa biết.
2. Với chuột hoặc bàn phím, giữ con trỏ hay tiêu điểm trên nút mở bài trong 180 ms để tải trước một gói. Bỏ qua khi tab bị ẩn, đang ngoại tuyến, ở chế độ Eco, tiết kiệm dữ liệu, 2G hoặc 3G. Không tự tải đề kiểm tra hay bản ghi âm. Các bộ luyện mới được đóng riêng theo kỳ thi, đề kiểm tra vẫn ở gói riêng.
3. [Bộ tải](../src/content-delivery.js) chỉ dùng hai máy chủ bên ngoài tại địa chỉ sản xuất. Khi gặp dữ liệu sai hoặc lỗi mạng, bộ tải thử bản còn lại. Sau 1,2 giây nếu chưa có kết quả, nó có thể đọc song song bản dự phòng và hủy yêu cầu còn lại khi đã xác minh được dữ liệu. Khoảng chờ dài hơn khi bật tiết kiệm dữ liệu. Máy chủ vừa lỗi được hạ ưu tiên trong 30 giây.
4. Service worker giữ đường dẫn nội bộ cho các bộ bài ngoại tuyến và xử lý yêu cầu phát từng đoạn âm thanh. Trước khi service worker kiểm soát trang, [bộ tải JSON](../src/optional-content.js) lấy mã băm từ bảng riêng khi cần. Trình phát MP3 cũ dùng hai nguồn âm thanh trực tiếp để có thể tua. Ở chế độ này trình phát gốc không kiểm tra SHA-256 cho từng đoạn âm thanh.
5. [Chỉ mục](../scripts/search-shards.mjs) gồm 27 gói và một bảng tra 47 KB gzip. Các từ gõ vào ở lại thiết bị. Tìm “IELTS ghép tiêu đề” dùng 2 gói (67.819 byte trước nén) khi tìm toàn trang và 1 gói (25.537 byte) trong mục IELTS, ngoài bảng tra. Những từ quá rộng có thể khớp nhiều gói. Chạy `node scripts/measure-search.mjs` để đo lại.

### Phát hành và phục hồi

[Quy trình Pages](../.github/workflows/pages.yml) kiểm tra học liệu rồi gửi hai đầu ra riêng. Tác vụ sao lưu xác minh mã băm từng tệp, chỉ ghi nhánh dữ liệu theo chiều tiến và kiểm tra đọc lại mẫu từ ba định dạng. [Tác vụ Cloudflare](../.github/workflows/content.yml) dựng lại cùng mã bản phát hành, cập nhật kho khi cần và đọc lại toàn bộ nội dung với CORS. Cả hai phải thành công trước khi chuyển giao diện mới lên Pages.

Chạy `node scripts/edge/static.mjs separate full frontend atlas-backup` trong thư mục có `dist/` để xuất thử vào **hai thư mục mới**. Kiểm tra bằng `node scripts/edge/archive.mjs atlas-backup --check`. Dùng `node scripts/edge/static.mjs verify full` để đối chiếu kho thật sau phát hành. Nếu một bản sao thiếu, chạy lại tác vụ lỗi trên đầu nhánh `main`. Khi cần quay lui, hoàn tác commit lỗi bằng commit mới rồi phát hành lại cùng quy trình. Không đặt khóa Cloudflare vào tệp công khai.

## Tăng 100 lần ở đâu?

| Kịch bản | Dự toán | Việc cần làm trước |
| --- | --- | --- |
| Số byte học liệu trong `volumes/` tăng 100 lần | 148,38 MB thành 14,84 GB. Giữ phần còn lại cố định thì toàn bộ bản phát hành khoảng 14,94 GB nếu giữ cả bản kiểm thử. | Thử gom gói lớn hơn và tách nguồn gốc khỏi lịch sử mã. |
| Số tựa bài trong chỉ mục tăng 100 lần | Nếu tỷ lệ nén giữ nguyên, các gói tìm kiếm có thể tăng từ 529 KB lên 52,9 MB gzip. | Đo lại kích thước bảng tra và tách tiếp theo phạm vi khi cần. |
| Lượt học tăng 100 lần | Cần số người học, số lượt mỗi ngày và lượng tải mỗi lượt để tính lưu lượng. | Đo lượt mở bài khi chưa có cache, băng thông frontend và chi phí đồng bộ riêng. |

Không nhân số câu hỏi với kích thước trung bình của một câu. Nhiều bài tập dùng chung đoạn văn, âm thanh hoặc bộ quy tắc. Nếu cả giao diện, media và thư viện đều tăng 100 lần về số byte, dự toán toàn trang là khoảng 25,2 GB.

Tăng gấp 5 số câu lần này chỉ thêm 159.743 byte cho `volumes/` vì nhiều câu dùng chung nguồn và quy tắc. Nếu **dung lượng gói** tăng gấp 5, số tệp sẽ lên 10.765 và dung lượng khoảng 742 MB, vượt các ngưỡng hiện có của repo. Giữ cảnh báo 490 MB và đánh giá lại trước khi thêm nhiều dữ liệu độc lập.

## Đo lại bằng chính dữ liệu của repo

```sh
npm ci --ignore-scripts
npm run build
node scripts/catalogue/scale.mjs
```

[Công cụ dự toán](../scripts/catalogue/scale.mjs) đọc danh sách tệp đã phát hành, xác minh kích thước và SHA-256 rồi mô phỏng ghép các tệp nén liên tiếp. Tệp bài và MP3 nằm ở các nhóm riêng. Kịch bản 100 lần giả định 100 đợt có kích thước tương tự, nội dung khác nhau, đóng gói độc lập.

**Kết quả thử cục bộ trên bản `ad660068f0c1ace38c01`.** Công cụ ghép 2.153 tệp thành 148 gói trong bộ nhớ, lần lượt cắt từng phần theo vị trí và độ dài rồi đối chiếu SHA-256. Cả 2.153 phần đều khớp bản gốc. Bảng tra cứu thử nghiệm chiếm 104.177 byte sau khi nén gzip. Nếu tăng tuyến tính, chỉ riêng bảng này sẽ vượt 10 MB ở mức 100 lần. Chia bảng theo từng đợt và chỉ tải phần cần cho bộ bài đang mở.

| Ngưỡng mỗi gói | Số tệp học liệu ở 100 lần | Tải trung bình để lấy một đối tượng khi cache trống |
| --- | ---: | ---: |
| Giữ nguyên cách chia | 215.300 | 69 KB |
| 512 KiB | 30.700 | 489 KB |
| 1 MiB | 14.800 | 1.003 KB |
| 1,5 MiB | 9.800 | 1.513 KB |
| 2 MiB | 7.300 | 2.035 KB |

Cột tải giả định mỗi đối tượng có xác suất được chọn như nhau và trình duyệt phải tải cả gói. Bảng chưa tính các tệp tra cứu mới, phiên bản cũ cần giữ, độ đầy khi gom theo chủ đề hoặc tăng trưởng ngoài kho học liệu. Trường `filesWithFixedShell` trong báo cáo cộng thêm 1.608 tệp tĩnh nếu đặt chung cả ứng dụng. Khi tách máy chủ thì tính hạn mức từng nơi riêng. Mô phỏng này không xác nhận nhà cung cấp sẽ nhận một lần triển khai 15 GB.

## Phân phối dữ liệu sau khi tách

```mermaid
flowchart TB
    author["Máy biên soạn<br/>Nguồn và bản sao lưu"] --> publish["Kiểm duyệt, đóng gói<br/>và kiểm tra mã băm"]
    publish --> assets["Cloudflare Static Assets Free<br/>Chỉ mục, bài học, âm thanh"]
    git["GitHub<br/>Mã và thông tin phiên bản"] --> pages["GitHub Pages<br/>Giao diện hiện tại"]
    pages --> app["Trình duyệt"]
    assets -->|Gói theo nhu cầu| app
    publish --> archive["GitHub · nhánh atlas-content"]
    archive -->|Khi kho chính không sẵn sàng| app
    app --> cache[("Cache Storage<br/>Tệp công khai")]
    app <--> db[("IndexedDB<br/>Tiến độ và bản nháp")]
    app <-->|Đồng bộ tùy chọn| cloud["Firebase Spark"]
```

**Giới hạn đã đối chiếu ngày 29/12/2026**

- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) giới hạn site 1 GB và có ngưỡng mềm 100 GB lưu lượng mỗi tháng. Giữ nguyên origin giúp các hồ sơ IndexedDB hiện có tiếp tục truy cập được. Nếu riêng frontend sắp chạm ngưỡng băng thông, cần lập kế hoạch chuyển cả ứng dụng kèm xuất và nhập hồ sơ, đăng ký lại service worker và kiểm tra đăng nhập trên origin mới.
- [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) miễn phí lưu tệp và yêu cầu tĩnh. [Gói Free](https://developers.cloudflare.com/workers/platform/limits/) giới hạn 20.000 tệp mỗi phiên bản và 25 MiB mỗi tệp. Dùng đường dẫn tĩnh trực tiếp. Không gọi Worker xử lý mỗi lần đọc. Yêu cầu Range trả cả tệp, nên gói lớn làm tăng thời gian chờ. [Điều khoản dịch vụ](https://www.cloudflare.com/service-specific-terms-developer-platform/) cho phép giới hạn tải gây ảnh hưởng mạng. Kết quả với kho hiện tại chưa xác nhận khả năng triển khai ở mức 100 lần.
- [R2 Standard](https://developers.cloudflare.com/r2/pricing/) miễn phí 10 GB-tháng, thấp hơn dự toán 14,82 GB lưu liên tục. Không dựa vào R2 cho cam kết 0 đồng.
- [Firestore](https://firebase.google.com/docs/firestore/quotas) có hạn mức miễn phí 1 GiB, 50.000 lượt đọc và 20.000 lượt ghi tài liệu mỗi ngày. [Đồng bộ hiện tại](../src/cloud.js) đọc lại lịch sử từ xa. Chỉ 100 hồ sơ có 500 sự kiện, mỗi hồ sơ đồng bộ một lần, đã có thể dùng hết 50.000 lượt đọc riêng cho sự kiện.

## Lộ trình triển khai và tiêu chí dừng

1. **Giảm công việc trên thiết bị trước.** [Phòng thi](../src/academic-catalogue.js) đang chuẩn bị cả đề có trong lịch sử. Lưu tóm tắt theo phiên và phiên bản đề, nạp nội dung đầy đủ khi học tiếp hoặc xem lời giải. Đối chiếu kết quả cũ trước khi dùng tóm tắt, giữ nguyên điều kiện tính điểm và bài đang làm. [Tìm kiếm](../src/search-provider.js) cần chỉ mục nhỏ cho gợi ý phổ biến theo nội dung, sau đó tải nhánh từ khóa trong Web Worker. Giữ tiếng Việt không dấu, bộ lọc và trạng thái báo thiếu kết quả ngoại tuyến.
2. **Thử gom tệp theo bộ bài khi kho lớn hơn.** Giữ nguồn lớn cùng bản sao độc lập trên thiết bị sẵn có. Git lưu mã, danh sách phiên bản và biên bản duyệt. Bắt đầu với gói 1 MiB, gom theo lộ trình và các bài thường mở cùng nhau. Tách bài mở đầu, chỉ mục và đoạn nghe ngắn cần tải nhanh. Từ điển theo từng kho ánh xạ mã băm cũ sang gói, vị trí và độ dài. Đọc gói một lần, kiểm tra mã băm, cắt đúng đoạn rồi dùng bộ giải nén hiện có. Không mở rộng giới hạn giải nén của từng bài. Cấu hình [CORS](https://developers.cloudflare.com/workers/static-assets/headers/) và `connect-src` theo đúng origin, chỉ lấy tệp công khai, không kèm thông tin đăng nhập.
3. **Phát hành theo phiên bản.** Đăng gói bất biến trước, kiểm tra tệp rồi mới chuyển tham chiếu danh mục trong bản ứng dụng. Giữ gói cũ cần cho lịch sử và rollback. Thử đọc lại một đề cũ, tải ngoại tuyến, khôi phục bản nháp và chuyển ngược phiên bản. Chia danh mục và danh sách kiểm tra theo kho. [Bộ xuất bản](../scripts/catalogue/publish.mjs) hiện giới hạn 10.000 đối tượng và dưới 680 MB, [bộ xác minh](../scripts/verify-deployment.mjs) giới hạn danh sách tệp ngoại tuyến của ứng dụng ở 112 MiB và tổng dưới 800 MB. Thay bằng kiểm tra riêng cho từng kho trước lần mở rộng. Xác minh đầy đủ khi khởi tạo và theo định kỳ, kiểm tra mọi gói thay đổi trong mỗi lần cập nhật cùng chứng từ của các gói giữ nguyên.
4. **Thử tải trước khi chuyển thật.** Đo thời gian từ khi bấm vào bài đến khi có thể trả lời câu đầu tiên ở p50 và p95 với lịch sử 0, 100 và 1.000 đề, cache trống và có sẵn. Thử mạng 500 KB/s, độ trễ 100 ms và CPU chậm 4 lần. Riêng 1 MiB mất khoảng 2,1 giây truyền ở tốc độ này. Nếu lượt mở đầu chậm, tách gói nhỏ hoặc tải trước phần kế tiếp sau khi bài hiện tại đã dùng được. Kiểm tra đường truyền từ Việt Nam, lỗi 429/5xx, đổi phiên bản giữa chừng và mức sử dụng bộ nhớ trên máy thật.
5. **Giữ ngân sách 0 đồng.** Dùng gói miễn phí, không bật thanh toán theo mức dùng. Chặn phát hành thử khi vượt 18.000 tệp hoặc 25 MiB/tệp trên dự án tĩnh. Dành phần còn lại cho chỉ mục và rollback. Chuyển đồng bộ sang đọc thay đổi theo mốc phía máy chủ, giữ ID sự kiện để chống trùng và xử lý xóa. Kiểm thử quyền giữa gia đình và khôi phục trên máy mới. Khi chạm hạn mức, vẫn lưu cục bộ, báo rõ chưa đồng bộ và cho xuất bản sao lưu. Nếu thử nghiệm dung lượng hoặc hiệu năng không đạt, giữ bản đang chạy và phân phối bộ mở rộng ngoại tuyến theo yêu cầu. Không có cam kết miễn phí cho lượng truy cập bất kỳ.
