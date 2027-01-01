// Run after the static build. Timings isolate matching from network and UI costs.
import {readFileSync,readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {selectedBlocks} from '../src/search-provider.js';
import {indexLessons,suggestions,normalize} from '../src/search-index.js';

const base=new URL('../dist/data/published/search/',import.meta.url);
const start=performance.now();
const routes=readFileSync(new URL(readdirSync(base).find(f=>f.startsWith('routes-')),base));
const router=JSON.parse(routes);
const files=router.blocks.map(([,path])=>path);
const bytes=files.map(path=>readFileSync(new URL('../dist/'+path,import.meta.url)));
const indexes=bytes.map(body=>indexLessons(JSON.parse(body)));
const map=new Map(files.map((file,i)=>[file,indexes[i]]));
const parseAndIndexMs=performance.now()-start;
const queries=['t','to','toe','toeic','toeic p','toeic part 5','k','ke','ke chuyen','ke chuyen cuoi tuan','reading','a2','a2 ngu phap','a','t','the','toefl','cafe','TFNG','nhà','luyện nghe','part 6','part7','ielts hea','ca phe','grammar','travel','ngu phap','cau','hello'];
const durations=[];
for(let pass=0;pass<20;pass++)for(const query of queries){
 const time=performance.now();
 const selected=selectedBlocks(router,normalize(query),{});
 suggestions(selected.map(file=>map.get(file)),query);
 durations.push(performance.now()-time);
}
durations.sort((a,b)=>a-b);
console.log(JSON.stringify({
 packs:files.map((file,i)=>({file,entries:indexes[i].rows.length,bytes:bytes[i].length,gzip:gzipSync(bytes[i]).length})),
 entries:indexes.reduce((n,index)=>n+index.rows.length,0),
 routes:{bytes:routes.length,gzip:gzipSync(routes).length},
 examples:['ielts ghép tiêu đề','toeic part 5','the','z','counting visitors'].map(query=>{
  const selected=selectedBlocks(router,normalize(query),{});
  return {query,shards:selected.length,bytes:selected.reduce((n,path)=>n+bytes[files.indexOf(path)].length,0)};
 }),
 gzipBytes:gzipSync(routes).length+bytes.reduce((n,body)=>n+gzipSync(body).length,0),
 parseAndIndexMs,queries:durations.length,p50Ms:durations[durations.length/2],p95Ms:durations[Math.ceil(.95*durations.length)-1]
},null,2));
