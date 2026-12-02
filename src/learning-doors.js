export const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const translate=language=>(en,vi)=>language==='vi'?vi:en;

const doors=[
 ['course','everyday','Everyday English','Tiếng Anh hằng ngày','Build vocabulary, grammar and confidence in everyday situations.','Luyện từ vựng, ngữ pháp và giao tiếp thường ngày.'],
 ['course-readings','reading','Read & listen','Đọc và nghe','Find a story to read or listen to a storyteller.','Chọn truyện để đọc hoặc nghe người kể chuyện.'],
 ['academic','exam','Exam preparation','Luyện thi','IELTS, TOEIC, TOEFL and competitive-school English.','IELTS, TOEIC, TOEFL và tiếng Anh thi chuyên.']
];
export function studyDoors(t,{arrival=false}={}){
 return '<div class="study-doors illustrated-doors">'+doors.map(([action,art,en,vi,copy,detail])=>
  `<button type="button" class="study-door" data-action="${arrival?'discover-start':action}"${arrival?' data-value="'+action+'"':''}><img src="./assets/atlas-scenes/${art}.webp" width="560" height="373" alt="" loading="lazy" decoding="async"><span class="door-copy"><strong>${t(en,vi)}</strong><small>${t(copy,detail)}</small></span><span class="door-arrow" aria-hidden="true">↗</span></button>`
 ).join('')+'</div>';
}

const shelves=[
 {art:'everyday',en:'Build language',vi:'Từ vựng và ngữ pháp',links:[
  ['course-focus','Vocabulary lessons','Bài học từ vựng','expressions'],['course-focus','Grammar lessons','Bài học ngữ pháp','grammar'],
  ['course-grammar','Grammar handbook','Sổ tay ngữ pháp'],['course-words','Look up a word','Tra từ điển'],['course-vocabulary','My saved words','Từ đã lưu']]},
 {art:'reading',en:'Use English',vi:'Ứng dụng tiếng Anh',links:[
  ['course-readings','Reading library','Thư viện đọc'],['course-listening','Listening lessons','Bài luyện nghe'],
  ['studio-dictation','Dictation & shadowing','Nghe chép và nói theo'],['studio-conversations','Conversations','Hội thoại'],['studio-stories','Listen to a story','Nghe kể chuyện']]},
 {art:'exam',en:'Prepare for an exam',vi:'Ôn luyện cho kỳ thi',links:[
  ['academic-track','IELTS Academic','IELTS Academic','ielts'],['academic-track','TOEIC','TOEIC','toeic'],['academic-track','TOEFL','TOEFL','toefl'],
  ['academic-track','Competitive-school English','Tiếng Anh thi chuyên','school'],['academic','Exam preparation & plans','Luyện thi và kế hoạch']]}
];
export function skillLinks(t){
 return '<div class="study-shelves">'+shelves.map(({art,en,vi,links})=>
  `<section class="skill-shelf"><img src="./assets/atlas-scenes/${art}.webp" loading="lazy" decoding="async" alt="" width="560" height="373"><div><h3>${t(en,vi)}</h3><ul>${links.map(([action,label,translation,value])=>`<li><button type="button" data-action="${action}"${value?' data-value="'+value+'"':''}>${t(label,translation)} <span aria-hidden="true">→</span></button></li>`).join('')}</ul></div></section>`
 ).join('')+'</div>';
}
