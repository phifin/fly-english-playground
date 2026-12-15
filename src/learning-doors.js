export const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const translate=language=>(en,vi)=>language==='vi'?vi:en;

const doors=[
  ['course','everyday','Everyday English','Tiếng Anh hằng ngày','Learn words and grammar for real situations.','Học từ và ngữ pháp qua tình huống quen thuộc.'],
  ['study-reading','reading','Read, listen & speak','Đọc, nghe và nói','Read a story, hear a recording or try a conversation.','Đọc truyện, luyện nghe hoặc tập trò chuyện.'],
  ['academic','exam','Exam preparation','Luyện thi','IELTS, TOEIC, TOEFL and school entrance exams.','IELTS, TOEIC, TOEFL và thi chuyên.']
];

export function studyDoors(t,{arrival=false}={}){
  return '<div class="study-doors illustrated-doors">'+doors.map(([action,art,en,vi,copy,detail])=>
    `<button type="button" class="study-door" data-action="${arrival?'discover-start':action}"${arrival?' data-value="'+action+'"':''}><img src="./assets/atlas-scenes/${art}.webp" width="560" height="373" alt="" loading="lazy" decoding="async"><span class="door-copy"><strong>${t(en,vi)}</strong><small>${t(copy,detail)}</small></span><span class="door-arrow" aria-hidden="true">↗</span></button>`
  ).join('')+'</div>';
}

const shelves=[
  {
    art:'everyday',title:['Words & grammar','Từ vựng và ngữ pháp'],
    preview:['Lessons, grammar notes and your words','Bài học, sổ tay và từ đã lưu'],
    groups:[
      {name:['Lessons','Bài học'],links:[
        ['course','Browse all lessons','Xem tất cả bài học'],
        ['path-tab','Lesson finder','Tìm bài học','books'],
        ['course-focus','Learn vocabulary','Học từ vựng','expressions'],
        ['course-focus','Practise grammar','Luyện ngữ pháp','grammar']
      ]},
      {name:['Reference & review','Tra cứu và ôn tập'],links:[
        ['course-words','Dictionary','Từ điển'],
        ['course-grammar','Grammar handbook','Sổ tay ngữ pháp'],
        ['course-vocabulary','Review saved words','Ôn từ đã lưu']
      ]}
    ]
  },
  {
    art:'reading',title:['Read, listen & speak','Đọc, nghe và nói'],
    preview:['Stories, recordings and conversations','Truyện đọc, bài nghe và hội thoại'],
    groups:[
      {name:['Reading & listening','Đọc và nghe'],links:[
        ['course-readings','Reading library','Thư viện bài đọc'],
        ['studio-stories','Stories read aloud','Nghe kể chuyện'],
        ['course-listening','Listening lessons','Bài luyện nghe'],
        ['language-workshops','English in context','Tiếng Anh theo ngữ cảnh']
      ]},
      {name:['Speak & write','Nói và viết'],links:[
        ['studio-dictation','Dictation & shadowing','Nghe chép và nói theo'],
        ['studio-conversations','Conversation practice','Luyện hội thoại'],
        ['studio','Read aloud','Luyện đọc thành tiếng']
      ]}
    ]
  },
  {
    art:'exam',title:['Prepare for an exam','Luyện thi'],
    preview:['IELTS, TOEIC, TOEFL and school exams','IELTS, TOEIC, TOEFL và thi chuyên'],
    groups:[
      {name:['Choose an exam','Chọn kỳ thi'],links:[
        ['academic-track','IELTS Academic','IELTS Academic','ielts'],
        ['academic-track','TOEIC','TOEIC','toeic'],
        ['academic-track','TOEFL','TOEFL','toefl'],
        ['academic-track','School entrance English','Tiếng Anh thi chuyên','school']
      ]},
      {name:['Plan your preparation','Kế hoạch ôn tập'],links:[
        ['academic','Exam overview & plans','Các kỳ thi và kế hoạch ôn']
      ]}
    ]
  }
];

export function skillLinks(t){
  return '<div class="study-shelves" data-study-index>'+shelves.map(({art,title,preview,groups})=>
    `<details class="study-area" name="study-area" data-disclosure="study-${art}"><summary data-study-category="${art}"><img src="./assets/atlas-scenes/${art}.webp" width="560" height="373" decoding="async" alt=""><span><strong>${t(...title)}</strong><small>${t(...preview)}</small></span><i aria-hidden="true"></i></summary><div class="study-groups">${groups.map(({name,links})=>`<section><h3>${t(...name)}</h3><ul>${links.map(([action,label,translation,value])=>`<li><button type="button" data-action="${action}"${value?' data-value="'+value+'"':''}>${t(label,translation)}<span aria-hidden="true">→</span></button></li>`).join('')}</ul></section>`).join('')}</div></details>`
  ).join('')+'</div>';
}
