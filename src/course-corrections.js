const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export const clipAttribution=(c,t)=>`<small><a href="https://tatoeba.org/en/sentences/show/${esc(c.id)}">Tatoeba #${esc(c.id)}</a> · ${t('Recording','Ghi âm')} ${esc(c.voice)} (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) · ${t('Text','Lời')} ${esc(c.user)} (<a href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</a>)</small>`;

// A gap is the only case where the authored prompt and key identify an entire sentence.
export function completedSentence(item){
  if(!item.prompt.includes('___'))return '';
  const quoted=item.prompt.match(/“([^”]*___[^”]*)”/);
  const sentence=quoted?.[1]??item.prompt.replace(/([.!?][”"]?)\s+/gu,'$1\n').split('\n').find(s=>s.includes('___'));
  if(!sentence)return '';
  const text=sentence.includes(':')?sentence.slice(sentence.lastIndexOf(':')+1).trim():sentence;
  const answer=item.keys[0];
  return text.replace('___',text.startsWith('___')?answer.charAt(0).toUpperCase()+answer.slice(1):answer);
}
// Short reading items carry their source and question in a single authored prompt.
// Separate only an unambiguous final question; retain every word of the original situation.
export function readingTask(unit,item){
  if(unit.kind!=='reading'||!item.options)return null;
  const match=item.prompt.match(/\s+((?:Which|What|Who|Where|When|Why|How|Does|Did|Is|Can|Could|Would)\b[^?]+\?)$/);
  if(!match)return null;
  const source=item.prompt.slice(0,match.index);
  if(!/[.!?][”"']?$/.test(source)||source.split(/\s+/).length<8)return null;
  return {source,question:match[1]};
}
// The situation alone can admit more than one reading (“disposable” and
// “biodegradable” can both describe a spoon). Ask for the taught sense.
export function meaningPrompt(unit,item,t){
  if(!unit.recall||!item.options)return '';
  const target=unit.lexicon.find(word=>word.term===item.keys[0]);
  return `<p>${t('Choose the word or phrase meaning','Chọn từ hoặc cụm từ có nghĩa là')} <span lang="en">“${esc(target.en)}”</span></p>`;
}
function wordContrast(unit,question,answer,t){
  if(!unit.recall)return '';
  const target=unit.lexicon.find(word=>word.term===question.keys[0]);
  const other=unit.lexicon.find(word=>word.term===answer&&word!==target);
  const example=`<p>${t('Another example','Ví dụ khác')} · <span lang="en">${esc(target.example)}</span></p>`;
  if(!other)return example;
  return `${example}<p>${t('Compare','So sánh')} · <b lang="en">${esc(other.term)}</b> — ${esc(t(other.en,other.vi))}<br><span lang="en">${esc(other.example)}</span></p>`;
}
export function markedTranscript(unit,question){
  const text=unit.script,evidence=question.evidence;
  if(!evidence)return esc(text);
  const start=text.indexOf(evidence);
  if(start<0)return esc(text);
  return esc(text.slice(0,start))+'<mark>'+esc(evidence)+'</mark>'+esc(text.slice(start+evidence.length));
}
export function questionCorrection(unit,index,t){
  const question=unit.items[index],clip=question.clip;
  if(clip)return `<figure class="course-source"><figcaption>${t('Hear the original sentence','Nghe lại câu gốc')}</figcaption><blockquote lang="en" translate="no">${esc(clip.script)}</blockquote><audio controls preload="none" src="./assets/listening/${esc(clip.id)}.mp3" aria-label="${t('Replay the original sentence','Nghe lại câu gốc')}"></audio><details class="course-audio-credits"><summary>${t('Recording credits','Nguồn bản ghi')}</summary>${clipAttribution(clip,t)}</details></figure>`;
  if(unit.script)return `<figure class="course-source"><figcaption>${t('Message transcript','Lời nhắn gốc')}</figcaption><blockquote lang="en" translate="no">${markedTranscript(unit,question)}</blockquote><button type="button" data-action="course-speak" data-value="${esc(unit.script)}" class="text-button">${t('Replay with device voice','Nghe lại bằng giọng thiết bị')}</button></figure>`;
  const reading=readingTask(unit,question);
  if(reading)return `<figure class="course-source"><figcaption>${t('Original situation','Tình huống trong bài')}</figcaption><blockquote lang="en" translate="no">${esc(reading.source)}</blockquote></figure>`;
  const sentence=completedSentence(question);
  return sentence?`<figure class="course-source"><figcaption>${t('Completed sentence','Câu hoàn chỉnh')}</figcaption><blockquote lang="en" translate="no">${esc(sentence)}</blockquote></figure>`:'';
}
export function courseReview({unit,last,due,t,loc,art,back,button,filter}){
  const misses=last.correct.filter(ok=>!ok).length,onlyMisses=filter==='misses'&&misses>0;
  const toggle=(key,label)=>`<button data-action="course-result-filter" data-value="${key}" aria-pressed="${(onlyMisses?'misses':'all')===key}">${label}</button>`;
  return `<section class="academic-room course-review">${back}<header class="academic-heading">${art}<div><h1>${esc(loc(unit.title))}</h1><p>${last.correct.length-misses} / ${last.correct.length} · ${last.supported?t('supported practice','luyện tập có hỗ trợ'):t('independent practice','tự làm bài')}</p></div></header><div class="course-review-title"><h2>${t('Review your answers','Xem lại bài làm')}</h2>${misses&&misses<last.correct.length?`<div class="course-filters" role="group" aria-label="${t('Show answers','Hiện câu trả lời')}">${toggle('all',t('All answers','Tất cả'))}${toggle('misses',t('To revisit','Cần ôn')+' · '+misses)}</div>`:''}</div>
    <ol class="academic-review course-review-list">${last.indices.map((i,n)=>{const q=unit.items[i],ok=last.correct[n];if(onlyMisses&&ok)return '';return `<li class="${ok?'course-right':'course-revisit'}" value="${n+1}"><span class="course-verdict"><span aria-hidden="true">${ok?'✓':'↺'}</span> ${ok?t('Correct','Đúng'):t('To revisit','Cần ôn')} · ${n+1}</span><h3 lang="en" translate="no">${esc(readingTask(unit,q)?.question??q.prompt)}</h3><dl><div><dt>${t('Your answer','Bạn trả lời')}</dt><dd lang="en">${esc(last.answers[n])}</dd></div>${ok?'':`<div><dt>${t('One correct answer','Một đáp án đúng')}</dt><dd lang="en">${esc(q.keys[0])}</dd></div>`}</dl>${questionCorrection(unit,i,t)}<p>${esc(loc(q.why))}</p>${wordContrast(unit,q,last.answers[n],t)}</li>`;}).join('')}</ol>
    <div class="button-row">${due.length?button(t('Practise the due questions','Ôn các câu đến hạn'),'course-retry',unit.id,'primary'):''}${back}</div></section>`;
}
