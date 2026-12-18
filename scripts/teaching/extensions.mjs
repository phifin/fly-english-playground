export function extensions(){
 const lessons=[];
 function skill(id,level,routes,requires,lines){
  const fields=lines.trim().split('\n').map(r=>r.split('|'));
  const [title,goal,teach,[example],why,hint,apply,[model],...tasks]=fields;
  const body={goal,teach,example,why,hint,apply,model,tasks,requires:requires?requires.split(' '):[],order:30+lessons.length,skill:{id,title}};
  lessons.push({kind:'lesson',id:'learn-'+id,version:1,title,level,paths:routes.split(' '),skills:[id],source:'Atlas Original',license:'original',review:'Authored skill introduction with a worked example, evidence and bilingual correction. See docs/teaching.md.',body});
 }
 skill('repair','A1','kids zero everyday travel work it interviews','learn-turns',`
Ask for one missing word|Hỏi lại đúng từ còn thiếu
Keep what you heard and ask for the missing part.|Giữ phần đã nghe rõ rồi hỏi lại phần còn thiếu.
Say the part you know first. If you missed the time, ask what time. For a place, ask where. To put a name on paper, ask for the letters.|Nhắc lại phần đã biết trước. Nếu chưa nghe rõ giờ, hỏi what time. Nếu thiếu địa điểm, hỏi where. Muốn viết tên, hãy xin người kia đánh vần.
Meet me at the park at … — The park. What time? — Six.
Park is clear. The missing word is a time. Asking where would bring back the same place.|Đã rõ chỗ hẹn là công viên. Còn thiếu giờ. Hỏi where thì lại nghe tên địa điểm.
Look for the time that you already have.|Tìm giờ mà bạn đã nghe rõ.
A friend says, “Please bring a … on Friday.” Ask for the missing word, then say the whole plan.|Bạn nói “Please bring a … on Friday.” Hỏi lại từ còn thiếu rồi nhắc cả kế hoạch.
On Friday. What do I bring? — A ball. — OK, a ball on Friday.
We meet at ten at the … You heard ten. Ask for the place.|Where do we meet?|What time?|Ten gives the time. Where asks for the place.|Ten là mười giờ. Where dùng để hỏi nơi hẹn.
My name sounds like Lee. You want to write it. What do you ask?|How do you spell it?|How do you say it?|You heard the sound. Spell asks for each letter.|Đã nghe cách đọc. Dùng spell để hỏi từng chữ cái.
Bring … cups. You know what to bring. Ask for the number.|How many cups?|What do I bring?|Cups names the thing. How many asks for a number.|Cups là những cái cốc. How many hỏi số lượng.
I missed the day. I heard Friday or Sunday. Ask me to choose.|Friday or Sunday?|Morning or afternoon?|Give the two days you heard. Morning and afternoon are parts of a day.|Nêu hai ngày nghe được. Morning và afternoon là các buổi trong ngày.
`);
 skill('updates','A2','travel everyday work business it software interviews toeic toefl','scan',`
Keep the latest confirmed plan|Giữ đúng kế hoạch mới nhất đã chốt
Read a change without losing what stays the same.|Đọc thay đổi và giữ lại những gì vẫn như cũ.
Make a short list of who, where and when. Cross out only a detail the new message replaces. A question or an idea for later may leave the current plan in place.|Ghi ngắn gọn ai, ở đâu, khi nào. Chỉ gạch thông tin mà lời nhắn mới thay thế. Một câu hỏi hoặc ý tưởng cho sau này có thể chưa thay đổi kế hoạch hiện tại.
Meet Dan in Room 4 at noon. Update. Room 7 instead. Same time.
Instead replaces the room. Same time keeps noon. Nobody has replaced Dan.|Instead đổi phòng. Same time giữ nguyên mười hai giờ trưa. Người cần gặp vẫn là Dan.
Check exactly what moved.|Xem chính xác điều gì đã đổi.
Plan a call for two on Thursday. Move it to three and keep the same day. Send one complete reminder.|Hẹn gọi lúc hai giờ thứ Năm. Dời sang ba giờ, vẫn ngày đó. Gửi lời nhắc đầy đủ.
Our call is now at three on Thursday. The day is unchanged.
Tour at four on Sunday. Update. Move it to Monday, same hour. When is it now?|Monday at four|Sunday at four|The day moves to Monday and four stays.|Đổi sang thứ Hai, vẫn lúc bốn giờ.
Book Room C. Could we try Room B instead? No change has been agreed. Which is confirmed?|Room C|Room B|Could we starts a question. Room B is a suggestion.|Could we mở đầu câu hỏi. Phòng B mới là gợi ý.
We planned lunch at one. Now lunch is cancelled. What should your diary show?|no lunch meeting|lunch at one|Cancelled removes the meeting. It gives no new time.|Cancelled nghĩa là hủy cuộc hẹn, chưa có giờ thay thế.
Start at the library. A second note says, “Finish at the gym instead of the pool.” Where do you begin?|the library|the gym|The second note changes the finish only. The starting place stays.|Tin sau chỉ đổi điểm kết thúc. Điểm xuất phát giữ nguyên.
`);
 skill('modalforce','B1','work it software business interviews toeic school specialist academic ielts toefl','condition',`
Rules, permission and advice|Quy định, sự cho phép và lời khuyên
Say whether an action is required, allowed or ruled out.|Nói rõ việc gì bắt buộc, được phép hoặc bị cấm.
Ask what happens if a person chooses differently. Must makes a requirement. Must not rules an action out. Do not have to removes the obligation. A suggestion with should can still leave a choice.|Hỏi xem người ta có được chọn cách khác không. Must nêu yêu cầu bắt buộc. Must not là cấm. Do not have to nghĩa là không bắt buộc. Lời khuyên với should có thể vẫn để người nghe lựa chọn.
You must bring a pen. You don’t have to bring paper. You must not bring notes.
Paper is optional. Notes are forbidden. Forgetting the pen would break the first rule.|Giấy là tùy chọn. Ghi chú bị cấm. Quên bút là trái với quy định đầu tiên.
Which words remove an obligation?|Cụm nào bỏ yêu cầu bắt buộc?
Write a club notice. Members need a ticket. Bringing a guest is optional. No pets are allowed.|Viết thông báo cho câu lạc bộ. Hội viên cần có vé, có thể dẫn khách và không được mang thú cưng theo.
You must show a ticket. You may bring a guest. You must not bring pets.
Visitors don’t have to print the pass. Can a visitor still choose to print it under this rule?|Yes, printing is optional.|No, printing is forbidden.|Don’t have to removes a duty. It does not ban printing.|Don’t have to bỏ nghĩa vụ, người đọc vẫn có thể in.
No recording is allowed. Which notice keeps the rule?|You must not record.|You need not record.|Need not would give a choice. Must not preserves the ban.|Need not cho phép lựa chọn. Must not giữ đúng lệnh cấm.
The guide recommends arriving early but accepts late arrivals. Which fits?|You should arrive early.|You must arrive early.|The guide recommends an action and permits another one.|Hướng dẫn khuyên đến sớm nhưng vẫn nhận người đến muộn.
Every applicant is required to sign. One person leaves the box empty. Which claim follows?|A requirement was missed.|A suggestion was ignored.|Required applies to every applicant. A signature is mandatory.|Required áp dụng cho mọi ứng viên. Bắt buộc phải ký.
`);
 skill('scope','B2','school specialist academic advanced ielts toefl software business','limits',`
Find the reach of a negative|Xác định phạm vi phủ định
Decide how much a negative statement rules out.|Xác định một câu phủ định loại trừ đến mức nào.
Put brackets around what not rejects. If it rejects all, at least one exception exists. We may have no idea how many positive cases remain. None rejects even one positive case.|Đặt ngoặc quanh phần bị not phủ định. Khi phủ định all, có ít nhất một ngoại lệ. Có thể chưa biết còn bao nhiêu trường hợp đúng. None loại trừ mọi trường hợp đúng.
Not all rooms have windows. No rooms have windows.
The first sentence allows a mix and also allows zero rooms with windows. The second fixes that number at zero. Avoid quietly adding “some do” when checking exact evidence.|Câu đầu cho phép khả năng có phòng có cửa sổ, phòng không, hoặc tất cả đều không. Câu sau khẳng định số phòng có cửa sổ bằng không. Khi kiểm tra bằng chứng, đừng tự thêm ý “một số có”.
Try drawing a group where every member fails the test.|Thử vẽ một nhóm trong đó tất cả đều không đạt.
A report says not all tickets were sold. Write two different sales counts out of ten that fit it, then one that fails.|Báo cáo nói chưa bán hết vé. Nêu hai số vé bán được trên mười vé phù hợp, rồi một số không phù hợp.
Nine sold fits. Zero sold also fits the literal claim. Ten sold conflicts with it.
Read literally. Not every visitor replied. Could all ten visitors have stayed silent?|Yes, that is possible.|No, someone must have replied.|Zero replies still means it is false that every visitor replied. In conversation people may imply more.|Không ai trả lời thì mệnh đề mọi người đều trả lời vẫn sai. Khi trò chuyện có thể còn hàm ý khác.
No entries were anonymous. Which count of anonymous entries is possible?|zero|one|No rules out even a single anonymous entry.|No loại cả khả năng có một bài dự thi ẩn danh.
Some rooms lack a desk. Can every room have a desk?|No.|Yes.|At least one room lacks a desk. That is enough to defeat every.|Ít nhất một phòng không có bàn. Chỉ cần vậy là không thể nói phòng nào cũng có.
The plan did not always work. Which claim is guaranteed?|It failed at least once.|It succeeded at least once.|Not always establishes a failure. It gives no minimum number of successes.|Not always cho biết có lần thất bại, chưa xác định số lần thành công tối thiểu.
`);
 skill('synthesis','B2','academic advanced ielts toefl specialist school business software','evidence reference',`
Put two accounts together|Tổng hợp hai nguồn tin
Write a conclusion that respects both sources and their limits.|Viết kết luận phù hợp với cả hai nguồn và giới hạn của chúng.
Label each source and mark its group, dates and measure. Combine only comparable observations. A different date may explain a difference. Where scopes diverge, name both instead of inventing an average.|Ghi tên nguồn, nhóm được xét, thời gian và đại lượng. Chỉ gộp quan sát so sánh được. Hai mốc khác nhau có thể giải thích chênh lệch. Nếu phạm vi khác nhau, nêu riêng từng nguồn, tránh tự tính trung bình.
A counts fifty visits on Monday. B counts forty distinct visitors on Monday.
A person can visit twice. The counts can coexist. It would be wrong to subtract them and say exactly ten people came twice.|Một người có thể đến hai lần. Hai số liệu có thể đồng thời đúng. Không thể lấy hiệu rồi kết luận đúng mười người đến hai lần.
Look at what each source counts.|Xem từng nguồn đếm điều gì.
One note reports fewer bus journeys. Another reports more passengers per journey. Write a cautious sentence and name a missing total.|Một ghi chú nói ít chuyến xe hơn. Ghi chú khác nói nhiều khách hơn trên mỗi chuyến. Viết câu thận trọng và nêu tổng số còn thiếu.
There were fewer journeys but more passengers on each. Without the figures we cannot tell whether total passenger trips rose.
A logs 80 calls. B records 50 callers on the same day. Must one be wrong?|No, a caller may ring again.|Yes, both numbers must match.|Calls count events. Callers count people. Multiple calls can come from one person.|Calls đếm cuộc gọi, callers đếm người gọi. Một người có thể gọi nhiều lần.
A says all twelve tests passed. B reports one failure among those same twelve in the same run. How do they relate?|They conflict.|They describe different samples.|A single failure rules out all passed. The run and set are explicitly the same.|Một lần trượt là đủ bác bỏ ý tất cả đều đạt. Cùng lần chạy và cùng nhóm kiểm thử.
A says the hall is full on Fridays. B says it is empty on Sundays. What survives both?|Use differs by day.|The hall is always busy.|Sunday contradicts always. Both days can be described without guessing about the others.|Chủ nhật bác bỏ ý lúc nào cũng đông. Chưa thể suy đoán những ngày khác.
A surveyed adults. B surveyed children. Both groups preferred the early show. What can we say?|The surveyed groups agreed.|Everyone in town preferred it.|Both surveyed groups showed the preference. Neither source covers the entire town.|Hai nhóm được hỏi cùng có sở thích này. Hai nguồn chưa bao quát cả thị trấn.
`);
 return lessons;
}
