// Compare two independently built directories on the same origin and profile.
// Only temporary browser state is used. No cloud or external requests are needed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {startServer} from '../serve.mjs';
const {chromium}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)));
const [old,latest]=[resolve(process.argv[2]),resolve('dist')];
const bytes=(root,file)=>readFileSync(join(root,file));
const read=(root,file)=>JSON.parse(bytes(root,file));
const report={};
for(const [target,dir] of [['before',old],['after',latest]]){
 const {releaseId,catalogue}=read(dir,'build-report.json');
 report[target]={releaseId,head:catalogue.head,questions:catalogue.questions};
}
report.delta=report.after.questions-report.before.questions;
assert(report.delta<0,'Supply the expanded release before the exclusions');
const basePath='/atlas-upgrade/';
const initial=await startServer({directory:old,port:0,basePath});
const port=initial.address().port;
const base='http://127.0.0.1:'+port+basePath;
let server=initial;
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true});
try{
 const context=await browser.newContext({serviceWorkers:'allow',viewport:{width:390,height:752},reducedMotion:'reduce'});
 let page=await context.newPage();
 page.setDefaultTimeout(15000);
 page.on('pageerror',e=>{throw e;});
 const el=q=>page.locator(q);
 const button=(a,k)=>el('[data-action="'+a+'"]'+(k?'[data-value="'+k+'"]':'')+':visible').first();
 const ready=async()=>{
  await page.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false');
  assert(!await el('.atlas-dialog.error[open]').count());
 };
 const go=async(a,k)=>{await button(a,k).click();await ready();};
 const skip=async()=>{if(await button('guide-skip').isVisible())await go('guide-skip');};
 const visit=async release=>{
  await page.goto(base);await ready();await skip();
  assert.equal(await el('meta[name=atlas-release]').getAttribute('content'),release);
 };
 const enter=async()=>{await go('library');await skip();await go('path-open');await skip();await go('path-tab','books');await skip();};
 const search=async q=>{
  const box=el('.book-query input');await box.fill(q);await box.press('Enter');await ready();
 };
 await visit(report.before.releaseId);
 await go('start-traveler');await el('#traveler-name').fill('Atlas reader');await el('button[value=play]').click();await ready();
 await go('entry-beginner');await skip();await enter();
 await go('path-book-kind','extract');await search('rebuild');
 const id=await el('.path-list [data-action=path-book-open]').first().getAttribute('data-value');
 assert.match(id,/:order$/);report.entry=id;
 await go('path-book-open',id);
 await go('path-book-start');await go('path-book-cover');
 const question=()=>el('.book-study .book-quote').innerText();
 const original=await question();
 const input=()=>el('[data-form=book-answer] input');
 await input().fill('kept through the correction');
 await go('path-book-list');
 await go('home');
 await new Promise(done=>server.close(done));
 server=await startServer({directory:latest,port,basePath});
 await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update();});
 await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting,null,{timeout:90000});
 await page.reload();await ready();await skip();
 assert.equal(await el('meta[name=atlas-release]').getAttribute('content'),report.before.releaseId);
 report.oldWorkerStillActive=true;
 await page.close();
 page=await context.newPage();
 await page.waitForTimeout(1200);
 await visit(report.after.releaseId);
 report.newWorkerAfterClose=true;
 await enter();await go('path-book-kind','extract');await search('rebuild');
 await el('.book-history summary').first().click();
 const active=await el('.path-list [data-action=path-book-open]').first().getAttribute('data-value');
 assert(active && active!==id && active.split(':').slice(1).join(':')===id.split(':').slice(1).join(':'));report.newEntry=active;
 assert.equal(await el('[data-action=path-book-open][data-value="'+id+'"]').count(),0);
 await go('path-book-resume',id);
 assert.match(await el('.book-study [role=status]').first().innerText(),/Earlier edition/);
 assert.equal(await question(),original);
 assert.equal(await input().inputValue(),'kept through the correction');
 await page.screenshot({path:'artifacts/revised-draft.png',fullPage:true});
 report.savedTextAndOriginalPrompt=true;
 await go('path-book-list');
 await go('path-book-open',active);await go('path-book-start');await go('path-book-cover');
 assert.equal(await input().inputValue(),'');
 report.newWorkIsSeparate=true;
 console.log(JSON.stringify(report,null,2));
}finally{await browser.close();server.close();}
