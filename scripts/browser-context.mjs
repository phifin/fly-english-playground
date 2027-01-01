import {assetNames} from './browser-assets.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {revealStudyAction} from './browser-study-path.mjs';

export async function verifyContextJourney({newContext,observe,ready,noError,axe,base,directory,check,readImportState}){
 const context=await newContext({viewport:{width:360,height:740},hasTouch:true});
 const page=await context.newPage();
 observe(page);
 const shot=name=>page.screenshot({path:fileURLToPath(new URL('release-context-'+name+'.png',directory))});
 const button=(name,value)=>page.locator('[data-action="'+name+'"]'+(value?'[data-value="'+value+'"]':'')+':visible').first();
 const act=async(name,value)=>{
  await revealStudyAction(page,name,value);
  await button(name,value).click();await ready(page);await noError(page);
 };
 const snapshot=async()=>(await page.evaluate(readImportState)).snapshot.events;
 const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
 const requests=[];
 const logical=await assetNames(base);
  page.on('request',request=>requests.push(logical(request.url())));
 try{
  await page.goto(base.href);await ready(page);await act('guidance-language','vi');await act('start-traveler');
  await page.locator('#traveler-name').fill('Minh');
  await page.locator('button[value=play]').click();await ready(page);await act('entry-beginner');
  await act('guide-skip');const events=await snapshot();
  assert.equal(requests.filter(r=>r.includes('workshops/')).length,0);
  await act('atlas-tour');await act('atlas-next');await act('atlas-back');
  await act('atlas-next');await page.keyboard.press('Escape');await ready(page);
  await page.reload();await ready(page);await act('atlas-tour');
  const stop=page.locator('.product-tour');
  for(const id of ['goal','play','build','adventure','to-study','path','open-words','words','collection','sound','open-exams','exams','to-progress','week','review','to-help','help','to-account','account']){
   await stop.waitFor();
   assert.equal(await stop.getAttribute('data-guide-step'),id);
   await page.waitForFunction(()=>{
    const box=document.querySelector('.product-tour')?.getBoundingClientRect();
    const target=document.querySelector('[data-guide-target]')?.getBoundingClientRect();
    return box&&target&&box.width>0&&box.y>=0&&box.bottom<=innerHeight+1&&target.bottom>0&&target.y<innerHeight
     &&(target.bottom<=box.top||box.bottom<=target.top);
   },null,{timeout:4000});
   const highlight=page.locator('[data-guide-target]');
   if(['play','build','adventure'].includes(id)){
    assert.equal(await highlight.locator('.game-preview').count(),1);
    assert.equal(await highlight.locator('p').count(),1);
   }
   if(['words','account','adventure','to-study','to-help','help'].includes(id))await shot('tour-'+id);
   if(id.startsWith('to-')||id.startsWith('open-')){
    await highlight.tap();await ready(page);await noError(page);
   }else await act(id==='account'?'atlas-finish':'atlas-next');
  }
  await act('atlas-tour');await stop.locator('select').selectOption('exams');await ready(page);
  assert.equal(await stop.getAttribute('data-guide-step'),'exams');
  await act('atlas-skip');
  assert.deepEqual(await snapshot(),events,'The tour never creates an exposure, assessment, score or lesson');
  await act('goals');
  const spacing=await page.evaluate(()=>{
   const row=document.querySelector('.goal-time-row'),box=row.getBoundingClientRect();
   const tick=row.querySelector('input').getBoundingClientRect(),label=row.querySelector('label span').getBoundingClientRect();
   return {aligned:tick.bottom>=label.top&&label.bottom>=tick.top,space:document.querySelector('[data-form="learning-goal"] .primary').getBoundingClientRect().top-box.bottom};
  });
  assert.ok(spacing.aligned&&spacing.space>=6,'The time checkbox must remain beside its label and away from Save');
  await act('library');await act('language-workshops');
  assert.equal(requests.filter(r=>/workshops\/book-/.test(r)).length,0);
  const rows=page.locator('.context-row'),search=page.locator('[data-context-filter=query]');
  assert.equal(await rows.count(),6);
  await act('context-page','1');await page.locator('[data-context-filter=strand]').selectOption('grammar');
  assert.equal(await rows.count(),6);
  await search.fill('no such topic zzz');assert.equal(await rows.count(),0);
  await act('context-clear');await search.fill('Hello Im Anna');
  assert.equal(await rows.count(),1);
  await page.setViewportSize({width:320,height:680});
  await page.addStyleTag({content:'html{font-size:125% !important}'});
  assert.ok(await fits());await shot('search-vi');
  await act('context-open');
  await page.goBack();await search.waitFor();assert.equal(await search.inputValue(),'Hello Im Anna');
  await page.goForward();await page.locator('.context-source').waitFor();
  await act('context-begin');
  await page.locator('[data-guide-automatic][data-guide-topic="context-question"]').waitFor({timeout:5000});
  await act('guide-skip');await page.locator('.context-choice').last().tap();
  const submit=async()=>{await page.locator('[data-form=context-check] [type=submit]').click();await ready(page);await noError(page);};
  await submit();await page.locator('.context-proof.revise blockquote').waitFor();
  assert.deepEqual(await page.locator('.context-proof dt').allTextContents(),['Bạn trả lời','Đáp án']);
  assert.ok(await fits());await shot('correction-vi');
  await act('context-evidence');assert.match(await page.locator('.context-line').innerText(),/small town/);
  await act('context-return');await act('context-next');
  const response=page.locator('input[name=response]');
  await response.fill('my draft');await act('home');await page.reload();await ready(page);
  await page.locator('[data-home-recommended][data-action=language-workshops]').click();await ready(page);
  assert.equal(await response.inputValue(),'my draft');
  await page.setViewportSize({width:1200,height:820});await act('guidance-language','en');
  const hint=button('context-hint');
  await hint.hover();
  assert.ok(await hint.evaluate(el=>{
   const css=getComputedStyle(el);
   return Math.min(parseFloat(css.paddingLeft),parseFloat(css.paddingRight))>=10&&parseFloat(css.borderRadius)>=8;
  }),'Hover tint needs inset space on both sides of the text');
  await axe('English in context written response',page);
  for(let i=0;i<4;i++){
   await response.fill('try again');await submit();await act('context-next');
  }
  await page.locator('[data-action=context-again]').waitFor();
  await page.locator('[data-guide-automatic][data-guide-topic="context-results"]').waitFor({timeout:5000});
  await act('guide-skip');
  const attempts=(await snapshot()).filter(e=>e.payload?.experience==='context-practice-v1');
  assert.deepEqual(attempts.map(e=>e.kind),['attempt']);
  await act('journal');assert.equal(await page.locator('.week-strip > li').count(),7);
  await act('review');await act('notebook-details');
  await page.locator('.notebook-section .journal-summary').waitFor();
  await act('library');await act('language-workshops');await rows.first().hover();await shot('shelf-en');
  await axe('English in context catalogue',page);
  assert.equal(requests.filter(r=>r.includes('voa-audio.voanews.eu')).length,0);
  check('Walked the full product tour, paused and resumed without a learning record. Filtered the published library, revisited a result with Back and Forward, recovered typing, submitted and inspected a wrong answer.');
 }finally{await context.close();}
}
