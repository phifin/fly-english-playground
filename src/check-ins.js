import {escapeText as esc,translate} from './learning-doors.js';
import {normalizeAnswer} from './learning.js';

const read=(text,prompt,options,key,why)=>({skill:'reading',text,prompt,options,keys:[key],why});
const use=(prompt,keys,why)=>({skill:'language',text:'',prompt,keys,why});
// Each form is a separate, reserved edition. Existing IDs keep their questions and keys.
const forms={
 'A1-a':[
  read('Tom is in the shop. His sister is at home with the cat.','Where is the cat?',['At school','At home','In the shop'],'At home','The second sentence places the cat with Tom’s sister at home.'),
  use('Complete with am, is or are. My keys ___ in the bag.',['are'],'The plural noun “keys” takes “are”.'),
  use('Write the plural of cup. There are two ___ on my desk.',['cups'],'Add -s after cup when you mean more than one.')],
 'A1-b':[
  read('Nia has a green hat. She gives her red hat to Sam.','Which hat does Sam get?',['The green hat','Both hats','The red hat'],'The red hat','Her red hat is the one Nia gives to Sam.'),
  use('Complete with am, is or are. This seat ___ free.',['is'],'This seat is one thing, so it takes is.'),
  use('Write the plural of lamp. We have three ___.',['lamps'],'Three needs a plural noun. The plural of lamp is lamps.')],
 'A2-a':[
  read('We usually meet at the pool on Fridays. This Friday it is closed. Meet outside the library at six.','Where should you go this Friday?',['The pool','The library','The café'],'The library','The last sentence gives the changed meeting place.'),
  use('Use the past form of buy. Yesterday I ___ a return ticket.',['bought'],'The past of buy is bought.'),
  use('Use the comparative form of cheap. This small bag is ___ than that one.',['cheaper'],'Use cheaper to compare the prices of two bags.')],
 'A2-b':[
  read('Your class is in Room 4 every Monday. This week the class will use Room 2 because Room 4 needs new lights.','Which room should you use this week?',['Room 4','Room 2','Either room'],'Room 2','This week signals the change from the usual room.'),
  use('Use the past form of leave. We ___ the shop at five yesterday.',['left'],'Leave has the irregular past form left.'),
  use('Use the comparative form of early. My train leaves ___ than yours.',['earlier'],'Change the final y to i before adding -er.')],
 'B1-a':[
  read('The hall may be busy after lunch. I have booked a morning slot so that you can try the piano without a queue.','Why did the writer choose the morning?',['To avoid waiting','To hear a concert','To change the lunch time'],'To avoid waiting','Without a queue gives the reason for booking the earlier slot.'),
  use('Use the past continuous of wait. We ___ for a taxi when Jo rang.',['were waiting'],'Were waiting describes the action in progress when the call came.'),
  use('Use one word. We closed the window in order ___ hear the speaker.',['to'],'In order to introduces the purpose of the action.')],
 'B1-b':[
  read('I can post the parcel myself, but the counter closes before I finish work. Would you take it there at lunchtime?','Why does the writer ask for help?',['The parcel is too heavy','They need more stamps','Their working hours overlap with the opening hours'],'Their working hours overlap with the opening hours','The counter will be closed by the time the writer is free.'),
  use('Use the past continuous of cross. Mina ___ the bridge when it began to rain.',['was crossing'],'Was crossing sets the background for the start of the rain.'),
  use('Complete the purpose phrase with one word. The map folds up so as ___ fit in a pocket.',['to'],'So as to is followed by the base form of the verb.')],
 'B2-a':[
  read('Twenty riders volunteered to try a new cycle route. Sixteen said it felt safer. Riders who avoided the route were not interviewed.','Which conclusion does the survey support?',['Every local rider prefers the route','Most volunteers said the route felt safer','Accidents have fallen'],'Most volunteers said the route felt safer','The sample contains volunteers and records their impressions. It provides no accident counts.'),
  use('Complete the past counterfactual using miss. If the gate had stayed shut, our van would ___ the ferry.',['have missed'],'Would have missed describes an unreal past result.'),
  use('Report the words using the past continuous. On Monday Lee said, “I am checking the figures.” Lee said he ___ the figures at the time.',['was checking'],'The reported present continuous shifts to the past continuous here.')],
 'B2-b':[
  read('After a longer lunch break was introduced, fewer orders were returned. The shop also changed suppliers that week.','What can the manager reasonably say?',['The break caused the fall','The supplier caused the fall','The figures alone cannot isolate the cause'],'The figures alone cannot isolate the cause','Both changes occurred together, so the figures do not distinguish between their effects.'),
  use('Complete the past counterfactual using arrive. With an earlier warning, we would ___ before dark.',['have arrived'],'Would have arrived places the imagined result in the past.'),
  use('Use the past continuous to report “We are updating the guide.” They said they ___ the guide at that moment.',['were updating'],'With “they”, use “were updating” to report the action in progress.')],
 'C1-a':[
  read('Only applications received after May must include a reference, except renewals submitted by existing members.','Which application needs a reference under this rule?',['A new application received in June','A renewal from an existing member in June','A new application received in May'],'A new application received in June','The June application meets the date condition and does not qualify for the renewal exception.'),
  use('Invert the subject and auxiliary. Only after the second audit ___ the team discover the omission. Use one word.',['did'],'Fronted only after triggers auxiliary–subject inversion. Discover supplies the base form.'),
  use('Use the perfect infinitive of leave. The courier is believed ___ before the alarm sounded.',['to have left'],'To have left locates the departure before the time being discussed.')],
 'C1-b':[
  read('The museum accepts loans from any school, provided the items can travel safely. Objects made of unfired clay are excluded even when packed in foam.','Which condition takes precedence for an unfired clay bowl?',['Its school of origin','The exclusion for its material','The thickness of the foam'],'The exclusion for its material','Even when preserves the exclusion under the apparently favourable packing condition.'),
  use('Use one auxiliary. Not until the figures were released ___ residents realise the scale of the change.',['did'],'Fronted not until calls for inversion. The main verb remains in the base form.'),
  use('Use the perfect infinitive of record. The observer appears ___ the change before the official notice.',['to have recorded'],'The perfect infinitive places the recording before the later point of reference.')],
 'C2-a':[
  read('The chair called the pilot “hardly a failure”. In the same breath she declined to fund a second trial until its costs could be explained.','Which reading best preserves her position?',['She gives an unqualified endorsement','She resists the negative label while withholding commitment','She denies the pilot incurred costs'],'She resists the negative label while withholding commitment','The negative evaluation is softened, while the funding condition limits the practical force of her remark.'),
  read('The report defines access as permission to enter. Its conclusion treats access as the ability to use the archive without assistance.','What undermines the inference?',['A key term changes its scope','An exception is counted twice','The report reverses the dates'],'A key term changes its scope','Permission to enter does not entail independent use. The conclusion switches meanings.'),
  use('Restore the fixed phrase with one word. The concession was narrow, to say the ___.',['least'],'To say the least suggests that the description understates the speaker’s judgment.')],
 'C2-b':[
  read('The editor praised the draft as “a quite extraordinary use of our paper budget”. Her only requested revision was to cut forty pages.','In context, what is the praise doing?',['Endorsing the paper supplier','Commending economical printing','Indirectly criticising the draft’s length'],'Indirectly criticising the draft’s length','The requested cut makes the apparent praise read as pointed criticism of the length.'),
  read('In the table, a visitor is a distinct person. In the final paragraph, every entrance counts as a visitor, including repeat entrances.','Why is the comparison unstable?',['The table omits opening hours','The unit being counted has changed','Repeat visits cancel first visits'],'The unit being counted has changed','The first count measures people. The second measures entrances, which can include one person several times.'),
  use('Complete the fixed expression with one word. Her endorsement was qualified, to put it ___.',['mildly'],'To put it mildly signals that the speaker has chosen a restrained description.')]
};
// The assessment remains three questions long. Keep the earlier stimulus,
// distractors, wording and marking for old sessions, including unfinished work.
const revisions={
 'C1-a':[
  read('All applications received after May require a reference. Renewals from existing members are exempt. Applications received by the end of May need no reference.',
   'Which application needs a reference under this rule?',forms['C1-a'][0].options,'A new application received in June',
   'June falls after May. A new application is outside the renewal exemption. The earlier deadline rules out the May application.'),
  use('Invert the subject and auxiliary, keeping the simple past. The team discovered the omission only after the second audit. Only after the second audit ___ the team discover the omission. Use one word.',['did'],
   'The opening restriction calls for inversion. The auxiliary carries the past tense of “discovered”, leaving “discover” in its base form.'),
  forms['C1-a'][2]],
 'C1-b':[
  forms['C1-b'][0],
  use('Rewrite in the simple past using one auxiliary. Residents realised the scale of the change when the figures were released. Not until the figures were released ___ residents realise the scale of the change.',['did'],
   'Keep the past tense of “realised”. After “not until”, put the past auxiliary before “residents” and use the base form “realise”.'),
  forms['C1-b'][2]],
 'C2-a':[
  ...forms['C2-a'].slice(0,2),
  use('The writer considers “narrow” an understatement. Restore the one-word ending of the idiom. The concession was narrow, to say the ___.',['least'],
   '“To say the least” signals that even the word “narrow” may understate how little was conceded.')],
 'C2-b':[
  ...forms['C2-b'].slice(0,2),
  use('Use the adverb formed from “mild” to signal deliberate understatement. Her endorsement was qualified, to put it ___.',['mildly'],
   '“To put it mildly” signals restrained wording. The writer suggests the endorsement came with more reservations than “qualified” conveys.')]
};
const edition=(name,items,version)=>({id:name+'-v'+version,level:name.slice(0,2),items});
export const checkEditions=new Map(),checkForms=new Map();
for(const [name,items] of Object.entries(forms)){
 const prior=edition(name,items,1);
 checkEditions.set(prior.id,prior);
 const current=revisions[name]?edition(name,revisions[name],2):prior;
 checkEditions.set(current.id,current);
 checkForms.set(current.id,current);
}
const family=id=>id.replace(/-v\d+$/,'');
const currentForm=form=>checkForms.get(family(form.id)+'-v2')??form;
export function checkHistory(events){
 const sessions=new Map(),seen=new Set();
 for(const e of events.filter(e=>e.payload?.experience==='personal-check-v1').sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))){
  const p=e.payload,form=checkEditions.get(p.form);
  if(!form||e.kind!=='mission'||typeof p.session!=='string'||p.session.length>80||!p.session)continue;
  if(p.phase==='open'&&!sessions.has(p.session)){
   sessions.set(p.session,{session:p.session,form,familiar:seen.has(form.id),answers:[],at:e.at,done:false});seen.add(form.id);seen.add(currentForm(form).id);continue;
  }
  const row=sessions.get(p.session);
  if(!row||row.done||row.form!==form||!Array.isArray(p.answers)||p.answers.length!==form.items.length)continue;
  if(!p.answers.every((a,i)=>typeof a==='string'&&a.trim()&&a.length<=160&&(!form.items[i].options||form.items[i].options.includes(a))))continue;
  if(p.phase==='finish'){row.answers=p.answers;row.correct=form.items.map((q,i)=>q.keys.some(k=>normalizeAnswer(k)===normalizeAnswer(p.answers[i])));row.done=true;row.at=e.at;}
 }
 for(const e of events.filter(e=>e.kind==='draft'&&e.payload?.experience==='personal-check-draft-v1').sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))){
  const p=e.payload,row=sessions.get(p.session);if(!row||row.done||row.form.id!==p.form||p.activityId!=='personal-check:'+p.session)continue;
  if(Array.isArray(p.answers)&&p.answers.length===row.form.items.length&&p.answers.every(a=>typeof a==='string'&&a.length<=160))row.answers=p.answers;
 }
 return {sessions,seen};
}
export function nextCheck(history,level){
 const forms=[...checkForms.values()].filter(f=>f.level===level);
 const active=[...history.sessions.values()].filter(r=>r.form.level===level&&!r.done).at(-1);
 const last=[...history.sessions.values()].filter(r=>r.form.level===level&&r.done).at(-1);
 return {active,form:active?.form??forms.find(f=>!history.seen.has(f.id))??forms.find(f=>!last||family(f.id)!==family(last.form.id))};
}
export function checkView({events,level,language,session}){
 const t=translate(language),history=checkHistory(events),row=history.sessions.get(session),next=nextCheck(history,level);
 const back='<button class="back-link" data-action="journal">← '+t('Progress','Tiến bộ')+'</button>';
 const records=[...history.sessions.values()].filter(r=>r.done).sort((a,b)=>b.at.localeCompare(a.at));
 const score=r=>r.correct.filter(Boolean).length+' / '+r.correct.length;
 const condition=r=>r.familiar?t('Previously opened','Đã từng mở'):t('First recorded exposure','Lần đầu gặp trong ứng dụng');
 if(!row)return '<section class="companion-page">'+back+'<h1>'+t('Reading & language check-in','Kiểm tra đọc và dùng tiếng Anh')+'</h1><p>'+t('Try three questions at your chosen level. You can pause and come back. Explanations appear after you finish.','Thử làm ba câu ở trình độ bạn đã chọn. Bạn có thể dừng và quay lại làm tiếp. Làm xong cả ba câu, bạn sẽ thấy lời giải.')+'</p><button class="primary" data-action="check-start">'+(next.active?t('Continue my check-in','Làm tiếp bài kiểm tra'):history.seen.has(next.form.id)?t('Practise a familiar check-in','Ôn lại bài kiểm tra đã gặp'):t('Start a fresh check-in','Bắt đầu bài kiểm tra mới'))+' · '+esc(level)+'</button><h2>'+t('Past check-ins','Các bài kiểm tra đã làm')+'</h2>'+(records.length?records.map(r=>'<button data-action="check-record" data-id="'+esc(r.session)+'">'+esc(r.form.level)+' · '+score(r)+' · '+condition(r)+' · '+new Date(r.at).toLocaleDateString(language)+'</button>').join(''):'<p>'+t('Your results will appear here.','Kết quả của bạn sẽ hiện ở đây.')+'</p>')+'</section>';
 // Old drafts can continue with the clarified directions. Every answer
 // option and key is identical, and the original score remains reproducible.
 const archived=!checkForms.has(row.form.id);
 const items=row.done?row.form.items:currentForm(row.form).items;
 const notice=archived?'<p>'+t('Earlier edition. The original key still applies. Some prompts have since been clarified.','Một số câu hỏi đã được viết lại cho dễ hiểu hơn. Bài đã lưu vẫn dùng đáp án của phiên bản bạn từng làm.')+'</p>':'';
 if(row.done)return '<section class="companion-page">'+back+'<h1>'+t('Your check-in','Bài kiểm tra của bạn')+' · '+score(row)+'</h1><p>'+row.form.level+' · '+condition(row)+'</p>'+notice+'<ol class="evidence-list" lang="en">'+items.map((q,i)=>'<li><strong>'+esc(q.prompt)+'</strong>'+(q.text?'<blockquote>'+esc(q.text)+'</blockquote>':'')+'<p>'+t('Your answer','Bạn trả lời')+' · '+esc(row.answers[i])+' '+(row.correct[i]?'✓':'')+'</p>'+(!row.correct[i]?'<p>'+esc(q.keys[0])+'</p>':'')+'<p>'+esc(q.why)+'</p>'+(archived&&q!==currentForm(row.form).items[i]?'<p>'+t('Clarified wording','Cách diễn đạt mới')+' · '+esc(currentForm(row.form).items[i].text||currentForm(row.form).items[i].prompt)+'</p>':'')+'</li>').join('')+'</ol><button data-action="check-ins">'+t('Check-in history','Lịch sử kiểm tra')+'</button></section>';
 return '<section class="companion-page">'+back+'<h1>'+row.form.level+' · '+t('Reading & language check-in','Kiểm tra đọc và dùng tiếng Anh')+'</h1>'+notice+'<form data-form="personal-check" class="course-paper">'+items.map((q,i)=>'<fieldset><legend lang="en">'+(i+1)+'. '+esc(q.prompt)+'</legend>'+(q.text?'<p lang="en">'+esc(q.text)+'</p>':'')+(q.options?q.options.map(o=>'<label><input type="radio" required name="q'+i+'" value="'+esc(o)+'" '+(row.answers[i]===o?'checked':'')+'><span lang="en">'+esc(o)+'</span></label>').join(''):'<label>'+t('Your answer','Trả lời')+'<input name="q'+i+'" lang="en" maxlength="160" required autocomplete="off" value="'+esc(row.answers[i])+'"></label>')+'</fieldset>').join('')+'<button class="primary">'+t('Finish check-in','Hoàn thành bài kiểm tra')+'</button></form></section>';
}
