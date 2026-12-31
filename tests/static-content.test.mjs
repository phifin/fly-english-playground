import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {inventory,stage,verify,site} from '../scripts/edge/static.mjs';

function sample(t) {
 const dir=mkdtempSync(join(tmpdir(),'atlas-assets-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const hash=b=>createHash('sha256').update(b).digest('hex');
 const put=(path,data)=>{
  mkdirSync(dirname(join(dir,path)),{recursive:true});
  writeFileSync(join(dir,path),data);
  return {path,bytes:data.length,sha256:hash(data)};
 };
 const volume=(data,ext)=>{
  const id=hash(data);
  return put('volumes/'+id.slice(0,2)+'/'+id+'.'+ext,data);
 };
 const book=volume(gzipSync('[]'),'bin');
 const audio=volume('speech','mp3');
 const proof=volume(gzipSync(JSON.stringify([[book.path,book.bytes],[audio.path,audio.bytes]])),'bin');
 const anchor=put('data/published/catalogue.json',JSON.stringify({head:'v1',witness:proof.sha256,
  storage:{objects:3,bytes:book.bytes+audio.bytes+proof.bytes}}));
 const search=put('data/published/search/test.json','[]');
 const code=put('src/main.js','void 0');
 put('private-notes.json','draft');
 put('offline-manifest.json',JSON.stringify({releaseId:'one',files:[anchor,{...code,collections:['lessons']},{...search,collections:['books']}]}));
 put('build-report.json',JSON.stringify({releaseId:'one',catalogue:{head:'v1'}}));
 return {dir,book};
}

test('only release-indexed learning data enters a fresh static asset directory',async t=>{
 const {dir,book}=sample(t);
 const plan=inventory(dir);
 assert.equal(inventory(dir,true).assets.length,3);
 assert.equal(plan.assets.length,4);
 const out=join(dir,'stage');
 stage(plan,out);
 const files=readdirSync(join(out,'public'),{recursive:true});
 assert.ok(files.includes(book.path));
 assert.ok(!files.some(path=>/private|\.js$|manifest|catalogue/.test(path)));
 assert.throws(()=>stage(plan,out));
 const get=(url,origin=site)=>new Response(readFileSync(join(out,'public',url||'index.html')),{headers:{'Access-Control-Allow-Origin':origin}});
 await verify(plan,get,async()=>{});
 await assert.rejects(verify(plan,url=>get(url,'*'),async()=>{}),/Wrong CORS/);
 writeFileSync(join(out,'public',book.path),'bad');
 await assert.rejects(verify(plan,get,async()=>{}),/volumes/);
 writeFileSync(join(dir,book.path),'broken');
 assert.throws(()=>inventory(dir),/volumes/);
});
