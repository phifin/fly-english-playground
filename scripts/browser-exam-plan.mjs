import {guideFrame,revealStudyAction} from './browser-study-path.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

export async function verifyExamPlan({newContext,observe,ready,noError,axe,base,directory,check}) {
  const ctx=await newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await ctx.newPage();
  observe(p);
  const control=(name,value)=>p.locator('[data-action="'+name+'"]'+(value===undefined?'':'[data-value="'+value+'"]')+':visible').first();
  const go=async(name,value)=>{await revealStudyAction(p,name,value);await control(name,value).click();await ready(p);await noError(p);};
  const skip=async()=>{await guideFrame(p);if(await control('guide-skip').isVisible())await go('guide-skip');};
  const send=async(name)=>{await p.locator('form[data-form="'+name+'"] button[type="submit"]').first().click();await ready(p);await noError(p);};
  const paper=p.locator('[data-form="academic-paper"]');
  const openTrack=async(track)=>{await go('library');await skip();await go('academic');await go('academic-track',track);};
  try {
    await p.goto(base.href);await ready(p);
    await go('discover-start','academic');await p.locator('#traveler-name').fill('Exam planner');
    await send('create-profile');await go('entry-beginner');await control('academic-track','ielts').waitFor();
    await go('guidance-language','vi');await go('academic-track','ielts');
    const plan=p.locator('[data-form="academic-plan"]');
    await go('academic-plan-edit');
    await plan.locator('[name="minutes"]').selectOption('20');
    await plan.locator('[name="examDate"]').fill('2029-05-12');
    await plan.locator('[name="target"]').fill('Find evidence in unfamiliar passages');
    await send('academic-plan');
    assert.match(await p.locator('.exam-planning').innerText(),/20 min.*2029-05-12.*Find evidence/);
    await go('academic-start','roof-v1');
    assert.equal(await p.locator('main h1').innerText(),'A garden above the library');
    assert.equal(await paper.getAttribute('lang'),'en');assert.equal(await paper.getAttribute('translate'),'no');
    assert.match(await p.locator('.academic-reading').innerText(),/West Lane Library/);
    assert.equal(await p.getByText('hơi ẩm',{exact:true}).isVisible(),false);
    await go('academic-jump','exam-questions');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'exam-questions');
    await paper.locator('input[name="q0"][value="TRUE"]').check();
    await go('academic-word-menu');await go('academic-gloss','0');await p.getByText('hơi ẩm',{exact:true}).waitFor();
    await go('academic-save-word','0');await p.getByText('Đã lưu vào Từ vựng của tôi',{exact:true}).waitFor();
    await go('academic-gloss','0');assert.equal(await p.getByText('hơi ẩm',{exact:true}).isVisible(),false);await go('academic-close-help');
    await go('home');await p.reload();await ready(p);await skip();
    await openTrack('ielts');await go('section-tab','plan');
    assert.match(await p.locator('.exam-planning').innerText(),/2029-05-12/);
    await go('academic-start','roof-v1');assert.ok(await paper.locator('input[name="q0"][value="TRUE"]').isChecked());
    await paper.locator('input[name="q1"][value="NOT GIVEN"]').check();
    await paper.locator('input[name="q2"][value="TRUE"]').check();
    await paper.locator('[name="q3"]').fill('gravel');await paper.locator('[name="q4"]').fill('meter');
    await send('academic-paper');await p.locator('.academic-review').waitFor();
    assert.match(await p.locator('.academic-heading').innerText(),/4 \/ 5/);
    assert.match(await p.locator('.academic-heading').innerText(),/Luyện có tra từ/);
    const explanation=p.locator('.exam-explanation').first();
    assert.equal(await explanation.locator('p').isVisible(),false);
    await explanation.locator('summary').click();assert.match(await explanation.locator('p').innerText(),/Tuần đầu/);
    await go('academic-track','ielts');assert.match(await p.locator('.exam-recommendation').innerText(),/Checking claims/);
    assert.notEqual(await p.locator('.exam-next [data-action="academic-start"]').getAttribute('data-value'),'roof-v1');
    await go('library');await skip();await go('course-vocabulary');
    const word=p.locator('.vocabulary-list li').filter({hasText:'damp'});
    assert.match(await word.innerText(),/A garden above the library/);assert.match(await word.locator('blockquote').innerText(),/stayed damp/);
    await openTrack('toefl');await go('academic-timed','replica-check-v1');
    assert.equal(await p.locator('main h1').innerText(),'Reading a replica');
    assert.equal(await p.locator('.exam-word-dialog,.exam-selected-word,[data-action="academic-word-menu"],.exam-explanation,[data-action="academic-save-word"]').count(),0);
    await go('academic-jump','exam-source');await p.locator('.exam-source-sheet[open] .academic-reading').waitFor();
    assert.equal(await p.locator('.exam-source-sheet[open] [data-action="academic-word-menu"]').count(),0);
    await go('academic-return-question');
    assert.match(await p.locator('.exam-condition').innerText(),/First recorded opening/);
    assert.ok(await p.locator('practice-clock').isVisible());
    await p.setViewportSize({width:1280,height:760});
    await axe('English checkpoint in Vietnamese navigation',p);
    await p.screenshot({path:fileURLToPath(new URL('release-exam-plan-checkpoint.png',directory))});
    // Submitted choices come from the stimulus-based solution sheet.
    for(const [i,letter] of Array.from('CADBCD ACB'.replaceAll(' ','')).entries()){
      await paper.locator('[name="q'+i+'"]').nth(letter.charCodeAt(0)-65).check();
    }
    for(const [i,value] of ['ate','are','orded'].entries())await paper.locator('[name="q'+(9+i)+'"]').fill(value);
    await send('academic-paper');await p.locator('.academic-review').waitFor();
    const receipt=await p.locator('.academic-heading').innerText();assert.match(receipt,/12 \/ 12/);assert.match(receipt,/Lần mở đầu tiên/);
    assert.doesNotMatch(receipt,/Làm tiếp sau khi rời bài/);
    await go('academic-track','toefl');await go('academic-timed','replica-check-v1');
    assert.match(await p.locator('.exam-condition').innerText(),/Previously opened checkpoint/);
    await p.setViewportSize({width:320,height:640});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await go('academic-track','toefl');await go('academic-start','replica-check-v1');
    assert.match(await p.locator('.exam-condition').innerText(),/answers were restored/);
    check('A mobile Vietnamese-interface learner saved an exam plan, used and saved a contextual gloss, resumed a partial paper, and received an assisted result with a fresh weakness suggestion. A 12-question timed TOEFL checkpoint withheld help, persisted its raw score and labelled a subsequent opening as familiar.');
  } finally {await ctx.close();}
}
