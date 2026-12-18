// Measure the shipped text reader on a warm application shell. Each cold
// sample has its own empty browser context. Emulation is local only.
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {deploymentUrl} from '../verify-deployment.mjs';
import {writeFileSync} from 'node:fs';
const {chromium}=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)));
const root=deploymentUrl(process.env.ATLAS_URL);
const online=root.protocol==='https:';
const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true});
const report={release:process.env.ATLAS_EXPECTED_RELEASE,browser:browser.version(),online,profiles:{}};
const summary=list=>Object.fromEntries(Object.keys(list[0]).map(k=>{
 const values=list.map(v=>v[k]).sort((x,y)=>x-y);
 return [k,[.5,.95,1].map(p=>+values[Math.ceil(p*values.length)-1].toFixed(2))];
}));
try{
 for(const profile of online?['remote']:['desktop','mobile','slow']){
  const samples=[];
  for(let i=0;i<8;i++){
   const ctx=await browser.newContext({serviceWorkers:'block',viewport:profile==='desktop'?{width:1280,height:800}:{width:360,height:740},reducedMotion:'reduce'});
   try{
    const page=await ctx.newPage();
    const cdp=await ctx.newCDPSession(page);
    await page.goto(root.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false');
    assert.equal(await page.locator('meta[name=atlas-release]').getAttribute('content'),report.release);
    await page.evaluate(async()=>{await import('./src/book-study.js');});
    if(profile==='slow'){
     await cdp.send('Network.enable');
     await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:500000,uploadThroughput:125000});
     await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
    }
    const heap=async()=>{await cdp.send('HeapProfiler.collectGarbage');return (await cdp.send('Runtime.getHeapUsage')).usedSize;};
    const start=await heap();
    const stats=await page.evaluate(async i=>{
     const {listing,results,extractRound}=await import('./src/book-study.js');
     const time=()=>performance.now();
     performance.clearResourceTimings();
     const t=time();
     const rows=await listing('extract');
     const u=time(),filtered=results(rows,{q:i%2?'rebuild':'spelling'});
     if(!filtered.length)throw Error('Empty match');
     const v=time(),entry=filtered[(i*5)%filtered.length];
     const number=i%2?entry.summary.rounds:1;
     const a=await extractRound(entry,number),w=time();
     const repeat=await extractRound(entry,number),x=time();
     if(a.unit!==repeat.unit||!a.questions.length)throw Error('Missing round');
     const hits=performance.getEntriesByType('resource').filter(e=>/catalogue.json|\/volumes\//.test(e.name));
     const search=[];
     for(let j=0;j<30;j++){
      const m=time();results(rows,{q:['design','science','B1','spelling','grammar'][j%5]});search.push(time()-m);
     }
     return {cold:w-t,directory:u-t,filter:v-u,read:w-v,warm:x-w,filterP95:search.sort((a,b)=>a-b)[28],
      requests:hits.length,bytes:hits.reduce((s,e)=>s+e.decodedBodySize,0)};
    },i);
    stats.heapDelta=await heap()-start;
    assert.equal(stats.requests,4);
    assert(stats.bytes>0);
    samples.push(stats);
   }finally{await ctx.close();}
  }
  report.profiles[profile]={summary:summary(samples),samples};
  console.log(profile,report.profiles[profile].summary);
  writeFileSync(process.argv[2]||'artifacts/book-latency.json',JSON.stringify(report,null,2)+'\n');
 }
}finally{await browser.close();}
