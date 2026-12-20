import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

export async function verifyGuidedLearning({newContext,observe,ready,noError,axe,base,directory,check,readImportState}){
 const ctx=await newContext({viewport:{width:360,height:700},hasTouch:true,reducedMotion:'reduce'});
 const page=await ctx.newPage();observe(page);
 const shot=id=>page.screenshot({path:fileURLToPath(new URL('release-guide-'+id+'.png',directory))});
 const act=async action=>{await page.locator('[data-action="'+action+'"]:visible').first().tap();await ready(page);await noError(page);};
 const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const mark=async id=>{
  await page.locator('[data-guide-step="'+id+'"]').waitFor();
  await page.waitForFunction(()=>{
   const target=document.querySelector('[data-guide-target]')?.getBoundingClientRect();
   const shade=document.querySelector('.coach-shade')?.getBoundingClientRect();
   const bubble=document.querySelector('.coach-popover')?.getBoundingClientRect();
   return target&&shade&&bubble&&shade.width>=target.width&&shade.height>=target.height&&
    shade.x<=target.x&&shade.y<=target.y&&(bubble.bottom<=shade.y||bubble.y>=shade.bottom);
  },null,{timeout:4000});
 };
 try{
  await page.goto(base.href);await ready(page);await act('help');
  await page.locator('[data-guide-query]').waitFor();
  assert.equal(await page.locator('.user-guide-links').count(),0);
  await page.locator('main .back-link').click();await ready(page);
  await act('start-traveler');await page.locator('#traveler-name').fill('Linh');
  await page.locator('button[value=play]').tap();await ready(page);
  await act('guide-replay');await mark('basics');await shot('basics');
  await act('guide-next');await mark('placement');await act('guide-back');await mark('basics');
  for(const id of ['placement','known','pictures']){await act('guide-next');await mark(id);}
  await act('guide-complete');
  assert.equal(await page.locator('.coach-shade').count(),0);
  assert.equal(await page.locator('[data-level-setup]').count(),1);
  await act('entry-beginner');await act('guide-skip');await act('help');
  const query=page.locator('[data-guide-query]');
  await query.fill('nonexistent zzzz');await page.locator('.user-guide-empty').waitFor();
  await act('user-guide-clear');assert.equal(await query.inputValue(),'');
  await page.locator('[data-action=guidance-language][data-value=vi]').tap();await ready(page);
  await query.pressSequentially('sao luu');
  const backup=page.locator('[data-help-article=backup]');
  await backup.locator('summary').press('Enter');await backup.locator('[data-action=help-replay]').waitFor();
  await page.setViewportSize({width:320,height:640});
  await page.evaluate(()=>document.documentElement.style.fontSize='125%');
  await fits();await shot('backup-vi');await axe('Help with an open article',page);
  await backup.locator('[data-action=help-replay]').tap();await ready(page);
  await mark('study');await act('guide-next');await mark('display');
  await act('guide-next');await mark('backup');await shot('settings-vi');await page.keyboard.press('Escape');await ready(page);
  await page.goBack();await query.waitFor();assert.equal(await query.inputValue(),'sao luu');
  await backup.locator('.user-guide-answer').waitFor();
  await page.evaluate(()=>document.documentElement.style.fontSize='');
  await page.setViewportSize({width:1024,height:720});await act('user-guide-clear');
  await query.fill('tranh nao bien mat');
  const pictures=page.locator('[data-help-article=pictures]');
  await pictures.locator('summary').press('Enter');
  await pictures.locator('[data-action=little-open]').tap();await ready(page);
  await page.locator('[data-action=little-start][data-value=missing]').waitFor();
  await page.goBack();await query.waitFor();
  assert.equal(await query.inputValue(),'tranh nao bien mat');
  await pictures.locator('.user-guide-answer').waitFor();
  await query.fill('word formation');await page.locator('[data-help-article=formation] summary').click();
  await shot('formation');await page.locator('[data-help-article=formation] [data-action=academic-track]').click();await ready(page);
  const papers=page.locator('.exam-filters');
  await papers.locator('[name=query]').fill('bien doi tu loai');await papers.locator('[type=submit]').click();await ready(page);
  assert.equal(await page.locator('.exam-shelf li').count(),4);
  await act('home');await act('goals');
  const goal=page.locator('[data-form=learning-goal]');
  await goal.locator('[name=direction]').selectOption('listening');await goal.locator('[name=minutes]').selectOption('5');
  await goal.locator('.primary').click();await ready(page);
  assert.equal(await page.locator('[data-home-recommended]').getAttribute('data-action'),'studio-dictation');
  await act('library');await page.locator('.study-start [data-action=studio-dictation]').waitFor();
  await act('home');await act('goals');
  await page.setViewportSize({width:360,height:740});await page.locator('#tab-goals-reminders').tap();await ready(page);await page.locator('.home-reminder-tools summary').tap();
  const form=page.locator('[data-form=home-reminder]'),save=form.locator('[value=save]');
  await form.locator('[name=remindTime]').fill('00:00');
  const days=await form.locator('[name=weekday]').all();
  for(const day of days)await day.uncheck();
  await save.tap();await ready(page);assert.match(await form.locator('[role=status]').innerText(),/ít nhất một ngày/);
  for(const day of days)await day.check();
  await save.tap();await ready(page);await fits();await shot('schedule-vi');
  assert.match(await page.locator('[data-reminder-status]').innerText(),/00:00/);
  await axe('Enabled local reminder',page);
  await act('home');await page.locator('.plan-reminder').waitFor();await shot('due-vi');
  await act('reminder-dismiss');await page.reload();await ready(page);
  assert.equal(await page.locator('.plan-reminder').count(),0);
  assert.match(await page.locator('.study-focus').innerText(),/0\/3/);
  await act('goals');await page.locator('#tab-goals-reminders').tap();await ready(page);await page.locator('.home-reminder-tools summary').tap();
  await form.locator('[name=remindTime]').fill('17:15');await save.tap();await ready(page);
  assert.match(await page.locator('[data-reminder-status]').innerText(),/17:15/);
  await form.locator('[value=off]').click();await ready(page);
  assert.equal(await page.locator('[data-reminder-status]').innerText(),'Tắt');
  assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('atlas-home-reminder-v1:'))),false);
  const records=(await page.evaluate(readImportState)).snapshot.events;
  assert.equal(records.filter(e=>e.kind==='attempt'||e.payload?.experience==='academic-open-v1').length,0);
  check('Explained all four starting options, restored a searched Help article after a Settings tour and opened school practice without starting a paper. Five-minute listening changed both suggestions. Verified validation, display, dismissal, reload, edit and removal of a local reminder.');
 }finally{await ctx.close();}
}
