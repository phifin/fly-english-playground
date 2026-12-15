// Anonymous GET probes. No learner, cache buster, or authenticated request.
import {readFileSync,writeFileSync} from 'node:fs';
import {hash} from './register.mjs';
import {deploymentUrl} from '../verify-deployment.mjs';
const base=deploymentUrl(process.env.ATLAS_URL);
const urls=['data/published/fields/catalog.json','data/published/drills/index.json'];
const measurements={base:base.href,release:(await (await fetch(new URL('build-report.json',base))).json()).releaseId,samples:[]};
const quantile=(values,p)=>values.slice().sort((a,b)=>a-b)[Math.ceil(values.length*p)-1];
for(let attempt=0;attempt<12;attempt++){
 const path=urls[attempt%2],start=performance.now();
 try{
  const response=await fetch(new URL(path,base),{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(22000)});
  const headers=performance.now();
  const data=Buffer.from(await response.arrayBuffer());
  const elapsed=Math.round(performance.now()-start);
  const ok=response.ok&&hash(data)===hash(readFileSync(path));
  measurements.samples.push({path,ok,ttfb:Math.round(headers-start),elapsed,bytes:data.length,encoding:response.headers.get('content-encoding')});
 }catch(error){measurements.samples.push({path,ok:false,elapsed:Math.round(performance.now()-start),error:error.name});}
 await new Promise(resolve=>setTimeout(resolve,600));
}
for(const path of urls){
 const times=measurements.samples.filter(x=>x.ok&&x.path===path).map(x=>x.elapsed);
 console.log(path,times.length,'valid',quantile(times,.5),'median',quantile(times,.95),'p95');
}
writeFileSync(process.argv[2],JSON.stringify(measurements,null,2)+'\n');
