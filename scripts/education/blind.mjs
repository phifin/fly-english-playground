// Print stems first. Resolve the saved answers in a separate invocation.
import {readFileSync} from 'node:fs';
import {task,prompt} from '../../src/drill-tasks.js';
import {translate} from '../../src/learning-doors.js';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=new URL('../../data/published/drills/',import.meta.url);
const get=name=>JSON.parse(readFileSync(new URL(name+'.json',root)));
const {tracks,lex}=get('index'),selected=new Map(),t=translate('en');
const modes=new Set(['sense','expand','present','past','support','progress','perfect','modal','owner','agreement','self','plural']);
for(const [area,topic,level,books] of tracks){
 for(const [file] of books){
  for(const rows of get(file))for(const row of rows){
   const mode=row[3];
   if(!modes.has(mode))continue;
   const group=[mode,level,mode==='sense'?lex[row[6]][0]:''].join('/');
   const hash=createHash('sha256').update('review2'+row[0]).digest('hex');
   if(!selected.has(group)||selected.get(group).hash>hash)selected.set(group,{hash,row});
  }
 }
}
const expected=process.argv[2]?JSON.parse(readFileSync(process.argv[2])):null;
const lines=[];
for(const [group,{row}] of [...selected].sort(([a],[b])=>a.localeCompare(b))){
 const q=task(row,lex),id=q.ref+'-'+q.mode;
 if(!expected)console.log(lines.length+1,q.mode,q.mode==='sense'||q.mode==='expand'?'':prompt(q,t),q.before+(q.marked?'['+q.span+']':'___')+q.after,q.options?.map(v=>q.label(v,t)).join(' / ')||'');
 else{
  const human=Array.isArray(expected)?expected[lines.length]:expected[id];
  const answer=q.options?q.options[Number(human)-1]:human;
  if(!q.matches(answer))console.error(id,lines.length+1,'challenge',answer,'observed',q.key);
  assert.ok(q.matches(answer),id);
  lines.push([id,human]);
  continue;
 }
 lines.push(id);
}
if(expected)console.log(JSON.stringify(Object.fromEntries(lines),null,1));
