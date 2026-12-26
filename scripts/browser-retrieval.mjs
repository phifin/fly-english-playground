// Same local HTTP origin shape and browser. Navigation time includes the
// control, render and Playwright scheduling. Parse timings are separate.
import {guideFrame} from './browser-study-path.mjs';
import {writeFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)));
const browser=await chromium.launch({channel:process.env.ATLAS_BROWSER_CHANNEL||'chrome',chromiumSandbox:true});
const dir=new URL('../artifacts/',import.meta.url);
await mkdir(dir,{recursive:true});
const profile=process.env.ATLAS_RETRIEVAL_PROFILE||'mobile';
assert.ok(['mobile','desktop','slow'].includes(profile));
const report={browser:await browser.version(),runs:[],profile,viewport:profile==='desktop'?{width:1280,height:800}:{width:360,height:760}};
if(profile==='slow')report.network={offline:false,latency:100,downloadThroughput:500000,uploadThroughput:125000};
const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
async function sample(label,offline){
 const ctx=await browser.newContext({viewport:report.viewport,reducedMotion:'reduce',hasTouch:profile!=='desktop',serviceWorkers:offline?'allow':'block'});
 const page=await ctx.newPage(),run={label,offline};report.runs.push(run);
 const url=process.env[label==='before'?'ATLAS_BASELINE_URL':'ATLAS_URL'];
 const at=s=>page.locator(s);
 const ready=()=>page.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false');
 const go=async(name,value)=>{
  await at(`[data-action="${name}"]${value==null?'':'[data-value="'+value+'"]'}:visible`).first().click();await ready();
 };
 const skip=async()=>{await guideFrame(page);if(await at('[data-action=guide-skip]:visible').count())await go('guide-skip');};
 const cdp=await ctx.newCDPSession(page);
 if(report.network){
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions',report.network);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 }
 const heap=async()=>{await cdp.send('HeapProfiler.collectGarbage');return (await cdp.send('Runtime.getHeapUsage')).usedSize;};
 async function elapsed(fn){const start=performance.now();await fn();return Math.round(performance.now()-start);}
 try{
  run.startMs=await elapsed(async()=>{await page.goto(url);await ready();});
  run.release=await at('meta[name="atlas-release"]').getAttribute('content');
  await go('start-traveler');await at('#traveler-name').fill('Mai');await at('button[value=play]').click();
  await ready();await go('entry-beginner');await skip();await go('library');await skip();
  if(offline){
   await page.waitForFunction(()=>Boolean(navigator.serviceWorker?.controller),null,{timeout:120000});
   await go('account');await go('offline-learning');
   const id=label==='before'?'paths':'drills',box=at(`[data-offline-collection="${id}"]`);
   await box.waitFor();
   run.download=await elapsed(async()=>{await go('offline-download',id);await box.locator('.offline-ready').waitFor({timeout:150000});});
   run.savedBytes=await page.evaluate(async()=>{const c=await caches.open((await caches.keys()).find(n=>n.startsWith('atlas-static:')));
    const files=new Set((await c.keys()).map(r=>r.url));
    const data=await (await c.match(new URL('offline-manifest.json',location.href).href)).json();
    return data.files.filter(x=>files.has(new URL(x.path,location.href).href)).reduce((n,f)=>n+f.bytes,0);});
   await ctx.setOffline(true);
   run.offlineReload=await elapsed(async()=>{await page.reload();await ready();await skip();});
   await go('library');await skip();await go('path-open');await skip();
   if(label==='after'){
    await go('path-deepen');await go('path-drill-track');await go('path-drill-open');
    const input=at('[data-form=drill-answer] input');
    await input.fill('my answer');await input.press('Enter');await ready();
    await at('.path-example[role=status]').waitFor();
   }else{
    await go('path-tab','fields');await go('path-field-open');await go('path-field-next');await go('path-field-pick',0);
   }
   await page.screenshot({path:new URL('retrieval-offline-'+label+'.png',dir).pathname});return;
  }
  run.startBytes=await page.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+r.decodedBodySize,0));
  run.requests=await page.evaluate(()=>performance.getEntriesByType('resource').length);
  run.pending=await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>/\/(drills|fields)\//.test(r.name)).length);
  assert.equal(run.pending,0);
  run.baseHeap=await heap();
  run.route=await elapsed(()=>go('path-open'));await skip();
  run.routeHeap=await heap();
  if(label==='after'){
   run.focus=await elapsed(()=>go('path-deepen'));
   const searches=[];
   for(const area of ['listen','read','writing','partners','grammar']){
    await at('.drill-shelf [name=area]').selectOption(area);
    searches.push(await elapsed(async()=>{await at('.drill-shelf button').click();await ready();}));
   }
   run.focusSearch=median(searches);
   await go('path-drill-track');run.round=await elapsed(()=>go('path-drill-open'));
   run.focusHeap=await heap();await go('path-drill-track');
   run.warmRound=await elapsed(()=>go('path-drill-open'));
   await go('path-drill-track');
  }
  run.library=await elapsed(()=>go('path-tab','fields'));
  const samples=[];
  for(const q of ['airport','book','flight','work','computer']){
   await at('.field-search input').fill(q);
   samples.push(await elapsed(async()=>{await at('.field-search input').press('Enter');await ready();}));
  }
  run.search=median(samples);
  run.lesson=await elapsed(()=>go('path-field-open'));
  await go('path-field-shelf');
  run.warmLesson=await elapsed(()=>go('path-field-open'));
  run.next=await elapsed(()=>go('path-field-next'));
  run.libraryHeap=await heap();
  run.books=await page.evaluate(async()=>{
   const rows=[];
   for(const r of performance.getEntriesByType('resource').filter(r=>/\/(drills|fields)\//.test(r.name))){
    const text=await (await fetch(r.name)).text(),times=[];
    for(let i=0;i<15;i++){const start=performance.now();JSON.parse(text);times.push(performance.now()-start);}
    rows.push({pack:r.name.split('published/')[1],decoded:r.decodedBodySize,parseMs:times.sort((a,b)=>a-b)[7]});
   }
   return rows;
  });
  if(label==='after'){
   for(const prefix of ['fields/','drills/']){
    const hits=run.books.filter(x=>x.pack.startsWith(prefix));
    assert.equal(hits.length,2,'Expected one directory and one book across both opens of '+prefix);
   }
  }
 }finally{await ctx.close();}
}
try{
 for(const label of ['before','after','after','before','before','after'])await sample(label,false);
 if(profile==='mobile')for(const label of ['before','after'])await sample(label,true);
}finally{
 await browser.close();
 await writeFile(new URL(profile==='mobile'?'retrieval.json':'retrieval-'+profile+'.json',dir),JSON.stringify(report,null,2)+'\n');
 console.log(report.runs.map(({label,offline,books,...r})=>({label,offline,...r})));
}
