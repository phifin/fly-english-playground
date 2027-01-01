// Use the real production origins but fulfil every request from the split
// build outputs. No network, service worker, account, or prior cache required.
import {project,worker,backup,site} from '../src/content-delivery.js';
import {guideFrame} from './browser-study-path.mjs';
import {pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)));
const [shell,objects]=process.argv.slice(2);
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true});
const out='artifacts/fieldnotes';
await mkdir(out,{recursive:true});
try{
 for(const bad of [false,true]){
  const context=await browser.newContext({serviceWorkers:'block',reducedMotion:'reduce',hasTouch:true,
    viewport:{width:bad?360:1280,height:760}});
  const issues=[],requests=[];
  const headers={'access-control-allow-origin':site};
  await context.route('**/*',async route=>{
   const url=route.request().url();
   const source=[project,worker+'/',backup+'/'].find(s=>url.startsWith(s));
   if(!source)return route.abort();
   const path=url.slice(source.length).split('?')[0]||'index.html';
   if(path.includes('..'))return route.abort();
   if(source!==project){
    requests.push(url);
    if(bad&&source===worker+'/')return route.fulfill({headers,body:'incorrect public edition'});
   }
   try{await route.fulfill({headers,path:join(source===project?shell:objects,path)});}
   catch{issues.push(path);await route.abort().catch(()=>{});}
  });
  const page=await context.newPage();
  page.on('pageerror',e=>issues.push(e.message));
  page.setDefaultTimeout(8500);
  const find=selector=>page.locator(selector).first();
  const ready=()=>page.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false');
  const button=a=>find('[data-action="'+a+'"]:visible');
  const click=async a=>{await button(a).click();await ready();};
  const skip=async()=>{await guideFrame(page);if(await button('guide-skip').isVisible())await click('guide-skip');};
  const shot=async name=>{
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.screenshot({path:out+'/'+name+(bad?'-vi':'-en')+'.png'});
  };
  const search=async(query,kind)=>{
   await click('find-lessons');
   await find('.lesson-finder input').fill(query);
   await find('.lesson-finder [data-kind="'+kind+'"]').click();
   await ready();await skip();
  };
  try{
   await page.goto(project);await ready();
   await find('[data-action=guidance-language][data-value='+(bad?'vi':'en')+']').click();
   await click('start-traveler');
   await find('#traveler-name').fill('An');
   await find('button[value=play]').click();await ready();
   await click('entry-beginner');await skip();
   assert.equal(requests.length,0);
   await search('no evidence or evidence against','lesson');
   await button('path-book-start').waitFor();
   await shot('lesson');await click('path-book-start');await skip();
   await button('path-book-choice').locator('..').getByText('Not Given',{exact:true}).click();await ready();
   await find('[data-outcome=miss]').waitFor();await shot('feedback');
   await click('home');await skip();
   await search('choosing articles','extract');
   await click('path-book-start');await skip();
   await find('.book-quote mark').waitFor();await shot('read');
   const word=await find('.book-quote mark').innerText();
   await click('path-book-cover');
   await find('.book-options').getByText(word,{exact:true}).click();await ready();
   await find('[data-outcome=matched]').waitFor();await shot('recall');
   await click('home');await skip();
   await search('counting visitors to a reef','paper');
   const row=find('.exam-row-start[data-value="fieldnotes-reef-v1"]');
   await row.waitFor();
   const volume=await row.getAttribute('data-warm-book');
   assert.match(volume,/^[0-9a-f]{64}$/);
   const calls=()=>requests.filter(url=>url.includes(volume)).length;
   assert.equal(calls(),0);
   await page.evaluate(()=>{document.documentElement.dataset.quality='eco';});
   await row.hover();await page.waitForTimeout(240);
   assert.equal(calls(),0,'Eco avoids speculative requests');
   await page.mouse.move(0,0);
   await page.evaluate(()=>{document.documentElement.dataset.quality='balanced';});
   await row.hover();await page.waitForTimeout(450);
   assert.equal(calls(),1);
   await row.click();await ready();await skip();
   await find('[data-form=academic-paper]').waitFor();
   assert.equal(calls(),1);
   await shot('paper');
   assert.deepEqual(issues,[]);
   assert.equal(requests.some(u=>u.startsWith(backup+'/')),bad);
   console.log('First visit, failed answer, recall, exam prefetch and opening passed',{bad,requests:requests.length});
  }catch(e){
   console.error(issues,requests.slice(-2),(await page.locator('body').innerText()).slice(-380));
   await page.screenshot({path:out+'/error.png'});
   throw e;
  }finally{await context.close();}
 }
}finally{await browser.close();}
