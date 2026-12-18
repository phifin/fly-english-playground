// Compare two independently built directories on the same origin and profile.
// Only temporary browser state is used. No cloud or external requests are needed.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {startServer} from '../serve.mjs';
import {hash} from './register.mjs';
const {chromium}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)));
const [old,latest]=[resolve(process.argv[2]),resolve('dist')];
const bytes=(root,file)=>readFileSync(join(root,file));
const read=(root,file)=>JSON.parse(bytes(root,file));
const report={};
const index='data/published/catalogue.json';
const code=root=>readdirSync(join(root,'src'),{recursive:true}).filter(p=>p.endsWith('.js')).sort().map(p=>{
 const data=bytes(root,'src/'+p);
 return [p,hash(p==='catalogue.js'?data.toString().replace(hash(bytes(root,index)),'__ATLAS_CONTENT_DIGEST__'):data)];
});
assert.deepEqual(code(old),code(latest));
report.modules=code(old).length;
report.sourceDigest=hash(JSON.stringify(code(old)));
for(const [target,dir] of [['before',old],['after',latest]]){
 const {releaseId,catalogue}=read(dir,'build-report.json');
 report[target]={releaseId,head:catalogue.head,questions:catalogue.questions};
}
report.delta=report.after.questions-report.before.questions;
assert(report.delta>0);
const basePath='/atlas-upgrade/';
const initial=await startServer({directory:old,port:0,basePath});
const port=initial.address().port;
const base='http://127.0.0.1:'+port+basePath;
let server=initial;
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true});
try{
 const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:752},reducedMotion:'reduce'});
 const page=await context.newPage();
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
 await search('who saw the error');assert(!await button('path-book-open','apply-who-saw-the-error').isVisible());
 await go('path-book-kind','listening');
 const listen='hear-our-breakfast-table';
 await go('path-book-open',listen);await go('path-book-start');await go('path-book-help');
 await el('.book-options button').filter({hasText:'Mum'}).click();await ready();await go('path-book-next');
 const cap=()=>el('.book-study .path-cap').innerText();
 const question=()=>el('.book-study .book-quote').innerText();
 const prompt=await question();
 assert.match(await cap(),/2 \/ 4/);
 await go('home');
 await new Promise(done=>server.close(done));
 server=await startServer({directory:latest,port,basePath});
 await visit(report.after.releaseId);
 await enter();await go('path-book-kind','listening');await go('path-book-resume',listen);
 assert.match(await cap(),/2 \/ 4/);assert.equal(await question(),prompt);
 for(let i=0;i<3;i++){await go('path-book-choice','0');await go('path-book-next');}
 const first=await el('.book-correction').first().innerText();
 assert.match(first,/Mum/);assert.match(first,/Dad/);
 report.priorAnswerAndDraft=true;
 await go('path-book-list');
 const check=async(kind,q,id)=>{
  await go('path-book-kind',kind);await search(q);await go('path-book-open',id);
  assert(await el('.book-study').isVisible());
  await go('path-book-list');
 };
 await check('listening','inconvenient footnote','hear-the-inconvenient-footnote');
 await check('listening','a colour that disappears','hear-a-colour-that-disappears-v2');
 await check('lesson','who saw the error','apply-who-saw-the-error');
 await go('path-book-kind','extract');await search('brief-nov23');
 const target=await el('.path-list [data-action=path-book-open]').first().getAttribute('data-value');
 const current=read(latest,index).extracts.find(g=>g.id.startsWith('brief-nov23')&&g.active);
 assert(current && target.startsWith(current.id+':'));
 const corrupt=route=>route.fulfill({status:200,body:'invalid'});
 await page.route('**/volumes/**',corrupt);
 await go('path-book-open',target);
 assert(await button('path-book-retry').isVisible());
 await page.unroute('**/volumes/**',corrupt);
 await go('path-book-retry');await go('path-book-start');
 assert(await el('.book-study').isVisible());
 report.discovered=['lesson','listening','correction',target];
 report.rejectedCorruptionAndRetried=true;
 console.log(JSON.stringify(report,null,2));
}finally{await browser.close();server.close();}
