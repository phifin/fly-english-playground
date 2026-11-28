import {guideArt} from './guide-art.js';
import {escapeText as esc, studyDoors, skillLinks, translate} from './learning-doors.js';

export function learningHome({language='en',level='A1',missions=[],due=0}){
 const t=translate(language),loc=v=>v?.[language]??v?.en??'';
 const action=(route,art,label,copy,primary=false)=>`<button class="${primary?'primary':''}" data-action="${route}">${guideArt(art,{compact:true})}<span><strong>${label}</strong><small>${copy}</small></span></button>`;
 return `<section class="learning-home" data-learning-home><header class="task-heading"><h1>${t('Study English','Học tiếng Anh')}</h1><button class="text-button" data-action="start-placement">${esc(level)} · ${t('Change level','Đổi mức học')}</button></header>
 <div class="learning-actions">${action('quick-start','practice',t('Five quick questions','Luyện nhanh 5 câu'),t('Reading and language use','Đọc và sử dụng ngôn ngữ'),true)}${action('review','beginner',due?t(`${due} ready to review`,`${due} câu cần ôn`):t('Review my practice','Ôn lại bài đã học'),t('Recall and past mistakes','Ôn lại kiến thức và câu từng sai'))}${action('studio','listening',t('Listening studio','Phòng luyện nghe'),t('Listen, repeat and retell','Nghe, nhắc lại và kể chuyện'))}</div>
 ${studyDoors(t)}<h2>${t('Practise a skill','Luyện theo kỹ năng')}</h2>${skillLinks(t)}
 <div class="section-heading"><h2>${t('Guided lessons','Bài học theo lộ trình')}</h2><span>${esc(level)}</span></div>
 <ol class="lesson-list">${missions.map(({mission:m,unlocked,complete},i)=>`<li><span class="lesson-number" aria-hidden="true">${complete?'✓':i+1}</span><div><h3>${esc(loc(m.title))}</h3><p>${esc(loc(m.objective))}</p><small>${t('5 activities','5 bài luyện tập')}${!unlocked?' · '+t('Finish the previous lesson to open','Học xong bài trước để mở'):''}</small></div><button data-action="study-begin" data-id="${esc(m.id)}" ${unlocked?'':'disabled'}>${complete?t('Practise again','Luyện lại'):t('Start lesson','Vào bài')} →</button></li>`).join('')}</ol></section>`;
}
