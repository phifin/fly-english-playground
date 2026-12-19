import {escapeText as esc} from './learning-doors.js';

// One marker for the current turn. Earlier answers are participation, not marks.
export function questionSteps(t,index,total,done=i=>i<index){
 return `<div class="lesson-steps"><span>${t('Question','Câu')} ${index+1}/${total}</span>
  <div aria-hidden="true">${Array.from({length:total},(_,i)=>`<i class="${i===index?'current':done(i)?'done':''}"></i>`).join('')}</div></div>`;
}
export function answerComparison(t,chosen,expected,correct,{english=true}={}){
 const lang=english?' lang="en"':'';
 return `<dl class="answer-comparison">
 <div><dt>${t('Your answer','Bạn trả lời')}</dt><dd${lang}>${esc(chosen)}${correct?' ✓':''}</dd></div>
 ${correct?'':`<div><dt>${t('Answer','Đáp án')}</dt><dd${lang}>${esc(expected)}</dd></div>`}</dl>`;
}
