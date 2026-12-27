import {extractSets,archivedExtracts} from './academic-extracts.js';
import {extendedCheckpoints} from './academic-bank-extended.js';
// Atlas original material. Format sources and editorial decisions are recorded in docs/academic-practice.md.
// Published editions are immutable so that a learner's earlier answer key stays reproducible.
import {ieltsBank} from './academic-bank-ielts.js';
import {toeicBank} from './academic-bank-toeic.js';
import {toeflBank} from './academic-bank-toefl.js';
import {schoolBank} from './academic-bank-school.js';
import {academicCheckpoints} from './academic-bank-checkpoints.js';
import {campusWorkCheckpoints} from './academic-bank-campus-work.js';
const choice = (skill, prompt, options, key, en, vi) => ({skill,prompt,options,keys:[options[key]],why:[en,vi]});
const written = (skill,prompt,keys,en,vi) => ({skill,prompt,keys,why:[en,vi]});
const judgement = (prompt,key,en,vi) => choice('evidence',prompt,['TRUE','FALSE','NOT GIVEN'],key,en,vi);
const completion = (prompt,key,en,vi) => written('detail',prompt,[key],en,vi);
export const academicTracks = {
  ielts:['IELTS Academic Reading','IELTS Academic Reading','Find evidence, interpret a writer’s view and connect ideas across paragraphs.','Tập tìm thông tin trong bài đọc và phân biệt ý của tác giả với ý kiến được trích dẫn.'],
  toeic:['TOEIC Reading · Parts 5–7','TOEIC Reading · Phần 5–7','Complete workplace sentences and texts, then read single or linked documents.','Tập điền từ vào câu, đọc email và đối chiếu thông tin trong các tài liệu công việc.'],
  toefl:['TOEFL iBT Reading','TOEFL iBT Reading','Reconstruct words, read campus messages and follow short academic passages.','Tập đọc thông báo trong trường, điền chữ cái còn thiếu và hiểu ý chính của đoạn văn học thuật.'],
  school:['Competitive school English','Tiếng Anh nâng cao và thi chuyên','Practise word formation, transformations, cloze, editing and close reading.','Học cách chọn đúng dạng từ, viết lại câu và tìm lỗi trong đoạn văn.']
};
export const academicSkills={
  grammar:['Grammar in context','Ngữ pháp trong ngữ cảnh'],
  discourse:['Developing an argument','Theo dõi mạch lập luận'],lexis:['Meaning and word choice','Sắc thái và cách dùng từ'],cohesion:['Connecting language','Liên kết câu và ý'],
  evidence:['Checking claims','Đối chiếu nhận định'],detail:['Finding details','Tìm chi tiết'],purpose:['Purpose and inference','Mục đích và hàm ý'],link:['Connecting documents','Đối chiếu văn bản'],form:['Word formation','Cấu tạo từ'],syntax:['Sentence transformation','Viết lại câu']
};
export const academicSets=[
 {id:'roof-v1',track:'ielts',title:['A garden above the library','Khu vườn trên mái thư viện'],docs:[
  'For years, staff at West Lane Library watered every bed in their roof garden at the same time. The beds beside a wall often stayed damp, while those in the open dried out. Volunteers proposed installing sensors so that each bed could be watered only when necessary. Before changing the routine, the team decided to test whether the sensors gave consistent readings.',
  'They buried two sensors side by side in each of six beds. For the first week, staff continued to water all the beds together. One pair repeatedly gave very different readings. When the team dug it up, they found a pocket of gravel around one sensor. They replaced the gravel with soil, and the readings then agreed more closely.',
  'In the second week, staff used the readings to decide which beds to water. They recorded fewer watering trips than in the first week. However, the water tank had no meter, so the team could not tell whether the garden had used less water overall. They decided to fit a meter before extending the trial.'],
 items:[
 judgement('During the first week, watering times depended on the sensor readings.',1,'The old routine continued throughout week one. Readings guided watering in week two.','Tuần đầu vẫn tưới theo lịch cũ. Đến tuần thứ hai nhóm mới tưới dựa trên số đo.'),
 judgement('The team bought all the sensors from the same supplier.',2,'The passage describes sensor placement and testing, but gives no supplier information.','Bài chỉ nói cách đặt và kiểm tra cảm biến, không cho biết nhà cung cấp.'),
 judgement('Fewer trips alone were insufficient to establish that water consumption fell.',0,'Trips were counted. The amount used on each trip was unknown.','Nhóm đếm số lần tưới nhưng chưa đo lượng nước mỗi lần.'),
 completion('Complete the note with ONE WORD from the passage. A pocket of ___ surrounded one sensor.','gravel','The unusual material was gravel. Soil was used afterwards to replace it.','Vật liệu quanh cảm biến là sỏi (gravel). Đất được dùng để thay sỏi sau đó.'),
 completion('Complete the note with ONE WORD from the passage. Before expanding the trial, staff planned to install a ___.','meter','A meter would measure consumption directly, addressing the limit of the trip count.','Đồng hồ (meter) giúp đo trực tiếp lượng nước thay vì suy ra từ số lần tưới.')]},
 {id:'labels-v1',track:'ielts',title:['How visitors read a display','Khách xem bảng trưng bày như thế nào?'],docs:[
  'A small museum wanted to find out whether visitors noticed the notes beside its pottery display. On alternate mornings it used one of two label designs. Both contained the same words and were printed in the same size. The first placed a question above the explanation. The second put the question at the end.',
  'An observer counted visitors who stopped for at least ten seconds in front of the labels. More visitors met this threshold on mornings when the question came first. The observer did not interview visitors, however, and could not distinguish reading the labels from looking closely at the pots.',
  'Before recommending either design, the museum plans a second study. Visitors who agree to take part will be asked to describe one feature of a pot after leaving the room. Their descriptions will give the team a different kind of evidence. For the time being, both designs remain in use.'],
 items:[
 judgement('The researchers changed the size of the print between the two designs.',1,'Print size and wording were held constant. Only the question position changed.','Cỡ chữ và nội dung được giữ nguyên. Chỉ vị trí câu hỏi thay đổi.'),
 judgement('The observer knew how many of the visitors who stopped had read the labels.',1,'The observer could not separate reading from looking at the pots.','Người quan sát không phân biệt được khách đọc nhãn hay ngắm đồ gốm.'),
 judgement('The planned second study will include more mornings than the first.',2,'The next task is described, but neither its duration nor the number of mornings is given.','Bài mô tả nhiệm vụ tiếp theo nhưng không cho biết sẽ thực hiện trong bao nhiêu buổi sáng.'),
 completion('Complete the note with ONE WORD from the passage. The position of a ___ differed between the designs.','question','The same question appeared above the explanation or at the end.','Cùng một câu hỏi (question) được đặt trước hoặc sau phần giải thích.'),
 completion('Complete the note with ONE WORD from the passage. In the follow-up, visitors will describe one ___ of a pot.','feature','The follow-up asks about a feature after the visitor has left the room.','Sau khi ra khỏi phòng, khách sẽ mô tả một đặc điểm (feature) của món đồ gốm.')]},
 {id:'courier-v1',track:'toeic',title:['The collection notice','Thông báo nhận hàng'],docs:[
  'NOTICE TO TENANTS — Cedar Offices\nFrom Monday, couriers will collect outgoing parcels from Reception at 3:30 p.m. on weekdays. Take your labelled parcel to Reception by 3:15 p.m. for same-day collection. Parcels delivered after that deadline will be held for the next weekday collection. Reception can supply blank labels but cannot print postage. For parcels heavier than 12 kg, arrange a collection directly with the courier. These arrangements apply to outgoing parcels only. The mailroom will continue to receive deliveries as usual.'],
 items:[
 choice('purpose','Why was this notice issued?',['To request new tenant addresses','To explain a dispatch procedure','To announce a mailroom closure','To advertise a courier vacancy'],1,'It tells tenants where, when and how to leave outgoing parcels.','Thông báo hướng dẫn người thuê gửi bưu kiện ở đâu, lúc nào và theo cách nào.'),
 choice('detail','What can Reception provide?',['Printed postage','Heavy-parcel transport','Blank labels','Weekend collection'],2,'Labels are available at Reception, while postage must already be arranged.','Lễ tân có nhãn trống. Người gửi phải tự chuẩn bị cước bưu điện.'),
 choice('detail','A tenant leaves a small labelled parcel at 3:20 p.m. on Thursday. When is it scheduled for collection?',['Thursday at 3:30 p.m.','Thursday after closing','Friday at 3:15 p.m.','Friday at 3:30 p.m.'],3,'Thursday’s deadline was 3:15. The next weekday collection is Friday at 3:30.','Kiện hàng đến sau hạn 3 giờ 15 thứ Năm nên được lấy lúc 3 giờ 30 thứ Sáu.'),
 choice('purpose','Who should contact a courier directly?',['A tenant sending a 14 kg box','A tenant receiving a small order','A tenant who needs a blank label','A tenant collecting incoming mail'],0,'Direct booking is required above 12 kg. A 14 kg box exceeds that limit.','Kiện trên 12 kg phải đặt lấy trực tiếp với đơn vị vận chuyển.') ]},
 {id:'training-v1',track:'toeic',title:['A trainer changes rooms','Đổi phòng tập huấn'],docs:[
  'EMAIL — From: Mai Tran, course coordinator\nSubject: Thursday’s repair workshop\nOur introductory repair class has moved from Willow Room to Elm Room. We still start at 9:00 a.m. Please bring the printed checklist from your welcome pack. The afternoon demonstration stays in Willow Room. Registration closed yesterday, but a registered participant may transfer a place by emailing me the replacement’s name before Wednesday noon.',
  'REPLY — From: Jules Park, Tuesday, 4:10 p.m.\nThank you, Mai. I will be away on Thursday. My colleague Rowan Lee will take my place for the whole day. I have given Rowan the checklist but still have the rest of the welcome pack. Please confirm the change, and let me know if Rowan needs anything else.'],
 items:[
 choice('purpose','Why did Jules write?',['To reserve a second place','To cancel the demonstration','To transfer an existing booking','To change the starting time'],2,'Jules names a replacement for an existing place and asks for confirmation.','Jules nêu tên người đi thay và đề nghị xác nhận chuyển suất đã đăng ký.'),
 choice('link','Where should Rowan go at 9:00 a.m. on Thursday?',['Willow Room','Elm Room','The registration office','The repair shop'],1,'Rowan is replacing Jules for the whole day. The morning class moved to Elm Room.','Rowan dự cả ngày thay Jules. Lớp buổi sáng đã chuyển sang phòng Elm.'),
 choice('link','Which requirement has Rowan already met for attending the class?',['Collecting a name badge','Paying a transfer fee','Printing a new welcome pack','Obtaining the checklist'],3,'The first email requires a checklist. The reply confirms Jules has passed it to Rowan.','Email đầu yêu cầu danh sách kiểm tra. Email trả lời xác nhận Rowan đã nhận danh sách này.'),
 choice('detail','What stays in its original location?',['The afternoon demonstration','The morning class','The check-in desk for new registrations','A meeting with Mai'],0,'Only the morning class moved. The afternoon demonstration remains in Willow Room.','Chỉ lớp buổi sáng đổi phòng. Phần minh họa buổi chiều vẫn ở phòng Willow.'),
 choice('link','Why can Mai consider this request despite registration being closed?',['Replacement names are accepted after the class','Rowan attended an earlier class','Jules supplied the name before the transfer deadline','The new room has extra seats'],2,'Tuesday afternoon is before Wednesday noon. The rule for a transfer differs from new registration.','Chiều thứ Ba vẫn trước hạn chuyển suất là trưa thứ Tư. Hạn đăng ký mới là một quy định khác.')]},
 {id:'forms-v1',track:'school',title:['Word families in context','Cấu tạo từ trong ngữ cảnh'],docs:['Use the word in capitals to form one word that fits each gap. Pay attention to the surrounding grammar and the meaning of the whole sentence.'],
 items:[
 written('form','RELY — Repeating the measurements helped the team assess the ___ of its results.',['reliability'],'The noun reliability names the quality being assessed. Reliable is an adjective.','Sau “the” và trước “of” cần danh từ reliability (độ đáng tin cậy).'),
 written('form','CONSISTENT — One table gives the total as 80 and another as 90. This ___ needs explaining.',['inconsistency'],'The two incompatible totals indicate an inconsistency. The singular demonstrative this requires a singular noun.','Hai con số mâu thuẫn nên cần danh từ mang nghĩa phủ định. “This” đi với danh từ số ít.'),
 written('form','DISTINGUISH — In the fog the two boats looked alike and were almost ___ from each other.',['indistinguishable'],'The negative adjective means the boats could hardly be told apart. The preposition is from.','Indistinguishable from nghĩa là khó phân biệt với. Từ phủ định phù hợp với việc hai thuyền trông giống nhau.'),
 written('form','CAUTION — Unsure whether the shelf would hold, the assistant lowered the box onto it ___.',['cautiously'],'The adverb modifies lowered and describes how the assistant moved the box.','Cần trạng từ bổ nghĩa cho “lowered”. Cautiously nghĩa là một cách thận trọng.'),
 written('form','INTERPRET — To prevent a ___ of the figures, the editor added a note explaining what each column measures.',['misinterpretation'],'A misinterpretation is an incorrect reading. The article a calls for a singular countable noun.','Ghi chú ngăn việc hiểu sai số liệu. Sau “a” dùng danh từ số ít misinterpretation.')]},
 {id:'rewrites-v1',track:'school',title:['Keep the meaning','Viết lại câu giữ nguyên nghĩa'],docs:['Fill only the gap. Keep the capitalised key word unchanged. Follow the word count for each gap. Use full forms.'],
 items:[
 written('syntax','UNTIL · 2 words. The bell rang, and only then did the doors open. → It was ___ the bell rang that the doors opened.',['not until'],'The cleft It was not until X that Y places the emphasis on the time of opening.','Cấu trúc nhấn mạnh “It was not until … that …” diễn đạt ý mãi đến lúc chuông reo thì cửa mới mở.'),
 written('syntax','HAD · 3 words. As soon as the meeting began, the alarm sounded. → Scarcely ___ begun when the alarm sounded.',['had the meeting'],'Fronted scarcely takes inversion: had + subject + past participle, followed by when.','Đưa “Scarcely” lên đầu câu thì đảo “had” trước chủ ngữ. Vế sau nối bằng “when”.'),
 written('syntax','DESPITE · 2 words. Although the route was short, it was difficult. → The route was difficult ___ short.',['despite being'],'Despite takes a noun or an -ing form, so despite being short keeps the original contrast.','Sau “despite” có thể dùng dạng -ing. “Despite being short” giữ được quan hệ nhượng bộ.'),
 written('syntax','SOONER · 3 words. The ink dried and immediately the rain began. → No ___ ink dried than the rain began.',['sooner had the'],'The paired frame is no sooner … than. Moving no sooner to the front puts had before the subject.','Cặp liên từ là “no sooner … than”. Khi đưa “no sooner” lên đầu, đảo “had” trước chủ ngữ.'),
 written('syntax','ACCOUNT · 2 words. The door must never be left open. → On ___ must the door be left open.',['no account'],'On no account means under no circumstances. Fronting this phrase explains why must comes before the door.','“On no account” nghĩa là trong bất cứ trường hợp nào cũng không. Khi đưa cụm phủ định lên đầu câu, đảo “must” trước chủ ngữ.')]},
 ...ieltsBank,...toeicBank,...toeflBank,...schoolBank,...academicCheckpoints,...campusWorkCheckpoints,...extractSets,...extendedCheckpoints
];


export const academicEditions = [...academicSets,...archivedExtracts];
