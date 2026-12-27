// Reproducible lab trace. A fresh guest, the full release and normal motion on
// every pass. DevTools task time excludes network waits. No learner data is read.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {guideFrame,revealStudyAction} from './browser-study-path.mjs';
import assert from 'node:assert/strict';

const {chromium}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)));
const root=process.env.ATLAS_TRACE_DIR||'artifacts/trace';
const runs=Number(process.env.ATLAS_RUNS||3);
assert(Number.isSafeInteger(runs)&&runs>0);
const urls={candidate:process.env.ATLAS_URL};
if(process.env.ATLAS_BASELINE_URL)urls.baseline=process.env.ATLAS_BASELINE_URL;
for(const url of Object.values(urls))assert(['localhost','127.0.0.1','[::1]'].includes(new URL(url).hostname),'Use local release previews');
const browser=await chromium.launch({channel:process.env.ATLAS_BROWSER_CHANNEL||'chrome',chromiumSandbox:true});
const reports={};
async function sample(label){
 const dir=resolve(root,label);
 await mkdir(dir,{recursive:true});
 const report=reports[label]??={browser:browser.version(),cpu:4,results:[]};
 const ctx=await browser.newContext({serviceWorkers:'block',reducedMotion:'no-preference',locale:'vi',hasTouch:true,viewport:{width:390,height:844}});
 const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page),errors=[];
 const at=q=>page.locator(q).first();
 page.on('pageerror',err=>errors.push(err.message));
 page.setDefaultTimeout(14000);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:report.cpu});
 await cdp.send('Performance.enable');
 await page.addInitScript(()=>{
  window.probe={frames:[],tasks:[],removals:0};
  let last;
  function frame(t){if(last)probe.frames.push(t-last);last=t;requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
  new PerformanceObserver(list=>probe.tasks.push(...list.getEntries().map(t=>t.duration))).observe({type:'longtask',buffered:true});
  new MutationObserver(records=>{for(const r of records)if(r.target.id==='main'&&r.removedNodes.length)probe.removals++;})
   .observe(document,{childList:true,subtree:true});
 });
 const ready=()=>page.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false');
 const skip=async()=>{await guideFrame(page);const button=at('[data-action=guide-skip]:visible');if(await button.count()){await button.click();await ready();}};
 const go=async(name,value)=>{
  await revealStudyAction(page,name,value);
  await at('[data-action="'+name+'"]'+(value?'[data-value="'+value+'"]':'')+':visible').click();
  await ready();await skip();
 };
 const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
 const rows={};report.results.push(rows);
 const measure=async(name,fn)=>{
  const before=await metrics();
  if(name!=='start')await page.evaluate(()=>{probe.frames=[];probe.removals=0;probe.tasks=[];});
  await fn();await page.waitForTimeout(315);
  const end=await metrics(),result=await page.evaluate(()=>({frame:Math.round(Math.max(0,...probe.frames)),long:probe.tasks.length,removals:probe.removals}));
  for(const [label,key] of Object.entries({cpu:'TaskDuration',script:'ScriptDuration',layout:'LayoutDuration',style:'RecalcStyleDuration'}))result[label]=Math.round((end[key]-before[key])*1000);
  result.reflows=end.LayoutCount-before.LayoutCount;
  rows[name]=result;console.log(label,name,JSON.stringify(result));
 };
 const profile=report.results.length===1;
 try{
  if(profile){await cdp.send('Profiler.enable');await cdp.send('Profiler.start');}
  await measure('start',async()=>{await page.goto(urls[label]);await ready();await skip();});
  const release=await at('meta[name=atlas-release]').getAttribute('content');
  report.release??=release;
  assert.equal(release,report.release,'Build changed mid-run');
  await measure('welcome',async()=>{
   await go('start-traveler');await at('#traveler-name').fill('Mai');
   await at('button[value=play]').click();await ready();await skip();await go('entry-beginner');
  });
  await go('account');await go('settings');await go('section-tab','display');
  for(const [name,value] of [['quality','balanced'],['motion','full']]){
   await at('[data-setting='+name+']').selectOption(value);await ready();
  }
  await go('home');
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.motion),'full');
  const nav=async()=>{for(const id of ['library','journal','home'])await go(id);};
  await measure('first',nav);
  await measure('return',async()=>{await nav();await nav();});
  await measure('search',async()=>{
   await at('.open-search').click();const input=at('.lesson-finder input');
   await input.pressSequentially('ielts',{delay:60});await at('.finder-menu [role=option]').waitFor();await input.press('Escape');
  });
  await measure('exams',async()=>{await go('academic');await go('academic-track','ielts');await go('section-tab','practice');});
  await measure('shelf',async()=>{await go('academic-page','1');await go('academic-page','2');await go('section-tab','checks');});
  await measure('course',async()=>{await go('home');await go('course');await go('course-band','A2');await go('course-focus','grammar');await go('course-unit','course-a2-last-weekend-v1');});
  await measure('listen',async()=>{await go('home');await go('study-reading');await go('studio-dictation');});
  await measure('guide',async()=>{await go('help');await go('guide-replay');await go('account');});
  await measure('play',async()=>{await go('home');await go('section-tab','games');await go('atlas');});
  await measure('build',async()=>{for(const [id,slot] of [['boat','water'],['kite','sky'],['lantern','tree']]){await go('workshop-select',id);await go('workshop-place',slot);}});
  await measure('path',async()=>{await go('library');await go('path-open');});
  await measure('back',async()=>{await go('home');await nav();});
  // Seed the disposable guest only. Use valid two-minute activity intervals
  // so daily totals, backup validation, storage and the journal all run.
  await page.evaluate(async()=>{
   const {openStore}=await import('./src/storage.js');
   const db=await openStore();
   try{
    const snapshot=await db.exportAll(),profileId=snapshot.profiles[0].id;
    const now=Date.now();
    for(let i=0;i<3000;i++){
     const end=now-(i+1)*3600000;
     snapshot.events.push({id:'event-lab-'+i,profileId,kind:'mission',at:new Date(end).toISOString(),payload:{experience:'study-time-v1',start:end-120000,end}});
    }
    await db.importAll(snapshot);
   }finally{db.close();}
  });
  await page.reload();await ready();await skip();
  await at('.main-nav').waitFor();
  await measure('history',async()=>{await nav();await nav();});
  assert.deepEqual(errors,[]);
 }finally{
  if(profile){const {profile:data}=await cdp.send('Profiler.stop');await writeFile(dir+'/flows.cpuprofile',JSON.stringify(data));}
  await writeFile(dir+'/journeys.json',JSON.stringify(report,null,2));
  await ctx.close();
 }
}
function median(values){
 values.sort((a,b)=>a-b);
 const half=Math.floor(values.length/2);
 return (values[half]+values[Math.floor((values.length-1)/2)])/2;
}
try{
 for(let i=0;i<runs;i++){
  const labels=Object.keys(urls);
  for(const label of i%2?labels:labels.reverse())await sample(label);
 }
 for(const [label,{results}] of Object.entries(reports)){
  const flows=Object.keys(results[0]),metrics=Object.keys(results[0].start);
  const summary={};
  for(const name of [...flows,'total']){
   summary[name]={};
   for(const metric of metrics){
    const values=results.map(run=>{
     if(name!=='total')return run[name][metric];
     const all=flows.map(flow=>run[flow][metric]);
     return metric==='frame'?Math.max(...all):all.reduce((a,b)=>a+b,0);
    });
    summary[name][metric]=median(values);
   }
  }
  await writeFile(resolve(root,label,'medians.json'),JSON.stringify(summary,null,2));
  console.table(summary);
 }
}
finally{await browser.close();}
