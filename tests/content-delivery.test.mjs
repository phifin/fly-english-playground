import test from 'node:test';
import assert from 'node:assert/strict';
import {site,worker,libraryPath,sha256} from '../src/content-delivery.js';

const scope=site+'/fly-english-playground/';
const bytes=Uint8Array.of(20,12,3);
const id=await sha256(bytes);
const path='volumes/'+id.slice(0,2)+'/'+id+'.bin';
async function fresh(key){
 return (await import('../src/content-delivery.js?test='+key)).mirrorBytes;
}

test('the mirror never receives application code, private paths, search text or local preview traffic',async t=>{
 const read=await fresh('privacy');
 const request=t.mock.method(globalThis,'fetch',async()=>new Response(bytes));
 for(const path of ['public-config.js','src/user.js','index.html','data/published/lesson.js','staging/id.json','assets/misc.svg'])
  assert.equal(libraryPath({path,collections:['books'],sha256:id}),undefined);
 const entry={path:'assets/narration/story.mp3',sha256:id,collections:['stories']};
 assert.equal(libraryPath({...entry,install:true}),undefined);
 assert.equal(libraryPath(entry),'library/'+id+'.mp3');
 for(const origin of ['http://127.0.0.1:4173/',site+'/elsewhere/',worker+'/'])
  assert.equal(await read(origin,path,id,3),undefined);
 for(const other of [path+'?term=private','../'+path,'https://example.org/',path.replace('.bin','.js')])
  assert.equal(await read(scope,other,id,3),undefined);
 assert.equal(request.mock.callCount(),0);
 assert.deepEqual(new Uint8Array(await read(scope,path,id,3)),bytes);
 const [url,options]=request.mock.calls[0].arguments;
 assert.equal(url,worker+'/'+path);
 assert.equal(options.credentials,'omit');
 assert.equal(options.referrerPolicy,'no-referrer');
 assert.equal(options.redirect,'error');
});

for(const [failure,reply] of Object.entries({
 corruption:()=>new Response(Uint8Array.of(20,12,4)),
 missing:()=>new Response(null,{status:404}),
 oversized:()=>new Response(Uint8Array.of(1,2,3,4)),
 network:()=>{throw Error('unreachable');}
}))test('a '+failure+' response falls back without retrying a broken mirror for each file',async t=>{
 const read=await fresh(failure);
 const request=t.mock.method(globalThis,'fetch',async()=>reply());
 assert.equal(await read(scope,path,id,3),undefined);
 assert.equal(await read(scope,path,id,3),undefined);
 assert.equal(request.mock.callCount(),1);
});
