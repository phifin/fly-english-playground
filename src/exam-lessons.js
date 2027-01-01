import {escapeText as esc} from './ui.js';
import {exams} from './path-exams.js';
import {lessonRows} from './lesson-progress.js';
import {stamp} from './lesson-art.js';

// Each opening example stands on its own, with no scored questions or answers.
const starts = {
  ielts:{
    title:['How does IELTS Reading work?', 'Bắt đầu học IELTS Reading từ đâu?'],
    lead:['See how the four parts of IELTS fit together. Then compare one statement with a short passage.', 'Làm quen với bốn phần thi IELTS. Sau đó, tập đọc một đoạn ngắn để xem một nhận định có đúng với bài đọc không.'],
    line:'The library opens at nine on weekdays.',
    question:['Does it open at nine on Sunday too?', 'Thư viện có mở cửa lúc 9 giờ vào Chủ nhật không?'],
    answer:['We cannot tell. “On weekdays” only covers Monday to Friday. The passage says nothing about Sunday, so choose Not Given.', 'Chưa đủ thông tin. “On weekdays” nghĩa là từ thứ Hai đến thứ Sáu. Câu này không nhắc đến Chủ nhật, nên ta chọn Not Given.']
  },
  toeic:{
    title:['How do I read workplace English?', 'Điền từ vào một câu trong email'],
    lead:['Get to know Parts 5–7 of TOEIC Reading. Start with one missing word before moving on to emails and notices.', 'Làm quen với Phần 5, 6 và 7 của bài thi Đọc TOEIC. Bắt đầu bằng cách điền một từ vào câu, rồi tập đọc email và thông báo.'],
    line:'Please ___ the meeting time by email.',
    question:['Which fits here, “confirm” or “confirmation”?','Nên điền “confirm” hay “confirmation”?'],
    answer:['Choose “confirm”. After “please”, use a verb to say what someone should do. “Confirmation” is a noun.', 'Chọn “confirm” (xác nhận). Sau “please” cần một động từ để nói việc người nhận cần làm. “Confirmation” là danh từ.']
  },
  toefl:{
    title:['How do I read a campus notice?', 'Đọc thông báo trong trường thế nào?'],
    lead:['Explore the reading tasks in TOEFL iBT. Start with a short notice and find out who needs to do what.', 'Làm quen với các dạng bài Đọc TOEFL iBT. Trước khi đọc bài học thuật, hãy thử tìm xem một thông báo ngắn yêu cầu ai làm gì.'],
    line:'Students with library books must return them by Friday.',
    question:['Who needs to return books?', 'Ai cần trả sách?'],
    answer:['Only students who have library books. “By Friday” gives the deadline, not the group of people.', 'Chỉ những sinh viên đang giữ sách của thư viện. Cụm “by Friday” cho biết hạn trả sách là thứ Sáu.']
  },
  school:{
    title:['How should I prepare for my school’s exam?', 'Ôn thi chuyên Anh từ đâu?'],
    lead:['Learn what to check in your school’s exam instructions. Then use the words around a gap to choose the right form.', 'Tìm hiểu những mục cần xem trong thông báo tuyển sinh của trường. Sau đó, tập nhìn các từ quanh chỗ trống để chọn đúng dạng từ.'],
    line:'We admired her ___ (brave).',
    question:['Which form of “brave” belongs here?', 'Cần đổi “brave” (dũng cảm) thành từ nào?'],
    answer:['Use “bravery”. The sentence names a quality that we admired, so we need a noun.', 'Điền “bravery” (lòng dũng cảm). Ở đây ta cần một danh từ để gọi tên phẩm chất khiến mọi người khâm phục.']
  }
};

// Keep a fixed symbol for the skill and illustrate the separate worked example.
const shortStudy={
  ielts:['absence','False or Not Given?','Phân biệt False và Not Given'],
  toeic:['cutoff','Which deadline matters?','Xác định đúng hạn trong email'],
  school:['fronting','Inversion after only','Đảo ngữ với “only”'],
  toefl:['causes','What else explains the result?','Phân biệt mối liên hệ và nguyên nhân']
};
const openingArt = {ielts:'library',toeic:'tower',toefl:'cap',school:'backpack'};
const methodArt = {
  claims:['lens','rain'], notes:['pad','jar'], headings:['tabs','tap'],
  information:['archive','chest'], views:['quill','purse'], choice:['compass','violin'],
  sentences:['puzzle','abacus'], texts:['laptop','theatre'], single:['bulletin','bell'], linked:['folders','parcel'],
  daily:['calendar','instant'], letters:['magnet','bookshelf'], passage:['microscope','teacup'],
  forms:['blocks','helmet'], formation:['seedling','lock'], transforms:['signpost','pond'], lexis:['key','hourglass'],
  cloze:['chain','bus'], editing:['eraser','tickets'], argument:['scales','chess']
};

export function lessonLink(track,type,label,style){
  return `<button type="button" data-action="path-unit" data-exam-lesson data-value="${track}-${type}" class="${style}">${label}</button>`;
}

// Read only the short sequence taught in this room. Extra path units can
// extend a course without changing the order of its exam methods.
export function examLessons(track,events,t,resume){
  const start=starts[track];
  const [key,en,vi]=shortStudy[track];
  const units=exams.find(p=>p.id===track).lessons.filter(u=>u.id===track+'-intro'||u.id===track+'-'+u.paper);
  const [intro,...methods]=units;
  const rows=lessonRows(events,new Map(units.map(u=>[u.id,u])));
  const row=u=>rows.get(u.id);
  const pending=units.filter(u=>row(u)?.pending).sort((a,b)=>row(b).pending.at.localeCompare(row(a).pending.at))[0];
  const unfinished=methods.filter(u=>!row(u)?.finished);
  const recent=unfinished.filter(row).sort((a,b)=>lastSeen(b).localeCompare(lastSeen(a)))[0];
  function lastSeen(u){return row(u).all.at(-1)?.at??row(u).intro??'';}
  const next=pending??recent??(row(intro)?unfinished[0]:intro)??intro;
  const opening=next===intro;
  const review=opening&&row(intro);
  const action=pending?t('Resume question ','Học tiếp câu ')+(row(next).pending.index+1):
    review?t('Review the basics','Xem lại bài mở đầu'):opening?t('Start from the basics','Học từ đầu'):
    recent?t('Continue lesson','Học tiếp'):t('Learn the method','Học cách làm');
  const title=opening?start.title:next.title;
  const lead=opening?start.lead:next.goal;
  const [example,...solution]=(opening?start.line:next.example).split(' → ');
  return `<section class="exam-learn" aria-labelledby="exam-learn-title">
    <div class="exam-start">
      <div class="exam-walkthrough" data-guide-group>
        ${stamp(opening?openingArt[track]:methodArt[next.paper]?.[1]??'lamp')}
        <div>
          <small>${pending||recent?t('Continue learning','Tiếp tục học'):opening?t('First lesson','Bài mở đầu'):t('Next lesson','Bài học tiếp theo')}</small>
          <h2 id="exam-learn-title">${esc(t(...title))}</h2>
          <p>${esc(t(...lead))}</p>
          <div class="exam-lesson-actions">
            <button id="exam-learn-now" type="button" data-action="path-unit" data-exam-lesson data-value="${next.id}" class="primary"${pending?' data-resume-lesson':''}>${action} →</button>
            ${opening?'':lessonLink(track,'intro',t('Review the basics','Xem lại bài mở đầu'),'text-button')}
          </div>
        </div>
      </div>
      <aside class="exam-sample">
        <div data-guide-group>
          <h3>${t('A quick example','Xem thử một ví dụ')}</h3>
          <p lang="en" translate="no">${esc(example)}</p>
          ${opening?`<p>${esc(t(...start.question))}</p>`:''}
          <details data-disclosure="sample-${next.id}"><summary>${t('Show explanation','Xem lời giải')}</summary>
            ${solution.length?`<p lang="en" translate="no">${esc(solution.join(' → '))}</p>`:''}
            <p>${esc(t(...(opening?start.answer:next.why)))}</p></details>
        </div>
      </aside>
    </div>
    ${resume}
    <div class="exam-foundation">${t('New to English?', 'Bạn mới học tiếng Anh?')}
      <button type="button" class="text-button" data-action="path-open" data-value="zero">${t('Start with simple words and sentences','Bắt đầu với từ và câu đơn giản')} →</button>
    </div>
    <div class="exam-course">
      <div class="exam-course-heading"><h2>${t('Learn by question type','Học theo dạng câu hỏi')}</h2>
        <span>${t('Completed','Đã học xong')} ${methods.length-unfinished.length}/${methods.length}</span></div>
      <ol>${methods.map(u=>{
        const r=row(u);
        const status=r?.pending||r?.all.length&&!r.finished?t('In progress','Đang học'):r?.finished?t('Completed','Đã học xong'):r?t('Started','Đã mở'):'';
        return `<li><button type="button" id="lesson-${u.id}" data-action="path-unit" data-exam-lesson data-value="${u.id}">
          ${stamp(methodArt[u.paper]?.[0]??'books')}
          <span><strong>${esc(t(...u.title))}</strong>${status?`<em>${status}</em>`:''}<small>${esc(t(...u.goal))}</small></span>
          <span aria-hidden="true">→</span></button></li>`;
      }).join('')}</ol>
    </div>
    <div class="exam-course-heading">
      <h2>${t('Work through a short lesson','Học qua một tình huống')}</h2>
      <button type="button" class="text-button" data-action="path-open" data-value="${track}">${t('Explore the full study path','Xem toàn bộ lộ trình học')} →</button>
    </div>
    <div class="exam-lesson-actions">
      <button type="button" class="text-button" data-action="path-search-book" data-kind="lesson" data-value="fieldnotes-${key}-v1">${t(en,vi)} →</button>
      <button type="button" class="text-button" data-action="path-books" data-kind="paper" data-query="${t('Short studies','Chuyên đề ngắn')}" data-value="${track}">${t('Short practice sets','Bài luyện theo chuyên đề')} →</button>
      <button type="button" class="text-button" data-action="path-books" data-kind="extract" data-query="${t('recall','nhớ lại từ')}" data-value="${track}">${t('Practise words in context','Luyện dùng từ trong câu')} →</button>
    </div>
  </section>`;
}
