import {grammarNotes} from './grammar-notes.js';

export const courseLevels = ['A1','A2','B1','B2','C1','C2'];
const levels = {
  A1:['First steps','Mới bắt đầu'], A2:['Everyday basics','Giao tiếp cơ bản'], B1:['Independent','Tự sử dụng'],
  B2:['Confident','Sử dụng vững vàng'], C1:['Advanced','Nâng cao'], C2:['Nuanced English','Sử dụng tinh tế'],
};
const skills = {
  all:['All skills','Mọi kỹ năng'], grammar:['Grammar','Ngữ pháp'], expressions:['Words & expressions','Từ và cụm từ'],
  communication:['Practical communication','Giao tiếp thực tế'], reading:['Reading skills','Kỹ năng đọc'],
};
const handbook = new Set(grammarNotes.map(note=>note.unit));
const objectives = {
  introductions:['Use am, is and are','Dùng am, is và are'], family:['Show who something belongs to','Chỉ người sở hữu'], rooms:['Describe where things are','Miêu tả vị trí đồ vật'],
  breakfast:['Talk about food and amounts','Nói về đồ ăn và số lượng'], routine:['Describe a daily routine','Kể về lịch sinh hoạt'], time:['Give a day and time','Nói ngày và giờ'],
  directions:['Give street directions','Chỉ đường'], shopping:['Ask how much or how many','Hỏi số lượng'], 'last-weekend':['Tell a story in the past','Kể chuyện đã qua'],
  plans:['Make plans with going to','Nêu kế hoạch với going to'], invites:['Accept or decline an invitation','Nhận hoặc từ chối lời mời'], travel:['Compare two ways to travel','So sánh hai cách đi lại'],
  'lost-property':['Describe an interrupted action','Kể về hành động đang xảy ra thì bị gián đoạn'], 'staying-in-touch':['Use since and for','Dùng since và for'], repairs:['State a condition with if or unless','Nêu điều kiện với if hoặc unless'],
  enquiries:['Ask polite indirect questions','Đặt câu hỏi gián tiếp lịch sự'], recommendations:['Describe people and places using relative clauses','Dùng mệnh đề quan hệ để miêu tả'], messages:['Find what changed in a message','Nhận ra thay đổi trong lời nhắn'],
  refunds:['Distinguish a rule from an exception','Phân biệt quy định và ngoại lệ'], minutes:['Report a suggestion or commitment','Tường thuật đề xuất hoặc cam kết'], updates:['Report progress using the passive','Dùng câu bị động để báo cáo tiến độ'],
  'missed-connections':['Imagine a different past outcome','Diễn đạt kết quả giả định trong quá khứ'], 'comparing-options':['Compare proposals against the same need','So sánh đề xuất theo cùng một nhu cầu'], inferences:['Distinguish possibility from certainty','Phân biệt khả năng và sự chắc chắn'],
  consultation:['Separate proposals from public responses','Phân biệt đề xuất và ý kiến phản hồi'], research:['Interpret a qualified research claim','Hiểu một kết luận nghiên cứu có giới hạn'], diplomacy:['Disagree tactfully','Bày tỏ bất đồng khéo léo'],
  scope:['Identify who an exception covers','Xác định đối tượng hưởng ngoại lệ'], editing:['Clarify an ambiguous reference','Làm rõ từ quy chiếu mơ hồ'], critique:['Give specific, actionable criticism','Góp ý cụ thể để người nghe có thể sửa'],
  endorsement:['Find the limits of an endorsement','Xác định phạm vi của lời tán thành'], exceptions:['Untangle nested exceptions','Làm rõ các ngoại lệ lồng nhau'], voice:['Identify whose opinion is expressed','Nhận biết quan điểm của người nào'],
  definitions:['Track a change in meaning','Nhận ra sự thay đổi nghĩa'], understatement:['Interpret understated criticism','Hiểu lời phê bình nói giảm'], mediation:['Represent two perspectives accurately','Trình bày chính xác hai quan điểm'],
};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(label,action,value='',cls='',attrs='')=>`<button type="button" data-action="${action}" data-value="${esc(value)}" class="${cls}" ${attrs}>${esc(label)}</button>`;
const skillIcon = {
  all:'<rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><path d="M3 15h7m-7 4h7m4-4h7m-7 4h7"/>',
  grammar:'<path d="M3 6h14M3 12h8m-8 6h12m-1-7 3 3 5-6"/>',
  expressions:'<path d="M4 5h13a2 2 0 0 1 2 2v13H6a3 3 0 0 1-3-3V6zm1 10h14M7 8h7"/>',
  communication:'<path d="M3 5h13v9H9l-4 3v-3H3zm10 12h4l3 3v-3h2V9h-3"/>',
  reading:'<path d="M2 5q5-2 10 2 5-4 10-2v13q-5-2-10 1-5-3-10-1zM12 7v12"/>',
};
function icon(kind){return `<svg class="course-skill-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${skillIcon[kind]}</svg>`;}
export const skillName=(unit,t)=>t(...(skills[unit.kind]??skills.all));
export function courseObjective(unit,t){const key=unit.id.replace(/^course-[a-c][12]-/,'').replace(/-v1$/,'');return t(...(objectives[key]??unit.objective));}
export function matchesSkill(unit,skill){return skill==='all'||unit.kind===skill||(skill==='grammar'&&handbook.has(unit.id));}
export function selectCourseFocus(state,value,units){
  if(!Object.hasOwn(skills,value))return;
  state.page='home';state.skill=value;state.lessonPage=0;
  if(!units.some(u=>u.level===state.level&&matchesSkill(u,value))){
    const index=courseLevels.indexOf(state.level);
    state.level=[...courseLevels].sort((a,b)=>Math.abs(courseLevels.indexOf(a)-index)-Math.abs(courseLevels.indexOf(b)-index)).find(level=>units.some(u=>u.level===level&&matchesSkill(u,value)))??state.level;
  }
}
const pageSize=5;
export function pageSlice(rows,requested,size=pageSize){const pages=Math.max(1,Math.ceil(rows.length/size)),page=Math.min(Math.max(0,Number(requested)||0),pages-1);return {items:rows.slice(page*size,(page+1)*size),page,pages};}
export function pager(view,action,t){if(view.pages<2)return '';return `<nav class="course-pagination" aria-label="${t('Results pages','Các trang kết quả')}">${button('← '+t('Previous','Trang trước'),action,view.page-1,'',view.page===0?'disabled':'')}<span>${t('Page','Trang')} ${view.page+1} / ${view.pages}</span>${button(t('Next','Trang tiếp')+' →',action,view.page+1,'',view.page===view.pages-1?'disabled':'')}</nav>`;}
function studyTool(action,title,description){return `<button type="button" data-action="${action}" class="course-tool"><span><strong>${title}</strong><small>${description}</small></span><span aria-hidden="true">↗</span></button>`;}
export function courseHome({state,units,allUnits,progress,draft,next,t,loc,back}){
  const level=state.level,skill=state.skill??'all',matches=units.filter(u=>u.level===level&&matchesSkill(u,skill)),view=pageSlice(matches,state.lessonPage);
  const due=allUnits.filter(unit=>progress.due(unit).length),suggested=next&&matchesSkill(next,skill)?next:matches.find(u=>!progress.last.has(u.id));
  const dueHere=due.find(u=>u.level===level&&matchesSkill(u,skill)),resume=draft&&allUnits.find(u=>u.id===draft.payload.unit);
  const recommendation=resume??dueHere??suggested;
  const selected=(k,v)=>`aria-pressed="${k===v}"`;
  return `<section class="academic-room course-discovery">${back}<header class="course-mast academic-heading"><div><h1>${t('Everyday English','Tiếng Anh hằng ngày')}</h1><p>${t('Choose a skill for your next lesson.','Chọn kỹ năng cho bài học tiếp theo.')}</p>${recommendation?`<div class="course-next"><small>${resume?t('Your unfinished lesson','Bài đang học'):dueHere?t('Ready for another try','Đến lúc ôn lại'):t('Next at your level','Bài tiếp theo ở trình độ này')}</small>${button((resume?t('Continue','Học tiếp'):dueHere?t('Review','Ôn lại'):t('Start','Bắt đầu'))+' · '+loc(recommendation.title),resume?'course-resume':dueHere?'course-retry':'course-unit',recommendation.id,'primary')}</div>`:''}</div><img class="course-scene" src="./assets/atlas-scenes/everyday.webp" width="560" height="373" alt="" decoding="async"></header>
    <div class="course-workspace"><section class="course-browser" aria-labelledby="course-lessons"><h2 id="course-lessons" tabindex="-1">${t('Find a lesson','Tìm bài học')}</h2>
    <div class="course-filters" role="group" aria-label="${t('Lesson skill','Kỹ năng của bài')}">${Object.entries(skills).map(([key,labels])=>`<button type="button" data-action="course-focus" data-value="${key}" ${selected(skill,key)}>${icon(key)}${t(...labels)}</button>`).join('')}</div>
    <nav class="course-levels" aria-label="${t('Lesson level','Trình độ bài học')}">${courseLevels.map(l=>button(l,'course-band',l,'',selected(level,l)+' aria-label="'+l+' · '+t(...levels[l])+'"')).join('')}</nav>
    <div class="course-list-label"><h3>${esc(t(...levels[level]))} <small>· ${level}</small></h3><span>${matches.length} ${t(matches.length===1?'lesson':'lessons','bài học')}</span></div>
    ${matches.length?`<ol class="course-catalog" start="${view.page*pageSize+1}">${view.items.map(u=>`<li><div class="course-mark course-mark--${u.kind}">${icon(u.kind)}</div><div><button type="button" class="course-lesson-name" data-action="course-unit" data-value="${u.id}">${esc(courseObjective(u,t))}</button><p>${esc(loc(u.title))} · ${u.items.length} ${t('questions','câu hỏi')}</p>${progress.last.has(u.id)?button(t('See last answers','Xem bài làm gần nhất'),'course-last',u.id,'course-last'):''}</div><span class="course-arrow" aria-hidden="true">→</span></li>`).join('')}</ol>${pager(view,'course-page',t)}`:`<p>${t('No lessons for this skill at this level yet. Choose another level or a different skill.','Chưa có bài kỹ năng này ở trình độ đã chọn. Hãy chọn trình độ hoặc kỹ năng khác.')}</p>`}</section>
    <aside class="course-side"><h2>${t('Use a learning tool','Công cụ học tập')}</h2>${studyTool('course-grammar',t('Grammar handbook','Sổ tay ngữ pháp'),t('Read a rule and see it in a sentence','Đọc quy tắc và câu ví dụ'))}${studyTool('course-words',t('Word finder','Tra từ'),t('Look up a word or expression','Tra nghĩa một từ hoặc cụm từ'))}${studyTool('course-vocabulary',t('My vocabulary','Từ vựng của tôi'),t('Recall the words you have saved','Ôn những từ đã lưu'))}<h3>${t('Read or listen','Đọc hoặc nghe')}</h3>${studyTool('course-readings',t('Reading library','Thư viện đọc'),t('Stories and essays to read at your pace','Đọc truyện và bài luận theo nhịp riêng'))}${studyTool('course-listening',t('Listening lessons','Bài luyện nghe'),t('Follow a recorded sentence or message','Nghe hiểu câu nói hoặc lời nhắn'))}${due.length?studyTool('review',t('Review my practice','Ôn bài đã học'),t('Return to earlier mistakes','Ôn lại các lỗi trước đây')):''}</aside></div></section>`;
}
export function listeningHome({state,units,t,loc,back,progress,guide}){
  const mode=state.voiceMode??'recorded',matches=units.filter(u=>mode==='recorded'?!u.script:!!u.script).sort((a,b)=>a.level.localeCompare(b.level)),view=pageSlice(matches,state.audioPage);
  return `<section class="academic-room course-discovery">${back}<header class="academic-heading">${guide}<div><h1>${t('Listening practice','Luyện nghe')}</h1><p>${t('Listen for a detail, a change of plan or a speaker’s intention.','Nghe để nắm chi tiết, sự thay đổi kế hoạch hoặc ý định của người nói.')}</p></div></header><div class="course-workspace"><section class="course-browser"><h2>${t('Choose your listening material','Chọn nội dung nghe')}</h2><div class="course-filters" role="group" aria-label="${t('Audio type','Loại âm thanh')}">${button(t('Recorded voices','Giọng thu âm'),'course-voice-mode','recorded','',`aria-pressed="${mode==='recorded'}"`)}${button(t('Device-read messages','Lời nhắn do thiết bị đọc'),'course-voice-mode','message','',`aria-pressed="${mode==='message'}"`)}</div><ol class="course-catalog">${view.items.map(u=>`<li><div class="course-audio-level">${u.level}</div><div><button class="course-lesson-name" data-action="course-unit" data-value="${u.id}">${esc(loc(u.title))}</button><p>${esc(loc(u.objective))} · ${u.items.length} ${t('questions','câu hỏi')}</p>${progress.last.has(u.id)?button(t('See last answers','Xem bài làm gần nhất'),'course-last',u.id,'course-last'):''}</div><span class="course-arrow" aria-hidden="true">→</span></li>`).join('')}</ol>${pager(view,'course-audio-page',t)}</section><aside class="course-side"><h2>${t('Try listening another way','Luyện nghe theo cách khác')}</h2>${studyTool('studio-stories',t('Recorded stories','Truyện có giọng thu âm'),t('Listen to a whole fable or replay a passage','Nghe trọn truyện hoặc nghe lại một đoạn'))}${studyTool('studio-dictation',t('Dictation & shadowing','Chính tả và luyện nhại'),t('Write what you hear, then repeat aloud','Viết lại câu nghe được rồi đọc theo'))}</aside></div></section>`;
}
