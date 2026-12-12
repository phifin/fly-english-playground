import {foldTerms,lessonMatcher,collectionSearch} from './lesson-search.js';
import {grammarNotes} from './grammar-notes.js';

export const courseLevels = ['A1','A2','B1','B2','C1','C2'];
const levels = {
  A1:['First steps','Mới bắt đầu'], A2:['Everyday basics','Cơ bản'], B1:['Independent','Trung cấp'],
  B2:['Upper intermediate','Trên trung cấp'], C1:['Advanced','Nâng cao'], C2:['Proficient','Thành thạo'],
};
const skills = {
  all:['All skills','Mọi kỹ năng'], grammar:['Grammar','Ngữ pháp'], expressions:['Vocabulary','Từ vựng'],
  communication:['Conversation','Giao tiếp'], reading:['Reading','Đọc hiểu'],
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
  if(!state.browseAll&&!units.some(u=>u.level===state.level&&matchesSkill(u,value))){
    const index=courseLevels.indexOf(state.level);
    state.level=[...courseLevels].sort((a,b)=>Math.abs(courseLevels.indexOf(a)-index)-Math.abs(courseLevels.indexOf(b)-index)).find(level=>units.some(u=>u.level===level&&matchesSkill(u,value)))??state.level;
  }
}
// Stable editions share a lazily built index across visits. A blank search does
// not need to allocate it. Both interface languages are searchable at once.
const lessonIndex=new WeakMap();
const notes=new Map(grammarNotes.map(note=>[note.unit,note]));
function lessonText(unit){
  if(!lessonIndex.has(unit)){
    const note=notes.get(unit.id);
    const labels=[unit.level,...unit.title,...unit.objective,...(skills[unit.kind]??[]),...(note?.title??[]),note?.pattern];
    for(const entry of unit.lexicon)labels.push(entry.term,entry.vi);
    lessonIndex.set(unit,foldTerms(labels.join(' ')));
  }
  return lessonIndex.get(unit);
}
export function findLessons(units,state){
  const match=lessonMatcher(state.lessonQuery);
  return units.filter(unit=>(state.browseAll||unit.level===state.level)
    &&matchesSkill(unit,state.skill??'all')
    &&(!state.lessonQuery||match(lessonText(unit))));
}

const pageSize=5;
export function pageSlice(rows,requested,size=pageSize){
  const pages=Math.max(1,Math.ceil(rows.length/size)),page=Math.min(Math.max(0,Number(requested)||0),pages-1);
  return {items:rows.slice(page*size,(page+1)*size),page,pages};
}
export function pager(view,action,t){
  if(view.pages<2)return '';
  function direction(label,symbol,step){
    const target=view.page+step;
    return button(symbol,action,target,'',`aria-label="${label}" title="${label}" ${target<0||target>=view.pages?'disabled':''}`);
  }
  return `<nav class="course-pagination" aria-label="${t('Results pages','Các trang kết quả')}">${direction(t('Previous page','Trang trước'),'←',-1)}<span>${t('Page','Trang')} ${view.page+1} / ${view.pages}</span>${direction(t('Next page','Trang sau'),'→',1)}</nav>`;
}
function studyTool(action,title,description,strand){
  return `<button type="button" data-action="${action}"${strand?' data-strand="'+strand+'"':''} class="course-tool"><span><strong>${title}</strong><small>${description}</small></span><span aria-hidden="true">↗</span></button>`;
}
function filters(state,t){
  const skill=state.skill??'all',level=state.browseAll?'all':state.level;
  const selected=(k,v)=>`aria-pressed="${k===v}"`;
  const searchLabel=t('Search by topic, word or phrase','Tìm chủ đề, từ hoặc cụm từ');
  return `<form role="search" class="lesson-search" data-form="lesson-search">
    <input name="lessonQuery" type="search" value="${esc(state.lessonQuery)}" aria-label="${searchLabel}" placeholder="${t('Topic or word','Chủ đề hoặc từ')}" maxlength="80" autocomplete="off" enterkeyhint="search">
    <button type="submit" aria-label="${t('Search','Tìm')}"><span>${t('Search','Tìm')}</span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg></button>
  </form>
  <div class="course-filters" role="group" aria-label="${t('Skill','Kỹ năng')}">${Object.entries(skills).map(([key,labels])=>`<button type="button" data-action="course-focus" data-value="${key}" ${selected(skill,key)}>${icon(key)}${t(...labels)}</button>`).join('')}</div>
  <div class="course-levels" role="group" aria-label="${t('Level','Trình độ')}">
    ${button(t('All levels','Mọi trình độ'),'course-band','all','',selected(level,'all'))}
    ${courseLevels.map(l=>button(l,'course-band',l,'',selected(level,l)+' aria-label="'+l+' · '+t(...levels[l])+'"')).join('')}
  </div>`;
}
function lessonRow(unit,progress,t,loc){
  const done=progress.last.has(unit.id);
  const detail=[loc(unit.title),unit.items.length+' '+t('questions','câu')].join(' · ');
  return `<li><span class="course-audio-level">${unit.level}</span><div>
    ${button(courseObjective(unit,t),'course-unit',unit.id,'course-lesson-name')}
    <p>${esc(detail)}</p>
    ${done?button(t('See last answers','Xem bài làm gần nhất'),'course-last',unit.id,'course-last'):''}
  </div><span class="course-arrow" aria-hidden="true">→</span></li>`;
}
export function courseHome({state,units,allUnits,progress,draft,next,t,loc,back}){
  const level=state.level,skill=state.skill??'all',matches=findLessons(units,state),view=pageSlice(matches,state.lessonPage);
  const resume=draft&&allUnits.find(u=>u.id===draft.payload.unit);
  const due=[...progress.last.values()].filter(({unit})=>progress.due(unit).length);
  const review=due.find(({unit})=>unit.level===level&&matchesSkill(unit,skill)&&unit.kind!=='listening')?.unit;
  const suggestion=next&&matchesSkill(next,skill)?next:units.find(u=>u.level===level&&matchesSkill(u,skill)&&!progress.last.has(u.id));
  const recommendation=resume??review??suggestion;
  const levelName=state.browseAll?t('All levels','Mọi trình độ'):t(...levels[level]);
  const count=matches.length+' '+t(matches.length===1?'lesson':'lessons','bài');
  return `<section class="academic-room course-discovery">${back}
    <header class="course-mast academic-heading"><div><h1>${t('Everyday English','Tiếng Anh hằng ngày')}</h1>
      ${recommendation?`<div class="course-next"><small>${recommendation.level} · ${resume?t('Unfinished lesson','Bài đang học'):review?t('Time to review','Đến lúc ôn lại'):t('Up next','Bài tiếp theo')}</small>
      ${button((resume?t('Continue','Học tiếp'):review?t('Review','Ôn lại'):t('Start','Bắt đầu'))+' · '+loc(recommendation.title),resume?'course-resume':review?'course-retry':'course-unit',recommendation.id,'primary')}</div>`:''}
    </div><img class="course-scene" src="./assets/atlas-scenes/everyday.webp" width="560" height="373" alt="" decoding="async"></header>
    <div class="course-workspace"><section class="course-browser" aria-labelledby="course-lessons">
      <h2 id="course-lessons" tabindex="-1">${t('Find a lesson','Tìm bài học')}</h2>
      ${filters(state,t)}
      <div class="course-list-label" tabindex="-1"><h3>${state.lessonQuery?'“'+esc(state.lessonQuery)+'”':esc(levelName)} <small>· ${count}</small></h3>
        ${state.lessonQuery?button(t('Clear search','Xóa tìm kiếm'),'course-clear-search','','text-button'):''}</div>
      ${matches.length?`<ol class="course-catalog" start="${view.page*pageSize+1}">${view.items.map(u=>lessonRow(u,progress,t,loc)).join('')}</ol>
      ${pager(view,'course-page',t)}`:`<p>${t('No matches. Try another word, skill or level.','Không tìm thấy bài. Hãy thử từ khác hoặc đổi kỹ năng, trình độ.')}</p>${!state.browseAll||skill!=='all'?button(t('Show all skills and levels','Xem mọi kỹ năng và trình độ'),'course-all'):''}`}
    </section>
    <aside class="course-side"><h2>${t('Study tools','Công cụ học tập')}</h2>
      ${studyTool('course-grammar',t('Grammar handbook','Sổ tay ngữ pháp'),t('Rules with examples','Quy tắc và ví dụ'))}
      ${studyTool('course-words',t('Dictionary','Từ điển'),t('Look up a word or phrase','Tra nghĩa từ và cụm từ'))}
      ${studyTool('course-vocabulary',t('My vocabulary','Từ vựng của tôi'),t('Practise saved words','Ôn từ đã lưu'))}
      <h3>${t('English in context','Tiếng Anh theo chủ đề')}</h3>
      ${skill==='grammar'?studyTool('language-workshops',t('Grammar in context','Ngữ pháp trong câu'),t('Explore patterns in real examples','Xem mẫu câu qua ví dụ thực tế'),'grammar'):
        skill==='expressions'?studyTool('language-workshops',t('Stories behind phrases','Chuyện về thành ngữ'),t('Discover how expressions are used','Tìm hiểu cách dùng các cụm từ'),'phrases'):
        studyTool('language-workshops',t('Usage questions','Thắc mắc về cách dùng từ'),t('Compare words in real situations','So sánh từ qua tình huống thực tế'),'usage')}
      ${studyTool('course-readings',t('Reading library','Thư viện đọc'),t('Stories and articles','Truyện và bài đọc'))}
      ${studyTool('course-listening',t('Listening lessons','Bài luyện nghe'),t('Listen for details in messages','Nghe và tìm chi tiết trong lời nhắn'))}
      ${due.length?studyTool('review',t('Review mistakes','Ôn câu sai'),t('Try missed questions again','Làm lại câu đã sai')):''}
    </aside></div></section>`;
}
export function listeningHome({state,units,t,loc,back,progress,guide}){
  const mode=state.voiceMode??'recorded',match=lessonMatcher(state.listeningQuery);
  const matches=units.filter(u=>(mode==='recorded'?!u.script:!!u.script)&&(!state.listeningQuery||match(lessonText(u)))).sort((a,b)=>a.level.localeCompare(b.level)),view=pageSlice(matches,state.audioPage);
  return `<section class="academic-room course-discovery">${back}<header class="academic-heading">${guide}<div><h1>${t('Listening practice','Luyện nghe')}</h1><p>${t('Listen for a detail, a change of plan or a speaker’s intention.','Nghe để nắm chi tiết, sự thay đổi kế hoạch hoặc ý định của người nói.')}</p></div></header><div class="course-workspace"><section class="course-browser"><h2>${t('Choose your listening material','Chọn nội dung nghe')}</h2><div class="course-filters" role="group" aria-label="${t('Audio type','Loại âm thanh')}">${button(t('Recorded voices','Giọng thu âm'),'course-voice-mode','recorded','',`aria-pressed="${mode==='recorded'}"`)}${button(t('Device-read messages','Lời nhắn do thiết bị đọc'),'course-voice-mode','message','',`aria-pressed="${mode==='message'}"`)}</div>
  ${collectionSearch(state.listeningQuery,t('Level, topic or phrase','Trình độ, chủ đề hoặc cụm từ'),matches.length,t)}
  <ol class="course-catalog">${view.items.map(u=>`<li><div class="course-audio-level">${u.level}</div><div><button class="course-lesson-name" data-action="course-unit" data-value="${u.id}">${esc(loc(u.title))}</button><p>${esc(loc(u.objective))} · ${u.items.length} ${t('questions','câu hỏi')}</p>${progress.last.has(u.id)?button(t('See last answers','Xem bài làm gần nhất'),'course-last',u.id,'course-last'):''}</div><span class="course-arrow" aria-hidden="true">→</span></li>`).join('')}</ol>${pager(view,'course-audio-page',t)}</section><aside class="course-side"><h2>${t('Try listening another way','Luyện nghe theo cách khác')}</h2>${studyTool('language-workshops',t('Everyday dialogues','Hội thoại hằng ngày'),t('Follow an exchange in English','Theo dõi cuộc trò chuyện bằng tiếng Anh'),'dialogues')}${studyTool('studio-stories',t('Recorded stories','Truyện có giọng thu âm'),t('Listen to a whole fable or replay a passage','Nghe trọn truyện hoặc nghe lại một đoạn'))}${studyTool('studio-dictation',t('Dictation & shadowing','Nghe chép và nói theo'),t('Write what you hear, then repeat aloud','Viết lại câu nghe được rồi đọc theo'))}</aside></div></section>`;
}
