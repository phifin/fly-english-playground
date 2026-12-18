// The private review record retains the actual key and exact question edition.
// Give the reviewer only the printed lines. Keep the prompt fixed when scoring.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const here=fileURLToPath(new URL('.',import.meta.url));
const dir=here+'../../content/sources/teaching/';
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const records=readdirSync(dir).filter(f=>f.endsWith('.ndjson')).sort().flatMap(f=>
 readFileSync(dir+f,'utf8').trim().split('\n').map(x=>({...JSON.parse(x),file:f})));
const problems=records.flatMap(u=>u.body.tasks.map(([prompt,right,other,,,extra],n)=>{
 const choices=[right,other,...(extra?[extra[0]]:[])].sort((a,b)=>digest([u.id,prompt,a]).localeCompare(digest([u.id,prompt,b])));
 const item=digest([u.id,prompt,choices]).slice(0,12);
 return {item,prompt,choices,u,n,right};
}));
const current=new Map(problems.map(p=>[p.item,p.right]));
assert.equal(current.size,problems.length);
const json=f=>JSON.parse(readFileSync(f,'utf8'));
const packetFiles=readdirSync(here).filter(f=>f.endsWith('.packet.json'));
function report(files){
 const unique=new Map(),active=new Set(),bad=[];
 let n=0;
 for(const file of files){
  const packet=json(file),answers=json(file.replace('.packet.json','.answers.json'));
  const ids=new Set(packet.map(p=>p.item));
  assert.equal(ids.size,packet.length,'Repeated response in '+file);
  assert.deepEqual(Object.keys(answers).sort(),[...ids].sort(),'Missing or extra responses in '+file);
  for(const {id,item,choices,right,prompt} of packet){
   assert.equal(digest([id,prompt,choices]).slice(0,12),item,'Mismatched historical question');
   assert(choices.includes(right));
   if(unique.has(item))assert.equal(unique.get(item),right,'Inconsistent historical key');
   unique.set(item,right);
   const k=answers[item];
   n++;
   if(current.has(item)){
    assert.equal(current.get(item),right,'Changed answer without a new edition');
    active.add(item);
   }
   assert(k===null||Number.isInteger(k)&&k>=0&&k<choices.length,'Invalid choice');
   if(choices[k]!==right)bad.push({item,id,status:k===null?'abstention':'disagreement',current:current.has(item)});
  }
 }
 console.log({responses:n,distinct:unique.size,current:active.size,bad});
 if(bad.some(p=>p.current))process.exitCode=1;
}
const [op='score',name,...targets]=process.argv.slice(2);
if(op==='score'){
 report(name?[name.replace('.answers.json','.packet.json')]:packetFiles.map(f=>here+f));
}else{
 assert(['make','show'].includes(op)&&/^[a-z][a-z0-9-]*$/.test(name),'Specify make or show and a packet name');
 const filename=here+name+'.packet.json';
 if(op==='make'){
  const used=new Set(packetFiles.flatMap(f=>json(here+f).map(p=>p.id)));
  const samples=[];
  const first=new Set(readdirSync(here).filter(f=>/^0[1-8]-.*\.lesson$/.test(f))
   .flatMap(f=>readFileSync(here+f,'utf8').split('\n').map(l=>'use-'+l.split('|')[0].toLowerCase().normalize('NFD').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))));
  for(const t of targets){
   const [tag,count='4']=t.split('/');
   const eligible=({u})=>{
    if(tag==='grammar')return u.file==='contrasts.ndjson'&&!u.body.skill&&!first.has(u.id);
    if(tag==='new')return u.file==='applications.ndjson';
    if(tag==='skills')return !!u.body.skill;
    return u.paths.includes(tag)||u.skills.includes(tag)||u.level===tag||u.id===tag;
   };
   for(let i=0;i<Number(count);i++){
    const available=problems.filter(p=>eligible(p)&&!used.has(p.u.id));
    const priority=p=>Number(p.n!==i%4)+digest([name,p.item]).slice(0,12);
    available.sort((a,b)=>priority(a).localeCompare(priority(b)));
    if(!available.length)break;
    const {item,u,prompt,choices,right}=available[0];
    samples.push({item,id:u.id,prompt,choices,right});
    used.add(u.id);
   }
  }
  assert(samples.length,'No unreviewed matches');
  writeFileSync(filename,JSON.stringify(samples,null,1)+'\n',{flag:'wx'});
 }
 for(const {item,prompt,choices} of json(filename)){
  console.log(item+'  '+prompt+'  '+choices.map((c,i)=>i+') '+c).join('  '));
 }
}
