// Compare two static builds under the same network conditions in one browser.
// A populated guide rectangle is a DOM milestone, not a measure of human perception.
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const {chromium}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)));
const urls=[process.env.ATLAS_BASELINE_URL,process.env.ATLAS_URL];
if(urls.some(url=>!url))throw Error('Set ATLAS_BASELINE_URL and ATLAS_URL to two built previews.');
const browser=await chromium.launch({channel:process.env.ATLAS_BROWSER_CHANNEL||'chrome',chromiumSandbox:true});
const samples=[[],[]];

async function firstVisit(url){
 const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},locale:'vi',isMobile:true,hasTouch:true});
 try{
  const page=await context.newPage();
  const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:75,downloadThroughput:1500000,uploadThroughput:500000});
  await page.addInitScript(()=>{
   const times=window.firstVisit={};
   const observer=new MutationObserver(()=>{
    if(!times.ready&&document.querySelector('#app[aria-busy=false]'))times.ready=performance.now();
    const shade=document.querySelector('.coach-shade:not([hidden])');
    if(times.ready&&shade?.getBoundingClientRect().width&&document.querySelector('[data-guide-automatic]:not([hidden])')){
     times.guide=performance.now();
     times.delay=times.guide-times.ready;
     observer.disconnect();
    }
   });
   observer.observe(document,{subtree:true,attributes:true,childList:true});
  });
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.firstVisit.guide);
  return await page.evaluate(()=>({
   release:document.querySelector('meta[name="atlas-release"]').content,
   ...window.firstVisit,
   library:performance.getEntriesByType('resource').filter(r=>r.name.includes('/data/published/')).map(r=>r.startTime)
  }));
 }finally{await context.close();}
}

try{
 for(let i=0;i<5;i++){
  for(const j of i%2?[1,0]:[0,1])samples[j].push(await firstVisit(urls[j]));
 }
 for(const runs of samples){
  const median=key=>Math.round(runs.map(r=>r[key]).sort((a,b)=>a-b)[2]);
  console.log(JSON.stringify({release:runs[0].release,medianMs:{ready:median('ready'),guide:median('guide'),delay:median('delay')},runs}));
 }
}finally{await browser.close();}
