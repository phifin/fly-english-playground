import {guideFrame,revealStudyAction} from './browser-study-path.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

export async function chooseExamType(page,value) {
  const practice=page.locator('.exam-workbench [role=tab][data-value=practice][aria-selected=false]');
  if(await practice.isVisible()){
    await practice.click();await guideFrame(page);
    const skip=page.locator('[data-guide-mode=tour] [data-action=guide-skip]:visible');
    if(await skip.isVisible())await skip.click();
  }
  const picker = page.locator('[data-exam-type-picker]');
  if (await picker.isVisible()) await picker.selectOption(value);
  else await page.locator(`[data-action="academic-type"][data-value="${value}"]`).click();
}

export async function verifyExamDiscovery({newContext,observe,ready,noError,axe,base,directory,check,readImportState}) {
  const context = await newContext({viewport:{width:1440,height:900},hasTouch:true,reducedMotion:'reduce'});
  const page = await context.newPage();
  observe(page);
  const control = (name,value) => page.locator('[data-action="'+name+'"]'+(value===undefined?'':'[data-value="'+value+'"]')+':visible').first();
  const go = async(name,value) => {await revealStudyAction(page,name,value);await control(name,value).click();await ready(page);await noError(page);};
  const shoot = name => page.screenshot({path:fileURLToPath(new URL('release-exam-discovery-'+name+'.png',directory))});
  const skip = async() => {await guideFrame(page);if(await control('guide-skip').isVisible())await go('guide-skip');};
  const results = page.locator('#exam-results');
  const filter = page.locator('[data-form="academic-filter"]');
  const submitFilter = async() => {await filter.locator('[type=submit]').click();await ready(page);};
  const withinViewport = () => page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1);
  try {
    await page.goto(base.href);await ready(page);await go('account');await go('start-traveler');
    await page.locator('#traveler-name').fill('Atlas exam reader');
    await page.locator('[data-form="create-profile"] button[type="submit"]').first().click();await ready(page);await go('entry-beginner');await skip();
    await go('library');await skip();await go('academic-track','ielts');
    assert.equal(await page.locator('main h1').innerText(),'IELTS Academic Reading');
    const activity=async()=> (await page.evaluate(readImportState)).snapshot.events.map(e=>e.payload?.experience);
    const attempts=async()=> (await activity()).filter(name=>/^academic-(open|practice|resume)-|^path-plan-/.test(name));
    const before=await attempts();
    await page.locator('[data-guide-target][data-exam-lesson][data-value="ielts-intro"]').waitFor();
    await shoot('beginner');
    const chapters=page.locator('[data-guide-jump]');
    for(const key of ['checks','history','plan']){
      await chapters.selectOption('tab-'+key);await ready(page);
      await page.locator('#tab-exam-ielts-'+key+'[aria-selected=true][data-guide-target]').waitFor();
      assert.equal(await page.locator('[data-guide-topic=exam-lessons]').count(),1);
      if(key==='history'){
        assert.match(await page.locator('#guide-tour-copy').innerText(),/after you submit/);
        await page.locator('.tour-close').hover();
        const hint=page.locator('#atlas-action-tip');
        await hint.waitFor();
        assert.ok(await hint.evaluate(node=>{
          const tip=node.getBoundingClientRect();
          return ['.coach-popover','.coach-shade'].every(selector=>{
            const box=document.querySelector(selector).getBoundingClientRect();
            return tip.bottom<=box.top||tip.top>=box.bottom;
          });
        }),'Close hint must leave the highlighted section and the guide readable');
      }
    }
    await skip();
    assert.ok(await page.locator('#tab-exam-ielts-lessons[aria-selected=true]').isVisible());
    assert.equal(await filter.isVisible(),false);
    await shoot('lessons');await axe('First exam lesson',page);
    // Short desktops used to send the prompt above the tabs while only
    // lighting the disclosure. Keep the whole example readable on rotation.
    const checkSample = beside => page.waitForFunction(beside => {
      const rect = selector => document.querySelector(selector)?.getBoundingClientRect();
      const title = rect('.exam-sample h3'), action = rect('.exam-sample summary[data-guide-target]');
      const light = rect('.coach-shade'), guide = rect('.coach-popover[data-guide-step=sample]');
      if (!action || !light || !guide || light.top > title.top || light.left > title.left ||
          light.bottom < action.bottom || light.right < action.right) return false;
      if ([light,guide].some(r => r.top < 0 || r.left < 0 || r.bottom > innerHeight || r.right > innerWidth)) return false;
      const gap = beside ? light.left - guide.right : Math.max(light.top - guide.bottom, guide.top - light.bottom);
      return gap >= 0 && gap <= 20 && (!beside || (guide.top >= rect('.section-tabs').bottom &&
        Math.abs((guide.top + guide.bottom - light.top - light.bottom) / 2) < 20));
    },beside);
    await page.setViewportSize({width:1280,height:600});await go('guidance-language','vi');
    await go('guide-replay');await go('guide-next');await checkSample(true);await shoot('example-wide');
    await page.setViewportSize({width:320,height:568});
    await page.evaluate(()=>document.documentElement.style.fontSize='125%');
    await checkSample(false);await shoot('example-phone');
    await page.locator('.exam-sample summary').press('Enter');
    await page.locator('.exam-sample details[open] p').waitFor();
    await page.locator('.coach-shade').waitFor({state:'detached'});
    await page.evaluate(()=>document.documentElement.style.fontSize='');
    await page.setViewportSize({width:1440,height:900});await go('guidance-language','en');
    assert.deepEqual(await attempts(),before,'Previewing a lesson must not start a paper or change the plan');
    await go('path-unit','ielts-intro');await skip();
    await page.locator('.reading-example').waitFor();
    await page.locator('[data-exam-next]').focus();await page.keyboard.press('Enter');await ready(page);await skip();
    await page.locator('.exam-steps [aria-current="step"]').waitFor();
    await page.setViewportSize({width:320,height:630});await go('guidance-language','vi');
    await shoot('method-vi');await axe('Exam method on a phone',page);
    assert.ok(await withinViewport());
    await go('path-begin','0');await skip();await shoot('guided-question');
    await go('path-return');
    await page.locator('#exam-learn-now[data-resume-lesson]').waitFor();
    await go('path-unit','ielts-claims');await skip();await page.locator('.path-clue').waitFor();
    await go('path-unit','ielts-claims');await skip();await go('path-begin','0');
    assert.equal((await activity()).filter(e=>e==='path-open-v1').length,1,'Reviewing the model resumes the current question');
    await go('path-answer','2');await page.locator('.lesson-result.revise').waitFor();
    await go('path-begin','0');await go('path-answer','1');await page.locator('.lesson-result.correct').waitFor();
    await go('path-paper','claims');
    await page.locator('[data-guide-topic="exam-matches"][data-guide-step="open"]').waitFor();
    await skip();
    assert.equal(await page.locator('[data-exam-type-picker]').inputValue(),'claims');
    await go('academic-page','1');
    await filter.locator('[name=query]').fill('garden');
    await filter.locator('[name=status]').selectOption('fresh');
    await go('path-unit','ielts-claims');await go('path-return');
    assert.equal(await filter.locator('[name=query]').inputValue(),'garden');
    assert.equal(await filter.locator('[name=status]').inputValue(),'fresh');
    assert.match(await results.innerText(),/5–8/);
    assert.equal(await page.locator('[data-exam-type-picker]').inputValue(),'claims');
    assert.deepEqual(await attempts(),before,'Lessons and matching sets cannot start a paper or replace a learning plan');
    await go('guidance-language','en');await page.setViewportSize({width:1440,height:900});
    check('New exam learners can start with a model, return to a pending question, retry and find matching papers. The type and page survive a lesson detour without opening an exam.');
    await go('academic-home');await page.locator('.exam-entrance-heading img').evaluate(img=>img.decode());
    await shoot('entrance');await axe('Illustrated exam entrance',page);
    await go('academic-track','ielts');
    assert.ok(await page.locator('#exam-learn-now').isVisible());
    await go('section-tab','practice');await skip();
    assert.equal(await results.locator('.exam-shelf li').count(),4);
    const additional = await page.evaluate(async()=>{
      const {catalogue}=await import('./src/catalogue.js');
      return (await catalogue('paper')).entries.filter(e=>e.active&&e.summary.track==='ielts'&&!e.summary.checkpoint).length;
    });
    assert.ok(additional > 0,'The exam index includes published IELTS practice');
    await shoot('track');await go('academic-page','1');
    assert.ok((await results.innerText()).includes('5–8 / '+(57+additional)));
    await chooseExamType(page,'headings');assert.equal(await results.locator('li').count(),1);
    assert.match(await results.innerText(),/main idea of a paragraph/);
    await go('academic-start','repair-index-v1');assert.match(await page.locator('main h1').innerText(),/repair ledger/);
    assert.equal(await page.locator('.exam-reading-task').count(),1);
    await shoot('reading');await go('academic-track','ielts');
    assert.equal(await page.locator('[data-exam-type-picker]').inputValue(),'headings');
    assert.ok(await filter.isVisible());
    await filter.locator('[name=query]').fill('garden');await submitFilter();assert.match(await results.innerText(),/No sets match/);
    await go('academic-filter-clear');await filter.locator('[name=query]').fill('garden');await submitFilter();
    assert.match(await results.innerText(),/Testing a roof garden/);
    await filter.locator('[name=query]').fill('garden above');await submitFilter();
    assert.equal(await results.locator('.exam-shelf li').count(),1);
    await page.setViewportSize({width:360,height:640});
    await page.evaluate(()=>{document.documentElement.style.fontSize='125%';});
    assert.ok(await page.locator('.exam-track-heading .page-compass').evaluate(el=>{
      const heading=el.parentElement.querySelector('h1').getBoundingClientRect();
      const icon=el.getBoundingClientRect();
      return icon.top<heading.bottom&&icon.bottom>heading.top&&icon.right<=innerWidth;
    }),'The page tour button stays beside a wrapping exam title');
    await page.evaluate(()=>{document.documentElement.style.fontSize='';});
    await page.setViewportSize({width:1440,height:900});
    await go('academic-start','roof-v1');await go('guidance-language','vi');
    const source = page.locator('#exam-source');
    assert.equal(await page.locator('.exam-jumps').isVisible(),false);
    await page.setViewportSize({width:950,height:548});
    await page.evaluate(()=>{document.documentElement.style.fontSize='125%';});
    const independent=await page.evaluate(()=>{
      const passage=document.querySelector('#exam-source'),questions=document.querySelector('#exam-questions');
      passage.scrollTop=90;
      const first=passage.scrollTop;
      questions.scrollTop=140;
      const ok=first>0&&questions.scrollTop>0&&passage.scrollTop===first;
      questions.scrollTop=passage.scrollTop=0;
      document.documentElement.style.fontSize='';
      return ok;
    });
    assert.ok(independent,'Both panes scroll independently on a short desktop');
    await page.setViewportSize({width:1440,height:900});
    await source.focus();
    const point = await source.evaluate(el=>{
      const tree=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      while(tree.nextNode()){
        const text=tree.currentNode, index=text.data.indexOf('damp');
        if(index<0)continue;
        const r=document.createRange();r.setStart(text,index);r.setEnd(text,index+4);
        const rect=r.getBoundingClientRect();return {x:rect.x+rect.width/2,y:rect.y+rect.height/2};
      }
    });
    assert.ok(point);await page.mouse.dblclick(point.x,point.y);
    const lookup=page.locator('[data-from-selection]');
    await lookup.waitFor({state:'visible'});assert.equal(await page.locator('.exam-word-dialog[open]').count(),0);
    await lookup.click();const dialog=page.locator('.exam-word-dialog[open]');
    assert.match(await dialog.innerText(),/hơi ẩm/);await go('academic-save-word','0');
    await page.keyboard.press('Escape');assert.equal(await page.locator('.exam-word-dialog[open]').count(),0);
    await page.setViewportSize({width:360,height:640});
    await go('academic-jump','exam-questions');
    await page.locator('#exam-question-3 input').fill('gravel');
    const question = page.locator('#exam-question-3');
    await question.scrollIntoViewIfNeeded();
    const questionTop=await question.evaluate(el=>el.getBoundingClientRect().top);
    await go('academic-source-at','3');assert.equal(await page.evaluate(()=>document.activeElement.id),'exam-source');
    const sheet=page.locator('.exam-source-sheet[open]'),prose=sheet.locator('.academic-reading');
    await sheet.waitFor();
    const scroll=await prose.evaluate(el=>{el.scrollTop=el.scrollHeight;return el.scrollTop;});
    assert.ok(scroll>80,'The passage scrolls inside its reading sheet');
    await go('academic-return-question');await page.waitForFunction(()=>document.activeElement.id==='exam-question-3');
    assert.ok(Math.abs(await question.evaluate(el=>el.getBoundingClientRect().top)-questionTop)<3,'The written question stays in place');
    await go('academic-source-at','3');
    assert.ok(Math.abs(await prose.evaluate(el=>el.scrollTop)-scroll)<3,'The same paragraph is ready to reread');
    await sheet.locator('[data-action="academic-word-menu"]').tap();
    await page.locator('.exam-word-dialog[open] [data-action="academic-gloss"]').first().tap();
    await page.locator('.exam-word-dialog[open] .exam-definition').waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await sheet.isVisible(),true,'Closing a definition leaves its passage in view');
    await page.keyboard.press('Escape');await sheet.waitFor({state:'detached'});
    assert.equal(await page.locator('#exam-question-3 input').inputValue(),'gravel');
    assert.equal(await withinViewport(),true);
    await shoot('source-return');await axe('Mobile academic question and source navigation',page);
    const paper=page.locator('[data-form="academic-paper"]');
    for(const [index,choice] of ['TRUE','FALSE','TRUE'].entries()){
      await paper.locator('[name="q'+index+'"][value="'+choice+'"]').check();
    }
    await paper.locator('[name=q4]').fill('meter');
    await paper.locator('[type=submit]').click();await ready(page);await noError(page);
    assert.match(await page.locator('.academic-heading').innerText(),/3 \/ 5/);
    const full=page.locator('.correction-detail[open] [data-read-source]').first();
    await full.tap();
    await page.locator('#full-source[open] [data-related]').first().waitFor();
    assert.match(await page.locator('#full-source').innerText(),/West Lane Library/);
    await shoot('full-source');
    await page.setViewportSize({width:1280,height:800});
    const edges=await page.locator('#full-source [data-source-block]').evaluateAll(blocks=>blocks.map(b=>b.getBoundingClientRect().left));
    assert.ok(edges.length>1&&Math.max(...edges)-Math.min(...edges)<1,'Source paragraphs share a reading edge, including the last');
    await shoot('full-source-wide');
    await page.setViewportSize({width:360,height:640});
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.activeElement?.hasAttribute('data-read-source'));
    await go('review');
    await go('section-tab','mistakes');await page.locator('#mistake-notebook [data-action="academic-record"][data-id="1"]').click();await ready(page);
    const linked=page.locator('.correction-list [data-question="2"]');
    await linked.locator('.correction-detail[open]').waitFor();
    assert.equal(await linked.locator('summary').first().evaluate(el=>el===document.activeElement),true);
    assert.equal(await page.locator('.correction-list [data-question="1"] .correction-detail[open]').count(),0);
    await go('library');await skip();
    await go('academic-track','school');await chooseExamType(page,'transforms');await go('academic-start','rewrites-v1');
    assert.equal(await page.locator('.exam-language-task').count(),1);
    assert.equal(await page.locator('#exam-source').count(),0);assert.equal(await control('academic-source-at').count(),0);
    const input=page.locator('[name=q0]');await input.fill('not until');await input.press('End');await input.press('Backspace');await input.press('l');
    assert.equal(await input.inputValue(),'not until');
    await go('academic-track','school');await go('academic-start','rewrites-v1');assert.equal(await input.inputValue(),'not until');
    await page.setViewportSize({width:1024,height:650});
    await shoot('language');await axe('Single-column sentence transformations',page);
    await page.setViewportSize({width:320,height:560});
    await page.evaluate(()=>{document.documentElement.style.fontSize='125%';});
    assert.ok(await withinViewport());await go('academic-track','school');assert.ok(await withinViewport());
    check('Fresh Study opened IELTS directly. Question type, title search, empty recovery, pagination and notebook links to a specific erroneous answer worked. A native double-click offered a voluntary Vietnamese gloss, mobile passage navigation returned to the edited question, and a saved sentence transformation resumed in its single-column layout.');
  } finally {await context.close();}
}
