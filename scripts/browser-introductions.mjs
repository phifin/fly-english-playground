import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {revealStudyAction} from './browser-study-path.mjs';

export async function verifyIntroductions({newContext,observe,ready,noError,axe,base,directory,check}){
 const ctx=await newContext({locale:'en-GB',viewport:{width:320,height:568},hasTouch:true,reducedMotion:'reduce'});
 const page=await ctx.newPage();
 observe(page);
 const at=selector=>page.locator(selector);
 const go=async(action,value)=>{
  await revealStudyAction(page,action,value);
  const arg=value?'[data-value="'+value+'"]':'';
  await at('[data-action="'+action+'"]'+arg+':visible').first().tap();
  await ready(page);await noError(page);
 };
 const automatic=at('[data-guide-automatic]');
 const expectTour=async(topic,step,shot=step)=>{
  await at('[data-guide-automatic][data-guide-topic="'+topic+'"][data-guide-step="'+step+'"]').waitFor({timeout:5000});
  await page.waitForFunction(()=>{
   const rect=s=>document.querySelector(s)?.getBoundingClientRect();
   const coach=rect('[data-guide-automatic]'),target=rect('[data-guide-target]'),shade=rect('.coach-shade');
   const controls=['[data-action=guide-skip]','[data-guide-forward]'].map(rect);
   return coach&&shade&&target&&target.top>=0&&target.bottom<=innerHeight&&shade.width>=target.width&&
    (coach.bottom<=shade.top||coach.top>=shade.bottom||coach.right<=shade.left||coach.left>=shade.right)&&
    controls.every(r=>r.top>=coach.top&&r.bottom<=coach.bottom+1&&r.left>=0&&r.right<=innerWidth+1)&&
    document.documentElement.scrollWidth<=innerWidth+1;
  },null,{timeout:4000});
  await page.screenshot({path:fileURLToPath(new URL('release-intro-'+shot+'.png',directory))});
 };
 const quiet=async()=>{
  await page.waitForTimeout(1050);
  assert.equal(await automatic.count(),0,'No first-visit tour should interrupt this visit');
 };
 try{
  await page.goto(base.href);await ready(page);
  await expectTour('welcome','begin');
  await go('start-traveler');await expectTour('new-learner','name');
  assert.ok(await at('.entry-companion').isVisible(),'Keep Nim beside the greeting on a small phone');
  await go('guide-next');await expectTour('new-learner','mode','learner-mode');
  assert.ok(await at('[data-guide-target] input[name=mode]:checked').count(),'Show the selected style with its explanation');
  await page.keyboard.press('Escape');await ready(page);
  await at('#traveler-name').fill('Minh');
  await at('button[value="play"]').tap();await ready(page);
  await expectTour('level-options','basics');
  assert.equal(await automatic.locator('[data-action=guide-skip]').innerText(),'Skip');
  await page.keyboard.press('Escape');await ready(page);
  await go('entry-beginner');await go('guide-skip');await go('guidance-language','vi');
  await go('library');await expectTour('learning','short');
  assert.equal(await automatic.locator('[data-action=guide-skip]').innerText(),'Bỏ qua');
  await axe('First visit to Study',page);
  await go('guide-next');await go('guide-back');await go('guide-skip');
  await page.reload();await ready(page);await go('library');await quiet();
  await go('guide-replay');assert.equal(await at('[data-guide-mode=tour]').count(),1);
  await go('guide-skip');
  await go('course');
  const input=at('.lesson-search input');
  await expectTour('everyday','start');
  await go('guide-next');await expectTour('everyday','topic');
  await input.tap();await input.fill('chào hỏi');await quiet();
  assert.equal(await input.inputValue(),'chào hỏi');
  assert.ok(await input.evaluate(e=>e===document.activeElement));
  await page.goBack();await at('[data-action=path-open]').first().waitFor();await ready(page);
  await page.goForward();await input.waitFor();await ready(page);await quiet();
  await go('home');await go('course');await quiet();
  await go('guide-replay');
  await go('guide-next');await at('[data-guide-topic=everyday][data-guide-step=topic]').waitFor();
  await go('guide-skip');await input.tap();await input.fill('family');
  assert.equal(await at('.coach-shade').count(),0);
  await go('course-focus','expressions');
  await input.fill('chào tạm biệt');await at('.lesson-search button[type=submit]').tap();await ready(page);
  await go('course-unit','expressions-hello-v1');await expectTour('lesson-start','examples');
  await go('guide-next');await expectTour('lesson-start','words');
  await go('guide-next');await expectTour('lesson-start','practice');
  await go('course-practise');await expectTour('lesson-questions','question');
  await go('guide-skip');
  const answer=at('.course-paper fieldset').first().locator('input').first();
  if(await answer.getAttribute('type')==='radio')await answer.check();
  else await answer.fill('Good morning');
  const saved=await answer.inputValue();
  await go('course-home');
  await go('find-lessons');await at('.lesson-finder input').fill('gap go va chao tam biet');
  await at('.finder-menu [role=option]').first().tap();await ready(page);
  await expectTour('lesson-resume','resume');
  await go('course-resume');await quiet();
  assert.equal(await answer.inputValue(),saved);
  if(await answer.getAttribute('type')==='radio')assert.ok(await answer.isChecked());
  await go('library');
  await page.evaluate(()=>document.documentElement.style.fontSize='125%');
  await go('path-open');await expectTour('path-room','path');await go('guide-skip');
  const openExamPath=async id=>{
   await go('path-area','exam');await go('path-open',id);
  };
  await openExamPath('toeic');await expectTour('path-program','mode','toeic-mode');await go('guide-skip');
  await go('path-tab','overview');
  await openExamPath('ielts');await expectTour('path-program','mode','ielts-mode');
  assert.equal(await at('.path-nav [data-action=guide-replay]').innerText(),'Xem hướng dẫn');
  await go('guide-next');await expectTour('path-program','next','ielts-next');
  await at('[data-guide-jump]').selectOption('papers');await expectTour('path-program','papers','ielts-papers');
  assert.equal(await at('.path-settings').count(),0,'Exploring a tour must not set a study plan');
  await go('guide-skip');await go('path-plan','focus');await quiet();
  await go('path-tab','overview');await openExamPath('ielts');await quiet();
  await go('guide-replay');
  await at('[data-guide-step=change]').waitFor();
  assert.ok(await at('.path-settings > summary[data-guide-target]').isVisible());
  await go('guide-skip');await go('path-tab','overview');
  // Existing learners may have a saved plan and only the old, shared tour flag.
  await page.evaluate(()=>{
   const key='atlas-page-tours-v1:'+localStorage.getItem('atlas-active-profile');
   const prefs=JSON.parse(localStorage.getItem(key));
   prefs.seen=prefs.seen.filter(s=>s!=='path-program-ielts').concat('path-program');
   localStorage.setItem(key,JSON.stringify(prefs));
  });
  await openExamPath('ielts');await expectTour('path-program','change','ielts-plan');
  assert.equal(await at('.path-settings[open]').count(),0);
  await go('guide-skip');await at('.path-settings > summary').tap();await go('path-plan','free');
  await go('guide-replay');await go('guide-next');
  assert.ok(await at('.path-next [data-action=academic-track][data-guide-target]').isVisible());
  assert.equal(await at('[data-guide-jump] option[value=papers]').count(),1);
  await go('guide-skip');await go('account');await expectTour('account','save');
  await go('guide-skip');await go('settings');
  await at('[data-auto-tours]').uncheck();
  await go('journal');await quiet();
  await go('guide-replay');await go('guide-skip');
  await go('account');await go('settings');
  assert.equal(await at('[data-auto-tours]').isChecked(),false);
  check('First visits show a bilingual spotlight from guest entry through a lesson and practice. A search finds the saved draft with its answer intact. Skip survives reload, typing and history stay quiet, paths have separate tours, and replay works with automatic tours off.');
 }finally{await ctx.close();}
}
