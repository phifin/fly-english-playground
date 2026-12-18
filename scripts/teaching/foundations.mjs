import {bridges} from './bridges.mjs';
export function foundations(){
 const lessons=[];
 function skill(id,level,routes,requires,lines){
  const fields=lines.trim().split('\n').map(r=>r.split('|'));
  const [title,goal,teach,[example],why,hint,apply,[model],...tasks]=fields;
  const body={goal,teach,example,why,hint,apply,model,tasks,requires:requires?requires.split(' '):[],order:10+lessons.length,skill:{id,title}};
  lessons.push({kind:'lesson',id:'learn-'+id,version:1,title,level,paths:routes.split(' '),skills:[id],source:'Atlas Original',license:'original',review:'Individually authored skill introduction with worked example, alternative readings and Vietnamese feedback. See docs/teaching.md for review coverage.',body});
 }
 skill('agreement','A1','zero kids everyday school','',`
One, many and the verb|Một hay nhiều và cách chia động từ
Choose a verb for one thing or several.|Chọn dạng động từ khi nói về một hoặc nhiều vật.
Start with a name or a thing. One dog runs. Two dogs run. Notice where the s goes. With one dog, add it to run. With two, add it to dog instead. With be, learn the pair is and are.|Bắt đầu bằng tên hoặc đồ vật. “One dog runs” nghĩa là một chú chó chạy. “Two dogs run” là hai chú chó chạy. Khi có một chú chó, thêm s vào run. Khi có hai chú, thêm s vào dog. Với động từ be, học cặp is và are.
One bell rings. Two bells ring. The bells are loud.
The bells make the sound. Two bells need ring and are. Don’t add s to both bells and ring.|Chuông phát ra tiếng. Với hai cái chuông, dùng ring và are. Đừng thêm s vào cả bell lẫn ring.
How many birds do you see?|Bạn thấy mấy con chim?
A cat sleeps. Draw two cats and say what they do. Then say where they are.|“A cat sleeps” nghĩa là một con mèo đang ngủ. Vẽ hai con mèo rồi nói chúng làm gì và ở đâu.
Two cats sleep. They are on my bed.
Three birds ___ in the tree.|sing|sings|Three birds sing. Birds already has the s for more than one.|“Three birds sing” là ba chú chim hót. Birds đã có s chỉ số nhiều.
My little boat ___ blue.|is|are|One boat is blue. Little tells us its size.|Chỉ có một chiếc thuyền nên dùng is. Little cho biết kích cỡ.
Every day my dog ___ with me.|plays|play|One dog plays. Put the s on the action.|Chỉ một chú chó chơi với mình nên thêm s vào play.
A duck swims. Now there are four. Four ___.|ducks swim|ducks swims|Put s on ducks. Four ducks swim together.|Thêm s vào duck. Bốn chú vịt bơi cùng nhau.
`);
 skill('turns','A1','zero everyday travel interviews work toeic','',`
Give the missing detail|Đáp đúng điều người kia cần
Answer a question with the kind of detail the speaker needs.|Đáp bằng đúng loại thông tin người hỏi cần.
Listen for the opening words. Where asks for a place, when for a time, and how many for a number. If someone asks about a bus, repeating “bus” tells them very little.|Chú ý từ mở đầu. Where hỏi địa điểm, when hỏi thời điểm, how many hỏi số lượng. Khi ai đó hỏi về xe buýt, nhắc lại mỗi từ “bus” chẳng giúp được bao nhiêu.
Where do we meet? — At the bus stop. When? — At six.
Both replies start with at. The place answers where. The time answers when. A short answer can be enough.|Cả hai lời đáp đều mở đầu bằng at. Địa điểm trả lời cho where. Thời gian trả lời cho when. Một câu ngắn cũng có thể đủ ý.
Do you need a clock or a map?|Bạn cần đồng hồ hay bản đồ?
Ask where and when to meet after class. Change the time when your friend says it is too early.|Hỏi gặp nhau ở đâu và khi nào sau giờ học. Đổi giờ khi bạn nói là còn sớm quá.
Where shall we meet? — At the gate. When? — At four. That’s too early. — How about five?
Where can I get a ticket?|At the desk.|At noon.|The desk is a place. Noon tells you when.|Quầy là địa điểm. Noon là buổi trưa, chỉ thời gian.
How many bags have you got?|Just two.|At two.|Just two gives the count. At two usually gives the time here.|“Just two” là chỉ hai cái. “At two” ở đây thường hiểu là lúc hai giờ.
We’re meeting at the shop. When exactly?|At ten thirty.|By the shop door.|The shop is known. The question asks for a time.|Đã biết chỗ gặp là cửa hàng. Còn thiếu giờ gặp.
At three? — Yes. But where?|In the park.|In an hour.|In an hour is another time. The park gives the missing place.|“In an hour” lại là thời gian. “In the park” cho biết địa điểm còn thiếu.
`);
 skill('timeform','A2','everyday travel interviews work school specialist','',`
Set the scene and tell what happened|Dựng bối cảnh và kể sự việc
Show what was already happening when something changed.|Cho biết điều đang diễn ra khi có thay đổi.
In a past story, use was or were with an -ing form for an action in progress. Use the simple past for an event you present as a whole. Choose the viewpoint before you choose the verb.|Khi kể chuyện đã qua, dùng was hoặc were với dạng -ing cho hành động đang diễn ra. Dùng quá khứ đơn khi kể sự việc như một chỉnh thể. Chọn góc nhìn rồi mới chọn dạng động từ.
We were crossing the square when the bell rang.
We were partway across. Rang marks the new sound. “We crossed the square” would tell the whole crossing as an event.|Lúc ấy chúng tôi đang đi qua quảng trường. Rang đánh dấu lúc chuông vang. “We crossed the square” kể trọn việc đi qua.
Which action had already started?|Việc nào đã bắt đầu từ trước?
Describe a bus ride already in progress when you saw a friend. Then tell us what you did next.|Tả chuyến xe đang diễn ra khi bạn thấy một người quen. Sau đó kể bạn làm gì tiếp theo.
I was riding the bus when I saw Mai. I waved.
I was halfway through my only sandwich. When you called, I ___ a sandwich.|was eating|had already eaten all of|Was eating puts the sandwich in progress. Already eaten all of says it was gone.|“Was eating” là đang ăn. “Already eaten all of” nghĩa là đã ăn hết.
We were waiting outside when the door opened. What was in progress first?|the wait|the opening|Were waiting sets the scene for the opening.|“Were waiting” cho biết mọi người đang đợi từ trước khi cửa mở.
Describe the entire journey as a completed event.|We sailed home.|We were sailing home.|Sailed presents the trip as a whole. Were sailing puts us partway through.|“Sailed” kể trọn chuyến đi. “Were sailing” đặt ta vào giữa hành trình.
At noon he was painting the gate. Was the gate finished by one?|We cannot tell.|Yes, definitely.|The sentence tells us about noon. It gives no end time.|Câu chỉ tả lúc mười hai giờ, chưa cho biết khi nào sơn xong.
`);
 skill('quantity','A2','everyday travel business academic ielts school','',`
Count things or measure an amount|Đếm từng món hay đo lượng
Name the unit before asking how much or how many.|Xác định đơn vị trước khi đặt câu hỏi về lượng.
Can you count separate items in this use of the word? Ask how many with a plural count noun. Use how much for an amount. If you add a container, look at the container word again.|Trong cách dùng này, có thể đếm từng món không? Dùng how many với danh từ đếm được số nhiều. Dùng how much để hỏi lượng. Nếu có đồ đựng, hãy xét lại từ chỉ đồ đựng.
How much rice do we need? How many bowls of rice do we need?
Rice is the food. Bowls are separate units. The food stays the same when the question changes.|Rice là gạo hoặc cơm. Bowls là từng bát riêng. Vẫn món đó nhưng cách hỏi đã đổi.
Can you say one, two, three before the noun?|Có thể nói một, hai, ba trước danh từ này không?
Ask a café about the amount of milk left. Ask again, this time counting cartons.|Hỏi quán còn bao nhiêu sữa. Hỏi lại theo số hộp.
How much milk is left? How many cartons of milk are left?
How ___ apples go into the pie?|many|much|You can count individual apples. Use the plural with many.|Có thể đếm từng quả táo. Dùng many với dạng số nhiều.
We need a little water. Ask about the amount.|How much water?|How many water?|Water here is a liquid. You could count bottles instead.|Water ở đây chỉ chất lỏng. Muốn đếm, có thể dùng đơn vị chai.
How many ___ did you buy for the class?|sheets of paper|paper|Sheets gives separate units. Paper by itself names the material here.|Sheets là từng tờ. Paper đứng riêng ở đây chỉ chất liệu.
How much luggage can we take? Ask about individual cases.|How many cases can we take?|How much cases can we take?|Luggage groups the bags together. Cases is a plural count noun.|Luggage chỉ hành lý nói chung. Cases là danh từ đếm được số nhiều.
`);
 skill('patterns','B1','school specialist advanced work interviews toeic','',`
Learn what follows a verb|Học phần theo sau động từ
Choose a following verb form by checking the first verb.|Dựa vào động từ đầu để chọn dạng động từ theo sau.
Learn short frames with the main verb. Enjoy doing something and decide to do something express different relationships. Some verbs accept both patterns. With stop, the choice changes the meaning.|Học động từ chính trong cụm ngắn. Enjoy doing something là thích làm gì, decide to do something là quyết định làm gì. Có động từ đi với cả hai dạng. Với stop, cách chọn làm thay đổi nghĩa.
We stopped chatting. We stopped to chat.
In the first, the conversation ended. In the second, we paused another activity in order to talk. Try adding “in order” before to.|Ở câu đầu, cuộc trò chuyện kết thúc. Ở câu sau, chúng tôi dừng việc khác để nói chuyện. Thử thêm “in order” trước to.
Was the action after stop already happening?|Hành động sau stop đã diễn ra từ trước chưa?
A runner regularly checks her phone, then gives up the habit. Another runner pauses for one check. Write both stories.|Một người chạy bộ thường xem điện thoại rồi bỏ thói quen ấy. Người khác tạm dừng để xem một lần. Viết cả hai câu chuyện.
She stopped checking her phone. Her friend stopped to check his.
The room went silent. Everyone stopped ___.|talking|to talk|Talking was in progress and ended. To talk would make conversation the purpose.|Mọi người đang nói thì ngừng. “To talk” sẽ biến trò chuyện thành mục đích.
We enjoy ___ new places on foot.|exploring|to explore|Use enjoy with the -ing form of a following action.|Khi hành động theo sau enjoy, dùng dạng -ing.
What did the group decide ___ next?|to study|studying|Learn the whole pattern decide to do something.|Học cả cụm decide to do something, quyết định làm gì.
I stopped to buy bread. What was my purpose?|buying bread|ending a shopping habit|Read it as “in order to buy bread”. It gives a purpose.|Có thể hiểu là “in order to buy bread”, để mua bánh mì.
`);
 skill('reasoning','B2','academic advanced software business ielts toefl specialist school','',`
Find the missing step in an argument|Tìm mắt xích còn thiếu trong lập luận
Name what would have to be true for evidence to support a recommendation.|Nêu điều kiện cần để bằng chứng có thể hỗ trợ một đề xuất.
Underline the observation and circle the proposed action. Ask what connects them. Try a counterexample where the observation stays true but the plan would fail. That tells you which assumption to check.|Gạch dưới quan sát và khoanh đề xuất. Tìm điều nối chúng. Thử nêu phản ví dụ trong đó quan sát vẫn đúng mà kế hoạch lại không hiệu quả. Từ đó xác định giả định cần kiểm tra.
Students queue for the printer. A second printer will shorten the wait.
That works if printing is the bottleneck. If everyone waits at the same payment desk first, another printer might make little difference.|Lập luận hợp lý nếu khâu in gây chậm. Nếu ai cũng phải chờ ở cùng một quầy thanh toán, thêm máy in có thể chẳng giúp được bao nhiêu.
Which link in the process could keep people waiting?|Khâu nào vẫn có thể khiến mọi người phải chờ?
Test this proposal with a counterexample. Our classes are full, so moving online will solve the capacity problem.|Dùng phản ví dụ để thử đề xuất này. Lớp đã đầy nên chuyển sang học trực tuyến sẽ giải quyết được vấn đề sức chứa.
If tutors can mark only twenty essays each, a larger online room will not remove that limit.
The café has a queue, so add a till. Which fact most weakens the plan?|People are waiting for the oven.|One till handles every payment.|A till cannot speed up baking. A single payment point could itself cause a delay.|Thêm quầy không giúp nướng nhanh hơn. Chỉ có một quầy thanh toán lại có thể là nguyên nhân chậm.
Few visitors use the map. Make the print larger. Which explanation would support this?|Visitors cannot read the labels.|Visitors know the route by heart.|Larger letters address legibility. Familiar visitors may have no need for a map.|Chữ lớn giúp dễ đọc. Người thuộc đường có thể không cần bản đồ.
Everyone who replied liked the change. Therefore the whole club approves. What is missing?|the views of nonrespondents|the opinion of each respondent|The first claim covers respondents. Silent members may disagree.|Nhận định đầu chỉ xét người trả lời. Người im lặng có thể phản đối.
A shop plans to add seats for passing walkers. Which finding directly supports the idea that seats would make those walkers want to visit?|Walkers say a place to rest would draw them in.|The shop already sells maps.|Walkers link their intentions to seating. This is evidence of interest, not a count of future visits.|Người đi bộ liên hệ ý định của họ với chỗ nghỉ. Điều này cho thấy sự quan tâm, chưa cho biết số lượt ghé sau này.
`);
 bridges(skill);
 return lessons;
}
