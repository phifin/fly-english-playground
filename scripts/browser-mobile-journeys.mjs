import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const engines=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)).href);
const base=process.env.ATLAS_URL,dir=process.env.ATLAS_MOBILE_ARTIFACTS||'artifacts/mobile-audit';
await mkdir(dir,{recursive:true});
for(const engine of (process.env.ATLAS_MOBILE_ENGINES||'chromium,webkit').split(',')){
 const browser=await engines[engine].launch(engine==='chromium'?{channel:'chrome',chromiumSandbox:true}:{});
 const ctx=await browser.newContext({viewport:{width:360,height:640},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 const p=await ctx.newPage();p.setDefaultTimeout(10000);
 const errors=[],checks=[],measure={};p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false');
 const button=(action,value)=>p.locator('[data-action="'+action+'"]'+(value?'[data-value="'+value+'"]':'')+':visible').first();
 const tap=async(action,value)=>{await button(action,value).tap();await ready();};
 const skip=async()=>{if(await button('guide-skip').isVisible())await tap('guide-skip');};
 const shot=name=>p.screenshot({path:dir+'/'+engine+'-'+name+'.png'});
 const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Fits the current visual width');
 const details=name=>p.locator('[data-study-category="'+name+'"]');
 try{
  await p.goto(base);await ready();
  if(process.env.ATLAS_EXPECTED_RELEASE)assert.equal(await p.locator('meta[name=atlas-release]').getAttribute('content'),process.env.ATLAS_EXPECTED_RELEASE);
  await shot('welcome');await tap('guidance-language','vi');await tap('start-traveler');await p.locator('#traveler-name').fill('River');
  await p.locator('button[value=play]').tap();await ready();await tap('entry-beginner');await skip();await fits();await shot('home-vi');
  await tap('library');await skip();
  measure.headerPx=await p.locator('.masthead').evaluate(e=>e.offsetHeight);
  measure.examTop=await details('exam').evaluate(e=>Math.round(e.getBoundingClientRect().top+scrollY));
  assert.ok(measure.headerPx<125,'Navigation leaves room for study at 360 px');
  assert.ok(await details('exam').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),'An exam candidate can read the complete category before scrolling');
  assert.equal(await p.locator('.study-area[open]').count(),0);
  await shot('study-vi');await details('reading').tap();assert.equal(await button('studio-dictation').isVisible(),true);
  await details('exam').tap();assert.equal(await p.locator('.study-area[open]').count(),1);
  const ielts=button('academic-track','ielts');await ielts.scrollIntoViewIfNeeded();
  measure.rowInset=await ielts.evaluate(e=>parseFloat(getComputedStyle(e).paddingLeft));assert.ok(measure.rowInset>=10);
  const openTop=await p.evaluate(()=>scrollY);await shot('study-exams');
  checks.push('Named category selection, illustrated index, readable insets and one expanded group in Vietnamese');
  let releaseModule;const gate=new Promise(resolve=>{releaseModule=resolve;});
  await p.route('**/src/academic.js',async route=>{await gate;await route.continue();});
  try{
   await ielts.tap();const modal=p.locator('dialog.atlas-wait[open]');await modal.waitFor();
   const rect=await modal.boundingBox();assert.ok(Math.abs(rect.y+rect.height/2-320)<14,'Foreground wait is centered vertically');
   assert.ok(await modal.locator('h2').innerText().then(t=>t.includes('luyện thi')));await shot('foreground-wait');
  }finally{releaseModule();}
  await ready();await skip();await p.locator('[data-action=academic-start]:visible').first().waitFor();
  await p.goBack();await p.waitForFunction(()=>!!document.querySelector('.study-area[open] summary[data-study-category=exam]'));await ready();
  assert.ok(Math.abs(await p.evaluate(()=>scrollY)-openTop)<8,'Browser Back restores the open area and its reading position');
  checks.push('Slow foreground exam opening, focus release, English exam entry, Back to the selected shelf at its previous position');
  await tap('guidance-language','en');await details('reading').tap();await tap('course-readings');await skip();await tap('course-book','red-box-v1');await skip();
  await tap('course-read-turn','1');await p.goBack();await button('course-book','red-box-v1').waitFor();await ready();
  await p.goForward();await button('course-read-turn').waitFor();await ready();await shot('returned-reader');
  checks.push('Reader to shelf with native Back, Forward to the previously open book');
  await tap('account');await skip();await p.setViewportSize({width:320,height:568});await fits();await shot('account-320');
  await tap('goals');await skip();await fits();await shot('goals-320');
  await p.setViewportSize({width:740,height:360});await fits();await shot('landscape-goals');
  await tap('library');await skip();await p.setViewportSize({width:320,height:568});
  await p.addStyleTag({content:'html {font-size:125% !important}'});await fits();await details('everyday').tap();await fits();await shot('study-large-text');
  assert.ok(await p.locator('.main-nav button').evaluateAll(buttons=>buttons.length===4&&buttons.every(button=>{
   const text=document.createRange();text.selectNodeContents(button);
   const rects=Array.from(text.getClientRects()),box=button.getBoundingClientRect();
   return rects.length===1&&rects[0].left>=box.left&&rects[0].right<=box.right;
  })),'Enlarged English tab names stay in one piece within each touch target');
  checks.push('Phone account and goals, landscape, reduced motion and 125% root text in a narrow study shelf');
  assert.deepEqual(errors,[]);
  await writeFile(dir+'/'+engine+'-journeys.json',JSON.stringify({version:browser.version(),engine,measure,checks,errors},null,2));console.log(engine,browser.version(),measure,checks.length,'journeys');
 }finally{await ctx.close();await browser.close();}
}
