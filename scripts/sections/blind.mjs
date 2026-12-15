// Show assigned questions and their stimuli without model answers. Compare the
// saved, independently returned responses only after the reviewer has finished.
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';

const dir = process.env.PAPER_SOURCE ?? 'content/sources/exams';
const rows=readdirSync(dir).filter(f=>f.endsWith('.ndjson')).sort().flatMap(name=>
  readFileSync(join(dir,name),'utf8').trim().split('\n').filter(Boolean).map(line=>JSON.parse(line).body));
const hash=body=>createHash('sha256').update(JSON.stringify(body)).digest('hex');
const [id,first,last]=process.argv.slice(2);
if(id==='compare') {
  const report={solved:0,matched:0,abstentions:0,disagreements:[]};
  for(const {id,edition,answers} of JSON.parse(readFileSync(first,'utf8'))){
    const body=rows.find(row=>row.id===id);
    if (!body || hash(body)!==edition)throw Error('Wrong review edition '+id);
    for(const [i,answer] of Object.entries(answers)){
      const item=body.items[Number(i)-1];
      if(!item)throw Error('Unknown question '+i);
      if(answer===null){report.abstentions++;continue;}
      const picked=Number.isInteger(answer)?item.options?.[answer-1]:answer;
      report.solved++;
      if(item.keys.some(k=>k.toLowerCase()===picked?.trim().toLowerCase()))report.matched++;
      else report.disagreements.push({id,i,picked,answer});
    }
  }
  console.log(JSON.stringify(report));
  if(report.disagreements.length)process.exitCode=1;
} else if (id==='sample') {
  const byTrack=Object.groupBy(rows.filter(row=>!row.checkpoint),s=>s.track);
  for (const sets of Object.values(byTrack)) for (const set of sets.sort((a,b)=>hash(a).localeCompare(hash(b))).slice(0,Number(first)||2)) show(set);
} else {
  const row=rows.find(r=>r.id===id);
  if(row)show(row,Number(first)||1,Number(last)||row.items.length);
  else for(const body of rows.filter(b=>b.checkpoint)) console.log(body.id,body.items.length,hash(body));
}

function show(body,lo=1,hi=body.items.length) {
  const used=new Set();
  console.log(body.id,hash(body));
  body.items.forEach((item,index)=>{
    if(index+1<lo||index+1>hi)return;
    const locations=body.groups?.find(([limit])=>limit>index)?.slice(1)??body.docs.map((_,n)=>n);
    for(const location of locations) if(!used.has(location)){
      console.log(body.docs[location]);used.add(location);
    }
    console.log((index+1)+'. '+item.prompt+(item.options?' | '+item.options.map((choice,k)=>k+1+' '+choice).join(' | '):''));
  });
}
