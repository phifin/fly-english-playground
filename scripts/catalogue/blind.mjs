import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {editionRows,extractTask,modes} from '../../src/extract-tasks.js';
import {hash,root,read} from './register.mjs';
import {objectPath} from './volumes.mjs';
const [filename,salt='1',turns='3',answers]=process.argv.slice(2);
const batch=JSON.parse(readFileSync(filename)),map=new Map(batch.signals.map(row=>[row[0],row]));
const keys=[],packet=[];
const index=(v,n)=>parseInt(hash(v).slice(0,8),16)%n;
for(let i=0;i<+turns;i++)for(const mode of Object.keys(modes)){
 if(mode==='note')continue;
 const levels=[...new Set(batch.books.map(book=>book[1].slice(0,2)))];
 const groups=batch.books.filter(book=>book[1].startsWith(levels[i%levels.length])&&book[3][mode]);
 if(!groups.length)continue;
 const seed=mode+i+salt;
 const [sha,,,,omit]=groups[index(seed,groups.length)];
 const rows=editionRows(JSON.parse(gunzipSync(read(root,objectPath(sha)))),omit).filter(r=>r[3].some(t=>t[0]===mode));
 const row=rows[index(sha+seed,rows.length)],task=row[3].find(t=>t[0]===mode);
 const q=extractTask(row,task,map);
 const item=[hash(sha+JSON.stringify(task)+row[2]).slice(0,16),mode,q.left+(mode==='signal'?'['+q.bit+']':(q.prefix??'')+'___')+q.right,q.options??q.letters??q.tiles??[q.base]];
 packet.push(item);keys.push(q.options?q.options.indexOf(q.key)+1:q.key);
}
if(!answers)packet.forEach((x,i)=>console.log(i+1,x.join(' | ')));
else{
 const replies=JSON.parse(readFileSync(answers));
 console.log(JSON.stringify({packet:hash(JSON.stringify(packet)),n:keys.length,agreed:keys.filter((k,i)=>String(k).toLowerCase()===String(replies[i]).toLowerCase()).length,
 findings:keys.flatMap((k,i)=>String(k).toLowerCase()===String(replies[i]).toLowerCase()?[]:[{item:packet[i],k,replied:replies[i]}])},null,2));
}
