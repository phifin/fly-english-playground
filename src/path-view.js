import {shelfPager,exampleText} from './lesson-shelf.js';
import {foldTerms,lessonMatcher} from './lesson-search.js';
import {questionSteps,answerComparison} from './practice-feedback.js';
import {methodFor,hintFor,readingExample,readingFormat,spokenModel} from './lesson-coaching.js';
import {anotherExample} from './path-support.js';
import {guideArt} from './guide-art.js';
import {translate,escapeText as esc} from './learning-doors.js';
import {paths,skills,route,units,sequence,track,stageLabel,projects,needsReview,whyNext,skillFor,learnerPlan} from './path-model.js';
import {currentTask,answerFor,explanationFor} from './path-revisions.js';
import {permute} from './practice-order.js';
import {fieldView} from './field-library.js';
import {bookRoom} from './book-room.js';
export {pathSuggestion,pathChoice} from './path-model.js';
export {loadFields,fieldAction} from './field-library.js';

const button=(name,value,label,cls='',extra='')=>`<button type="button" class="${cls}" data-action="${name}" data-value="${esc(value)}" ${extra}>${esc(label)}</button>`;
const line=(action,id,title,detail,number='→')=>`<button class="path-line" data-action="${action}" data-value="${esc(id)}"><span>${esc(number)}</span><span><strong>${esc(title)}</strong><small>${esc(detail)}</small></span><b aria-hidden="true">›</b></button>`;
const art=p=>track(p)?'exam':['zero','kids'].includes(p.id)?'play':['academic','advanced'].includes(p.id)?'reading':'everyday';
const category=p=>track(p)?'exam':['business','work','interviews','it','software'].includes(p.id)?'work':['advanced','academic'].includes(p.id)?'study':'life';
const choices=t=>({start:t('Teach me from the start','Học từ đầu'),focus:t('I know the basics','Đã nắm kiến thức cơ bản'),free:t('Practise on my own','Tự luyện')});
export const tabs=t=>({overview:t('Study paths','Lộ trình'),map:t('Skill map','Bản đồ kỹ năng'),books:t('Lesson finder','Tìm bài học'),fields:t('Practice library','Kho bài luyện'),projects:t('Projects','Dự án')});
export const titleFor=(u,t)=>u.id==='ielts-scope'?t(u.title[0],'Phân biệt thông tin sai và thông tin còn thiếu'):t(...u.title);
const help=(label,explanation)=>`<button type="button" class="context-help" aria-label="${esc(label)}" aria-expanded="false" data-explanation="${esc(explanation)}">?</button>`;
function menu(s,t){
 return `<nav class="path-tabs" aria-label="${t('Study tools','Công cụ học')}">${Object.entries(tabs(t)).map(([id,name])=>button('path-tab',id,name,'',(s.page===id||id==='overview'&&s.page==='program')?'aria-current="page"':'')).join('')}</nav>`;
}
const groups=t=>({life:t('First steps & daily life','Nhập môn và đời sống'),work:t('At work','Công việc'),study:t('Academic & advanced','Học thuật và nâng cao'),exam:t('Exam preparation','Luyện thi')});
const morePractice=(id,t)=>button('path-deepen',id,t('Focused practice','Luyện theo kỹ năng'),'text-button');
function catalog({p,choice},s,t){
 const area=s.area??category(p);
 return `<div class="path-overview"><div><p class="path-cap">${t('Choose a goal','Chọn mục tiêu')}</p><h1>${t('What would you like to do?','Bạn muốn học để làm gì?')}</h1>
 <div class="path-options">${Object.entries(groups(t)).map(([id,v])=>button('path-area',id,v,'',`aria-pressed="${area===id}"`)).join('')}</div>${morePractice('',t)}</div>
 <div class="path-list">${paths.filter(x=>category(x)===area).map(x=>line('path-open',x.id,t(...x.title),t(...x.goal),x.id===choice?.path?'✓':paths.filter(y=>category(y)===area).indexOf(x)+1)).join('')}</div></div>`;
}
const back=(label,page)=>button('path-tab',page,'← '+label,'back-link');
function unitLine(u,proof,t,n,mark=false){
 const r=proof.rows.get(u.id);
 const detail=r?stageLabel(r.state,t):t(...u.goal);
 return line('path-unit',u.id,titleFor(u,t),detail,r?.finished?'✓':mark?'→':n);
}
function exerciseLink(p,t){
 const type=track(p);
 if(type)return button('academic-track',type,t('Go straight to papers','Vào thẳng kho đề'),'path-link');
 if(p.id==='zero')return button('course-focus','expressions',t('Practise everyday words','Luyện từ hằng ngày'),'path-link');
 if(p.id==='kids')return button('little-open','',t('Listen and play','Vừa nghe vừa chơi'),'path-link');
 return button('path-related',p.id,t('Related practice','Bài luyện liên quan'),'path-link');
}
function nextAction(v,t){
 const {next,p}=v;
 if(next.reason==='alternative')return button('path-unit',next.unit.id,t('See another example','Xem ví dụ khác'),'primary','data-again="yes"');
 return next.unit?button('path-unit',next.unit.id,next.reason==='due'?t('Try a fresh check','Thử câu mới'):next.reason==='start'?t('Open first lesson','Mở bài đầu tiên'):t('Continue','Học tiếp'),'primary'):exerciseLink(p,t);
}
function routeWindow(items,s,t){
 const query=s.routeQuery??'',match=lessonMatcher(query),size=5;
 const rows=query?items.filter(u=>match(foldTerms([...u.title,...u.goal,titleFor(u,t),u.level].join(' ')))):items;
 const pages=Math.ceil(rows.length/size);
 const initial=Math.floor(Math.max(0,rows.findIndex(u=>u.id===s.expand))/size);
 const page=Math.max(0,Math.min(s.routePage??initial,pages-1)),start=page*size;
 const label=t('Search these lessons','Tìm trong các bài này');
 const tools=`<form class="route-search" data-form="route-search" role="search">
 <input type="search" name="q" value="${esc(query)}" maxlength="80" placeholder="${label}" aria-label="${label}">
 <button class="primary">${t('Search','Tìm')}</button>
 ${query?button('path-clear-search','',t('Clear','Xóa'),'text-button'):''}</form>
 <p role="status" tabindex="-1" class="route-range">${rows.length?t(`Lessons ${start+1}–${Math.min(start+size,rows.length)} of ${rows.length}`,`Bài ${start+1}–${Math.min(start+size,rows.length)} trong ${rows.length} bài`):
 query?t('No matches. Try a shorter phrase.','Chưa tìm thấy. Hãy thử cụm từ ngắn hơn.'):t('No unfinished lessons here.','Bạn đã hoàn thành các bài trong nhóm này.')}</p>`;
 return {rows:rows.slice(start,start+size),tools,pager:shelfPager('path-route-page',page,pages,t)};
}
function program(v,s,t){
 const {p,next,choice,proof,options,plan}=v,list=sequence(p);
 const active=choice?.path===p.id;
 const complete=list.filter(u=>proof.rows.get(u.id)?.finished).length;
 const related=units.get(skillFor(s.skill));
 const filters={
  all:[t('All','Tất cả'),()=>true],
  lessons:[track(p)?t('Exam lessons','Bài luyện thi'):t('Topic lessons','Theo chủ đề'),u=>!skills.includes(u)],
  skills:[t('Core skills','Kỹ năng nền'),u=>skills.includes(u)],
  unfinished:[t('Unfinished','Chưa xong'),u=>!proof.rows.get(u.id)?.finished]
 };
 const filter=Object.hasOwn(filters,s.filterBy)?s.filterBy:'all';
 const view=routeWindow(list.filter(filters[filter][1]),s,t);
 const labels=choices(t);
 const modes=`<div class="path-options">${Object.entries(labels).map(([id,label])=>button('path-plan',id,label,'',`aria-pressed="${active&&id===choice.mode}"`)).join('')}</div>`;
 const settings=`<div class="path-level"><span>${t('English level','Trình độ tiếng Anh')} · ${esc(options.level)}</span>${button('start-placement','',t('Change','Đổi'),'text-button')}${help(t('Starting point','Điểm bắt đầu'),t('Your level and your experience with this goal are separate. Choosing an approach sets the daily suggestion without changing your level.','Trình độ tiếng Anh và kinh nghiệm với mục tiêu này là hai điều riêng biệt. Cách học bạn chọn sẽ thay đổi gợi ý hằng ngày và giữ nguyên trình độ.'))}</div>`;
 const choose=`<div class="path-choice"><strong>${t('How would you like to study?','Bạn muốn học theo cách nào?')}</strong>${modes}
 <small>${t('Your choice changes the suggestion on Home. All lessons stay open.','Cách học bạn chọn sẽ thay đổi gợi ý trên Trang chủ. Bạn vẫn mở được mọi bài.')}</small>${settings}</div>`;
 const intro=`<header class="path-hero"><div>${back(t('All paths','Mọi lộ trình'),'overview')}<h1>${esc(t(...p.title))}</h1><p>${esc(p.id==='ielts'?t('Learn the four sections and practise finding evidence in Academic Reading.','Tìm hiểu bốn phần thi và luyện cách tìm dẫn chứng trong bài Đọc.'):t(...p.goal))}</p>${!active||options.mode!=='free'?exerciseLink(p,t):''}</div>
 <img alt="" width="560" height="373" src="./assets/atlas-scenes/${art(p)}.webp"></header>`;
 const goal=active?`<details class="path-settings"><summary>${labels[options.mode]} · ${options.minutes} ${t('min','phút')} ${esc(plan?.examDate||'')} · ${t('Change','Đổi')}</summary>${choose}${button('goals','',t('My study plan','Mục tiêu học'),'text-button')}</details>`:choose;
 const info=p.sources?`<details class="path-source"><summary>${t('Exam specifications','Thông tin kỳ thi')} · 13/12/2026</summary><p>${t('These links describe the tests. Atlas wrote the lessons and practice questions.','Các liên kết dưới đây mô tả kỳ thi. Bài học và câu luyện tập do Atlas biên soạn.')}</p>${p.sources.map(([name,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`).join(' · ')}</details>`:'';
 const note=related?`<p>${t('A skill to explore after your correction','Kỹ năng gợi ý từ câu vừa chữa')}</p>${unitLine(related,proof,t,'→')}`:'';
 return intro+goal+note+`<div class="path-columns"><section class="path-next"><p class="path-cap">${t('Suggested next','Gợi ý tiếp theo')}</p>
 <h2>${esc(next.unit?titleFor(next.unit,t):t('Independent practice','Tự luyện'))}</h2><p>${whyNext(next.reason,t)}</p>${nextAction(v,t)}${morePractice(p.id,t)}
 <div class="path-actions">${button('path-books',p.id,t('More lessons for this goal','Thêm bài theo mục tiêu'),'path-link')}${button('path-books',p.id,t('Listening','Luyện nghe'),'text-button','data-kind="listening"')}</div>
 <p>${button('path-tab','map',t('Explore my skill map','Xem bản đồ kỹ năng'),'text-button')}</p>${info}</section>
 <section><div class="path-count"><h2>${t('Your route','Các chặng học')}</h2><span>${complete} / ${list.length}</span></div>
 <progress class="route-meter" aria-label="${t('Lessons completed','Số bài đã hoàn thành')}" value="${complete}" max="${list.length}"></progress>
 <div class="route-filter" role="group" aria-label="${t('Show lessons','Lọc bài học')}">${Object.entries(filters).map(([id,[label]])=>button('path-filter',id,label,'',`aria-pressed="${filter===id}"`)).join('')}</div>
 ${view.tools}
 <div class="path-list route-list">${view.rows.map(u=>unitLine(u,proof,t,list.indexOf(u)+1,next.unit===u)).join('')}</div>
 ${view.pager}
 </section></div>`;
}
function skillMap(v,s,t){
 const {p,proof}=v;
 const selected=s.allSkills?skills:sequence(p);
 const relevant=skills.filter(u=>!selected.includes(u)&&proof.patterns.get(u.id)?.length);
 const list=[...selected,...relevant],view=routeWindow(list,s,t);
 return `<header><p class="path-cap">${esc(t(...p.title))}</p><h1>${t('Your skill map','Bản đồ kỹ năng')}</h1>
 <p>${t('A tick means participation. Independent answers count once per new example. Try the last check after three days to see what you remember.','Dấu ✓ ghi nhận bạn đã làm bài. Mỗi ví dụ mới chỉ ghi nhận một lần tự trả lời. Hãy thử câu cuối sau ba ngày để xem bạn còn nhớ gì.')}</p></header>
 <div class="path-options path-map-actions">${button('path-books','',t('New foundations','Nền tảng mới'),'','data-kind="foundation"')}${button('path-lab','plan',t('On this path','Theo lộ trình'),'',`aria-pressed="${!s.allSkills}"`)}${button('path-lab','all',t('Skill lab','Phòng luyện kỹ năng'),'',`aria-pressed="${!!s.allSkills}"`)}${button('path-open',p.id,t('My route','Lộ trình của tôi'),'text-button')}</div>
 ${view.tools}<div class="path-map">${view.rows.map(u=>{
  const i=list.indexOf(u);
  const r=proof.rows.get(u.id),papers=proof.patterns.get(u.id)??[],miss=needsReview(proof,u.id);
  const deps=(u.requires??[]).map(id=>units.get(id)).filter(Boolean);
  const links=skills.includes(u)?paths.filter(other=>other!==p&&sequence(other).includes(u)).map(x=>t(...x.title)):[];
  return `<details name="skill" class="path-node" ${u.id===s.expand?'open':''}><summary><span>${r?.finished?'✓':i+1}</span><strong>${esc(titleFor(u,t))}</strong><small>${miss?t('Possible practice need','Nên thử luyện thêm'):stageLabel(r?.state??'unseen',t)}</small></summary>
  <div><p>${esc(t(...u.goal))}</p>
  ${r?`<p>${t('Guided attempts','Lượt có hướng dẫn')} · ${r.all.filter(x=>x.guided).length} · ${t('New answers on your own','Câu mới tự làm')} · ${r.first.length} · ${t('Correct','Đúng')} · ${r.count}</p>`:''}
  ${papers.length?`<p>${t('Recent new papers with a missed item','Đề mới gần đây có câu sai')} · ${papers.filter(x=>x.miss).length} / ${papers.length}. ${t('A question can involve several skills.','Một câu hỏi có thể cần nhiều kỹ năng.')}</p>`:''}
  ${deps.length?`<p>${t('Useful first','Nền tảng gợi ý')} · ${deps.map(d=>button('path-unit',d.id,titleFor(d,t),'text-button')).join(' ')}</p>`:''}
  ${links.length?`<p>${t('Also useful for','Có thể áp dụng trong')} · ${esc(links.join(', '))}</p>`:''}
  ${button('path-unit',u.id,r?.due?t('Check recall','Ôn lại sau'):t('Study this skill','Luyện kỹ năng này'),'primary')}
  ${skills.includes(u)?morePractice(u.id,t):''}
  ${anotherExample[u.id]?button('path-related',u.id,t('Try another context','Đổi ngữ cảnh luyện tập'),'text-button'):''}</div></details>`;
 }).join('')}</div>${view.pager}`;
}
function missions(v,s,t){
 const list=projects.filter(u=>category(route(u.path))===(s.group??(track(v.p)?'study':category(v.p))));
 return `<header><h1>${t('Learning projects','Dự án thực hành')}</h1><p>${t('Take a role, make decisions and compare your own response with a model.','Thử nhập vai, xử lý tình huống rồi so sánh câu trả lời của bạn với bài mẫu.')}</p></header>
 <div class="path-options">${Object.entries(groups(t)).slice(0,3).map(([id,label])=>button('path-group',id,label,'',`aria-pressed="${category(route(list[0]?.path??'zero'))===id}"`)).join('')}</div>
 <div class="path-list">${list.map((u,i)=>unitLine(u,v.proof,t,i+1)).join('')}</div>`;
}
function lesson(v,s,t){
 const {proof,p}=v,u=units.get(s.unit),r=proof.rows.get(u.id),task=currentTask(u,s.index);
 const answer=r?.all.find(a=>a.turn===s.turn);
 const supported=answer?.supported||r?.pending?.turn===s.turn&&r?.pending?.supported;
 const type=track(p);
 const paper=type&&u.id.startsWith(p.id+'-')&&u.paper?
  button('path-paper',u.paper,t('Practise this question type','Luyện dạng câu này'),'path-link'):'';
 const source=u.scenario?`<blockquote lang="en" class="path-scenario">${esc(u.scenario)}</blockquote>`:'';
 const extra=anotherExample[u.id],related=extra?button('path-related',u.id,t('Try another context','Luyện trong ngữ cảnh khác'),'path-link'):'';
 const alternate=extra?`<details ${s.alternative?'open':''}><summary>${t('Another way to see it','Thêm một cách giải thích')}</summary><strong lang="en">${esc(extra[0])}</strong><p>${esc(t(extra[1],extra[2]))}</p>${related}</details>`:'';
 const crumb=button('path-return','',t('← Back','← Quay lại'),'back-link');
 const intro=u.id==='ielts-intro';
 const heading=`<p class="path-cap">${esc(t(...p.title))} · ${esc(u.level)} · ${s.index==null?t('Lesson','Bài học'):supported?t('Supported practice','Luyện tập có hỗ trợ'):s.index===0?t('Guided practice','Có gợi ý'):r?.last.has(s.index)&&!answer?t('Revision','Ôn tập'):t('Independent practice','Tự luyện')}</p>
 <h1>${esc(titleFor(u,t))}</h1>`;
 const stage=i=>[t('With guidance','Có hướng dẫn'),t('On your own','Tự làm'),t('New example','Ví dụ mới')][i]??(u.scenario?t('Final decision','Quyết định cuối'):t('Recall check','Ôn lại sau'));
 if(!task){
  const next=r?.pending?.index??u.tasks.findIndex((q,i)=>!r?.last.has(i));
  const j=next<0?0:next;
  const visual=['kids','zero'].includes(p.id)?`<div class="path-guide-art" aria-hidden="true">${guideArt(p.id==='kids'?'pictures':'beginner',{compact:true})}</div>`:'';
  const model=intro?readingExample(t):`<p lang="en"><strong>${exampleText(spokenModel(u))}</strong></p>
  ${Array.isArray(u.example)&&t(...u.example)!==u.example[0]?`<p>${esc(t(...u.example))}</p>`:''}<p>${esc(t(...u.why))}</p>`;
  const begin=r?.pending?t('Resume question','Làm tiếp câu'):r?.finished&&j===0?t('Revisit question','Ôn lại câu'):t('Try question','Làm câu');
  return crumb+visual+heading+`<div class="path-lesson-body">
  <p class="lesson-goal">${esc(intro?t('Get to know the test and learn to check a claim against a passage.','Làm quen với cấu trúc bài thi và tập đối chiếu một nhận định với bài đọc.'):t(...u.goal))}</p>${source}
  <div class="lesson-spread"><section class="lesson-method">
  <h2>${t('How to do it','Cách làm')}</h2><p>${esc(methodFor(u,t))}</p>
  ${intro?readingFormat(t):alternate}</section>
  <section class="path-example"><h2>${t('Worked example','Ví dụ có lời giải')}</h2>${model}
  ${button('path-listen','model',t('Hear the example','Nghe ví dụ tiếng Anh'),'text-button')}</section></div>
  <div class="lesson-start"><div>${button('path-begin',j,`${begin} ${j+1} →`,'primary')}
  <small>${stage(j)} · ${j+1}/${u.tasks.length}</small></div>
  <details><summary>${t('Pick another step','Chọn câu khác')}</summary><div class="path-options">${u.tasks.map((q,i)=>button('path-begin',i,`${r?.last.has(i)?'✓ ':''}${i+1}. ${stage(i)}`)).join('')}</div></details></div>
  <div class="path-actions">${paper}${morePractice(extra?u.id:p.id,t)}</div>
  ${r?.all.length?historyView(u,r,t):''}${r?.last.has(u.tasks.length-1)&&u.apply?application(u,t):''}</div>`;
 }
 const [prompt,right,other,en,vi]=task;
 const order=permute(task[5]?[1,2,3]:[1,2],s.turn);
 const line=u.audio?.[s.index],revealed=answer||supported;
 const audio=line?`<div class="path-actions">${button('path-audio',s.index,t('Play device voice','Nghe giọng máy'),'primary')}
 ${revealed?'':button('path-transcript',s.index,t('Read transcript with support','Xem lời thoại có hỗ trợ'),'text-button')}</div>
 ${revealed?`<blockquote class="path-scenario" data-path-transcript lang="en">${esc(line)}</blockquote>`:''}`:'';
 const question=`<p class="path-prompt" lang="en">${esc(prompt)}</p>${audio}`;
 const trackSteps=questionSteps(t,s.index,u.tasks.length,i=>r?.last.has(i));
 const top=crumb+heading+trackSteps+source;
 if(!answer)return top+`<div class="path-task">${question}
 ${s.index===0?`<p class="path-clue"><strong>${t('Clue','Gợi ý')}</strong> ${esc(hintFor(u,t))}</p>`:''}
 <small>${t('Select an answer to see the explanation.','Chọn một đáp án để xem lời giải ngay.')}</small>
 <div class="path-answers" lang="en">${order.map((n,i)=>button('path-answer',n,answerFor(task,n),'',`data-letter="${String.fromCharCode(65+i)}"`)).join('')}</div></div>`;
 const last=s.index===u.tasks.length-1,delay=!u.scenario&&s.index===u.tasks.length-2;
 return top+`<div class="path-task">${question}<div class="path-example lesson-result ${answer.ok?'correct':'revise'}" role="status">
 <h2>${answer.ok?t('✓ Correct','✓ Chính xác'):t('Let’s compare','Cùng so sánh hai đáp án')}</h2>
 ${answerComparison(t,answerFor(task,answer.choice),right,answer.ok)}
 <p class="lesson-reason">${esc(t(...explanationFor(task,answer.choice)))}</p><small>${answer.supported?t('With transcript support','Có xem lời thoại'):answer.guided?t('With guidance','Có hướng dẫn'):!answer.fresh||answer.resumed?t('Revisited example','Ví dụ đã xem'):stageLabel(r.state,t)}</small></div>
 ${delay?`<p>${t('Save the final example for three days from now to check what you remember. You can also try it now.','Bạn có thể để dành câu cuối và thử nhớ lại sau ba ngày, hoặc làm ngay bây giờ.')}</p>`:''}
 ${last&&u.apply?application(u,t):''}
 <div class="path-actions">${last||delay?button('path-open',p.id,t('See my next step','Về lộ trình'),'primary'):''}
 ${!last?button('path-begin',s.index+1,t('Question ','Câu ')+(s.index+2)+' · '+stage(s.index+1)+' →',delay?'':'primary'):''}
 ${!answer.ok?button('path-begin',s.index,t('Try again','Làm lại câu này'),'text-button'):''}
 ${!answer.ok?button('path-unit',u.id,extra?t('Another example','Ví dụ khác'):t('Revisit the example','Xem lại ví dụ'),'text-button','data-again="yes"'):''}${paper}${last?related:''}
 ${button('path-evidence',u.id,t('See progress','Xem tiến bộ'),'text-button')}</div></div>`;
}
function historyView(u,r,t){
 return `<details><summary>${t('Review my answers','Xem lại câu đã làm')}</summary>${[...r.last].map(([i,a])=>{
 const q=a.previous?u.tasks[i]:currentTask(u,i);
 return `<article><strong lang="en">${esc(q[0])}</strong><p>${esc(answerFor(q,a.choice))} ${a.ok?'✓':'→ '+esc(q[1])}</p><p>${a.previous?t('Earlier wording. Review the revised example before using this result.','Đề cũ. Hãy xem lại ví dụ đã sửa trước khi dùng kết quả này.'):esc(t(...explanationFor(q,a.choice)))}</p></article>`;
 }).join('')}</details>`;
}
function application(u,t){
 return `<h2>${t('Your turn','Đến lượt bạn')}</h2><p>${esc(t(...u.apply))}</p><details><summary>${t('Compare with a model · self-review','So sánh với bài mẫu · tự đánh giá')}</summary><p lang="en">${esc(u.model)}</p></details>`;
}
export function pathView(s,events,level,history,language){
 if(s.page==='books'){
  const t=translate(language);
  return `<section class="path-room ${s.study?'path-reading':''}">${s.study?'':menu(s,t)}${bookRoom(s,events,t,level)}</section>`;
 }
 const t=translate(language),v=learnerPlan(events,level,history,s.path);
 const content=s.page==='fields'?fieldView(s,events,t):({overview:catalog,program,map:skillMap,projects:missions,lesson})[s.page](v,s,t);
 return `<section class="path-room ${s.page==='lesson'||s.field||s.round?'path-reading':''} ${s.page==='lesson'?(s.index==null?'lesson-intro':'lesson-practice'):''}">${s.page==='lesson'||s.field||s.round?'':menu(s,t)}${content}</section>`;
}
