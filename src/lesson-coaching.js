// Presentation only. Preserve original units, answer keys and saved turns.
const passage='The library opens at nine on weekdays.';
const claim='The library opens at nine every day.';
export const spokenModel = unit => unit.id==='ielts-intro'
 ? passage+' '+claim
 : Array.isArray(unit.example)?unit.example[0]:unit.example;

// Each tip names a decision the learner can make in the existing example.
const methods = {
 'ielts-intro':'Đọc một đoạn ngắn trước khi thử làm bài có bấm giờ. Với mỗi nhận định, tìm câu liên quan trong đoạn. So từng chi tiết xem hai câu có cùng ý không.',
 'ielts-claims':'Đối chiếu nhận định với bài đọc. Nếu bài xác nhận điều đó, chọn True. Nếu bài nói điều ngược lại, chọn False. Nếu chưa đủ thông tin để kết luận, chọn Not Given. Mỗi lần bạn sẽ luyện phân biệt hai đáp án dễ nhầm.',
 'ielts-notes':'Đọc yêu cầu trước để biết được điền mấy từ và phải lấy từ ở đâu. Với yêu cầu ONE WORD, hãy tìm đúng một từ trong bài. Đọc lại cả dòng để kiểm tra chính tả và xem cần dùng số ít hay số nhiều.',
 'ielts-headings':'Đọc hết đoạn rồi tự đặt một tiêu đề ngắn. Đối chiếu với từng phương án. Tiêu đề nào giải thích được cả đoạn, kể cả câu cuối? Đề thường cho dư tiêu đề. Mỗi tiêu đề chỉ dùng một lần.',
 'ielts-information':'Xác định đề hỏi lý do, ví dụ hay một điểm khác biệt. Đọc lướt để tìm đoạn có liên quan, rồi đọc kỹ cả câu để kiểm tra. Chỉ chọn lại một đoạn nếu đề cho phép.',
 'ielts-views':'Tách lời tác giả khỏi ý kiến được trích dẫn. Nếu tác giả đồng tình với nhận định, chọn Yes. Nếu tác giả phản đối, chọn No. Nếu chưa rõ tác giả nghĩ gì, chọn Not Given. Mỗi câu luyện ở đây có hai lựa chọn.',
 'ielts-choice':'Xem đề yêu cầu chọn mấy đáp án. Chú ý từ để hỏi như “why” hoặc “when”. Thử trả lời bằng lời của bạn trước khi đọc các lựa chọn. Một chi tiết có thật vẫn có thể không trả lời đúng câu hỏi.',
 'ielts-listening':'Bài thi Nghe có bốn phần, mỗi phần mười câu. Bạn thường chỉ nghe một lần. Ở bài này, hãy đọc lời thoại để tập nhận ra lúc người nói sửa ý. Khi nghe, chú ý những cụm như “sorry” và “I meant”.',
 'ielts-writing':'Với Task 1, hãy nhìn toàn bộ biểu đồ và tóm tắt xu hướng chính trước khi chọn số liệu minh họa. Bạn có thể dành khoảng 20 phút cho Task 1 (ít nhất 150 từ) và 40 phút cho Task 2 (ít nhất 250 từ). Task 2 có số điểm gấp đôi Task 1.',
 'ielts-speaking':'Bạn sẽ nói về chủ đề quen thuộc, trình bày một chủ đề rồi thảo luận sâu hơn với giám khảo. Bắt đầu bằng một câu trả lời trực tiếp. Nói thêm lý do hoặc kể một việc cụ thể. Thử nói thành tiếng trước khi chọn. Atlas chỉ kiểm tra cách triển khai ý.',
 'ielts-scope':'Khi câu hỏi nói về sự việc, dùng True, False hoặc Not Given. Khi câu hỏi nói về quan điểm tác giả, dùng Yes, No hoặc Not Given. Kiểm tra xem hai câu có nói về cùng một nhóm người, cùng thời điểm và cùng người phát biểu không.',
 scan:'Xác định trước bạn cần tìm giờ, địa điểm hay tên người. Tìm nhanh từ khóa rồi đọc cả cụm đi kèm. Ví dụ, giờ lên máy bay và giờ máy bay cất cánh có thể nằm cạnh nhau.',
 limits:'Thử thay số vào câu. “At least four” nghĩa là từ 4 trở lên. “Fewer than seven” là dưới 7. Khi gặp “not all”, hãy tìm ít nhất một trường hợp ngoại lệ.',
 gist:'Đọc lướt cả đoạn rồi tự đặt tiêu đề. Nếu một chi tiết rất nổi bật, hãy thử bỏ chi tiết đó đi. Các câu còn lại có cùng nói về một ý không?',
 meaning:'So sánh xem ai làm gì trong mỗi câu. Sau đó kiểm tra những từ dễ bỏ sót như “only” (chỉ), “still” (vẫn) hay “may” (có thể, được phép). Chỉ một từ cũng có thể làm đổi nghĩa.'
};
const hints = {
 'ielts-intro':'Hoạt động nào đòi hỏi bạn đọc một đoạn văn để tìm câu trả lời?',
 'ielts-claims':'Chú ý từ “every”. Liệu có chiếc vé nào là ngoại lệ không?',
 'ielts-notes':'Hạt được bọc bằng gì? Đề chỉ cho phép điền một từ.',
 'ielts-choice':'Bảo tàng giảm giá để làm gì? Phân biệt việc họ làm với mục đích của việc đó.',
 'ielts-writing':'So sánh số liệu đầu kỳ và cuối kỳ. Biểu đồ có cho biết vì sao chúng thay đổi không?',
 'ielts-speaking':'Câu nào giải thích vì sao bạn thích một thư viện yên tĩnh?'
};
export function methodFor(unit,t){
 return t(unit.id==='ielts-intro'?'Practise with one paragraph before timing yourself. Find the sentence that relates to the claim. Check whether every detail means the same thing.':unit.teach[0],methods[unit.id]??unit.teach[1]);
}
export const hintFor=(unit,t)=>t(unit.hint[0],hints[unit.id]??unit.hint[1]);
export function readingExample(t){
 return `<dl class="reading-example">
 <dt>${t('Passage','Bài đọc')}</dt><dd lang="en">${passage.replace('on weekdays','<mark>on weekdays</mark>')}</dd>
 <dt>${t('Claim','Nhận định')}</dt><dd lang="en">${claim.replace('every day','<mark>every day</mark>')}</dd></dl>
 <p><strong lang="en">Not Given.</strong> ${t('Both sentences say nine. But “on weekdays” tells us only about Monday to Friday. The library might open at nine on weekends too. We need its weekend hours to decide.','Chưa đủ thông tin để kết luận. Cả hai câu đều nhắc đến 9 giờ, nhưng “on weekdays” chỉ có nghĩa là từ thứ Hai đến thứ Sáu. Bài đọc không cho biết thư viện mở lúc mấy giờ vào cuối tuần.')}</p>`;
}
export function readingFormat(t){
 return `<details class="reading-format" open><summary>${t('What is in IELTS Academic?','IELTS Academic gồm những phần nào?')}</summary>
 <p>${t('Listening takes about 30 minutes. Reading and Writing take 60 minutes each. Speaking with an examiner takes 11–14 minutes.','Phần Nghe kéo dài khoảng 30 phút. Bạn có 60 phút cho phần Đọc và 60 phút cho phần Viết. Phần Nói với giám khảo kéo dài 11–14 phút.')}</p>
 <p>${t('In Reading, use the same 60 minutes for all three sections, including checking your answers. Each of the 40 questions is worth one mark. Atlas practice cannot predict an official band.','Ở phần Đọc, bạn có tổng cộng 60 phút để trả lời 40 câu trong 3 phần và soát lại bài. Mỗi câu đúng được 1 điểm trước khi quy đổi sang thang điểm IELTS. Kết quả luyện tập trên Atlas không dự đoán điểm thi.')}</p></details>`;
}
