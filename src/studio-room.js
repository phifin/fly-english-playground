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
    ['studio-conversations', t('Conversations','Hội thoại'), 'conversations'],
    ['studio-dictation', t('Dictation & shadowing','Nghe chép và nhại lại'), 'dictation'],
    ['studio-stories', t('Recorded stories','Truyện có giọng đọc'), 'stories'],
    ['studio', t('Retell a passage','Nghe và kể lại'), 'retell'],
  ];
  return `<nav class="studio-modes" aria-label="${t('Communication practice','Luyện giao tiếp')}">${sections.map(([action,label,kind]) => `<button type="button" data-action="${action}" ${page === kind ? 'aria-current="page"' : ''}>${label}</button>`).join('')}</nav>`;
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
function conversationMenu(language, events) {
  const t = tFor(language), loc = textFor(language), latest = latestDialogues(events);
  const objects = ['bowl','lamp','train','plate','bicycle','clock'];
  return roomHeading(t('English in conversation','Tiếng Anh trong hội thoại'), t('Take a role and choose what to say. The other person responds to your decision.', 'Chọn một vai và quyết định sẽ nói gì. Người đối thoại sẽ đáp lại theo lựa chọn của bạn.'),'stories') +
    `<div class="studio-catalog">${dialogues.map((s,i) => {
      const prior = latest.get(s.id);
      return `<article class="studio-card">${icon(objects[i])}<div><p class="studio-meta">${s.level} · ${s.story ? t('Nim’s story','Truyện của Nim') : loc(s.partner)}</p><h2>${loc(s.title)}</h2><p>${loc(s.goal)}</p>${button('studio-scenario', prior ? prior.complete ? t('Revisit this conversation','Xem lại hội thoại') : t('Continue conversation','Tiếp tục hội thoại') : t('Step into the scene','Bắt đầu hội thoại'), s.id, 'text-button')}</div></article>`;
    }).join('')}</div>`;
}
function dialogueView(state, language) {
  const t = tFor(language), loc = textFor(language), s = dialogueFor(state.scenarioId), path = dialoguePath(s, state.choices);
  const speaker = loc(s.partner), back = button('studio-conversations','← '+t('All conversations','Tất cả hội thoại'),undefined,'back-link');
  const props = {start:'lamp', garden:'tree', bridge:'duck', bench:'lamp', box:'duck','garden-end':'lamp','bridge-end':'duck'};
  const storyPanel = s.story ? `<div class="studio-story-panel">${guideArt(path.complete?'celebrate':'manual',{compact:true})}${icon(props[path.key])}</div>` : '';
  const exchange = path.history.map(({partner,learner}) => `<p><strong>${speaker}</strong> ${english(partner)}</p><p><strong>${t('You','Bạn')}</strong> ${english(learner)}</p>`).join('');
  const repair = path.node.choices?.[state.repair]?.response;
  return `${back}<section class="studio-dialogue"><header><p class="studio-meta">${s.level} · ${speaker}</p><h1>${loc(s.title)}</h1><p>${loc(s.goal)}</p></header>${storyPanel}
    ${exchange ? `<details class="studio-history" data-disclosure="studio-history-${s.id}"><summary>${t('Conversation so far','Hội thoại đến đây')}</summary>${exchange}</details>` : ''}
    <div class="studio-line" data-studio-turn="${path.key}" tabindex="-1"><strong>${speaker}</strong><p lang="en" translate="no">${esc(path.node.line)}</p>
    ${button('studio-say',t('Hear the line','Nghe lời thoại'),undefined,'text-button')}</div>
    ${path.complete ? `<section class="studio-wrapup"><h2>${t('What you did','Bạn đã làm được gì')}</h2><p>${loc(path.node.takeaway)}</p><div class="button-row">${button('studio-replay',t('Try a different reply','Thử một lời đáp khác'),s.id)}${button('course-unit',t('Practise related expressions','Luyện các cụm từ liên quan'),s.lesson)}</div></section>` : `<h2 class="studio-subhead">${t('Your reply','Lời đáp của bạn')}</h2>${repair ? `<blockquote role="status" class="studio-repair">${english(repair)}</blockquote>` : ''}<div class="studio-replies">${path.node.choices.map((choice,i) => button('studio-reply',english(choice.text),i)).join('')}</div>`}
  </section>`;
}
function recordingCredits(clip,t) {
  return `<details class="studio-credits"><summary>${t('Recording credits','Nguồn bản ghi')}</summary><p><a href="https://tatoeba.org/en/sentences/show/${esc(clip.id)}">Tatoeba #${esc(clip.id)}</a> · ${t('Recording','Ghi âm')} ${esc(clip.voice)} (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) · ${t('Text','Lời')} ${esc(clip.user)} (<a href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</a>)</p></details>`;
}
function audioPlayer(path, label, attr, t) {
  return `<audio controls preload="none" ${attr} aria-label="${esc(label)}" src="${esc(path)}"></audio><p data-studio-audio-error hidden role="status">${t('Audio playback was interrupted. Try the audio player or open the transcript to continue.', 'Âm thanh bị gián đoạn. Hãy thử trình phát hoặc mở lời thoại để tiếp tục.')}</p>`;
}
function dictationView(d, language) {
  const t = tFor(language), loc = textFor(language), clip = recordingFor(d.clipId);
  const player = audioPlayer('./assets/listening/'+clip.id+'.mp3', loc(clip.label), `data-dictation-audio="${clip.id}"`,t);
  const result = d.feedback;
  const corrections = result && !result.correct ? `<dl class="studio-diff">${result.missing.length ? `<div><dt>${t('Listen for','Lắng nghe các từ')}</dt><dd>${english(result.missing.join(' · '))}</dd></div>` : ''}${result.extra.length ? `<div><dt>${t('Check these words in your answer','Kiểm tra các từ này trong câu của bạn')}</dt><dd>${english(result.extra.join(' · '))}</dd></div>` : ''}</dl>` : '';
  return roomHeading(t('Listen, write, then repeat','Nghe, viết rồi nhắc lại'),t('Play a recorded sentence, then write the words you hear. You can replay it as often as you like.', 'Nghe một câu được ghi âm, rồi viết lại những từ bạn nghe được. Bạn có thể phát lại tùy ý.'),'listening') + `<section class="studio-dictation">
    <label class="studio-picker">${t('Choose a recording','Chọn bản ghi')}<select data-dictation-picker>${recordings.map(c => `<option value="${c.id}" ${c.id===d.clipId?'selected':''}>${c.level} · ${loc(c.label)}</option>`).join('')}</select></label>
    ${player}
    ${result ? `<section class="studio-feedback" tabindex="-1" data-studio-feedback><h2>${result.correct ? t('The words match','Các từ đều khớp') : t('Listen again to these words','Nghe lại những từ này')}</h2><p>${t('Your version','Câu bạn viết')} · ${english(d.answer)}</p>${corrections}<p class="fineprint">${d.transcriptUsed ? t('Practised with the transcript.','Đã luyện cùng lời thoại.') : t('Written after hearing the recording.','Đã viết sau khi nghe bản ghi.')}${d.familiar?' '+t('You have practised this clip before.','Bạn đã luyện bản ghi này trước đây.'):''}</p></section>` : `<form data-form="studio-dictation"><label>${t('Write what you hear','Viết lại câu bạn nghe')}<textarea lang="en" rows="2" name="dictation" data-dictation-answer maxlength="320" autocomplete="off" autocapitalize="sentences" spellcheck="false" required>${esc(d.answer)}</textarea></label><p class="fineprint">${t('Capital letters and punctuation are optional.','Không bắt buộc viết hoa và dùng dấu câu.')}</p><button class="primary">${t('Compare my sentence','Đối chiếu câu của tôi')}</button></form>`}
    <section class="studio-shadow">${result || d.showText ? `<h2>${t('Shadow the speaker','Nhại theo người nói')}</h2><blockquote lang="en" translate="no">${esc(clip.script)}</blockquote><p>${loc(clip.tip)} ${t('Replay, pause, and say it aloud.','Phát lại, tạm dừng rồi tự nói thành tiếng.')}</p>${result ? button('studio-dictation-next',t('Next recording →','Bản ghi tiếp theo →'),undefined,'primary') : button('studio-hide-text',t('Hide the transcript','Ẩn lời thoại'))}` : button('studio-show-text',t('Show transcript & practise shadowing','Xem lời thoại và luyện nhại theo'))}</section>
    ${recordingCredits(clip,t)}
  </section>`;
}
function storyMenu(language, events) {
  const t = tFor(language), loc = textFor(language);
  return roomHeading(t('Listen to a story','Nghe một câu chuyện'), t('Listen to a whole fable, replay a passage, or try two questions about the story.', 'Nghe trọn một truyện ngụ ngôn, nghe lại từng đoạn hoặc thử trả lời hai câu hỏi về câu chuyện.'),'listening') +
    `<div class="studio-catalog">${narrations.map(s => `<article class="studio-card"><div><p class="studio-meta">${s.seconds} ${t('seconds','giây')} · ${t('Narration','Giọng đọc thật')}</p><h2 lang="en">${s.title}</h2><p>${loc(s.goal)}</p>${button('studio-story',storyAnswers(events,s).size?t('Revisit story','Nghe lại truyện'):t('Open story','Mở truyện'),s.id,'text-button')}</div></article>`).join('')}</div>`;
}
function storyView(state, language, events) {
  const t = tFor(language), loc = textFor(language), story = storyFor(state.story), answers = storyAnswers(events,story);
  const player = audioPlayer('./assets/narration/'+story.id+'.mp3', story.title, 'data-studio-narration',t);
  return `${button('studio-stories','← '+t('All recorded stories','Tất cả truyện có giọng đọc'),undefined,'back-link')}<section class="studio-narration"><header><p class="studio-meta">${story.seconds} ${t('seconds','giây')} · ${esc(story.narrator)}</p><h1 lang="en">${story.title}</h1><p>${loc(story.goal)}</p></header>${player}
  <details data-disclosure="narration-${story.id}"><summary>${t('Read along & repeat a passage','Đọc theo và nhắc lại từng đoạn')}</summary>
    <ol class="studio-passages">${story.passages.map(([, ,line], i) => `<li><p lang="en" translate="no">${esc(line)}</p>${button('studio-passage',t('Play passage','Nghe đoạn')+' '+(i+1),i,'text-button')}</li>`).join('')}</ol></details>
  <details data-disclosure="story-questions-${story.id}"><summary>${t('Try the story questions','Thử câu hỏi về truyện')} (${answers.size}/${story.questions.length})</summary>
    ${story.questions.map((q,i) => {const choice=answers.get(i);return `<fieldset class="studio-questions"><legend lang="en">${i+1}. ${esc(q.prompt)}</legend><div class="studio-replies">${q.options.map((o,j) => `<button type="button" data-action="studio-story-answer" data-value="${i}-${j}" aria-pressed="${choice===j}">${english(o)}</button>`).join('')}</div>${choice===undefined?'':`<p role="status" class="studio-story-answer">${choice===q.key?t('Yes.','Đúng rồi.'):t('Listen again.','Hãy nghe lại.')} ${english(q.why)}</p>`}</fieldset>`;}).join('')}</details>
  <details class="studio-credits"><summary>${t('Recording and text credits','Nguồn bản ghi và văn bản')}</summary><p>${esc(story.narrator)}. ${esc(story.credit)} <a href="${esc(story.source)}">${t('Recording source','Nguồn ghi âm')}</a> · <a href="${esc(story.textSource)}">${t('Text source','Nguồn văn bản')}</a>${story.license?` · <a href="${story.license}">CC BY-SA 3.0</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>`:''}</p></details></section>`;
}
export function roomView({state, language, events, missions, level, activityId}) {
  const t=tFor(language), page=state.page;
  let body;
  if (page === 'dictation') body=dictationView(state.dictation,language);
  else if (page === 'conversations') body=conversationMenu(language,events);
  else if (page === 'dialogue') body=dialogueView(state.dialogue,language);
  else if (page === 'stories') body=storyMenu(language,events);
  else if (page === 'story') body=storyView(state,language,events);
  else body=studioView({missions,level,language,activityId});
  const mode = page === 'story' ? 'stories' : page === 'dialogue' ? 'conversations' : page;
  return `<div class="studio-room">${button('library','← '+t('Study','Học tập'),undefined,'back-link')}${studioNavigation(t,mode)}${body}</div>`;
}
