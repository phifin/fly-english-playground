# Chuyên đề ngắn và luyện nhớ từ trong câu

Bản gốc để đối chiếu là `ea51899c02d07a9fe7f3`. [Kiểm kê](../scripts/release-inventory.mjs) tính số mục có thể chấm trong kho, mỗi vị trí một lần. Mở lại, thay thứ tự đáp án, xem ví dụ, nghe máy đọc hoặc lưu bản nháp đều không làm tăng số này.

| Phần thêm | Đơn vị | Câu có đáp án |
| --- | ---: | ---: |
| IELTS Academic Reading | 8 bộ | 40 |
| TOEIC Reading | 7 bộ | 26 |
| Thi chuyên Anh | 4 bộ | 23 |
| Đọc hiểu TOEFL | 2 bộ | 7 |
| Bài học song ngữ | 7 bài | 28 |
| Nhớ từ trong câu | 9 dạng, 1.767.713 lượt | 17.684.174 |

Tổng kho tăng từ **4.365.810 lên 22.050.108** mục, bằng 5,05 lần. Trong đó 124 câu có tình huống và lời giải biên soạn riêng. 89 trong 96 câu luyện thi thuộc ba mục ưu tiên. Số bài giảng, bài đọc độc lập, đề thi và bản ghi âm không tăng theo cùng tỷ lệ. Không có thêm đề thi chính thức, đề chấm điểm quy đổi, bản ghi âm hay đoạn trích Wikipedia mới.

## Cách học

- Vào **Bài học** của mục luyện thi rồi xem **Học qua một tình huống**. Người học có thể đọc bài mẫu, tự luyện theo chuyên đề hoặc ôn cách dùng từ. Tìm “chuyên đề ngắn” từ thanh tìm kiếm để tìm các bài mới ở nhiều lộ trình.
- Với IELTS, chi tiết “Only staff can enter” trực tiếp bác bỏ việc khách ngoài cơ quan được vào. Ngược lại, biết một người chuyển đến Huế chưa đủ để biết họ thuê hay mua nhà. Phần giải thích tách rõ hai trường hợp này.
- Với TOEIC, xác định việc gì gắn với từng hạn, rồi mới áp dụng thông báo thay đổi. Với chuyên Anh, kiểm tra xem vế nào phải đảo ngữ và vì sao. Bài TOEFL tách số liệu quan sát khỏi suy luận nguyên nhân.
- Các bài còn lại dạy trẻ dùng *this* và *these* qua đồ chơi, hướng dẫn người mới đọc chỉ đường và giúp người đi làm viết cập nhật bàn giao. Một bài có thể xuất hiện ở nhiều lộ trình. Kiểm kê chỉ tính một lần.
- Trong **Ngữ liệu thực tế**, tìm “nhớ lại từ”. Đọc câu và cụm được tô sáng trước khi ẩn từ. Một từ khác có thể đúng ngữ pháp nhưng không trùng với từ tác giả đã dùng. Ví dụ, người học không thể tự suy ra số tầng của một tòa nhà nếu chưa đọc câu. Atlas cho xem lại nguyên văn, ghi nhận hỗ trợ và liên kết nguồn. Các lượt này không dùng để kết luận trình độ hay dự đoán điểm thi.

## Phạm vi kiểm tra

[Học liệu gốc](../content/sources/fieldnotes/) do Atlas biên soạn. Tài liệu định hướng dạng bài gồm [IELTS](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-reading/), [TOEIC](https://www.ets.org/toeic/about/listening-reading.html), [TOEFL](https://www.ets.org/toefl/test-takers/ibt/about/content.html) và [thông báo tuyển sinh của Trường THPT Chuyên Ngoại ngữ](https://flss.vnu.edu.vn/ban-hanh-cau-truc-de-thi-tuyen-sinh-vao-lop-10-truong-trung-hoc-pho-thong-chuyen-ngoai-ngu-nam-2026/). Từng trường có thể thay đổi dạng đề. Các bài luyện ngắn dùng tình huống tự viết, không sao chép đề mẫu.

- Trong lần biên soạn, đã đối chiếu văn bản, câu hỏi và lời giải hai ngôn ngữ, sửa nhận định dễ lẫn giữa điều bị bác bỏ và điều chưa được nêu. Chẳng hạn, bài về hạt cây hỏi mưa có rửa trôi lớp bột hay không. Bài không yêu cầu suy đoán hiệu quả một thử nghiệm chưa tiến hành dưới mưa.
- [Kiểm thử nội dung](../tests/fieldnotes.test.mjs) đối chiếu các trích dẫn và câu đã điền, kiểm tra phân loại câu nhận định, độ phủ lộ trình và một câu làm lại ở mỗi bài khi ẩn đáp án. 28/28 khớp. Người biên soạn tự kiểm tra. Chưa có giáo viên độc lập thẩm định độ khó hay độ tự nhiên của từng câu.
- Câu nhớ từ dùng hai bản trích dẫn đã qua lọc tháng 11/2023 theo CC BY-SA 4.0. Giữ thông tin tác giả và giấy phép trong từng lượt. [Bộ chọn](../src/close-reading.js) loại các vị trí từng được chấm, kể cả từ trong cụm, giữ tối đa một vị trí mới cho mỗi cách viết trong một câu. Chỉ nhận từ có ít nhất 15 ngữ cảnh đủ điều kiện. Một câu có thể dùng lại để hỏi **từ khác**. Các vị trí cùng dạng trong một câu được xếp cách nhau. Từ điển chung có 26.196 cách viết. Nhãn B1–C1 kế thừa từ ngữ liệu và chỉ mang tính gợi ý.
- [Kiểm tra toàn bộ](../scripts/catalogue/verify-recall.mjs) dựng từng câu, ghép từ vào đúng vị trí, kiểm tra lựa chọn, đáp án, sự hiện diện của hai lời giải và tổng số theo từng tệp. Đã kiểm tra 17.684.174 vị trí. Lời giải luyện nhớ dùng mẫu theo nhóm từ. Không có người đọc duyệt thủ công từng vị trí. Nên chạy lại kiểm tra toàn bộ khi thay đổi quy tắc hoặc cách dựng câu.

## Lặp lại phép đo

```sh
node scripts/catalogue/register.mjs inspect
node scripts/catalogue/close-reading.mjs
node scripts/catalogue/verify-recall.mjs
node --test tests/fieldnotes.test.mjs tests/content-delivery.test.mjs
node scripts/release-inventory.mjs
```

Mã băm khóa bộ quy tắc, các nguồn được chấp nhận và bảng đếm [recall-v1](../content/close-reading/recall-v1.json). Dữ liệu xuất bản chỉ mang thêm từ điển, bảng đếm và các gói biên soạn. Muốn thay đổi danh sách vị trí hoặc đáp án cần phát hành phiên bản mới, giữ cách đọc của phiên bản trước. Tạo thêm bài theo [quy trình tiếp nhận](content-engine.md). Xem [phân phối và khôi phục](scale-free.md) để kiểm tra hai nơi lưu.
