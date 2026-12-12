import test from 'node:test';
import assert from 'node:assert/strict';
import {academicSets} from '../src/academic-content.js';
import {academicCorrection, sourceExcerpts} from '../src/academic-review-evidence.js';
import {reviewView, handleReviewAction} from '../src/academic-review.js';
import {academicResult, examProgress} from '../src/academic-session.js';

const paper = id => academicSets.find(s => s.id === id);
const correction = (id, number, answer) => academicCorrection(paper(id), number - 1, answer);
const completed = c => c.model ? c.model.before + c.model.insert + c.model.after :
  c.excerpts.flatMap(q => q.parts.map(p => p.text)).join('');

test('every published question has an exact original source or a completed example after submission', () => {
  for (const set of academicSets) {
    set.items.forEach((q,i) => {
      const c = academicCorrection(set,i);
      const label = set.id + ' question ' + (i + 1);
      assert.ok(c.model?.insert || c.excerpts.length, label);
      for (const quote of c.excerpts) {
        assert.ok(quote.text.length >= 10 && set.docs[quote.doc].includes(quote.text), label + ' source');
      }
      if (c.kind === 'filledSource') {
        assert.equal(c.excerpts.flatMap(q => q.parts).filter(p => p.focus).length, 1, label);
        assert.doesNotMatch(completed(c), /_|\[\d+\]/, label);
      }
      if (c.model) {
        assert.equal(typeof c.model.after, 'string', label);
        assert.doesNotMatch(completed(c), /___| → |Give the (noun|adjective)|Choose the verb meaning/, label);
      }
      if (q.skill === 'form') assert.ok(c.wordRole, label + ' word class');
      if (q.skill === 'syntax') assert.equal(c.kind, 'transformation', label);
      if (q.keys[0] === 'NOT GIVEN') assert.equal(c.kind, 'unstated', label);
    });
  }
});

test('reading corrections distinguish contradictions, the limits of a text, headings and inferences', () => {
  const roof = paper('roof-v1');
  assert.deepEqual(sourceExcerpts(roof,0).map(q => q.text), [
    'For the first week, staff continued to water all the beds together.',
    'In the second week, staff used the readings to decide which beds to water.'
  ]);
  const unknown = correction('roof-v1',2);
  assert.equal(unknown.kind,'unstated');
  assert.match(unknown.excerpts[0].text,/buried two sensors/);
  assert.doesNotMatch(unknown.excerpts[0].text,/supplier/);
  assert.match(roof.items[1].why[0],/no supplier information/);
  const heading = correction('repair-index-v1',8);
  assert.equal(heading.kind,'heading');
  assert.match(heading.excerpts.map(x=>x.text).join(' '),/how long.*planning purchases.*rank volunteers/s);
  assert.match(correction('field-sketch-v1',5).excerpts[0].text,/angle can hide the gap/);
  const linked = correction('translation-order-v1',1);
  assert.equal(linked.kind,'documents');
  assert.deepEqual(linked.excerpts.map(q => q.doc),[0,1,2]);
  assert.deepEqual(linked.excerpts.map(q => q.text),[
    'Standard return: Monday 16 March at 4 p.m.', 'Please proceed with the standard return.',
    'I can still meet the return time you selected yesterday, at the original price.'
  ]);
  assert.deepEqual(correction('print-room-check-v1',9).excerpts.map(q=>q.text),[
    'Folded programmes are packed in bundles of 25.',
    'A bicycle delivery can carry up to six bundles in one trip and costs £5 per trip.',
    'Please send 125 programmes to the side entrance of Hart Hall between two and three on Wednesday.'
  ]);
});

test('language corrections show the whole structure, retain accepted alternatives and fill neighbouring gaps', () => {
  assert.equal(completed(correction('rewrites-v1',2)),'Scarcely had the meeting begun when the alarm sounded.');
  assert.equal(completed(correction('school-recast-v1',3)),'Little did we know at the time that the note would settle the dispute.');
  assert.equal(correction('school-derivation-v1',4).wordRole,'noun');
  assert.equal(completed(correction('school-editor-v1',7)),'The hall, whose doors face the river, is closed.');
  assert.equal(completed(correction('school-journal-check-v1',14)),
    'They used that passage instead, taking care lest the change be mistaken for a change of opinion.');
  const acceptable = correction('school-connectors-v1',1,'  WHEREAS  ');
  assert.equal(acceptable.excerpts[0].parts.find(p=>p.focus).text,'whereas');
  const spelling = correction('map-letters-v1',2);
  assert.equal(spelling.excerpts[0].parts.find(p=>p.focus).text,'priority');
  assert.match(completed(spelling),/priority to roads, while small symbols/);
  assert.match(completed(correction('replica-check-v1',12)),/is recorded on a fresh line/);
});

test('answer filters are attached to an individual historical result and do not change learning evidence', () => {
  const set = paper('roof-v1'), answers = ['TRUE','FALSE','TRUE','gravel','meter'];
  const event = {id:'saved-first',at:'2026-11-01',kind:'mission',payload:{experience:'academic-practice-v1',setId:set.id,answers}};
  const earlier = {...event,id:'prior',at:'2026-10-01'};
  const progress = examProgress([earlier,event]), record = progress.history[0];
  const state = {record:record.id};
  const options = {conditions:()=> 'Historical conditions',elapsedLabel:()=>'',source:()=> 'Original paper',progress,state};
  const render = r => reviewView(r,en=>en,options);
  assert.match(render(record),/What contradicts the claim/);
  assert.match(render(record),/What remains unknown/);
  assert.match(render(record),/Earlier attempts with a miss/);
  state.reviewQuestion = 3;
  assert.match(render(record),/data-question="4">\s*<details class="correction-detail" open>/);
  for (const invalid of [-1, 5, '2']) {
    state.reviewQuestion = invalid;
    assert.match(render(record),/data-question="1">\s*<details class="correction-detail" open>/);
  }
  assert.equal(handleReviewAction(state,'academic-review-filter','mistakes'),true);
  assert.equal((render(record).match(/data-correction="/g)??[]).length,2);
  assert.equal((render(progress.history[1]).match(/data-correction="/g)??[]).length,5);
  assert.equal(handleReviewAction(state,'academic-review-filter','unknown'),false);
  assert.equal(handleReviewAction(state,'academic-submit','all'),false);
  assert.deepEqual(record.result,academicResult(event.payload));
  // Keep incomplete drafts out of historical scores. The presenter also has an explicit
  // unanswered state should a future graded format accept intentionally skipped answers.
  assert.equal(academicResult({...event.payload,answers:['',...answers.slice(1)]}),null);
  const withBlank = {...record,result:{...record.result,answers:['',...answers.slice(1)]}};
  assert.match(render(withBlank),/data-correction="unanswered"/);
  assert.match(render(withBlank),/No answer entered/);
});

// These editorial anchors are the facts a reader needs to see for each reading item.
// Separating them from sentence locations catches a shifted range that still points
// to valid English elsewhere in the paper. An array requires all the named facts.
const anchors = {
  'roof-v1': [['first week','second week'],'side by side',['fewer watering trips','no meter'],'pocket of gravel','fit a meter'],
  'labels-v1': ['same size','could not distinguish','after leaving the room',['above the explanation','at the end'],'one feature'],
  'courier-v1': ['outgoing parcels','blank labels',['3:30 p.m.','3:15 p.m.','next weekday'],'heavier than 12 kg'],
  'training-v1': ['take my place',['Elm Room','whole day'],['bring the printed checklist','given Rowan the checklist'],'stays in Willow Room',['before Wednesday noon','Tuesday','Rowan Lee']],
  'tide-clock-v1': ['set the hand',['loaded boat','empty boat'],'On windy days','more space to disruption','after a photograph','pole marked','each morning in a notebook','removed the boarding plank','hidden the judgement'],
  'repair-index-v1': ['figure that fits on a poster','Neither entry is inaccurate',['successful repair','one failure'],'when planning purchases','Nobody would have to write','owners might overestimate',['successful repair','one failure','Neither entry'],['tables were occupied','rank volunteers'],['one thing','on a later visit']],
  'shade-route-v1': ['only briefly',['bus','awning','later walk'],['identical totals','long open square'],'spoken description',['covered every street','incomplete'],'measuring wheel','bus blocked','longest unshaded stretch','carries a date'],
  'archive-silence-v1': ['blank page meant fine weather','full list of names','replacement for a broken instrument','ridge that did not protect the school','another dated record',['held the pen','school holidays'],['one obstacle','every unexplained blank'],'plausible','difference between an observation and a later inference'],
  'depot-visit-v1': ['four vests',['ten minutes before','2:30 p.m.'],['west gate','cycle'],['outdoor displays','in the yard'],'own shoes'],
  'translation-order-v1': [['Monday 16 March at 4 p.m.','standard return','time you selected'],['after work begins','8:50','began at nine'],'email address',['£240','standard return','original price'],['no printing requested','print copies ourselves']],
  'campus-notices-v1': ['Room 14','return to the usual room','offer it to someone','catch up after the talk',['receipt','photo identification'],'cannot be used to borrow books'],
  'student-exchanges-v1': ['small coins','same amount in notes','order of the experiment','key beside the graph','move back afterwards','dates you need'],
  'field-sketch-v1': [['consciously noticing','strongest record'],'curve changes direction',['omit','exaggerate'],'states what has been exaggerated','angle can hide','include a sketch'],
  'street-names-v1': [['a question to investigate','without a date','a record was meant to do'],'deed from 1850','do not establish who proposed','weight to give its silence',['survey of drains','delivery directory'],['1840','residents did not already use one']],
  'school-argument-v1': ['change of label',['renew a textbook','one enthusiastic reader'],['frequently borrowed','former'],['different piece of evidence','hardly a perfect one'],'admire a difficult book','need not be flawless','disagreement between them',['most valued','both sets of findings']],
  'canal-tiles-check-v1': [['awning','separate the effects'],'same pale finish','each morning',['amount left','did not disappear'],['east end first','different stands'],['coating','no longer held much liquid'],['in contact with the tiles','moving air'],'amount left on the two surfaces was the same','identical stands','cable lying across a groove','assess grip',['before water was added','After watering'],['smaller','distribution'],['same water-retention test','preserve the feature']],
  'school-journal-check-v1': ['misrepresent the scene','anticipate a betrayal','one loss was preferable',['sounded doubtful','one loss was preferable'],'judgement behind it was easy'],
  'print-room-check-v1': [null,null,null,null,null,null,null,['collect the programmes','van'],['25','six bundles','£5','125 programmes'],'side entrance of Hart Hall',['noon on the working day before','Tuesday, 10:15','Wednesday evening'],['confirming a time','let me know']],
  'replica-check-v1': [['six drawing boards','another board free'],'leave bags in the lockers','names for the next one',['no indication of its size','cannot identify'],'clips that do not touch the holes','uneven wear',['label the object','uneven wear'],['evidence of contact','open what was attached'],['insufficient to establish','new observation']],
};
test('quoted reading evidence includes the independently identified facts for each published reading question', () => {
  for (const set of academicSets) {
    set.items.forEach((item,i) => {
      const c = academicCorrection(set,i);
      if (!c.excerpts.length || c.kind === 'filledSource') return;
      if (set.sources && item.skill === 'evidence') {
        assert.equal(c.excerpts[0].text,set.docs[item.doc]);
        return;
      }
      const required = item.anchor ?? anchors[set.id]?.[i];
      assert.ok(required, set.id + ' question ' + (i+1) + ' needs reviewed anchors');
      const cited = c.excerpts.map(q=>q.text.toLowerCase()).join('\n');
      for (const phrase of [required].flat()) {
        assert.ok(cited.includes(phrase.toLowerCase()),set.id + ' question ' + (i+1) + ' must include ' + phrase);
      }
    });
  }
});
