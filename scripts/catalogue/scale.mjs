// Read-only sizing experiment. Check the current release once, then repeat
// its *sizes* as independent, unique additions. Never duplicate learner data.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';

const read=path=>readFileSync('dist/'+path);
const json=path=>JSON.parse(read(path));
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
const report=json('build-report.json');
const catalogue=json('data/published/catalogue.json');
const manifest=json('offline-manifest.json');
assert.equal(manifest.releaseId,report.releaseId);
assert.equal(catalogue.head,report.catalogue.head);
const sha=catalogue.witness;
const witness='volumes/'+sha.slice(0,2)+'/'+sha+'.bin';
const entries=JSON.parse(gunzipSync(read(witness)));
entries.push([witness,read(witness).length]);
assert.equal(entries.length,catalogue.storage.objects);
assert.equal(new Set(entries.map(([path])=>path)).size,entries.length);
const groups={bin:[],mp3:[]};
for(const [path,size] of entries){
 const match=/^volumes\/([a-f0-9]{2})\/([a-f0-9]{64})\.(bin|mp3)$/.exec(path);
 assert.ok(match&&match[2].startsWith(match[1]));
 const data=read(path);
 assert.equal(data.length,size,path);
 assert.equal(hash(data),match[2],path);
 groups[match[3]].push({path,size,sha:match[2]});
}
const sum=values=>values.reduce((a,b)=>a+b,0);
const bytes=sum(entries.map(([,size])=>size));
assert.equal(bytes,catalogue.storage.bytes);
const search=manifest.files.filter(f=>f.path.startsWith('data/published/search/'));
const searchGzip=sum(search.map(f=>gzipSync(read(f.path)).length));
const staticFiles=manifest.files.length+2; // worker and offline manifest
const staticBytes=sum(manifest.files.map(f=>f.bytes))+read('sw.js').length+read('offline-manifest.json').length;

// Exercise the proposed 1 MiB layout in memory, one pack at a time.
// Verify that a lookup by hash can recover each byte range, including audio.
const lookup=[];
function verifyPack(items){
 const pack=Buffer.concat(items.map(item=>read(item.path)));
 const id=hash(pack);
 let offset=0;
 for(const {sha,size} of items){
  const end=offset+size;
  assert.equal(hash(pack.subarray(offset,end)),sha);
  lookup.push([sha,id,offset,size]);
  offset=end;
 }
 assert.equal(offset,pack.length);
}

// Consecutive volumes of one type, sealed at the end of each batch.
// Counts exclude the new lookup table, retained releases and future search shards.
function simulate(limitKiB,check){
 const sizes=[];
 let weighted=0;
 for(const group of Object.values(groups)){
  let used=0,items=[];
  const seal=()=>{
   if(!items.length)return;
   check?.(items);
   sizes.push(used);
   weighted+=used*items.length;
   used=0;items=[];
  };
  for(const item of group){
   if(used+item.size>limitKiB*1024)seal();
   used+=item.size;items.push(item);
  }
  seal();
 }
 assert.equal(sum(sizes),bytes);
 return {limitKiB,files:sizes.length,largest:Math.max(...sizes),
  meanColdBytesPerObject:Math.round(weighted/entries.length)};
}
const layouts=[512,1024,1536,2048].map(kib=>simulate(kib,kib===1024?verifyPack:null));
assert.equal(lookup.length,entries.length);
const pilot={limitKiB:1024,verified:lookup.length,lookupGzip:gzipSync(JSON.stringify(lookup)).length};
const scenarios=[1,5,10,100].map(factor=>({
 factor,volumeBytes:bytes*factor,unpackedObjects:entries.length*factor,
 siteBytesWithFixedShell:staticBytes+bytes*factor,
 searchGzipIfTitlesGrowLinearly:searchGzip*factor,
 filesWithFixedShell:layouts.map(l=>({limitKiB:l.limitKiB,files:staticFiles+factor*l.files}))
}));
console.log(JSON.stringify({release:report.releaseId,staticFiles,staticBytes,searchGzip,pilot,layouts,scenarios},null,2));
