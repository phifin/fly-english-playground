import {sectionTabs} from './section-tabs.js';
import {escapeText as esc,translate} from './learning-doors.js';
import {LEVELS,REGIONS} from './learning.js';
import {evidenceView,notebookView,fieldNotes} from './learning-notebook.js';
import {emblem} from './world.js';
import {guideArt} from './guide-art.js';

function link(action,label,style='',attrs=''){
 return `<button type="button" class="${style}" data-action="${action}" ${attrs}>${esc(label)}</button>`;
}
function guidedMetrics(progress,t){
 const metrics=[
  [progress.attempts,t('Answers','Câu đã làm')],
  [progress.independent,t('Correct unaided','Tự làm đúng')],
  [progress.retained,t('Recalled on 3+ days','Nhớ qua 3 ngày trở lên')],
  [progress.due.length,t('Due for review','Đến hạn ôn')]
 ];
 return `<h2 class="metric-heading">${t('Guided lessons','Bài theo lộ trình')}</h2>
 <div class="stats-grid">${metrics.map(([v,l])=>`<div class="stat"><strong>${v}</strong><span>${l}</span></div>`).join('')}</div>`;
}

function skillLevels({progress,missions,level},t){
 const bars=LEVELS.map(band=>{
  const items=missions.filter(m=>m.level===band).flatMap(m=>m.activities).filter(a=>a.type!=='writing');
  const correct=items.filter(a=>progress.records[a.id]?.independent>0).length;
  return `<div class="level-evidence"><strong>${band}</strong>
   <progress max="${items.length||1}" value="${correct}" aria-label="${band} ${t('correct without hints','tự làm đúng')}"></progress>
   <span>${correct}/${items.length}</span></div>`;
 });
 return `<section class="panel"><h2>${t('Correct without hints','Số câu tự làm đúng')}</h2>
  ${bars.join('')}
  <p>${t('Suggested level','Mức gợi ý')} · <strong>${esc(progress.recommendation?.level??level)}</strong></p>
  ${link('start-placement',t('Check my starting level again','Thử lại bài chọn mức học'),'text-button')}
 </section>`;
}
function writing({progress,content,language},t){
 const recent=Object.values(progress.records).filter(r=>r.last.result.correct===null)
  .sort((a,b)=>b.last.at.localeCompare(a.last.at)).slice(0,8);
 return `<section class="panel"><h2>${t('Writing journal','Sổ luyện viết')}</h2>
  <p>${recent.length?t('Read your entries and check your own work.','Đọc lại và tự sửa bài viết của bạn.'):t('Your writing from guided lessons will appear here.','Bài viết trong các chặng học sẽ được lưu ở đây.')}</p>
  ${recent.map(r=>`<details data-disclosure="writing-${esc(r.id)}">
    <summary>${esc(content.missions.get(r.missionId)?.title?.[language]||r.level)} · ${new Date(r.last.at).toLocaleDateString(language)}</summary>
    <p class="writing-entry" lang="en">${esc(r.last.answer.text)}</p></details>`).join('')}
 </section>`;
}
function discoveries({progress,missions,language,evidence,creations},t){
 const collection=missions.filter(m=>progress.rewards.has(m.id)).map(m=>`<li>
  ${emblem(REGIONS.find(r=>r.level===m.level).icon)}
  <div><strong>${esc(m.reward[language])}</strong><small>${m.level} · ${esc(m.title[language])}</small></div>
  ${link('begin','↗','',`data-id="${m.id}" aria-label="${t('Open lesson','Mở bài')} · ${esc(m.title[language])}"`)}</li>`);
 return `<section class="creative-history"><h2>${t('Games & creations','Trò chơi và tác phẩm')}</h2>
  ${fieldNotes(evidence,language)}
  <section class="panel"><h2>${t('Your discoveries','Khám phá của bạn')}</h2>
   ${progress.pictureFinds.size?`<p>${t('Pictures found','Tranh đã tìm được')} · ${progress.pictureFinds.size}/6</p>`:''}
   ${collection.length?`<ul class="collection">${collection.join('')}</ul>`:`<div class="empty-state">${emblem('feather')}
    <p>${t('Finish a story to collect a discovery.','Hoàn thành câu chuyện để nhận phần thưởng.')}</p>
    ${link('adventures',t('Choose a story','Chọn câu chuyện'),'primary')}</div>`}
  </section>${creations}</section>`;
}
export function journalView(state){
 const {language,progress,evidence,note}=state,t=translate(language);
 return `<section class="page-heading"><h1>${t('My progress','Tiến bộ của tôi')}</h1></section>${note}
  ${sectionTabs('progress',t('My progress','Tiến bộ của tôi'),[
   ['overview',t('Overview','Tổng quan'),'chart',`<div data-day-journal>${state.dayHtml??''}</div><div class="progress-next">
   ${link('review',t('Review my work','Ôn lại bài đã học'),'primary','data-progress-review')}
   ${link('library',t('Continue learning','Học tiếp'))}
  </div>
  ${guidedMetrics(progress,t)}
  ${evidenceView(evidence,state)}`],
   ['skills',t('Skills','Kỹ năng'),'book',`<div class="journal-grid">${skillLevels(state,t)}${writing(state,t)}</div>`],
   ['games',t('Creations','Bộ sưu tập'),'star',discoveries(state,t)]
  ])}`;
}

export function reviewView({progress,content,events,language,evidence,note,notebook}){
 const t=translate(language),due=progress.due,ids=new Set(due.map(d=>d.id));
 const weak=Object.values(progress.records).filter(r=>!r.retired&&r.last.result.correct===false&&!ids.has(r.id));
 const recommended=[...due,...weak],words=evidence.words.due;
 const empty=!recommended.length&&!evidence.mistakes.some(m=>!m.resolved)&&!words.length;
 const items=recommended.slice(0,12).map(r=>{
  const a=content.activities.get(r.id);
  return `<article><span class="chip">${r.level}</span><div>
   <h3>${esc(content.missions.get(r.missionId).title[language])}</h3>
   <p lang="en">${esc(a.focus.replace(/^[a-z]\d-/,'').replaceAll('-',' '))}</p>
   <small>${r.last.result.correct===false?t('Try again before checking the answer.','Thử làm lại trước khi xem đáp án.'):t('Due for review','Đến lúc ôn')}</small>
   </div>${link('review-item',t('Practise →','Ôn tập →'),'primary',`data-id="${a.id}"`)}</article>`;
 });
 return `<section class="page-heading"><h1>${t('Review','Ôn tập')}</h1></section>${note}
 <section class="panel review-sheet">
  ${sectionTabs('review',t('Review','Ôn tập'),[
   ['due',t('Due for review','Đến lúc ôn'),'time',`
  ${items.length?`<div class="section-heading"><h2>${t('Ready to practise','Nội dung cần ôn')}</h2>
   <span>${items.length} / ${recommended.length}</span></div><div class="review-list">${items.join('')}</div>`:''}
  ${!items.length&&!words.length?`<div class="empty-state review-empty">${guideArt('beginner')}
    <p>${t('Nothing due today. Try a short practice session.','Chưa có bài cần ôn. Bạn có thể luyện nhanh vài câu.')}</p>
    ${link('quick-start',t('Start practice','Luyện nhanh'),'primary')}</div>`:''}
  ${words.length?`<div class="review-word-row"><strong>${t('Saved words due','Từ đã lưu cần ôn')} · ${words.length}</strong>
   ${link('course-vocabulary',t('Open my words','Mở từ đã lưu'),'text-button')}</div>`:''}
  ${events.some(e=>e.payload?.experience==='course-session-v1')?link('course',t('Review Everyday English','Ôn tiếng Anh hằng ngày')):''}
   `],
   ['mistakes',t('Mistakes','Sổ câu sai'),'book',notebookView(evidence,{language,...notebook})]
  ],!items.length&&!words.length&&!empty?'mistakes':'due')}
  <template data-context-help="${t('About review','Cách ôn bài')}">${t('Recall an answer on another day and you’ll see it less often.','Câu bạn tự làm đúng qua nhiều ngày sẽ ít xuất hiện hơn.')}</template>
 </section>`;
}
