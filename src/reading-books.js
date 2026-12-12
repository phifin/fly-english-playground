import {pictureReaders} from './picture-readers.js';
// Original Atlas readers. A new edition ID is needed if page order or a check's meaning changes.
const page = (title, ...paragraphs) => ({title, paragraphs});
const gloss = (term, en, vi, example) => ({term, en, vi, example});
const check = (prompt, options, key, why) => ({prompt, options, key, why});

export const readingBooks = [
  {
    id:'red-box-v1', level:'A1', title:'The Red Box', genre:['A Nim story','Truyện về Nim'],
    intro:['A box arrives at the harbour. Who is it for?', 'Một chiếc hộp đến bến cảng. Hộp đó dành cho ai?'], art:'pictures',
    pages:[
      page('A box at the door', 'Nim opens the door. There is a red [[box]] on the step. It has three small holes. There is no name on it.', '“Is it for me?” says Nim. The box moves.'),
      page('A little nose', 'Mai comes to the door. “Is this your box?” Nim asks. Mai shakes her head. A little black [[nose]] comes out of a hole. Then they hear a small sound. “Mew!”'),
      page('A new bed', 'Nim opens the box. A black cat looks up. Mai puts a soft [[scarf]] in the box. The cat sits on it. “Ah,” says Nim. “The box is for you!”'),
    ],
    words:[gloss('box','a container that holds things','chiếc hộp để đựng đồ','My keys are in the box.'),gloss('nose','the part of your face that you smell with','mũi','The dog has a wet nose.'),gloss('scarf','a long piece of cloth you can wear around your neck','khăn quàng cổ','She wears a scarf on cold days.')],
    checks:[
      check('What does Nim see before opening the box?', ['A black nose', 'A red scarf', 'A name'],0,'A nose comes through one of the holes while the cat is still inside.'),
      check('How does Mai make the box comfortable?', ['She takes it outside.', 'She puts a scarf in it.', 'She makes more holes.'],1,'Mai puts soft cloth inside, and the cat chooses to sit on it.'),
    ],
  },
  {
    id:'last-bus-v1', level:'A2', title:'The Bus with No Number', genre:['An everyday mystery','Chuyện đời thường'],
    intro:['An empty bus makes a surprising last trip.', 'Một chiếc xe buýt trống có chuyến đi cuối bất ngờ.'], art:'stories',
    pages:[
      page('After the market', 'An was late. The lights at the market were off, and the number seven bus had already gone. Across the road, a small green bus stood on the [[corner]]. There was no number on the front, but the door was open.'),
      page('One more stop', '“Can I buy a [[single ticket]] to River Street?” An asked. The driver smiled. “I don’t sell tickets. Look behind you.” An turned round. There were no seats at the back. There were shelves full of books. A girl was putting a picture book on a shelf.'),
      page('A different ticket', '“This is the library bus,” the driver said. “Our last stop is the school on River Street. You can come with us today.” An sat beside the driver. She had to [[get off]] at the school, but first she chose a book. On its cover was a little green bus.'),
    ],
    words:[gloss('corner','the place where two streets meet','góc phố','Turn right at the corner.'),gloss('single ticket','a ticket for a journey in one direction','vé một chiều','A single ticket to the station costs two pounds.'),gloss('get off','to leave a bus or train','xuống xe buýt hoặc tàu','We get off at Central Market.')],
    checks:[
      check('Why is An looking for another bus?', ['The number seven has left.', 'She wants to borrow a book.', 'The market is about to open.'],0,'An wanted transport home after the market closed. Her usual bus had gone.'),
      check('Why can the driver take An to River Street?', ['An has a library card.', 'The school there is the library bus’s last stop.', 'The driver changes the route for her.'],1,'The bus is already going to the school on that street.'),
    ],
  },
  {
    id:'borrowed-window-v1', level:'B1', title:'A Window to Borrow', genre:['Neighbourhood fiction','Truyện khu phố'],
    intro:['Two neighbours find an unusual way to keep in touch.', 'Hai người hàng xóm tìm ra cách đặc biệt để giữ liên lạc.'], art:'beginner',
    pages:[
      page('Across the yard', 'For years, Minh had waved to his [[neighbour]] Ada across the narrow yard. He knew that she watered her herbs before breakfast and read by the window in the afternoon. When a new fence went up, the two windows disappeared from each other’s view. They still lived only a few steps apart, but several weeks passed without a wave.'),
      page('A parcel', 'One Thursday Minh found a flat parcel outside his door. Inside was a drawing of a blue cup, a book and three small pots. The note said, “My window this morning. May I borrow yours tomorrow?” Minh could not draw well. He took a photo of his untidy desk [[instead]] and wrote on the back, “Can you find the key?”'),
      page('The next opening', 'Soon each of them was looking for something to send. A leaf with a hole in the middle. A recipe with a missing line. A ticket from the day the river froze. When a storm blew down part of the fence, Minh and Ada could wave again. They decided to [[keep in touch]] by parcel too. The old view showed where a person was. The parcels showed what they had noticed.'),
    ],
    words:[gloss('neighbour','someone who lives near you','người hàng xóm','Our new neighbour lives next door.'),gloss('instead','in place of another choice or action','thay vào đó','The café was full, so we ate outside instead.'),gloss('keep in touch','to continue communicating with someone','giữ liên lạc','We keep in touch by sending letters.')],
    checks:[
      check('What does Ada mean by “borrow yours”?', ['She wants to move into Minh’s room.', 'She wants to see something from his day.', 'She needs a piece of glass.'],1,'Ada sends a drawing of what she sees and invites Minh to share his view in return.'),
      check('Why do they keep sending parcels after the storm?', ['They still cannot see across the yard.', 'Their letters pay for a new fence.', 'The objects share details a wave cannot convey.'],2,'Their parcels show what has caught each person’s attention, even after they can wave again.'),
    ],
  },
  {
    id:'quiet-map-v1', level:'B2', title:'A Map of Quiet Places', genre:['City life','Đời sống đô thị'],
    intro:['One mapmaker discovers what a measurement can miss.', 'Một người vẽ bản đồ khám phá điều mà số đo có thể bỏ sót.'], art:'manual',
    pages:[
      page('Two streets', 'When the town asked its library for a walking map, Lien offered to make one for visitors who wanted a quiet route. She borrowed a sound meter and set off early. At the corner of Mill Street it recorded a lower number than at the riverside market. She marked Mill Street green. The market, full of people opening stalls, she ruled out. The [[trade-off]] seemed simple: the green route was a little longer, but it would give people a break from the noise.'),
      page('A visitor tries it', 'Her first volunteer returned with a surprising report. “I turned back on Mill Street,” he said. The street was silent between deliveries, but a metal gate would slam without warning. At the market he could hear voices all the time, yet there was a rhythm to them. He stayed there to drink his tea. Lien checked her notebook. She had recorded an average at each corner. She had forgotten to [[take into account]] what happened between the quiet intervals.'),
      page('Marks in the margin', 'Lien spent the next week walking with people who had asked for the map. One preferred the sound of water, another the shelter of a courtyard even when the birds were loud. A parent asked where a child could leave the route quickly. The second edition kept the measurements but added small notes beside them: a gate that bangs, a bench away from the crowd, an exit opposite the bakery. The notes did not [[rule out]] any street. They let the walker decide what quiet meant on that particular day.'),
    ],
    words:[gloss('trade-off','a situation in which gaining one benefit means giving up another','sự đánh đổi','There is a trade-off between speed and comfort.'),gloss('take into account','to consider something when making a decision','tính đến, cân nhắc','Take the return journey into account when planning the trip.'),gloss('rule out','to decide that a possibility can be excluded','loại trừ một khả năng','One bad result does not rule out the idea.')],
    checks:[
      check('Why did the first map mark Mill Street green?', ['Every walker preferred it.', 'It had a lower average sound reading.', 'All deliveries had stopped permanently.'],1,'Lien used average readings. They did not capture the sudden changes that disturbed her volunteer.'),
      check('What changed most in the second edition?', ['It included observations walkers could interpret for themselves.', 'It ranked the streets by popularity.', 'It replaced all measurements with birdsong.'],0,'The shared observations give walkers information suited to different needs alongside the measurements.'),
    ],
  },
  {
    id:'tideline-v1', level:'C1', title:'The Line on the Wall', genre:['A field notebook','Ghi chép thực địa'],
    intro:['A harbour team investigates what a wall can remember.', 'Một nhóm ở bến cảng tìm hiểu những dấu vết còn lại trên bức tường.'], art:'placement',
    pages:[
      page('The proposal', 'In the old ferry office, a narrow brown line crossed the plaster just below the clock. Everyone in the harbour seemed to know the story: the water had climbed that high during the great autumn storm. When the town commissioned a flood display, the designer proposed painting the line blue and adding a date. The archive had a photograph of the flooded street and an invoice for replacement furniture. Both were [[consistent with]] the story. Neither told the designer how high the water had risen inside the room.'),
      page('Different witnesses', 'A retired carpenter remembered replacing the lower wall panels years after the storm. The line, he thought, followed a join between two finishes. A former ticket clerk remembered muddy water pouring over the counter, but admitted that she was recalling the waiting room next door. The team uncovered a strip behind a cupboard and found the same mark. Was that stronger evidence for the flood? The carpenter pointed out that the cupboard itself had been moved. His explanation could [[account for]] a continuous line too. Nobody had to be lying for the accounts to diverge.'),
      page('What goes on the label', 'The team left the plaster untouched. Beside the line, visitors can now slide two transparent drawings over a photograph of the room. One traces the height suggested by the old street photograph; the other marks the joints shown on a later repair plan. The label gives the dates of both sources and describes its conclusion as [[tentative]]. On opening day, a visitor brought a photograph taken through the office door the morning after the flood. It did not settle the question: a coat blocked the relevant corner. But it showed where the counter had stood. That small discovery earned a place on the display in its own right.'),
    ],
    words:[gloss('consistent with','compatible with an explanation, although other explanations may also fit','phù hợp với, chưa đủ để chứng minh','The readings are consistent with a slow leak.'),gloss('account for','to provide an explanation for something','giải thích cho','A change in lighting could account for the difference.'),gloss('tentative','open to revision as more evidence becomes available','tạm thời, còn có thể điều chỉnh','The report offers a tentative conclusion.')],
    checks:[
      check('Why does the mark behind the cupboard fail to decide the matter?', ['The cupboard was in a different room during the inspection.', 'Neither explanation can produce a continuous line.', 'Its later movement leaves both explanations possible.'],2,'A cupboard moved after the wall was finished could hide part of either a flood mark or a join.'),
      check('What does the last photograph contribute?', ['Evidence about the counter’s position', 'An exact measurement of the indoor flood level', 'The missing repair invoice'],0,'The coat hides the disputed corner. The counter’s location is a smaller conclusion the picture can support.'),
    ],
  },
  {
    id:'weight-of-a-minute-v1', level:'C2', title:'The Weight of a Minute', genre:['An essay in miniature','Tiểu luận ngắn'],
    intro:['An essay about clocks, promises and the minutes that go uncounted.', 'Một tiểu luận về đồng hồ, lời hứa và những phút không được tính.'], art:'manual',
    pages:[
      page('The clockkeeper’s offer', 'The clockkeeper offered the town a minute. Having examined every public dial between the station and the square, she had discovered that they disagreed by rather more than that. If all could be brought into line, she said, travellers might leave home a minute later without increasing their chance of missing a train. A councillor, hearing the proposal repeated at lunch, announced that the town was about to save a minute per resident per day. The multiplication made for a splendid headline. Its first term, however, had quietly changed. A reduction in uncertainty for some travellers had become a gift of time to everybody.'),
      page('Who owns the margin?', 'Consider the woman who already waits on the platform for ten minutes. Perhaps she cannot risk a missed connection; perhaps she enjoys reading where nobody expects her to answer the telephone. For either reason, a corrected dial need make no difference to her departure. Across the square, a café owner may find that the breakfast rush now arrives all at once. The temptation is to [[equate]] punctuality with leisure because the first is visible on a dial and the second is harder to count. Yet one person’s margin is another person’s queue. A public clock can redistribute those margins without creating a single new minute.'),
      page('A narrower promise', 'None of this makes the repair a waste. A timetable is a peculiar kind of promise: its value depends less on the elegance of its figures than on whether strangers can coordinate their separate intentions by consulting it. A town can [[go on record]] as protecting that promise without assigning a cash value to the breakfast nobody hurried through. The clockkeeper’s original offer survives if we [[qualify a claim]] the headline had inflated. For those who previously had to guess which dial the stationmaster trusted, one source of doubt would disappear. For the woman with the book, the bench would remain available. She might even spend a minute noticing that the clocks agreed.'),
    ],
    words:[gloss('equate','to treat two things as equivalent','coi hai điều là tương đương','The article equates a larger audience with greater impact.'),gloss('go on record','to state a position publicly so it can be referred to later','công khai ghi nhận quan điểm','The committee went on record in support of the repair.'),gloss('qualify a claim','to limit how broadly or certainly a claim applies','nêu điều kiện hoặc thu hẹp phạm vi của một nhận định','The authors qualify a claim by specifying which group they studied.')],
    checks:[
      check('Which shift makes the councillor’s calculation unreliable?', ['A change from town clocks to private watches', 'A possible benefit to certain travellers becomes a guaranteed gain for every resident.', 'A promised daily saving becomes a one-off improvement.'],1,'The councillor changes both the beneficiaries and the certainty of the benefit before multiplying it.'),
      check('Why does the essay return to the woman on the bench?', ['Her choice illustrates a benefit the repair can allow without compelling a time saving.', 'She proves that the clocks were accurate all along.', 'She will now have to read at home.'],0,'She can keep her chosen margin and still benefit from a more dependable shared timetable.'),
    ],
  },
  ...pictureReaders,
];
