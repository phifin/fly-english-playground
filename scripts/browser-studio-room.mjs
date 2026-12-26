import {guideFrame,revealStudyAction} from './browser-study-path.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

export async function verifyStudioRoom({newContext,observe,ready,noError,axe,base,directory,check}){
  const context=await newContext({viewport:{width:390,height:844},hasTouch:true}),page=await context.newPage();
  observe(page);
  const control=(name,value)=>page.locator('[data-action="'+name+'"]'+(value===undefined?'':'[data-value="'+value+'"]')+':visible').first();
  const act=async(name,value)=>{await revealStudyAction(page,name,value);await control(name,value).click();await ready(page);await noError(page);};
  const skip=async()=>{await guideFrame(page);if(await control('guide-skip').isVisible())await act('guide-skip');};
  const study=async()=>{await act('library');await skip();};
  const submit=async()=>{await page.locator('form[data-form="studio-dictation"] button:not([type="button"])').click();await ready(page);await noError(page);};
  const events=()=>page.evaluate(async()=>{
    const {openStore}=await import(new URL('./src/storage.js',document.baseURI)),store=await openStore();
    try{return await store.getEvents(localStorage.getItem('atlas-active-profile'));}finally{store.close?.();}
  });
  const screenshot=name=>page.screenshot({path:fileURLToPath(new URL('release-studio-'+name+'.png',directory))});
  try{
    await page.goto(base.href);await ready(page);await act('start-traveler');
    await page.locator('#traveler-name').fill('Studio reader');
    await page.locator('[data-form="create-profile"] button[value="play"]').click();await ready(page);
    await act('entry-beginner');await skip();await study();await act('studio-conversations');
    await act('studio-scenario','cafe-order-v1');await act('studio-reply','1');
    assert.match(await page.locator('.studio-repair').innerText(),/time/);
    await act('studio-reply','2');await page.reload();await ready(page);await study();
    await act('studio-conversations');await act('studio-scenario','cafe-order-v1');
    assert.equal(await page.locator('[data-studio-turn]').getAttribute('data-studio-turn'),'water');
    await act('studio-reply','2');await act('studio-reply','1');
    assert.equal(await page.locator('[data-studio-turn]').getAttribute('data-studio-turn'),'away');
    await act('studio-replay','cafe-order-v1');for(const index of ['0','1','0'])await act('studio-reply',index);
    assert.equal(await page.locator('[data-studio-turn]').getAttribute('data-studio-turn'),'table');
    assert.equal((await events()).filter(e=>e.payload?.experience==='studio-dialogue-v1'&&e.payload.complete).length,2);
    await act('studio-conversations');await act('studio-scenario','lantern-story-v1');await act('studio-reply','1');
    await page.locator('.studio-story-panel').waitFor();await screenshot('lantern-mobile');await axe('Illustrated dialogue on phone',page);
    await act('studio-reply','0');await act('studio-reply','1');
    assert.equal(await page.locator('[data-studio-turn]').getAttribute('data-studio-turn'),'bridge-end');
    await act('studio-dictation');const input=page.locator('[data-dictation-answer]');
    await input.fill('There is a cat');await study();await page.reload();await ready(page);await study();await act('studio-dictation');
    assert.equal(await input.inputValue(),'There is a cat');
    const clip=page.locator('[data-dictation-audio]');
    assert.equal(await clip.getAttribute('data-dictation-audio'),'545865');
    await submit();await page.locator('#dictation-check[data-need="audio"]').waitFor();
    assert.equal(await input.inputValue(),'There is a cat');
    await clip.evaluate(a=>{a.muted=true;a.playbackRate=1.5;});
    await input.focus();await control('studio-repeat-clip').tap();
    assert.equal(await input.evaluate(el=>el===document.activeElement),true,'Replay keeps the answer editor active');
    await page.waitForFunction(()=>document.querySelector('[data-dictation-audio]').ended);
    assert.equal(await page.locator('#dictation-check').isVisible(),false);
    await input.fill('Look there is a dog in the kitchen');await submit();
    assert.match(await page.locator('.studio-diff').innerText(),/cat/);
    assert.match(await page.locator('.studio-diff').innerText(),/dog/);
    await act('studio-dictation-next');await act('studio-show-text');await act('studio-hide-text');
    await act('guidance-language','vi');await input.fill('They are talking in the kitchen');await submit();
    const checks=(await events()).filter(e=>e.payload?.experience==='studio-dictation-v1').map(e=>e.payload);
    assert.deepEqual(checks.map(p=>[p.heard,p.transcriptUsed,p.correct]),[[true,false,false],[false,true,true]]);
    await axe('Dictation feedback with Vietnamese guidance',page);
    await page.setViewportSize({width:1366,height:790});await act('studio-stories');await act('studio-story','north-wind');await skip();
    await page.locator('[data-disclosure="narration-north-wind"] summary').click();
    await act('studio-passage','3');
    await page.waitForFunction(()=>{const a=document.querySelector('audio[data-studio-narration]');return a.paused&&a.currentTime>=31.5&&a.currentTime<33;});
    await page.locator('[data-disclosure="story-questions-north-wind"] summary').click();await act('studio-story-answer','0-0');
    assert.match(await page.locator('.studio-story-answer').first().innerText(),/Hãy nghe lại/);
    const correction=page.locator('.studio-story-answer').first();
    assert.match(await correction.locator('blockquote').innerText(),/making the traveller take his cloak off/);
    await correction.locator('[data-action="studio-passage"]').click();
    await page.waitForFunction(()=>{const a=document.querySelector('audio[data-studio-narration]');return !a.paused&&a.currentTime>=7.4&&a.currentTime<14.25;});
    await act('studio-story-answer','0-1');await act('studio-story-answer','1-2');
    assert.equal(await page.locator('.studio-story-answer').count(),2);
    await screenshot('narration-desktop');await axe('Narrated story and questions on desktop',page);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await act('studio-conversations');
    await page.locator('[data-scene-filter]').selectOption('C2');await ready(page);
    assert.equal(await page.locator('.scene-choice').count(),4);
    await act('studio-scenario','archival-voice-v1');await act('studio-reply','0');
    assert.match(await page.locator('.studio-repair').innerText(),/separate fund/);
    await act('studio-reply','1');await act('studio-reply','0');await act('studio-reply','0');
    assert.equal(await page.locator('[data-studio-turn]').getAttribute('data-studio-turn'),'leftEnd');
    await act('studio-conversations');
    assert.equal(await page.locator('[data-scene-filter]').inputValue(),'C2');
    await page.setViewportSize({width:320,height:660});
    await screenshot('advanced-scenes-phone');
    // The wordmark's painted text can extend beyond a shrunken link. A
    // document-width check alone missed that overlap on a 320px phone.
    for (const scale of ['100%','125%','200%']) {
      await page.evaluate(value=>document.documentElement.style.fontSize=value,scale);
      const separated=await page.locator('.masthead').evaluate(header=>{
        const boxes=['.wordmark strong','.guidance-switch','.account-pill']
          .map(sel=>header.querySelector(sel).getBoundingClientRect());
        const marker=header.querySelector('.language-marker').getBoundingClientRect();
        const active=header.querySelector('.guidance-switch [aria-pressed="true"]').getBoundingClientRect();
        return marker.width>0&&marker.left>=active.left+5&&marker.right<=active.right-5&&
          boxes.every((a,i)=>a.width>0&&a.left>=0&&a.right<=innerWidth+1&&
          boxes.slice(i+1).every(b=>a.right+6<=b.left||a.bottom+2<=b.top));
      });
      assert.ok(separated,'Visible title, language and account need space at '+scale);
    }
    await page.evaluate(()=>document.documentElement.style.fontSize='');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await act('studio-dictation');
    // Open the real menu. Setting a native select's value directly missed
    // the popup closing as the viewport changed after leaving search.
    const picker=page.locator('[data-dictation-picker]'),list=page.locator('#recording-list');
    const option=id=>list.locator('[data-clip="'+id+'"]');
    await picker.tap();await list.waitFor();
    await option('picture-0156-v1-1').tap();await ready(page);
    await input.fill('My animal draft');
    await picker.tap();await list.waitFor();
    await page.setViewportSize({width:320,height:720});
    await guideFrame(page);
    assert.equal(await list.isVisible(),true);
    assert.equal(await picker.getAttribute('aria-expanded'),'true');
    await screenshot('recordings-vi');await axe('Open recording picker on a phone',page);
    await page.keyboard.press('ArrowDown');await page.keyboard.press('Escape');
    assert.equal(await list.isVisible(),false);
    assert.equal(await clip.getAttribute('data-dictation-audio'),'picture-0156-v1-1');
    assert.equal(await input.inputValue(),'My animal draft');
    await picker.click();await option('picture-0008-v1-4').click();await ready(page);
    assert.equal(await input.inputValue(),'');
    await picker.click();await option('picture-0156-v1-1').click();await ready(page);
    assert.equal(await input.inputValue(),'My animal draft');
    await picker.press('Space');await page.keyboard.type('dong tac');await page.keyboard.press('Enter');await ready(page);
    assert.equal(await clip.getAttribute('data-dictation-audio'),'picture-0008-v1-4');
    await clip.evaluate(a=>{a.muted=true;a.playbackRate=2;return a.play();});
    await page.waitForFunction(()=>document.querySelector('[data-dictation-audio]').ended);
    await input.fill("She's stretching.");await submit();await page.locator('.studio-feedback').waitFor();
    assert.equal((await events()).find(e=>e.payload?.clipId==='picture-0008-v1-4'&&e.kind==='mission')?.payload.correct,true);
    check('A C2 scene permitted repair and returned to the selected level. A picture-book dictation accepted a contraction. Browser journeys completed two café endings, resumed a saved turn, finished Nim’s lantern story, restored interrupted dictation, compared mismatched words, recorded voluntary transcript use, and replayed a timed human narration passage before answering both story questions.');
  }finally{await context.close();}
}
