import {escapeText as esc, skillLinks, translate} from './learning-doors.js';

const levelNames={
 A1:['Starting out','Mới bắt đầu'],A2:['Everyday basics','Giao tiếp cơ bản'],B1:['Growing independence','Dần tự chủ'],
 B2:['Independent study','Học độc lập'],C1:['Advanced English','Tiếng Anh nâng cao'],C2:['Precision and nuance','Sắc thái và độ chính xác']
};
export function learningHome({language='en',level='A1',missions=[],due=0}){
 const t=translate(language),loc=v=>v?.[language]??v?.en??'';
 return `<section class="learning-home" data-learning-home><header class="task-heading"><h1>${t('Study English','Học tiếng Anh')}</h1><button class="text-button" data-action="start-placement">${t(...levelNames[level])} · ${esc(level)} · ${t('Change level','Đổi mức học')}</button></header>
 <div class="learning-actions study-start"><button class="primary" data-action="quick-start"><strong>${t('Five quick questions','Luyện nhanh 5 câu')}</strong><span aria-hidden="true">→</span></button><button data-action="review">${due?t(`${due} ready to review`,`${due} câu cần ôn`):t('Mistake notebook','Sổ tay ôn tập')}</button><button data-action="studio">${t('Listening studio','Phòng luyện nghe')}</button><button data-action="course">${t('All Everyday lessons','Tất cả bài học hằng ngày')}</button></div>
 <h2>${t('What would you like to practise?','Bạn muốn luyện gì?')}</h2>${skillLinks(t)}
 <div class="section-heading"><h2>${t('Guided lessons','Bài học theo lộ trình')}</h2><span>${esc(level)}</span></div>
 <ol class="lesson-list">${missions.map(({mission:m,unlocked,complete},i)=>`<li><span class="lesson-number" aria-hidden="true">${complete?'✓':i+1}</span><div><h3>${esc(loc(m.title))}</h3><p>${esc(loc(m.objective))}</p><small>${t('5 activities','5 bài luyện tập')}${!unlocked?' · '+t('Finish the previous lesson to open','Học xong bài trước để mở'):''}</small></div><button data-action="study-begin" data-id="${esc(m.id)}" ${unlocked?'':'disabled'}>${complete?t('Practise again','Luyện lại'):t('Start lesson','Vào bài')} →</button></li>`).join('')}</ol></section>`;
}
