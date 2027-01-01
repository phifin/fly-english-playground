import {guideFrame,revealStudyAction} from './browser-study-path.mjs';
import {checkPaintedSpotlight} from './browser-spotlight-pixels.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {applyPracticeEdition} from '../src/practice-edition.js';
import {practiceEditionFile} from '../src/practice-release.js';
/** Observable layout contracts plus screenshots for human visual review. */
export async function verifyLayout({newContext,observe,ready,noError,axe,base,directory,check,readImportState,report}){
 const context=await newContext({viewport:{width:390,height:844},hasTouch:true}),page=await context.newPage();observe(page);
 const control=(name,value)=>page.locator(`[data-action="${name}"]${value?`[data-value="${value}"]`:''}:visible`).first();
 const play=async(name,value)=>{await revealStudyAction(page,name,value);await control(name,value).click();await ready(page);await noError(page);};
 const snapshot=async()=>(await page.evaluate(readImportState)).snapshot;
 const shots=[],bounds=[];
 const shot=async(name)=>{await page.screenshot({path:fileURLToPath(new URL(`release-layout-${name}.png`,directory))});shots.push(name);};
 const fits=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'No horizontal document overflow');
 const visibleAction=async(selector,label)=>{
  // Account restoration can replace a screen between a locator lookup and its
  // geometry read. Sample the connected control and its rectangle together.
  const handle=await page.waitForFunction(selector=>{
   const el=document.querySelector(selector);
   if(!el?.isConnected||!el.getClientRects().length)return false;
   const r=el.getBoundingClientRect();
   return r.width&&r.height?r.toJSON():false;
  },selector);
  const b=await handle.jsonValue(),v=page.viewportSize();await handle.dispose();
  assert.ok(b.y>=0&&b.bottom<=v.height,`${label} must fit the initial viewport: ${JSON.stringify(b)}`);
  bounds.push({label,viewport:v,bounds:b});
 };
 const dismissGuide=async()=>{await guideFrame(page);const b=page.locator('.coach-popover [data-action="guide-skip"]');if(await b.count()){await b.click();await ready(page);}};
 try{
  await page.goto(base.href);await ready(page);await play('guidance-language','vi');await shot('landing-vi-mobile');
  await play('start-traveler');await visibleAction('[data-form="create-profile"] button[value="play"]','Guest entry');
  await page.locator('#traveler-name').fill('Minh');await page.locator('[data-form="create-profile"] button[value="play"]').click();await ready(page);
  await page.locator('[data-level-setup]').waitFor();await play('entry-beginner');await page.locator('.coach-popover').waitFor();
  async function coachContract(){
   // ResizeObserver and scroll handlers position the coach on animation frames.
   // Inspect their settled frame, not the intermediate geometry after a resize.
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   // Read the paired rectangles in one browser task. Account restoration can
   // redraw the whole app between two separate locator.boundingBox calls.
   const handle=await page.waitForFunction(()=>{
    const target=document.querySelector('[data-guide-target]'),bubble=document.querySelector('.coach-popover'),shade=document.querySelector('.coach-shade');
    if(!target||!bubble||!shade||bubble.hidden||!target.getClientRects().length)return false;
    const t=target.getBoundingClientRect().toJSON(),b=bubble.getBoundingClientRect().toJSON();
    if(b.bottom>innerHeight+1||b.right>innerWidth+1)return false;
    return {t,b,s:shade.getBoundingClientRect().toJSON(),pointerEvents:getComputedStyle(shade).pointerEvents};
   });
   const {t,b,s,pointerEvents}=await handle.jsonValue();await handle.dispose();const v=page.viewportSize();
   assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=v.width+1&&b.y+b.height<=v.height+1,'Coach fits the screen');
   assert.ok(b.y+b.height<=t.y+1||b.y>=t.y+t.height-1||b.x+b.width<=t.x||b.x>=t.x+t.width,'Guide does not cover its action');
   assert.equal(pointerEvents,'none');
   assert.ok(Math.abs(s.x-Math.max(0,t.x-5))<2&&Math.abs(s.y-Math.max(0,t.y-5))<2&&Math.abs(s.right-Math.min(v.width,t.right+5))<2&&Math.abs(s.bottom-Math.min(v.height,t.bottom+5))<2,'Spotlight matches the current rendered target');
  }
  await coachContract();report.paintedSpotlight=await checkPaintedSpotlight(page);await shot('home-coach-vi-mobile');
  await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
  const scrolled=await page.evaluate(()=>scrollY);assert.ok(scrolled>0);
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));await ready(page);
  assert.equal(await page.evaluate(()=>scrollY),scrolled,'Background feedback must not pull a reader back to a tutorial target');
  await page.evaluate(()=>scrollTo(0,0));await coachContract();
  await page.setViewportSize({width:768,height:1024});await coachContract();await shot('home-coach-vi-tablet');
  await control('guide-skip','home').focus();await page.keyboard.press('Escape');await ready(page);
  assert.equal(await page.locator('.coach-popover').count(),0,'Escape dismisses guidance');
  await page.reload();await ready(page);assert.equal(await page.locator('.coach-popover').count(),0,'Dismissal persists');
  await play('guide-replay','home');await coachContract();await dismissGuide();
  // Each destination is reached from the real header; never inject screen state.
  for(const language of ['en','vi'])for(const viewport of [{width:320,height:740},{width:390,height:844},{width:768,height:1024},{width:1280,height:800},{width:1920,height:1080}]){
   await page.setViewportSize(viewport);await play('guidance-language',language);
   await play('home');await dismissGuide();await visibleAction('.today-link',`Today ${language} ${viewport.width}`);await visibleAction('[data-home-recommended]',`Home ${language} ${viewport.width}`);await fits();await shot(`home-${language}-${viewport.width}`);
   const header=await page.locator('.experience-home').evaluate(home=>{
    const day=home.querySelector('.today-link').getBoundingClientRect();
    const clock=home.querySelector('.set-clock')?.getBoundingClientRect();
    const tabs=home.querySelector('[data-tabs="home"]');
    const active=tabs.querySelector('[aria-selected="true"]');
    const mark=getComputedStyle(active,'::after');
    const blocks=home.querySelectorAll('.home-welcome,.home-heading,.today-line');
    const hero=home.querySelector('.daily-hero'),bounds=hero.getBoundingClientRect();
    const transparent='rgba(0, 0, 0, 0)';
    const fill=getComputedStyle(hero).backgroundColor;
    return {
     clear:[...blocks].every(el=>getComputedStyle(el).borderBlockWidth==='0px')
       &&parseFloat(getComputedStyle(tabs).borderBottomWidth)===1,
     emphasis:fill!==transparent&&fill!==getComputedStyle(document.body).backgroundColor
       &&[hero.firstElementChild,hero.querySelector('.daily-actions')].every(el=>getComputedStyle(el).backgroundColor===transparent),
     contained:['h2','.daily-actions','img'].every(selector=>{
      const r=hero.querySelector(selector).getBoundingClientRect();
      return r.width>0&&r.height>0&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1&&r.left>=bounds.left-1&&r.right<=bounds.right+1;
     }),
     selected:parseFloat(mark.width)>0&&parseFloat(mark.width)<active.offsetWidth,
     together:!clock||clock.top<day.bottom&&clock.bottom>day.top&&clock.left>=day.right,
    };
   });
   assert.ok(header.clear && header.selected,'Only the tab baseline separates the home header and its selected tab has a short mark');
   assert.ok(header.emphasis&&header.contained,`One surface connects the home action and illustration at ${viewport.width}px (${language})`);
   assert.ok(header.together,`History and time tracking need separate targets at ${viewport.width}px (${language})`);
   await play('library');await dismissGuide();await page.locator('[data-learning-home]').waitFor();
   assert.equal(await page.locator('.story-expedition,.adventure-library').count(),0);
   await visibleAction('.learning-actions .primary',`Learning ${language} ${viewport.width}`);await fits();await shot(`learning-${language}-${viewport.width}`);
   await play('journal');await dismissGuide();
   await visibleAction('.week-strip',`Study dates ${language} ${viewport.width}`);
   await visibleAction('.day-totals',`Daily progress ${language} ${viewport.width}`);await fits();
   assert.equal(await page.locator('.creative-history').isVisible(),false,'Creations never lead the learning report');await shot(`progress-${language}-${viewport.width}`);
   await page.locator('.stats-grid').scrollIntoViewIfNeeded();
   await visibleAction('.stats-grid',`Guided lesson totals ${language} ${viewport.width}`);
   await play('home');await play('adventures');await dismissGuide();await visibleAction('.adventure-primary',`Stories ${language} ${viewport.width}`);await fits();await shot(`stories-${language}-${viewport.width}`);
  }
  // Visit a genuinely new story before completing its shared lesson tasks.
  // Completion is shared across these presentations, so testing this after
  // the lesson would accidentally inspect the reward screen instead.
  await page.setViewportSize({width:390,height:844});
  const beforeStory=await snapshot();
  await play('home');await play('adventures');await play('begin');
  await visibleAction('.story-next .primary','Adventure immediate action');
  assert.equal(await page.locator('.story-next .primary').getAttribute('data-action'),'activity','A new adventure offers a task, not a collection reward');
  assert.equal(await page.locator('.scene-meter progress').getAttribute('value'),'0','First adventure starts with no completed tasks');
  await dismissGuide();await play('guide-replay');
  await coachContract();
  const stopRows=await page.locator('.scene-stop').evaluateAll(elements=>elements.map(el=>Math.round(el.getBoundingClientRect().top)));
  assert.equal(new Set(stopRows).size,1,'Phone story navigation is one compact row');
  await shot('story-first-action-vi-mobile');await play('activity');await page.locator('.activity-panel').waitFor();
  await dismissGuide();await fits();await shot('story-response-vi-mobile');
  assert.equal((await snapshot()).events.filter(e=>e.kind==='attempt').length,beforeStory.events.filter(e=>e.kind==='attempt').length,'Opening a story never fabricates learning evidence');
  await play('library');
  const before=await snapshot(),mode=before.profiles[0].settings.mode;
  await play('study-begin');await page.locator('.study-session .activity-prompt').waitFor();
  assert.equal(await page.locator('.story-expedition').count(),0,'Lesson does not route into adventure');
  assert.equal((await snapshot()).profiles[0].settings.mode,mode,'Focused lesson preserves experience preference');
  await play('guide-replay');
  await coachContract();await shot('direct-lesson-coach-vi-mobile');await dismissGuide();await shot('direct-lesson-vi-mobile');await axe('Direct lesson mobile',page);
  // Complete the new direct-learning path through its real controls. Published
  // answer keys are test inputs, never injected learner records or fake scores.
  let pack=await (await fetch(new URL('data/published/atlas.json',base))).json();
  if(practiceEditionFile)pack=applyPracticeEdition(pack,await (await fetch(new URL('data/published/'+practiceEditionFile,base))).json());
  const firstId=await page.locator('.study-steps [aria-current="step"]').getAttribute('data-id');
  const lesson=pack.missions.find(m=>m.activities.some(a=>a.id===firstId));
  const guided=async(id)=>{await page.locator(`.coach-popover[data-guide-step="${id}"]`).waitFor();assert.equal(await page.locator('[data-guide-target]').count(),1,'Only the current tutorial target retains its highlight');await coachContract();};
  for(const a of lesson.activities){
   await page.locator(`.study-steps [data-id="${a.id}"][aria-current="step"]`).waitFor();
   await play('guide-replay');
   if(a.type==='choice'){
    await guided('choose');
    const wrong=await page.locator('[data-action="choose"]').evaluateAll((nodes,right)=>nodes.find(n=>n.dataset.value!==right).dataset.value,a.answer);
    await play('choose',wrong);await guided('check');await play('submit');assert.equal(await page.locator('.coach-popover').count(),0,'Submitting a wrong answer releases guidance');await shot('retry-independent-vi');
    await play('retry');assert.equal(await page.locator('.coach-popover').count(),0,'Retry does not restart a completed control tutorial');await play('choose',a.answer);await play('guide-replay');await guided('check');await coachContract();
    await page.evaluate(()=>window.dispatchEvent(new Event('online')));await ready(page);await guided('check');
    await play('guidance-language','en');await guided('check');await coachContract();await shot('answer-check-coach-en');
    await play('guidance-language','vi');await guided('check');await shot('answer-check-coach-vi');
   }
   else if(a.type==='gap'){
    await guided('type');const attemptsBefore=(await snapshot()).events.filter(e=>e.kind==='attempt').length;
    await play('submit');assert.equal(await page.locator('.response-validation').count(),1);assert.equal(await page.locator('.coach-popover').count(),0,'An incomplete response does not trap the player in guidance');
    assert.equal((await snapshot()).events.filter(e=>e.kind==='attempt').length,attemptsBefore,'Validation does not create a learning attempt');
    assert.equal(await page.locator('[data-answer="gap"]').evaluate(e=>e===document.activeElement),true);await shot('incomplete-response-local');await axe('Incomplete response recovery',page);
    await play('guide-replay');await guided('type');const editor=page.locator('[data-answer="gap"]');await editor.click();const node=await editor.elementHandle();
    await page.keyboard.type(a.accepted[0],{delay:75});await page.keyboard.press('Backspace');await page.keyboard.type(a.accepted[0].at(-1));
    assert.equal(await editor.inputValue(),a.accepted[0]);assert.equal(await editor.evaluate(e=>e===document.activeElement),true);
    assert.equal(await page.locator('.coach-popover').getAttribute('data-guide-step'),'type','Typing never moves the guide out from under the editor');
    await page.evaluate(()=>{window.dispatchEvent(new Event('online'));document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('atlas:store-change'));});
    await page.waitForTimeout(1800);assert.equal(await node.evaluate(e=>e.isConnected&&e===document.activeElement),true,'Background refresh and actual draft saving preserve the editor and focus');
    await editor.evaluate(el=>{el.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true,data:'a'}));el.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true,data:'a'}));el.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:'Enter',isComposing:true}));el.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:'a'}));});
    assert.equal(await editor.evaluate(e=>e===document.activeElement),true);assert.equal(await page.locator('.feedback').count(),0,'IME Enter does not submit');
    await page.keyboard.press('Tab');await guided('check');await shot('continuous-editor-after-save');
    await page.evaluate(()=>{const add=IDBObjectStore.prototype.add;IDBObjectStore.prototype.add=function(value,...args){if(this.name==='events'&&value.kind==='attempt'){IDBObjectStore.prototype.add=add;throw new DOMException('Synthetic exercise save failure','QuotaExceededError');}return add.call(this,value,...args);};});
    await control('submit').click();await ready(page);await page.locator('.atlas-dialog.error[open]').waitFor();
    assert.equal(await editor.inputValue(),a.accepted[0],'A failed save preserves the response');assert.equal(await node.evaluate(e=>e.isConnected&&!e.disabled),true,'Failure keeps the editor mounted and usable after dismissal');
    assert.equal((await snapshot()).events.filter(e=>e.kind==='attempt').length,attemptsBefore,'Failed attempt write does not become learning evidence');
    await shot('exercise-save-recovery');await axe('Exercise save recovery mobile',page);
    await page.locator('.atlas-dialog [data-action="dismiss-error"]').click();await ready(page);
    assert.equal(await control('submit').evaluate(e=>e===document.activeElement),true,'Recovery returns focus to the initiating Check control');
    await play('guide-replay');
   }
   else if(a.type==='match')for(const [index,pair] of a.pairs.entries()){
    await guided('pair-'+index);assert.equal(await page.locator('[data-guide-target]').getAttribute('data-match'),pair.id);await page.locator(`[data-match="${pair.id}"]`).selectOption(pair.id);await ready(page);
    if(index===0){
     await page.evaluate(()=>window.dispatchEvent(new Event('online')));await ready(page);
     await guided('pair-1');await coachContract();
     const notice=page.locator('.practice-response .alert.notice');
     await notice.waitFor();
     assert.ok(await notice.evaluate(node=>node.getBoundingClientRect().top>=document.querySelector('[data-guide-target]').getBoundingClientRect().bottom),'Connection feedback leaves the next choice clear');
     await shot('matching-next-line-coach');
    }
   }
   else if(a.type==='order'){
    for(let index=0;index<a.answer.length;index++){
     const id=a.answer[index];let position=await page.locator('.order-list li').evaluateAll((rows,id)=>rows.findIndex(row=>row.querySelector('[data-action="move"]').dataset.id===id),id);
     while(position>index){await page.locator(`[data-action="move"][data-id="${id}"][data-dir="-1"]`).click();await ready(page);position--;}
    }
    // On a short phone the learner can keep arranging words above Check.
    // Bring the real control into view before testing its attached coach.
    await control('submit').scrollIntoViewIfNeeded();
   }else if(a.type==='writing'){
    await guided('write');
    const editor=page.locator('[data-answer="writing"]');await editor.click();await page.keyboard.type(a.example,{delay:10});
    assert.equal(await editor.inputValue(),a.example);assert.equal(await editor.evaluate(e=>e===document.activeElement),true);
    await page.keyboard.press('Tab');
    await guided('review');
    for(const checkbox of await page.locator('.rubric input[type="checkbox"]').all()){await checkbox.check();await ready(page);}
   }
   await guided('check');assert.equal(await page.locator('[data-guide-target]').getAttribute('data-action'),'submit');
   await play('submit');await page.locator('.feedback').waitFor();assert.equal(await page.locator('.coach-popover').count(),0,'Feedback belongs to learning, not a mandatory tutorial');await play('next');
  }
  await page.locator('[data-learning-home]').waitFor();
  const completed=await snapshot();assert.equal(completed.events.filter(e=>e.kind==='attempt').length-before.events.filter(e=>e.kind==='attempt').length,6,'Five tasks plus one real incorrect response remain in history');
  assert.equal(completed.profiles[0].settings.mode,mode);assert.ok(before.events.every(e=>completed.events.some(saved=>saved.id===e.id)),'Existing records survive direct lesson completion');
  await play('journal');await axe('Compact learning progress mobile',page);
  await page.setViewportSize({width:1280,height:800});await play('library');
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');await fits();await shot('learning-vi-text-200');
  assert.equal(await page.locator('.masthead').evaluate(header=>{
   const boxes=[...header.children].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect());
   return boxes.every((a,i)=>boxes.slice(i+1).every(b=>a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1));
  }),true,'Enlarged-text header controls must not collide, even when the document itself does not overflow');
  assert.ok(await page.locator('.skip-link').evaluate(el=>el.getBoundingClientRect().bottom<0),'Unfocused skip link stays offscreen at enlarged text size');
  const skipLink=page.locator('.skip-link');
  assert.equal(await skipLink.evaluate(el=>getComputedStyle(el).clipPath),'inset(50%)','Keep the hidden link out of scrolled full-page captures');
  await skipLink.focus();
  assert.ok(await skipLink.evaluate(el=>{
   const r=el.getBoundingClientRect();
   return r.top>=0&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===el;
  }),'Keyboard skip link is visible and usable at 200%');
  await page.evaluate(()=>document.documentElement.style.fontSize='');
  // Native family controls remain available when adding another learner.
  await play('account');await play('start-traveler');await dismissGuide();
  const form=page.locator('[data-form="create-profile"]');await form.locator('.family-options > summary').click();await ready(page);
  const kind=form.locator('[name="kind"]');await kind.focus();
  const appearance=await kind.evaluate(el=>{const s=getComputedStyle(el);return {height:el.getBoundingClientRect().height,padding:parseFloat(s.paddingRight),focus:s.outlineStyle!=='none'||s.boxShadow!=='none'};});
  assert.ok(appearance.height>=44&&appearance.padding>=24&&appearance.focus,'Native selector retains breathing room, touch size and focus');
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));await ready(page);assert.equal(await kind.evaluate(el=>el===document.activeElement),true);
  await shot('family-selector-focus');await axe('Family selector focus',page);
  report.layout={shots,bounds,viewportCount:5,languages:['en','vi'],coachEscapeAndReplay:true,directLessonsPreserveMode:true,textScale:200};
  check('Five viewport sizes in both languages: task-first Learning, Activities and Progress; real-target coaching, remembered Escape/replay, direct lessons and native family controls.');
 }catch(error){report.layoutFailure={message:error.message,screen:await page.locator('#app').innerText().catch(()=>'')};await shot('failure').catch(()=>{});throw error;}
 finally{await context.close();}
}
