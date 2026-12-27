import {lessonStamp} from './lesson-art.js';
import {shelfPager,shelfSizes,collectionHeading} from './lesson-shelf.js';
import {answerComparison} from './practice-feedback.js';
import {escapeText as esc} from './learning-doors.js';
import {paths,units} from './path-model.js';
import {methods} from './extract-tasks.js';
import {bookHistory,shelves,results,coreSkills,suggestion} from './book-study.js';
const btn=(action,label,value='',style='',props='')=>`<button type="button" class="${style}" data-action="path-book-${action}" data-value="${esc(value)}" ${props}>${esc(label)}</button>`;
const note=(label,message)=>`<button type="button" class="context-help" aria-label="${esc(label)}" aria-expanded="false" data-explanation="${esc(message)}">?</button>`;
const title=(entry,t)=>esc(t(...entry.title));
const label=(id,t)=>coreSkills.has(id)?t(...coreSkills.get(id)):id;
function select(t,name,caption,value,items){
 return `<label><span>${caption}</span><select name="${name}"><option value="">${t('All','Tất cả')}</option>${items.map(([id,text])=>`<option value="${esc(id)}" ${value===id?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
}
const categories=(s,t)=>`<nav class="path-options book-nav" aria-label="${t('Collections','Bộ bài')}">${Object.entries(shelves).map(([id,v])=>btn('kind',t(...v),id,'',`aria-pressed="${s.kind===id}"`)).join('')}</nav>`;
export function bookSearchScope(s,filter,events){
 const {done,ongoing}=bookHistory(events);
 const started=new Set([...ongoing.values()].map(r=>r.entry)),finished=new Set([...done.values()].map(r=>r.entry));
 const ids=results(s.rows,{...filter,q:''}).filter(({id})=>!filter.progress||
  (started.has(id)?'started':finished.has(id)?'done':'new')===filter.progress).map(r=>r.id);
 return {pack:s.kind==='paper'?'exams':'books',kinds:[s.kind==='foundation'?'lesson':s.kind],ids};
}
function browse(s,events,t,level){
 const filter=s.filter??{},all=s.rows??[],{done,ongoing}=bookHistory(events);
 // Excerpt rounds have their own saved unit IDs. The shelf groups them by entry.
 const previous=[...ongoing.values()].sort((a,b)=>b.at.localeCompare(a.at));
 const completed=[...done.values()].sort((a,b)=>b.at.localeCompare(a.at));
 const started=new Map(previous.slice().reverse().map(r=>[r.entry,r]));
 const finished=new Set(completed.map(r=>r.entry));
 const progress=id=>started.has(id)?'started':finished.has(id)?'done':'new';
 const applied=['path','level','progress','skill'].filter(key=>filter[key]).length;
 const matches=results(all,filter).filter(r=>!filter.progress||progress(r.id)===filter.progress);
 const size=shelfSizes.books,offset=Math.max(0,Math.min(s.offset??0,Math.floor((matches.length-1)/size)*size));
 const skills=[...new Set(all.flatMap(r=>r.skills))].map(id=>[id,label(id,t)]);
 const current=new Map(all.map(r=>[r.id,r]));
 const {record:resume,entry:head,reason}=suggestion(matches,{done,ongoing},level);
 const count=matches.reduce((n,r)=>n+r.summary.items,0);
 const description=entry=>{
  const b=entry.summary;
  if(entry.kind==='paper')return [b.track.toUpperCase(),b.minutes+' '+t('min','phút'),b.checkpoint?t('Reserved · opens in exam room','Đề riêng · mở trong phòng thi'):b.objective].join(' · ');
  if(entry.kind==='extract')return [started.has(entry.id)?t('Resume','Học tiếp'):finished.has(entry.id)?t('Practised','Đã luyện'):null,t(...b.goal),b.rounds.toLocaleString()+' '+t('rounds','lượt'),b.items.toLocaleString()+' '+t('questions','câu')].filter(Boolean).join(' · ');
  return [ongoing.has(entry.id)?t('Resume','Học tiếp'):done.has(entry.id)?t('Completed','Đã làm'):null,b.seconds?Math.round(b.seconds)+' s':null,t(...b.goal)].filter(Boolean).join(' · ');
 };
 const stamp=entry=>{
  if(entry.kind==='extract')return lessonStamp('',entry.group.subject.split('-')[1]);
  return lessonStamp(entry.title[0],entry.kind==='lesson'?entry.skills[0]:entry.summary.track??entry.kind);
 };
 const row=(entry,record,review)=>`<button type="button" class="path-line" data-progress="${progress(entry.id)}" data-action="path-book-${review?'review':record?'resume':'open'}" data-value="${esc(entry.id)}" data-number="${Number(record?.position)||1}"><span>${stamp(entry)}${entry.level}</span><span><strong>${title(entry,t)}</strong><small>${esc(description(entry))}${entry.active?'':' · '+t('Previous edition','Bản trước')}${record?' · '+(entry.kind==='extract'?'#'+record.position+' · ':'')+record.answers.length+'/'+(entry.kind==='extract'?t('round','lượt'):entry.summary.items):''}</small></span><b aria-hidden="true">›</b></button>`;
 const story=s.kind==='extract'?t('Read a short extract, practise one language skill and check the exact wording. For independent readers.','Tự đọc một đoạn ngắn, làm bài rồi xem lại câu trong bản gốc để kiểm tra.'):
  s.kind==='listening'?t('Play a short scene. Catch the details before reading the transcript.','Nghe một đoạn ngắn và tìm chi tiết được hỏi. Sau đó mở lời thoại để kiểm tra.'):
  s.kind==='foundation'?t('Learn one building block, then use it across different goals.','Luyện một kỹ năng cơ bản rồi thử dùng kỹ năng đó trong nhiều bài khác nhau.'):
  s.kind==='paper'?t('Choose a reading paper. Timing, conditions and saved work stay in the exam room.','Chọn đề để vào phòng thi. Tại đó bạn có thể xem thời gian, quy định và bài đang làm.'):
  t('Explore a worked example, try it with help and apply it on your own.','Đọc ví dụ có lời giải, thử một câu có gợi ý rồi tự làm câu tiếp theo.');
 const history=(list,title,review)=>{
  const items=list.filter(p=>current.has(p.entry));
  if(!items.length)return '';
  return `<details class="book-history"><summary>${title} · ${items.length}</summary>${items.slice(0,s.historyLimit??6).map(r=>row(current.get(r.entry),r,review)).join('')}${items.length>(s.historyLimit??6)?btn('history',t('Show more','Xem thêm')):''}</details>`;
 };
 return `${collectionHeading(t(...shelves[s.kind]),story,s.kind==='paper'?'exam':s.kind==='extract'?'reading':s.kind==='listening'?'play':'everyday',s.kind==='extract'?'Wikipedia · CC BY-SA 4.0':'')}
 ${categories(s,t)}
 ${s.failure?`<div role="alert" class="book-alert">${t('This collection could not be verified. Reconnect and try again. Your saved work is still here.','Chưa kiểm tra được bộ bài. Hãy kết nối mạng rồi thử lại. Bài đã lưu vẫn còn.')} ${btn('retry',t('Try again','Thử lại'),'','primary')}</div>`:''}
 ${!s.rows?'':`<div class="book-layout"><section>
 <form data-form="book-filter" role="search" class="book-filter">
 <label class="book-query"><span>${t('Title, skill or topic','Tên bài, kỹ năng, chủ đề')}</span><input type="search" name="q" value="${esc(filter.q)}" maxlength="96" placeholder="${s.kind==='paper'?'IELTS, matching information…':s.kind==='extract'?t('Travel, modal…','Đi lại, giới từ…'):t('Try a keyword','Nhập từ cần tìm')}"></label>
 <details class="book-refine" ${globalThis.matchMedia?.('(min-width: 48rem)').matches?'open':''}>
 <summary>${t('More filters','Bộ lọc')}${applied?' · '+applied:''}</summary>
 <div>${select(t,'path',t('Study path','Lộ trình'),filter.path,paths.map(p=>[p.id,t(...p.title)]))}
 ${select(t,'skill',t('Skill','Kỹ năng'),filter.skill,skills)}
 ${s.kind==='paper'?'':select(t,'progress',t('Progress','Tiến độ'),filter.progress,[['new',t('Not started','Chưa học')],['started',t('In progress','Đang học')],['done',s.kind==='extract'?t('Practised','Đã luyện'):t('Completed','Đã học')]])}
 ${select(t,'level',t('Approximate level','Mức gợi ý'),filter.level,[...new Set(all.map(r=>r.level))].map(l=>[l,l]))}</div></details>
 <div class="path-actions"><button class="primary">${t('Search','Tìm bài')}</button>${btn('clear',t('Clear','Đặt lại'),'','text-button')}</div></form>
 ${head&&head.kind!=='paper'?`<div class="book-pick${reason!=='related'&&matches[offset]===head?' repeats-first':''}"><p class="path-cap">${resume?t('Continue where you left off','Tiếp tục bài dang dở'):reason==='related'?t('Another example','Ví dụ khác'):reason==='level'?t('At your level','Theo trình độ của bạn'):t('In this selection','Trong danh sách này')}</p>
 ${reason==='related'?`<p>${t('You missed two or more questions without hints in your last lesson here. This one shares a skill. Your next lesson can change this suggestion.','Trong bài gần nhất, bạn có ít nhất hai câu tự làm chưa đúng. Bài này giúp bạn luyện lại cùng kỹ năng. Atlas sẽ điều chỉnh gợi ý theo kết quả mới.')}</p>`:''}${row(head,resume)}</div>`:''}
 </section><section><div class="path-count"><h2 tabindex="-1" class="book-results" role="status">${matches.length>size?`${offset+1}–${Math.min(matches.length,offset+size)} / `:''}${matches.length.toLocaleString()} ${t('results','kết quả')}</h2><small>${count.toLocaleString()} ${t('questions','câu hỏi')}</small></div>
 <div class="path-list shelf-list">${matches.slice(offset,offset+size).map(r=>row(r,started.get(r.id))).join('')||`<p>${t('Clear a filter or try a shorter phrase.','Bỏ bớt bộ lọc hoặc tìm cụm ngắn hơn.')}</p>`}</div>
 ${shelfPager('path-book-page',offset/size,Math.ceil(matches.length/size),t)}
 </section></div>${history(previous,t('Unfinished','Chưa hoàn thành'),false)}${history(completed,t('Review my answers','Xem bài đã làm'),true)}
 <details><summary>${t('Reading offline','Học khi ngoại tuyến')}</summary><p>${t('Open a lesson and choose Keep offline. This saves its book and recording on this device. Keep the app installed. Browsers may reclaim space.','Mở bài rồi chọn “Giữ ngoại tuyến” để tải cả bộ bài và âm thanh. Hãy giữ ứng dụng trên máy. Khi thiếu chỗ, trình duyệt có thể xóa các tệp đã tải.')}</p>
 ${btn('unpin',t('Unpin all downloaded books on this device','Bỏ ghim các gói đã tải trên thiết bị'),'','text-button')}</details>${s.notice==='confirm'?btn('clean',t('Confirm unpinning for all profiles','Xác nhận bỏ ghim cho mọi hồ sơ')):s.notice==='clear'?`<p role="status">${t('Pins cleared. Your answers are unchanged.','Đã bỏ ghim. Bài làm vẫn được giữ.')}</p>`:''}`}`;
}
const credit=(q,t)=>{
 const origin=`https://${q.article<0?'simple':'en'}.wikipedia.org/w/index.php?curid=${Math.abs(q.article)}`;
 return `<small class="book-credit">${t('Adapted from','Trích và soạn bài từ')} <a target="_blank" rel="noreferrer noopener" href="${origin}">${esc(q.title)}</a> · <a target="_blank" rel="noreferrer noopener" href="${origin}&amp;action=history">${t('Wikipedia contributors','Cộng tác viên Wikipedia')}</a> · 11/2023 · <a target="_blank" rel="noreferrer noopener" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></small>`;
};
let player,lastAudio;
export function releaseAudio(){if(player)URL.revokeObjectURL(player);player=null;lastAudio=null;}
function recording(s,t){
 if(!s.audio)return '';
 if(lastAudio!==s.audio){releaseAudio();lastAudio=s.audio;player=URL.createObjectURL(s.audio);}
 return `<div class="book-sound"><audio controls preload="metadata" src="${player}" aria-label="${t('Lesson recording','Bản ghi âm bài học')}"></audio><small>${esc(t(...s.body.credit))}</small></div>`;
}
const why=(q,a,t)=>esc(t(...(q.alternative?.[0]===a[0]?q.alternative[1]:q.reason)));
const original=(q)=>`<p class="book-quote" lang="en">${esc(q.left)}<mark>${esc(q.bit)}</mark>${esc(q.right)}</p>`;
const returnToList=t=>btn('list','← '+t('All results','Danh sách bài'),'','back-link');
function introduction(s,t){
 const b=s.body,entry=s.entry,mode=entry.mode;
 const statuses={
  saved:t('Book saved for offline use.','Đã lưu gói để học ngoại tuyến.'),
  full:t('The download is incomplete. Check available storage or unpin other books, then retry.','Chưa tải xong. Hãy kiểm tra dung lượng còn trống hoặc bỏ ghim một bộ bài khác rồi thử lại.'),
  failed:t('Could not finish. Reconnect and retry to continue the download.','Chưa tải xong. Kết nối lại rồi thử tiếp.')
 };
 const needed=(b?.requires??[]).map(k=>units.has(k)?`<button class="text-button" data-action="path-unit" data-value="${esc(k)}">${esc(t(...units.get(k).title))}</button>`:btn('required',title(s.rows.find(r=>r.id===k)??{title:[k,k]},t),k,'text-button'));
 const method=mode?methods[mode]:null;
 return `${returnToList(t)}<p class="path-cap">${entry.level} · ${mode?esc(t(...entry.summary.goal)):'Atlas Original'}</p>
 <h1>${title(entry,t)}</h1>
 ${b?`<p><strong>${esc(t(...b.goal))}</strong></p>${needed.length?`<div class="path-actions">${t('Useful first','Nên học trước')} ${needed.join(' ')}</div>`:''}<p>${esc(t(...b.teach))}</p>`:
 `<p>${esc(t(...method))}</p><form class="field-answer" data-form="book-position"><label>${t('Round','Lượt')} <input class="book-position" name="position" type="number" required min="1" max="${entry.summary.rounds}" value="${s.position}"> / ${entry.summary.rounds.toLocaleString()}</label><button data-tip="${t('Open the round you entered','Mở lượt có số bạn vừa nhập')}">${t('Open round','Mở lượt')}</button></form>`}
 <div class="path-example"><strong>${t('Worked example','Ví dụ có lời giải')}</strong><p lang="en">${esc(b?.example??method[2])}</p>${b?`<p>${esc(t(...b.why))}</p>`:''}</div>
 <div class="path-actions">${btn('start',b?t('Try with guidance','Làm thử có gợi ý'):t('Start this round','Bắt đầu lượt này'),'','primary')}${btn('save',t('Keep offline','Giữ ngoại tuyến'))}
 ${note(t('How saving works','Cách lưu'),t('Keep this public book and its audio on your device. Answers belong to your learner profile.','Bộ bài và âm thanh được lưu trên máy để dùng chung. Atlas lưu riêng câu trả lời theo từng hồ sơ.'))}</div>
 ${s.notice?`<p role="status">${statuses[s.notice]}</p>`:''}
 <p><small>${s.questions.length} ${t('questions','câu')} · ${mode?t('Language practice with historical excerpts. Other wording may work outside this source.','Đoạn trích được viết từ lâu nên có thể có cách dùng từ ít gặp ngày nay. Hãy chọn cách viết trong bản gốc. Ở ngữ cảnh khác, bạn có thể diễn đạt khác.'):t('Practise first, then try a new situation on your own.','Làm thử một câu trước rồi tự áp dụng trong tình huống mới.')}</small></p>`;
}

function question(s,t){
 const {index:i,questions,entry,answers,body:b}=s,q=questions[i],a=answers[i];
 const hint=b&&(!i||s.support)?`<p class="book-hint">${esc(t(...(i?b.teach:b.hint)))}</p>`:'';
 if(!b&&!a&&!s.read&&['order','pair','part','perfect','ing','build'].includes(q.mode)){
  const focus=q.mode==='order'?t('Notice which words belong together.','Để ý những từ đi cùng nhau.'):q.mode==='pair'?t('Read the preposition together with the word before it.','Đọc giới từ cùng với từ đứng trước.'):t('Look closely at the letters in the highlighted word.','Nhìn kỹ các chữ cái trong từ được tô sáng.');
  return `${returnToList(t)}<p class="path-cap">${i+1} / ${questions.length} · ${t('Read first','Đọc trước')}</p><h1>${title(entry,t)}</h1>
  <p>${focus} ${t('You will recall the exact wording from this source.','Đọc kỹ câu mẫu. Khi câu được ẩn đi, hãy thử viết lại nguyên câu.')}</p>
  <p><strong lang="en">${esc(q.title)}</strong></p>${original(q)}
  ${q.base?`<p>${t('Compare the base word','So sánh với từ gốc')} · <strong lang="en">${esc(q.base)}</strong></p>`:''}
  <div class="path-actions">${btn('cover',t('Hide and recall','Ẩn và nhớ lại'),'','primary')}</div>${credit(q,t)}`;
 }
 const help=b?.script?t('Read transcript','Xem lời thoại'):b?t('Get a hint','Xem gợi ý'):t('Check original wording','Xem nguyên văn');
 const support=b?.script&&s.support?`<p class="book-script" lang="en">${esc(b.script)}</p>`:!b&&s.support?original(q):'';
 const prompt=b?`<p class="book-quote" lang="en">${esc(q.prompt)}</p>`:
  `<p>${q.mode==='signal'?t('What do the highlighted words signal?','Phần tô sáng diễn đạt điều gì?'):q.mode==='modal'?t('Choose the form that follows the modal.','Chọn dạng đúng sau động từ khuyết thiếu.'):q.mode==='pair'?t('Recall the exact preposition. Check the original if another choice also fits.','Tìm giới từ tác giả đã dùng. Nếu thấy nhiều từ đều hợp lý, hãy mở bản gốc để kiểm tra.'):q.mode==='order'?t('Use all the tiles in the original order.','Dùng đủ các từ và xếp theo thứ tự trong bản gốc.'):q.mode==='note'?t('Play the line. Write only the missing words.','Nghe cả câu và chỉ viết những từ còn thiếu.'):q.base?t('Restore the exact form of '+q.base+'.','Điền dạng của từ “'+q.base+'” mà tác giả đã dùng.'):t('Restore the whole word. Use every letter shown.','Viết cả từ. Dùng hết các chữ cái đã cho.')}</p>
  ${q.mode==='signal'?original(q):`<p class="book-quote" lang="en">${esc(q.left)}<mark>${esc(q.prefix)}${q.letters?'_'.repeat(q.letters.length):'___'}</mark>${esc(q.right)}</p>`}
  ${q.mode==='note'?btn('speak',t('Play device voice','Nghe giọng máy')):''}
  ${q.letters?`<p class="book-letters" lang="en">${esc(q.letters.join(' · '))}</p>`:''}`;
 const inputs=q.options?`<div class="book-options" lang="en">${q.options.map((word,j)=>btn('choice',word,j)).join('')}</div>`:
  `${q.tiles?`<div class="path-actions book-tiles">${q.tiles.map(w=>btn('tile',w)).join('')}${btn('undo',t('Undo','Xóa từ cuối'),'','text-button')}</div>`:''}
  <form class="field-answer" data-form="book-answer"><input name="answer" maxlength="220" value="${esc(s.typed)}" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="${t('Your answer','Câu trả lời')}" pattern=".*\\S.*" required><button class="primary">${t('Check','Kiểm tra')}</button></form>`;
 const finish=i===questions.length-1;
 const feedback=a?`<section class="book-feedback" data-outcome="${a[1]?'matched':'miss'}" role="status" tabindex="-1"><h2>${a[1]?t('That fits','Chính xác'):b?t('Look at the clue','Xem vì sao đáp án này phù hợp'):t('Compare with the source','Đối chiếu với bản gốc')}</h2>
 ${answerComparison(t,a[0],q.mode==='signal'||b?q.key:q.bit,a[1])}
 ${!b&&q.mode!=='signal'?original(q):''}${q.evidence?`<blockquote lang="en">${esc(q.evidence)}</blockquote>`:''}
 <p>${why(q,a,t)}</p>${a[2]?`<small>${t('Guided practice','Có hỗ trợ')}</small>`:''}
 <div class="path-actions">${btn('next',finish?t('Review this round','Xem lại lượt học'):t('Next question','Câu tiếp theo'),'','primary')}</div></section>`:'';
 return `${returnToList(t)}<p class="path-cap">${i+1} / ${questions.length} · ${s.support?t('With support','Có hỗ trợ'):b&&!i?t('Guided try','Làm thử có gợi ý'):t('Your turn','Bạn tự làm')}</p>
 <progress class="route-meter" value="${i+Number(Boolean(a))}" max="${questions.length}" aria-label="${t('Questions answered','Số câu đã trả lời')}"></progress><h1>${title(entry,t)}</h1>${recording(s,t)}
 ${hint}${prompt}
 ${a?feedback:`${inputs}${!s.support&&(!b||b.script||i>0)&&q.mode!=='signal'?btn('help',help,'','text-button'):''}${support}`}
 ${b?'':credit(q,t)}`;
}
function review(s,t){
 const {answers,questions,body:b,entry}=s;
 const independent=answers.filter(a=>!a[2]);
 const wrong=answers.findIndex(a=>!a[1]);
 const follow=entry.kind==='extract'&&s.position<entry.summary.rounds;
 return `${returnToList(t)}<p class="path-cap">${t('Review','Ôn lại')}</p><h1>${title(entry,t)}</h1>
 <p>${b?t('Correct on your own','Tự làm đúng'):t('Matched without reopening the text','Khớp mà không mở lại văn bản')} · ${independent.filter(a=>a[1]).length} / ${independent.length} · ${t('With support','Có hướng dẫn')} · ${answers.length-independent.length}</p>
 ${recording(s,t)}
 ${answers.map((a,i)=>{
  const q=questions[i];
  return `<details class="book-correction" ${i===wrong?'open':''}><summary>${i+1} · ${a[1]?'✓':t('Compare','Đối chiếu')} · ${esc(a[0])}</summary>${b?`<p lang="en">${esc(q.prompt)} → <strong>${esc(q.key)}</strong></p>`:original(q)}
  ${q.evidence?`<blockquote lang="en">${esc(q.evidence)}</blockquote>`:''}<p>${why(q,a,t)}</p>${b?'':credit(q,t)}</details>`;
 }).join('')}
 ${b?`<h2>${t('Apply it','Áp dụng')}</h2><p>${esc(t(...b.apply))}</p>
 <details><summary>${t('Compare with a model · self-review','So sánh với bài mẫu · tự đánh giá')}</summary><p lang="en">${esc(b.model)}</p></details>`:`<p>${t('Choose one phrase and use it in a new sentence about your own day.','Chọn một cụm từ rồi đặt câu kể về một việc hôm nay bạn đã làm.')}</p>`}
 <div class="path-actions">${follow&&entry.active?btn('another',t('Next round','Lượt tiếp theo'),'','primary'):btn('list',t('Choose another lesson','Chọn bài tiếp theo'),'','primary')}
 ${entry.active?btn('repeat',t('Revisit the example','Ôn ví dụ')):''}</div>`;
}
export function bookRoom(s,events,t,level){
 return s.study?`<article class="book-study">${!s.entry.active?`<p role="status">${t('Earlier edition. Your saved answers use the original key.','Đây là bài bạn đã lưu từ phiên bản trước. Atlas vẫn dùng đáp án của phiên bản đó.')}</p>`:''}${s.finished?review(s,t):s.index<0?introduction(s,t):question(s,t)}</article>`:browse(s,events,t,level);
}
