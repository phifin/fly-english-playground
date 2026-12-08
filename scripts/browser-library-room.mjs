import {revealStudyAction} from './browser-study-path.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {courseUnit} from '../src/course.js';

export async function verifyLibraryRoom({newContext, observe, ready, noError, axe, base, directory, check}) {
  const context = await newContext({viewport:{width:390,height:844},hasTouch:true});
  const page = await context.newPage();
  observe(page);
  const button = (name,value) => page.locator('[data-action="'+name+'"]'+(value === undefined ? '' : '[data-value="'+value+'"]')+':visible').first();
  const act = async (name,value) => {await revealStudyAction(page,name,value);await button(name,value).click();await ready(page);await noError(page);};
  const submit = async name => {await page.locator('[data-form="'+name+'"] button:not([type="button"])').first().click();await ready(page);await noError(page);};
  const skip = async () => {if(await button('guide-skip').isVisible())await act('guide-skip');};
  const shot = name => page.screenshot({path:fileURLToPath(new URL('release-library-'+name+'.png',directory))});
  try {
    await page.goto(base.href);await ready(page);
    await act('start-traveler');
    await page.locator('#traveler-name').fill('Returning reader');await submit('create-profile');
    await act('entry-beginner');await skip();
    await act('home');await skip();await act('course-readings');
    assert.equal(await page.locator('.reading-shelf article').count(),6);
    await button('studio-stories').waitFor();await button('course-listening').waitFor();
    for(const width of [320,820,1512]){
      await page.setViewportSize({width,height:900});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
    await shot('shelf-desktop');
    await act('course-shelf-band','advanced');assert.equal(await page.locator('.reading-shelf article').count(),2);
    await act('course-shelf-band','all');
    await page.setViewportSize({width:390,height:844});
    await act('course-book','red-box-v1');
    const word=button('course-read-gloss','box');
    await word.scrollIntoViewIfNeeded();
    const wordTop=await word.evaluate(el=>el.getBoundingClientRect().top);
    await act('course-read-gloss','box');await act('course-save-word','gloss');
    assert.equal(await page.locator('.reading-gloss').evaluate(el=>el.previousElementSibling?.querySelector('.reading-word[aria-expanded="true"]')?.textContent),'box');
    assert.equal(await button('course-save-word','gloss').isDisabled(),true);
    await act('course-gloss-close');
    assert.equal(await button('course-read-gloss','box').evaluate(el=>el===document.activeElement),true);
    assert.ok(Math.abs(await word.evaluate(el=>el.getBoundingClientRect().top)-wordTop)<3,'Closing the definition restores the original reading line');
    await act('course-read-turn','1');
    await act('guidance-language','vi');
    assert.match(await page.locator('.reader-prose').innerText(),/black nose/);
    await axe('Vietnamese UI with English story and inline word help',page);
    await shot('reader-mobile');await act('home');await page.reload();await ready(page);
    await act('course-resume-reading');
    assert.equal(await page.locator('h1').innerText(),'A little nose');
    await act('course-read-turn','2');await act('course-read-finish');await act('course-read-check');
    const paper=page.locator('[data-form="reading-check"]');
    await paper.locator('[name="check-0"]').nth(1).check();
    await paper.locator('[name="check-1"]').nth(1).check();await submit('reading-check');
    assert.equal(await page.locator('.academic-review li strong').allTextContents().then(labels=>labels.filter(x=>x==='Đúng').length),1);
    await act('course-book-corrections','misses');
    const missed=page.locator('.academic-review li');assert.equal(await missed.count(),1);
    assert.match(await missed.locator('blockquote').innerText(),/black nose comes out of a hole/);
    assert.match(await missed.locator('dl').innerText(),/A red scarf[\s\S]*A black nose/);
    await missed.locator('summary').click();assert.match(await missed.locator('details[open]').innerText(),/Mai comes to the door/);
    await shot('reading-evidence-vi');
    await act('home');await page.reload();await ready(page);await act('course-readings');
    await act('course-read-result','red-box-v1');
    assert.equal(await page.locator('.academic-review li strong').allTextContents().then(labels=>labels.filter(x=>x==='Đúng').length),1);
    await act('library');await skip();await act('course-words');
    await page.locator('[data-form="word-search"] [name="query"]').fill('rabbit');await submit('word-search');
    await act('course-save-word','reference:0');await act('course-vocabulary');
    assert.equal(await page.locator('.vocabulary-list>li').count(),2);
    assert.match(await page.locator('.vocabulary-list').innerText(),/The Red Box/);
    await act('course-word-round');
    await page.locator('[data-form="word-recall"] input').fill('box');await submit('word-recall');
    assert.match(await page.locator('.word-feedback h2').innerText(),/nhớ đúng/i);
    await act('course-word-next');await act('course-word-show');
    assert.match(await page.locator('.word-feedback').innerText(),/rabbit/i);
    await act('course-word-next');await act('course-vocabulary');
    assert.match(await page.locator('.vocabulary-list>li').filter({hasText:'rabbit'}).innerText(),/trong 0 ngày/);
    await axe('Personal vocabulary on mobile with saved story and dictionary senses',page);
    await act('library');await skip();await act('course-grammar');await act('course-grammar-band','B1');
    const unit=courseUnit('course-b1-enquiries-v1');
    await act('course-note',unit.id);
    assert.match(await page.locator('.grammar-pattern').innerText(),/Could you tell me/);
    await act('course-note-practice',unit.id);
    const form=page.locator('[data-form="course-paper"]');
    async function answer(index) {
      const item=unit.items[index],controls=form.locator('[name="course-'+index+'"]');
      if(item.options)await controls.nth(item.options.indexOf(item.keys[0])).check();else await controls.fill(item.keys[0]);
    }
    await answer(0);await act('home');await page.reload();await ready(page);
    await act('course-resume',unit.id);
    const first=form.locator('[name="course-0"]');
    if(unit.items[0].options)assert.equal(await first.nth(unit.items[0].options.indexOf(unit.items[0].keys[0])).isChecked(),true);
    else assert.equal(await first.inputValue(),unit.items[0].keys[0]);
    for(let i=1;i<unit.items.length;i++)await answer(i);
    await submit('course-paper');assert.equal(await page.locator('.academic-review li').count(),unit.items.length);
    assert.match(await page.locator('.academic-heading').innerText(),/hỗ trợ/);
    check('A guest resumed an English reader, saved contextual and dictionary words, answered two comprehension questions, reopened the result after reload, reviewed saved words with and without a reveal, and resumed and submitted a grammar lesson.');
  } finally {
    await context.close();
  }
}
