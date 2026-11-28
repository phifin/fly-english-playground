import {guideArt} from './guide-art.js';

export const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const translate=(language)=>(en,vi)=>language==='vi'?vi:en;

const doors=[
 ['course','practice','Everyday English','Tiếng Anh hằng ngày','Lessons in vocabulary, grammar and everyday situations.','Học từ vựng, ngữ pháp và các tình huống thường ngày.'],
 ['course-readings','listening','Read & listen','Đọc và nghe','Read a story, listen closely and keep the words you meet.','Đọc truyện, luyện nghe và lưu từ mới.'],
 ['academic','manual','Exam preparation','Luyện thi','IELTS, TOEIC, TOEFL and competitive-school English.','IELTS, TOEIC, TOEFL và tiếng Anh thi chuyên.']
];
export function studyDoors(t,{arrival=false}={}){
 return '<div class="study-doors">'+doors.map(([action,art,en,vi,copy,detail])=>'<button type="button" class="study-door" data-action="'+(arrival?'discover-start':action)+'"'+(arrival?' data-value="'+action+'"':'')+'>'+guideArt(art,{compact:true})+'<span class="door-copy"><strong>'+t(en,vi)+'</strong><small>'+t(copy,detail)+'</small></span><span class="door-arrow" aria-hidden="true">↗</span></button>').join('')+'</div>';
}
const skills=[
 ['course-readings','Reading library','Thư viện đọc'],['studio-conversations','Conversations','Hội thoại'],
 ['course-listening','Listening lessons','Bài luyện nghe'],['studio-dictation','Dictation & shadowing','Nghe chép và nói theo'],
 ['course-grammar','Grammar handbook','Sổ tay ngữ pháp'],['course-words','Dictionary','Từ điển'],['course-vocabulary','My vocabulary','Từ vựng của tôi']
];
export function skillLinks(t){
 return '<nav class="skill-links" aria-label="'+t('Study by skill','Học theo kỹ năng')+'">'+skills.map(([action,en,vi])=>'<button type="button" data-action="'+action+'">'+t(en,vi)+' <span aria-hidden="true">↗</span></button>').join('')+'</nav>';
}
