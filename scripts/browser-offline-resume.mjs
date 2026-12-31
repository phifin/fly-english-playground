import {worker,site,libraryPath} from '../src/content-delivery.js';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

// The worker saves verified files sequentially. Interrupt one real public media
// response after the first has reached Cache Storage in this disposable context.
export async function verifyOfflineResume({context,page,base,directory,ready,act,check}){
 const stories=page.locator('[data-offline-collection="stories"]');
 const path='assets/narration/lion-and-mouse.mp3';
 const file=new URL(path,base).href;
 // On the public site interrupt the primary source before stalling the
 // original download. The first recording must survive both failures.
 let mirror;
 if(base.origin===site){
  const response=await context.request.get(new URL('offline-manifest.json',base).href);
  const entry=(await response.json()).files.find(f=>f.path===path);
  mirror=worker+'/'+libraryPath(entry);
  await context.route(mirror,route=>route.abort('internetdisconnected'));
 }
 let stalledRoute;
 const hold=route=>{stalledRoute=route;};
 const releaseRoutes=()=>context.unroute(file,hold);
 const screenshot=async name=>{await stories.scrollIntoViewIfNeeded();await page.screenshot({path:fileURLToPath(new URL('release-offline-'+name+'.png',directory))});};
 const openDownloads=async()=>{await act('account');await act('offline-learning');await stories.waitFor();};
 try{
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker?.controller),null,{timeout:120000});
  await openDownloads();
  await context.route(file,hold);
  const pending=context.waitForEvent('request',{predicate:request=>request.url()===file});
  await act('offline-download','stories');
  await pending;
  await page.waitForFunction(()=>/\d+\s*(?:of|\/)\s*\d+/.test(document.querySelector('[data-download-progress]')?.textContent));
  assert.ok(await page.evaluate(()=>document.querySelector('[data-download-progress]').closest('li').dataset.offlineCollection==='stories'));
  await act('home');
  await openDownloads();
  await stories.locator('[data-download-progress]').waitFor();
  await screenshot('during-download');
  // Detaching network from this context cannot affect another person or service.
  await context.setOffline(true);
  assert.ok(stalledRoute,'A network response for the next recording is held while the learner navigates');
  await stalledRoute.abort('internetdisconnected');stalledRoute=null;
  await releaseRoutes();
  await stories.getByRole('button',{name:/Resume download|Tải tiếp/}).waitFor();
  assert.equal(await stories.locator('.offline-ready').count(),0);
  await screenshot('paused');
  const profile=await page.evaluate(()=>localStorage.getItem('atlas-active-profile'));
  const sdkRequest=r=>r.url().startsWith('https://www.gstatic.com/firebasejs/');
  const offlineSdk=[];
  const recordSdk=r=>{if(sdkRequest(r))offlineSdk.push(r.url());};
  page.on('request',recordSdk);
  await page.reload();await ready(page);
  assert.equal(await page.evaluate(()=>localStorage.getItem('atlas-active-profile')),profile);
  await openDownloads();
  await stories.getByRole('button',{name:/Download remaining files|Tải phần còn lại/}).waitFor();
  assert.match(await stories.innerText(),/\d+\s*(?:of|\/)\s*\d+/,'The partial cache is recognized after an offline reload');
  const kept=await page.evaluate(async()=>{
   const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('atlas-static:')));
   return Promise.all(['crow-and-pitcher','lion-and-mouse','north-wind'].map(async id=>Boolean(await cache.match(new URL('assets/narration/'+id+'.mp3',document.baseURI).href))));
  });
  assert.deepEqual(kept,[true,false,false]);
  page.off('request',recordSdk);
  assert.deepEqual(offlineSdk,[],'An offline reload must not attempt to import Firebase');
  const enabled=await page.evaluate(async()=>(await import('./public-config.js')).cloudConfig.enabled);
  const restored=enabled?['app','auth','firestore-lite'].map(name=>
   page.waitForEvent('requestfinished',{predicate:r=>sdkRequest(r)&&r.url().endsWith('/firebase-'+name+'.js')})
  ):[];
  await context.setOffline(false);
  await Promise.all(restored);
  if(enabled)check('An offline reload deferred the account SDK until the connection returned.');
  await act('offline-download','stories');
  await stories.locator('.offline-ready').waitFor();
  await screenshot('ready');
  await context.setOffline(true);
  const media=await page.evaluate(async()=>{
   const response=await fetch('./assets/narration/north-wind.mp3',{headers:{Range:'bytes=2-17'}});
   return [response.status,(await response.arrayBuffer()).byteLength];
  });
  assert.deepEqual(media,[206,16]);
  check('An interrupted narrated collection kept the first recording, showed progress after leaving the page, resumed after an offline reload and served verified audio bytes offline.');
  // Exercise the full illustrated collection against the local build. Keep
  // the live browser smoke test from re-requesting all 710 media assets.
  const books=page.locator('[data-offline-collection="books"]');
  assert.equal(await books.locator('.offline-ready').count(),0,'Picture-book media has its own download');
  if(['127.0.0.1','[::1]','localhost'].includes(base.hostname)){
   await context.setOffline(false);await act('offline-download','books');
   await books.locator('.offline-ready').waitFor({timeout:120000});
   await context.setOffline(true);await page.reload();await ready(page);
   await act('little-open');
   if(await page.locator('[data-action="guide-skip"]:visible').count())await act('guide-skip');
   await act('little-books');await act('little-book-open','picture-0001-v1');
   await act('little-book-page','1');
   await page.waitForFunction(()=>document.querySelector('.story-picture')?.naturalWidth>0);
   await page.locator('audio[data-story-voice]').evaluate(a=>{a.muted=true;return a.play();});
   await page.waitForFunction(()=>document.querySelector('audio[data-story-voice]').currentTime>0);
   await page.screenshot({path:fileURLToPath(new URL('release-offline-illustrated-page.png',directory))});
   await act('home');await act('little-open');await act('little-books');await act('little-book-open','picture-0001-v1');
   assert.match(await page.locator('.story-spread').innerText(),/doorway was too low/);
   check('The optional picture-book collection survived an offline reload. A pre-reader replayed one page and returned to that page from Home.');
  }
 }finally{
  if(mirror)await context.unroute(mirror);
  if(stalledRoute)await stalledRoute.abort().catch(()=>{});
  await releaseRoutes();
  await context.setOffline(false);
 }
}
