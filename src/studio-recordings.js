import {pictureReaders} from './picture-readers.js';
import {listeningUnits} from './course-listening.js';

// The audio, transcript, author and narrator come from the existing reviewed clip.
// Each line here adds one focus for independent repetition.
const rehearsal = {
  '545865': ['In the house', 'Trong nhà', 'Listen for the short pause after “Look”. Then say the rest in one group.', 'Nghe chỗ ngắt sau “Look”, rồi nói liền phần còn lại.'],
  '9460806': ['A conversation nearby', 'Cuộc trò chuyện gần đó', '“They’re” is one syllable. Try keeping “they’re talking” together.', '“They’re” có một âm tiết. Thử nói liền “they’re talking”.'],
  '1033578': ['An arrival', 'Một lần đến nơi', 'Practise the time together with “o’clock”, then add the part of the day.', 'Nói giờ cùng với “o’clock”, rồi thêm buổi trong ngày.'],
  '1299110': ['A place in town', 'Một địa điểm trong phố', 'Listen to the first syllable of “station”. Repeat the whole place name.', 'Nghe âm tiết đầu được nhấn trong “station”, rồi nói cả cụm chỉ địa điểm.'],
  '12665312': ['A morning routine', 'Nếp sinh hoạt buổi sáng', 'Say “I usually go” as one group. Pause briefly before you repeat the time.', 'Nói “I usually go” thành một cụm. Ngừng một chút trước khi nhắc lại giờ.'],
  '10696223': ['At the ticket desk', 'Ở quầy vé', 'Listen for the contracted “I’d”. Repeat the polite request, including “please”.', 'Nghe dạng rút gọn “I’d”. Nhắc lại lời yêu cầu lịch sự, kể cả “please”.'],
  '12999192': ['Waiting for transport', 'Chờ xe', 'Listen to the final sound in “fifteen”. Compare it aloud with “fifty”.', 'Nghe âm cuối của “fifteen”. Đọc và so sánh với “fifty”.'],
  '25996': ['Giving a distance', 'Nói về khoảng cách', 'Keep “more than three” together so the lower limit is clear.', 'Nói liền “more than three” để làm rõ khoảng cách lớn hơn ba.'],
  '328259': ['At the library', 'Ở thư viện', 'Pause after the person’s name. Keep “up to eight” together.', 'Ngắt sau tên người nghe. Nói liền cụm “up to eight”.'],
  '257670': ['Getting home', 'Trên đường về', 'Listen for the two events. Practise each part, then join them with “and”.', 'Nghe hai sự việc. Luyện từng vế, rồi nối chúng bằng “and”.'],
  '1488834': ['Before departure', 'Trước giờ khởi hành', 'Compare the short forms “you’d” and “you’ll”. Say each in its own phrase.', 'So sánh hai dạng rút gọn “you’d” và “you’ll”. Nói từng dạng trong cụm từ tương ứng.'],
  '2760961': ['Something is missing', 'Thất lạc đồ vật', 'In “retrace” the stronger syllable is “trace”. Repeat the whole instruction.', 'Trong “retrace”, âm tiết “trace” được nhấn. Nhắc lại cả lời hướng dẫn.'],
  '295602': ['An unexpected find', 'Tình cờ tìm thấy', 'Listen to “came across” as a pair. Keep both words when you retell the sentence.', 'Nghe cụm “came across”. Dùng đủ cả hai từ khi kể lại.'],
  '313527': ['Explaining what happened', 'Giải thích sự việc', 'Say “on purpose” together. The first syllable of “purpose” is stressed.', 'Nói liền “on purpose”. Âm tiết đầu của “purpose” được nhấn.'],
};

// Short extracts from the illustrated books. Reuse the page's reviewed text,
// audio and licence. A dictation is another practice mode for the same story.
const storyLines = [
  ['0001',2,'At the entrance','Ở cửa ra vào','Keep “too low” together. Stress “low”.','Nói liền “too low”, nhấn vào “low”.'],
  ['0003',1,'Trying on clothes','Thử quần áo','Listen for the final sound in “this” before “dress”.','Nghe âm cuối của “this” ngay trước “dress”.'],
  ['0008',4,'An action','Động tác','Say “she is” before the action ending in “-ing”.','Nói “she is” rồi thêm động từ có đuôi “-ing”.'],
  ['0009',2,'Looking for a pet','Tìm thú cưng','Join “is it” smoothly before the place.','Nói liền “is it” trước cụm chỉ vị trí.'],
  ['0030',3,'Playing together','Cùng chơi','Break the line before “when”, then join the two parts.','Tập ngắt trước “when” rồi nối lại hai vế.'],
  ['0067',1,'In the kitchen','Trong bếp','Listen for the plural ending of “potatoes”.','Chú ý âm cuối chỉ số nhiều của “potatoes”.'],
  ['0087',3,'At home','Ở nhà','Stress the second syllable of “asleep”.','Nhấn âm tiết thứ hai của “asleep”.'],
  ['0112',2,'What I can do','Điều tôi làm được','Repeat “jump with it” as one group.','Nói liền cụm “jump with it”.'],
  ['0129',2,'A morning chore','Việc nhà buổi sáng','Repeat the vowel in “boil”, then the whole line.','Tập đọc nguyên âm đôi trong “boil” rồi nói cả câu.'],
  ['0156',1,'An animal story','Chuyện loài vật','Try saying “very hungry” before adding the animal.','Đọc “very hungry” rồi thêm tên con vật.'],
  ['0231',8,'In the sky','Trên bầu trời','Say the two parts of “rainbow” together.','Nói liền hai phần của “rainbow”.'],
  ['0327',1,'By the water','Bên bờ nước','Listen for “is going to” before the action.','Nghe cụm “is going to” trước động từ.'],
  ['0004',3,'Paying for a ride','Trả tiền xe','Repeat the reason after “because” before reading the full sentence.','Nhắc lại lý do sau “because” rồi đọc cả câu.'],
  ['0027',2,'Sharing food','Chia sẻ thức ăn','Both “waited” and “donated” end with an extra syllable.','Cả “waited” và “donated” đều có thêm một âm tiết ở cuối.'],
  ['0095',2,'Starting the day','Bắt đầu ngày mới','Listen for the ending of “lets” before “in”.','Chú ý âm cuối của “lets” trước “in”.'],
  ['0296',2,'At the market','Đi chợ','Group “to the market” and “to sell bananas” separately.','Đọc thành hai cụm “to the market” và “to sell bananas”.'],
  ['0337',3,'A family rule','Quy tắc trong nhà','Practise “were not allowed to” as a group.','Tập nói liền cụm “were not allowed to”.'],
  ['0342',1,'A surprise at home','Món quà ở nhà','Notice “a lot of” before “fruit”.','Chú ý cụm “a lot of” trước “fruit”.'],
  ['0201',1,'A distant shape','Bóng người từ xa','Emphasise “little girl” between “it was” and “who”.','Nhấn cụm “little girl” nằm giữa “it was” và “who”.'],
  ['0243',4,'A long trip','Chuyến đi dài','Pause after “after a while”, then link “fell asleep”.','Ngắt sau “after a while” rồi nối âm trong “fell asleep”.'],
].map(([code,page,en,vi,tip,tipVi])=>{
  const book=pictureReaders.find(b=>b.code===code);
  const script=book.pages[page-1].paragraphs[0].replace(/\[\[([^\]]+)\]\]/g,'$1');
  return {id:book.id+'-'+page,level:book.level,label:[en,vi],tip:[tip,tipVi],book,page,script,
    media:'assets/picture-readers/'+code+'/'+page+'.mp3'};
});

export const recordings = listeningUnits.flatMap(unit => unit.items.flatMap(({clip}) => {
  if (!clip || !rehearsal[clip.id]) return [];
  const [en, vi, tip, tipVi] = rehearsal[clip.id];
  return [{...clip, level: unit.level, unit: unit.id, label: [en, vi], tip: [tip, tipVi]}];
})).concat(storyLines).sort((a,b) => a.level.localeCompare(b.level));

const fables = 'https://librivox.org/aesops-fables-volume-1-fables-1-25/';
const book = 'https://www.gutenberg.org/files/11339/11339-h/11339-h.htm';
const commons = 'https://commons.wikimedia.org/wiki/File:Recording_of_speaker_of_British_English_(Received_Pronunciation).ogg';
export const narrations = [
  {
    id: 'crow-and-pitcher', title: 'The Crow and the Pitcher', seconds: 37, narrator: 'Kara Shallenberg',
    goal: ['Follow how a bird solves a problem as the water level changes.', 'Theo dõi cách một con chim giải quyết vấn đề khi mực nước thay đổi.'],
    source: fables, textSource: book, credit: 'LibriVox · V. S. Vernon Jones, 1912 · Public-domain narration and text. Story excerpt, re-encoded.',
    passages: [
      [0, 15.6, 'A thirsty Crow found a Pitcher with some water in it, but so little was there that, try as she might, she could not reach it with her beak, and it seemed as though she would die of thirst within sight of the remedy.'],
      [15.7, 19.9, 'At last she hit upon a clever plan.'],
      [20.0, 32.8, 'She began dropping pebbles into the Pitcher, and with each pebble the water rose a little higher until at last it reached the brim, and the knowing bird was enabled to quench her thirst.'],
      [33.5, 37.2, 'Necessity is the mother of invention.'],
    ],
    questions: [
      {prompt: 'Why can the crow see water but still feel thirsty?', options: ['The pitcher is empty.', 'The water is too low for her beak.', 'The sun has warmed the water.'], key: 1, why: 'There is water inside. Her beak cannot reach down to its level.'},
      {prompt: 'What changes as she drops the pebbles in?', options: ['The water rises within reach.', 'The pitcher gets wider.', 'A hole opens in the pitcher.'], key: 0, why: 'Each pebble takes up space and raises the water level.'},
    ],
  },
  {
    id: 'lion-and-mouse', title: 'The Lion and the Mouse', seconds: 69, narrator: 'Robert Garrison',
    goal: ['Listen for a promise and the unexpected way it is kept.', 'Lắng nghe lời hứa và cách lời hứa được thực hiện.'],
    source: fables, textSource: book, credit: 'LibriVox · V. S. Vernon Jones, 1912 · Public-domain narration and text. Story excerpt, re-encoded.',
    passages: [
      [0, 11.3, 'A Lion asleep in his lair was waked up by a Mouse running over his face. Losing his temper he seized it with his paw and was about to kill it.'],
      [11.6, 24.8, 'The Mouse, terrified, piteously entreated him to spare its life. “Please let me go,” it cried, “and one day I will repay you for your kindness.”'],
      [25, 39.8, 'The idea of so insignificant a creature ever being able to do anything for him amused the Lion so much that he laughed aloud, and good-humouredly let it go. But the Mouse’s chance came, after all.'],
      [40, 58.9, 'One day the Lion got entangled in a net which had been spread for game by some hunters, and the Mouse heard and recognised his roars of anger and ran to the spot. Without more ado it set to work to gnaw the ropes with its teeth, and succeeded before long in setting the Lion free.'],
      [59.1, 68.95, '“There!” said the Mouse, “you laughed at me when I promised I would repay you. But now you see, even a Mouse can help a Lion.”'],
    ],
    questions: [
      {prompt: 'Why does the lion laugh when the mouse offers to repay him?', options: ['He has already escaped the net.', 'He wants the mouse to wake him.', 'He doubts such a small creature could help him.'], key: 2, why: 'At first the lion thinks the mouse is too small to do him a favour.'},
      {prompt: 'How does the mouse keep its promise?', options: ['It bites through the ropes.', 'It hides the lion from a hunter.', 'It leads the lion back to its lair.'], key: 0, why: 'To gnaw is to bite repeatedly. The mouse gnaws through the ropes of the net.'},
    ],
  },
  {
    id: 'north-wind', title: 'The North Wind and the Sun', seconds: 36, narrator: 'P. Roach · International Phonetic Association',
    goal: ['Compare two attempts to persuade a traveller to remove a cloak.', 'So sánh hai cách khiến người lữ hành cởi áo choàng.'],
    source: commons, textSource: 'https://commons.wikimedia.org/wiki/TimedText:Recording_of_speaker_of_British_English_(Received_Pronunciation).ogg.en-gb.srt',
    license: 'https://creativecommons.org/licenses/by-sa/3.0/', credit: 'Recording © International Phonetic Association / P. Roach · CC BY-SA 3.0. Re-encoded to MP3. Transcript adapted from the Commons captions (CC BY-SA 4.0).',
    passages: [
      [0, 7.0, 'The North Wind and the Sun were disputing which was the stronger, when a traveller came along wrapped in a warm cloak.'],
      [7.4, 14.25, 'They agreed that the one who first succeeded in making the traveller take his cloak off should be considered stronger than the other.'],
      [14.6, 26.1, 'Then the North Wind blew as hard as he could, but the more he blew the more closely did the traveller fold his cloak around him, and at last the North Wind gave up the attempt.'],
      [26.4, 31.6, 'Then the Sun shone out warmly, and immediately the traveller took off his cloak.'],
      [31.65, 36.4, 'And so the North Wind was obliged to confess that the Sun was the stronger of the two.'],
    ],
    questions: [
      {prompt: 'How will the wind and the sun decide who is stronger?', options: ['The traveller will vote.', 'One must make the traveller remove his cloak.', 'One must carry the cloak away.'], key: 1, why: 'Their agreement is about what the traveller does with his cloak.'},
      {prompt: 'Why does the wind’s attempt fail?', options: ['The sun hides behind a cloud.', 'The wind forgets their agreement.', 'The traveller holds his cloak closer.'], key: 2, why: 'When the wind blows harder, the traveller wraps the cloak more tightly around himself.'},
    ],
  },
];
