// Presentation only. Preserve original units, answer keys and saved turns.
const passage='The library opens at nine on weekdays.';
const claim='The library opens at nine every day.';
export const spokenModel = unit => unit.id==='ielts-intro'
 ? passage+' '+claim
 : Array.isArray(unit.example)?unit.example[0]:unit.example;

// Vietnamese coaching sits beside the preserved editions. Only the first
// question in each lesson shows the clue. Keep it specific to that prompt.
const coaching = {
 'zero-hello':[
  'Khi gặp ai đó, bạn có thể chào bằng “Hi!” hoặc “Hello!” Để giới thiệu mình, nói “I am” hoặc “I’m” rồi thêm tên của bạn. Khi ra về, nói “Goodbye!”',
  'Đọc “I’m Bo” theo cách đầy đủ. Sau “I” là từ nào?'
 ],
 'zero-badge':[
  'Tên trên thẻ có thể viết hoa tất cả các chữ cái. Đọc từ trái sang phải và ghép từng cặp chữ hoa, chữ thường như A với a, N với n. Nhớ kiểm tra cả chữ cuối.',
  'Tên An có hai chữ cái. Khi viết hoa, chữ n trông thế nào?'
 ],
 'zero-question':[
  '“Are you An?” nghĩa là “Bạn là An à?” Người hỏi dùng “you” để gọi bạn. Khi trả lời, bạn nói “I am An.” (Mình là An). Hãy nhìn cả dấu câu ở cuối mỗi câu.',
  'Người nói muốn biết bạn có phải là Bo không. Cuối câu hỏi cần dấu gì?'
 ],
 'zero-names':[
  'Chưa biết tên bạn mới, hãy hỏi “What’s your name?” (Bạn tên gì?). Đã nghe tên nhưng muốn hỏi lại, bạn có thể nói “Are you May?” (Bạn là May phải không?). Trả lời “Yes” nếu đúng, “No” nếu sai.',
  'Tên sau “I’m” có giống tên trong câu hỏi không?'
 ],
 'zero-people':[
  'Dùng “I’m…” để nói về mình và “This is…” để giới thiệu người bên cạnh. Thử giới thiệu một giáo viên (teacher), một học sinh (student) hoặc một người bạn (friend).',
  'Sam làm công việc gì? Tìm từ cùng bắt đầu bằng “teach” như “teaches”.'
 ],
 'zero-this':[
  'Tìm một quyển sách (book), một cây bút (pen) và một chiếc túi (bag). Chỉ vào từng món rồi nói “This is a…” (Đây là một…) kèm tên món đồ.',
  '“Write” là viết. Bạn cầm gì trên tay khi viết?'
 ],
 'zero-one':[
  'Vừa đếm vừa chỉ vào từng món đồ. “One” là một, “two” là hai, “three” là ba. Với các từ trong bài, hãy thêm chữ s khi có từ hai món trở lên. Thử đọc “one book, two books”.',
  'Có hai cây bút. Cuối từ chỉ cây bút cần thêm chữ gì?'
 ],
 'zero-mine':[
  'Cầm túi của mình và nói “my bag” (túi của mình). Chỉ vào túi của người đối diện và nói “your bag” (túi của bạn). Khi đổi vai, hãy nhớ “my” luôn chỉ đồ của người đang nói.',
  'Ai vừa nói “my book”? Quyển sách là của người đó.'
 ],
 'zero-have':[
  'So sánh “I have a pen” (Mình có bút) với “I don’t have a pen” (Mình không có bút). “Don’t” làm đổi hẳn nghĩa của câu. Gặp “only”, hãy xem người nói chỉ có những gì.',
  'Đọc lại câu đầu. Người nói có túi hay không có túi?'
 ],
 'zero-need':[
  '“I have…” cho biết bạn đã có gì. “I need…” cho biết bạn còn cần gì. Thử nghĩ xem bạn cần món đồ nào để đọc (read), món nào để viết (write).',
  'Bạn đã có sách. Muốn viết, bạn còn thiếu gì?'
 ],
 'zero-please':[
  'Muốn xin một món đồ, hãy nói “Can I have…” rồi thêm tên món đồ và “please?” Thử với “a pen” (một cây bút) hoặc “a book” (một quyển sách). Khi nhận đồ, bạn nói “Thank you!”',
  'Bạn đang hỏi xin bút. Thêm từ nào ở cuối câu để lời đề nghị lịch sự hơn?'
 ],
 'zero-again':[
  'Nghe chưa rõ, hãy hỏi “Sorry, could you say that again?” (Bạn nhắc lại giúp mình được không?). Muốn nghe chậm hơn, nói “More slowly, please.” Nếu vừa nghe một cái tên, bạn có thể đọc lại và lên giọng ở cuối để hỏi xem mình nghe đúng chưa.',
  'Từ nào có nghĩa là “thêm một lần nữa”?'
 ],
 'zero-spell':[
  'Khi nghe một cái tên mà chưa biết cách viết, hãy hỏi “How do you spell that?” (Bạn đánh vần giúp mình nhé?). Ghi từng chữ cái theo thứ tự bạn nghe, rồi đọc lại cả tên.',
  'Chữ đầu là L. Chữ nào đứng giữa L và N?'
 ],
 'kids-colour':[
  'Con vẽ một quả bóng đỏ và một cánh diều xanh nhé. Nói màu trước, tên đồ chơi sau. Thử đọc “red ball”, “blue kite” rồi đổi màu hai món xem sao!',
  'Quả bóng màu gì nhỉ? Con nói màu đó trước từ “ball” nhé.'
 ],
 'kids-shapes':[
  'Con dùng ngón tay vẽ một vòng tròn (circle) trong không khí. Thử vẽ hình tam giác (triangle) có ba cạnh, rồi vẽ hình vuông (square) có bốn cạnh bằng nhau và bốn góc vuông.',
  'Con thử vẽ ba nét thẳng nối nhau để khép kín một hình. Đó là hình gì?'
 ],
 'kids-actions':[
  'Con rủ người lớn chơi cùng nhé. Nghe “Clap!” thì vỗ tay, “Wave!” thì vẫy tay, “Freeze!” thì đứng im như tượng. Đến lượt con hô cho người lớn làm theo!',
  'Con thử làm cho hai bàn tay phát ra tiếng. Đó là động tác nào?'
 ],
 'kids-count':[
  'Con vẽ một ngôi sao và nói “one star”. Vẽ thêm một ngôi sao rồi đếm “two stars”. Thêm một ngôi sao nữa là “three stars”. Từ hai ngôi sao trở lên, con nhớ thêm chữ s nhé.',
  'Giơ hai ngón tay lên và nói “two”. Sau đó con đọc “star” hay “stars”?'
 ],
 'kids-likes':[
  'Con vẽ mặt cười cạnh món đồ chơi mình thích. Nói “I like…” rồi thêm tên món đồ ấy. Muốn nói mình không thích món nào, con dùng “I don’t like…”. Giờ con thử đoán xem Nim thích gì nhé.',
  'Con tìm con vật đứng ngay sau “I like” nhé.'
 ],
 'kids-this':[
  'Đặt một món đồ chơi cạnh con và một món ở xa. Chỉ vào món ở gần, nói “this” (cái này). Chỉ vào món ở xa, nói “that” (cái kia). Đổi chỗ với bạn rồi thử lại nhé.',
  'Quả bóng nằm ngay trong tay con. Nó ở gần hay ở xa?'
 ],
 'kids-hide':[
  'Con lấy một chiếc hộp có nắp và giấu đồ chơi ở ba chỗ. Để trong hộp thì nói “in”, để trên nắp thì nói “on”, để dưới hộp thì nói “under”.',
  '“Inside” nghĩa là ở bên trong. Con nhìn hai chữ cái đầu của từ này nhé.'
 ],
 'kids-steps':[
  'Con nghe từng bước rồi vẽ theo nhé. “First” là việc con làm đầu tiên, “then” là việc con làm tiếp theo, “last” là việc con làm cuối cùng.',
  'Con nhìn ngay sau từ “First”. Mình vẽ hình gì trước nhỉ?'
 ],
 'kids-clues':[
  'Con vẽ hai món đồ chơi rồi rủ bạn đoán một món. Cho bạn biết màu và chỗ con đặt món đó. Gặp “and” (và), con nhớ kiểm tra cả hai điều nhé.',
  'Cả hai món đều màu xanh. Món nào nằm trong hộp?'
 ],
 'kids-pair':[
  'Con giơ một tay, rồi giơ tay còn lại lên. “The other” là chiếc còn lại trong một cặp. Giờ con vẫy cả hai tay và nói “both hands” nhé!',
  'Nim có hai cánh diều. Con giơ ngón tay đếm xem “both” là mấy chiếc.'
 ],
 'everyday-menu':[
  'Trên thực đơn, “comes with” và “includes” cho biết giá món ăn đã bao gồm những gì. Nếu thấy “extra” hoặc “add … for”, hãy xem bạn cần trả thêm bao nhiêu.',
  'Món nào đứng ngay sau “includes”? Món nào phải trả thêm tiền?'
 ],
 'everyday-order':[
  'Muốn đổi món, nói món bạn muốn lấy, thêm “instead of” rồi nói món bạn muốn đổi đi. “With” nghĩa là có kèm, “without” nghĩa là không kèm.',
  'Đồ uống bạn muốn lấy đứng ở phía nào của “instead of”?'
 ],
 'everyday-correct':[
  'Khi nhân viên đọc lại đơn, hãy kiểm tra số lượng, tên món và cỡ. Nếu có chỗ nhầm, bắt đầu bằng “Sorry, I asked for…” rồi nhắc lại đúng phần cần sửa.',
  'Bạn gọi mấy cốc? Nhân viên vừa nhắc lại mấy cốc?'
 ],
 'everyday-portion':[
  'Đếm số người trước khi gọi món. “One each” nghĩa là mỗi người một phần. “One to share” nghĩa là cả nhóm dùng chung một phần. Thử nhắc lại tổng số phần cho nhân viên.',
  'Có mấy người gọi nước ép? Mỗi người muốn một cốc.'
 ],
 'travel-route':[
  'Tìm ga bạn muốn xuống trong danh sách sau “calling at”. Đó là các ga tàu sẽ dừng. Sau “to” thường là ga cuối. “Passing through” chỉ cho biết tàu đi qua một nơi.',
  'Bạn cần xuống trước khi đến Elm. Ga nào nằm sau “calling at”?'
 ],
 'travel-board':[
  'Tìm mã chuyến trên bảng giờ rồi đọc đúng dòng đó. “Due” thường là giờ theo lịch, “expected” là giờ dự kiến mới nhất. “Cancelled” nghĩa là chuyến đã bị hủy.',
  'Bạn cần giờ mới nhất của chuyến số 8. Tìm giờ ghi bên cạnh “expected”.'
 ],
 'travel-transfer':[
  'Tìm giờ ngừng nhận khách ở mục “boarding closes” hoặc “last entry”. Tính lùi cả thời gian đi bộ để biết khi nào cần xuất phát. Hỏi đường bằng “How do I get to…?” và hỏi thời gian đi bộ bằng “How long does it take to walk to…?”',
  'Bạn phải lên tàu trước khi tàu chạy. Mốc nào cho biết giờ đóng cửa lên tàu?'
 ],
 'travel-help':[
  'Nói điểm đến trước, rồi chọn cách hỏi. “What time” hỏi mấy giờ, “How long” hỏi mất bao lâu, “How often” hỏi bao lâu có một chuyến. Khi nghe giờ, nhớ kiểm tra đó là giờ đi hay giờ đến.',
  'Câu trả lời nào cho biết khoảng cách giữa hai chuyến xe liên tiếp?'
 ],
 'business-quotes':[
  'Đọc kỹ cách tính phí trước khi so giá. “Each” và “per unit” là giá cho một sản phẩm. “Flat fee” là khoản phí cố định cho dịch vụ ghi trong báo giá. Tính tổng cho cùng một số lượng, kể cả phí giao hàng.',
  '“Per order” tính phí cho từng hộp hay cho cả đơn hàng?'
 ],
 'business-terms':[
  'Đối chiếu số lượng bạn định đặt với điều kiện sau “at least” (ít nhất) hoặc “over” (hơn). “Provided that” nghĩa là “với điều kiện là”. Muốn thương lượng, thử hỏi “Would you consider … if we …?”',
  'Nếu đặt vừa đủ 30 chỗ, bạn có đạt mức “ít nhất 30” không?'
 ],
 'business-confirm':[
  '“Dispatch” là lúc người bán gửi hàng đi. “Delivery” là lúc hàng đến tay người nhận. Để nêu hạn nhận hàng, dùng “by” kèm ngày. Xem kỹ người bán đang ước tính hay cam kết ngày giao.',
  'Ngày 5 tháng 5, kiện hàng vừa rời kho hay đã đến tay người mua?'
 ],
 'business-revise':[
  'Nhắc lại điều khoản hiện tại, đề nghị đổi một điểm rồi nói rõ bạn có thể làm gì để đổi lại. Dùng “Would you…?” khi còn thương lượng. Chỉ dùng “As agreed” khi hai bên đã thống nhất.',
  'Đọc phần sau “if”. Khách hàng phải làm gì để được miễn phí?'
 ],
 'it-symptom':[
  'Kể lại bạn vừa làm gì, dùng thiết bị nào và màn hình hiện dòng chữ gì. Nếu muốn đoán nguyên nhân, hãy viết thành câu riêng và dùng “might” (có thể).',
  'Câu nào chép đúng dòng chữ máy in hiển thị mà chưa đoán nguyên nhân?'
 ],
 'it-scope':[
  'Mỗi lần thử, chỉ thay đổi một yếu tố. Chẳng hạn, mở một tệp khác trên cùng máy để xem lỗi có lặp lại không. Bạn có thể hỏi “Does this also happen with…?”',
  'Bạn cần thử tệp khác. Có nên đổi cả máy tính trong lần thử này không?'
 ],
 'it-guide':[
  'Bắt đầu bằng động từ chỉ thao tác và ghi đúng tên nút. Nói rõ người dùng sẽ thấy gì sau đó. Dùng “if” để hướng dẫn cách xử lý nếu kết quả khác dự kiến. Khi có nhiều nút, hãy gọi tên từng nút.',
  'So từng chữ trong lời hướng dẫn với tên nút “Show details”.'
 ],
 'it-reply':[
  'Mỗi bước chỉ yêu cầu người dùng làm một việc. Gọi đúng tên nút và mô tả kết quả để họ kiểm tra. Nếu cần, hỏi “Do you see…?” Chờ người dùng xác nhận đã làm được việc họ cần rồi mới đóng yêu cầu.',
  'Câu nào chỉ rõ một thao tác với mục “Show captions”?'
 ],
 'software-spec':[
  'Ghi lại trước khi thao tác có gì, người dùng làm gì và sau đó phải thấy gì. “Up to” tính cả mức tối đa. Nếu yêu cầu chưa nói điều gì xảy ra khi vượt mức, hãy hỏi lại.',
  'Số thẻ nhiều nhất mà “up to five tags” cho phép là bao nhiêu?'
 ],
 'software-report':[
  'Mô tả cách để người khác gặp lại lỗi. Nêu điều kiện ban đầu, liệt kê từng bước, rồi so kết quả thực tế với yêu cầu. Nếu đã thử nhiều lần, ghi rõ bao nhiêu lần gặp lỗi.',
  'Lỗi chỉ xảy ra với loại bản nháp nào? Kiểm tra xem bước đầu đã có bản nháp đó chưa.'
 ],
 'software-decision':[
  'Nêu điều nhóm ưu tiên, đề xuất cách làm rồi dùng “because” để giải thích lý do. Dùng “at the cost of” để nêu điều phải đánh đổi và “may” nếu bạn chưa chắc về tác động.',
  'Khi mất mạng, nhóm vẫn muốn làm được việc gì?'
 ],
 'software-accept':[
  'Thử hai trường hợp sát giới hạn. Lần đầu, thêm vừa đủ số mục được phép. Lần sau, thử thêm một mục nữa. Phân biệt kết quả bắt buộc với những chi tiết như thông báo hay bố cục mà yêu cầu chưa quy định.',
  'Đã có hai danh sách. Thêm một danh sách thì tổng số có vượt mức cho phép chưa?'
 ],
 'interviews-ad':[
  'Đọc tin tuyển dụng và đánh dấu “must”, “required”, “essential”. Đó là những yêu cầu bắt buộc. “Desirable” và “an advantage” thường là điểm cộng. Với mỗi yêu cầu, thử nhớ lại một lần bạn đã làm việc đó.',
  'Chi tiết nào đi cùng từ “essential”?'
 ],
 'interviews-action':[
  'Thử kể theo cách STAR. Giới thiệu bối cảnh và nhiệm vụ, kể việc bạn đã làm rồi nêu kết quả. Dùng “I” cho phần mình làm và “we” cho thành quả chung. Nếu thiếu số liệu, hãy mô tả thay đổi bạn quan sát được.',
  'Câu nào có động từ cho biết chính người kể đã làm gì?'
 ],
 'interviews-hypothesis':[
  '“Tell me about a time…” mời bạn kể một việc đã xảy ra. “What would you do if…?” hỏi bạn sẽ xử lý một tình huống giả định ra sao. Với câu hỏi thứ hai, nêu bước đầu rồi dùng “so that” để giải thích mục đích.',
  'Người phỏng vấn muốn nghe một lần bạn đã đổi kế hoạch hay một cách bạn có thể làm?'
 ],
 'interviews-reflect':[
  'Nêu khó khăn, kể điều bạn đã thay đổi và cho một ví dụ ở lần làm việc tiếp theo. Chẳng hạn, nếu nói “I’m organised”, hãy kể thói quen mới giúp bạn sắp xếp công việc ra sao.',
  'Từ “afterwards” hỏi về lúc nào? Tìm việc người kể đã thay đổi sau lần đó.'
 ],
 'work-request':[
  'Sau “Could you…?”, nói rõ người nhận cần làm gì, với tài liệu nào và trước lúc nào. Thêm một lý do ngắn để họ biết việc gấp đến đâu. Nếu có hạn cụ thể, ghi giờ thay cho “soon”.',
  'Câu nào cho đồng nghiệp biết chính xác phần cần kiểm tra?'
 ],
 'work-clash':[
  'Cảm ơn người mời, nói ngắn gọn vì sao bạn bận rồi đề xuất giờ khác. Hỏi “Would … work for you?” (Giờ đó có tiện cho bạn không?). Chờ họ trả lời trước khi chốt lịch.',
  'Đánh dấu khoảng từ 9 giờ đến 10 giờ. Khung giờ nào nằm ngoài khoảng này?'
 ],
 'work-recap':[
  'Tìm “we agreed” và “I’ll” để biết ai đã nhận làm việc gì. Ghi lại người phụ trách, việc cần làm và hạn hoàn thành. Để riêng các ý còn đang cân nhắc, chẳng hạn đề xuất dùng “could”.',
  'Ai nói “I’ll”? Người đó đã nhận làm việc gì?'
 ],
 'work-decline':[
  'Cho người nhờ biết bạn đã hiểu yêu cầu. Dùng “I can’t … by …” để nói rõ việc bạn khó làm kịp. Đề nghị làm trước một phần hoặc xin thêm thời gian. Hỏi xem cách nào tiện cho họ.',
  'Bạn chỉ còn 10 phút. Trong thời gian đó, bạn có thể làm xong phần nào?'
 ],
 'academic-scope':[
  'Xác định ai được mời và ai thực sự trả lời khảo sát. “Respondents” là những người đã trả lời. Dùng “among” để nói rõ kết quả áp dụng cho nhóm nào. Nhớ kiểm tra cả địa điểm và thời gian khảo sát.',
  'Số nào đi với “invited”? Số nào đi với “replied”?'
 ],
 'academic-causality':[
  '“After” cho biết việc nào xảy ra sau. “Because of” khẳng định nguyên nhân. Trước khi dùng “because of”, hãy xem còn yếu tố nào khác có thể giải thích sự thay đổi hay không.',
  'Hai việc xảy ra cùng tuần. Câu nào kể lại điều đó mà chưa khẳng định việc này gây ra việc kia?'
 ],
 'academic-synthesis':[
  'Xem mỗi nguồn đếm gì. Một người có thể ghé nhiều lần nên số lượt ghé và số người ghé có thể khác nhau. Dùng “while” để so hai kết quả. Dùng “both” khi cả hai nguồn cùng cho thấy một điều.',
  'Một khách có thể mua nhiều vé. Bạn cần đếm số khách hay số vé?'
 ],
 'academic-rates':[
  'Chia số trường hợp cần đếm cho tổng số người trong nhóm. Muốn đổi sang phần trăm, nhân kết quả với 100. Khi so hai tỉ lệ phần trăm, lấy hiệu để biết chênh lệch bao nhiêu điểm phần trăm. Muốn biết mức thay đổi tương đối, chia hiệu cho tỉ lệ ban đầu.',
  'Trong số những người được mời, bao nhiêu người đã trả lời? Lấy số người trả lời chia cho số người được mời.'
 ],
 'advanced-reservations':[
  'Đọc đến cuối câu vì người viết có thể khen trước, góp ý sau. “Leaves something to be desired” là cách nói nhẹ rằng có điểm chưa đạt. Đọc các chi tiết xung quanh để tìm đúng điểm ấy.',
  'Sau “though”, tác giả nhận xét về giải pháp hay chi phí?'
 ],
 'advanced-scope':[
  'Xem từ phủ định làm thay đổi ý nào. “Not all” nghĩa là có ít nhất một ngoại lệ. “Not necessarily” nghĩa là chưa chắc. “No longer” nghĩa là trước đây có, bây giờ thì không còn.',
  'Nếu chỉ một thành viên vắng mặt, câu “Not all members attended” có đúng không?'
 ],
 'advanced-attribution':[
  'Với câu trích lời nhiều người, tìm xem ai nói gì trước khi tóm tắt. “Concedes” là miễn cưỡng thừa nhận, “disputes” là phản bác, “speculates” là phỏng đoán.',
  'Ai đang phỏng đoán? Tìm người đứng ngay trước “speculates”.'
 ],
 'advanced-voices':[
  'Ghi tên người đưa ra từng nhận định, rồi tách lời trích dẫn khỏi ý kiến của biên tập viên. Khi đổi động từ tường thuật, kiểm tra xem từ mới có khiến người đọc tưởng bạn đồng tình hoặc đã xác minh điều đó không.',
  'Ai nói việc cắt giảm chỉ là tạm thời? Ai phản đối ý kiến ấy?'
 ],
 'ielts-intro':[
  'Đọc nhận định rồi tìm câu liên quan trong bài. So sánh từng chi tiết, nhất là thời gian và số lượng. Trong ví dụ này, bạn có biết thư viện mở lúc mấy giờ vào cuối tuần không?',
  'Hoạt động nào đòi hỏi bạn đọc một đoạn văn để tìm câu trả lời?'
 ],
 'ielts-claims':[
  'Đối chiếu nhận định với bài đọc. Nếu bài xác nhận điều đó, chọn True. Nếu bài nói điều ngược lại, chọn False. Nếu chưa đủ thông tin để kết luận, chọn Not Given. Mỗi lần bạn sẽ luyện phân biệt hai đáp án dễ nhầm.',
  'Chú ý từ “every”. Liệu có chiếc vé nào là ngoại lệ không?'
 ],
 'ielts-notes':[
  'Đọc yêu cầu trước để biết được điền mấy từ và phải lấy từ ở đâu. Với yêu cầu ONE WORD, hãy tìm đúng một từ trong bài. Đọc lại cả dòng để kiểm tra chính tả và xem cần dùng số ít hay số nhiều.',
  'Hạt được bọc bằng gì? Đề chỉ cho phép điền một từ.'
 ],
 'ielts-headings':[
  'Đọc hết đoạn rồi tự đặt một tiêu đề ngắn. Đối chiếu với từng phương án. Tiêu đề nào giải thích được cả đoạn, kể cả câu cuối? Đề thường cho dư tiêu đề. Mỗi tiêu đề chỉ dùng một lần.',
  'Những người được nhắc đến sử dụng cầu tàu như thế nào? Tìm điểm chung giữa các ví dụ.'
 ],
 'ielts-information':[
  'Xác định đề hỏi lý do, ví dụ hay một điểm khác biệt. Đọc lướt để tìm đoạn có liên quan, rồi đọc kỹ cả câu để kiểm tra. Chỉ chọn lại một đoạn nếu đề cho phép.',
  'Một đoạn nêu hạn chót, đoạn kia giải thích vì sao công việc bị chậm. Đề hỏi điều nào?'
 ],
 'ielts-views':[
  'Tách lời tác giả khỏi ý kiến được trích dẫn. Nếu tác giả đồng tình với nhận định, chọn Yes. Nếu tác giả phản đối, chọn No. Nếu chưa rõ tác giả nghĩ gì, chọn Not Given. Mỗi câu luyện ở đây có hai lựa chọn.',
  'Câu nào nêu mong muốn của người buôn bán? Câu nào bắt đầu bằng “I” và cho biết ý của tác giả?'
 ],
 'ielts-choice':[
  'Xem đề yêu cầu chọn mấy đáp án. Chú ý từ để hỏi như “why” hoặc “when”. Thử trả lời bằng lời của bạn trước khi đọc các lựa chọn. Một chi tiết có thật vẫn có thể không trả lời đúng câu hỏi.',
  'Bảo tàng giảm giá để làm gì? Phân biệt việc họ làm với mục đích của việc đó.'
 ],
 'ielts-listening':[
  'Bài thi Nghe có bốn phần, mỗi phần mười câu. Bạn thường chỉ nghe một lần. Ở bài này, hãy đọc lời thoại để tập nhận ra lúc người nói sửa ý. Khi nghe, chú ý những cụm như “sorry” và “I meant”.',
  '“Sorry, I meant…” báo hiệu người nói vừa sửa lời. Họ nói số phòng nào sau cụm đó?'
 ],
 'ielts-writing':[
  'Với Task 1, hãy nhìn toàn bộ biểu đồ và tóm tắt xu hướng chính trước khi chọn số liệu minh họa. Bạn có thể dành khoảng 20 phút cho Task 1 (ít nhất 150 từ) và 40 phút cho Task 2 (ít nhất 250 từ). Task 2 có số điểm gấp đôi Task 1.',
  'So sánh số liệu đầu kỳ và cuối kỳ. Biểu đồ có cho biết vì sao chúng thay đổi không?'
 ],
 'ielts-speaking':[
  'Bạn sẽ nói về chủ đề quen thuộc, trình bày một chủ đề rồi thảo luận sâu hơn với giám khảo. Bắt đầu bằng một câu trả lời trực tiếp. Nói thêm lý do hoặc kể một việc cụ thể. Thử nói thành tiếng trước khi chọn. Atlas chỉ kiểm tra cách triển khai ý.',
  'Câu nào giải thích vì sao bạn thích một thư viện yên tĩnh?'
 ],
 'ielts-scope':[
  'Khi câu hỏi nói về sự việc, dùng True, False hoặc Not Given. Khi câu hỏi nói về quan điểm tác giả, dùng Yes, No hoặc Not Given. Kiểm tra xem hai câu có nói về cùng một nhóm người, cùng thời điểm và cùng người phát biểu không.',
  'So sánh “every” với “one”. Nhận định nói về cửa hàng nào và có thuộc nhóm đã khảo sát không?'
 ],
 'toeic-intro':[
  'TOEIC Listening & Reading kiểm tra cách bạn dùng tiếng Anh trong công việc. Mỗi phần có 100 câu trắc nghiệm. Bạn có 45 phút để nghe và trả lời câu hỏi về tranh, lời hỏi đáp, hội thoại và bài nói. Trong 75 phút của phần Đọc, bạn sẽ hoàn thành câu (Phần 5), điền vào đoạn văn (Phần 6) và đọc hiểu (Phần 7).',
  'Đề cho một câu riêng lẻ hay một đoạn văn có chỗ trống? Dựa vào đó để chọn phần cần luyện.'
 ],
 'toeic-sentences':[
  'Đọc hết câu rồi so các lựa chọn. Nếu chúng cùng gốc, xem chỗ trống cần từ loại nào hoặc động từ chia ở thì nào. Nếu chúng cùng dạng, thử từng từ trong cả cụm. Ở đây bạn tập chọn giữa hai đáp án trước khi làm câu có bốn lựa chọn.',
  'Chỗ trống nằm trước “checked”. Từ nào mô tả cách kỹ thuật viên kiểm tra dây cáp?'
 ],
 'toeic-texts':[
  'Đọc lướt để biết người viết muốn thông báo điều gì. Chỗ trống có thể cần một từ, một cụm hoặc cả câu. Đọc thêm câu sau. Gặp “these”, hãy tìm những thứ vừa được nhắc đến. Gặp “instead”, hãy xem điều gì được thay thế.',
  '“These” chỉ nhiều thứ. Người đăng ký cần mang những gì đến quầy lễ tân?'
 ],
 'toeic-single':[
  'Tìm người gửi, người nhận và việc người nhận cần làm. Khi thấy một ngày tháng, đọc cả cụm đi kèm. Ngày cuối được đăng ký có thể sớm hơn ngày diễn ra sự kiện.',
  'Đề hỏi hạn đăng ký. Ngày nào đi với “Register by”?'
 ],
 'toeic-linked':[
  'Tìm chi tiết chung giữa các tài liệu, chẳng hạn mã đơn hàng, tên khách hoặc ngày đặt. Đọc quy định ở tài liệu này rồi áp dụng cho trường hợp ở tài liệu kia. Nếu có thư mới, kiểm tra chi tiết nào đã đổi.',
  'Nhóm của Chen có sáu người. Dòng nào trong bảng giá áp dụng cho nhóm này?'
 ],
 'toeic-listening':[
  'Ở bài này, bạn đọc lời thoại để tập chọn câu đáp trước khi luyện nghe. Tìm xem người nói thực sự muốn biết gì. Câu đáp có thể trả lời gián tiếp. Đừng vội chọn chỉ vì bạn thấy một từ giống trong câu hỏi.',
  '“When” hỏi về thời điểm. Lời đáp nào cho biết khi nào thư đến?'
 ],
 'toeic-update':[
  'Ở Phần 7, hãy ghép các tài liệu theo mã đặt chỗ hoặc mã đơn hàng. Đọc tin mới nhất để xem ai bị ảnh hưởng và chi tiết nào thay đổi. Chỉ dùng thông tin cũ khi thông tin đó vẫn còn đúng.',
  'Tin mới nhắc đến mã 8A hay 8B? So mã trước khi chọn phòng.'
 ],
 'toefl-intro':[
  'TOEFL iBT kiểm tra tiếng Anh dùng trong học tập. Bạn làm bài trên máy tính tại trung tâm hoặc ở nhà có giám sát. Từ 21/01/2026, độ khó của phần Đọc và Nghe có thể thay đổi theo từng chặng. Theo ETS, thời gian dự kiến cho phần Đọc là 30 phút, Nghe 29 phút, Viết 23 phút và Nói 8 phút. Hãy dành khoảng hai giờ cho cả buổi thi.',
  '“Read in Daily Life” yêu cầu đọc những gì bạn có thể gặp hằng ngày. Sinh viên thường nhận được loại tin nào?'
 ],
 'toefl-daily':[
  'Đọc thông báo và tìm ba điều. Ai nhận tin? Có gì thay đổi? Họ cần làm gì tiếp theo? Nếu gặp “if you booked online”, hãy kiểm tra xem yêu cầu đó có áp dụng cho người đặt trực tiếp không.',
  '“Only” giới hạn những ai phải tham dự. Tên nhóm nào đứng ngay sau từ này?'
 ],
 'toefl-letters':[
  'Đọc cả câu để đoán từ đầy đủ. Giữ nguyên những chữ đã cho và chỉ điền phần còn thiếu. Trong bài này, mỗi gạch dưới ứng với một chữ cái. Ghép lại rồi đọc cả câu xem có hợp nghĩa không.',
  'Sau “three” cần danh từ số ít hay số nhiều? Thử ghép mỗi đáp án vào “plan”.'
 ],
 'toefl-passage':[
  'Tìm điều nhóm nghiên cứu muốn biết. Họ đã làm gì để kiểm tra và thu được kết quả nào? Chọn kết luận có thể rút ra từ chính kết quả đó, kể cả khi bạn chưa quen với chủ đề.',
  'Sau khi đặt thêm ghế, nhóm nghiên cứu đã đếm gì?'
 ],
 'toefl-listening':[
  'Phần Nghe có bài chọn lời đáp, hội thoại, thông báo và bài nói học thuật. Ở đây bạn đọc lời thoại để tập nhận ra lúc người nói đưa ví dụ (“for instance”), chuyển sang ý trái ngược (“however”) hoặc nhấn mạnh ý chính (“what matters here”).',
  'Người nói đoán băng sẽ tan lúc nào? Từ nào báo trước kết quả khác với dự đoán?'
 ],
 'toefl-writing':[
  'Phần Viết có bài ghép câu, viết email và tham gia thảo luận học thuật. Ở bài này, hãy tập đặt câu hỏi lịch sự. Sau “Could you tell me when…”, đặt chủ ngữ trước động từ như trong câu kể.',
  'Tìm cách viết đặt “the class” trước động từ. Đầu câu đã có “Could you” để hỏi.'
 ],
 'toefl-discussion':[
  'Đọc câu hỏi của giảng viên và ý kiến của bạn học. Nêu rõ bạn nghĩ gì, rồi thêm một lý do hoặc ví dụ mà người trước chưa nói đến. Nếu nhắc lại ý của họ, nhớ giữ đúng ý ban đầu.',
  'Kai đã nói nên ghi lại bài giảng. Câu nào giải thích ai sẽ được lợi và vì sao?'
 ],
 'toefl-speaking':[
  'Ở phần Listen and Repeat, hãy nhắc lại đúng từng từ bạn nghe được. Ở phần Take an Interview, hãy tự trả lời câu hỏi. Bạn có thể đọc lời thoại, nhìn sang chỗ khác rồi nói thử. Atlas chỉ kiểm tra bạn có chọn đúng cách làm hay không.',
  'So từng từ với câu mẫu. Đặc biệt lưu ý “the”, “a” và số lượng sách.'
 ],
 'toefl-email':[
  'Với dạng Write an Email, đọc kỹ người nhận là ai và đề yêu cầu bạn viết những ý nào. Nói ngắn gọn điều đã xảy ra rồi đề nghị một việc cụ thể. Đọc lại câu hỏi gián tiếp, kiểm tra xem chủ ngữ đã đứng trước động từ chưa.',
  'Nhân viên phụ trách đặt phòng cần biết thông tin nào để sửa ngày cho bạn?'
 ],
 'school-intro':[
  'Trước khi luyện, kiểm tra tên trường, năm thi và môn thi. Đề tuyển sinh và đề thi học sinh giỏi có thể khác nhau. Ví dụ, năm 2026, bài tiếng Anh chung vào lớp 10 Trường THPT Chuyên Ngoại ngữ (FLSS, Hà Nội) gồm 50 câu trắc nghiệm, mỗi câu 0,2 điểm. Thời gian làm bài là 60 phút.',
  'Cùng một trường có cả bài tiếng Anh chung và bài chuyên Anh. Bài nào có 50 câu trắc nghiệm?'
 ],
 'school-forms':[
  'Đọc cả câu rồi xác định chỗ trống cần từ chỉ người, hành động hay đặc điểm. Từ gốc trong ngoặc sẽ giúp bạn tạo từ đó. Kiểm tra xem khi thêm đuôi bạn có phải thay đổi cách viết của từ gốc không.',
  'Ai đã sáng tác ba bài hát? Tìm dạng của “compose” dùng để gọi người làm việc ấy.'
 ],
 'school-formation':[
  'Nếu hai từ cùng gốc đều đúng ngữ pháp, đọc lại câu trước và câu sau để chọn nghĩa. Đặc biệt chú ý “yet” và “although”. Có cần thêm tiền tố để chuyển sang nghĩa phủ định không?',
  'Có ai giải thích được âm thanh đó không? Vậy người ta đã biết nguồn âm thanh chưa?'
 ],
 'school-transforms':[
  'Trước khi viết lại, xác định ý nào phải giữ nguyên. Giữ nguyên dạng của từ khóa nếu đề yêu cầu. Đếm số từ bạn điền rồi kiểm tra xem thứ tự so sánh có bị đảo ngược không.',
  'Vật nào đắt hơn? Khi dùng “MORE”, bạn cần nhắc đến vật nào trước?'
 ],
 'school-lexis':[
  'Thử ghép từng đáp án với các từ đứng sau. Xem động từ đi với ai, với giới từ nào và theo sau là dạng động từ gì. Hai từ gần nghĩa có thể dùng trong hai cấu trúc khác nhau.',
  'Từ nào đi được với “us” rồi đến “to rest”?'
 ],
 'school-cloze':[
  'Ở đề điền từ tự luận, bạn phải tự nghĩ ra từ còn thiếu. Hãy thử làm như vậy trước khi xem hai lựa chọn ở đây. Kiểm tra các cặp từ thường đi cùng nhau, giới từ và phần câu theo sau. Đọc lại cả đoạn để soát nghĩa.',
  '“Either” mở đầu hai lựa chọn. Từ nào thường đi cùng “either” để nối chúng?'
 ],
 'school-editing':[
  'Tìm chủ ngữ chính và động từ. Kiểm tra thì, xem động từ đã khớp với chủ ngữ chưa và đọc lại các từ sau giới từ. Chỉ sửa phần sai rồi đọc cả câu để chắc rằng ý ban đầu vẫn còn nguyên.',
  'Câu này nói về giá hay về những chiếc túi? Tạm bỏ cụm “of these bags” rồi đọc lại.'
 ],
 'school-argument':[
  'Tìm điều người viết muốn bạn tin và lý do họ đưa ra. Thử hỏi “Nếu lý do này đúng, có chắc kết luận cũng đúng không?” Nếu chưa chắc, hãy xem người viết đang ngầm cho rằng điều gì cũng đúng.',
  'Câu nào tả tình hình thư viện? Câu nào đề xuất việc nên làm?'
 ],
 'school-notices':[
  'Xem thông báo đặt ở đâu và dành cho ai. “Only” giới hạn đối tượng. “Must” nghĩa là phải làm, “must not” là không được làm. “Do not have to” nghĩa là bạn có quyền chọn làm hoặc không.',
  'Đọc tên nhóm ngay trước “only”. Ai được vào phòng mỹ thuật?'
 ],
 'specialist-intro':[
  'Đọc quy định của trường bạn định thi. Ví dụ, năm 2026, bài chuyên Anh vào Trường THPT Chuyên Ngoại ngữ (FLSS, Hà Nội) kéo dài 90 phút. Phần trắc nghiệm có 60 câu, tổng cộng 7 điểm. Bài luận chiếm 3 điểm. Điểm môn chuyên được nhân hệ số 2.',
  'Ngoài 60 câu trắc nghiệm, thí sinh còn phải làm phần nào?'
 ],
 'specialist-lexis':[
  'Xem đề hỏi từ gần nghĩa hay trái nghĩa. Thử giải thích từ được hỏi bằng một cụm ngắn rồi thay từng đáp án vào câu. Chọn theo nghĩa của từ trong câu này.',
  'Chỉ hai học sinh làm xong. Chi tiết ấy gợi ý gì về độ khó của bài?'
 ],
 'specialist-transforms':[
  'Xác định quan hệ giữa hai ý. Việc này xảy ra sau việc kia chưa đủ để nói việc kia là nguyên nhân. Để diễn tả kết quả trái dự đoán, dùng “although” trước một mệnh đề hoặc “despite” trước một cụm danh từ hay động từ đuôi -ing. Đọc lại xem còn đủ hai ý ban đầu chưa.',
  'Đường dốc nhưng cả nhóm có đi hết không? Từ nối nào giữ đúng ý của “nonetheless”?'
 ],
 'specialist-cloze':[
  'Đọc câu trước và câu sau chỗ trống. Thử điền từng đáp án rồi xem câu sau đang nhắc lại điều gì hoặc đối lập với ý nào. Loại câu làm mạch văn bị đứt hoặc lặp lại ý đã có.',
  '“Both changes” nhắc đến hai thay đổi. Đáp án nào nêu đủ cả hai?'
 ],
 'specialist-dialogue':[
  'Xem hai người có quan hệ thế nào và người nói muốn người kia làm gì. Đọc thử cả đoạn hội thoại để kiểm tra xem lời đáp có đúng ý, đúng giọng và đủ lịch sự không.',
  'Người nói muốn nhờ bạn giữ cửa. Bạn sẽ đáp thế nào để họ biết bạn sẵn lòng giúp?'
 ],
 'specialist-argument':[
  'Tìm điểm tác giả thừa nhận rồi đọc tiếp để biết họ còn băn khoăn điều gì. “Admittedly” thường mở đầu ý thừa nhận, “even so” báo hiệu chuyển ý, còn “scarcely” nghĩa là “hầu như không”.',
  'Tác giả đồng ý là có nhu cầu. Họ đã tin cách giải quyết này có hiệu quả chưa?'
 ],
 'specialist-essay':[
  'Đếm xem đề yêu cầu trả lời mấy ý. Với mỗi ý, nêu quan điểm, giải thích vì sao rồi đưa ví dụ. Nếu ý đó chỉ đúng trong vài trường hợp, hãy nói rõ. Viết thử một đoạn và nhờ người đọc chỉ ra chỗ họ chưa hiểu.',
  'Lý do nào cho thấy học sinh được lợi gì khi trường cho mượn nhạc cụ?'
 ],
 'specialist-rebuttal':[
  'Nêu rõ lý do thuyết phục nhất của người phản đối và điểm bạn đồng ý với họ. Sau đó, giải thích cách khắc phục bất lợi hoặc thu hẹp đề xuất. Nếu dùng “even so” (dù vậy), hãy viết tiếp lý do bạn vẫn bảo vệ ý kiến của mình.',
  'Gia đình lo chuyến đi quá đắt. Đề xuất nào giúp họ giải quyết trực tiếp vấn đề chi phí?'
 ],
 'zero-project':[
  'Bạn là An, còn Sam là giáo viên. Bạn đã có sách nhưng thiếu bút. Hãy chào thầy cô, giới thiệu tên mình, hỏi xin bút rồi cảm ơn.',
  'Bạn đang đóng vai ai? Đặt tên của mình sau “I’m”.'
 ],
 'kids-project':[
  'Con nhờ người lớn đọc từng câu nhé. Vẽ chiếc hộp trước, rồi nghe xem cần vẽ mấy ngôi sao, quả bóng màu gì và mỗi hình nằm ở đâu.',
  'Mình chỉ tìm những ngôi sao trong hộp. Ở câu đầu, từ nào đứng ngay trước “stars”?'
 ],
 'everyday-project':[
  'Đọc tin nhắn của Jo trước. Jo gọi món gì, muốn đổi gì và sẽ ăn ở đâu? Xem thực đơn rồi kiểm tra cả ba điều trên phiếu gọi món.',
  'Xem dòng “Includes” trước. Hộp giá 7 bảng có sẵn đồ uống gì nếu chưa gọi đổi món?'
 ],
 'travel-project':[
  'Đọc to thông báo rồi đối chiếu mã tàu với vé. Tìm đúng bến phà và tính xem đi bộ từ ga ra bến có kịp giờ ngừng nhận khách không. Nếu trễ, hãy hỏi cách khác để đến bến.',
  'Trên vé ghi mã nào? Chỉ đọc giờ của chuyến tàu có cùng mã.'
 ],
 'business-project':[
  'Xem số lượng cần đặt có đủ để được hưởng đơn giá trong báo giá không. Tính cả phí giao hàng rồi so với ngân sách. Phân biệt ngày gửi với ngày nhận hàng. Khi đặt hàng, nhờ nhà cung cấp xác nhận lại các chi tiết này.',
  'Bay yêu cầu đặt ít nhất bao nhiêu tấm biển mới được tính giá 4 bảng một tấm?'
 ],
 'it-project':[
  'Ghi đúng thông báo người dùng nhìn thấy, rồi ghi riêng kết quả bạn vừa thử. Khi nhờ họ kiểm tra, nói rõ cần mở tệp nào và báo lại điều gì.',
  'Người dùng thấy dòng chữ gì ngay sau khi chọn “Print”?'
 ],
 'software-project':[
  'Đọc giới hạn trong yêu cầu rồi so với kết quả khi thử lưu. Ghi riêng cách hiển thị nhóm đang đề xuất và việc cần làm thêm nếu chọn cách đó.',
  '“Up to four” có cho phép lưu đủ bốn mục không?'
 ],
 'interviews-project':[
  'Bạn là tình nguyện viên trong câu chuyện. Dựa vào đúng những gì đã xảy ra, kể lại khó khăn, việc bạn đã làm và kết quả mà các gia đình nhận được.',
  'Đọc phần sau “Must”. Nhà tuyển dụng muốn biết nhất bạn có thể làm gì?'
 ],
 'work-project':[
  'Xem ai đã nhận việc và ai mới nêu ý tưởng. Chọn lúc bạn rảnh để xem áp phích trước hạn duyệt, rồi hỏi xem mọi người có tiện không. Chờ xác nhận trước khi giao việc cho người thiết kế.',
  'Xem mục “Your calendar”. Lúc 10 giờ sáng thứ Ba, bạn đang bận việc gì?'
 ],
 'academic-project':[
  'Kiểm tra xem sổ thư viện đếm lượt vào cửa hay số người. Với khảo sát, xem có bao nhiêu người trả lời trước khi tính tỉ lệ. Nêu kết quả từ từng nguồn rồi thử tìm thêm một lý do khiến số lượt vào cửa thay đổi.',
  'Nếu một sinh viên vào thư viện hai lần, sổ ghi nhận mấy lượt?'
 ],
 'advanced-project':[
  'Ghi rõ những khu vực đã khảo sát rồi tóm tắt riêng ý kiến từng người. Một người có thể chấp nhận số liệu mà vẫn chưa đồng ý mở rộng bến. Đọc lại tiêu đề để xem lời phỏng đoán có vô tình thành lời khẳng định không.',
  'Chủ tọa nói khu vực nào chưa được kiểm tra?'
 ],
 'context':[
  'Đọc câu để biết nhân vật đang ở đâu và làm gì. Thử thay từng nghĩa của từ vào câu. Nghĩa quen thuộc nhất với bạn có hợp với tình huống này không?',
  'Bạn dùng bút chì để làm gì? Hình dung thứ bạn vừa vẽ trên giấy.'
 ],
 'meaning':[
  'So sánh xem ai làm gì trong mỗi câu. Sau đó kiểm tra những từ dễ bỏ sót như “only” (chỉ), “still” (vẫn) hay “may” (có thể, được phép). Chỉ một từ cũng có thể làm đổi nghĩa.',
  'Sau khi Mia cho mượn, ai đang cầm chìa khóa?'
 ],
 'scan':[
  'Xác định trước bạn cần tìm giờ, địa điểm hay tên người. Tìm nhanh từ khóa rồi đọc cả cụm đi kèm. Ví dụ, giờ lên máy bay và giờ máy bay cất cánh có thể nằm cạnh nhau.',
  'Hồ bơi có hai khung giờ. Tìm “Sat” (thứ Bảy) rồi đọc giờ mở cửa ở dòng đó.'
 ],
 'clause':[
  'Thử che phần bắt đầu bằng “who”, “which” hoặc “although”. Đọc phần còn lại để tìm ai làm gì. Ghép phần vừa che vào và xem nó bổ sung ý nào.',
  'Tạm che “who found the shells”. Phần còn lại cho biết ai đã cười?'
 ],
 'form':[
  'Đọc cả hai phía của chỗ trống. Bạn cần gọi tên một người, tả một vật hay nói về một hành động? Chọn từ loại phù hợp rồi kiểm tra lại nghĩa của cả câu.',
  'Bạn cần một từ miêu tả “path”. Từ nào cho biết con đường đó thế nào?'
 ],
 'evidence':[
  'So người, hành động và thời điểm trong nhận định với bài đọc. Tìm chi tiết xác nhận hoặc bác bỏ nhận định. Nếu đọc xong mà cả hai khả năng vẫn có thể xảy ra, bạn còn thiếu thông tin để kết luận.',
  'Lịch chỉ nêu giờ xe chạy vào ngày nào? Nhận định có nói về đúng ngày ấy không?'
 ],
 'inference':[
  'Ghép hai manh mối trong bài rồi thử giải thích chuyện gì có thể xảy ra. Ưu tiên cách giải thích cần ít phỏng đoán nhất. Nhớ phân biệt điều bạn suy ra với điều bài viết nói rõ.',
  'Sam vừa mời ai đó uống trà rồi lấy hai chiếc cốc. Sam đang chuẩn bị cho việc gì?'
 ],
 'gist':[
  'Đọc lướt cả đoạn rồi tự đặt tiêu đề. Nếu một chi tiết rất nổi bật, hãy thử bỏ chi tiết đó đi. Các câu còn lại có cùng nói về một ý không?',
  'In hai mặt, dùng lại phong bì và gửi vé qua email đều giúp tiết kiệm thứ gì?'
 ],
 'tone':[
  'Xem ai đang nói rồi tìm từ thể hiện thái độ như “regrettably” (đáng tiếc) hoặc “promising” (đầy hứa hẹn). Đọc cả phần sau lời trích dẫn để xem tác giả có cùng quan điểm với người được trích không.',
  'Ai nói “perfect”? Sau “yet”, từ “me” chỉ người nào?'
 ],
 'cohesion':[
  'Thử thay “this”, “they” hoặc “one” bằng từ ngữ đã xuất hiện trước đó. Đọc lại xem nghĩa và số ít, số nhiều có khớp không. Đôi khi “this” nhắc lại cả một sự việc.',
  'Trong câu này, “they” cùng làm một dự án. Nhóm người nào đã được nhắc đến?'
 ],
 'collocation':[
  'Ghi nhớ cả cụm từ thường đi cùng nhau, chẳng hạn một động từ và danh từ theo sau nó. Đặt một câu mới dùng chính cụm đó. Đọc thành tiếng để lần sau bạn nhớ cả cụm.',
  'Bạn sẽ dùng động từ nào trước “attention” để nhắc ai đó chú ý?'
 ],
 'listen':[
  'Đọc chậm dạng đầy đủ rồi đọc liền dạng rút gọn. Với “’s” hoặc “’d”, xem động từ theo sau để biết người nói đã rút gọn từ nào. Khi luyện nghe, thử nhận ra cả cụm.',
  'Thử đọc chậm “We’re”. Người nói đã ghép “we” với từ nào?'
 ],
 'time':[
  'Chừa vài phút soát bài trước, rồi chia số phút còn lại theo độ dài từng phần. Kiểm tra xem bạn có được quay lại câu trước không rồi mới quyết định bỏ qua câu khó.',
  'Bạn có 16 phút và muốn dành 4 phút để kiểm tra. Còn bao nhiêu phút để làm bài?'
 ],
 'particles':[
  'Thử thay tên đồ vật bằng “it” hoặc “them”. Bạn có thể nói “turn off the light” hoặc “turn the light off”, nhưng với “it” phải nói “turn it off”. Riêng “look after” luôn đi liền nhau, kể cả trong “look after it”.',
  'Thay “the keys” bằng “them”. Với “pick up”, đại từ đứng ở đâu so với hai từ này?'
 ],
 'reference':[
  'Trong lời nói trực tiếp, “I” chỉ người nói, “you” chỉ người nghe. Ở phần kể chuyện, thử thay đại từ bằng từng tên rồi đọc lại. Nếu vẫn có thể hiểu hai cách, hãy viết rõ tên.',
  'Ai đang nói câu trong ngoặc kép? Tìm tên đứng trước “told”.'
 ],
 'register':[
  'Mở lời bằng “Excuse me”. Dùng “Could you…?” khi muốn nhờ người khác làm một việc. Dùng “Could I…?” khi muốn xin phép tự mình làm việc đó. Nói rõ bạn muốn làm gì.',
  'Bạn định tự chụp ảnh hay nhờ người đi đường chụp giúp?'
 ],
 'limits':[
  'Thử thay số vào câu. “At least four” nghĩa là từ 4 trở lên. “Fewer than seven” là dưới 7. Khi gặp “not all”, hãy tìm ít nhất một trường hợp ngoại lệ.',
  'Nếu có đúng sáu phiếu tán thành thì đã đạt mức “at least six” chưa?'
 ],
 'condition':[
  'Thử viết lại câu có “unless” bằng “if … not”. Xem chuyện gì sẽ xảy ra nếu điều kiện không được đáp ứng. Sau đó xét riêng trường hợp ngược lại vì có thể vẫn còn điều kiện khác.',
  'Thay “Unless someone calls” bằng “If nobody calls” rồi đọc tiếp. Mọi người sẽ làm gì?'
 ],
 'dictation':[
  'Lần đầu, nghe để biết mọi người đang nói về chuyện gì. Lần sau, ghi lại lời bạn nghe được và để trống chỗ chưa rõ. Nghe lại những từ ngắn có thể làm đổi nghĩa. Giọng đọc tùy thiết bị. Nếu không nghe được, bạn có thể mở lời thoại để xem.',
  'Chú ý “can” và “can’t”. Người nói có ở lại ăn trưa được không?'
 ],
};
// The spoken English models stay paired with their original lessons.
const modelTranslations={
 'toeic-intro':'Phần 5 yêu cầu bạn hoàn thành một câu. Phần 6 yêu cầu điền vào đoạn văn. Sang Phần 7, bạn đọc một hoặc nhiều tài liệu rồi trả lời câu hỏi.',
 'toefl-intro':'Thử đọc một thông báo trong trường trước. Sau đó, tập điền chữ cái còn thiếu vào từ và giải thích ý của một đoạn văn học thuật ngắn.',
 'school-intro':'Bài tiếng Anh chung ở Trường THPT Chuyên Ngoại ngữ có phần phát âm và trọng âm, biển báo, hội thoại, điền từ và đọc hiểu. Bạn có thể bắt đầu với một biển báo ngắn rồi chuyển sang đoạn văn.',
 'specialist-intro':'Khi luyện viết luận, hãy đọc đề, chọn quan điểm rồi ghi nhanh hai lý do. Viết bài và đọc lại để sửa. Thử bấm giờ một lần để biết bạn cần dành bao nhiêu phút cho từng bước.'
};
const exampleNotes={
 'it-scope':'Bạn vẫn dùng cùng một máy và chỉ đổi tệp. Nếu tệp thứ hai mở được, hãy ghi rõ tên tệp vẫn gặp lỗi để kiểm tra tiếp.',
 'software-report':'“Until refresh” cho biết tên cũ còn hiện đến khi tải lại trang. “Both runs” cho biết lỗi xảy ra trong cả hai lần thử. Ta chưa biết lỗi có xảy ra ở mọi lần lưu hay không.',
 'software-decision':'Ảnh xem trước nhỏ hơn sẽ mất một số chi tiết, nhưng giúp tiết kiệm dữ liệu. Nhóm chọn cách này vì ưu tiên tải nhanh trang đầu trên điện thoại.',
 'interviews-action':'Người kể đã chuyển biển chỉ dẫn ra lối vào. Kết quả là khách đi thẳng đến quầy. Hai chi tiết này đủ để người nghe hình dung hiệu quả dù không có số liệu.',
 'interviews-reflect':'Sau lần bỏ sót thông báo đổi phòng, người kể bắt đầu kiểm tra địa điểm trước mỗi sự kiện. Ví dụ tuần trước cho thấy thói quen này đã giúp họ phát hiện việc chuyển sang thư viện.',
 'work-decline':'Người viết không kịp kiểm tra cả tệp trước buổi trưa nên đề nghị xem riêng các con số tổng cộng trước 11 giờ. Người nhận biết rõ phần nào sẽ được kiểm tra và khi nào có kết quả.',
 'academic-scope':'Có 60 người muốn xe buýt chạy muộn hơn trong số 90 người trả lời, tức hai phần ba. Vì 210 sinh viên còn lại chưa trả lời, bạn chỉ biết tỉ lệ trong nhóm đã phản hồi.',
 'academic-rates':'Buổi sáng có nhiều hơn 4 người trả lời, nhưng tỉ lệ phản hồi lại thấp hơn. Buổi tối đạt 40% và buổi sáng đạt 30%, chênh nhau 10 điểm phần trăm. Nếu lấy 40% làm mốc, mức giảm tương đối là 25%.',
 'advanced-scope':'Câu gốc cho biết có tuyến bị bỏ sót. Có thể chỉ một tuyến, cũng có thể nhiều hơn. Khi viết lại, hãy giữ cả hai khả năng này.',
 'advanced-voices':'Giám đốc cho rằng không thể tránh được sự chậm trễ. Kiểm toán viên phản bác ý này. Nếu dùng “admits”, người đọc sẽ tưởng kiểm toán viên đồng ý. Cả hai câu đều chưa nêu nguyên nhân.',
 'ielts-claims':'“In May only” nghĩa là chỉ đo vào tháng Năm, nên nhận định đo vào tháng Tư là sai. Câu gốc không nói họ dùng loại máy đo nào. Vì thế, với nhận định thứ hai, ta chọn Not Given.',
 'ielts-headings':'Một vòi nước rò rỉ có vẻ không đáng kể. Cả thành phố có nhiều vòi như thế thì lượng nước thất thoát lại rất lớn. Tiêu đề cần diễn tả ý cộng dồn này. Đoạn văn không hướng dẫn sửa vòi nước.',
 'ielts-information':'Đoạn A cho biết kho lưu trữ mở năm nào. Đoạn B cho biết vì sao thị trấn mở kho. Họ cần nơi cất giữ bản đồ an toàn. Bạn vẫn tìm được lý do dù đoạn B không có từ “reason”.',
 'ielts-writing':'Số lượt ghé tăng từ 100 lên 150 rồi giảm xuống 120. Cuối kỳ vẫn cao hơn đầu kỳ. Câu mẫu nêu được cả hai ý mà không đoán nguyên nhân. Khi viết, hãy diễn đạt thành câu hoàn chỉnh.',
 'toeic-intro':'Nếu bạn hay phân vân khi điền một từ vào câu, hãy luyện Phần 5 trước. Trong kỳ thi chính thức, mỗi phần Nghe và Đọc có thang điểm 5–495. Bạn không thể đổi trực tiếp số câu đúng trên Atlas thành điểm thi.',
 'toeic-texts':'“Instead” báo hiệu cuộc họp sẽ chuyển sang thư viện vì phòng cũ đóng cửa. Nhờ câu vừa điền, ta biết “the new venue” ở câu sau chính là thư viện.',
 'toefl-intro':'Đó là ba dạng bài Đọc. Số câu và thời gian thi có thể thay đổi. Atlas dùng bộ câu hỏi cố định để bạn luyện tập. Kết quả thi chính thức dùng thang điểm 1–6. Trong hai năm chuyển tiếp, bạn còn nhận được tổng điểm tương ứng theo thang 0–120.',
 'toefl-daily':'Chỉ người mượn máy ảnh mới cần trả máy tại quầy lễ tân, chậm nhất là thứ Sáu. Sinh viên chỉ dùng sổ tay không cần làm gì theo thông báo này.',
 'toefl-letters':'“The library” là chủ ngữ số ít. Từ phù hợp là “lends” (cho mượn). Đề đã cho “len” nên bạn chỉ điền “ds”.',
 'toefl-passage':'Sau mười phút, nước trong cốc có nắp ấm hơn. Bạn chỉ biết nắp cốc giúp giữ nhiệt trong lần thử này. Muốn biết tác dụng có kéo dài cả ngày hay không, bạn cần thêm số liệu.',
 'toefl-listening':'Người nói nêu ý chung là nhiều loại hạt phát tán nhờ gió, rồi lấy bồ công anh làm ví dụ. Cụm “for instance” giúp bạn nhận ra chỗ chuyển sang ví dụ.',
 'toefl-writing':'Khi hỏi trực tiếp, bạn nói “Where is the lab?” Khi đã mở đầu bằng “Could you tell me”, hãy đặt “the lab” trước “is”.',
 'toefl-discussion':'Lời đáp bổ sung một lý do cụ thể. Mở cửa buổi tối giúp sinh viên đi làm ban ngày có thể đến thư viện. Thử viết thêm một ý về bất lợi của việc mở muộn. Atlas kiểm tra các lựa chọn bên dưới. Bạn tự đọc và sửa bản nháp.',
 'toefl-speaking':'Ở câu đầu, bạn cần nhắc lại nguyên văn giờ đóng cửa. Ở câu phỏng vấn, bạn tự nêu nơi mình học và giải thích vì sao thích nơi đó.',
 'toefl-email':'Lin học lớp thứ Ba nhưng trang đăng ký chỉ hiện thứ Tư. Nêu cả hai ngày giúp người nhận hiểu vì sao Lin viết thư. Trong câu hỏi gián tiếp, viết “how I can”. Dùng “How can I…?” khi hỏi trực tiếp.',
 'school-intro':'Bài chuyên Anh có yêu cầu riêng. Trước khi bấm giờ luyện thi, hãy xem thông báo mới nhất của trường bạn định thi. Bạn cũng có thể luyện thêm dạng sửa lỗi và biến đổi từ trên Atlas.',
 'school-argument':'Chỉ mười thành viên câu lạc bộ cờ muốn chơi lâu hơn. Muốn đề nghị kéo dài buổi sinh hoạt của mọi câu lạc bộ, bạn còn cần biết các nhóm khác nghĩ gì.',
 'specialist-intro':'Atlas kiểm tra từng lựa chọn trong bài luyện. Với bài luận hoàn chỉnh, bạn nên nhờ giáo viên đọc và góp ý. Tùy đề của trường, hãy dành thời gian luyện cả từ vựng, điền từ, đọc hiểu, hội thoại và viết lại câu.',
 'specialist-transforms':'Dù mưa lớn, trận đấu vẫn tiếp tục. Khi đưa “although” lên đầu câu, bạn vẫn giữ được hai sự việc và cho thấy kết quả khác với điều người đọc có thể đoán.',
 'specialist-argument':'Tác giả thừa nhận việc thử nghiệm ít tốn kém. Đến “even so”, tác giả chuyển sang ý chính. Bằng chứng hiện có chưa đủ để mở rộng chương trình. Điều này vẫn để ngỏ khả năng tiếp tục thử ở quy mô nhỏ.',
 'specialist-rebuttal':'Học sinh ở xa khó về nhà muộn. Tổ chức một buổi vào giờ trưa mỗi tuần giúp các bạn ấy tham gia. Cách này giải quyết đúng trở ngại đi lại.',
 'travel-project':'Người hỏi cho biết giờ tàu đến, bến cần đến và giờ muộn nhất phải có mặt. Họ hỏi xem có xe trung chuyển hay không vì chưa biết có chuyến phù hợp.',
 'software-project':'Yêu cầu cho phép sáu mục, nhưng ngay lần thêm mục thứ sáu đã gặp lỗi. Câu cuối hỏi riêng về thông báo cho mục thứ bảy để tránh nhầm đề xuất với quy định đã có.',
 'advanced-project':'“Sampled” cho biết chỉ các tuyến đã khảo sát mới có số liệu. “Suggests” cho biết tăng chuyến vẫn là đề xuất của chủ tọa. Thủ quỹ muốn xem thêm bằng chứng.',
 clause:'Cụm trong ngoặc cho biết ai in bản đồ. Đọc phần còn lại, bạn sẽ thấy ý chính là các bản đồ chỉ ra hai tuyến đường.',
 limits:'Thử với cả 4 và 7 người. Bốn người vừa đủ, còn bảy người đã quá giới hạn. Nếu muốn tính cả bảy người, cần dùng “up to seven”.'
};
export const modelTranslation=(u,t)=>Array.isArray(u.example)?t(u.example[0],modelTranslations[u.id]??u.example[1]):u.example;
export const explainExample=(u,t)=>t(u.why[0],exampleNotes[u.id]??u.why[1]);

export function methodFor(unit,t){
 return t(unit.id==='ielts-intro'?'Practise with one paragraph before timing yourself. Find the sentence that relates to the claim. Check whether every detail means the same thing.':unit.teach[0],coaching[unit.id]?.[0]??unit.teach[1]);
}
export const hintFor=(unit,t)=>t(unit.hint[0],coaching[unit.id]?.[1]??unit.hint[1]);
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
