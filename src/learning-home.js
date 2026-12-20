import {sectionTabs} from './section-tabs.js';
import {escapeText as esc, skillLinks, translate} from './learning-doors.js';

const pathPageSize=3;
// The path is scanned before a learner sees the longer mission introduction.
const skillLabels={
  'a1-lantern-harbor':['Give directions with there is and there are','Chỉ đường với there is và there are'],
  'a1-lantern-harbor-shell-bell':['Find places from short clues','Tìm địa điểm qua gợi ý ngắn'],
  'a1-lantern-harbor-color-teller':['Describe choices using pronouns','Dùng đại từ để nói về lựa chọn'],
  'a1-lantern-harbor-rooftop-kites':['Match verbs to who does what','Chọn dạng động từ theo chủ ngữ'],
  'a2-wildseed-gardens-seed-tin':['Retell events in order','Kể lại sự việc theo trình tự'],
  'a2-wildseed-gardens-rain-plan':['Follow a schedule and discuss plans','Đọc lịch và nói về dự định'],
  'a2-wildseed-gardens-seed-sculpture':['Compare objects and quantities','So sánh đồ vật và số lượng'],
  'a2-wildseed-gardens-garden-invitation':['Make a polite request or suggestion','Nhờ giúp đỡ và đề nghị lịch sự'],
  'b1-tideglass-isles-chart-letter':['Describe an interrupted action','Kể việc đang làm thì có việc khác xen vào'],
  'b1-tideglass-isles-two-paths':['Compare two views and justify a choice','So sánh hai ý kiến và giải thích lựa chọn'],
  'b1-tideglass-isles-moon-moth-model':['Explain why a character acted','Giải thích động cơ của nhân vật'],
  'b1-tideglass-isles-borrowed-tide-song':['Show purpose with to + verb','Nêu mục đích với to và động từ'],
  'b2-clockwork-canopy':['Check which conditions are met','Xác định điều kiện đã đáp ứng'],
  'b2-clockwork-canopy-echoing-gears':['Separate reports from observations','Phân biệt lời kể và điều tận mắt thấy'],
  'b2-clockwork-canopy-three-voices':['Shift tense in reported speech','Lùi thì trong câu gián tiếp'],
  'b2-clockwork-canopy-review-or-manual':['Organise a short review','Sắp xếp ý cho bài nhận xét ngắn'],
  'c1-prism-observatory-amber-line':['Distinguish evidence from attribution','Phân biệt bằng chứng và ý kiến trích dẫn'],
  'c1-prism-observatory-mirror-report':['Report earlier events with to have + participle','Kể việc đã xảy ra với to have và quá khứ phân từ'],
  'c1-prism-observatory-glass-choir':['Recognise concession and inversion','Nhận biết cấu trúc nhượng bộ và đảo ngữ'],
  'c1-prism-observatory-program-edit':['Emphasise an evaluation with inversion','Dùng đảo ngữ để nhấn mạnh nhận xét'],
  'c2-unwritten-sky-margin-marks':['Interpret understatement and idioms','Hiểu cách nói giảm và thành ngữ'],
  'c2-unwritten-sky-quiet-caption':['Preserve nuance when editing','Giữ sắc thái khi sửa lời chú thích'],
  'c2-unwritten-sky-museum-of-almosts':['Identify a narrator’s implied judgement','Nhận ra lời đánh giá ngầm của người kể'],
  'c2-unwritten-sky-editors-pencil':['Trace a shift in figurative meaning','Nhận ra sự thay đổi nghĩa bóng'],
};


export function studyPath(pack,level,progress){
  return pack.missions.filter(mission=>mission.level===level).map(mission=>({
    mission,
    complete:progress.completedMissions.has(mission.id),
    finished:mission.activities.filter(activity=>progress.records[activity.id]?.completed).length,
    drafted:mission.activities.some(activity=>progress.drafts?.[activity.id]&&!progress.records[activity.id]?.completed)
  }));
}

export function learningHome({language='en',level='A1',missions=[],due=0,pathPage,suggestion}){
  const t=translate(language),loc=value=>value?.[language]??value?.en??'';
  const draft=missions.findIndex(item=>item.drafted&&!item.complete);
  const next=draft<0?missions.findIndex(item=>!item.complete):draft;
  const pages=Math.max(1,Math.ceil(missions.length/pathPageSize));
  const page=Math.max(0,Math.min(pages-1,Number.isInteger(pathPage)?pathPage:Math.floor(Math.max(0,next)/pathPageSize)));
  const first=page*pathPageSize;
  const paging=pages>1?`<nav class="path-pages" aria-label="${t('Guided lessons','Bài học theo lộ trình')}"><button data-action="study-page" data-value="${page-1}" ${page===0?'disabled':''}>← ${t('Previous','Trang trước')}</button><span>${page+1} / ${pages}</span><button data-action="study-page" data-value="${page+1}" ${page===pages-1?'disabled':''}>${t('Next','Trang sau')} →</button></nav>`:'';
  function lesson({mission,complete,finished=0,drafted=false},index){
    const count=mission.activities?.length??5;
    const status=complete?t('Completed','Đã học'):finished?t(`${finished} of ${count} activities`,`${finished}/${count} hoạt động`):drafted?t('In progress','Đang học'):'';
    return `<li><button class="path-lesson" data-action="study-begin" data-id="${esc(mission.id)}"><span class="path-number" aria-hidden="true">${complete?'✓':first+index+1}</span><span class="path-description"><strong>${esc(loc(mission.title))}</strong><span>${esc(skillLabels[mission.id]?t(...skillLabels[mission.id]):loc(mission.objective))}</span>${status?`<small>${status}</small>`:''}</span><span aria-hidden="true">→</span></button></li>`;
  }
  return `<section class="learning-home" data-learning-home><header class="task-heading"><h1>${t('Study English','Học tiếng Anh')}</h1><button class="text-button" data-action="start-placement">${esc(level)} · ${t('Change level','Đổi trình độ')}</button></header>
    <div class="learning-actions study-start">${suggestion&&suggestion.action!=='quick-start'?`<button class="primary" data-action="${esc(suggestion.action)}" data-value="${esc(suggestion.value)}"><strong>${esc(suggestion.label)}</strong><span aria-hidden="true">→</span></button>`:''}<button class="${suggestion&&suggestion.action!=='quick-start'?'':'primary'}" data-action="quick-start"><strong>${t('Five quick questions','Luyện nhanh 5 câu')}</strong><span aria-hidden="true">→</span></button><button data-action="review">${due?t(`Review ${due} due`,`Ôn ${due} câu đến hạn`):t('Review mistakes','Ôn câu sai')}</button></div>
    ${sectionTabs('study',t('Study English','Học tiếng Anh'),[
     ['subjects',t('By subject','Theo chủ đề'),'list',`<div class="study-directory"><section class="study-categories"><h2>${t('What would you like to practise?','Bạn muốn luyện gì?')}</h2>${skillLinks(t)}</section>
    <div class="path-entry"><button data-action="path-open"><strong>${t('Study paths','Lộ trình học')}</strong><span>${t('Choose a goal and start with a worked example','Chọn mục tiêu và học qua ví dụ có lời giải')}</span><b aria-hidden="true">→</b></button><button data-action="path-tab" data-value="books">${t('Lesson finder','Tìm bài học')}</button><button data-action="path-tab" data-value="map" data-all="yes">${t('Skill lab','Luyện kỹ năng')}</button><button data-action="path-tab" data-value="fields">${t('Practice library','Kho bài luyện')}</button></div></div>`],
     ['level',t('By level','Theo trình độ'),'book',`<section class="study-path"  aria-labelledby="study-path-heading"><header><h2 id="study-path-heading" tabindex="-1">${t('Short lessons at your level','Bài ngắn theo trình độ')}</h2><span>${esc(level)}</span></header><ol class="guided-lessons" start="${first+1}">${missions.slice(first,first+pathPageSize).map(lesson).join('')}</ol>${paging}</section>`]
    ])}</section>`;
}
