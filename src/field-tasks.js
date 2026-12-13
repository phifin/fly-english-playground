// An edition is a study set. Its examples, questions, explanation and transfer
// prompt are never separate inventory units. Scoring is exact-source practice.
export const strands={
 questions:['Questions in conversation','Đặt câu hỏi'],
 patterns:['Grammar in use','Ngữ pháp trong câu'],
 words:['Words in context','Từ trong ngữ cảnh'],
 phrases:['Phrase building','Kết hợp từ'],
 order:['Sentence structure','Cấu trúc câu'],
 read:['Academic reading','Đọc học thuật']
};
const aim=(strand,skill,en,vi,apply,transfer)=>({strand,skill,teach:[en,vi],apply:[apply,transfer]});
const question=aim('questions','clause',
 'Look at the opening of each question. Find the person or thing it asks about. Listen for the word that carries the main request.',
 'Đọc phần mở đầu từng câu hỏi. Xác định người hoặc vật được hỏi. Khi nghe, chú ý từ thể hiện điều người nói muốn biết.',
 'Answer one of the questions, then ask a follow-up using the same opening.',
 'Trả lời một câu hỏi rồi hỏi tiếp bằng cách mở đầu giống câu đó.');
const order=aim('order','clause',
 'Read beyond the highlighted words. Find who does what in each sentence. Notice where the two sentences start to differ.',
 'Đọc cả phần sau chỗ tô sáng. Xác định ai làm gì trong từng câu. Tìm chỗ hai câu bắt đầu khác nhau.',
 'Keep the beginning of one sentence and give it a different ending. Check that the subject and verb still agree.',
 'Giữ phần đầu một câu và đổi phần cuối. Kiểm tra xem chủ ngữ và động từ đã hòa hợp chưa.');
const word=aim('words','context',
 'Look one or two words to each side of the marked word. Compare the situations. A repeated word can have different roles or meanings.',
 'Nhìn một hai từ ở hai bên từ được tô sáng. So sánh các tình huống. Cùng một từ có thể đổi vai trò hoặc nghĩa.',
 'Explain one use in your own words. Give a new example and check it against the nearest source sentence.',
 'Giải thích một cách dùng theo ý bạn. Đặt câu mới rồi đối chiếu với câu mẫu gần nhất.');
const phrase=aim('phrases','collocation',
 'Read the marked words together. Say the sentence again, this time keeping the next word with them. Which group sounds complete in that sentence?',
 'Đọc liền các từ tô sáng. Đọc lại, lần này nối thêm từ đứng sau. Trong câu đó, nhóm nào nghe trọn ý hơn?',
 'Build a short exchange around one expression. Compare the words on either side with the examples.',
 'Viết đoạn hội thoại ngắn dùng một cụm vừa học. Đối chiếu các từ đứng trước và sau với câu mẫu.');
const contrast=aim('patterns','form',
 'Compare the endings of the marked forms. Locate the word that controls number or time. Use the whole sentence to decide which form you need.',
 'So sánh đuôi các dạng từ được tô sáng. Tìm dấu hiệu về số lượng hoặc thời gian. Đọc cả câu để chọn dạng từ.',
 'Choose two different forms from the examples. Write a sentence for each and underline the clue to the change.',
 'Chọn hai dạng từ khác nhau trong bài. Đặt câu với mỗi dạng và gạch dưới dấu hiệu giúp bạn chọn dạng đó.');
const verb=aim('patterns','clause',
 'Locate the action or state. Read the words before it for time, possibility or intention. Check the verb that follows.',
 'Tìm hành động hoặc trạng thái. Đọc các từ phía trước để nhận ra thời gian, khả năng hoặc dự định. Xem dạng động từ theo sau.',
 'Turn a statement into a question or a question into a statement. Check the verb order aloud.',
 'Đổi câu kể thành câu hỏi hoặc ngược lại. Đọc to để kiểm tra trật tự động từ.');
const links=aim('order','cohesion',
 'Read across the highlight. Identify which words belong together and what changes on either side. Use the original order as a check.',
 'Đọc qua cả chỗ tô sáng. Xác định các từ đi cùng nhau và phần thay đổi ở hai bên. Đối chiếu với trật tự trong bản gốc.',
 'Retell one situation with a different time or place. Preserve the link between the ideas.',
 'Kể lại một tình huống với thời gian hoặc địa điểm khác. Giữ mối liên hệ giữa các ý.');
const read=aim('read','scan',
 'Skim the opening, then scan for a distinctive term. Read its whole phrase and check the words on both sides. This is a historical extract. Interpret dates in the text’s own context.',
 'Đọc lướt câu đầu rồi tìm một từ nổi bật. Đọc trọn cụm và kiểm tra các từ hai bên. Đoạn trích đã được lưu từ trước, hãy hiểu các mốc thời gian theo ngữ cảnh gốc.',
 'Write a heading in your own words. Cite two phrases that support it and identify one question the text leaves open.',
 'Tự đặt tiêu đề. Trích hai cụm từ làm căn cứ và nêu một câu hỏi mà bài đọc chưa trả lời.');
export const fieldKinds={ask:question,query:question,questions:question,action:word,context:word,description:word,forms:contrast,
 verb,frame:verb,tail:phrase,object:phrase,pairs:phrase,linking:phrase,focus:phrase,links,clause:links,lead:order,opening:order,sequence:order,read};
export const norm=s=>String(s).trim().toLowerCase().replaceAll('’',"'").replace(/\s+/g,' ');
const words=s=>s.match(/[A-Za-z]+(?:'[A-Za-z]+)*/g)??[];
const unique=arr=>[...new Map(arr.filter(Boolean).map(w=>[norm(w),w])).values()];
function options(key,others,seed){
 const choices=[key,...unique(others).filter(x=>norm(x)!==norm(key)).slice(0,2)];
 const position=seed%choices.length;choices.splice(0,1);choices.splice(position,0,key);
 return choices;
}
function windowAt(source,phrase){
 const i=source.indexOf(phrase),end=i+phrase.length;
 return [source.slice(0,i).split(/\s+/).slice(-8).join(' '),source.slice(end).split(/\s+/).slice(0,8).join(' ')];
}
export function models(u){
 return u.source?[[u.source,u.bits[0]]]:u.lines.slice(0,2).map(a=>a.slice(2));
}
// Limit meaning questions to attested forms with a specific, checkable
// function. Never infer a tense from a single suffix or a motive from a name.
const clues=[
 ['yesterday','the day before today','ngày hôm qua'],
 ['tomorrow','the day after today','ngày mai'],
 ['tonight','the evening or night of this day','tối nay hoặc đêm nay'],
 ['sometimes','on some occasions','thỉnh thoảng'],
 ['usually','on most occasions','thường lệ'],
 ['never','at no time','không bao giờ'],
 ['always','every time','luôn luôn'],
 ['twice','two times','hai lần'],
 ['everyone','all the people','mọi người'],
 ['somebody','an unnamed person','một người nào đó'],
 ['nobody','no person','không một ai'],
 ['myself','the speaker, referring back to “I”','chính người nói, ứng với “I”'],
 ['ourselves','the speakers or their group, referring back to “we”','bản thân nhóm người nói, ứng với “we”'],
 ['something','a thing that is not named','một thứ chưa nêu cụ thể'],
 ['nothing','no thing at all','không có gì'],
 ['already','before now or before the time in question','đã xảy ra tính đến thời điểm đang nói tới'],
 ['because','a link that introduces a reason','từ nối đưa ra lý do'],
 ['although','a link that introduces a contrast','từ nối nêu ý tương phản'],
 ['instead','in place of something else','thay cho điều khác']
];
const clueMap=new Map(clues.map(([word,en,vi])=>[word,[en,vi]]));
function meaningTask(base,items,seed){
 const matches=items.filter(x=>clueMap.has(norm(x[0])));
 if(!matches.length)return;
 const {index,0:key}=matches[seed%matches.length];
 const opts=items.map(x=>x[0]).filter(w=>w.length>=3&&!clueMap.has(norm(w)));
 if(unique(opts).length<2)return;
 const focus=base.evidence.slice(0,index)+'____'+base.evidence.slice(index+key.length);
 return {...base,mode:'meaning',key,focus,gloss:clueMap.get(norm(key)),options:options(key,opts,seed)};
}
// Both halves are taken from the selected sentence. Alternatives are fluent
// pieces from the same study set, with no claim that they could never fit.
function matchHalves(u,base,seed){
 const prefix=['ask','query','action','verb','links','clause'].includes(u.kind);
 const divide=text=>{
  const tokens=text.split(' '),mid=Math.ceil(tokens.length/2);
  return [tokens.slice(0,mid).join(' '),tokens.slice(mid).join(' ')];
 };
 const [a,b]=divide(base.evidence),key=prefix?a:b;
 const candidates=u.lines.map(row=>divide(row[2])[prefix?0:1]);
 const choices=options(key,candidates,seed);
 if(choices.length>1)return {...base,mode:prefix?'start':'end',key,focus:prefix?'____ '+b:a+' ____',options:choices};
}
export function fieldTasks(u){
 const seed=parseInt(u.id.slice(-5),16);
 if(u.source){
  const s=u.source,parts=u.bits;
  return parts.slice(1).map((phrase,i)=>{
   const [left,right]=windowAt(s,phrase);
   const excerpt=left+phrase+right;
   if(i===2){
    const earlier=parts[2],later=parts[4];
    return {mode:'between',key:phrase,focus:earlier+' → ____ → '+later,
     options:options(phrase,[parts[0],parts[5]],seed+i),excerpt,evidence:s.slice(s.indexOf(earlier),s.indexOf(later)+later.length)};
   }
   if(i===1||i===3){
    const before=i===1,range=[...parts].sort((a,b)=>s.indexOf(a)-s.indexOf(b));
    const adjacent=range[range.indexOf(phrase)+(before?-1:1)];
    const others=parts.filter(p=>p!==phrase&&p!==adjacent);
    const choices=[adjacent, ...others.filter(p=>before?s.indexOf(p)>s.indexOf(phrase):s.indexOf(p)<s.indexOf(phrase)).slice(0,2)];
    const ordered=choices.sort((a,b)=>s.indexOf(a)-s.indexOf(b));
    return {mode:before?'before':'after',focus:phrase,key:adjacent,options:choices.slice(seed%3).concat(choices.slice(0,seed%3)),
     evidence:[...ordered,phrase].sort((a,b)=>s.indexOf(a)-s.indexOf(b)).join(' → '),excerpt};
   }
   return {mode:i===4?'type':'copy',key:phrase,focus:(s.startsWith(left)?'':'… ')+left.trimEnd()+' ____ '+right.trimStart()+(s.endsWith(right)?'':' …'),excerpt,evidence:excerpt,
    options:i===4?null:options(phrase,parts.filter(p=>p!==phrase),seed+i)};
  });
 }
 const pool=u.lines.flatMap(row=>words(row[2]));
 return u.lines.slice(2).map(([,author,s,mark],i)=>{
  const start=s.indexOf(mark),items=[...s.matchAll(/[A-Za-z]+(?:'[A-Za-z]+)*/g)];
  const left=items.filter(x=>x.index<start),right=items.filter(x=>x.index>=start+mark.length);
  const after=i===1?(right.length>0):!left.length;
  const near=after?right[0]:left.at(-1);
  const away=items.filter(x=>!mark.toLowerCase().split(' ').includes(x[0].toLowerCase())&&x[0].length>2);
  const index=seed+i;
  const base={evidence:s,excerpt:s,number:i+3};
  if(u.kind==='forms'&&i===0){
   const alternatives=unique(u.lines.map(r=>r[3])).filter(w=>w!==mark);
   return {...base,mode:'form',key:mark,focus:s.replace(mark,'____'),options:options(mark,alternatives,index)};
  }
  if(['ask','query','questions','opening','lead'].includes(u.kind)&&i===0){
   const opener=items[0][0];
   return {...base,mode:'opening',key:opener,focus:'____'+s.slice(opener.length),
    options:options(opener,u.lines.map(r=>words(r[2])[0]).concat(['Could','Where','Do','When','We','This']),index)};
  }
  if(i===0||i===3){
   const meaning=meaningTask(base,items,index);
   if(meaning)return meaning;
  }
  if(i===2){
   const matched=matchHalves(u,base,index);
   if(matched)return matched;
  }
  if(i===1&&near){
   const key=near[0];
   return {...base,mode:after?'next':'previous',focus:mark,key,options:options(key,[...items.map(x=>x[0]).reverse(),...pool],index)};
  }
  const pick=away[index%away.length]??near??items.at(-1);
  const key=pick[0];
  const focus=s.slice(0,pick.index)+'____'+s.slice(pick.index+key.length);
  return {...base,mode:i===4?'type':i===3?'hear':'copy',key,focus,options:i===4?null:options(key,[...away.map(x=>x[0]),...pool],index)};
 });
}
