import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {revealStudyAction} from './browser-study-path.mjs';

export async function verifySectionTabs({newContext,observe,ready,noError,axe,base,directory,check}){
 const ctx=await newContext({locale:'vi-VN',viewport:{width:360,height:740},hasTouch:true,reducedMotion:'reduce'});
 const page=await ctx.newPage();observe(page);
 const at=selector=>page.locator(selector);
 const go=async(action,value)=>{
  await revealStudyAction(page,action,value);
  await at('[data-action="'+action+'"]'+(value?'[data-value="'+value+'"]':'')+':visible').first().tap();
  await ready(page);await noError(page);
 };
 const shot=id=>page.screenshot({path:fileURLToPath(new URL('release-tabs-'+id+'.png',directory))});
 const panel=async(group,section)=>{
  assert.equal(await at('[role=tab][tabindex="0"][aria-selected=true]').getAttribute('id'),'tab-'+group+'-'+section);
  assert.equal(await at('.section-panel:visible').getAttribute('id'),'panel-'+group+'-'+section);
  assert.ok(await at('[data-tabs]').evaluate(list=>{
   const tabs=[...list.children];
   return document.documentElement.scrollWidth<=innerWidth+1&&tabs.every(tab=>{
    const box=tab.getBoundingClientRect(),panel=document.getElementById(tab.getAttribute('aria-controls'));
    return box.height>=44&&box.width>=44&&box.left>=0&&box.right<=innerWidth+1&&tab.scrollWidth<=tab.clientWidth+1&&
     panel.getAttribute('aria-labelledby')===tab.id&&panel.hidden===(tab.tabIndex<0);
   });
  }),group+' touch targets, linked panels and visible labels');
 };
 const tab=key=>go('section-tab',key);
 const press=async key=>{await page.keyboard.press(key);await ready(page);assert.ok(await at('[role=tab][aria-selected=true]').evaluate(t=>t===document.activeElement));};
 try{
  await page.goto(base.href);await ready(page);
  await go('start-traveler');await at('#traveler-name').fill('Minh');
  await at('button[value=play]').tap();await ready(page);await go('entry-beginner');await go('guide-skip');
  await tab('games');await panel('home','games');await go('little-open');await page.goBack();
  await at('#panel-home-games').waitFor();await ready(page);await panel('home','games');
  await go('library');
  const coach=at('[data-guide-automatic][data-guide-topic=learning][data-guide-step=short]');
  await coach.waitFor();
  for(const size of ['100%','125%']){
   await page.evaluate(size=>document.documentElement.style.fontSize=size,size);
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForFunction(()=>{
    const tabs=document.querySelector('[data-tabs=study]').getBoundingClientRect();
    const box=document.querySelector('.coach-popover')?.getBoundingClientRect();
    return box?.height&&(box.bottom<=tabs.top||box.top>=tabs.bottom);
   });
   await shot('study-'+parseInt(size));
  }
  await tab('level');await panel('study','level');
  await page.evaluate(()=>document.documentElement.style.fontSize='');
  await tab('subjects');
  await go('academic-track','toefl');await panel('exam-toefl','lessons');
  const jump=async id=>{
   await at('[data-guide-jump]').selectOption(id);await ready(page);
   await at('[data-guide-step="'+id+'"]').waitFor();
  };
  // Starting at the first lesson should introduce every tab without
  // requiring a learner to guess which one has its own tour.
  await at('[data-guide-topic="exam-lessons"][data-guide-automatic]').waitFor();
  await jump('tab-practice');
  for(const key of ['practice','checks','history','plan']){
   if(key!=='practice')await go('guide-next');
   await panel('exam-toefl',key);
   assert.ok(await at('#tab-exam-toefl-'+key+'[data-guide-target]').isVisible());
   assert.equal(await at('#guide-tour-title').innerText(),await at('#tab-exam-toefl-'+key+' span').innerText());
   assert.equal(await at('[data-guide-target]').count(),1);
   if(key==='history')assert.match(await at('#guide-tour-copy').innerText(),/sau khi nộp bài/);
  }
  await go('guide-complete');await panel('exam-toefl','lessons');
  const lessonArt=await at('.exam-learn .lesson-stamp').evaluateAll(stamps=>stamps.map(s=>s.dataset.stamp));
  assert.equal(new Set(lessonArt).size,4,'TOEFL introduction and three methods have separate symbols');
  assert.match(await at('.exam-track-heading img').getAttribute('src'),/atlas-campus\.webp$/);
  await tab('practice');await panel('exam-toefl','practice');
  const query=at('.exam-filters input[type=search]');
  await query.fill('campus');
  await at('#tab-exam-toefl-practice').focus();await press('ArrowRight');await panel('exam-toefl','checks');
  assert.ok(await at('.exam-check').first().isVisible());
  await at('.exam-track-heading img').evaluate(img=>img.decode());
  assert.ok(await at('.exam-check').evaluateAll(rows=>rows.every(row=>{
    const stamp=row.querySelector('.lesson-stamp[aria-hidden=true]');
    if(!stamp||!getComputedStyle(stamp,'::before').backgroundImage.includes((stamp.dataset.sheet||'topic')+'-stamps.webp'))return false;
    const art=stamp.getBoundingClientRect(), title=row.querySelector('h3').getBoundingClientRect();
    return art.width>=40&&art.height>=40&&art.right<=title.left&&title.right<=innerWidth;
  })),'Stamps leave room for checkpoint titles on a phone');
  assert.equal(await at('.exam-records').isVisible(),false);
  await shot('checks-vi');await axe('Progress checkpoints in a separate tab',page);
  await press('ArrowRight');await panel('exam-toefl','history');
  assert.equal(await at('.exam-checks').isVisible(),false);
  await press('End');await panel('exam-toefl','plan');await go('academic-plan-edit');
  const target=at('[data-form=academic-plan] [name=target]');
  await target.fill('Academic vocabulary');await tab('practice');
  assert.equal(await query.inputValue(),'campus');
  await press('ArrowLeft');await panel('exam-toefl','lessons');
  await press('ArrowLeft');await panel('exam-toefl','plan');
  assert.equal(await target.inputValue(),'Academic vocabulary');
  await press('Home');await panel('exam-toefl','lessons');
  await press('ArrowRight');await panel('exam-toefl','practice');
  await go('guide-replay');await go('guide-next');
  await at('[data-guide-step="find"]').waitFor();
  assert.equal(await query.getAttribute('data-guide-target')!==null,true);
  await go('guide-next');await at('[data-guide-step="type"]').waitFor();
  await go('guide-next');await at('[data-guide-step="status"]').waitFor();
  await jump('tab-checks');await panel('exam-toefl','checks');
  await go('guide-next');await panel('exam-toefl','history');
  await go('guide-back');await panel('exam-toefl','checks');
  await go('guide-skip');await panel('exam-toefl','practice');
  assert.equal(await query.inputValue(),'campus');
  await tab('plan');await go('guide-replay');await jump('target');
  assert.ok(await at('[name=target][data-guide-target]').isVisible());
  await jump('tab-lessons');await panel('exam-toefl','lessons');
  await page.keyboard.press('Escape');await ready(page);await panel('exam-toefl','plan');
  assert.equal(await target.inputValue(),'Academic vocabulary');
  assert.equal(await query.inputValue(),'campus');
  await go('guidance-language','en');
  await page.setViewportSize({width:320,height:568});await page.evaluate(()=>document.documentElement.style.fontSize='125%');
  await tab('checks');await panel('exam-toefl','checks');await shot('checks-en-zoom');
  const wholeWords=async()=>assert.deepEqual(await at('[data-tabs=exam-toefl] [role=tab] span').evaluateAll(labels=>{
    const broken=[];
    for(const label of labels){
      const text=label.firstChild;
      for(const word of text.data.matchAll(/\S+/g)){
        const range=document.createRange();
        range.setStart(text,word.index);range.setEnd(text,word.index+word[0].length);
        if(range.getClientRects().length!==1)broken.push(word[0]);
      }
    }
    return broken;
  }),[],'Keep every English tab word intact with enlarged text');
  await wholeWords();
  const wideFont=await page.addStyleTag({content:'[data-tabs=exam-toefl] [role=tab] span {font-family:"DejaVu Sans",sans-serif;letter-spacing:.025em}'});
  await wholeWords();await panel('exam-toefl','checks');
  await wideFont.evaluate(style=>style.remove());
  await go('journal');await tab('skills');await panel('progress','skills');
  await tab('games');await panel('progress','games');
  await go('account');await tab('learners');await panel('account','learners');
  await at('[data-guide-automatic][data-guide-topic="learners"]').waitFor();
  await shot('learners-zoom');
  await tab('account');
  await go('settings');await tab('display');await panel('settings','display');await shot('settings-zoom');
  check('Independent page sections support touch and keyboard, preserve unsaved filters and plan text, and restore the original tab after a tour and browser Back.');
 }finally{await ctx.close();}
}
