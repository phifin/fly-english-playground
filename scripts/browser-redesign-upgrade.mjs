import {guideFrame,revealStudyAction} from './browser-study-path.mjs';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {lookupSet} from '../src/academic-session.js';

const oldSite=new URL(process.env.ATLAS_BASELINE_URL),site=new URL(process.env.ATLAS_URL);
const {chromium}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)).href);
const browser=await chromium.launch({channel:process.env.ATLAS_BROWSER_CHANNEL||'chrome',chromiumSandbox:true,headless:true});
const context=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce',locale:'en-GB'});
const page=await context.newPage();
page.setDefaultTimeout(12000);
const ready=()=>page.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false');
const control=(action,value)=>page.locator('[data-action="'+action+'"]'+(value===undefined?'':'[data-value="'+value+'"]')+':visible').first();
const act=async(action,value)=>{await revealStudyAction(page,action,value);await control(action,value).click();await ready();};
const skip=async()=>{await guideFrame(page);if(await control('guide-skip').count())await act('guide-skip');};
const version=()=>page.locator('meta[name="atlas-release"]').getAttribute('content');
const snapshot=()=>page.evaluate(async()=>{
 const db=await new Promise((ok,fail)=>{const req=indexedDB.open('unfolding-atlas-learning');req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);});
 try{return await new Promise((ok,fail)=>{
  const tx=db.transaction(['profiles','events'],'readonly'),profiles=tx.objectStore('profiles').getAll(),events=tx.objectStore('events').getAll();
  tx.oncomplete=()=>ok({profiles:profiles.result,events:events.result});tx.onerror=()=>fail(tx.error);
 });}finally{db.close();}
});
try {
 // Deliver both static releases at the same browser origin. IndexedDB, active
 // learner and preferences survive the switch just as they do on Pages.
 const scope=site.href+'**';
 await page.route(scope,async route=>{
  const url=new URL(route.request().url()),path=url.pathname.slice(site.pathname.length);
  const response=await fetch(new URL(path+url.search,oldSite),{credentials:'omit',redirect:'error'});
  const headers=Object.fromEntries(response.headers);
  for(const h of ['content-encoding','content-length','transfer-encoding','connection'])delete headers[h];
  await route.fulfill({status:response.status,headers,body:Buffer.from(await response.arrayBuffer())});
 });
 await page.goto(site.href);await ready();
 const previousRelease=await version();
 await act('discover-start','academic');
 await page.locator('#traveler-name').fill('Release continuity learner');
 await page.locator('[data-form="create-profile"] button[value="play"]').click();await ready();
 await act('entry-beginner');await skip();await act('academic-track','ielts');await act('academic-start','roof-v1');
 if(await control('academic-word-menu').isVisible())await act('academic-word-menu');
 await act('academic-gloss','0');await act('academic-save-word','0');
 if(await control('academic-close-help').isVisible())await act('academic-close-help');
 const paper=lookupSet('roof-v1'),answers=paper.items.map((item,i)=>i===0?'TRUE':item.keys[0]);
 for(const [i,value] of answers.entries()){
  const response=page.locator('[data-form="academic-paper"] [name="q'+i+'"]');
  if(await response.first().getAttribute('type')==='radio'){
   const values=await response.evaluateAll(nodes=>nodes.map(el=>el.value));
   await response.nth(values.indexOf(value)).check();
  }else await response.fill(value);
 }
 await page.locator('[data-form="academic-paper"] button[type="submit"]').click();await ready();
 await page.locator('.academic-review').waitFor();
 await act('guidance-language','vi');
 const before=await snapshot(),record=before.events.find(e=>e.payload?.experience==='academic-practice-v1');
 assert.ok(record&&record.payload.supported,'Baseline recorded a supported attempt');
 assert.ok(before.events.some(e=>e.payload?.experience==='word-collection-v1'),'Baseline recorded a saved word');
 // The original screen can still be fetching optional assets. Let its last
 // response finish before replacing the document on the same origin.
 await page.waitForLoadState('networkidle');
 await page.unrouteAll({behavior:'wait'});await page.reload();await ready();
 const candidateRelease=await version();assert.notEqual(candidateRelease,previousRelease);
 assert.equal(await page.locator('html').getAttribute('lang'),'vi');
 const after=await snapshot();
 assert.deepEqual(after.profiles,before.profiles);
 for(const saved of before.events)assert.deepEqual(after.events.find(e=>e.id===saved.id),saved);
 await act('journal');await skip();await act('review');await skip();
 await act('section-tab','mistakes');
 const row=page.locator('.notebook-section li').filter({has:page.locator('[data-action="academic-record"][data-value="'+record.id+'"]')}).first();
 await row.locator('[data-action="academic-record"]').click();await ready();
 assert.ok(await page.locator('.correction-heading').innerText().then(s=>s.includes((answers.length-1)+' / '+answers.length)));
 await page.locator('[data-question="1"] details[open] blockquote').first().waitFor();
 await act('library');await skip();await act('course-vocabulary');
 await page.getByText(before.events.find(e=>e.payload?.experience==='word-collection-v1').payload.term,{exact:true}).first().waitFor();
 const summary={previousRelease,candidateRelease,preservedEvents:before.events.length,preservedProfiles:before.profiles.length,verified:['original account and preferences','assisted exam score and response','notebook correction','saved vocabulary']};
 await writeFile(new URL('../artifacts/redesign-upgrade.json',import.meta.url),JSON.stringify(summary,null,2));
 console.log(summary);
}finally{await browser.close();}
