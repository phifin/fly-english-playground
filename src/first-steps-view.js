import {guideArt,guidePortrait} from './guide-art.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ranges=[['A1','I’m just beginning','Tôi mới bắt đầu'],['A2','I understand simple everyday English','Tôi hiểu những câu đơn giản hằng ngày'],['B1','I can follow familiar stories and conversations','Tôi hiểu chuyện và hội thoại quen thuộc'],['B2','I can discuss ideas and read detailed texts','Tôi có thể trao đổi ý kiến và đọc bài dài'],['C1','I’m comfortable with complex English','Tôi hiểu và sử dụng tiếng Anh phức tạp'],['C2','I practise subtle meaning and precise expression','Tôi muốn luyện sắc thái và cách diễn đạt chính xác']];
export function firstStepsView({language='en',manual=false,revisit=false,mode='balanced'}={}){
 const t=(en,vi)=>language==='vi'?vi:en;
 const card=(art,title,copy,action)=>`<button class="guide-card" data-action="${action}">${guideArt(art)}<strong>${title}</strong><span>${copy}</span><span aria-hidden="true">→</span></button>`;
 const child=`<button class="first-steps-child" data-action="entry-pictures">${guideArt('pictures')}<span><strong>${t('Learning with a child who isn’t reading yet?','Bé chưa tự đọc được?')}</strong><span>${t('Start with pictures and a grown-up →','Chơi với tranh cùng người lớn →')}</span></span></button>`;
 const choices=`<div class="first-steps-choices">${card('beginner',t('Start with the basics','Học từ đầu'),t('Learn everyday words and short sentences.','Học từ quen thuộc và câu ngắn.'),'entry-beginner')}${card('placement',t('Help me choose','Thử vài câu để chọn mức học'),t('Get a suggestion from a short reading check.','Đọc và trả lời, không giới hạn thời gian.'),'placement-begin')}${card('manual',t('I know my level','Tôi đã biết trình độ'),t('Choose the description that fits you.','Chọn mô tả phù hợp với bạn.'),'entry-manual')}</div>`;
 return `<section class="first-steps" aria-labelledby="first-steps-title" data-level-setup><header class="first-steps-heading"><div><p class="eyebrow">${guidePortrait()}${t('A NOTE FROM NIM','NIM CHÀO BẠN')}</p><h1 id="first-steps-title">${t('Where would you like to start?','Bắt đầu với bài vừa sức')}</h1><p>${t('Choose a starting point so I can suggest lessons that fit. You can change it anytime.','Nim sẽ dựa vào lựa chọn này để gợi ý bài học. Bạn có thể đổi sau.')}</p></div>${guideArt('welcome')}</header>${manual?`<button class="back-link" data-action="entry-options">← ${t('Other ways to start','Chọn cách khác')}</button><div class="first-steps-ranges">${ranges.map(([id,en,vi])=>`<button class="guide-card" data-action="placement-manual" data-value="${id}"><strong>${esc(t(en,vi))}</strong><span>${id}</span></button>`).join('')}</div>`:mode==='kids'?child+choices:choices+child}${revisit?`<button class="text-button" data-action="home">${t('Keep my current starting point','Giữ mức học hiện tại')}</button>`:''}<p class="fineprint">${t('Need help with your first lesson?','Bạn muốn tìm hiểu thêm?')} <button class="text-button" type="button" data-action="help">${t('User guide','Hướng dẫn')} →</button></p></section>`;
}

const guidance={
 choice:['Read the short text. Choose one answer, then check it.','Đọc đoạn ngắn, chọn một câu trả lời rồi kiểm tra.'],
 gap:['Type the missing word in the box, then check your answer.','Điền từ còn thiếu vào ô rồi kiểm tra.'],
 match:['Choose a matching answer for each line. Then check the pairs.','Chọn phần phù hợp cho từng dòng rồi kiểm tra các cặp.'],
 order:['Use the up and down arrows to put the pieces in order. Then check your answer.','Dùng mũi tên lên, xuống để xếp các phần theo thứ tự rồi kiểm tra.'],
 writing:['Write your own answer. Use the checklist to review it; there is no automatic writing score.','Viết câu trả lời của bạn rồi tự xem lại theo danh sách. Bài viết không được chấm điểm tự động.'],
 memory:['Turn over two cards. Look for the same picture.','Lật hai thẻ, tìm hai hình giống nhau.'],
 pictures:['Tap a picture. Listen together, then try the next one.','Chạm vào hình. Cùng nghe rồi thử hình tiếp theo.'],
 workshop:['Choose a toy, then tap a glowing place to put it there.','Chọn đồ chơi rồi chạm vào một chỗ được đánh dấu để đặt vào.'],
};
export function guideView({topic,automatic=false,language='en',complete=false,help=false,variant=null,request=null,step=null}={}){
 const t=(en,vi)=>language==='vi'?vi:en;
 if(step?.tour){
  const offerSkip=automatic&&step.index===0&&step.total>1;
  const advance=step.index===step.total-1?'guide-complete':'guide-next';
  return `<aside class="guide-bubble screen-tour" data-guide-mode="tour"${automatic?' data-guide-automatic':''} data-guide-topic="${topic}" aria-label="${t('Page tour','Hướng dẫn trang này')}">
    <div class="tour-heading">${guidePortrait()}<div><span class="guide-step-count">${t('Page tour','Hướng dẫn trang này')} · ${step.index+1}/${step.total}</span><strong id="guide-tour-title">${t(...step.title)}</strong></div></div>
    ${offerSkip?'':`<button type="button" class="tour-close" data-action="guide-skip" data-value="${topic}" aria-label="${t('Close tour','Đóng giới thiệu')}" title="${t('Close tour','Đóng giới thiệu')}"><span aria-hidden="true">×</span></button>`}
    <p id="guide-tour-copy">${t(...step.copy)}</p><div class="tour-actions">
    ${offerSkip?`<button type="button" data-action="guide-skip" data-value="${topic}">${t('Skip','Bỏ qua')}</button>`:''}
    ${topic==='home'&&step.index===0&&!help?`<button type="button" data-action="atlas-tour">${t('Explore Atlas','Khám phá Atlas')}</button>`:''}
    ${step.index?`<button type="button" data-action="guide-back" data-value="${topic}" aria-describedby="guide-tour-title guide-tour-copy">← ${t('Back','Trước')}</button>`:''}
    <button type="button" data-action="${advance}" data-guide-forward data-value="${topic}" aria-describedby="guide-tour-title guide-tour-copy">${step.total===1?t('Got it','Đã hiểu'):advance==='guide-complete'?t('Finish tour','Kết thúc'):t('Next','Tiếp')} ${advance==='guide-next'?'→':''}</button></div></aside>`;
 }
 const pictureGuidance={explore:['Tap the big picture to hear its name. Say it together, then go to the next picture.','Chạm vào tranh lớn để nghe tên gọi. Cùng đọc rồi xem tranh tiếp theo.'],find:['Tap the speaker to hear a word, then choose its picture.','Chạm loa để nghe một từ rồi chọn bức tranh phù hợp.'],match:['Look at the big picture. Tap the small picture that looks the same.','Nhìn tranh lớn rồi chạm vào hình nhỏ giống tranh mẫu.']};
 const pictureVariant=topic.startsWith('picture-')?topic.slice(8):variant;
 const copy=step?.copy??((topic==='pictures'||topic.startsWith('picture-'))&&pictureGuidance[pictureVariant]?pictureGuidance[pictureVariant]:guidance[topic]);if(!copy)return '';
 return `<aside class="guide-bubble" aria-label="${t('Nim’s guide','Nim hướng dẫn')}" data-guide-topic="${topic}">${guidePortrait(complete)}<div><strong>${complete?t('You did it!','Bạn làm được rồi!'):t('Let’s try it together','Cùng thử nhé')}</strong>${request?`<p class="coach-request" lang="en">${esc(request)}</p>`:''}<p>${complete?t('Your response is saved. Read the feedback, then continue when you’re ready.','Câu trả lời đã được lưu. Xem giải thích rồi tiếp tục nhé.'):t(...copy)}</p><div class="guide-actions">${complete?`<button data-action="guide-complete" data-value="${topic}">${t('Got it','Mình hiểu rồi')}</button>`:`<button class="text-button" data-action="guide-skip" data-value="${topic}">${help?t('Close help','Đóng hướng dẫn'):t('I can try on my own','Để mình tự thử')}</button>`}</div></div></aside>`;
}
