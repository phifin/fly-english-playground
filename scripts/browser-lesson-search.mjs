import {assetNames} from './browser-assets.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

export async function verifyLessonSearch({newContext,observe,ready,noError,axe,base,directory,check}){
 const context=await newContext({viewport:{width:1366,height:820},hasTouch:true,reducedMotion:'reduce',locale:'vi-VN'});
 try{
  const page=await context.newPage();observe(page);
  const at=selector=>page.locator(selector);
  const act=async name=>{await at('[data-action="'+name+'"]:visible').first().click();await ready(page);};
  const shot=id=>page.screenshot({path:fileURLToPath(new URL('release-search-'+id+'.png',directory))});
  const hits=at('.finder-menu [role=option]'),box=at('.lesson-finder input'),local=at('.exam-filters input');
  const requests=[];
  const logical=await assetNames(base);
  page.on('request',r=>{if(new URL(logical(r.url())).pathname.includes('/data/published/search/'))requests.push(logical(r.url()));});
  await page.goto(base.href);await ready(page);await act('start-traveler');
  await at('#traveler-name').fill('Mai');await at('button[value=play]').click();await ready(page);
  if(await at('[data-action=guide-skip]').isVisible())await act('guide-skip');
  await act('entry-beginner');
  if(await at('[data-action=guide-skip]').isVisible())await act('guide-skip');
  assert.equal(requests.length,0);
  const trigger=at('.open-search');
  const label=await trigger.locator('span').textContent();
  const shortcut=await trigger.locator('kbd').textContent();
  assert.equal(await page.getByRole('button',{name:label+' '+shortcut,exact:true}).count(),1);
  const hint=at('#atlas-action-tip');
  await trigger.hover();await hint.waitFor();
  assert.ok((await hint.textContent()).includes(shortcut));
  const profile=at('.account-pill');
  await profile.hover();
  await page.waitForFunction(()=>document.querySelector('#atlas-action-tip')?.textContent===document.querySelector('.account-pill').getAttribute('aria-description'));
  await hint.hover();await page.waitForTimeout(220);
  assert.ok(await hint.isVisible(),'Moving the pointer onto the text keeps it readable');
  await page.keyboard.press('Escape');await hint.waitFor({state:'detached'});
  await page.mouse.move(0,0);
  await at('.main-nav button').last().focus();await page.keyboard.press('Tab');
  assert.ok(await trigger.evaluate(b=>b===document.activeElement));
  await hint.waitFor();assert.equal(await trigger.getAttribute('aria-describedby'),'atlas-action-tip');
  await page.keyboard.press('Escape');assert.equal(await trigger.getAttribute('aria-describedby'),null);
  await act('find-lessons');
  await at('.lesson-finder [data-close]').hover();await hint.waitFor();
  assert.equal(await hint.textContent(),'Đóng tìm kiếm');
  assert.ok(await hint.evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+4,r.y+4)===el;}));
  await page.keyboard.press('Escape');await hint.waitFor({state:'detached'});
  assert.ok(await box.isVisible(),'Dismiss the hint without closing the search dialog');
  check('Pointer and keyboard hints follow modal controls, preserve focus and dismiss independently.');
  await page.setViewportSize({width:1280,height:590});
  await box.fill('z');await hits.first().waitFor();
  const list=at('.lesson-finder [role=listbox]');
  await page.mouse.move(0,0);
  await list.locator('[aria-selected=true]').waitFor();
  assert.ok(await list.evaluate(el=>[...el.children].every(row=>{
   const marked=row.matches('[aria-selected=true]');
   const filled=getComputedStyle(row).backgroundColor!=='rgba(0, 0, 0, 0)';
   return marked===filled&&(!marked||getComputedStyle(row.querySelector('strong')).textDecorationLine.includes('underline'));
  })),'Only the current suggestion has a persistent tint and an underlined title');
  await shot('scrollbar');
  await box.press('ArrowUp'); // Wrap from the first suggestion to the last.
  assert.ok(await list.evaluate(el=>{
   const last=el.lastElementChild, row=last.getBoundingClientRect(), view=el.getBoundingClientRect();
   return el.scrollTop>0&&last.matches('[aria-selected=true]')&&row.top>=view.top-1&&row.bottom<=view.bottom+1
    &&el.scrollWidth<=el.clientWidth+1;
  }),'The last suggestion is fully visible after keyboard navigation in a short window');
  await page.setViewportSize({width:1366,height:820});
  await box.fill('TOEIC part 5');await box.fill('ielts ghep tieu de');
  await hits.first().waitFor();
  assert.match(await hits.first().innerText(),/Matching headings/);
  assert.equal(await box.getAttribute('aria-activedescendant'),'lesson-hit-0');
  await shot('global');await axe('Lesson search',page);
  await box.press('Enter');await ready(page);
  assert.equal(await at('[data-exam-type-picker]').inputValue(),'headings');
  await at('[data-guide-automatic][data-guide-topic="exam-matches"]').waitFor({timeout:5000});
  await act('guide-skip');
  await act('academic-filter-clear');
  await local.fill('tfng');await hits.first().waitFor();
  assert.equal(await hits.count()<=7,true);
  assert.match(await hits.first().innerText(),/True \/ False/);
  await shot('exam');await axe('Scoped suggestions',page);
  await local.press('Escape');assert.equal(await local.inputValue(),'tfng');
  await local.fill('garden above');await hits.first().waitFor();
  await local.press('ArrowDown');await local.press('Enter');await ready(page);
  assert.equal(await at('.exam-shelf li').count(),1);
  assert.equal(await at('[data-form=academic-paper]').count(),0);
  await page.setViewportSize({width:320,height:640});
  await page.evaluate(()=>document.documentElement.style.fontSize='125%');
  assert.equal(await page.getByRole('button',{name:label,exact:true}).and(trigger).count(),1);
  await page.keyboard.press('Control+k');await box.fill('ke chuyen cuoi tuan');await hits.first().waitFor();
  await shot('mobile');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await hits.first().tap();await ready(page);await noError(page);
  assert.match(await at('main h1').first().innerText(),/Kể chuyện cuối tuần|Telling a short story/);
  await at('[data-guide-automatic][data-guide-topic="lesson-start"]').waitFor({timeout:5000});
  assert.equal(await at('.course-paper').count(),0,'A tour cannot start a practice attempt');
  await act('guide-skip');
  assert.ok(requests.every(url=>!new URL(url).search));
  assert.equal(requests.length,new Set(requests).size);
  check('Global and scoped lesson suggestions support keyboard and touch, Vietnamese prefixes, exam filters and reusable public catalogues.');
 }finally{await context.close();}
}
