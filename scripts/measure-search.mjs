// Run after the static build. Timings isolate matching from network and UI costs.
import {readFileSync,readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {indexLessons,suggestions} from '../src/search-index.js';

const base=new URL('../dist/data/published/search/',import.meta.url);
const files=readdirSync(base).filter(name=>name.endsWith('.json')).sort();
const bytes=files.map(name=>readFileSync(new URL(name,base)));
const start=performance.now();
const indexes=bytes.map(body=>indexLessons(JSON.parse(body)));
const parseAndIndexMs=performance.now()-start;
const queries=['t','to','toe','toeic','toeic p','toeic part 5','k','ke','ke chuyen','ke chuyen cuoi tuan','reading','a2','a2 ngu phap','a','t','the','toefl','cafe','TFNG','nhà','luyện nghe','part 6','part7','ielts hea','ca phe','grammar','travel','ngu phap','cau','hello'];
const durations=[];
for(let pass=0;pass<20;pass++)for(const query of queries){
 const time=performance.now();
 suggestions(indexes,query);
 durations.push(performance.now()-time);
}
durations.sort((a,b)=>a-b);
console.log(JSON.stringify({
 packs:files.map((file,i)=>({file,entries:indexes[i].rows.length,bytes:bytes[i].length,gzip:gzipSync(bytes[i]).length})),
 entries:indexes.reduce((n,index)=>n+index.rows.length,0),
 gzipBytes:bytes.reduce((n,body)=>n+gzipSync(body).length,0),
 parseAndIndexMs,queries:durations.length,p50Ms:durations[durations.length/2],p95Ms:durations[Math.ceil(.95*durations.length)-1]
},null,2));
