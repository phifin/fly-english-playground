// Each pattern has a handbook entry and an associated, versioned lesson.
// A handbook entry is a second route into a lesson, never another scored unit.
function pattern(level,slug,title,objective,formula,rule,examples,practice) {
  const id='course-'+level.toLowerCase()+'-'+slug+'-v1';
  const items=practice.map(([prompt,answer,en,vi,options])=>({
    prompt,keys:Array.isArray(answer)?answer:[answer],why:[en,vi],...(options?{options}:{})
  }));
  return {id,level,kind:'grammar',title,objective,formula,rule,examples,items,lexicon:[]};
}
export const patternUnits=[
  pattern('A1','abilities',['A talent show','Buổi diễn tài năng'],['Say what someone can and cannot do','Nói về việc ai đó làm được hoặc không làm được'],
    'can + verb · Can you …? · I can’t …',
    ['Use can with the plain verb for every person. Put can first in a question.','Sau can, động từ luôn ở dạng nguyên mẫu. Đưa can lên đầu khi đặt câu hỏi.'],
    ['Lan can sing. Her brothers can sing too.','Can you play the drums? No, I can’t.'],[
      ['My little brother ___ dance.','can','Can stays the same with he or she.','Can không đổi khi đi với he hoặc she.',['cans','can','to can']],
      ['We can ___ a song together.','sing','Use the plain verb after can.','Sau can, dùng động từ nguyên mẫu.',['sing','sings','to sing']],
      ['___ Mai play the piano?','Can','Put can before the name to ask about ability.','Đặt can trước tên người để hỏi về khả năng.',['Does can','Is','Can']],
      ['Answer with can. “Can the twins swim?” “Yes, they ___.”','can','Repeat can in the short answer.','Lặp lại can trong câu trả lời ngắn.'],
      ['Use the negative of can. “I ___ whistle yet.”',['cannot','can’t'],'Cannot and can’t both express lack of ability.','Cả cannot và can’t đều diễn tả việc chưa làm được.']
    ]),
  pattern('A1','pointing',['At the toy stall','Ở quầy đồ chơi'],['Point to things with this, that, these and those','Chỉ đồ vật với this, that, these và those'],
    'this toy · these toys · that toy · those toys',
    ['Use this or these for things close to you. Use that or those for things farther away.','Dùng this và these cho vật ở gần, that và those cho vật ở xa.'],
    ['This bear in my hand is brown. Those bears across the room are pink.','These balls here are small. That ball over there is big.'],[
      ['Point to one toy in your hand. “___ car is red.”','This','One nearby thing takes this.','Dùng this cho một vật ở gần.',['These','Those','This']],
      ['Point across the street. “Look at ___ kites over there!”','those','Kites is plural and the kites are far away.','Những con diều ở xa nên dùng those.',['that','those','this']],
      ['I am holding two dolls. “___ dolls here are new.”','These','These points to more than one thing nearby.','Dùng these cho nhiều vật ở gần.',['These','This','That']],
      ['Use this or that. “How much is ___ boat over there?”','that','Over there indicates distance. Boat is singular.','Over there chỉ vị trí ở xa. Boat là danh từ số ít.'],
      ['Use these or those. “I like ___ little trains right here in my hands.”','these','These refers to the trains in your hands.','Dùng these cho những đoàn tàu ngay trong tay bạn.']
    ]),
  pattern('A2','happening',['Right now','Ngay lúc này'],['Describe actions in progress with be and -ing','Kể việc đang diễn ra với be và động từ thêm -ing'],
    'am / is / are + verb-ing',
    ['Match be to the subject and add -ing to the action verb. Drop a final silent e in verbs such as make.','Chọn dạng be theo chủ ngữ rồi thêm -ing vào động từ chỉ hành động. Bỏ e câm ở cuối các từ như make.'],
    ['I am making lunch. Dad is washing the vegetables.','Are they cooking now? No, they are eating.'],[
      ['Look! The children ___ flying their kites.','are','Children is plural. Use are before flying.','Children là số nhiều. Dùng are trước flying.',['are','is','am']],
      ['At the moment I am ___ a cake.','making','Make loses its final e before -ing.','Bỏ e cuối từ make trước khi thêm -ing.',['makeing','made','making']],
      ['___ your sister studying now?','Is','Your sister is singular. Move is before the subject.','Your sister chỉ một người. Đưa is lên trước chủ ngữ.',['Does','Is','Are']],
      ['Use the -ing form of run. “The dog is ___ towards us.”','running','Double the final n of run before -ing.','Gấp đôi n cuối từ run trước khi thêm -ing.'],
      ['Use be. “I ___ not watching TV right now.”','am','Use am with I, then add not.','Dùng am với I rồi thêm not.']
    ]),
  pattern('A2','too-enough',['Packing a suitcase','Xếp hành lý'],['Show limits with too and enough','Diễn tả giới hạn với too và enough'],
    'too + adjective · adjective + enough · enough + noun',
    ['Too means a limit is exceeded. Enough comes after an adjective but before a noun.','Too diễn tả sự quá mức. Đặt enough sau tính từ và trước danh từ.'],
    ['The suitcase is too heavy to lift.','Is it light enough now? Do we have enough room?'],[
      ['The bag is ___ wide to fit through the door.','too','Its width exceeds the space available.','Túi quá rộng nên không lọt qua cửa.',['enough','too','many']],
      ['Choose the correct order. “This coat is ___ for winter.”','warm enough','Enough follows the adjective warm.','Đặt enough sau tính từ warm.',['warm enough','enough warm','warm too']],
      ['We have ___ for another shirt.','enough space','Enough comes before the noun space.','Đặt enough trước danh từ space.',['space enough of','too space','enough space']],
      ['Use too or enough. “The case is small ___ to carry on the bus.”','enough','Small enough means the size is suitable.','Small enough nghĩa là kích thước đủ nhỏ.'],
      ['Use too or enough. “There are ___ many books for one bag.”','too','Too many means there are more than the bag can hold.','Too many cho biết số sách vượt sức chứa của túi.']
    ]),
  pattern('B1','gerunds',['Choosing a hobby','Chọn sở thích'],['Choose -ing or to after common verbs','Chọn dạng -ing hoặc to sau động từ'],
    'enjoy / avoid + verb-ing · decide / hope + to + verb',
    ['The first verb determines the form of the second. Learn each pair together.','Động từ đứng trước quyết định dạng của động từ đi sau. Hãy học cả cụm.'],
    ['I enjoy taking photos, but I avoid carrying heavy equipment.','We decided to try pottery and hope to make a bowl.'],[
      ['Mia enjoys ___ in a choir.','singing','Enjoy takes the -ing form.','Sau enjoy, dùng dạng -ing.',['to sing','singing','sing']],
      ['I decided ___ a guitar.','to rent','Decide is followed by to and the plain verb.','Dùng to và động từ nguyên mẫu sau decide.',['renting','rent','to rent']],
      ['Try to avoid ___ the neighbours.','disturbing','Avoid takes the -ing form even when avoid follows to.','Sau avoid vẫn dùng dạng -ing dù trước avoid có to.',['disturbing','to disturb','disturb']],
      ['Use learn. “We hope ___ a new dance this month.”','to learn','Use hope to learn for something you want to do.','Dùng hope to learn để nói về điều muốn học.'],
      ['Use practise. “I have finished ___ for today.”',['practising','practicing'],'Finish takes the -ing form. Both spelling conventions are accepted.','Sau finish, dùng dạng -ing. Có thể viết theo Anh hoặc Mỹ.']
    ]),
  pattern('B1','past-habits',['Our old street','Con phố ngày trước'],['Talk about past habits with used to','Kể thói quen trước đây với used to'],
    'used to + verb · did you use to …? · didn’t use to',
    ['Used to describes a past habit or state that has changed. In standard written questions and negatives, did carries the past tense.','Used to chỉ thói quen hoặc tình trạng cũ nay đã thay đổi. Trong câu hỏi và câu phủ định chuẩn, did đã thể hiện thì quá khứ.'],
    ['We used to live above the bakery. Now we live near the river.','Did you use to walk to school? I didn’t use to walk far.'],[
      ['Before the bridge opened, we ___ take the ferry every day.','used to','The ferry journey was a regular past habit.','Đi phà từng là thói quen hằng ngày.',['use to','were used','used to']],
      ['The park used to ___ a field.','be','Use the plain verb after used to.','Sau used to, dùng động từ nguyên mẫu.',['be','being','was']],
      ['Choose the standard written form. “Did the shops ___ close early?”','use to','Did marks the question as past, leaving use in its plain form.','Did đã thể hiện quá khứ nên giữ nguyên use.',['used to','use to','using to']],
      ['Complete with used to and play. “They ___ outside after school, but now they stay indoors.”','used to play','Used to play contrasts a past routine with a present one.','Used to play cho thấy thói quen cũ khác hiện tại.'],
      ['Use the standard negative form with did and use to. “We ___ have a library, but one opened last year.”',['didn’t use to','did not use to'],'Did not is followed by use to.','Sau did not, dùng use to.']
    ]),
  pattern('B2','past-regrets',['If only we had known','Giá mà biết sớm hơn'],['Express present wishes and past regrets','Phân biệt ước muốn hiện tại và nuối tiếc quá khứ'],
    'I wish + past simple · If only + past perfect',
    ['For an unreal present situation, use a past form. For regret about an earlier event, use had and a past participle.','Dùng dạng quá khứ cho điều trái với hiện tại. Dùng had và quá khứ phân từ khi tiếc chuyện đã qua.'],
    ['I wish I knew the answer now.','If only we had booked the tickets yesterday.'],[
      ['I cannot swim. I wish I ___ how.','knew','The wish concerns a present lack of ability.','Điều ước nói về việc chưa làm được ở hiện tại.',['know','knew','had known yesterday']],
      ['We missed the bus yesterday. If only we ___ earlier that morning!','had left','Leaving earlier is an unreal alternative to a past event.','Việc đi sớm hơn đã không xảy ra trong quá khứ.',['had left','leave','will leave']],
      ['I live far away. I wish I ___ closer right now.','lived','The past form expresses the present situation you would prefer.','Dạng quá khứ diễn tả hiện tại mà người nói mong muốn.',['live','will live','lived']],
      ['Use bring in the past perfect, in full. “I wish I ___ my camera on last year’s trip.”','had brought','Bring has the past participle brought.','Quá khứ phân từ của bring là brought.'],
      ['Use have in the past simple. “If only I ___ more time today!”','had','Had is the simple past of have in this present wish.','Had là dạng quá khứ đơn của have trong điều ước hiện tại.']
    ]),
  pattern('B2','services',['Someone else did it','Nhờ người khác làm'],['Arrange services with have something done','Nói về dịch vụ với cấu trúc have something done'],
    'have + object + past participle',
    ['Use have, the thing receiving the action and a past participle to describe a service. Change the tense of have.','Đặt vật được tác động giữa have và quá khứ phân từ để nói về dịch vụ. Chia thì ở động từ have.'],
    ['I had my glasses repaired at the shop.','We will have the carpets cleaned before Friday.'],[
      ['A mechanic checked my brakes. I had my brakes ___.','checked','The brakes receive the action. Use a past participle.','Phanh là vật được kiểm tra nên dùng quá khứ phân từ.',['checking','to check','checked']],
      ['The shop shortened my trousers last week. I ___ my trousers shortened there.','had','Last week places the service in the past.','Last week cho biết dịch vụ đã diễn ra.',['have','had','am having']],
      ['Tomorrow we will have the parcel ___ by courier.','sent','Sent is the past participle of send.','Quá khứ phân từ của send là sent.',['sent','send','sending']],
      ['Use take. “She had her portrait ___ at a studio.”','taken','Take becomes taken after the object in this pattern.','Dùng taken sau tân ngữ trong cấu trúc này.'],
      ['Use have in the present continuous, in full. “We ___ the roof repaired this week.”','are having','Are having shows an arrangement in progress with we.','Are having đi với we và diễn tả việc đang được thực hiện.']
    ]),
  pattern('C1','negative-fronting',['A surprising result','Kết quả bất ngờ'],['Emphasise rarity or sequence through inversion','Dùng đảo ngữ để nhấn mạnh sự hiếm gặp hoặc trình tự'],
    'Rarely do we … · Hardly had … when … · No sooner had … than …',
    ['When a negative or restrictive expression comes first for emphasis, place the auxiliary before the subject of the main clause.','Khi đưa cụm từ phủ định hoặc hạn định lên đầu để nhấn mạnh, đặt trợ động từ trước chủ ngữ của mệnh đề chính.'],
    ['Rarely have I seen the hall so full.','No sooner had we sat down than the bell rang.'],[
      ['Seldom ___ such consistent results in routine trials.','do we obtain','Seldom in initial position triggers inversion with do.','Seldom đứng đầu câu dẫn đến đảo ngữ với do.',['we obtain','do we obtain','we do obtain']],
      ['Hardly had the lecture begun ___ the lights failed.','when','Pair hardly had with when for an immediate sequence.','Dùng hardly had với when cho hai việc xảy ra sát nhau.',['than','while','when']],
      ['Only after the audit ___ the scale of the loss.','did they grasp','Invert the main clause after the opening time restriction.','Đảo ngữ ở mệnh đề chính sau cụm giới hạn thời gian.',['did they grasp','they grasped','did they grasped']],
      ['Use the usual conjunction after no sooner. “No sooner had I arrived ___ the doors closed.”','than','No sooner pairs with than.','No sooner đi với than.'],
      ['Insert the past simple auxiliary. “At no point ___ we question her integrity.”','did','The initial negative phrase requires did before we.','Cụm phủ định đứng đầu nên did phải đứng trước we.']
    ]),
  pattern('C1','formal-recommendations',['Formal recommendations','Kiến nghị chính thức'],['Use the mandative subjunctive in formal requests','Dùng thức giả định khi đề nghị trang trọng'],
    'recommend that she attend · insist that it be checked',
    ['In a mandative that-clause the plain form applies to every subject. Put not directly before the verb for a negative.','Trong mệnh đề that diễn tả yêu cầu ở thức giả định, dùng động từ nguyên mẫu cho mọi chủ ngữ. Đặt not ngay trước động từ để phủ định.'],
    ['We request that the visitor sign in.','It is vital that the original not be altered.'],[
      ['Choose the subjunctive. “I recommend that he ___ a copy.”','retain','The subjunctive has no third-person -s.','Thức giả định không thêm -s ở ngôi thứ ba.',['retains','retain','retaining']],
      ['Choose the passive subjunctive. “They insist that a record ___.”','be kept','Use plain be with the past participle kept.','Dùng be nguyên mẫu với quá khứ phân từ kept.',['be kept','is kept','was kept']],
      ['Use the negative subjunctive. “It is essential that she ___ the draft.”','not circulate','Place not immediately before the plain verb.','Đặt not ngay trước động từ nguyên mẫu.',['does not circulate','not circulates','not circulate']],
      ['Use the subjunctive of be. “The panel proposed that I ___ present.”','be','The plain form be also applies to I.','Ngay cả với chủ ngữ I, vẫn dùng be nguyên mẫu.'],
      ['Use the subjunctive of submit. “They requested that each author ___ a summary.”','submit','The earlier reporting verb does not change the subjunctive form.','Động từ tường thuật ở quá khứ không làm thay đổi dạng giả định.']
    ]),
  pattern('C2','concessive-fronting',['An objection acknowledged','Thừa nhận ý kiến phản biện'],['Frame concessions with fronted adjectives, nouns or verbs','Nhượng bộ bằng cách đưa tính từ, danh từ hoặc động từ lên đầu'],
    'Strange though it seems … · Expert though she is … · Try as we might …',
    ['A fronted quality or effort can concede a point before the main assertion. A fronted singular count noun in this construction normally loses its article.','Đưa phẩm chất hoặc nỗ lực lên đầu câu để thừa nhận một điểm trước khi nêu ý chính. Trong cấu trúc này, danh từ đếm được số ít đứng đầu thường bỏ mạo từ.'],
    ['Costly though it was, the repair saved us money in the long run.','Novice though she was, she spotted the defect. Try as we might, we could not reproduce it.'],[
      ['Choose the concessive pattern without an article. “___ though he was, he mistook the date.”','Expert','In this formal construction the role comes first without an article.','Trong cấu trúc trang trọng này, danh từ chỉ vai trò đứng đầu không có mạo từ.',['An expert','Expert','The expert']],
      ['Choose the formal concession. “___ as she might, she could find no trace of the letter.”','Search','Front the plain verb when the modal might follows the subject.','Đưa động từ nguyên mẫu lên đầu khi might đứng sau chủ ngữ.',['Searched','Searching','Search']],
      ['Choose the concessive opening. “___, the figures still require independent checks.”','Promising though they look','The fronted adjective is followed by though and ordinary subject–verb order.','Sau tính từ được đưa lên đầu là though rồi đến chủ ngữ và động từ.',['Promising though they look','Promising though look they','Though promising they look']],
      ['Use though after the adjective. “Unlikely ___ it sounds, both accounts are accurate.”','though','Unlikely is conceded before the claim that follows.','Người viết thừa nhận điều nghe có vẻ khó tin trước khi khẳng định tính xác thực.'],
      ['Use the plain form of strive. “___ as they might, they could not restore the original colour.”','strive','The modal might carries the finite role. The fronted verb remains plain.','Might đảm nhiệm vai trò động từ chia thì. Động từ đưa lên đầu giữ dạng nguyên mẫu.']
    ]),
  pattern('C2','ellipsis',['The unwritten verb','Động từ được lược bỏ'],['Recover omitted verbs and preserve tense in comparisons','Khôi phục động từ bị lược và giữ đúng thì trong câu so sánh'],
    'as did her deputy · more than we had expected · neither could I',
    ['In formal parallel clauses, an auxiliary can stand for an earlier verb phrase. Match the time and the new subject. Invert after neither and in formal parallels with as.','Trong các mệnh đề song song trang trọng, trợ động từ có thể thay cho cụm động từ đã nêu. Chọn theo thời điểm và chủ ngữ mới. Đảo ngữ sau neither và trong cách đối chiếu trang trọng với as.'],
    ['The chair objected, as did both observers.','She had never seen the original, and neither had I.'],[
      ['The director resigned last year, as ___ two of her deputies.','did','Did recovers resigned in the past simple.','Did thay cho resigned ở quá khứ đơn.',['does','did','do']],
      ['Neither witness could identify the speaker, and neither ___ I.','could','Retain the original modal when the ability is shared.','Giữ động từ khuyết thiếu ban đầu khi nói về cùng khả năng.',['could','did','was']],
      ['The editor has read the appendix, as ___ the two translators.','have','Use have with the plural subject while preserving the present perfect.','Dùng have cho chủ ngữ số nhiều để giữ thì hiện tại hoàn thành.',['has','do','have']],
      ['Repeat the past perfect auxiliary. “I had not seen the map, and neither ___ the archivist.”','had','Had stands for had seen and precedes the subject after neither.','Had thay cho had seen và đứng trước chủ ngữ sau neither.'],
      ['Keep the present simple. “The larger branches offer training, as ___ the central office.”','does','The singular central office requires does to stand for offers training.','Central office là số ít nên dùng does thay cho offers training.']
    ]),
];
