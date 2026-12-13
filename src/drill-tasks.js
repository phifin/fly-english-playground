import {permute} from './practice-order.js';
import {norm} from './field-tasks.js';

// The stored row contains an immutable source, a span and the minimum
// intervention. Answers are always stored in a language-neutral form.
export const areas={
 grammar:['Grammar in context','Ngữ pháp trong câu','form'],
 read:['Meaning & intent','Ý nghĩa và dụng ý','context'],
 partners:['Word combinations','Kết hợp từ','collocation'],
 listen:['Listen for detail','Nghe chi tiết','listen'],
 writing:['Build a sentence','Sắp xếp câu','clause'],
 words:['Complete the word','Hoàn thành từ','context'],
 reference:['Agreement & pronouns','Hòa hợp và đại từ','form']
};
export const contexts={
 work:['Work & messages','Công việc và tin nhắn'],study:['Study & ideas','Học tập và ý tưởng'],
 travel:['Travel & places','Đi lại và địa điểm'],digital:['Technology','Công nghệ'],
 talk:['Everyday questions','Hỏi đáp hằng ngày'],life:['Everyday life','Đời sống']
};
export const levels=['A1','A2','B1','B2'];
export const goals={
 grammar:['Change the form while keeping the meaning in view.','Đổi dạng từ và chú ý nghĩa cả câu.'],
 read:['Compare the highlighted expression with three paraphrases.','So sánh cụm tô sáng với ba cách diễn đạt.'],
 partners:['Listen or look at the original. Recall three words together using their initials.','Nghe hoặc xem bản gốc. Dựa vào chữ đầu để nhớ lại cả ba từ.'],
 listen:['Play the device voice and catch the words between two clues. You can read along if audio is unavailable.','Nghe giọng máy và nhận ra phần bị khuyết. Nếu máy không có giọng đọc, bạn có thể xem lời.'],
 writing:['Rebuild the exact wording. Other orders may work in a different context.','Ghép lại đúng lời văn gốc. Trật tự khác có thể hợp trong ngữ cảnh khác.'],
 words:['Use the surrounding words and the visible letters to restore a whole word.','Dựa vào ngữ cảnh và các chữ cái cho sẵn để khôi phục cả từ.'],
 reference:['Track who is speaking, who a phrase belongs to and which form agrees.','Xác định người nói, người được nhắc đến và dạng từ phù hợp.']
};
function third(base){
 if(base==='go')return 'goes';
 return /[^aeiou]y$/.test(base)?base.slice(0,-1)+'ies':base+(/(s|ch|x|sh|z)$/.test(base)?'es':'s');
}
export function task(row,lex){
 const [ref,author,text,mode,start,length,clue]=row;
 const span=text.slice(start,start+length),before=text.slice(0,start),after=text.slice(start+length);
 const firstPersonTag=mode==='expand'&&span.toLowerCase()==="aren't"&&/^ I\b/.test(after);
 const key=firstPersonTag?'am I not':mode==='expand'?clue:mode==='sense'?'g'+clue:span;
 const marked=mode==='expand'||mode==='sense';
 let mask='____',options=null,tiles=null;
 if(mode==='sense'){
  const first=clue-clue%3;
  options=permute([0,1,2].map(i=>'g'+(first+i)),ref);
 }else if(mode==='ending'){
  const n=Math.floor(length/2);
  mask=span.slice(0,n)+'_'.repeat(length-n);
 }else if(['object','prep','noun'].includes(mode))mask=span.split(' ').map(w=>w[0]+'_'.repeat(w.length-1)).join(' ');
 else if(['connect','action','question'].includes(mode)){
  tiles=permute(span.split(' '),ref);
  if(tiles.join(' ')===span)tiles.push(tiles.shift());
 }
 return {ref,author,text,mode,clue,before,after,span,key,marked,mask,options,tiles,firstPersonTag,
  contrast:value=>mode==='sense'&&options.includes(value)?lex[Number(value.slice(1))][1].split('~')[0]:'',
  label:(value,t)=>mode==='sense'&&options.includes(value)?t(...lex[Number(value.slice(1))].slice(2)):value,
  matches:value=>norm(value)===norm(key)||(key==='cannot'&&norm(value)==='can not')};
}
export function prompt(q,t){
 const {mode,clue:c}=q;
 if(q.firstPersonTag)return t('Write the full three-word question tag for “aren’t I?”.','Viết dạng đầy đủ gồm ba từ của đuôi câu hỏi “aren’t I?”.');
 switch(mode){
  case 'past':return t(`Use the simple past of “${c}”.`,`Viết dạng quá khứ đơn của “${c}”.`);
  case 'present':return t(`Use the third-person singular present of “${c}”.`,`Chia “${c}” ở hiện tại đơn, ngôi thứ ba số ít.`);
  case 'progress':return t(`Write the -ing form of “${c}”.`,`Viết dạng đuôi -ing của “${c}”.`);
  case 'perfect':return t(`Complete the perfect with the past participle of “${c}”.`,`Điền quá khứ phân từ của “${c}” vào chỗ trống.`);
  case 'plural':return t(`Write the plural of “${c}”.`,`Viết dạng số nhiều của “${c}”.`);
  case 'expand':return t('Write the full form of the highlighted contraction on its own.','Viết riêng dạng đầy đủ của phần rút gọn được tô sáng.')+(c.endsWith(' will')?t(' Use will.',' Dùng will.'):'');
  case 'sense':return t('Which meaning best matches the highlighted words here?','Cách hiểu nào sát nhất với phần tô sáng trong câu này?');
  case 'modal':case 'support':return t(`Change “${third(q.span)}” to the form that fits here.`,`Đổi “${third(q.span)}” sang dạng phù hợp với câu.`);
  case 'self':return t(`Use the -self or -selves form for “${c}”.`,`Viết dạng -self hoặc -selves của “${c.replace('(one)','(số ít)')}”.`);
  case 'owner':return t(`Use the possessive determiner for “${c}”.`,`Dùng từ hạn định sở hữu tương ứng với “${c}”.`);
  case 'agreement':return t(`Use the ${c} form of “be”.`,`Chia “be” ở ${c==='past'?'quá khứ':'hiện tại'}.`);
  case 'hear':return t(`Listen and type the ${q.span.split(' ').length} missing words as spoken.`,`Nghe và gõ ${q.span.split(' ').length} từ còn thiếu theo lời đọc.`);
  case 'ending':return t('Type the whole word. Each line marks one missing letter.','Gõ cả từ. Mỗi gạch dưới là một chữ cái bị khuyết.');
  case 'object':case 'prep':case 'noun':return t('Recall the three words from the original. Type all three.','Nhớ lại ba từ trong câu gốc. Gõ đủ ba từ.');
  default:return t('Put all the words back in their original order. Tap or type.','Khôi phục đúng thứ tự từ trong bản gốc. Bấm từ hoặc gõ.');
 }
}
const quote=x=>'“'+x+'”';
export function reason(q,t,answer){
 const {mode,span,clue:c}=q;
 if(q.firstPersonTag)return t('In a question tag after “I am”, the short negative is “aren’t I?”. In the full form, “I” follows “am” and comes before “not”.','Câu hỏi đuôi sau “I am” thường rút gọn thành “aren’t I?”. Khi viết đầy đủ, “I” nằm giữa “am” và “not”.');
 const left=q.before.trim().split(/\s+/).at(-1)||'',right=q.after.trim().split(/[\s.?!,]+/)[0];
 const word=quote(span),cue=quote(left),base=quote(c);
 switch(mode){
  case 'past':{
   if(span===c+'d')return t(`${base} ends in e. Add just d for ${word}.`,`${base} đã có e ở cuối. Chỉ thêm d để được ${word}.`);
   if(span===c+'ed')return t(`Use the regular past ending here. ${base} + ed → ${word}.`,`Ở đây động từ theo quy tắc. Thêm ed vào ${base} để được ${word}.`);
   if(span===c+c.at(-1)+'ed')return t(`Double the last consonant of ${base} before adding ed → ${word}.`,`Gấp đôi phụ âm cuối của ${base} rồi mới thêm ed → ${word}.`);
   if(c.endsWith('y')&&span===c.slice(0,-1)+'ied')return t(`After a consonant, change the final y in ${base} to i before adding ed → ${word}.`,`Sau phụ âm, đổi y ở cuối ${base} thành i rồi thêm ed → ${word}.`);
   return t(`This verb changes irregularly. Recall ${base} and ${word} as a pair.`,`Động từ này bất quy tắc. Hãy nhớ theo cặp ${base} và ${word}.`);
  }
  case 'present':return t(`The singular form here is ${word}. Compare it with “they ${c}”.`,`Ở đây dùng dạng số ít ${word}. So sánh với “they ${c}”.`);
  case 'progress':return t(`Keep the form of be in ${cue} and build ${word} from ${base} with -ing.`,`Giữ dạng của be trong ${cue} và chuyển ${base} sang dạng -ing là ${word}.`);
  case 'perfect':return t(`The form of have in ${cue} takes the participle ${word}. Say the two parts together.`,`Dạng của have trong ${cue} đi cùng phân từ ${word}. Đọc liền hai phần.`);
  case 'plural':return t(`The clue ${cue} refers to more than one here. Compare one ${c} with ${word}.`,`Dấu hiệu ${cue} chỉ số nhiều ở đây. So sánh một ${base} với ${word}.`);
  case 'modal':case 'support':return t(`After ${cue}, use the base form ${word}. Leave out “to” and the third-person ending here.`,`Sau ${cue}, dùng động từ nguyên mẫu ${word}. Ở đây không thêm “to” hay đuôi -s, -es.`);
  case 'expand':return c.endsWith(' not')||c==='cannot'?t(`${word} contains a negative. In a full question the subject normally comes before “not”, as in “Do you not …?”`,`${word} chứa ý phủ định. Khi viết đầy đủ câu hỏi, chủ ngữ thường đứng trước “not”, như “Do you not …?”.`):t(`The apostrophe signals a shorter form. Say ${quote(c)} slowly, then join the sounds in ${word}.`,`Dấu nháy báo hiệu dạng rút gọn. Đọc chậm ${quote(c)}, rồi nối âm trong ${word}.`);
  case 'agreement':return t(`Match ${cue} with ${word} for this time. Compare “I was, we were” with “I am, we are”.`,`Ở thời được yêu cầu, ${cue} đi với ${word}. So sánh “I was, we were” với “I am, we are”.`);
  case 'owner':return t(`Use ${word} before the noun in “${span} ${right}”. Compare “we → our plan”.`,`Dùng ${word} trước danh từ trong “${span} ${right}”. So sánh với “we → our plan”.`);
  case 'self':return t(`${word} points back or adds emphasis. A singular form ends in -self. A plural form ends in -selves.`,`${word} dùng để chỉ ngược lại hoặc nhấn mạnh. Dạng số ít có đuôi -self, dạng số nhiều có đuôi -selves.`);
  case 'sense':{
   const other=q.matches(answer)?q.options.find(x=>x!==q.key):answer;
   return t(`Here ${word} conveys “${q.label(q.key,t)}”. The meaning “${q.label(other,t)}” goes with ${quote(q.contrast(other))}.`,`Trong câu này, ${word} diễn đạt “${q.label(q.key,t)}”. Ý “${q.label(other,t)}” ứng với ${quote(q.contrast(other))}.`);
  }
  case 'ending':{
   const half=Math.floor(span.length/2);
   return t(`Read the letters together, “${span.slice(0,half)}” + “${span.slice(half)}”. Cover the word and write it again.`,`Ghép “${span.slice(0,half)}” với “${span.slice(half)}”. Che từ đi rồi thử viết lại.`);
  }
  case 'object':case 'prep':case 'noun':{
   const [a,b,d]=span.split(' ');
   if(mode==='object')return t(`${quote(a)} is the verb. Ask “what or whom?” and read the object beginning with ${quote(b+' '+d)}.`,`Động từ là ${quote(a)}. Hỏi “ai hoặc cái gì?” rồi đọc tân ngữ bắt đầu bằng ${quote(b+' '+d)}.`);
   if(mode==='prep')return t(`Keep the preposition ${quote(a)} with the noun group beginning ${quote(b+' '+d)}. Read them in one breath.`,`Đọc liền giới từ ${quote(a)} với cụm danh từ bắt đầu bằng ${quote(b+' '+d)}.`);
   return t(`Start with the noun ${quote(d)}. Add ${quote(b)} before it, then ${quote(a)} at the front. Cover the words and try again.`,`Bắt đầu từ danh từ ${quote(d)}. Thêm ${quote(b)} vào trước, rồi thêm ${quote(a)} ở đầu. Che cả nhóm từ và thử lại.`);
  }
  default:{
   const chain=[left,...span.split(' '),right].filter(Boolean).join(' → ');
   return (mode==='hear'?t('Listen again for the word boundaries.','Nghe lại chỗ chuyển từ.'):t('Follow the source order across the gap.','Đối chiếu thứ tự từ qua chỗ trống.'))+' '+chain;
  }
 }
}
