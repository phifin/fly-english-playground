import {verifyOfflineResume} from './browser-offline-resume.mjs';
import {guideFrame,revealStudyAction} from './browser-study-path.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

export async function verifyCompanion({newContext,observe,ready,noError,axe,base,directory,check}){
 const context=await newContext({viewport:{width:390,height:844},hasTouch:true}),page=await context.newPage();observe(page);
 const control=(action,value)=>page.locator('[data-action="'+action+'"]'+(value===undefined?'':'[data-value="'+value+'"]')+':visible').first();
 const act=async(a,v)=>{await revealStudyAction(page,a,v);await control(a,v).click();await ready(page);await noError(page);};
 const skip=async()=>{await guideFrame(page);if(await page.locator('.coach-popover').count())await act('guide-skip');};
 const send=async(name)=>{await page.locator('form[data-form="'+name+'"] button:not([type="button"])').first().click();await ready(page);await noError(page);};
 try{
  await page.goto(base.href);await ready(page);
  await act('discover-start','academic');await page.locator('#traveler-name').fill('Family reader');
  await send('create-profile');await act('entry-beginner');await control('academic-track','ielts').waitFor();
  await act('home');await skip();await act('goals');
  await page.locator('[name="direction"]').selectOption('listening');await page.locator('[name="minutes"]').selectOption('15');
  await send('learning-goal');assert.equal(await page.locator('[data-home-recommended]').getAttribute('data-action'),'studio-stories');
  await page.reload();await ready(page);assert.equal(await page.locator('[data-home-recommended]').getAttribute('data-action'),'studio-stories');
  await act('goals');await page.locator('[name="direction"]').selectOption('practice');await page.locator('[name="minutes"]').selectOption('5');
  await act('section-tab','reminders');await skip();await page.locator('details:has([data-form="study-reminder"]) summary').click();
  const download=page.waitForEvent('download');await send('study-reminder');assert.equal((await download).suggestedFilename(),'atlas-study.ics');
  await act('section-tab','goal');await page.locator('[name="trackTime"]').check();await send('learning-goal');
  for(const [width,height] of [[2560,1440],[1280,530],[820,1180],[390,844],[320,740]]){
   await page.setViewportSize({width,height});
   for(const route of ['home','library']){
    await act(route);await skip();
    const layout=await page.evaluate(()=>({body:document.body.getBoundingClientRect().height,view:innerHeight,width:document.documentElement.scrollWidth,viewport:innerWidth,bg:getComputedStyle(document.body).backgroundColor,root:getComputedStyle(document.documentElement).backgroundColor}));
    assert.ok(layout.body>=layout.view&&layout.width<=layout.viewport+1);assert.equal(layout.bg,layout.root);
   }
  }
  await page.setViewportSize({width:390,height:844});await act('guidance-language','vi');await act('journal');await skip();
  assert.equal(await page.locator('[data-day-lessons]').innerText(),'0');
  await act('check-ins');await act('check-start');await skip();let paper=page.locator('[data-form="personal-check"]');
  await paper.locator('input[value="At home"]').check();
  // Observe a real interval between interactions with the opt-in foreground clock.
  await page.waitForTimeout(1100);await paper.locator('[name="q1"]').pressSequentially('is');
  await act('home');
  assert.match(await page.locator('.today-totals').innerText(),/[1-9]\d* (giây|phút)/);
  await page.reload();await ready(page);await act('daily-progress');
  assert.equal(await page.locator('.week-strip .studied').count(),0,'A saved draft is not a completed activity');
  assert.match(await page.locator('[data-study-time]').innerText(),/dưới một phút|\d+ phút/);
  await act('check-ins');await act('check-start');
  assert.ok(await paper.locator('input[value="At home"]').isChecked());assert.equal(await paper.locator('[name="q1"]').inputValue(),'is');
  await paper.locator('[name="q2"]').fill('cups');await send('personal-check');
  assert.match(await page.locator('h1').innerText(),/2 \/ 3/);
  assert.match(await page.locator('.evidence-list').innerText(),/plural noun “keys”/);
  await axe('Completed Vietnamese reading and language check-in',page);
  await act('home');await page.reload();await ready(page);
  const today=page.locator('.today-link');
  assert.match(await today.innerText(),/1 bài\s*3 câu/);
  await today.press('Enter');await ready(page);await skip();
  const lessons=page.locator('[data-day-lessons]');
  assert.equal(await lessons.innerText(),'1');
  assert.equal(await page.locator('[data-day-questions]').innerText(),'3');
  assert.equal(await page.locator('.week-strip .studied').count(),1);
  await page.screenshot({path:fileURLToPath(new URL('release-daily-progress.png',directory))});
  await axe('Daily study history after a real submission',page);
  await page.locator('.week-strip button').first().tap();await ready(page);
  assert.equal(await lessons.innerText(),'0');
  assert.ok(await page.locator('.week-strip button[aria-pressed=true]').evaluate(b=>b===document.activeElement));
  await act('study-week','-7');await act('study-today');
  assert.equal(await lessons.innerText(),'1');
  await act('study-clock','off');await act('home');
  await act('study-clock','on');await act('goals');
  assert.ok(await page.locator('[name="trackTime"]').isChecked());
  await act('help');await skip();
  const query=page.locator('[data-guide-query]');
  await query.fill('diem danh');
  const article=page.locator('[data-help-article=progress]');
  await article.locator('summary').click();
  await article.locator('[data-action=journal]').click();await ready(page);
  assert.equal(await lessons.innerText(),'1');
  await page.goBack();await article.locator('.user-guide-answer').waitFor();
  assert.equal(await query.inputValue(),'diem danh');
  await act('journal');
  check('Daily study separates drafts from completed work, restores the day after reload, shares the clock preference and returns to the open Help article.');
  await act('check-ins');await act('check-start');assert.match(await page.locator('[data-form="personal-check"]').innerText(),/Sam/);
  await act('home');await act('library');await skip();await page.goBack();await ready(page);await page.locator('[data-home-recommended]').waitFor();
  await act('library');await act('study-begin');await skip();
  const choice=page.locator('.choice-grid [data-action="choose"]');await choice.first().waitFor();
  const id=await page.evaluate(()=>document.querySelector('.study-steps [aria-current],.study-steps [aria-pressed=true]')?.dataset.id);
  const {wrong}=await page.evaluate(async activityId=>{
   const base=new URL('./',location.href),edition=await (await fetch(new URL('data/published/practice-edition.json',base))).json();
   const pack=await (await fetch(new URL('data/published/atlas.json',base))).json(),module=await import(new URL('src/practice-edition.js',base).href);
   const tasks=module.applyPracticeEdition(pack,edition).missions.flatMap(m=>m.activities);
   const a=tasks.find(x=>x.id===activityId)??tasks[0];return {wrong:a.options.find(o=>o.id!==a.answer).id};
  },id);
  await act('choose',wrong);await act('submit');await act('journal');await act('review');await skip();
  await act('notebook-details');await page.locator('.journal-summary [lang="en"]').first().waitFor();
  assert.ok(await page.locator('.review-list [data-action="review-item"]').count());
  await page.screenshot({path:fileURLToPath(new URL('release-companion-notebook-mobile.png',directory))});
  await act('account');await act('start-traveler');await page.locator('#traveler-name').fill('Family picture learner');
  await page.locator('.family-options>summary').click();await page.locator('[name="kind"]').selectOption('dependent');
  await page.locator('[name="guardianId"]').selectOption({label:'Family reader'});await send('create-profile');await act('entry-pictures');
  await act('account');await act('section-tab','learners');await page.locator('.learner-picker button').filter({hasText:'Family reader'}).click();await ready(page);
  await act('account');await act('guardian');assert.equal(await page.locator('[name="task"] option').count(),1);
  await act('section-tab','assignment');
  await page.locator('[data-guide-topic="assignment"][data-guide-automatic]').waitFor();
  await send('family-assignment');await act('account');await act('section-tab','learners');await page.locator('.learner-picker button').filter({hasText:'Family picture learner'}).click();await ready(page);
  assert.match(await page.locator('.assignment-note').innerText(),/Gợi ý từ người giám hộ/);
  assert.match(await today.innerText(),/0 bài\s*0 câu/);
  assert.ok(await control('study-clock','on').isVisible());
  await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.id==='atlas-view').map(a=>a.finished.catch(()=>{}))));
  await axe('Assigned picture activity on child Home',page);
  if(await page.locator('meta[name="atlas-release"]').count()){
   await verifyOfflineResume({context,page,base,directory,ready,act,check});
  }
  check('A new guest entered Exam from the welcome page, changed daily goals, resumed an interrupted check-in, reviewed a mistake and received a guardian assignment. Phone, tablet, short and tall desktop layouts passed.');
 }finally{await context.close();}
}
