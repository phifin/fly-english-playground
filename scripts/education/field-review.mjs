import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {fieldTasks,norm} from '../../src/field-tasks.js';
import {permute} from '../../src/practice-order.js';
const root=new URL('../../data/published/fields/',import.meta.url);
export function fieldReview(){
 const old={},cases=[],positions=[0,0,0],shuffled=[0,0,0];
 let questions=0,passages=0,meaning=0,duplicate=0,repeated=0,cycled=0,cycledNow=0,windows=0;
 const ids=new Set();
 for(const file of readdirSync(root).filter(name=>/^book-\d+\.json$/.test(name))){
  for(const u of JSON.parse(readFileSync(new URL(file,root)))){
   const tasks=fieldTasks(u);
   if(u.source)passages++;
   if(u.lines)u.lines.forEach(([id,author,s,bit],i)=>{
    const q=tasks[i-2],k=q&&norm(q.key),at=k?s.toLowerCase().indexOf(k):-1;
    old[id]=q?[at,at+k.length,q.mode,k,s]:[-1,-1,'model','',s];
    if(q&&['previous','next'].includes(q.mode)&&s.toLowerCase().split(bit.toLowerCase()).length>2)repeated++;
   });
   let a=-1,b=-1;
   for(const [i,q] of tasks.entries()){
    questions++;
    const identity=JSON.stringify([q.mode,norm(q.focus),norm(q.key),norm(q.evidence)]);
    if(ids.has(identity))duplicate++;
    ids.add(identity);
    if(q.options?.length===3){
     const p=q.options.indexOf(q.key),p2=permute(q.options,u.id+'-'+i).indexOf(q.key);
     positions[p]++;shuffled[p2]++;
     if(a!==-1){windows++;cycled+=p===(a+1)%3;cycledNow+=p2===(b+1)%3;}
     a=p;b=p2;
    }else a=b=-1;
    if(q.mode==='meaning'){
     meaning++;
     if(/\b(?:never mind|instead of|because of|twice (?:as|the|what|my|his|their|her)|not always|not everyone|not everybody|never before|only twice|nothing but|somebody else|somewhere else|everyone else|something else|not just|tomorrow morning)\b/i.test(q.evidence))cases.push([u.id,q.key,q.evidence]);
    }
   }
  }
 }
 return {old,cases,stats:{questions,passages,meaning,duplicate,repeated,positions,shuffled,windows,cycled,cycledNow,inspect:cases.length}};
}
if(process.argv[1]&&import.meta.filename===process.argv[1]){
 const {old,cases,stats}=fieldReview();
 console.log(stats);
 if(process.argv[2]){
  writeFileSync(process.argv[2]+'/prior.json',JSON.stringify(old));
  writeFileSync(process.argv[2]+'/field-exceptions.json',JSON.stringify(cases,null,1));
 }
}
