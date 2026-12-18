import {readFileSync,readdirSync,lstatSync,writeFileSync,mkdirSync,renameSync,rmSync,existsSync,realpathSync,openSync,closeSync,fsyncSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {resolve,dirname,relative,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {validateRecord,validateGraph} from './schema.mjs';
import {auditBooks} from './volumes.mjs';
import {assertNoCredentials} from '../check-credentials.mjs';

export const root=fileURLToPath(new URL('../../content',import.meta.url));
export const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const decoder=new TextDecoder('utf-8',{fatal:true});
const fileKey=/^(?:sources\/[a-z0-9-]+\/[a-z0-9.-]+\.ndjson|batches\/[a-z0-9-]+\.json)$/;
export function read(root,path){
 const filename=resolve(root,path);
 assert(filename.startsWith(resolve(root)+'/')&&lstatSync(filename).isFile()&&realpathSync(filename)===filename,'Expected a regular file inside the content tree');
 return readFileSync(filename);
}
export function atomic(filename,bytes){
 mkdirSync(dirname(filename),{recursive:true});
 const temp=filename+'.'+randomUUID()+'.part';
 const fd=openSync(temp,'wx');
 try{writeFileSync(fd,bytes);fsyncSync(fd);}finally{closeSync(fd);}
 renameSync(temp,filename);
}
export function state(base=root){
 const dir=join(base,'register');
 const commits=[];
 if(existsSync(dir))for(const path of readdirSync(dir).filter(x=>x.endsWith('.json')).sort()){
  const bytes=read(base,'register/'+path),record=JSON.parse(decoder.decode(bytes));
  assert.equal(record.parent,commits.at(-1)?.hash??null,'Content history diverged. Validate on the new head.');
  assert.equal(path,filename(commits.length+1,hash(bytes)),'Modified content receipt');
  commits.push({...record,hash:hash(bytes)});
 }
 return commits;
}
const filename=(n,sha)=>String(n).padStart(7,'0')+'-'+sha.slice(0,20)+'.json';
function source(base,path){
 assert(fileKey.test(path),'Unsupported content input '+path);
 const bytes=read(base,path);
 assert(bytes.length>0&&bytes.length<32*1024*1024,'Use nonempty batches below 32 MiB');
 const sha=hash(bytes),text=decoder.decode(bytes).normalize('NFC').trim();
 if(path.startsWith('batches/')){
  const archive=JSON.parse(text);
  assert(archive.format==='extracts-v1'&&/^[a-z0-9-]+$/.test(archive.id)&&archive.books.length&&archive.files.length,'Invalid extract edition');
  assert(Object.keys(archive).every(k=>'id format source license edition files signals books supersedes'.split(' ').includes(k)),'Unsupported extract field');
  assert(!('supersedes' in archive)||typeof archive.supersedes==='string'&&archive.supersedes.length>0,'Missing archive predecessor');
  return {path,sha,archive};
 }
 const rows=[],media={};
 for(const [index,line] of text.split(/\r?\n/).entries()){
  let r;
  try{
   r=JSON.parse(line);validateRecord(r);
   if(r.kind==='listening'){
    const audio=read(base,'media/'+r.body.audio);
    assert(audio.length>256&&audio.length<=2097152&&(audio[0]===255||audio.subarray(0,3).toString()==='ID3'),'Missing or invalid MP3');
    assertNoCredentials(r.body.audio,audio);
    media[r.body.audio]=hash(audio);
   }
   rows.push(r);
  }catch(error){throw Error(path+':'+(index+1)+' '+(r?.id??'')+' — '+error.message);}
 }
 return {path,sha,media,rows};
}
export function assemble(base=root,commits=state(base)){
 const files=new Map(),held=new Set(),records=[],archives=[],ids=new Set(),snapshots=new Map();
 const family=new Map(),kinds=new Map(),withdrawn=new Set();
 for(const receipt of commits){
  for(const entry of receipt.files){
   assert(!files.has(entry.path),'Duplicate receipt');
   const item=source(base,entry.path);
   assert.equal(item.sha,entry.sha,'Modified accepted input '+entry.path+'. Issue a new version.');
   assert.deepEqual(item.media,entry.media,'Recording has changed. Issue a new version.');
   files.set(entry.path,item);
   if(item.archive)archives.push(item.archive);
   else records.push(...item.rows);
   for(const r of item.rows??[item.archive]){
    assert(!ids.has(r.id),'Duplicate id '+r.id);
    const kind=r.kind??r.format;
    if(r.supersedes){
     assert(kinds.get(r.supersedes)===kind,'Missing predecessor of the same kind');
     assert(!held.has(r.supersedes),'Prior edition inactive');
     held.add(r.supersedes);
    }
    family.set(r.id,family.get(r.supersedes)??r.id);
    kinds.set(r.id,kind);ids.add(r.id);
   }
  }
  if(receipt.restore){
   const active=snapshots.get(receipt.restore);
   assert(active,'Unknown earlier release');
   for(const k of ids)if(active.has(k)&&!withdrawn.has(k))held.delete(k);else held.add(k);
  }
  for(const k of receipt.retire??[]){
   assert(ids.has(k)&&!held.has(k),'Unknown or inactive '+k);held.add(k);
  }
  for(const k of receipt.resume??[]){
   assert(held.has(k)&&!withdrawn.has(k),'Expected an inactive, restorable ID');held.delete(k);
  }
  for(const k of receipt.withdraw??[]){
   assert(ids.has(k)&&!withdrawn.has(k),'Unknown or withdrawn '+k);
   withdrawn.add(k);held.add(k);
  }
  const active=new Set([...ids].filter(k=>!held.has(k)));
  assert.equal(new Set([...active].map(k=>family.get(k))).size,active.size,'Multiple live editions of one work');
  snapshots.set(receipt.hash,active);
 }
 const questions=validateGraph(records,held);
 return {base,files,records,archives,held,withdrawn,questions,head:commits.at(-1)?.hash??null};
}
export function apply(base,op,args=[],review='',hook=null){
 const t=performance.now(),history=state(base),parent=history.at(-1)?.hash??null;
 const known=new Map(history.flatMap(x=>x.files.map(f=>[f.sha,f])));
 const next={parent,review,files:[]};
 let repeated=0;
 if(['accept','inspect'].includes(op)){
  for(const input of args){
   const path=relative(base,resolve(input)).replaceAll('\\','/');
   const {sha,media}=source(base,path);
   if(known.has(sha)){repeated++;continue;}
   const entry={path,sha,...(media?{media}:{})};
   next.files.push(entry);known.set(sha,entry);
  }
 }else if(op==='restore'){
  assert(args.length===1&&history.some(c=>c.hash===args[0]),'Specify the exact release receipt');
  next.restore=args[0];
 }else if(['retire','resume','withdraw'].includes(op)){
  assert(args.length,'Specify one or more immutable IDs');next[op]=args;
 }else assert(op==='status','Commands: status, inspect, accept, retire, restore, resume, withdraw');
 const changed=next.files.length||next.retire||next.restore||next.resume||next.withdraw;
 const bytes=JSON.stringify(next,null,2)+'\n';
 const sha=hash(bytes);
 const current=assemble(base,changed?[...history,{...next,hash:sha}]:history);
 const pending=existsSync(join(base,'sources'))?['sources','batches'].flatMap(d=>existsSync(join(base,d))?readdirSync(join(base,d),{recursive:true}).map(f=>d+'/'+f).filter(f=>fileKey.test(f)&&!current.files.has(f)):[]):[];
 const shouldWrite=changed&&op!=='inspect';
 if(shouldWrite)assert(typeof review==='string'&&review.trim().length>=32,'Give a substantive review reference with --review');
 let checked=0;
 if(op!=='status'&&current.archives.length)checked=auditBooks(current,{checkpoint:true,hook});
 if(shouldWrite){
  // link-free serialisation. The lock is held only across compare-and-commit.
  const lock=join(base,'.content-lock');
  mkdirSync(lock);
  try{
   assert.equal(state(base).at(-1)?.hash??null,parent,'Contents changed. Rerun against the new release.');
   hook?.('before-commit');
   atomic(join(base,'register',filename(history.length+1,sha)),bytes);
  }finally{rmSync(lock,{recursive:true});}
 }
 return {committed:!!shouldWrite,head:shouldWrite?sha:parent,pending,repeated,added:next.files.length,
  records:current.records.length,inactive:current.held.size,withdrawn:current.withdrawn.size,activeAuthoredQuestions:current.questions,
  archives:current.archives.length,checkedBooks:checked,ms:Math.round(performance.now()-t)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [op='status',...args]=process.argv.slice(2);
 const at=args.indexOf('--review'),review=at>=0?args.splice(at,2)[1]:'';
 try{console.log(JSON.stringify(apply(root,op,args,review),null,2));}
 catch(error){console.error('Rejected. No receipt written. '+error.message);process.exitCode=1;}
}
