// Original Atlas vocabulary lessons. Each row gives a meaning in both
// languages, a model sentence and a different situation for retrieval.
// The first three choices contrast terms in this lesson. The last two are
// recalled from letter cues, without exposing a list of possible answers.
const alternativeSpellings={
  labour:'labor',laboured:'labored',generalisability:'generalizability'
};
function lesson(level,slug,title,objective,rows,kind='collocation') {
  const lexicon=rows.map(([term,en,vi,example,,type])=>({term,kind:type??(term.includes(' ')?kind:'word'),en,vi,example}));
  const items=rows.map(([term,en,vi,,prompt],index)=>{
    const why=['“'+term+'” means “'+en+'”.','“'+term+'” nghĩa là “'+vi+'”.'];
    const keys=[term];
    if(index>=3){
      if(alternativeSpellings[term])keys.push(alternativeSpellings[term]);
      const cue=term.split(' ').map(word=>word[0]+'·'.repeat(word.length-1)).join(' ');
      return {prompt:prompt+' ('+cue+')',keys,why};
    }
    const options=[rows[index+1][0],rows[index+2][0]];
    options.splice(slug.charCodeAt(index)%3,0,term);
    return {prompt,options,keys,why};
  });
  return {id:'course-'+level.toLowerCase()+'-'+slug+'-v1',level,kind:'expressions',title,objective,examples:lexicon.map(entry=>entry.example),recall:true,lexicon,items};
}

export const extraUnits=[
lesson('A1','fruit-salad',['Fruit salad','Trái cây trộn'],['Follow simple kitchen instructions','Làm theo hướng dẫn trong bếp'],[
 ['peel','take the skin off fruit or vegetables','gọt hoặc bóc vỏ','Peel the bananas first.','I do not want the skin. Please ___ the apple.'],
 ['slice','cut into thin, flat pieces','thái lát','Slice a pear for the salad.','I need thin circles of lemon. Can you ___ it for me?'],
 ['pour','make a liquid flow from a container','rót chất lỏng','Pour the juice into a cup.','Please ___ some cold water from the jug into my glass.'],
 ['mix','put different things together and stir them','trộn đều','Mix the fruit with yogurt.','Use a spoon to ___ the eggs and milk together.'],
 ['taste','try a little food to see how it is','nếm thử','Taste the salad before you add sugar.','Is the soup salty? Please ___ it and tell me.'],
]),
lesson('A1','schoolbag',['In my schoolbag','Trong cặp sách'],['Name things you use in class','Gọi tên đồ dùng học tập'],[
 ['ruler','a tool for measuring and drawing lines','thước kẻ','My ruler is thirty centimetres long.','I need to draw a straight line. May I use your ___?'],
 ['eraser','something that removes pencil marks','tẩy bút chì','Use the eraser to rub out the old name.','I made a mistake in pencil. Can I have an ___?'],
 ['notebook','a book with pages to write on','quyển vở','I write words in my notebook.','Our teacher asks us to write on a new page in our ___.'],
 ['pencil','a tool for writing that makes marks you can rub out','bút chì','My pencil is short now.','I draw in ___ first so I can change the lines.'],
 ['glue','something that sticks things together','keo dán','We need glue for our paper flowers.','Use some ___ to stick the photo on the card.'],
]),
lesson('A1','weather-window',['Out of the window','Ngoài cửa sổ'],['Describe the weather you see','Tả thời tiết qua cửa sổ'],[
 ['sunny','bright with light from the sun','có nắng','It is warm and sunny in the park.','The sky is clear and the sun is bright. It is ___.'],
 ['windy','with a lot of moving air','có gió mạnh','It is too windy for my hat.','The air is pushing the trees from side to side. It is very ___.'],
 ['foggy','full of low cloud that makes it hard to see','có sương mù','On foggy mornings the school looks grey.','I can hardly see the houses across the road. It is ___.'],
 ['rainy','with a lot of water falling from the sky','có mưa','I wear boots on rainy days.','Water falls from the clouds every day in the ___ season.'],
 ['snowy','with white snow on the ground or in the air','có tuyết','The children play on a snowy hill.','A white blanket of snow covers the town. What a ___ day!'],
]),
lesson('A1','bedroom-tidy',['A tidy bedroom','Phòng ngủ gọn gàng'],['Choose where to put things away','Chọn chỗ cất đồ'],[
 ['shelf','a flat board for things such as books','kệ để đồ','My toy bus is on the top shelf.','Put these books on the long wooden ___ on the wall.'],
 ['drawer','a box that slides in and out of a desk or cupboard','ngăn kéo','My desk has a drawer for pens.','Pull out the top ___ to find a pair of socks.'],
 ['hanger','a shaped frame with a hook for clothes','móc áo','Here is a hanger for your dress.','Use this ___ with a hook to hang up your shirt.'],
 ['basket','an open container often used for carrying things','cái giỏ','The cat sleeps in the basket.','My dirty clothes go into a big laundry ___ with two handles.'],
 ['pillow','a soft support for your head in bed','gối nằm','I like a soft pillow.','At night I put my head on my ___ and close my eyes.'],
]),
lesson('A1','park-moves',['A day in the park','Một ngày ở công viên'],['Match movement words to actions','Gọi tên các động tác'],[
 ['climb','go up using your feet and often your hands','leo lên','I can climb this hill.','Use your hands and feet to ___ the ladder.'],
 ['throw','send something through the air with your hand','ném','Please throw the ball to me.','Take the ball in one hand and ___ it across the line.'],
 ['catch','stop and hold something moving towards you','bắt lấy','Can you catch this ball?','The ball is coming towards you. Open your hands and ___ it!'],
 ['jump','push off the ground with your feet','nhảy lên','We jump over a little stream.','Bend your knees and ___ high into the air.'],
 ['kick','hit something with your foot','đá bằng chân','I kick the ball to Linh.','Use your foot to ___ the ball into the goal.'],
]),
lesson('A1','pet-care',['Pets at home','Thú cưng trong nhà'],['Identify animal body parts','Nhận biết các bộ phận của con vật'],[
 ['tail','the part that sticks out at the back of an animal','đuôi','My cat has a long tail.','The dog moves its ___ from side to side when I come home.'],
 ['beak','the hard mouth of a bird','mỏ chim','The bird has a yellow beak.','The little bird picks up a seed in its ___.'],
 ['wing','a body part a bird uses to fly','cánh chim','The bird opens one wing.','A bird has one ___ on each side of its body for flying.'],
 ['paw','the foot of a dog or cat','bàn chân chó mèo','The kitten puts a paw on my knee.','My dog lifts one front ___ to shake hands.'],
 ['fur','the soft hair on many animals','bộ lông thú','My rabbit has grey fur.','The kitten has soft white ___ all over its body.'],
]),
lesson('A1','family-photo',['The family photo','Bức ảnh gia đình'],['Explain how relatives are connected','Nói về quan hệ họ hàng'],[
 ['aunt','a sister of your mother or father','cô, dì hoặc bác gái','My aunt is my mum’s sister.','Dad has one sister. She is my ___.'],
 ['uncle','a brother of your mother or father','chú, cậu hoặc bác trai','My uncle is Dad’s brother.','My mother has a brother. He is my ___.'],
 ['cousin','a child of your aunt or uncle','anh chị em họ','My cousin and I are both ten.','My aunt has a baby. The baby is my ___.'],
 ['grandmother','your mother’s or father’s mother','bà nội hoặc bà ngoại','My grandmother lives with us.','My father’s mother is my ___.'],
 ['grandfather','your mother’s or father’s father','ông nội hoặc ông ngoại','My grandfather likes old songs.','My mother’s father is my ___.'],
]),
lesson('A1','fruit-shop',['At the fruit stall','Ở quầy trái cây'],['Describe how food tastes and feels','Tả vị và độ mềm cứng của thức ăn'],[
 ['sour','having a sharp taste like a lemon','có vị chua','These green apples are sour.','This lemon makes me close my eyes. It tastes very ___.'],
 ['sweet','tasting like sugar','có vị ngọt','This mango is very sweet.','The tea tastes like sugar because it has honey in it. It is ___.'],
 ['soft','easy to press or cut','mềm','The banana is soft now.','I can press this fruit flat with one finger. It is ___.'],
 ['hard','difficult to press or break','cứng','The green pear is still hard.','This nut is as ___ as a stone. I cannot break it.'],
 ['salty','tasting of salt','có vị mặn','These nuts are too salty.','There is too much salt on the chips. They taste ___.'],
]),
lesson('A2','market-list',['Shopping by weight','Đi chợ mua thực phẩm'],['Use containers and units for food','Dùng đơn vị và đồ đựng khi mua đồ ăn'],[
 ['loaf','bread baked in a single large piece','ổ bánh mì','One loaf of bread will be enough.','Could you cut this ___ of bread into eight slices?'],
 ['jar','a glass container with a wide opening and a lid','lọ thủy tinh','We bought a jar of orange jam.','Spoon some honey out of that glass ___.'],
 ['bunch','things joined or held together','nải, bó hoặc chùm','Is this bunch of grapes fresh?','Please buy a ___ of bananas. Six together would be fine.'],
 ['kilo','a thousand grams','ki-lô-gam','A kilo of onions costs two euros.','These potatoes weigh 500 grams. That is half a ___.'],
 ['dozen','a group of twelve','một tá','I need a dozen eggs.','There are twelve rolls in this bag. That is a ___.'],
]),
lesson('A2','garden',['Growing beans','Trồng đậu'],['Explain how to grow a plant','Mô tả cách trồng cây'],[
 ['soil','the earth that plants grow in','đất trồng','Put soil in a pot.','Fill this empty pot with dark brown ___ before you plant anything.'],
 ['seed','the small part from which a new plant can grow','hạt giống','Plant one bean seed in each pot.','A tiny apple ___ can grow into a tree.'],
 ['root','part of a plant that takes in water from the ground','rễ cây','One long root came out of the bean.','Do not pull on the plant. You might damage the ___ under the ground.'],
 ['leaf','a flat green part of a plant','lá cây','The first leaf appeared on Friday.','A yellow ___ fell from the tree onto my book.'],
 ['water','give a plant the water it needs','tưới nước','Water the beans every morning.','The soil is dry. Use this can to ___ the flowers.'],
]),
lesson('A2','bus-route',['The last bus','Chuyến xe cuối'],['Read a bus timetable and plan a trip','Xem giờ xe buýt để lên kế hoạch đi lại'],[
 ['fare','the price you pay for a journey','giá vé','The bus fare is three pounds.','Students only pay half the usual ___ on this route.'],
 ['route','the way a bus goes between places','tuyến đường','Our route goes past the library.','Which bus ___ goes through both the old town and the market?'],
 ['delay','a wait that makes something late','sự chậm trễ','Traffic caused a short delay.','The station clock says ten, but the nine o’clock bus is still here. What a long ___!'],
 ['timetable','a list of planned arrival or departure times','bảng giờ xe chạy','The new timetable starts next week.','Check the ___ for all the departure times on Sunday.'],
 ['stop','a place where people wait for a bus','trạm xe buýt','The next stop is City Hall.','Wait at the bus ___ opposite the cinema.'],
]),
lesson('A2','weekend-wash',['Laundry day','Ngày giặt đồ'],['Describe what to do with dirty clothes','Mô tả cách giặt và phơi quần áo'],[
 ['sort','put things into separate groups','phân loại','Sort clothes by colour.','Please ___ the socks into two groups, white and black.'],
 ['soak','leave in liquid for a while','ngâm','Soak the shirt in cold water.','Leave this towel to ___ in the bucket for ten minutes.'],
 ['rinse','use clean water to remove soap or dirt','xả sạch bằng nước','Rinse the skirt twice.','Run clean water over the dress to ___ the soap out.'],
 ['hang','put something up so it falls freely','treo lên','Hang wet things outside.','Use these clips to ___ the washing on the line.'],
 ['fold','bend one part over another','gấp lại','Fold the dry sheets in half.','Please ___ the towels into small squares for the cupboard.'],
]),
lesson('A2','post',['Sending a present','Gửi quà qua bưu điện'],['Prepare a parcel and check its delivery','Chuẩn bị và theo dõi bưu kiện'],[
 ['wrap','cover something with paper or other material','gói lại','Wrap the book in brown paper.','I have gift paper to ___ the birthday present.'],
 ['weigh','measure how heavy something is','cân','They weigh the parcel at the counter.','Put the box on these scales so we can ___ it.'],
 ['address','the details of where someone lives or works','địa chỉ','Write my new address on the front.','I have her name but no street or house number. What is her ___?'],
 ['stamp','a small label you buy to send a letter','tem thư','The stamp shows a red bird.','Stick this ___ in the top corner of your envelope.'],
 ['track','follow the progress of something','theo dõi hành trình','You can track your order online.','Use this number to ___ your parcel and see where it is now.'],
]),
lesson('A2','bookshop',['At the library','Ở thư viện'],['Borrow and return books on time','Mượn và trả sách đúng hạn'],[
 ['borrow','take something that you must give back','mượn','May I borrow this book?','I cannot buy the guide. Can I ___ it for a week?'],
 ['reserve','ask for something to be kept for you','đặt trước','Let’s reserve two seats.','All copies are out. Can I ___ the next one that comes in?'],
 ['renew','extend the time you may keep something','gia hạn','We can renew the loan online.','I need another week to finish this book. Can I ___ my loan?'],
 ['overdue','late in being returned','quá hạn','That magazine is overdue.','This novel was due on Monday. It is now three days ___.'],
 ['return','give something back','trả lại','Please return the map tomorrow.','I have finished the stories. I can ___ the book today.'],
]),
lesson('A2','hotel',['A weekend away','Nghỉ cuối tuần xa nhà'],['Ask for things you need at a hotel','Hỏi dịch vụ ở khách sạn'],[
 ['reception','the desk where hotel guests arrive and ask for help','quầy lễ tân','Leave your room key at reception.','Ask the person at ___ to call us a taxi.'],
 ['lift','a small room that carries people between floors','thang máy','The lift stops on every floor.','My bag is heavy. I will take the ___ up to floor six.'],
 ['balcony','a small outdoor area upstairs with a rail around it','ban công','Our balcony looks over the sea.','Open the glass door and step outside onto the ___ to enjoy the view.'],
 ['towel','a piece of cloth for drying yourself','khăn tắm','Can I have a clean towel?','I need a dry ___ after my shower.'],
 ['blanket','a warm cover for a bed','chăn đắp','We asked for an extra blanket.','The night is cold. Please put another ___ on my bed.'],
]),
lesson('A2','friendly-match',['A friendly match','Trận giao hữu'],['Describe the result of a game','Nói về kết quả thi đấu'],[
 ['score','get a point or a goal','ghi điểm hoặc ghi bàn','Can our team score again?','We need one more goal. Who will ___ it?'],
 ['beat','win against a person or team','đánh bại','We beat the visitors by two points.','Our team won 3–1. We managed to ___ the champions!'],
 ['draw','a result in which both sides have the same score','trận hòa','The match ended in a draw.','Each team scored twice. The final result was a ___.'],
 ['winner','the person or team in first place','người hoặc đội thắng','The winner took home a cup.','Mai came first in the race. She is the ___.'],
 ['prize','something given for doing well in a competition','giải thưởng','The first prize was a new bike.','What did you get for coming second? My ___ was a football.'],
]),
lesson('B1','missed-bus',['Before the train leaves','Trước giờ tàu chạy'],['Describe changes to travel plans','Kể về thay đổi trong chuyến đi'],[
 ['set off','begin a journey','khởi hành','We set off before sunrise.','The drive takes two hours. If we want to arrive by eight, we need to ___ by six.'],
 ['turn back','reverse direction to go back where you came from','quay về điểm xuất phát','We had to turn back for my passport.','The road ends here. We will have to ___ and drive home.'],
 ['break down','stop working during a journey','hỏng giữa đường','Old buses sometimes break down.','If the engine stops again, our van may ___ halfway to the station.'],
 ['pick up','collect a person or thing','đón người hoặc lấy đồ','Could you pick up the tickets?','Can we ___ my sister from the library before we go home?'],
 ['drop off','take someone to a place and leave them there','đưa ai đến nơi rồi đi tiếp','I will drop off the children at school.','Please ___ the passengers at the gate before you park the coach.'],
],'phrasal-verb'),
lesson('B1','rehearsal',['A first performance','Lần đầu biểu diễn'],['Describe the stages of putting on a play','Mô tả các bước dàn dựng một vở kịch'],[
 ['audition','a short performance to try to get a part','buổi thử vai','I read two lines at my audition.','Before choosing anyone for the role, the director invited each actor to an ___.'],
 ['rehearsal','a practice session before a performance','buổi diễn tập','Our last rehearsal went well.','The play opens tomorrow. Today we have one final ___ to practise the ending.'],
 ['costume','clothes worn to play a character','trang phục biểu diễn','My costume includes a silver coat.','The tailor made a long cape and a tall hat for my wizard ___.'],
 ['scenery','the painted and built background on stage','phông cảnh sân khấu','We painted the scenery ourselves.','The builders made a castle and a forest as ___ for the school play.'],
 ['applause','the sound of people clapping to show approval','tiếng vỗ tay tán thưởng','The applause lasted a full minute.','When the curtain came down, everyone clapped. We could still hear the ___ backstage.'],
]),
lesson('B1','same-house',['Sharing a flat','Ở chung căn hộ'],['Agree on house rules and responsibilities','Thống nhất nội quy và phân công việc nhà'],[
 ['split the bill','share the amount that has to be paid','chia tiền phải trả','We usually split the bill equally.','The electricity cost £60. If we ___ equally, each of us will pay £30.'],
 ['take turns','do something one after another in an agreed order','thay phiên nhau','We take turns cooking dinner.','I clean on Monday and you clean on Tuesday. We ___ doing the cleaning.'],
 ['keep the noise down','avoid being too loud','hạn chế tiếng ồn','Please keep the noise down tonight.','The baby upstairs is asleep. Could you ___ by lowering the volume?'],
 ['make room','clear enough space','dành chỗ trống','Can you make room in the fridge?','I moved my bike to ___ for yours in the hall.'],
 ['do the dishes','wash used plates and cooking equipment','rửa bát đĩa','After we eat, I do the dishes.','The sink is full of dirty plates. It is my turn to ___.'],
]),
lesson('B1','online-learning',['Joining a video class','Vào lớp trực tuyến'],['Use controls during an online lesson','Dùng các chức năng khi học trực tuyến'],[
 ['log in','enter an account using your details','đăng nhập','I log in with my school account.','Enter your username and password to ___ to the class website.'],
 ['scroll down','move the view towards the bottom of a page','cuộn xuống','Scroll down to see the photos.','The answers are below the picture. Use the wheel on your mouse to ___.'],
 ['zoom in','make part of an image look larger','phóng to','Zoom in on the map.','I cannot read the small print. Can you ___ so the letters look bigger?'],
 ['fill in','write the required details in spaces','điền thông tin','Please fill in your name.','There are two empty boxes for dates. Please ___ both boxes.'],
 ['log out','end your session on an account','đăng xuất','Do not forget to log out.','After the class, ___ of the account before the next student uses the computer.'],
],'phrasal-verb'),
lesson('B1','first-shift',['A first job','Công việc đầu tiên'],['Understand a job advertisement','Đọc hiểu tin tuyển dụng'],[
 ['vacancy','a job that is available','vị trí đang tuyển','There is a vacancy at the bakery.','The bookshop needs another assistant. It has posted a notice about the ___.'],
 ['experience','knowledge or skill gained by doing something','kinh nghiệm','No previous experience is needed.','Applicants must have at least two years of ___ working in a café.'],
 ['shift','a scheduled period of work','ca làm việc','My shift ends at four.','I work from midnight until six in the morning. I am on the night ___.'],
 ['wage','money paid for work, often calculated by the hour','tiền công','The hourly wage is listed here.','How much will I earn for each hour? What is the hourly ___?'],
 ['training','instruction and practice to learn a skill','đào tạo','The shop provides free training.','Before you use the till, you will get two days of ___ to learn how it works.'],
]),
lesson('B1','making-amends',['A misunderstanding','Một chuyện hiểu lầm'],['Repair a friendship with common phrases','Dùng cụm từ thường gặp khi làm hòa'],[
 ['lose your temper','become angry and stop controlling your reactions','nổi nóng','Count to ten before you lose your temper.','You often shout when you get angry. What makes you ___ so quickly?'],
 ['take sides','support one person in an argument','đứng về một phía','I did not want to take sides.','Both my friends want me to agree with them. I do not want to ___ in their argument.'],
 ['clear the air','discuss a problem to remove bad feelings','nói chuyện để giải tỏa khúc mắc','A short chat could clear the air.','The silence is uncomfortable. Let’s talk about our disagreement and ___.'],
 ['say sorry','express regret for what you did','nói lời xin lỗi','I called to say sorry for being late.','I know I hurt you. I have come to ___ for what I said.'],
 ['make up','become friends again after an argument','làm hòa','I hope the twins make up soon.','They have stopped arguing. Will they ___ and be friends again?','phrasal-verb'],
],'expression'),
lesson('B1','neighbourhood',['A neighbourhood project','Dự án khu phố'],['Organise a volunteer event','Tổ chức hoạt động tình nguyện'],[
 ['raise funds','collect money for a purpose','gây quỹ','We sell cakes to raise funds.','We hope to ___ for books by asking families to donate money.'],
 ['spread the word','tell other people about something','báo cho nhiều người biết','The students helped spread the word.','Please ___ about the event by telling all your friends.'],
 ['lend a hand','help somebody with a task','giúp một tay','Can I lend a hand in the kitchen?','This table is too heavy for me. Could you ___ and carry one end?'],
 ['take part','join an activity','tham gia','Several neighbours will take part.','Last year I only watched the race. This year I want to ___ in it.'],
 ['make a difference','have a noticeable effect','tạo ra thay đổi đáng kể','Even one extra volunteer can make a difference.','A few hours of your time could really ___ to an older neighbour who feels lonely.'],
],'expression'),
lesson('B1','campsite',['A night outdoors','Một đêm ngoài trời'],['Describe preparations for camping','Mô tả việc chuẩn bị cắm trại'],[
 ['put up','build or raise something into position','dựng lên','We put up a tent near the lake.','Before we can sleep inside, we need to ___ our tent.'],
 ['lay out','arrange things where you can see or use them','bày ra','Lay out the map on the table.','Empty the bag and ___ the tools in a row on the mat.'],
 ['run out of','use all of a supply','dùng hết','We may run out of bread.','Only half a bottle remains. If we do not refill it, we will ___ water soon.'],
 ['pack away','put things in their proper places after use','thu dọn và cất đi','Let’s pack away the cooking pots.','After breakfast, ___ the plates in their box.'],
 ['tidy up','make a place neat again','dọn dẹp cho gọn','We tidy up before leaving.','The campsite is a mess. Please ___ before we go home.'],
],'phrasal-verb'),
lesson('B2','repair-shop',['At the repair shop','Ở tiệm sửa đồ'],['Discuss faults, estimates and guarantees','Trao đổi về lỗi, báo giá và bảo hành'],[
 ['fault','a problem that prevents something from working','lỗi kỹ thuật','The engineer found an electrical fault.','The motor stops every few minutes. Could you identify the ___?'],
 ['estimate','an approximate calculation of a likely cost','chi phí dự tính','The estimate was lower than I expected.','We cannot give an exact price yet, but here is a rough ___.'],
 ['warranty','a written promise to fix specified problems for a period','cam kết bảo hành','The motor has a two-year warranty.','The shop will repair the screen for free if the damage is covered by the ___.'],
 ['replacement','something used in place of another item','vật thay thế','They sent a replacement for the broken handle.','The original part cannot be repaired. We will need to order a ___.'],
 ['labour','the work involved in a job','công lao động','The bill includes parts and labour.','The parts only cost £20, but they charged £80 for three hours of ___.'],
]),
lesson('B2','minutes-meeting',['At a committee meeting','Trong cuộc họp ban tổ chức'],['Follow the stages of a formal meeting','Theo dõi trình tự cuộc họp chính thức'],[
 ['agenda','a list of matters to discuss','chương trình họp','Safety is the first item on the agenda.','Please send topics for discussion before I prepare tomorrow’s ___.'],
 ['minutes','a written record of a meeting','biên bản cuộc họp','Did anyone take minutes?','The secretary recorded the decisions and circulated the ___ after the meeting.'],
 ['motion','a formal proposal put to a meeting','đề xuất chính thức để biểu quyết','The motion passed by one vote.','The chair invited members to vote on the ___ to extend opening hours.'],
 ['abstain','choose not to vote either way','không bỏ phiếu cho bên nào','Two members chose to abstain.','I have a personal interest in the decision. I will ___ from voting.'],
 ['adjourn','formally stop a meeting until a later time','tạm hoãn cuộc họp','They agreed to adjourn until Monday.','We still have two items left. Shall we ___ the meeting and continue after lunch?'],
]),
lesson('B2','planning-day',['An impossible schedule','Lịch hẹn kín mít'],['Renegotiate dates and commitments','Thỏa thuận lại lịch và cam kết'],[
 ['bring forward','move to an earlier time','dời lịch lên sớm hơn','Can we bring forward the deadline?','The speaker must leave early. Could we ___ the talk from four to two?'],
 ['put off','delay until a later time','trì hoãn','We put off the trip for a week.','The room is unavailable today. Let’s ___ the meeting until tomorrow.'],
 ['fit in','find time in a busy schedule for something','thu xếp thời gian cho việc gì','Can you fit in a short call?','I only have fifteen minutes free. Could I ___ a quick appointment between classes?'],
 ['call off','decide that a planned event will not happen','hủy bỏ','They may call off the match.','The organisers have decided to ___ the event altogether and refund every ticket.'],
 ['free up','make something available for use','giải phóng thời gian hoặc nguồn lực','A shorter commute will free up an hour.','Sharing the paperwork will ___ more time for visits.'],
],'phrasal-verb'),
lesson('B2','reviews',['A film worth seeing','Bộ phim đáng xem'],['Review a film beyond the plot','Nhận xét phim qua nhiều khía cạnh'],[
 ['cast','all the actors in a film or play','dàn diễn viên','The cast includes two newcomers.','The performances are excellent, thanks to an exceptionally talented ___.'],
 ['pace','the speed at which a story develops','nhịp kể chuyện','The pace slows after the first scene.','So much happens in the final minutes that the ___ feels rushed.'],
 ['setting','the time and place in which a story happens','bối cảnh','The setting is a seaside town in 1960.','Ancient Rome makes an impressive ___ for this drama.'],
 ['soundtrack','the recorded music and sounds of a film','phần âm thanh và nhạc phim','I bought the soundtrack after the screening.','The images are ordinary, but the music on the ___ is unforgettable.'],
 ['twist','an unexpected change in a story','bước ngoặt bất ngờ','I never saw that twist coming.','Just when we think we know who sent the letter, a surprising plot ___ changes everything.'],
]),
lesson('B2','neighbours',['When a new café opens','Khi quán cà phê mới mở'],['Express contrasting reactions to a change','Diễn đạt ý kiến trái chiều về thay đổi'],[
 ['welcome','respond positively to something','hoan nghênh','I welcome the longer opening hours.','A meeting place is exactly what we wanted. We warmly ___ the decision.'],
 ['oppose','disagree with a plan and want to stop it','phản đối','Some residents oppose the extension.','People who want the plans rejected intend to ___ the development.'],
 ['question','express doubt about something','đặt nghi vấn','Shopkeepers question the need for another car park.','The figures do not add up. I ___ the accuracy of the report.'],
 ['tolerate','accept something unpleasant without trying to stop it','chịu được, chấp nhận điều khó chịu','We can tolerate a little noise.','The chairs look awful, but I can ___ them for a few weeks.'],
 ['resent','feel angry about something seen as unfair','ấm ức vì thấy bất công','Residents resent being ignored.','I deeply ___ being blamed for a decision I had no part in.'],
]),
lesson('B2','job-search',['Applying for a job','Nộp hồ sơ xin việc'],['Interpret recruitment decisions','Hiểu các bước tuyển dụng'],[
 ['shortlist','select a small number to consider further','chọn vào danh sách rút gọn','We can shortlist six candidates for interview.','Out of 200 applications, we will ___ just ten for the next stage.'],
 ['withdraw','remove yourself or your application from consideration','rút hồ sơ','I may withdraw my application.','I have accepted another position, so I wish to ___ my application.'],
 ['appoint','choose someone officially for a position','bổ nhiệm','We hope to appoint a new director.','After the final interviews the board will ___ a new manager to lead the team.'],
 ['reference','a statement about a candidate from someone who knows their work','lời nhận xét giới thiệu ứng viên','My tutor wrote a reference for me.','The employer asked my previous supervisor to provide a written ___.'],
 ['probation','a trial period in a new job','thời gian thử việc','She is still on probation.','My performance will be reviewed at the end of three months on ___.'],
]),
lesson('B2','essay-stance',['An argument on paper','Lập luận trong bài viết'],['Connect evidence to an argument','Liên kết dẫn chứng với lập luận'],[
 ['put forward','present an idea for discussion','đưa ra để thảo luận','The author puts forward a new theory.','In the opening paragraph, I will ___ my own proposal for improving the park.'],
 ['build on','develop an existing idea further','phát triển thêm từ nền tảng sẵn có','This study builds on earlier work.','I want to extend your idea. May I ___ your suggestion by adding an evening service?'],
 ['point out','draw attention to a fact','chỉ ra','The writer points out a gap.','Readers might miss one detail. Let me ___ that the samples came from a single street.'],
 ['sum up','give the main points briefly','tóm tắt','I will sum up our discussion.','To finish the essay, ___ your main arguments in two sentences.'],
 ['account for','explain the cause of something','giải thích nguyên nhân','The holidays may account for the drop in attendance.','Can a change in the timetable ___ the increase in late arrivals?'],
],'phrasal-verb'),
lesson('B2','sustainability',['Second-hand choices','Chọn đồ đã qua sử dụng'],['Describe materials and product life','Mô tả vật liệu và tuổi thọ sản phẩm'],[
 ['durable','able to last a long time without damage','bền chắc','The cloth is surprisingly durable.','Even after years of heavy use, the fabric looks new. It is extremely ___.'],
 ['disposable','designed to be thrown away after use','dùng một lần rồi bỏ','We no longer buy disposable cups.','The café threw away its ___ spoons after just one use.'],
 ['reusable','designed to be used more than once','có thể dùng lại nhiều lần','Bring a reusable bottle.','Wash these bags after each trip. They are ___ and need not be thrown away.'],
 ['biodegradable','able to break down naturally through living organisms','có khả năng phân hủy sinh học','They tested biodegradable packaging.','Microorganisms can break down this material naturally. It is ___.'],
 ['refurbished','restored to good condition after previous use','đã được tân trang','I bought a refurbished laptop.','The shop repairs used tablets, tests them and sells them as ___ devices.'],
]),
lesson('C1','argument',['An editorial dispute','Bất đồng trong ban biên tập'],['Distinguish agreement, qualification and denial','Phân biệt đồng ý, bổ sung giới hạn và phủ nhận'],[
 ['concede','accept a point despite initial reluctance','thừa nhận dù chưa muốn đồng ý','I concede that the dates are uncertain.','Although I still support the article, I must ___ that its critics have a point.'],
 ['qualify','limit a statement by adding a condition','bổ sung điều kiện để giới hạn nhận định','Let me qualify my earlier remark.','By adding “within this sample”, you ___ the claim and make its scope clear.'],
 ['retract','withdraw a statement publicly','công khai rút lại lời đã nói','The editor agreed to retract the allegation.','The paper plans to ___ the false claim and remove it from the record.'],
 ['corroborate','provide independent support for an account','cung cấp bằng chứng độc lập xác nhận lời kể','Two witnesses corroborate her version.','Can any independent records ___ the witness’s account of the journey?'],
 ['repudiate','reject a claim or position forcefully','bác bỏ dứt khoát','The authors repudiate that interpretation.','We categorically ___ the suggestion that our silence implied consent.'],
]),
lesson('C1','research-limits',['Behind the survey','Đằng sau cuộc khảo sát'],['Identify limitations in research design','Nhận ra hạn chế trong thiết kế nghiên cứu'],[
 ['bias','a systematic tendency that distorts the result','sai lệch có hệ thống','We checked for selection bias.','A survey of swimmers alone may favour a new pool because of selection ___.'],
 ['attrition','the gradual loss of participants over time','việc người tham gia dần rời nghiên cứu','Participant attrition was high in year two.','Many volunteers dropped out between interviews. The study suffered from high ___.'],
 ['confounder','a separate factor that can distort an apparent relationship','yếu tố gây nhiễu','Prior experience may be a confounder.','Age could affect both club membership and exercise habits. In this comparison, age is a potential ___.'],
 ['replication','a repeat study designed to check earlier findings','nghiên cứu lặp lại để kiểm chứng','The result awaits independent replication.','A second team repeated the experiment to see whether the result held. This was an attempt at ___.'],
 ['generalisability','the extent to which a finding applies beyond the group studied','mức độ có thể khái quát kết quả','The narrow sample limits generalisability.','Would the same result apply outside the capital? That question concerns the finding’s ___.'],
]),
lesson('C1','discourse',['Reading between paragraphs','Mạch ý giữa các đoạn'],['Follow shifts in the direction of an argument','Theo dõi cách lập luận chuyển hướng'],[
 ['by contrast','to introduce a difference','trái lại','By contrast, summer visits increased.','Urban rents rose. ___, rents in nearby villages fell.'],
 ['likewise','to introduce a similar case','tương tự','Likewise, the younger group preferred mornings.','The first team benefited from extra practice. ___, the second team improved after more training.'],
 ['nevertheless','despite what has just been said','tuy vậy','The scheme was expensive. Nevertheless, it survived.','The venue was remote. ___, every ticket sold within minutes.'],
 ['for instance','to give a specific example','chẳng hạn','Several routes, for instance the coastal path, need signs.','Some fruits last for months. Apples, ___, can keep well in cool storage.'],
 ['in other words','to restate an idea in a different way','nói cách khác','It was voluntary. In other words, nobody had to go.','The findings were inconclusive. ___, the evidence did not settle the issue.'],
],'expression'),
lesson('C1','tact',['A difficult conversation','Cuộc trao đổi khó xử'],['Address sensitive issues without escalating tension','Trao đổi việc tế nhị mà không gây thêm căng thẳng'],[
 ['broach','introduce a difficult topic for discussion','mở lời về chuyện tế nhị','How should I broach the subject of money?','No one has mentioned the awkward subject yet. Who is willing to ___ it first?'],
 ['defuse','reduce the tension in a difficult situation','xoa dịu căng thẳng','A quiet apology helped defuse the tension.','As voices rose, the chair intervened to ___ the tension in the room.'],
 ['placate','make an angry person feel less angry','xoa dịu người đang tức giận','A refund might placate the customer.','To calm the furious passengers, staff offered free meals in an attempt to ___ them.'],
 ['reconcile','restore agreement or make conflicting things compatible','dung hòa, làm cho phù hợp','Can we reconcile their conflicting demands?','Both sides have valid concerns. A mediator might help us ___ our differences.'],
 ['alienate','cause someone to feel excluded or stop supporting you','khiến ai xa lánh hoặc không còn ủng hộ','A dismissive reply could alienate our volunteers.','If we ignore local concerns, we risk losing support. We must be careful not to ___ residents.'],
]),
lesson('C1','funding',['Balancing a budget','Cân đối ngân sách'],['Distinguish allocation, restraint and shortfalls','Phân biệt phân bổ, cắt giảm và thiếu hụt kinh phí'],[
 ['earmark','set aside for a particular purpose','dành riêng cho một mục đích','They earmark part of the grant for repairs.','The trustees will ___ £500 specifically for replacing windows.'],
 ['offset','counterbalance a cost or negative effect','bù đắp','Lower running costs offset the initial expense.','Savings on heating should ___ the cost of the new insulation.'],
 ['curtail','reduce the duration or extent of something','thu hẹp hoặc rút ngắn','We may have to curtail the programme.','With half its funding lost, the centre must ___ its opening hours.'],
 ['shortfall','the amount by which a total falls below what is needed','khoản thiếu hụt','Donations covered the shortfall.','We need £900 and have £750. That leaves a ___ of £150.'],
 ['contingency','a possible future event that requires preparation','tình huống bất trắc cần dự phòng','The plan covers every likely contingency.','We keep a ___ fund for unexpected repair costs.'],
]),
lesson('C1','policy-change',['From trial to routine','Từ thử nghiệm đến áp dụng'],['Explain how a policy is introduced or withdrawn','Giải thích quá trình áp dụng hoặc bãi bỏ chính sách'],[
 ['phase in','introduce gradually in stages','triển khai từng bước','They plan to phase in the new timetable.','The rules are new. We will ___ the changes over three years, starting in one district.'],
 ['scale back','reduce the size or scope of a project','thu hẹp quy mô','The team had to scale back its plans.','Instead of expanding into fifty towns, we must ___ the project to just ten.'],
 ['iron out','resolve small practical difficulties','tháo gỡ những vướng mắc nhỏ','A trial should iron out minor glitches.','Before launch, we should ___ the last few problems with the booking form.'],
 ['follow through','carry an intention to completion','thực hiện đến cùng','The board promised to follow through on its pledge.','It is easy to promise reform. Will the council ___ on that commitment?'],
 ['wind down','gradually bring an activity to an end','giảm dần hoạt động để kết thúc','The centre will wind down operations in June.','As the final contracts expire, the team will ___ the entire programme.'],
],'phrasal-verb'),
lesson('C1','historian',['Working with archives','Nghiên cứu tư liệu lưu trữ'],['Assess an archive document and its origin','Đánh giá tư liệu và xác định nguồn gốc'],[
 ['provenance','the documented origin and ownership history of an object','nguồn gốc và lịch sử sở hữu','The map’s provenance is unclear.','Letters trace the painting from its first owner to the museum. They establish its ___.'],
 ['authenticity','the quality of being genuine','tính xác thực','Experts questioned the signature’s authenticity.','Did the poet really write this letter? We need to establish its ___.'],
 ['chronology','the order in which events occurred','trình tự thời gian','The diaries helped establish a chronology.','We sorted the entries by date to reconstruct the ___ of the expedition.'],
 ['attribution','the identification of a person as the creator of a work','việc xác định tác giả','The attribution to Lin remains disputed.','Scholars now believe another painter made the portrait. They question its ___ to the master.'],
 ['discrepancy','a difference between accounts that should agree','sự chênh lệch hoặc điểm bất nhất','We found a discrepancy between the lists.','The census counts sixty houses, but the map shows fifty. How can we explain this ___?'],
]),
lesson('C1','character-voice',['A portrait in words','Chân dung qua lời văn'],['Identify the narrator’s attitude towards a character','Nhận ra thái độ của người kể đối với nhân vật'],[
 ['admiring','expressing respect or approval','đầy ngưỡng mộ','The tribute struck an admiring note.','The narrator openly praises her courage and generosity. The tone is ___.'],
 ['dismissive','treating something as unworthy of consideration','coi nhẹ, không đáng để tâm','His account is dismissive of minor objections.','“Her objections hardly deserve a reply.” This remark is plainly ___.'],
 ['wistful','showing sadness and longing for something absent','bâng khuâng tiếc nhớ','She gave a wistful account of her childhood.','He recalls their lost summers with a sad longing. The passage has a ___ tone.'],
 ['condescending','showing an exaggerated sense of superiority','trịch thượng, kẻ cả','The guide’s manner seemed condescending.','Praising an expert for understanding the simplest facts can sound ___.'],
 ['ambivalent','having conflicting feelings at the same time','có cảm xúc trái ngược đan xen','She is ambivalent about the hero.','I admire his ambition yet dislike his methods. My feelings about him are ___.'],
]),
lesson('C2','fine-judgement',['The critic’s vocabulary','Vốn từ của nhà phê bình'],['Distinguish precise types of praise and criticism','Nhận ra sắc thái trong lời khen chê'],[
 ['incisive','clear and sharp in identifying what matters','sắc sảo, đi thẳng vào trọng tâm','She offers an incisive critique of the novel.','The essay cuts straight through the confusion and isolates the central flaw. It is remarkably ___.'],
 ['perfunctory','done out of duty with little care or interest','qua loa cho xong việc','He gave the proposal a perfunctory glance.','The evaluator ticked the boxes without reading the work. The review was merely ___.'],
 ['derivative','lacking originality through heavy borrowing','bắt chước, thiếu nét riêng','The ending struck me as derivative.','Every scene imitates an earlier film. Critics dismissed the work as ___.'],
 ['laboured','showing too much effort and lacking natural ease','gượng gạo, thiếu tự nhiên','The dialogue sounds laboured.','The supposedly spontaneous jokes feel strained and ___.'],
 ['evocative','bringing strong images or feelings to mind','gợi nhiều hình ảnh hoặc cảm xúc','The poem is evocative of early spring.','The scent of cut grass vividly recalls childhood summers. It is deeply ___ of those holidays.'],
]),
lesson('C2','unstated',['What goes unsaid','Những điều không nói thẳng'],['Separate implicit meaning from deliberate ambiguity','Phân biệt hàm ý và sự mập mờ có chủ đích'],[
 ['tacit','understood without being openly expressed','ngầm hiểu, ngầm đồng ý','Their silence signalled tacit approval.','Neither side spoke about sharing the desk, yet both followed the same arrangement. Their agreement was ___.'],
 ['equivocal','open to conflicting interpretations','mập mờ, có thể hiểu theo nhiều cách','The statement was deliberately equivocal.','Carefully worded so either party could claim victory, the reply was intentionally ___.'],
 ['categorical','stated firmly and without exceptions','dứt khoát, không có ngoại lệ','The mayor issued a categorical denial.','“Under no circumstances will this happen.” The refusal could hardly be more ___.'],
 ['oblique','indirect rather than explicit','gián tiếp, nói bóng gió','Her speech made an oblique reference to the dispute.','Without naming the scandal, he made an ___ allusion to last year’s “unfortunate business”.'],
 ['unwitting','done without awareness of the relevant facts','vô tình, không hề hay biết','I became an unwitting accomplice.','She passed on the rumour in complete ignorance of its origin, an ___ participant in the deception.'],
]),
lesson('C2','debate-logic',['A debate under scrutiny','Mổ xẻ một cuộc tranh luận'],['Diagnose subtle weaknesses in reasoning','Nhận diện điểm yếu tinh vi trong lập luận'],[
 ['conflate','treat distinct things as though they were identical','đánh đồng những điều khác nhau','We should not conflate speed with efficiency.','Counting attendance as proof of engagement would ___ two quite different measures.'],
 ['presuppose','take something for granted as a starting point','mặc nhiên coi điều gì là đúng từ đầu','Such questions presuppose agreement.','By asking when we stopped meeting, you ___ that we used to meet.'],
 ['oversimplify','remove so much detail that the account becomes misleading','đơn giản hóa quá mức','Brief headlines often oversimplify events.','To reduce this complex dispute to a personal quarrel would grossly ___ matters.'],
 ['extrapolate','extend a pattern beyond the observations available','ngoại suy từ dữ liệu đã có','It is hazardous to extrapolate from a single year.','Based on just one week of sales, it is risky to ___ the trend over a decade.'],
 ['misconstrue','interpret something incorrectly','hiểu sai ý','Some may misconstrue my hesitation as reluctance.','Do not ___ my silence as agreement. I am still considering the proposal.'],
]),
lesson('C2','checks-balances',['Who can decide?','Ai có quyền quyết định?'],['Interpret limits on institutional authority','Hiểu giới hạn thẩm quyền của tổ chức'],[
 ['remit','the area of responsibility assigned to a body','phạm vi trách nhiệm được giao','Finance lies outside our remit.','The panel was only asked to examine costs. Decisions on staffing were beyond its ___.'],
 ['prerogative','a right reserved to a particular person or group','đặc quyền quyết định','Choosing the team is the captain’s prerogative.','Only the chair may call a special meeting. It is her exclusive ___.'],
 ['mandate','authority given to carry out a specified policy','sự ủy nhiệm để thực hiện một chính sách','The vote gave us a mandate for change.','After members voted for reform, the board claimed a clear democratic ___ to act.'],
 ['jurisdiction','the sphere in which an authority can exercise its powers','phạm vi thẩm quyền xử lý','The tribunal lacks jurisdiction here.','This committee cannot rule on overseas disputes. They fall outside its ___.'],
 ['ratification','formal approval of an agreement already negotiated','sự phê chuẩn chính thức','The agreement awaits ratification.','Delegates signed the draft, but it still requires formal ___ by the membership.'],
]),
lesson('C2','idioms-restraint',['Delicate negotiations','Đàm phán tế nhị'],['Interpret figurative warnings in a negotiation','Hiểu lời cảnh báo dùng hình ảnh ẩn dụ'],[
 ['rock the boat','disturb a situation that is currently stable','làm xáo trộn tình hình đang yên ổn','Let’s avoid doing anything to rock the boat.','With a fragile agreement in place, nobody wants to ___ by raising new demands.'],
 ['move the goalposts','change the requirements unfairly during a process','thay đổi điều kiện giữa chừng một cách bất công','We cannot keep letting them move the goalposts.','We met every condition, and now they demand a deposit too. They cannot just ___ like that.'],
 ['call the shots','control the important decisions','nắm quyền quyết định','Who gets to call the shots around here?','The small clubs have a voice, but the biggest sponsors still ___ and decide the timetable.'],
 ['read the room','sense how the people present are feeling','nắm bắt tâm trạng của những người có mặt','A good negotiator can read the room.','Before making another joke, try to ___ and notice how uneasy everyone looks.'],
 ['save face','avoid public embarrassment or loss of respect','giữ thể diện','A private apology allowed both sides to save face.','Presenting the reversal as a trial will let the director ___ in public.'],
],'idiom'),
lesson('C2','narrator',['A narrator’s distance','Khoảng cách của người kể chuyện'],['Identify how a narrator colours a description','Nhận biết sắc thái trong lời trần thuật'],[
 ['sardonic','mocking in a grim or bitter way','mỉa mai chua cay','He gave a sardonic smile.','“A triumph,” she sneered bitterly at the wreckage of their plan. Her tone was ___.'],
 ['reverential','showing deep and solemn respect','đầy tôn kính','The narrator’s voice became reverential.','He spoke of his teacher with almost sacred awe. His words were ___.'],
 ['dispassionate','free from strong emotion or personal bias','bình thản, khách quan','She wrote a dispassionate account of the vote.','The report avoids any hint of praise or blame and confines itself to verified facts. Its tone is ___.'],
 ['elegiac','expressing reflective sorrow for something lost','man mác buồn, tiếc nuối điều đã mất','The elegiac ending mourns a vanished world.','The final chapter reads like a lament for the lost village. Its mood is ___.'],
 ['irreverent','showing a playful lack of respect for serious conventions','bông đùa, coi nhẹ những điều thường được tôn kính','Her irreverent wit delights the audience.','By treating solemn rituals as material for mischievous jokes, the narrator adopts an ___ tone.'],
]),
lesson('C2','trade-offs',['An uneasy compromise','Thỏa hiệp khó khăn'],['Evaluate the durability of negotiated outcomes','Đánh giá độ bền vững của thỏa thuận'],[
 ['tenuous','having very little substance or strength','mong manh, thiếu cơ sở vững chắc','The link between the two proposals is tenuous.','A single disputed phrase is all that holds the agreement together. Its basis is extremely ___.'],
 ['provisional','temporary and subject to confirmation','tạm thời, chờ xác nhận','We received provisional approval yesterday.','The date has been pencilled in but still awaits formal confirmation. It remains ___.'],
 ['binding','creating an obligation that must be honoured','có tính ràng buộc','The parties agreed to binding arbitration.','Under the agreed rules, the decision must be accepted by both sides. It is ___ on both parties.'],
 ['untenable','impossible to continue defending or maintaining','không còn có thể bảo vệ hay duy trì','New evidence made the old position untenable.','Once every assumption had been disproved, the original position became ___.'],
 ['irrevocable','impossible to reverse or withdraw','không thể thu hồi hoặc đảo ngược','Her decision was irrevocable.','Once the final vote is recorded, no one can withdraw it. The decision is ___.'],
]),
lesson('C2','word-choice',['Precision in editing','Chọn từ khi biên tập'],['Describe how an edit changes meaning','Phân tích việc sửa câu làm thay đổi nghĩa ra sao'],[
 ['attenuate','reduce the force or effect of something','làm giảm mức độ hoặc sức tác động','The qualifier may attenuate the criticism.','Replacing “outrageous” with “unfortunate” would ___ the force of the complaint.'],
 ['foreground','give particular prominence to something','đưa lên vị trí nổi bật','The new opening foregrounds class differences.','By moving the caveat into the headline, the editor seeks to ___ it rather than leave it buried.'],
 ['elide','leave out or pass over without discussion','lược bỏ hoặc bỏ qua','The summary elides the awkward middle years.','The account jumps straight from proposal to implementation and seems to ___ the entire consultation stage.'],
 ['disambiguate','remove uncertainty about which meaning is intended','làm rõ nghĩa trong chỗ mơ hồ','The diagram helps disambiguate the instructions.','Adding the speaker’s name would ___ the pronoun and identify who made the promise.'],
 ['paraphrase','express the same meaning in different words','diễn đạt lại bằng lời khác','I will paraphrase the conclusion.','Keep the author’s meaning but restate it in your own words. Please ___ the passage.'],
]),
];
