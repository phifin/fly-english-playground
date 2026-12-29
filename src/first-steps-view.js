import {guideText} from './guide-text.js';
import {guideArt,guidePortrait} from './guide-art.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ranges=[['A1','I’m just beginning','Tôi mới bắt đầu'],['A2','I understand simple everyday English','Tôi hiểu những câu đơn giản thường ngày'],['B1','I can follow familiar stories and conversations','Tôi hiểu các câu chuyện và hội thoại về chủ đề quen thuộc'],['B2','I can discuss ideas and read detailed texts','Tôi có thể trao đổi ý kiến và hiểu bài đọc dài'],['C1','I’m comfortable with complex English','Tôi hiểu những ý phức tạp và diễn đạt được ý mình'],['C2','I practise subtle meaning and precise expression','Tôi muốn diễn đạt chính xác cả những sắc thái nhỏ']];
export function firstStepsView({language='en',manual=false,revisit=false,mode='balanced'}={}){
 const t=(en,vi)=>language==='vi'?vi:en;
 const card=(art,title,copy,action)=>`<button class="guide-card" data-action="${action}">${guideArt(art)}<strong>${title}</strong><span>${copy}</span><span aria-hidden="true">→</span></button>`;
 const child=`<button class="first-steps-child" data-action="entry-pictures">${guideArt('pictures')}<span><strong>${t('Learning with a child who isn’t reading yet?','Bé chưa tự đọc được?')}</strong><span>${t('Start with pictures and a grown-up →','Chơi với tranh cùng người lớn →')}</span></span></button>`;
 const choices=`<div class="first-steps-choices">${card('beginner',t('Start with the basics','Học từ đầu'),t('Learn everyday words and short sentences.','Tập chào hỏi, học từ thông dụng và nói câu ngắn.'),'entry-beginner')}${card('placement',t('Help me choose','Thử vài câu để chọn mức học'),t('Get a suggestion from a short reading check.','Thử trả lời vài câu đọc hiểu. Bạn không cần làm nhanh.'),'placement-begin')}${card('manual',t('I know my level','Tôi đã biết trình độ'),t('Choose the description that fits you.','Chọn mức gần với khả năng hiện tại của bạn nhất.'),'entry-manual')}</div>`;
 return `<section class="first-steps" aria-labelledby="first-steps-title" data-level-setup><header class="first-steps-heading"><div><p class="eyebrow">${guidePortrait()}${t('A NOTE FROM NIM','NIM CHÀO BẠN')}</p><h1 id="first-steps-title">${t('Where would you like to start?','Bạn muốn bắt đầu thế nào?')}</h1><p>${t('Choose a starting point so I can suggest lessons that fit. You can change it anytime.','Nim sẽ gợi ý bài dựa trên lựa chọn của bạn. Bạn có thể đổi trình độ sau.')}</p></div>${guideArt('welcome')}</header>${manual?`<button class="back-link" data-action="entry-options">← ${t('Other ways to start','Chọn cách khác')}</button><div class="first-steps-ranges">${ranges.map(([id,en,vi])=>`<button class="guide-card" data-action="placement-manual" data-value="${id}"><strong>${esc(t(en,vi))}</strong><span>${id}</span></button>`).join('')}</div>`:mode==='kids'?child+choices:choices+child}${revisit?`<button class="text-button" data-action="home">${t('Keep my current starting point','Giữ mức học hiện tại')}</button>`:''}<p class="fineprint">${t('Need help with your first lesson?','Bạn muốn tìm hiểu thêm?')} <button class="text-button" type="button" data-action="help">${t('User guide','Hướng dẫn')} →</button></p></section>`;
}

const guidance={
 choice:['Read the short text. Choose one answer, then check it.','Đọc đoạn văn rồi chọn một đáp án. Bấm **Kiểm tra** để xem kết quả.'],
 gap:['Type the missing word in the box, then check your answer.','Gõ phần còn thiếu vào ô rồi bấm **Kiểm tra**.'],
 match:['Choose a matching answer for each line. Then check the pairs.','Mở danh sách ở mỗi dòng để ghép hai phần. Ghép đủ các dòng rồi bấm **Kiểm tra**.'],
 order:['Use the **up and down arrows** to put the pieces in order. Then check your answer.','Dùng mũi tên ↑ và ↓ để xếp các phần thành câu rồi bấm **Kiểm tra**.'],
 writing:['Write your own answer. Use the checklist to review it; there is **no automatic writing score**.','Viết xong, đọc lại từng yêu cầu để tự kiểm tra. Atlas **không chấm điểm bài viết**.'],
 memory:['Turn over two cards. Look for the same picture.','Lật hai thẻ. Nếu hai hình khác nhau, nhớ vị trí rồi thử tìm một đôi giống nhau.'],
 pictures:['Tap a picture. Listen together, then try the next one.','Chạm vào một hình để nghe tên gọi. Thử đọc theo rồi chọn hình khác nhé!'],
 workshop:['Choose a toy, then tap a glowing place to put it there.','Chọn một món đồ, rồi chạm vào **dấu +** ở chỗ bạn muốn đặt.'],
};
export function guideView({topic,automatic=false,language='en',complete=false,help=false,variant=null,request=null,step=null}={}){
 const t=(en,vi)=>language==='vi'?vi:en;
 if(step?.tour){
  const menu=step.chapters?.length>=3;
  const offerSkip=automatic&&step.index===0&&step.total>1;
  const advance=step.index===step.total-1?'guide-complete':'guide-next';
  return `<aside class="guide-bubble screen-tour" data-guide-mode="tour"${automatic?' data-guide-automatic':''} data-guide-topic="${topic}" aria-label="${t('Page tour','Hướng dẫn trang này')}">
    <div class="tour-heading">${guidePortrait()}<div${menu?' class="tour-chapters"':''}>
      ${step.total>1?`<span class="guide-step-count">${menu?t('Jump to','Chọn bước'):t('Step','Bước')} ${step.index+1}/${step.total}${menu?' ⌄':''}</span>`:''}
      <strong id="guide-tour-title">${esc(t(...step.title))}</strong>
      ${menu?`<select data-guide-jump data-value="${topic}" aria-label="${t('Jump to a step on this page','Chọn bước hướng dẫn trên trang này')}">
        ${step.chapters.map(({id,title},i)=>`<option value="${esc(id)}"${i===step.index?' selected':''}>${i+1}. ${esc(t(...title))}</option>`).join('')}
      </select>`:''}
    </div></div>
    ${offerSkip?'':`<button type="button" class="tour-close" data-action="guide-skip" data-value="${topic}" aria-label="${t('Close tour','Đóng hướng dẫn')}"><span aria-hidden="true">×</span></button>`}
    <p id="guide-tour-copy">${guideText(t(...step.copy))}</p><div class="tour-actions">
    ${offerSkip?`<button type="button" data-action="guide-skip" data-value="${topic}">${t('Skip','Bỏ qua')}</button>`:''}
    ${topic==='home'&&step.index===0&&!help?`<button type="button" data-action="atlas-tour">${t('Explore Atlas','Khám phá Atlas')}</button>`:''}
    ${step.index?`<button type="button" data-action="guide-back" data-value="${topic}" aria-describedby="guide-tour-title guide-tour-copy">← ${t('Back','Trước')}</button>`:''}
    <button type="button" data-action="${advance}" data-guide-forward data-value="${topic}" aria-describedby="guide-tour-title guide-tour-copy">${step.total===1?t('Got it','Đã hiểu'):advance==='guide-complete'?t('Finish tour','Kết thúc'):t('Next','Tiếp')} ${advance==='guide-next'?'<span data-guide-arrow aria-hidden="true">→</span>':''}</button></div></aside>`;
 }
 const pictureGuidance={explore:['Tap the big picture to hear its name. Say it together, then go to the next picture.','Chạm vào tranh lớn để nghe tên hình. Cùng đọc theo rồi xem tranh tiếp theo nhé!'],find:['Tap the speaker to hear a word, then choose its picture.','Chạm vào loa để nghe một từ rồi chọn hình phù hợp nhé!'],match:['Look at the big picture. Tap the small picture that looks the same.','Nhìn tranh lớn rồi tìm hình nhỏ giống hệt nhé!']};
 const pictureVariant=topic.startsWith('picture-')?topic.slice(8):variant;
 const copy=step?.copy??((topic==='pictures'||topic.startsWith('picture-'))&&pictureGuidance[pictureVariant]?pictureGuidance[pictureVariant]:guidance[topic]);if(!copy)return '';
 return `<aside class="guide-bubble" aria-label="${t('Nim’s guide','Nim hướng dẫn')}" data-guide-topic="${topic}">${guidePortrait(complete)}<div><strong>${complete?t('You did it!','Bạn làm được rồi!'):t('Let’s try it together','Cùng thử nhé')}</strong>${request?`<p class="coach-request" lang="en">${esc(request)}</p>`:''}<p>${complete?t('Your response is saved. Read the feedback, then continue when you’re ready.','Đã lưu câu trả lời. Đọc lời giải rồi chuyển sang câu tiếp theo nhé!'):guideText(t(...copy))}</p><div class="guide-actions">${complete?`<button data-action="guide-complete" data-value="${topic}">${t('Got it','Mình hiểu rồi')}</button>`:`<button class="text-button" data-action="guide-skip" data-value="${topic}">${help?t('Close help','Đóng hướng dẫn'):t('I can try on my own','Để mình tự thử')}</button>`}</div></div></aside>`;
}
