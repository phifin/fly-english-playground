import {chooseExamType} from './browser-exam-discovery.mjs';
import {revealStudyAction} from './browser-study-path.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

export async function verifyExamCorrections({newContext,observe,ready,noError,axe,base,directory,check}) {
  const context = await newContext({viewport:{width:1280,height:800},hasTouch:true,reducedMotion:'reduce'});
  const page = await context.newPage();
  observe(page);
  const control = (name,value) => page.locator('[data-action="'+name+'"]' +
    (value === undefined ? '' : '[data-value="'+value+'"]') + ':visible').first();
  const go = async(name,value) => {await revealStudyAction(page,name,value);await control(name,value).click();await ready(page);await noError(page);};
  const form = page.locator('[data-form="academic-paper"]');
  const submit = () => form.locator('button[type=submit]').click();
  const question = index => page.locator('.correction-list [data-question="'+index+'"]');
  async function answer(index,value) {
    const inputs = form.locator('[name="q'+index+'"]');
    if (await inputs.first().getAttribute('type') === 'radio') {
      // Exact values distinguish long choices sharing words or an initial phrase.
      const choices = await inputs.evaluateAll(nodes=>nodes.map(node=>node.value));
      assert.ok(choices.includes(value), 'Expected choice: '+value);
      await inputs.nth(choices.indexOf(value)).check();
    } else await inputs.fill(value);
  }
  const capture = name => page.screenshot({path:fileURLToPath(new URL('release-correction-'+name+'.png',directory))});
  const noOverflow = () => page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth + 1);
  const goToRoom = async track => {
    await go('library');
    if (await control('guide-skip').isVisible()) await go('guide-skip');
    await go('academic');await go('academic-track',track);
  };
  try {
    await page.goto(base.href);await ready(page);
    await go('discover-start','academic');
    await page.locator('#traveler-name').fill('Evidence reader');
    await page.locator('[data-form="create-profile"] button[type=submit]').first().click();await ready(page);
    await go('entry-beginner');
    if (await control('guide-skip').isVisible()) await go('guide-skip');
    await go('academic-track','ielts');await go('academic-start','roof-v1');
    await answer(0,'TRUE');await submit();
    assert.ok(await form.isVisible());assert.ok(await form.locator('input:invalid').count());
    assert.equal(await page.locator('.correction-room').count(),0);
    await answer(1,'FALSE');await answer(2,'TRUE');await answer(3,'gravel');await answer(4,'meter');
    await submit();await page.locator('.correction-room').waitFor();await noError(page);
    assert.match(await page.locator('.academic-heading').innerText(),/3 \/ 5/);
    assert.match(await question(1).innerText(),/What contradicts the claim/);
    assert.deepEqual(await question(1).locator('blockquote').allTextContents(),[
      'For the first week, staff continued to water all the beds together.',
      'In the second week, staff used the readings to decide which beds to water.'
    ]);
    assert.equal(await question(3).locator('details').first().getAttribute('open'),null);
    await axe('Contradictory passage evidence on saved IELTS paper',page);
    await page.evaluate(()=>scrollTo(0,0));await capture('claims-desktop');
    await go('academic-review-filter','mistakes');
    assert.equal(await page.locator('.correction-list > li').count(),2);
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.value),'mistakes');
    await question(2).locator('summary').first().focus();await page.keyboard.press('Enter');
    assert.match(await question(2).innerText(),/What remains unknown/);
    assert.match(await question(2).innerText(),/no supplier information/);
    await go('guidance-language','vi');
    assert.equal(await page.locator('.academic-heading h1').innerText(),'A garden above the library');
    await page.setViewportSize({width:390,height:740});
    const missing = question(2);
    if (!await missing.locator('details').first().evaluate(node=>node.open)) await missing.locator('summary').first().tap();
    await missing.scrollIntoViewIfNeeded();
    assert.match(await missing.innerText(),/Điều chưa được nêu/);
    assert.equal(await missing.locator('.exam-explanation p').isVisible(),false);
    await missing.locator('.exam-explanation summary').tap();
    assert.match(await missing.locator('.exam-explanation p').innerText(),/nhà cung cấp/);
    await missing.locator(':scope > details > summary').evaluate(node=>node.scrollIntoView({block:'start'}));
    await capture('missing-mobile');
    const full = page.locator('#full-source[open]');
    await missing.locator('[data-read-source]').tap();
    assert.match(await full.locator('.academic-reading').innerText(),/The beds beside a wall/);
    await page.setViewportSize({width:320,height:640});
    await page.addStyleTag({content:'html {font-size:125% !important}'});
    assert.ok(await noOverflow());await axe('Vietnamese controls with English correction at narrow enlarged size',page);
    await full.locator('[data-close-source]').tap();
    await page.waitForFunction(()=>document.activeElement?.hasAttribute('data-read-source'));
    assert.equal(await missing.locator('.exam-explanation p').isVisible(),true);
    await page.setViewportSize({width:900,height:680});
    await goToRoom('toeic');await chooseExamType(page,'linked');await go('academic-start','translation-order-v1');
    const choices = ['Friday 13 March at noon','The correction arrived before work started','A delivery email address','£240','The theatre'];
    for (const [i,a] of choices.entries()) await answer(i,a);
    await submit();await question(1).waitFor();
    assert.equal(await question(1).locator('figcaption').count(),3);
    assert.match(await question(1).innerText(),/Marsh|ORDER FORM/);
    assert.match(await question(1).innerText(),/4 p\.m\./);
    await question(1).locator('[data-read-source]').tap();
    assert.equal(await full.locator('[data-related]').count(),3);
    await page.keyboard.press('Escape');
    await goToRoom('school');await chooseExamType(page,'transforms');await go('academic-start','rewrites-v1');
    const forms = ['until','had the meeting','despite being','sooner had the','no account'];
    for (const [i,a] of forms.entries()) await answer(i,a);
    await submit();await question(1).waitFor();
    assert.equal(await question(1).locator('.correction-model p').innerText(),'It was not until the bell rang that the doors opened.');
    assert.equal(await question(1).locator('.correction-model mark').innerText(),'not until');
    await go('review');await page.locator('[data-action="notebook-details"]').first().waitFor();
    check('Submitted two mistaken IELTS claims, reviewed the contradictory lines and the boundary of missing information, filtered mistakes using the keyboard, opened Vietnamese explanation and full English source, and checked a three-document TOEIC answer, a transformed sentence and the learner’s mistake notebook.');
  } finally {await context.close();}
}
