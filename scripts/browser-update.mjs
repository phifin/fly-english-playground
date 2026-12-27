// Pass two built dist directories that support the update protocol. The test
// origin is temporary. Nothing is published or written to a real profile.
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {startServer} from './serve.mjs';
import {guideFrame,revealStudyAction} from './browser-study-path.mjs';

const {chromium,webkit}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)));
const [old,next]=process.argv.slice(2);
const release=async dir=>JSON.parse(await readFile(resolve(dir,'offline-manifest.json'))).releaseId;
const before=await release(old),after=await release(next);
assert.notEqual(before,after);
const basePath='/atlas-test/';
let server=await startServer({directory:old,port:0,basePath});
const port=server.address().port,url='http://127.0.0.1:'+port+basePath;
const engine=process.env.ATLAS_UPDATE_ENGINE||'chromium';
assert(['chromium','webkit'].includes(engine));
const browser=await (engine==='webkit'?webkit.launch():chromium.launch({channel:'chrome',chromiumSandbox:true}));
const errors=[];
try{
 const ctx=await browser.newContext({serviceWorkers:'allow',locale:process.env.ATLAS_UPDATE_LOCALE||'vi',hasTouch:true,viewport:{width:320,height:640}});
 ctx.setDefaultTimeout(16000);
 const ready=page=>page.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false');
 const skip=async page=>{
  await ready(page);await guideFrame(page);
  const skip=page.locator('[data-action="guide-skip"]:visible').first();
  if(await skip.count()){await skip.click();await ready(page);}
 };
 const go=async(page,action,value)=>{
  await revealStudyAction(page,action,value);
  await page.locator('[data-action="'+action+'"]'+(value?'[data-value="'+value+'"]':'')+':visible').first().click();
  await skip(page);
 };
 const modal=page=>page.locator('.release-update[open]');
 async function visit(){
  const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{sessionStorage.opens=String(Number(sessionStorage.opens||0)+1);});
  await page.goto(url);await skip(page);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:90000});
  assert.equal(await modal(page).count(),0);
  assert.equal(await page.locator('meta[name=atlas-release]').getAttribute('content'),before);
  return page;
 }
 const a=await visit(),b=await visit();
 await go(b,'start-traveler');
 const input=b.locator('#traveler-name');
 await input.fill('Mai');
 await new Promise(resolve=>server.close(resolve));
 server=await startServer({directory:next,port,basePath});
 await a.evaluate(async()=>{await (await navigator.serviceWorker.ready).update();});
 await modal(a).waitFor({timeout:90000});
 assert.equal(await modal(b).count(),0);
 assert.equal(await input.inputValue(),'Mai');
 await a.keyboard.press('Escape');
 await a.touchscreen.tap(2,2);
 assert.equal(await modal(a).count(),1);
 assert(await modal(a).locator('button').evaluate(b=>b===document.activeElement||document.activeElement===b.closest('dialog')));
 assert(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await modal(a).evaluate(dialog=>Promise.all(dialog.getAnimations().map(animation=>animation.finished)));
 await a.screenshot({path:'artifacts/update-'+engine+'-narrow.png'});
 await modal(a).locator('button').click();
 await modal(a).locator('[role=status]:visible').waitFor();
 assert.match(await modal(a).innerText(),/other Atlas tabs|thẻ Atlas khác/);
 assert.equal(await input.inputValue(),'Mai');
 await b.locator('button[value=play]').click();
 await modal(b).waitFor();
 await a.setViewportSize({width:1353,height:760});
 await a.screenshot({path:'artifacts/update-'+engine+'-wide.png'});
 await modal(a).locator('button').click();
 for(const page of [a,b]){
  await page.waitForFunction(id=>document.querySelector('meta[name=atlas-release]')?.content===id,after);
  await ready(page);
  assert.equal(await page.evaluate(()=>sessionStorage.opens),'2');
  assert.equal(await modal(page).count(),0);
  assert.equal(await page.evaluate(async()=>{
   const db=await (await import('./src/storage.js')).openStore();
   try{return (await db.listProfiles())[0].name;}finally{db.close();}
  }),'Mai');
 }
 await b.close();
 await skip(a);
 await go(a,'entry-beginner');
 const timed=async()=>{
  await go(a,'academic');
  await go(a,'academic-track','toefl');
  await go(a,'section-tab','checks');
  await go(a,'academic-timed','replica-check-v1');
 };
 await timed();
 const choice=a.locator('[data-form=academic-paper] [name=q0]').first();
 await choice.check();
 const attempts=()=>a.evaluate(async()=>{
  const db=await (await import('./src/storage.js')).openStore();
  try{return (await db.exportAll()).events.filter(e=>e.payload?.experience==='academic-open-v1').map(e=>e.id);}
  finally{db.close();}
 });
 const opened=await attempts();
 assert.equal(opened.length,1);
 await new Promise(resolve=>server.close(resolve));
 server=await startServer({directory:old,port,basePath});
 await a.evaluate(async()=>{await (await navigator.serviceWorker.ready).update();});
 await a.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting,null,{timeout:90000});
 assert.equal(await modal(a).count(),0);
 assert(await choice.isChecked());
 await a.locator('.main-nav [data-action=home]').click();
 await modal(a).waitFor();
 await modal(a).locator('button').press('Enter');
 await a.waitForFunction(id=>document.querySelector('meta[name=atlas-release]')?.content===id,before);
 await skip(a);
 await go(a,'academic');
 await go(a,'academic-track','toefl');
 await go(a,'section-tab','checks');
 await go(a,'academic-start','replica-check-v1');
 assert(await choice.isChecked());
 assert(await a.locator('practice-clock').isVisible());
 assert.deepEqual(await attempts(),opened);
 assert.equal(await a.evaluate(()=>sessionStorage.opens),'3');
 assert.deepEqual(errors,[]);
 console.log(engine,'Both tabs reloaded once. The learner, timed session and selected answer survived.',before,after);
}finally{
 await browser.close();
 server.close();
}
