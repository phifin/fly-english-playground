# Atlas ở quy mô 100 lần với ngân sách 0 đồng

## Phân phối học liệu hiện tại

Người học vẫn mở [Atlas trên GitHub Pages](https://phifin.github.io/fly-english-playground/). Địa chỉ này giữ nguyên quyền truy cập vào hồ sơ, bản nháp và bài đã lưu trên thiết bị. [Kho Cloudflare](https://atlas-content.nhuphivo.workers.dev/) phục vụ tệp tĩnh. Lần phát hành đầu gồm 2.143 tệp trong `volumes/` và 1.144 tệp JSON, MP3 tùy chọn sau khi bỏ bản trùng, tổng cộng 240.096.353 byte. Chưa gom bài thành gói 1 MiB để tránh tải thừa khi người học chỉ cần một đoạn ngắn.

- [Trình đọc](../src/catalogue.js) lấy danh mục gốc từ Pages. Với mỗi gói bài, trình đọc ưu tiên bản đã lưu, sau đó bản dùng gần đây, rồi mới tải từ Cloudflare. [Service worker](../sw.js) xử lý các tệp JSON, MP3 tùy chọn và yêu cầu nghe từ giữa bản ghi. Khi trang chưa có service worker, các đường dẫn tương đối này vẫn hoạt động trên Pages.
- [Mô-đun tải tệp](../src/content-delivery.js) chỉ gọi Cloudflare từ đúng địa chỉ sản xuất, với đường dẫn theo mã băm và không kèm cookie, chuỗi truy vấn hoặc địa chỉ trang nguồn. Nếu lỗi mạng, quá hạn hoặc sai SHA-256, trình đọc thử lại trên Pages và tạm ngừng gọi Cloudflare trong 60 giây. Bản dự phòng cũng phải khớp mã băm.
- **Phát hành** qua [Pages](../.github/workflows/pages.yml) trên `main`. [Tác vụ học liệu](../.github/workflows/content.yml) dùng đúng mã bản dựng, chọn tệp từ hai danh sách đã xác minh, bỏ qua bước ghi nếu phiên bản đã khớp, rồi kiểm tra toàn bộ nội dung và CORS trước khi phát hành giao diện. Không phải đăng từng bài bằng tay. Chế độ `pilot` chỉ dành cho khởi tạo và bị chặn khi đã có kho đầy đủ.
- **Kiểm tra** sau khi dựng bằng `node scripts/edge/static.mjs compare full`. Kết quả `current` chỉ xác nhận mã kho. Dùng `node scripts/edge/static.mjs verify full` để tải lại và xác minh từng tệp. Không cần thông tin đăng nhập để đọc. Với Playwright đã cấu hình, `node scripts/browser-content-delivery.mjs --preview` kiểm tra bản dựng cục bộ trên origin mô phỏng với kho Cloudflare thật. Bỏ `--preview` để thử bản đã phát hành. Cả hai lần chạy đều thử dữ liệu sai phiên bản và đọc lại từ bộ nhớ máy.
- **Khôi phục** bằng cách hoàn tác thay đổi gây lỗi trên `main` và phát hành lại qua cùng quy trình. Nếu kho bị lệch, chạy lại `Publish Atlas content` với `full` trên bản đúng. Khi Cloudflare tạm ngừng phục vụ, ứng dụng đã phát hành vẫn dùng bản dự phòng. Tránh xóa dữ liệu trình duyệt của người học.

Bản sao đầy đủ vẫn nằm trong `dist/` trên Pages. Việc tách lưu lượng mới là bước đầu. Cần tách cả nơi lưu trữ và thu nhỏ bản dự phòng trước khi vượt ngân sách hiện tại.

## Tăng 100 lần ở đâu?

| Kịch bản | Dự toán | Việc cần làm trước |
| --- | --- | --- |
| Số byte học liệu trong `volumes/` tăng 100 lần | 148,2 MB thành 14,82 GB. Giữ phần còn lại cố định thì toàn bộ bản phát hành khoảng 14,93 GB. | Tách nơi phân phối học liệu và đóng gói lại. |
| Số tựa bài trong chỉ mục tăng 100 lần | Nếu tỷ lệ nén giữ nguyên, sáu nhóm tìm kiếm có thể tăng từ 454 KB lên 45,4 MB gzip. | Chia chỉ mục theo phạm vi và tiền tố, chỉ nạp phần liên quan. |
| Lượt học tăng 100 lần | Cần số người học, số lượt mỗi ngày và lượng tải mỗi lượt để tính lưu lượng. | Đo lượt mở bài khi chưa có cache, băng thông frontend và chi phí đồng bộ riêng. |

Không nhân số câu hỏi với kích thước trung bình của một câu. Nhiều bài tập dùng chung đoạn văn, âm thanh hoặc bộ quy tắc. Nếu cả giao diện, media và thư viện đều tăng 100 lần về số byte, dự toán toàn trang là khoảng 25,2 GB.

**Mốc cần hành động gần nhất là khoảng 5 lần.** Nếu giữ cách xuất bản hiện tại và cùng cơ cấu dữ liệu, kho học liệu sẽ đạt 10.715 tệp và khoảng 741 MB ở mức này, vượt cả hai giới hạn trong repo. Cần hoàn tất việc tách bản lưu trước khi chạm cảnh báo 490 MB.

## Đo lại bằng chính dữ liệu của repo

```sh
npm ci --ignore-scripts
npm run build
node scripts/catalogue/scale.mjs
```

[Công cụ dự toán](../scripts/catalogue/scale.mjs) đọc danh sách tệp đã phát hành, xác minh kích thước và SHA-256 rồi mô phỏng ghép các tệp nén liên tiếp. Tệp bài và MP3 nằm ở các nhóm riêng. Kịch bản 100 lần giả định 100 đợt có kích thước tương tự, nội dung khác nhau, đóng gói độc lập.

**Kết quả thử cục bộ trên bản `9833daed55c186f35e51`.** Công cụ ghép 2.143 tệp thành 148 gói trong bộ nhớ, lần lượt cắt từng phần theo vị trí và độ dài rồi đối chiếu SHA-256. Cả 2.143 phần đều khớp bản gốc. Bảng tra cứu thử nghiệm chiếm 103.725 byte sau khi nén gzip. Nếu tăng tuyến tính, chỉ riêng bảng này sẽ vượt 10 MB ở mức 100 lần. Chia bảng theo từng đợt và chỉ tải phần cần cho bộ bài đang mở.

| Ngưỡng mỗi gói | Số tệp học liệu ở 100 lần | Tải trung bình để lấy một đối tượng khi cache trống |
| --- | ---: | ---: |
| Giữ nguyên cách chia | 214.300 | 69 KB |
| 512 KiB | 30.700 | 485 KB |
| 1 MiB | 14.800 | 999 KB |
| 1,5 MiB | 9.800 | 1.508 KB |
| 2 MiB | 7.300 | 2.030 KB |

Cột tải giả định mỗi đối tượng có xác suất được chọn như nhau và trình duyệt phải tải cả gói. Bảng chưa tính các tệp tra cứu mới, phiên bản cũ cần giữ, độ đầy khi gom theo chủ đề hoặc tăng trưởng ngoài kho học liệu. Trường `filesWithFixedShell` trong báo cáo cộng thêm 1.583 tệp tĩnh nếu đặt chung cả ứng dụng. Khi tách máy chủ thì tính hạn mức từng nơi riêng. Mô phỏng này không xác nhận nhà cung cấp sẽ nhận một lần triển khai 15 GB.

## Kiến trúc đích khi tách hẳn kho lưu trữ

```mermaid
flowchart TB
    author["Máy biên soạn<br/>Nguồn và bản sao lưu"] --> publish["Kiểm duyệt, đóng gói<br/>và kiểm tra mã băm"]
    publish --> assets["Cloudflare Static Assets Free<br/>Chỉ mục, bài học, âm thanh"]
    git["GitHub<br/>Mã và thông tin phiên bản"] --> pages["GitHub Pages<br/>Giao diện hiện tại"]
    pages --> app["Trình duyệt"]
    assets -->|Gói theo nhu cầu| app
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
