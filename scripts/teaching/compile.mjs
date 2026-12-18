// Private authoring shorthand. The ingestion contract is plain lesson NDJSON.
// A single authored row owns a contrast, two bilingual readings and six
// contextual uses. No permutations of the same content become other lessons.
import assert from 'node:assert/strict';
import {readFile, readdir, writeFile, rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const here=fileURLToPath(new URL('.',import.meta.url));
const root=here+'../../content/sources/teaching/';
const strategies={
 family:[
  ['Read on both sides of the gap. A determiner followed by a blank and a full stop often leaves room for a noun. After a modal, try a plain verb. Before a noun, test a describing word. Check the meaning too.', 'Đọc hai phía chỗ trống. Sau từ hạn định mà đến dấu chấm ngay sau chỗ trống thì thường cần danh từ. Sau động từ khuyết thiếu, thử động từ nguyên mẫu. Trước danh từ, thử từ miêu tả. Nhớ kiểm tra nghĩa.'],
  ['Extend the phrase into a message. Then use the other member of the word family in a new sentence. Explain the change of job.', 'Viết tiếp cụm này thành lời nhắn. Sau đó đặt câu mới với từ cùng họ còn lại. Giải thích vai trò mới của từ.'],
  ['Edit a sentence using','Sửa câu với']],
 early:[
  ['Point to the clue. Try each word. Say the whole line.','Chỉ vào dấu hiệu gợi ý. Thử ghép từng từ rồi đọc cả câu.'],
  ['Make up a line for a friend to act out or draw.','Đặt một câu để bạn diễn hoặc vẽ lại.'],
  ['Say a line with','Đặt câu với']],
 turn:[
  ['Read the other person’s words first. What is still missing? Say the reply aloud and check that it meets that need.','Đọc lời người kia trước. Họ còn thiếu thông tin gì? Đọc to câu đáp và xem đã đáp ứng được điều đó chưa.'],
  ['Act out the exchange. Change who is speaking. Can you change the situation so the other reply works?','Đóng vai trong đoạn hội thoại. Đổi vai và thay tình huống sao cho có thể dùng lời đáp kia.'],
  ['Respond with','Đáp lời bằng']],
 usage:[
  ['Picture the action first. Who is doing what, and what changes? Test both readings against the whole message.','Hình dung sự việc trước. Ai làm gì? Có gì thay đổi? Thử đối chiếu từng cách hiểu với cả lời nhắn.'],
  ['Use that idea in a message of your own. Change one fact so that you need the other expression instead.','Viết lời nhắn của riêng bạn theo ý đó. Thay một chi tiết để chuyển sang cách diễn đạt còn lại.'],
  ['Describe a situation using','Tả tình huống bằng']],
 pattern:[
  ['Look beyond the gap. Find the word that controls the choice, then read the complete group as one unit.','Nhìn ra ngoài chỗ trống. Tìm từ quyết định cách chọn rồi đọc liền cả cụm.'],
  ['Write a new sentence that follows the same pattern. Mark the word that controls the choice.','Viết câu mới theo cùng cấu trúc. Đánh dấu từ quyết định cách chọn.'],
  ['Build a sentence with','Đặt câu với']],
 phrase:[
  ['Read one word on each side. Learn the words that belong together as a phrase. A direct translation can suggest the wrong partner.','Đọc cả hai bên chỗ trống. Học những từ thường đi cùng nhau theo cụm. Dịch từng từ có thể khiến bạn ghép sai.'],
  ['Write another message with the same phrase. Keep its key words together and change the details.','Viết lời nhắn khác với cùng cụm từ. Giữ những từ đi cùng nhau rồi thay chi tiết.'],
  ['Choose a natural partner for','Chọn từ đi cùng với']],
 report:[
  ['Write down only what you know. Is the second expression supported too, or would it change a fact?','Chỉ ghi điều đã biết. Cách nói còn lại có căn cứ không hay sẽ làm thay đổi một chi tiết?'],
  ['Write a two-line update. Add a detail that rules out the other reading, then ask a colleague to check it.','Viết hai câu cập nhật. Thêm chi tiết giúp loại cách hiểu còn lại, rồi nhờ đồng nghiệp kiểm tra.'],
  ['Keep the facts straight with','Giữ đúng sự việc khi dùng']],
 argument:[
  ['Separate the claim from the grounds for it. Substitute each reading. Which one keeps the link and the strength of the claim intact?','Tách nhận định khỏi căn cứ. Thử từng cách hiểu. Cách nào giữ được cả mối liên hệ lẫn mức độ khẳng định?'],
  ['Draft an example on a different topic. Underline your evidence. Explain how the alternative would change the argument.','Viết ví dụ về chủ đề khác. Gạch dưới căn cứ. Giải thích xem cách diễn đạt còn lại sẽ làm thay đổi lập luận ra sao.'],
  ['Express a precise relationship using','Diễn đạt chính xác mối quan hệ bằng']],
 read:[
  ['Cover the options. Find the decisive words in the message, then say what they imply in your own words. Reject a reading that needs a different fact.','Che các lựa chọn. Tìm từ ngữ quyết định trong đoạn, rồi diễn đạt hàm ý theo cách của bạn. Loại cách hiểu đòi hỏi một dữ kiện khác.'],
  ['Write a different example that would lead a reader to the same conclusion. Then rewrite it for the other reading.','Viết ví dụ mới để người đọc rút ra cùng kết luận. Sau đó viết lại để chuyển sang cách hiểu còn lại.'],
  ['Distinguish','Phân biệt']]
};
const random=id=>createHash('sha256').update(id).digest();
const slug=s=>s.toLowerCase().normalize('NFD').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const fmt=s=>s.trim().replaceAll('+','');
const quote=s=>'“'+s+'”';
const clue=s=>[...s.matchAll(/\+([\p{L}0-9’'%$-]+)/gu)].map(x=>x[1]).join(' … ');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const levels=['Pre-A1','A1','A2','B1','B2','C1','C2'];
import {foundations} from './foundations.mjs';
import {skills as established} from '../../src/path-model.js';
const lessons=foundations();
const foundationsBySkill=new Map([
 ...established.map(s=>[s.id,s]),
 ...lessons.map(x=>[x.body.skill.id,x])
]);
const classify=(skill,terms,mode,level)=>{
 if(['my/your','his/her'].includes(terms))return 'possession';
 if(terms==='a/an')return 'articles';
 if(skill==='context'&&level==='A1')return 'firstwords';
 if(skill==='timeform'&&terms!=='used to/am used to')return 'participles';
 if(['a few/a little','less/fewer','much/many','piece/pair','another/other','enough/too much'].includes(terms))return 'quantity';
 if(skill==='cohesion'&&mode==='pattern'&&!['who/whom','which/whose','where/which'].includes(terms))return 'connectors';
 if(['who/whom','which/whose','where/which'].includes(terms))return 'clause';
 if(skill==='scan'&&level==='A1')return 'turns';
 return skill;
};
const anchorFor=(context,skill,s,side)=>{
 const [left,right]=context.split('*');
 if(skill==='patterns'||skill==='participles'&&side===1||skill==='form'){
  const part=left.trim().split(/ +/).slice(-3).join(' ');
  if(skill==='form'&&right.trim().match(/^\p{L}/u)){
   return [part,'…',right.trim().split(/ +/).slice(0,2).join(' ')].filter(Boolean).join(' ');
  }
  return part||right.trim().split(/ +/).slice(0,3).join(' ');
 }
 if(skill==='participles'&&side===0)return clue(s);
 // Negation, direction, units and limits may sit next to a cue. Keep the
 // entire clause for those cases. Never expose the completed line as a hint.
 if(skill==='agreement'||skill==='articles'||skill==='possession')return clue(s);
 if(right===undefined)return (context.split(/(?<=[.!?]) /).slice(0,-1).join(' ')||clue(s)).replace(/[.!?]$/,'');
 const chunk=s.split('*').find(part=>part.includes('+'));
 return chunk?fmt(chunk).replace(/^[,.!?] ?|[.!?]$/g,''):'';
};
function render([mode,level,routes,skill,subcategory],line){
 const [terms,meaningA,meaningB,...uses]=line.split('|').map(x=>x.trim());
 assert.equal(uses.length,6);
 assert.equal(new Set(uses.map(fmt)).size,6,'Overlapping examples');
 const labels=terms.split('/'), senses=[meaningA.split('/'),meaningB.split('/')];
 assert.equal(labels.length,2);
 assert(senses.every(x=>x.length===2&&x.every(Boolean)));
 const id='use-'+slug(terms), seed=random(id);
 skill=classify(skill,terms,mode,level);
 if(mode==='family'){
  const forms={v:['verb','động từ nguyên mẫu'],a:['adjective','tính từ'],n:['noun','danh từ'],d:['adverb','trạng từ'],p:['noun for a person','danh từ chỉ người'],m:['noun for an activity','danh từ chỉ hoạt động']};
  for(const [j,sense] of senses.entries()){
   const [en,vi]=forms[subcategory[j]];
   senses[j]=[(en==='verb'?'to ':'')+sense[0]+' · '+en,sense[1]+' · '+vi];
  }
 }
 const strategy=strategies[mode], reading=mode==='read'||mode==='turn';
 assert(strategy&&levels.includes(level));
 const sides=uses.map((s,j)=>{
  const side=Math.floor(j/3);
  const word=labels[side], other=labels[1-side];
  const context=fmt(s), token=/(?:^|[.!?] )\*/.test(context)?cap(word):word;
  const full=mode==='turn'?context+' — '+word:mode==='read'?context+' → '+word:context.replace('*',token);
  const anchor=anchorFor(context,skill,s,side);
  assert.equal(context.split('*').length,reading?1:2,context);
  const reason=[0,1].map(i=>{
   const a=quote(word),b=quote(other),one=senses[side][i],two=senses[1-side][i];
   const evidence=anchor&&!anchor.includes('…')?quote(anchor):'';
   const text=mode==='read'?'':full+(/[.!?]$/.test(full)?' ':'. ');
   const pivot=evidence||(mode==='read'?quote(context):'');
   const bridge=pivot?(i?'Từ '+pivot+', chọn ':'The clue '+pivot+' points to '):(i?'Ở đây dùng ':'Here we use ');
   const contrast=i?'So sánh với '+b+' ('+two+').':'Compare '+b+' ('+two+').';
   return text+bridge+a+' ('+one+'). '+contrast;
  });
  return {context,side,full,word,other,anchor,reason};
 });
 // Work through one choice, compare another in the model and mix the
 // remaining roles. Keep the six contexts disjoint, including after a retry.
 const focus=seed[0]%2, sample=sides[3*focus], transfer=sides[3*(1-focus)];
 const decisions=[sides[1],sides[2],sides[4],sides[5]];
 for(let i=3;i>0;i--){
  const j=seed[i]%(i+1);
  [decisions[i],decisions[j]]=[decisions[j],decisions[i]];
 }
 const meaningIndex=1+seed[5]%3;
 const tasks=decisions.map(({context,side,full,word,other,reason},i)=>{
  const meaning=!reading&&i===meaningIndex;
  const prompt=mode==='turn'?context+' — ___':mode==='read'?context:meaning?
   full+(/[.!?]$/.test(full)?' ':'. ')+(mode==='pattern'||mode==='family'||mode==='early'?'Which description fits ':'What does ')+quote(word)+(mode==='pattern'||mode==='family'||mode==='early'?' here?':' express here?'):context.replace('*','___');
  const alternatives=meaning?[senses[side][0],senses[1-side][0]]:/(?:^|[.!?] )\*/.test(context)?[cap(word),cap(other)]:[word,other];
  return [prompt,...alternatives,...reason];
 });
 const [a,b]=labels.map(x=>quote(x.replace(/[.!?]$/,'')));
 const goal=[strategy[2][0]+' '+a+' and '+b+'.',strategy[2][1]+' '+a+' và '+b+'.'];
 const teach=[0,1].map(i=>strategy[0][i]+' '+a+' → '+senses[0][i]+'. '+b+' → '+senses[1][i]+'.');
 const hint=decisions[0].anchor||clue(uses[sides.indexOf(decisions[0])])||decisions[0].context.replace('*','…');
 const guide=level==='A1'?['Look at '+quote(hint)+'. Say the whole line.','Nhìn vào '+quote(hint)+'. Đọc cả câu.']:
   mode==='pattern'||mode==='family'?['Read around the gap. Which words tell you the form?','Đọc hai bên chỗ trống. Dựa vào từ nào để chọn dạng đúng?']:
   ['Look for '+quote(hint)+'. Check the words around it.','Tìm '+quote(hint)+'. Đọc kỹ các từ xung quanh.'];
 const apply=[0,1].map(i=>strategy[1][i]+' '+(i?'Gợi ý':'Try this')+' — '+(mode==='turn'?transfer.context+' — …':transfer.context.replace('*','…')));
 const clean=labels.map(x=>x.replace(/[.!?]$/,''));
 const title=[cap(clean[0])+' or '+clean[1]+'?',cap(clean[0])+' hay '+clean[1]+'?'];
 const paths=routes.split(','), skills=skill.split(',');
 const requires=skills.map(id=>foundationsBySkill.get(id)).filter(u=>u&&levels.indexOf(u.level)<=levels.indexOf(level)).map(u=>u.id);
 const body={goal,teach,example:sample.full,why:sample.reason.map(x=>x.startsWith(sample.full)?x.slice(sample.full.length).replace(/^\.? +/,''):x),hint:guide,apply,model:transfer.full,tasks,requires,order:1000*levels.indexOf(level)+lessons.length+10};
 return {kind:'lesson',id,version:1,title,level,paths,skills,license:'original',source:'Atlas Original',review:'Atlas authored contrast, '+mode+'. Bilingual senses and keyed situations supplied together. Author checks and independent sampling in docs/teaching.md.',body};
}

for(const file of (await readdir(here)).filter(x=>/^(0[1-9]|1[01])-.*\.lesson$/.test(x)).sort()){
 let header;
 for(const row of (await readFile(here+file,'utf8')).split(/\r?\n/)){
  const line=row.trim();
  if(!line||line.startsWith('#'))continue;
  if(line.startsWith('@')){header=line.slice(1).split(/ +/);continue}
  try{
   lessons.push(render(header,line));
  }catch(error){console.error(file,line);throw error}
 }
}
const unique=new Set();
for(const u of lessons){
 for(const key of [u.id,...u.body.tasks.map(x=>slug(x[0]))]){
  assert(!unique.has(key),key);unique.add(key);
 }
}
const out=root+'contrasts.ndjson';
const bytes=lessons.map(x=>JSON.stringify(x)+'\n').join('');
if(process.argv.includes('--check'))assert.equal(await readFile(out,'utf8'),bytes);
else{await writeFile(out+'.tmp',bytes);await rename(out+'.tmp',out)}
console.log(lessons.length,'distinct lessons');
