import {permute} from './practice-order.js';
export const themes={
 nature:['Wildlife & plants','Sinh vật và cây cối'],travel:['Journeys & transport','Đi lại và vận tải'],
 places:['Places & landscapes','Địa danh và cảnh quan'],design:['Arts & buildings','Nghệ thuật và kiến trúc'],
 work:['Learning & work','Học tập và công việc'],science:['Science & technology','Khoa học và công nghệ'],
 world:['Around the world','Khám phá thế giới']
};
export const modes={
 signal:['Read the signal','Đọc từ nối và dấu hiệu','meaning'],
 pair:['Preposition partners','Cụm từ và giới từ','collocation'],
 modal:['After a modal','Sau động từ khuyết thiếu','form'],
 perfect:['After have, has or had','Sau have, has hoặc had','form'],
 part:['After a form of be','Sau một dạng của be','clause'],
 ing:['Words ending in -ing','Từ kết thúc bằng -ing','form'],
 build:['Complete the spelling','Hoàn thành chính tả','context'],
 order:['Rebuild a phrase','Sắp xếp cụm từ','clause'],
 note:['Short dictation','Chính tả cụm ngắn','dictation']
};
export const methods={
 signal:['Decide what the highlighted words contribute. Read the rest aloud without them. What relationship or limit disappears?','Xác định vai trò phần tô sáng. Đọc lại câu khi bỏ phần đó. Quan hệ hay giới hạn nào bị mất?', 'Four groups arrived, including two from the coast. → “including” introduces members of a larger group.'],
 pair:['Recall the exact preposition. Read the word before the gap together with the words after it. Other prepositions can change the relationship.','Nhớ đúng giới từ gốc. Đọc từ trước chỗ trống cùng phần theo sau. Đổi giới từ có thể làm thay đổi quan hệ.', 'The trail leads ___ the lake. → “to” marks the destination. “From” would put the start there.'],
 modal:['Find the verb immediately after a modal such as can or may. Use its base form without to.','Tìm động từ ngay sau động từ khuyết thiếu như can hoặc may. Dùng nguyên mẫu không to.', 'The roots can ___ water. → absorb. Can already carries the grammar, so leave absorb unchanged.'],
 perfect:['Restore the word after have, has or had. In a perfect construction the next verb is a past participle. Check the actual line before naming the construction.','Khôi phục từ sau have, has hoặc had. Trong thì hoàn thành, động từ tiếp theo là phân từ quá khứ. Đọc cả câu để nhận diện cấu trúc.', 'Visitors have ___ the path. → taken. The past participle of take is taken.'],
 part:['Restore the exact form after be. It can describe a state or show what happens to the subject. Look for a doer or a result.','Điền đúng dạng từ theo sau be. Nó có thể tả trạng thái hoặc việc xảy ra với chủ ngữ. Tìm người thực hiện hoặc kết quả.', 'The map was ___ by the class. → drawn. The class drew it.'],
 ing:['Restore the original word ending in -ing. Check for a continuing action or a description before you decide what the ending does.','Khôi phục từ gốc có đuôi -ing. Xem từ chỉ một hành động đang diễn ra hay một đặc điểm.', 'The water is ___ faster. → moving. Drop the final e of move before adding -ing.'],
 build:['Complete the whole word using context and all the loose letters. Check their order and any repeated letters.','Hoàn thành cả từ dựa vào ngữ cảnh và tất cả các chữ rời. Kiểm tra thứ tự và chữ lặp.', 'A quiet sta____ · o n i t → station. Write the complete word, including sta.'],
 order:['Read the excerpt, then rebuild the missing group in its original order. Keep small words with the nouns and verbs they belong to.','Đọc trích đoạn rồi xếp cụm bị thiếu theo nguyên bản. Ghép từ ngắn với danh từ hoặc động từ đi cùng.', 'The light came [trees / through / the / tall]. → through the tall trees. Put the adjective before its noun.'],
 note:['Play the device voice, then type only the gap. Listen first for stressed words, then catch the small words between them. You can read the source as support.','Nghe giọng máy rồi gõ riêng phần thiếu. Chú ý từ mang trọng âm trước rồi nghe các từ ngắn xen giữa. Có thể xem bản chữ để được hỗ trợ.', 'We took notes ___ . → in the garden. Listen again for in and the before garden.']
};
export const cleanAnswer=x=>String(x).toLowerCase().trim().replace(/[.,!?]+$/u,'').replace(/\s+/g,' ');
// Only explicit pairs get a base-form cue. A spelling resemblance alone
// provides no evidence that two words belong to the same word family.
const stems=Object.fromEntries((
 'been:be made:make shown:show grown:grow found:find taken:take seen:see left:leave begun:begin gone:go given:give lost:lose built:build known:know held:hold done:do sold:sell brought:bring written:write taught:teach chosen:choose drawn:draw kept:keep won:win broken:break spent:spend spoken:speak driven:drive paid:pay sent:send bought:buy thrown:throw fallen:fall led:lead risen:rise understood:understand caught:catch '+
 'used:use located:locate considered:consider designed:design covered:cover constructed:construct called:call formed:form named:name connected:connect surrounded:surround provided:provide developed:develop served:serve replaced:replace limited:limit established:establish attached:attach performed:perform marked:mark needed:need expected:expect divided:divide recorded:record supported:support introduced:introduce added:add completed:complete called:call classified:classify composed:compose opened:open created:create founded:found offered:offer included:include arranged:arrange identified:identify selected:select required:require followed:follow obtained:obtain '+
 'becoming:become growing:grow increasing:increase developing:develop starting:start working:work looking:look moving:move coming:come experiencing:experience living:live walking:walk making:make taking:take rising:rise changing:change attempting:attempt undergoing:undergo seeking:seek expanding:expand flowing:flow operating:operate turning:turn building:build creating:create leaving:leave holding:hold '+
 'relatively:relative commonly:common originally:original slightly:slight largely:large countries:country activities:activity smaller:small development:develop settlement:settle meaning:mean national:nation additional:addition traditional:tradition branches:branch coastal:coast historical:history regional:region typically:typical usually:usual closely:close particularly:particular generally:general locally:local primarily:primary mainly:main especially:especial'
).split(' ').map(x=>x.split(':')));
function formClue(word,mode){
 const base=stems[word];
 if(!base||mode==='build'&&word==='building')return;
 if(mode==='perfect'||mode==='part'){
  const regular=word===base+'ed'||base.endsWith('e')&&word===base+'d';
  return {base,comment:regular?['The verb takes the regular -ed ending. A final e needs only d.','Động từ có đuôi -ed theo quy tắc. Nếu tận cùng là e, chỉ thêm d.']:
   word.endsWith('ied')?['Replace the final y with -ied.','Thay y cuối bằng -ied.']:
   ['Keep the past participle with its base form when you practise.','Khi luyện, hãy ghi nhớ phân từ quá khứ cùng với dạng gốc.']};
 }
 if(mode==='ing')return {base,comment:base.endsWith('e')?
  ['Drop the final e before adding -ing.','Bỏ e cuối rồi thêm -ing.']:['Keep the base and add -ing.','Giữ dạng gốc rồi thêm -ing.']};
 if(mode==='build')return {base,comment:word.endsWith('ies')?['For this plural, change y to -ies.','Với dạng số nhiều này, đổi y thành -ies.']:
  word.endsWith('ly')?['Note the -ly ending in this description.','Chú ý đuôi -ly trong cách diễn đạt này.']:
  ['Read the words on both sides to check the form in context.','Đọc các từ hai bên để kiểm tra dạng từ trong câu.']};
}
// An editorial exclusion belongs to one edition. A saved earlier round still
// indexes the original immutable rows, even when both editions share this book.
export function editionRows(rows,omit=[]){
 if(!Array.isArray(omit)||!omit.every((i,n)=>Number.isSafeInteger(i)&&i>=0&&i<rows.length&&(!n||i>omit[n-1])))
  throw Error('Invalid row exclusions');
 if(!omit.length)return rows;
 const held=new Set(omit);
 return rows.filter((_,i)=>!held.has(i));
}
export const roundCount=n=>n?Math.max(1,Math.floor((n+4)/10)):0;
export function sliceRound(items,i){
 const n=roundCount(items.length);
 if(!Number.isInteger(i)||i<0||i>=n)throw Error('Unknown round');
 return items.slice(i*10,i===n-1?undefined:i*10+10);
}
const loose=(words,seed)=>{
 const shuffled=permute(words,seed);
 if(words.join(' ')===shuffled.join(' ')){
  const i=shuffled.findIndex(w=>w!==shuffled[0]);
  if(i>0)[shuffled[0],shuffled[i]]=[shuffled[i],shuffled[0]];
 }
 return shuffled;
};
export function extractTask(row,task,signals){
 const [article,title,sentence]=row,[mode,start,n]=task;
 const words=sentence.slice(0,-1).split(' '),end=start+n;
 const bit=words.slice(start,end).join(' ').replace(/,$/,'');
 const key=bit.toLowerCase();
 const before=words.slice(0,start).join(' '),after=words.slice(end).join(' ');
 const left=before?before+' ':'',right=(words[end-1].endsWith(',')?',':'')+(after?' '+after:'')+'.';
 const quote=words.slice(Math.max(0,start-2),end+2).join(' ').replace(/,$/,'');
 const q={article,title,mode,sentence,bit,left,right,key,quote};
 const preceding=words[start-1];
 if(mode==='signal'){
  const [,meaning,other,third,vi]=signals.get(key);
  q.options=permute([meaning,other,third],sentence);
  q.key=meaning;
  q.reason=['“'+bit+'” signals '+meaning+'. Read it in “'+quote+'”.','“'+bit+'” diễn đạt '+vi+'. Đọc lại cụm “'+quote+'”.'];
 }else if(mode==='modal'){
  q.options=permute([bit,'to '+bit,bit==='be'?'is':bit==='have'?'has':bit==='do'?'does':bit.endsWith('y')&&!/[aeiou]y$/.test(bit)?bit.slice(0,-1)+'ies':bit+(/(?:ch|sh|x|z|s|o)$/.test(bit)?'es':'s')],sentence);
  q.reason=['After “'+preceding+'”, use the bare verb “'+bit+'”. Do not add to or a third-person ending.','Sau “'+preceding+'”, dùng nguyên mẫu “'+bit+'”, không thêm to hay đuôi ngôi thứ ba.'];
 }else if(mode==='pair'){
  const alternatives=permute(['to','in','for','of','on','by','with','from','at','as','about'].filter(s=>s!==key),sentence).slice(0,2);
  q.options=permute([bit,...alternatives],title+sentence);
  q.reason=['The source pairs “'+preceding+'” with “'+bit+'” in “'+quote+'”. Read past the gap to remember what follows.','Trong “'+quote+'”, từ “'+preceding+'” đi với “'+bit+'”. Đọc cả phần sau để nhớ cụm.'];
 }else if(mode==='order'){
  q.tiles=loose(bit.split(' '),sentence);
  q.reason=['Begin with “'+words[start]+'” and finish with “'+words[end-1].replace(/,$/,'')+'”. Read the group without a pause.','Bắt đầu với “'+words[start]+'” và kết thúc bằng “'+words[end-1].replace(/,$/,'')+'”. Đọc liền cả cụm.'];
 }else if(mode==='note'){
  q.reason=['Replay the line and listen for all '+n+' words in “'+bit+'”. The words on either side mark the boundaries.','Nghe lại cả câu và chú ý đủ '+n+' từ trong “'+bit+'”. Các từ hai bên giúp xác định ranh giới.'];
 }else {
  const form=formClue(key,mode);
  if(form){
   q.base=form.base;
   q.reason=['“'+form.base+'” → “'+bit+'” in “'+quote+'”. '+form.comment[0],
    '“'+form.base+'” → “'+bit+'” trong “'+quote+'”. '+form.comment[1]];
   return q;
  }
  const cut=mode==='build'?bit.length-4:Math.max(1,bit.length-5);
  q.prefix=bit.slice(0,cut);q.letters=loose([...bit.slice(cut)],sentence);
  q.reason=['“'+q.prefix+'” + “'+bit.slice(cut)+'” gives “'+bit+'” in “'+quote+'”.','Ghép “'+q.prefix+'” với “'+bit.slice(cut)+'” để có “'+bit+'” trong cụm “'+quote+'”.'];
 }
 return q;
}
