import {targets} from './close-reading.js';
import {permute} from './practice-order.js';

// The English line is the authority for exact recall. These prompts do not
// claim a different wording would necessarily be ungrammatical.
export const recall={
 article:{
  label:['Choosing articles','Chọn mạo từ','clause'],
  focus:['Read the whole noun phrase. What tells you which person or thing is meant?','Đọc cả cụm danh từ. Người viết đang nói đến đối tượng nào?'],
  example:'We found a map. The map showed two paths.',
  reason:['The first mention introduces one map. The second points to the map just mentioned.','Lần đầu, “a map” giới thiệu một tấm bản đồ. Đến câu sau, “the map” chỉ chính tấm bản đồ ấy.'],
  choices:['the a an']
 },
 relation:{
  label:['Prepositions in phrases','Giới từ trong cụm từ','collocation'],
  focus:['Read across the gap. Notice how the small word links the two sides.','Đọc cả phần trước và sau từ được tô sáng. Từ này nối hai phần đó như thế nào?'],
  example:'The bus runs from the harbour to the station.',
  reason:['“From” marks the starting point. “To” marks the destination. Swapping them reverses the trip.','“From” chỉ điểm đi, còn “to” chỉ điểm đến. Đổi chỗ hai từ thì xe sẽ đi theo chiều ngược lại.'],
  choices:['in at on','by with without','from for to','into through across','of for with','after before during','over under beyond','between among beside','along around towards','within outside near','against behind beside']
 },
 verb:{
  label:['Verb forms and modality','Dạng động từ và sắc thái nghĩa','clause'],
  focus:['Find the subject. Does the verb show number, time, possibility or obligation?','Tìm chủ ngữ trước. Động từ được tô sáng cho biết số ít hay số nhiều, thời điểm, khả năng hay điều bắt buộc?'],
  example:'The bridge is open, but the paths are closed. They may reopen tomorrow.',
  reason:['“Bridge” is singular, so we use “is”. “Paths” is plural, so we use “are”. “May” leaves the reopening uncertain.','“Bridge” là số ít nên đi với “is”. “Paths” là số nhiều nên đi với “are”. “May” cho biết ngày mai các lối đi có thể mở lại, nhưng chưa chắc chắn.'],
  choices:['is are was','were was are','has had have','does did do','can could must','may might will','should would shall','be been being']
 },
 connector:{
  label:['Connections between ideas','Cách nối ý trong câu','cohesion'],
  focus:['Read both sides. Does the author add a point, give a reason or set a condition?','Đọc hai vế để xem người viết muốn bổ sung ý, nêu lý do hay đặt điều kiện.'],
  example:'Although the path is longer, it is safer.',
  reason:['“Although” introduces a contrast. “Because” would present the extra distance as a reason for safety.','“Although” cho thấy hai ý tương phản. Nếu thay bằng “because”, câu sẽ nói rằng đường an toàn hơn vì dài hơn.'],
  choices:['and but or','if unless when','although because while','though whereas since','so yet therefore','as than despite']
 },
 reference:{
  label:['Following references','Từ nào chỉ đối tượng nào?','reference'],
  focus:['Look for the person, thing or place that the highlighted word helps identify.','Tìm người, vật hoặc địa điểm liên quan đến từ được tô sáng. Đọc lại cả cụm để kiểm tra số ít và số nhiều.'],
  example:'The nests are small. Their walls are thick.',
  reason:['“Their” connects the walls to the nests. “Its” would point to a single nest.','“Their” cho biết đây là thành của những chiếc tổ đã nhắc đến. Nếu chỉ có một tổ, ta dùng “its”.'],
  choices:['who which that','whom whose who','its their this','those these this','they them it','both each another','other others such']
 },
 extent:{
  label:['Quantity, frequency and limits','Số lượng, tần suất và giới hạn','limits'],
  focus:['Check the strength of the statement. Notice any limit, comparison or negation.','Chú ý mức độ khẳng định. Từ được tô sáng có giới hạn số lượng, thể hiện sự so sánh hay phủ định ý nào không?'],
  example:'Most trains stop here. Only two run on Sundays.',
  reason:['“Most” does not mean “all”. “Only” limits the Sunday service to two trains.','“Most” là phần lớn, chưa phải tất cả. “Only two” giới hạn số chuyến chạy vào Chủ nhật ở đúng hai chuyến.'],
  choices:['some most all','more fewer less','many much several','often rarely never','always usually sometimes','one two three','only even also','about nearly exactly','no not any']
 },
 ending:{
  label:['Word endings in context','Đuôi từ trong câu','form'],
  focus:['Look at the end of the highlighted word. Read the words on either side before you write its full form.','Chú ý phần cuối của từ được tô sáng. Đọc thêm các từ đứng cạnh để nhớ đúng dạng từ khi viết lại.'],
  example:'The figures rose steadily. We saw a steady rise.',
  reason:['“Steadily” describes how the figures rose. “Steady” describes the noun “rise”.','“Steadily” bổ nghĩa cho động từ “rose”, cho biết các con số tăng như thế nào. Trước danh từ “rise”, ta dùng tính từ “steady”.']
 },
 detail:{
  label:['Short words in context','Viết lại từ ngắn trong câu','scan'],
  focus:['Locate the highlighted detail. Say the short phrase containing it, then write just that word.','Tìm chi tiết được tô sáng và đọc cả cụm có chứa từ đó. Khi từ bị ẩn, chỉ viết lại từ còn thiếu.'],
  example:'The town gets most of its ___ in June. → rain',
  reason:['The missing detail is “rain”. “June” answers when, and is already in the sentence.','Chỗ trống cần điền “rain” vì câu đang nói về lượng mưa. “June” trả lời cho câu hỏi khi nào và đã có sẵn trong câu.']
 },
 lexical:{
  label:['Accurate copying from memory','Ghi nhớ và viết đúng từ dài','dictation'],
  focus:['Read the word in chunks. Look for double letters and keep the exact ending.','Chia từ dài thành từng phần dễ nhớ. Chú ý chữ cái viết hai lần và phần đuôi từ.'],
  example:'The college provides accommodation for new students. → accommodation',
  reason:['Split the spelling into ac + com + mo + dation. Keep both c’s and both m’s.','Thử nhớ theo từng nhóm chữ “ac + com + mo + dation”. Khi viết liền, đừng bỏ sót một trong hai chữ c hoặc hai chữ m.']
 }
};

// Spread successive targets in one sentence across distant rounds.
export function gapLocations(rows,mode,words){
 const columns=[];
 for(const row of rows){
  let column=0;
  targets(row,(m,i,k)=>{
   if(m===mode&&words.has(k))(columns[column++]??=[]).push([row,i]);
  });
 }
 return columns.flat();
}
const pools=new Map(Object.values(recall).map(rule=>[rule,rule.choices?.map(s=>s.split(' '))]));
function choices(rule,key,seed){
 const sets=pools.get(rule);
 if(!sets)return;
 const set=sets.find(s=>s.includes(key))??[key,...sets[0].slice(0,2)];
 return permute(set,seed);
}
const cues=[
 ['the',['“The” points to a specific person, thing or group. Look beyond any adjective to find the noun.','“The” chỉ người, vật hoặc nhóm cụ thể. Nếu sau “the” là tính từ, hãy đọc tiếp để tìm danh từ chính.']],
 ['a an',['For a singular count noun, choose “a” before a consonant sound and “an” before a vowel sound. Listen to the next sound, even before an adjective.','Khi nói đến một danh từ đếm được số ít, dùng “a” trước âm phụ âm, “an” trước âm nguyên âm. Nghe âm đầu của từ đứng ngay sau mạo từ, kể cả khi đó là tính từ.']],
 ['is was are were',['Compare “is/are” for the present with “was/were” for the past. Read back to the subject to check number.','So sánh “is/are” ở hiện tại với “was/were” ở quá khứ. Đọc lại chủ ngữ để kiểm tra số ít hay số nhiều.']],
 ['between among',['Compare “between two towns” with “among the trees”. Notice whether the items are separate points or a group.','So sánh “between two towns” (giữa hai thị trấn) với “among the trees” (giữa đám cây). Hãy xem câu đang nói tới từng mốc riêng hay cả nhóm.']],
 ['and but or',['“And” adds a point, “but” marks a contrast and “or” can offer a choice. Compare the ideas on either side.','“And” thêm ý, “but” nêu ý tương phản, còn “or” có thể đưa ra lựa chọn. Đọc hai phần được nối với nhau để so sánh.']],
 ['its their',['“Its” points to one possessor and “their” can refer to several or to a person whose gender is unspecified. Check whose something is.','“Its” chỉ một chủ thể sở hữu. “Their” có thể chỉ nhiều người hoặc vật, hoặc một người khi không nêu giới tính. Hãy tìm xem thứ được nói tới thuộc về ai hay cái gì.']],
 ['which who whose',['Compare “who arrived” with “whose map”. The first tells you who performed an action and the second links a map to its owner.','So sánh “who arrived” (người đã đến) với “whose map” (bản đồ của ai). Hãy kiểm tra xem từ cần nhớ có đứng trước danh từ để chỉ quan hệ sở hữu không.']],
 ['many much fewer less',['Compare “fewer buses” with “less traffic”. Count individual items or measure the amount as a whole.','So sánh “fewer buses” (ít xe buýt hơn) với “less traffic” (lượng xe cộ ít hơn). Phân biệt trường hợp đếm từng chiếc với trường hợp nói về tổng lượng.']],
 ['only all some most',['Read the limit carefully. “Some” leaves the number open, “most” means a majority and “all” includes every member.','Chú ý phạm vi. “Some” không nêu rõ số lượng, “most” thường chỉ phần lớn và “all” bao gồm tất cả.']]
];
const cueByWord=new Map(cues.flatMap(([words,cue])=>words.split(' ').map(w=>[w,cue])));
export function gapQuestion(row,i,mode){
 const [article,title,sentence]=row;
 const words=sentence.slice(0,-1).split(' '),word=words[i],bit=word.replace(/,$/,'');
 const left=i?words.slice(0,i).join(' ')+' ':'';
 const right=sentence.slice(left.length+bit.length);
 const rule=recall[mode],key=bit.toLowerCase();
 const cue=cueByWord.get(key)??rule.focus;
 const options=choices(rule,key,sentence+i)?.map(w=>key===bit?w:w[0].toUpperCase()+w.slice(1));
 const quote=words.slice(Math.max(0,i-2),i+3).join(' ').replace(/,$/,'');
 const prefix=mode==='ending'?key.slice(0,Math.min(4,key.length-3)):mode==='lexical'?key.slice(0,2):'';
 return {article,title,sentence,mode,bit,left,right,key:options?bit:key,options,prefix,focus:rule.focus,
  reason:[
   'In “'+quote+'”, the source uses “'+bit+'”. '+(prefix?'Keep “'+bit.slice(prefix.length)+'” after “'+prefix+'”.':cue[0]),
   'Cụm trong bản gốc là “'+quote+'”. '+(prefix?'Sau “'+prefix+'”, cần viết thêm “'+bit.slice(prefix.length)+'” để có từ “'+bit+'”.':cue[1])
  ]};
}
