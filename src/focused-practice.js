import {lessonStamp} from './lesson-art.js';
import {foldTerms,lessonMatcher} from './lesson-search.js';
import {shelfPager,shelfSizes,collectionHeading} from './lesson-shelf.js';
import {questionSteps,answerComparison} from './practice-feedback.js';
import {escapeText as esc} from './learning-doors.js';
import {areas,contexts,levels,goals,task,prompt,reason} from './drill-tasks.js';

const experience='focus-v1',size=10;
const folders='./data/published/drills/';
const button=(action,value,title,cls='')=>`<button type="button" data-action="path-${action}" data-value="${esc(value)}" class="${cls}">${esc(title)}</button>`;
const pick=(value,label,current)=>`<option value="${esc(value)}" ${value===current?'selected':''}>${esc(label)}</option>`;
const label=(dict,k,t)=>t(...dict[k]);
let directory,latest;
async function read(file){
 const response=await fetch(new URL(folders+file+'.json',document.baseURI));
 if(!response.ok)throw Error('Practice unavailable');
 return response.json();
}
export function practiceIndex(data){
 if(data.v!==1)throw Error('Unknown practice edition');
 const books=new Map();
 const tracks=data.tracks.map(([area,context,level,blocks])=>{
  const key=[area,context,level].join('-');
  let count=0;
  const track={area,context,level,key,blocks};
  for(const [file,n] of blocks){books.set(file,{track,offset:count,n});count+=n;}
  return {...track,count};
 });
 const lookup=new Map(tracks.map(track=>[track.key,track]));
 return {tracks,lookup,lex:data.lex,authors:data.authors,locate(id){
  const [file,index]=String(id).split('.');
  const part=books.get(file);
  if(!part||!Number.isInteger(+index)||+index<0||+index>=part.n||id!==file+'.'+Number(index))return;
  return {file,index:+index,key:part.track.key,number:part.offset+Number(index)+1};
 }};
}
export function edition(track,number){
 if(!Number.isInteger(number)||number<1||number>track.count)return;
 for(const [file,count] of track.blocks){
  if(number<=count)return file+'.'+(number-1);
  number-=count;
 }
}
const byTopic={business:'work',interviews:'work',work:'work',it:'digital',software:'digital',academic:'study',travel:'travel',
 ielts:'study',toeic:'work',toefl:'study',school:'study',specialist:'study',everyday:'talk'};
const byArea={form:'grammar',clause:'writing',meaning:'read',collocation:'partners',listen:'listen',dictation:'listen',
 particles:'partners',context:'words',reference:'reference',cohesion:'writing',register:'read',advanced:'writing',time:'read',
 gist:'read',scan:'read',evidence:'read',inference:'read',condition:'read',limits:'read',tone:'read'};
export function focusFor(id){
 return byTopic[id]?{context:byTopic[id]}:byArea[id]?{area:byArea[id]}:['kids','zero'].includes(id)?{level:'A1'}:{};
}
export async function loadDrills(s,value){
 const base={owner:s.owner,path:s.path,page:'fields',drills:true,focus:focusFor(value),origin:value};
 try{directory??=practiceIndex(await read('index'));return base;}
 catch{return {...base,failure:'index'};}
}
function shelfState(s){
 const {owner,path,focus,offset,origin}=s;
 return {owner,path,page:'fields',drills:true,focus,offset,origin};
}
export function recorded(events,index){
 const drafts=new Map(),done=new Map();
 for(const {kind,payload:p} of events){
  if(p?.experience!==experience||!index.locate(p.unit)||p.activityId!=='focus:'+p.unit||
    !Array.isArray(p.answer)||p.answer.length>size||!p.answer.every(x=>typeof x==='string'&&x.trim()&&x.length<=220)||
    typeof p.typed!=='string'||p.typed.length>220)continue;
  if(kind==='draft'&&p.answer.length<size){drafts.delete(p.unit);drafts.set(p.unit,p);}
  if(kind==='attempt'&&p.answer.length===size){drafts.delete(p.unit);done.set(p.unit,p);}
 }
 return {drafts,done};
}
function suggested(track,records){
 for(const id of [...records.drafts.keys()].reverse())if(directory.locate(id).key===track.key)return id;
 for(let i=1;i<=track.count;i++){
  const id=edition(track,i);
  if(!records.done.has(id))return id;
 }
 return edition(track,1);
}
async function openRound(s,id,events,again=false){
 const loc=directory.locate(id),base=shelfState(s);
 if(!loc)return base;
 try{
  // Cache just one parsed book across consecutive rounds. The view/history
  // retain ten rows, never a book or a search result tree.
  if(latest?.file!==loc.file)latest={file:loc.file,rows:await read(loc.file)};
  const rows=latest.rows[loc.index];
  if(rows?.length!==size)throw Error('Incomplete round');
  const {drafts,done}=recorded(events,directory);
  const saved=again?null:drafts.get(id)??done.get(id);
  const answers=saved?.answer||[];
  return {...base,round:{id,rows,number:loc.number},trackKey:loc.key,answers,step:answers.length,
   typed:saved?.typed||'',reveals:saved?.reveals&1023,dirty:false};
 }catch{return {...base,trackKey:loc.key,failure:id};}
}
function payload(s,answer,typed=''){
 return {activityId:'focus:'+s.round.id,experience,unit:s.round.id,answer,typed,reveals:s.reveals||0,supported:true};
}
export function drillDraft(s){
 if(s.round&&s.step===s.answers.length&&s.step<size)return payload(s,s.answers,s.typed??'');
}
export async function drillAction(s,name,el,{events,write,speak}){
 const value=el.dataset.value,base=shelfState(s);
 if(name==='path-drill-shelf')return base;
 if(name==='path-drill-reset')return {...base,offset:0,focus:{}};
 if(name==='path-drill-filter'){
  const form=new FormData(el);
  return {...base,focus:{q:String(form.get('q')??'').trim().slice(0,80),area:form.get('area'),context:form.get('context'),level:form.get('level')},offset:0};
 }
 if(name==='path-drill-page')return {...base,offset:+value};
 if(name==='path-drill-track'&&directory.lookup.has(value))return {...base,trackKey:value};
 if(name==='path-drill-open'||name==='path-drill-again')return openRound(s,value,events,name.endsWith('again'));
 if(name==='path-drill-number'&&s.trackKey)return openRound(s,edition(directory.lookup.get(s.trackKey),Number(new FormData(el).get('number'))),events);
 if(!s.round)return;
 if(name==='path-drill-next')return {...s,step:s.answers.length,typed:'',dirty:false};
 const row=s.round.rows[s.step];
 if(!row)return;
 const q=task(row,directory.lex);
 if(name==='path-drill-hear'){speak(q.text);return;}
 if(s.step!==s.answers.length)return;
 if(name==='path-drill-reveal'){
  const next={...s,reveals:s.reveals|(1<<s.step)};
  await write('draft',drillDraft(next));return next;
 }
 if(!['path-drill-answer','path-drill-pick'].includes(name))return;
 const answer=q.options?q.options[Number(value)]:String(new FormData(el).get('answer')||'').trim().slice(0,220);
 if(!answer)return;
 const answers=[...s.answers,answer];
 await write(answers.length===size?'attempt':'draft',payload(s,answers));
 return {...s,answers,dirty:false,typed:'',savedKey:null};
}
// Each situation has one title. Its original level-specific keys still open
// exactly the same practice rounds and saved work.
export function practiceGroups(tracks,filter={}){
 const groups=new Map(),match=lessonMatcher(filter.q);
 for(const row of tracks){
  if(filter.q&&!match(foldTerms([...areas[row.area].slice(0,2),...contexts[row.context],row.level].join(' '))))continue;
  if(['area','level','context'].some(key=>filter[key]&&filter[key]!==row[key]))continue;
  const key=row.area+'-'+row.context;
  if(!groups.has(key))groups.set(key,{area:row.area,context:row.context,tracks:[]});
  groups.get(key).tracks.push(row);
 }
 return [...groups.values()];
}
export function drillIds(filter){
 return practiceGroups(directory.tracks,{...filter,q:''}).flatMap(g=>g.tracks.map(t=>t.key));
}
function shelf(s,t,records){
 const {focus:f}=s,rows=practiceGroups(directory.tracks,f);
 const per=shelfSizes.drills,offset=Math.max(0,Math.min(Math.floor((s.offset||0)/per),Math.ceil(rows.length/per)-1))*per;
 const visible=rows.slice(offset,offset+per);
 const common=visible.length&&visible.every(r=>r.area===visible[0].area)?visible[0].area:'';
 const dropdown=(key,title,dict)=>`<label>${title}<select name="${key}">${pick('',t('All','Tất cả'),f[key])}${Object.keys(dict).map(k=>pick(k,label(dict,k,t),f[key])).join('')}</select></label>`;
 const row=({area,context,tracks})=>{
  const skill=label(areas,area,t),topic=label(contexts,context,t);
  return `<section class="drill-group">${common?'':`<small>${skill}</small>`}
  <h3>${lessonStamp('',context)}${topic}</h3>${common?'':`<p>${t(...goals[area])}</p>`}
  <div class="drill-levels">${tracks.map(r=>{
   const count=t(`${r.count} ${r.count===1?'round':'rounds'}`,`${r.count} lượt`);
   return `<button type="button" data-action="path-drill-track" data-value="${r.key}" aria-label="${esc(`${r.level} ${count} · ${topic} · ${skill}`)}"><strong>${r.level}</strong> <small>${count}</small></button>`;
  }).join('')}</div></section>`;
 };
 const recent=[...records.drafts.keys()].at(-1),resume=recent&&directory.locate(recent);
 const track=resume&&directory.lookup.get(resume.key);
 return `${collectionHeading(t('Focused practice','Luyện theo kỹ năng'),t('Choose a situation, then a level for ten questions. Levels reflect sentence length and structure.','Chọn tình huống và trình độ để bắt đầu lượt luyện 10 câu. Atlas gợi ý trình độ dựa vào độ dài và cấu trúc câu.'),'everyday')}
 ${resume?`<div class="path-resume">${button('drill-open',recent,t('Continue','Tiếp tục')+' · '+label(areas,track.area,t)+' · '+track.level+' · '+resume.number,'text-button')}</div>`:''}
 <form class="field-search drill-shelf" data-form="drill-filter" role="search">
 <label>${t('Skill or situation','Kỹ năng hoặc tình huống')}<input name="q" type="search" maxlength="80" value="${esc(f.q)}" placeholder="${t('Try travel','Thử gõ du lịch')}"></label>
 ${dropdown('area',t('Skill','Kỹ năng'),areas)}${dropdown('context',t('Situation','Tình huống'),contexts)}
 <label>${t('Level','Mức học')}<select name="level">${pick('',t('All','Tất cả'),f.level)}${levels.map(k=>pick(k,k,f.level)).join('')}</select></label>
 <button class="primary">${t('Find rounds','Tìm bài')}</button></form>
 <div class="path-count"><span class="shelf-results" tabindex="-1" role="status">${rows.length?`${offset+1}–${Math.min(rows.length,offset+per)} / ${rows.length} ${t(rows.length===1?'group':'groups','nhóm')}`:t('Try a different level or topic.','Thử mức khác hoặc đổi chủ đề.')}</span>${button('drill-reset','',t('Clear filters','Bỏ bộ lọc'),'text-button')}</div>
 ${common?`<div class="drill-theme"><h2>${label(areas,common,t)}</h2><p>${t(...goals[common])}</p></div>`:''}
 <div class="path-list shelf-list wide-shelf">${visible.map(row).join('')}</div>
 ${shelfPager('path-drill-page',offset/per,Math.ceil(rows.length/per),t)} ${button('tab','fields',t('Text library','Kho văn bản'),'text-button')}`;
}
function choose(track,records,t){
 const next=suggested(track,records),n=directory.locate(next).number;
 const history=[...new Set([...records.done.keys(),...records.drafts.keys()])].reverse().filter(id=>directory.locate(id).key===track.key);
 return `${button('drill-shelf','',t('← All skills','← Các kỹ năng'),'back-link')}
 <p class="path-cap">${track.level} · ${label(contexts,track.context,t)}</p><h1>${label(areas,track.area,t)}</h1>
 <p>${t(...goals[track.area])}</p>
 <div class="path-example"><strong>${t('10 questions · guided practice','10 câu · luyện có hỗ trợ')}</strong>
 <p>${t('Check each answer against the source. You can stop and resume here. Practice does not change your assessed level.','So từng câu với bản gốc. Bạn có thể dừng và quay lại đây để làm tiếp. Kết quả bài luyện này không làm thay đổi mức đánh giá.')}</p>
 ${button('drill-open',next,(records.drafts.has(next)?t('Continue','Tiếp tục'):records.done.has(next)?t('Review','Xem lại'):t('Start','Bắt đầu'))+' · '+n+' / '+track.count,'primary')}</div>
 ${track.count>1?`<form class="field-answer" data-form="drill-number"><label>${t('Round number','Lượt số')} <input required type="number" min="1" max="${track.count}" name="number" inputmode="numeric" value="${n}"></label><button data-tip="${t('Open the round you entered','Mở lượt có số bạn vừa nhập')}">${t('Open round','Mở lượt')}</button></form>`:''}
 ${history.length?`<h2>${t('Recent rounds','Các lượt gần đây')}</h2><div class="path-actions">${history.slice(0,6).map(id=>button('drill-open',id,(records.drafts.has(id)?t('Resume','Tiếp tục'):t('Review','Xem lại'))+' · '+directory.locate(id).number)).join('')}</div>`:''}
 ${button('unit',areas[track.area][2],t('Learn this skill','Học kỹ năng này'),'text-button')}`;
}
function source(q){
 return `<p lang="en" class="drill-source">${esc(q.before)}<mark>${esc(q.span)}</mark>${esc(q.after)}</p>`;
}
function credit(q){
 return `<small lang="en">Adapted from <a href="https://tatoeba.org/en/sentences/show/${q.ref}" target="_blank" rel="noreferrer">Tatoeba · ${esc(directory.authors[q.author])} #${q.ref}</a> · <a href="https://creativecommons.org/licenses/by/2.0/fr/" target="_blank" rel="noreferrer">CC BY 2.0 FR</a></small>`;
}
function explain(q,answer,t){
 const ok=q.matches(answer);
 return `<div class="path-example" data-outcome="${ok?'matched':'miss'}" role="status"><strong>${ok?t('That matches','Chính xác'):t('Compare your answer','Đối chiếu đáp án')}</strong>
 ${answerComparison(t,q.label(answer,t),q.label(q.key,t),ok,{english:q.mode!=='sense'})}${source(q)}
 <p>${esc(reason(q,t,answer))}</p></div>`;
}
function wrapUp(s,t,track,records){
 const rows=s.round.rows.map(r=>task(r,directory.lex));
 const misses=rows.filter((q,i)=>!q.matches(s.answers[i]));
 const next=suggested(track,records);
 const lines=rows.map((q,i)=>`<details><summary>${i+1}. ${q.matches(s.answers[i])?'✓':t('Compare','Đối chiếu')} · <span lang="en">${esc(q.span)}</span></summary>
 ${explain(q,s.answers[i],t)}${credit(q)}</details>`);
 return `<h1>${t('Review your round','Xem lại lượt luyện')}</h1>
 <p>${t(`${size-misses.length}/10 matched. This is supported practice.`,`Đúng ${size-misses.length}/10 câu. Đây là bài luyện có hỗ trợ.`)}</p>
 ${misses.length?`<p>${t('Try these words in your own sentences. Open each item below to compare.','Thử đặt câu với những từ dưới đây. Sau đó mở từng câu mẫu để tự so sánh.')} <span lang="en">${misses.map(q=>esc(q.span)).join(' · ')}</span></p>`:''}
 <div class="path-actions">${next!==s.round.id?button('drill-open',next,t('Next round','Lượt tiếp theo'),'primary'):''}
 ${button('drill-again',s.round.id,t('Try again','Làm lại'))}
 ${button('unit',areas[track.area][2],t('Study the skill','Học kỹ năng'),'text-button')}</div>
 ${lines.join('')}`;
}
function respond(s,q,t){
 if(q.options)return `<div class="path-answers" ${q.mode==='sense'?'':'lang="en"'}>${q.options.map((v,i)=>button('drill-pick',i,q.label(v,t))).join('')}</div>`;
 const tiles=q.tiles?`<div class="drill-tiles" lang="en">${q.tiles.map((word,i)=>button('drill-word',i,word)).join('')}${button('drill-undo','',t('Undo','Xóa từ cuối'),'text-button')}</div>`:'';
 return `${tiles}<form class="field-answer" data-form="drill-answer"><input required pattern=".*\\S.*" name="answer" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="220" value="${esc(s.typed)}" aria-label="${t('Your answer','Câu trả lời của bạn')}"><button class="primary">${t('Check','Kiểm tra')}</button></form>`;
}
export function drillView(s,events,t){
 if(s.failure)return `<h1>${t('This round is unavailable','Chưa mở được lượt luyện')}</h1>
 <p>${t('Reconnect or download Focused practice in Offline learning. Your saved answers are safe.','Bạn cần kết nối mạng để mở bài. Muốn học khi không có mạng, vào “Học ngoại tuyến” và tải bộ “Luyện theo kỹ năng”. Bài đã lưu vẫn còn.')}</p>
 ${button(s.failure==='index'?'deepen':'drill-open',s.failure==='index'?s.origin:s.failure,t('Retry','Thử lại'),'primary')}`;
 const track=directory.lookup.get(s.trackKey);
 if(!track)return shelf(s,t,recorded(events,directory));
 if(!s.round)return choose(track,recorded(events,directory),t);
 const head=button('drill-track',track.key,'← '+label(areas,track.area,t),'back-link')+
  `<p class="path-cap">${track.level} · ${label(contexts,track.context,t)} · ${t('Round','Lượt')} ${s.round.number}</p>`;
 if(s.step>=size)return head+wrapUp(s,t,track,recorded(events,directory));
 const q=task(s.round.rows[s.step],directory.lex),answer=s.answers[s.step];
 const heard=!!(s.reveals&(1<<s.step)),listen=['listen','partners','words'].includes(track.area);
 const audio=button('drill-hear','',t('Play device voice','Nghe giọng máy'),q.mode==='hear'&&!answer?'primary':'text-button');
 return head+questionSteps(t,s.step,size)+`<div class="drill-prompt"><small>${t('Supported practice','Luyện có hỗ trợ')}</small>
 <h1>${esc(prompt(q,t))}</h1>
 <p class="path-prompt" lang="en">${esc(q.before)}<mark>${esc(q.marked?q.span:q.mask)}</mark>${esc(q.after)}</p></div>
 ${answer?explain(q,answer,t)+`<div class="path-actions">${button('drill-next','',s.step===size-1?t('Review round','Xem lại lượt luyện'):t('Continue','Tiếp tục'),'primary')}${audio}</div>`:
 (listen?`<div class="path-actions">${audio}${heard?'':button('drill-reveal','',t('Read the original','Xem bản gốc'),'text-button')}</div>`:'')+respond(s,q,t)+
 (!listen&&!q.marked&&!q.options&&!heard?button('drill-reveal','',t('Show source wording','Xem bản gốc'),'text-button'):'')+
 (heard?`<div class="path-example"><strong>${t('Original wording','Câu gốc')}</strong>${source(q)}</div>`:'')}
 <footer class="drill-credit">${credit(q)}</footer>`;
}
