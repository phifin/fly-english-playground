// Exercise the actual accepted catalogue under a Pages prefix. No personal accounts.
import {guideFrame} from './browser-study-path.mjs';
import {strict as assert} from 'node:assert';
import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {chromium,webkit}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)));
const root=process.env.ATLAS_URL,dir=process.env.ATLAS_BOOK_OUTPUT||'artifacts/books';
await mkdir(dir,{recursive:true});
const report={base:root,visits:[]};
const quick=process.env.ATLAS_QUICK_AUDIO;
async function visit(engine,width,language,offline){
 const browser=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{}:{channel:'chrome',chromiumSandbox:true});
 const context=await browser.newContext({viewport:{width,height:width<500?694:825},hasTouch:width<500,deviceScaleFactor:1,
  isMobile:width<500,reducedMotion:'reduce',serviceWorkers:offline?'allow':'block'});
 if(process.env.ATLAS_AXE_PATH)await context.addInitScript({path:process.env.ATLAS_AXE_PATH});
 const page=await context.newPage(),at=s=>page.locator(s),seen=[],errors=[],shots=[];
 const tag=[engine,width,language,offline?'saved':'online'].join('-');
 const log={tag,shots,errors,version:await browser.version(),checks:[]};
 report.visits.push(log);
 page.setDefaultTimeout(20000);
 page.on('request',req=>{if(req.url().includes('/volumes/'))seen.push(req.url());});
 page.on('pageerror',e=>errors.push(e.message));
 const ready=async()=>{
  await page.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false');
  assert(!await at('.atlas-dialog.error[open]').count(),(await at('.atlas-dialog.error[open]').allInnerTexts()).join());
  assert.deepEqual(errors,[]);
 };
 const button=(a,v)=>at('[data-action="'+a+'"]'+(v!=null?'[data-value="'+v+'"]':'')+':visible').first();
 const go=async(a,v)=>{const el=button(a,v);if(width<500)await el.tap();else{await el.focus();await el.press('Enter');}await ready();};
 const reachable=el=>el.evaluate(node=>{
  const r=node.getBoundingClientRect();
  return node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
 });
 const skip=async()=>{await guideFrame(page);if(await button('guide-skip').isVisible())await go('guide-skip');};
 const shot=async(name,check=false)=>{
  const file=tag+'-'+name+'.png';
  await page.screenshot({path:dir+'/'+file,fullPage:true});shots.push(file);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),file+' overflow');
  if(check&&process.env.ATLAS_AXE_PATH){
   const problems=await page.evaluate(async()=> (await axe.run('#app',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
   log.checks.push(name);assert.deepEqual(problems,[],file+' WCAG');
  }
 };
 const library=async()=>{await go('library');await skip();await go('path-open');await skip();await go('path-tab','books');await skip();};
 const choose=async()=>{await go('path-book-choice',0);await at('.book-feedback').waitFor();await go('path-book-next');};
 const enter=async()=>{await page.goto(root,{waitUntil:'domcontentloaded'});await ready();await skip();};
 try{
  await enter();
  log.release=await at('meta[name=atlas-release]').getAttribute('content');
  if(process.env.ATLAS_EXPECTED_RELEASE)assert.equal(log.release,process.env.ATLAS_EXPECTED_RELEASE);
  if(language==='vi')await go('guidance-language','vi');
  await go('start-traveler');await at('#traveler-name').fill(width===320?'Trần Nguyễn Khánh Linh '.padEnd(40,'W'):'Atlas learner');
  await at('button[value=play]').click();await ready();await go('entry-beginner');await skip();
  assert.equal(seen.length,0,'Volumes fetched at startup');
  await library();
  if(!quick){
   await shot('finder',true);
   if(width===320){
    await page.evaluate(()=>document.documentElement.style.fontSize='125%');
    await shot('finder-large');
    await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
   }
   const q=at('.book-filter input');
   const jump=at('.shelf-pager input');
   await jump.fill('3');await at('.shelf-pager [type=submit]').click();await ready();
   assert.equal(await jump.inputValue(),'3');
   await go('path-book-page',7);assert.equal(await jump.inputValue(),'2');
   await q.fill('zzzwontmatch');await q.press('Enter');await ready();
   assert.equal(await at('.path-list [data-action=path-book-open]').count(),0);
   await go('path-book-clear');await go('path-book-kind','foundation');
   await go('path-book-open','learn-agreement');
   await at('[data-guide-topic="book-intro"][data-guide-automatic]').waitFor();
   // A touch navigation can put the offline hint under a stationary mouse.
   const saveHelp=at('.book-study .context-help').first();
   await saveHelp.dispatchEvent('pointerover',{pointerType:'mouse'});
   assert.equal(await saveHelp.getAttribute('aria-expanded'),'false','Layout changes alone cannot open a tooltip');
   await saveHelp.dispatchEvent('pointerout',{pointerType:'mouse'});
   await shot('grammar');
   assert.ok(await reachable(at('.book-study .path-example')),'The worked example should be clear of the coach');
   assert.ok(await reachable(button('path-book-start')),'Start must be tappable without dismissing the example');
   if(width===320){
    await page.evaluate(()=>document.documentElement.style.fontSize='125%');
    await page.waitForFunction(()=>{
     const coach=document.querySelector('[data-guide-topic="book-intro"]');
     return coach&&coach.scrollHeight<=coach.clientHeight+1;
    });
    await shot('grammar-large');
    assert.ok(await reachable(button('guide-next')),'Next stays visible with larger text');
    await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
    await guideFrame(page);
   }
   await go('path-book-start');await go('path-book-choice',0);
   await shot('guided',true);await go('path-book-next');await go('path-book-help');await choose();
   await choose();await choose();await shot('review',true);await go('path-book-list');
   if(!await at('.book-refine').evaluate(e=>e.open))await at('.book-refine summary').click();
   await at('.book-filter [name=progress]').selectOption('done');
   await at('.book-filter .primary').click();await ready();
   assert.equal(await at('.shelf-list [data-progress=done][data-value=learn-agreement]').count(),1);
   assert.equal(await at('.shelf-list [data-progress=new]').count(),0);
  }
  await go('path-book-kind','listening');await shot('listening-index');
  await go('path-book-open','hear-our-breakfast-table');await shot('listen');
  if(offline){
   await go('path-book-save');
   assert.match(await at('.book-study [role=status]').innerText(),/saved|Đã lưu/i);
  }
  await go('path-book-start');
  await at('audio').evaluate(async el=>{el.muted=true;await el.play();await new Promise(resolve=>setTimeout(resolve,400));el.pause();});
  assert(await at('audio').evaluate(el=>el.currentTime>0));
  await go('path-book-help');await shot('transcript',true);
  await at('.book-options button').filter({hasText:'Mum'}).click();await ready();
  assert.match(await at('.book-feedback').innerText(),/Dad/);
  await shot('correction',true);await go('path-book-next');
  if(offline){
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:120000});
   await go('home');
   await page.evaluate(async()=>{for(const name of await caches.keys())if(name.startsWith('atlas-books:')&&name.endsWith('recent'))await caches.delete(name);});
   await context.setOffline(true);await page.reload();await ready();await skip();
   await library();await go('path-book-kind','listening');
   await go('path-book-resume','hear-our-breakfast-table');
   // A first visit can be a saved question. A visible tour must leave
   // the adjacent answer reachable without requiring a separate dismissal.
   await page.waitForTimeout(350);
   const option=button('path-book-choice',0);
   if(await at('[data-guide-topic="book-question"][data-guide-automatic]').isVisible()){
    assert.ok(await reachable(option),'A book introduction must leave the first answer usable');
   }
   await shot('resumed');
   assert.match(await at('.book-study .path-cap').innerText(),/2 \/ 4/);
  }
  await choose();await choose();await choose();await shot('audio-done');
  assert.equal(await at('.book-correction').count(),4);
  if(offline)await context.setOffline(false);
  if(quick)return;
  await go('path-book-list');await go('path-book-kind','extract');await shot('extracts',true);
  const track=at('.path-list [data-action=path-book-open][data-value$=":order"]').first();
  await at('.book-query input').fill('rebuild');await at('.book-query input').press('Enter');await ready();
  const id=await track.getAttribute('data-value');await go('path-book-open',id);
  const num=at('input[name=position]'),last=await num.getAttribute('max');
  assert(+last>=2);await num.fill(last);await num.press('Enter');await ready();
  assert.equal(await num.inputValue(),last);
  await go('path-book-start');await shot('read',true);
  await go('path-book-cover');await go('path-book-tile');await go('path-book-undo');
  const input=at('[data-form=book-answer] input');
  await input.fill('a remembered phrase');await go('path-book-list');await go('path-book-resume',id);
  assert.equal(await input.inputValue(),'a remembered phrase');
  await go('path-book-help');await shot('rebuild',true);
  await input.press('Enter');await ready();await shot('comparison');await go('path-book-next');
  await go('path-book-list');await go('path-book-kind','paper');
  await at('.book-query input').fill('IELTS');await at('.book-query input').press('Enter');await ready();
  assert(await at('.path-list [data-action=path-book-open]').count()>0);
  await shot('exam-index');
  await go('path-book-open');await shot('exam-entry');
  assert.equal(await at('.atlas-dialog.error[open]').count(),0);
  log.volumeRequests=seen.length;
  assert.equal(new Set(seen).size,seen.length,'Repeated volume '+seen.find((url,i)=>seen.indexOf(url)!==i));
  if(width===320){
   await go('journal');await skip();
   assert.equal(await at('.week-strip > li').count(),7);
   assert.equal(await at('.week-strip .studied').count(),1);
   assert.match(await at('[data-finder-summary]').innerText(),/Có hỗ trợ 3 .*Không dùng gợi ý 5/);
   await at('.week-strip').scrollIntoViewIfNeeded();
   await shot('week');
   await button('account').focus();
   await shot('long-name');
   await go('path-books');await skip();await at('.book-filter').waitFor();
  }
 }catch(error){await page.screenshot({path:dir+'/'+tag+'-failure.png'}).catch(()=>{});throw error;}
 finally{
  await browser.close();
  await writeFile(dir+'/results.json',JSON.stringify(report,null,2));
 }
}
try{
 await visit('chromium',320,'vi',true);
 if(!quick){
  await visit('chromium',1250,'en',false);
  if(process.env.ATLAS_BOOK_WEBKIT)await visit('webkit',390,'vi',false);
 }
 console.log('Verified lesson journeys',JSON.stringify(report));
}catch(e){console.error(e);process.exitCode=1;}
