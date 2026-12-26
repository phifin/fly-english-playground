import {foldTerms,lessonMatcher} from './lesson-search.js';
import {shelfPager} from './lesson-shelf.js';
import {storyCredits} from './picture-library-view.js';
import {studioView} from './studio-view.js';
import {guideArt} from './guide-art.js';
import {dialogues, recordings, narrations, dialogueFor, recordingFor, storyFor, dialoguePath, latestDialogues, storyAnswers} from './studio-practice.js';
export {dialogueFor, recordingFor, storyFor, startDialogue, chooseReply, openDictation, dictationDraft, dictationResult} from './studio-practice.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const english = value => `<span lang="en" translate="no">${esc(value)}</span>`;
function button(action, label, value, cls='') {
  return `<button type="button" class="${cls}" data-action="${action}"${value === undefined ? '' : ` data-value="${esc(value)}"`}>${label}</button>`;
}
const tFor = lang => (en, vi) => lang === 'vi' ? vi : en;
const textFor = lang => pair => esc(pair[lang === 'vi' ? 1 : 0]);
const icon = name => `<svg class="studio-object" width="100" height="100" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="./assets/picture-garden.svg#${name}" width="100" height="100"/></svg>`;
function studioNavigation(t, page) {
  const sections = [
    ['studio-conversations', t('Conversations','Hội thoại'), t('Talk','Hội thoại'), 'conversations'],
    ['studio-dictation', t('Dictation & shadowing','Nghe chép và nói theo'), t('Dictation','Nghe chép'), 'dictation'],
    ['studio-stories', t('Recorded stories','Truyện có giọng đọc'), t('Stories','Truyện'), 'stories'],
    ['studio', t('Retell a passage','Nghe và kể lại'), t('Retell','Kể lại'), 'retell'],
  ];
  return `<nav class="studio-modes" aria-label="${t('Communication practice','Luyện giao tiếp')}">${sections.map(([action,label,short,kind]) => `<button type="button" data-action="${action}" ${page === kind ? 'aria-current="page"' : ''}><span class="studio-mode-long">${label}</span><span class="studio-mode-short">${short}</span></button>`).join('')}</nav>`;
}
export function dialogueLine(state) {
  return dialoguePath(dialogueFor(state.scenarioId),state.choices)?.node.line ?? '';
}
export async function playPassage(player, [start, end]) {
  player.pause();
  player.studioSegment?.abort();
  const control = new AbortController();
  player.studioSegment = control;
  const options = {signal:control.signal};
  const stop = () => {
    if (player.currentTime >= end) { player.pause(); control.abort(); }
  };
  player.addEventListener('timeupdate',stop,options);
  player.addEventListener('ended',()=>control.abort(),{...options,once:true});
  player.addEventListener('seeked',()=>{
    if(player.currentTime < start - .2 || player.currentTime > end + .2)control.abort();
  },options);
  // Set the default playback start even before metadata is available.
  player.currentTime = start;
  try {
    await player.play();
    // Some hosts can stream a whole recording but cannot seek to a passage.
    // Avoid playing the beginning as if it were the requested line.
    if (player.studioSegment === control && !player.seeking && player.currentTime < start - .2) {
      player.pause();
      throw new Error('The requested passage is unavailable.');
    }
  }
  catch(error) {control.abort();throw error;}
}
function roomHeading(title, description, art) {
  return `<header class="studio-heading"><div><h1>${title}</h1><p>${description}</p></div>${guideArt(art, {compact:true})}</header>`;
}
function conversationMenu(state, language, events) {
  const t = tFor(language), loc = textFor(language), latest = latestDialogues(events);
  const objects = ['bowl','lamp','train','plate','bicycle','clock'];
  const current = state.sceneBand || 'all';
  const shelves = [
    ['all',t('All situations','Mọi tình huống')],
    ...['A1','A2','B1','B2','C1','C2'].map(level => [level,level]),
    ['resume',t('In progress','Đang học')],['done',t('Completed','Đã học')]
  ];
  const available = dialogues.filter(s => current==='all' || current===s.level ||
    (current==='resume' && latest.get(s.id)?.complete===false) || (current==='done' && latest.get(s.id)?.complete));
  const match=lessonMatcher(state.sceneQuery);
  const scenes=available.filter(s=>match(foldTerms([...s.title,...s.goal,s.level].join(' '))));
  const perPage = 6, total = Math.ceil(scenes.length/perPage);
  const page = Math.max(0,Math.min(state.scenePage||0,total-1));
  const recent = [...latest.values()].reverse().find(d=>!d.complete);
  const line = s => {
    const mark=latest.get(s.id);
    const status=mark ? mark.complete?t('Completed','Đã học'):t('In progress','Đang học') : loc(s.partner);
    return `<button type="button" class="scene-choice" data-action="studio-scenario" data-value="${s.id}">
      ${icon(s.prop??objects[dialogues.indexOf(s)])}
      <span><small>${s.level} · ${status}</small><strong>${loc(s.title)}</strong>${loc(s.goal)}</span>
      <span aria-hidden="true">→</span>
    </button>`;
  };
  return roomHeading(t('Choose a conversation','Luyện hội thoại'), t('Try a reply and see where it takes you.', 'Chọn lời đáp để xem câu chuyện tiếp diễn ra sao.'),'stories') +
    (recent && current==='all' ? button('studio-scenario',t('Continue','Học tiếp')+' · '+loc(dialogueFor(recent.scenarioId).title),recent.scenarioId,'primary scene-resume'):'')+
    `<form class="route-search" data-form="scene-search" role="search" data-search-ids="${esc(available.map(s=>s.id).join(' '))}">
    <input type="search" name="q" value="${esc(state.sceneQuery)}" maxlength="80" aria-label="${t('Find a conversation','Tìm hội thoại')}" placeholder="${t('Title or situation','Tên bài hoặc tình huống')}">
    <button class="primary">${t('Search','Tìm')}</button></form>
    <div class="scene-tools"><label>${t('Level or progress','Trình độ hoặc tiến độ')}<select data-scene-filter>${shelves.map(([key,name])=>`<option value="${key}" ${current===key?'selected':''}>${name}</option>`).join('')}</select></label>
    <span role="status" tabindex="-1">${scenes.length?t(scenes.length===1?'1 scene':scenes.length+' scenes',scenes.length+' tình huống'):t('No conversations here yet. Try another filter.','Chưa có bài phù hợp. Hãy đổi bộ lọc.')}</span></div>
    <div class="scene-list">${scenes.slice(page*perPage,(page+1)*perPage).map(line).join('')}</div>
    ${shelfPager('studio-scene-page',page,total,t)}`;
}
function dialogueView(state, language) {
  const t = tFor(language), loc = textFor(language), s = dialogueFor(state.scenarioId), path = dialoguePath(s, state.choices);
  const speaker = loc(s.partner), back = button('studio-conversations','← '+t('All conversations','Tất cả hội thoại'),undefined,'back-link');
  const props = {start:'lamp', garden:'tree', bridge:'duck', bench:'lamp', box:'duck','garden-end':'lamp','bridge-end':'duck'};
  const storyPanel = s.story ? `<div class="studio-story-panel">${guideArt(path.complete?'celebrate':'manual',{compact:true})}${icon(props[path.key])}</div>` : '';
  const exchange = path.history.map(({partner,learner}) => `<p><strong>${speaker}</strong> ${english(partner)}</p><p><strong>${t('You','Bạn')}</strong> ${english(learner)}</p>`).join('');
  const repair = path.node.choices?.[state.repair]?.response;
  return `${back}<section class="studio-dialogue"><header><p class="studio-meta">${s.level} · ${speaker}</p><h1>${loc(s.title)}</h1><p>${loc(s.goal)}</p></header>${storyPanel}
    ${exchange ? `<details class="studio-history" data-disclosure="studio-history-${s.id}"><summary>${t('Conversation so far','Xem lại lời thoại')}</summary>${exchange}</details>` : ''}
    <div class="studio-line" data-studio-turn="${path.key}" tabindex="-1"><strong>${speaker}</strong><p lang="en" translate="no">${esc(path.node.line)}</p>
    ${button('studio-say',t('Hear the line','Nghe lời thoại'),undefined,'text-button')}</div>
    ${path.complete ? `<section class="studio-wrapup"><h2>${t('Language tip','Cách dùng')}</h2><p>${loc(path.node.takeaway)}</p><div class="button-row">${button('studio-replay',t('Try a different reply','Thử một lời đáp khác'),s.id)}${button('course-unit',t('Practise related expressions','Luyện các cụm từ liên quan'),s.lesson)}</div></section>` : `<h2 class="studio-subhead">${t('Your reply','Bạn sẽ nói gì?')}</h2>${repair ? `<blockquote role="status" class="studio-repair">${english(repair)}</blockquote>` : ''}<div class="studio-replies">${path.node.choices.map((choice,i) => button('studio-reply',english(choice.text),i)).join('')}</div>`}
  </section>`;
}
function recordingCredits(clip,t) {
  if(clip.book)return storyCredits(clip.book,t);
  return `<details class="studio-credits"><summary>${t('Recording credits','Nguồn bản ghi')}</summary><p><a href="https://tatoeba.org/en/sentences/show/${esc(clip.id)}">Tatoeba #${esc(clip.id)}</a> · ${t('Recording','Ghi âm')} ${esc(clip.voice)} (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) · ${t('Text','Lời')} ${esc(clip.user)} (<a href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</a>)</p></details>`;
}
function audioPlayer(path, label, attr, t) {
  return `<audio controls preload="none" ${attr} aria-label="${esc(label)}" src="${esc(path)}"></audio><p data-studio-audio-error hidden role="status">${t('Audio playback was interrupted. Try the audio player or open the transcript to continue.', 'Âm thanh bị ngắt. Hãy phát lại bằng nút trên thanh nghe hoặc mở lời thoại để học tiếp.')}</p>`;
}
// Keep the list in the page. A native picker can disappear when the viewport
// resizes (for example as the keyboard retracts after searching).
export function bindRecordingPicker(root, choose) {
  const trigger=root.querySelector('[data-dictation-picker]');
  if(!trigger)return;
  const list=root.querySelector('#recording-list'), options=[...list.children];
  const selected=options.findIndex(option=>option.getAttribute('aria-selected')==='true');
  let cursor=selected, prefix='', typedAt=0;
  function highlight(index) {
    options[cursor].removeAttribute('data-active');
    cursor=index;
    const option=options[cursor];
    option.setAttribute('data-active','');
    trigger.setAttribute('aria-activedescendant',option.id);
    option.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function open() {
    trigger.focus({preventScroll:true});
    const {top,bottom}=trigger.getBoundingClientRect();
    list.toggleAttribute('data-above',top>innerHeight-bottom && innerHeight-bottom<320);
    list.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    const current=options[selected];
    list.scrollTop=current.offsetTop-(list.clientHeight-current.offsetHeight)/2;
    highlight(selected);
  }
  function close() {
    list.hidden=true;
    prefix='';
    trigger.setAttribute('aria-expanded','false');
    trigger.removeAttribute('aria-activedescendant');
  }
  function commit(option) {
    close();
    if(option!==options[selected])choose(option.dataset.clip);
  }
  trigger.addEventListener('click',()=>list.hidden?open():close());
  trigger.addEventListener('blur',close);
  // Keep keyboard focus on the combobox until a click confirms the choice.
  list.addEventListener('mousedown',event=>event.preventDefault());
  list.addEventListener('click',event=>{
    const option=event.target.closest('[role="option"]');
    if(option)commit(option);
  });
  trigger.addEventListener('keydown',event=>{
    const {key}=event;
    if(event.isComposing||event.ctrlKey||event.metaKey)return;
    if(event.timeStamp-typedAt>=700)prefix='';
    if(!list.hidden && (key==='Escape'||key==='Enter'||(key===' '&&!prefix))){
      event.preventDefault();
      if(key==='Escape')close();else commit(options[cursor]);
      return;
    }
    const typing=key.length===1 && (key!==' '||prefix) && !event.altKey;
    if(!typing && !['ArrowDown','ArrowUp','Home','End'].includes(key))return;
    event.preventDefault();
    if(list.hidden)open();
    if(typing){
      prefix+=key;
      typedAt=event.timeStamp;
      const query=foldTerms(prefix);
      const match=options.findIndex(o=>foldTerms(o.textContent).includes(query));
      if(match!==-1)highlight(match);
    }else{
      prefix='';
      const next={ArrowDown:cursor+1,ArrowUp:cursor-1,Home:0,End:options.length-1};
      highlight(Math.max(0,Math.min(options.length-1,next[key])));
    }
  });
}
function dictationView(d, language) {
  const t = tFor(language), loc = textFor(language), clip = recordingFor(d.clipId);
  const player = audioPlayer(clip.media?'./'+clip.media:'./assets/listening/'+clip.id+'.mp3', loc(clip.label), `data-dictation-audio="${clip.id}"`,t);
  const result = d.feedback;
  const corrections = result && !result.correct ? `<dl class="studio-diff">${result.missing.length ? `<div><dt>${t('Listen for','Lắng nghe các từ')}</dt><dd>${english(result.missing.join(' · '))}</dd></div>` : ''}${result.extra.length ? `<div><dt>${t('Check these words in your answer','Kiểm tra các từ này trong câu của bạn')}</dt><dd>${english(result.extra.join(' · '))}</dd></div>` : ''}</dl>` : '';
  return roomHeading(t('Sentence dictation','Nghe chép câu'),t('Listen to a sentence, write it, then compare.', 'Nghe một câu, viết lại điều bạn nghe được rồi chọn “Đối chiếu”.'),'listening') + `<section class="studio-dictation">
    <div class="recording-options">
    <label>${t('Find a recording','Tìm đoạn nghe')}<input type="search" data-clip-query maxlength="80" placeholder="${t('Title or level','Tên bài hoặc trình độ')}"></label>
    <div class="studio-picker">
      <label id="recording-label" for="recording-choice">${t('Choose a recording','Chọn đoạn nghe')}</label>
      <button type="button" id="recording-choice" name="recording" data-dictation-picker role="combobox" aria-expanded="false" aria-controls="recording-list">${clip.level} · ${loc(clip.label)}</button>
      <div id="recording-list" role="listbox" aria-labelledby="recording-label" hidden>
        ${recordings.map((c,i)=>`<div role="option" id="recording-${i}" data-clip="${esc(c.id)}" aria-selected="${c.id===d.clipId}">${c.level} · ${loc(c.label)}</div>`).join('')}
      </div>
    </div>
    </div>
    ${player}
    ${result ? `<section class="studio-feedback" tabindex="-1" data-studio-feedback><h2>${result.correct ? t('The words match','Các từ đều khớp') : t('Listen again to these words','Nghe lại những từ này')}</h2><p>${t('Your version','Câu bạn viết')} · ${english(d.answer)}</p>${corrections}<p class="fineprint">${d.transcriptUsed ? t('Practised with the transcript.','Đã luyện cùng lời thoại.') : t('Written after hearing the recording.','Đã viết sau khi nghe bản ghi.')}${d.familiar?' '+t('You have practised this clip before.','Bạn đã luyện bản ghi này trước đây.'):''}</p></section>` : `<form data-form="studio-dictation" data-clip-id="${esc(clip.id)}"><div class="studio-answer-label"><label for="dictation-answer">${t('Write what you hear','Viết lại câu bạn nghe')}</label>${button('studio-repeat-clip',t('Replay','Nghe lại'),undefined,'text-button')}</div><textarea id="dictation-answer" aria-describedby="dictation-check" lang="en" rows="2" name="dictation" data-dictation-answer maxlength="320" autocomplete="off" autocapitalize="sentences" spellcheck="false" required>${esc(d.answer)}</textarea><p role="status" id="dictation-check" hidden tabindex="-1"></p><p class="fineprint">${t('Case and punctuation are optional.','Bạn có thể viết thường và bỏ qua dấu câu.')}</p><button class="primary">${t('Check my answer','Đối chiếu')}</button></form>`}
    <section class="studio-shadow">${result || d.showText ? `<h2>${t('Shadow the speaker','Nói theo người đọc')}</h2><blockquote lang="en" translate="no">${esc(clip.script)}</blockquote><p>${loc(clip.tip)} ${t('Replay, pause, and say it aloud.','Nghe lại một đoạn, nhấn tạm dừng rồi đọc theo thành tiếng.')}</p>${result ? button('studio-dictation-next',t('Next recording →','Bản ghi tiếp theo →'),undefined,'primary') : button('studio-hide-text',t('Hide the transcript','Ẩn lời thoại'))}` : button('studio-show-text',t('Read along and repeat','Xem lời và nói theo'))}</section>
    ${recordingCredits(clip,t)}
  </section>`;
}
const storyEvidence={
  'crow-and-pitcher':[0,2], 'lion-and-mouse':[2,3], 'north-wind':[1,2],
};
const fableArt={
  'crow-and-pitcher':'<path fill="#c28f65" d="M21 24h22l-3 7q17 24-7 24Q12 54 24 32z"/><path d="M42 30q16-2 9 12-3 4-8 1"/><path d="M24 44q7-4 14 0" stroke="#789f9c"/><path d="M15 52h4m26 2h6"/>',
  'lion-and-mouse':'<path d="m12 17 30 29m-23-36 30 29m-4-25L18 42m32-19L23 50" stroke="#b58b5c"/><path fill="#b6bab0" d="M23 48q7-12 20-4l10 7-13 3q-14 4-17-6z"/><circle cx="40" cy="42" r="4" fill="#d2ae9c"/><path d="M24 49Q8 59 10 45"/><circle cx="46" cy="48" r="1"/>',
  'north-wind':'<circle cx="42" cy="22" r="9" fill="#e4b15d"/><path d="M42 7v4m0 22v4m12-14h5m-27 0h-4M15 31q17-4 13 4-2 3-4 1m-13 4h15"/><path fill="#bd8164" d="m28 40 7-5 8 5 6 15-11-2-10 3-6-4z"/>',
};
function fableIllustration(id){return `<svg class="fable-art" viewBox="0 0 66 66" width="66" height="66" aria-hidden="true" focusable="false"><rect x="1" y="1" rx="12" width="64" height="64" fill="#e9e9d7"/><g fill="none" stroke="#516557" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${fableArt[id]??''}</g></svg>`;}
function storyCorrection(story,i,choice,t){
  if(choice===undefined)return '';
  const q=story.questions[i],segment=storyEvidence[story.id]?.[i],part=story.passages[segment];
  return `<div class="studio-story-answer"><p role="status"><strong>${choice===q.key?t('Correct.','Đúng rồi.'):t('Listen again.','Hãy nghe lại.')}</strong> ${english(q.why)}</p>${choice!==q.key?`<p>${t('Correct answer','Đáp án đúng')} · ${english(q.options[q.key])}</p>`:''}${part?`<figure><figcaption>${t('From the recording','Trích bản ghi')} · ${Math.floor(part[0])}–${Math.ceil(part[1])} ${t('seconds','giây')}</figcaption><blockquote lang="en" translate="no">${esc(part[2])}</blockquote>${button('studio-passage',t('Hear this passage','Nghe chính đoạn này'),segment,'text-button')}</figure>`:''}</div>`;
}
function storyMenu(language, events) {
  const t = tFor(language), loc = textFor(language);
  return roomHeading(t('Stories read aloud','Nghe kể chuyện'), t('Replay a passage or try two questions about a fable.', 'Nghe từng đoạn hoặc trả lời hai câu hỏi về truyện ngụ ngôn.'),'listening') +
    button('course-readings',t('Explore narrated picture books →','Nghe truyện tranh →'),'illustrated','scene-resume')+
    `<div class="studio-catalog fable-catalog">${narrations.map(s => `<article class="studio-card">${fableIllustration(s.id)}<div><p class="studio-meta">${s.seconds} ${t('seconds','giây')} · ${t('Narration','Giọng đọc thật')}</p><h2 lang="en">${s.title}</h2><p>${loc(s.goal)}</p>${button('studio-story',storyAnswers(events,s).size?t('Revisit story','Nghe lại truyện'):t('Open story','Mở truyện'),s.id,'text-button')}</div></article>`).join('')}</div>`;
}
function storyView(state, language, events) {
  const t = tFor(language), loc = textFor(language), story = storyFor(state.story), answers = storyAnswers(events,story);
  const player = audioPlayer('./assets/narration/'+story.id+'.mp3', story.title, 'data-studio-narration',t);
  return `${button('studio-stories','← '+t('All recorded stories','Tất cả truyện có giọng đọc'),undefined,'back-link')}<section class="studio-narration"><header><p class="studio-meta">${story.seconds} ${t('seconds','giây')} · ${esc(story.narrator)}</p><h1 lang="en">${story.title}</h1><p>${loc(story.goal)}</p></header>${player}
  <details data-disclosure="narration-${story.id}"><summary>${t('Read along & repeat a passage','Đọc theo và nhắc lại từng đoạn')}</summary>
    <ol class="studio-passages">${story.passages.map(([, ,line], i) => `<li><p lang="en" translate="no">${esc(line)}</p>${button('studio-passage',t('Play passage','Nghe đoạn')+' '+(i+1),i,'text-button')}</li>`).join('')}</ol></details>
  <details data-disclosure="story-questions-${story.id}"><summary>${t('Try the story questions','Thử câu hỏi về truyện')} (${answers.size}/${story.questions.length})</summary>
    ${story.questions.map((q,i) => {const choice=answers.get(i);return `<fieldset class="studio-questions"><legend lang="en">${i+1}. ${esc(q.prompt)}</legend><div class="studio-replies">${q.options.map((o,j) => `<button type="button" data-action="studio-story-answer" data-value="${i}-${j}" aria-pressed="${choice===j}">${english(o)}</button>`).join('')}</div>${storyCorrection(story,i,choice,t)}</fieldset>`;}).join('')}</details>
  <details class="studio-credits"><summary>${t('Recording and text credits','Nguồn bản ghi và văn bản')}</summary><p>${esc(story.narrator)}. ${esc(story.credit)} <a href="${esc(story.source)}">${t('Recording source','Nguồn ghi âm')}</a> · <a href="${esc(story.textSource)}">${t('Text source','Nguồn văn bản')}</a>${story.license?` · <a href="${story.license}">CC BY-SA 3.0</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>`:''}</p></details></section>`;
}
export function roomView({state, language, events, missions, level, activityId}) {
  const t=tFor(language), page=state.page;
  let body;
  if (page === 'dictation') body=dictationView(state.dictation,language);
  else if (page === 'conversations') body=conversationMenu(state,language,events);
  else if (page === 'dialogue') body=dialogueView(state.dialogue,language);
  else if (page === 'stories') body=storyMenu(language,events);
  else if (page === 'story') body=storyView(state,language,events);
  else body=studioView({missions,level,language,activityId});
  const mode = page === 'story' ? 'stories' : page === 'dialogue' ? 'conversations' : page;
  return `<div class="studio-room">${button('library','← '+t('Study','Học tiếng Anh'),undefined,'back-link')}${studioNavigation(t,mode)}${body}</div>`;
}
