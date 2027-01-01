// Build a static-only Worker from the two verified, public indexes. Never upload dist wholesale.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstatSync, copyFileSync, readFileSync, mkdirSync, writeFileSync, realpathSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {setTimeout as wait} from 'node:timers/promises';
import {isPublicRelative} from '../public-files.mjs';

import {worker,site,libraryPath} from '../../src/content-delivery.js';
export {worker,site};
const sha=data=>createHash('sha256').update(data).digest('hex');
const hex=/^[a-f0-9]{64}$/;
const headers=`/*
  Access-Control-Allow-Origin: ${site}
  X-Content-Type-Options: nosniff
  Content-Security-Policy: default-src 'none'; frame-ancestors 'none'
  Referrer-Policy: no-referrer
/volumes/*
  Cache-Control: public, max-age=31536000, immutable
/library/*
  Cache-Control: public, max-age=31536000, immutable
/
  Cache-Control: no-store
`;
const config={name:'atlas-content',compatibility_date:'2026-12-01',workers_dev:true,preview_urls:false,
 assets:{directory:'./public',html_handling:'auto-trailing-slash',not_found_handling:'none'}};

export function inventory(dist, pilot=false) {
 const base=realpathSync(dist);
 function read(path){
  const file=join(base,path);
  assert.ok(isPublicRelative(path)&&realpathSync(file)===file&&lstatSync(file).isFile(), 'Unsafe public input');
  return readFileSync(file);
 }
 const manifest=JSON.parse(read('offline-manifest.json'));
 const report=JSON.parse(read('build-report.json'));
 assert.equal(report.releaseId,manifest.releaseId);
 const anchor='data/published/catalogue.json';
 const catalogue=read(anchor);
 assert.equal(sha(catalogue),manifest.files.find(f=>f.path===anchor)?.sha256);
 const {head,witness,storage}=JSON.parse(catalogue);
 assert.equal(head,report.catalogue.head);
 assert.match(witness,hex);
 const path='volumes/'+witness.slice(0,2)+'/'+witness+'.bin';
 const proof=read(path);
 assert.equal(sha(proof),witness);
 const rows=JSON.parse(gunzipSync(proof,{maxOutputLength:2097152}));
 rows.push([path,proof.length]);
 assert.equal(rows.length,storage.objects);
 const files=new Map();
 function add(source,target,digest,size){
  assert.match(digest,hex);
  assert.ok(Number.isSafeInteger(size)&&size>0&&size<=25*1024*1024);
  const bytes=read(source);
  assert.equal(bytes.length,size,source);
  assert.equal(sha(bytes),digest,source);
  // Some lessons share a recording.
  files.set(target,{source,target,digest,size});
 }
 for(const [source,size] of rows){
  assert.ok(source.startsWith('volumes/')&&isPublicRelative(source)&&!files.has(source),'Unexpected or duplicate volume');
  add(source,source,source.split('/').at(-1).split('.')[0],size);
 }
 assert.equal(rows.reduce((n,[,size])=>n+size,0),storage.bytes);
 for(const f of manifest.files){
  const target=libraryPath(f);
  if(target)add(f.path,target,f.sha256,f.bytes);
 }
 let assets=[...files.values()];
 if(pilot)assets=['bin','mp3','json'].map(ext=>{
  const sample=assets.find(f=>f.target.endsWith('.'+ext)&&f.target!==path);
  assert.ok(sample,'Missing public sample: '+ext);
  return sample;
 });
 assert.ok(assets.length+1<=18000,'Partition before exceeding the static asset budget');
 const version=sha(JSON.stringify([config,headers,assets.map(f=>f.target).sort()]));
 const marker=JSON.stringify({service:'atlas-content',version,pilot,files:assets.length,bytes:assets.reduce((n,f)=>n+f.size,0)});
 return {assets,marker,read};
}

export function stage(plan,out){
 mkdirSync(out); // new directory only
 const put=(path,bytes)=>{
  const file=join(out,'public',path);
  mkdirSync(dirname(file),{recursive:true});
  writeFileSync(file,bytes,{flag:'wx'});
 };
 for(const f of plan.assets){
  const data=plan.read(f.source);
  assert.equal(sha(data),f.digest);
  put(f.target,data);
 }
 put('_headers',headers);
 put('index.html',plan.marker);
 writeFileSync(join(out,'wrangler.json'),JSON.stringify(config,null,2));
}

// Build a fresh frontend from the manifest, never by deleting from dist.
// Keep dist self-contained for local preview and release verification.
export function separate(dist,shell,archive){
 const plan=inventory(dist);
 const manifest=JSON.parse(plan.read('offline-manifest.json'));
 mkdirSync(shell);
 mkdirSync(archive);
 let bytes=0;
 const copy=(from,to,path)=>{
  const file=join(to,path);
  mkdirSync(dirname(file),{recursive:true});
  copyFileSync(join(dist,from),file);
 };
 for(const f of [...manifest.files,{path:'offline-manifest.json'},{path:'sw.js'}]){
  if(libraryPath(f))continue;
  const data=plan.read(f.path);
  if(f.sha256)assert.equal(sha(data),f.sha256);
  bytes+=data.length;
  copy(f.path,shell,f.path);
 }
 for(const {source,target} of plan.assets)copy(source,archive,target);
 return {frontend:bytes,content:JSON.parse(plan.marker)};
}

async function remote(path){
 return fetch(worker+'/'+path,{credentials:'omit',redirect:'error',cache:'no-store',
  headers:{Origin:site},signal:AbortSignal.timeout(15000)});
}

export async function verify(plan, get=remote, pause=wait){
 async function check(path,validate){
  for(let attempt=0;;attempt++){
   try{
    const response=await get(path);
    assert.equal(response.status,200,path);
    assert.equal(response.headers.get('access-control-allow-origin'),site,'Wrong CORS on '+path);
    validate(Buffer.from(await response.arrayBuffer()));
    return;
   }catch(error){
    if(attempt===4)throw error;
    await pause(1000*2**attempt);
   }
  }
 }
 await check('',data=>assert.equal(data.toString(),plan.marker));
 let cursor=0;
 async function reader(){
  while(cursor<plan.assets.length){
   const f=plan.assets[cursor++];
   await check(f.target,data=>{
    assert.equal(data.length,f.size,f.target);
    assert.equal(sha(data),f.digest,f.target);
   });
   await pause(100);
  }
 }
 await Promise.all(Array.from({length:4},reader));
 console.log('Verified hashes and CORS',plan.marker);
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [action,scope,out]=process.argv.slice(2);
 assert.ok(['pilot','full'].includes(scope));
 if(action==='separate'){
  assert.equal(scope,'full');
  console.log(separate('dist',out,process.argv[5]));
 }else{
  const plan=inventory('dist',scope==='pilot');
  if(action==='stage'){
   stage(plan,out);
   console.log('Staged public assets',plan.marker);
  }else if(action==='compare'){
   const response=await remote('');
   assert.equal(response.status,200,'Check the existing Worker before publishing');
   const current=(await response.text()).trim();
   const empty=current==='Hello World!';
   if(!empty){
    const state=JSON.parse(current);
    assert.equal(state.service,'atlas-content');
    assert.ok(scope!=='pilot'||state.pilot===true,'Never replace a full release with the pilot');
   }
   assert.ok(scope==='pilot'||!empty,'Run and verify the pilot first');
   console.log(current===plan.marker?'current':'changed');
  }else if(action==='verify')await verify(plan);
  else throw Error('Unknown command');
 }
}
