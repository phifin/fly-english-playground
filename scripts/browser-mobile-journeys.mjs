import {assetNames} from './browser-assets.mjs';
import {guideFrame} from './browser-study-path.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const engines=await import(pathToFileURL(resolve(process.env.ATLAS_PLAYWRIGHT_MODULE)).href);
const base=process.env.ATLAS_URL,dir=process.env.ATLAS_MOBILE_ARTIFACTS||'artifacts/mobile-audit';
await mkdir(dir,{recursive:true});
for(const engine of (process.env.ATLAS_MOBILE_ENGINES||'chromium,webkit').split(',')){
 const browser=await engines[engine].launch(engine==='chromium'?{channel:'chrome',chromiumSandbox:true}:{});
 const ctx=await browser.newContext({viewport:{width:360,height:640},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 const p=await ctx.newPage();p.setDefaultTimeout(10000);
 const errors=[],checks=[],measure={};p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false');
 const button=(action,value)=>p.locator('[data-action="'+action+'"]'+(value?'[data-value="'+value+'"]':'')+':visible').first();
 const tap=async(action,value)=>{await button(action,value).tap();await ready();};
 const skip=async()=>{await guideFrame(p);if(await button('guide-skip').isVisible())await tap('guide-skip');};
 const shot=name=>p.screenshot({path:dir+'/'+engine+'-'+name+'.png'});
 const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Fits the current visual width');
 // One visual cue per task. Keep the controls and rows inside it unframed.
 const checkSurface=async(plain,accents)=>{
  // A touch browser can keep :active through the frame after tap().
  await p.waitForFunction(list=>list.every(s=>!document.querySelector(s)?.matches(':active')),[...plain,...accents]);
  const mismatches=await p.evaluate(({plain,accents})=>{
   const neutral=['rgba(0, 0, 0, 0)',getComputedStyle(document.body).backgroundColor];
   return [...plain,...accents].filter(selector=>{
    const el=document.querySelector(selector);
    if(!el||!el.getClientRects().length)return true;
    const style=getComputedStyle(el);
    const correct=accents.includes(selector)?!neutral.includes(style.backgroundColor):style.backgroundColor===neutral[0];
    return !correct||style.backgroundImage!=='none'||style.boxShadow!=='none';
   });
  },{plain,accents});
  assert.deepEqual(mismatches,[],'Expected a distinct accent and a single surface for the surrounding controls');
 };
 const details=name=>p.locator('[data-study-category="'+name+'"]');
 try{
  await p.goto(base);await ready();
  if(process.env.ATLAS_EXPECTED_RELEASE)assert.equal(await p.locator('meta[name=atlas-release]').getAttribute('content'),process.env.ATLAS_EXPECTED_RELEASE);
  await shot('welcome');await tap('guidance-language','vi');await tap('start-traveler');await p.locator('#traveler-name').fill('River');
  await p.locator('button[value=play]').tap();await ready();await tap('entry-beginner');await skip();await fits();await shot('home-vi');
  await tap('library');await skip();
  measure.headerPx=await p.locator('.masthead').evaluate(e=>e.offsetHeight);
  measure.examTop=await details('exam').evaluate(e=>Math.round(e.getBoundingClientRect().top+scrollY));
  assert.ok(measure.headerPx<125,'Navigation leaves room for study at 360 px');
  assert.ok(await details('exam').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),'An exam candidate can read the complete category before scrolling');
  assert.equal(await p.locator('.study-area[open]').count(),0);
  await shot('study-vi');
  const wideFont=await p.addStyleTag({content:'.learning-home .study-start button {font-family: "DejaVu Sans", sans-serif; letter-spacing: .035em}'});
  try{
   const actions=p.locator('.learning-home .study-start button');
   assert.ok(await actions.evaluateAll(([practice,review])=>practice.offsetTop===review.offsetTop&&
    [practice,review].every(button=>button.offsetHeight>=44&&button.scrollWidth<=button.clientWidth+1)),
    'Quick practice and review share a row with wide font metrics');
   assert.ok(await details('exam').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),'Exam choice stays visible with wider action labels');
   await fits();await shot('study-wide-font');
  }finally{await wideFont.evaluate(el=>el.remove());}
  await details('reading').tap();assert.equal(await button('studio-dictation').isVisible(),true);
  await details('exam').tap();assert.equal(await p.locator('.study-area[open]').count(),1);
  await checkSurface(['.study-area[open]','.study-area[open] .study-groups','.section-tabs [aria-selected=true]'],['.study-area[open] summary','.path-entry']);
  assert.ok(await p.locator('.section-tabs').evaluate(el=>getComputedStyle(el).backgroundColor===getComputedStyle(document.body).backgroundColor));
  const ielts=button('academic-track','ielts');await ielts.scrollIntoViewIfNeeded();
  measure.rowInset=await ielts.evaluate(e=>parseFloat(getComputedStyle(e).paddingLeft));assert.ok(measure.rowInset>=10);
  const openTop=await p.evaluate(()=>scrollY);await shot('study-exams');
  checks.push('Named category selection, illustrated index, readable insets and one expanded group in Vietnamese');
  let releaseModule;const gate=new Promise(resolve=>{releaseModule=resolve;});
  await p.route('**/src/academic.js',async route=>{await gate;await route.continue();});
  try{
   await ielts.tap();const modal=p.locator('dialog.atlas-wait[open]');await modal.waitFor();
   const rect=await modal.boundingBox();assert.ok(Math.abs(rect.y+rect.height/2-320)<14,'Foreground wait is centered vertically');
   assert.ok(await modal.locator('h2').innerText().then(t=>t.includes('luyện thi')));await shot('foreground-wait');
  }finally{releaseModule();}
  await ready();await skip();await p.locator('#exam-learn-now').waitFor();
  assert.equal(await p.locator('.exam-filters').isVisible(),false);
  await checkSurface(['.exam-start','.exam-walkthrough','.exam-sample details','.exam-course li'],['.exam-sample']);
  await shot('first-exam-lesson');await tap('section-tab','practice');await skip();
  await checkSurface(['.exam-suggestion .exam-recommendation','.exam-filters','.exam-shelf li'],['.exam-suggestion']);
  const pager=p.locator('.exam-library .shelf-pager'),field=pager.locator('input');
  const jumpButton=pager.locator('button[type=submit]');
  assert.equal(await jumpButton.innerText(),'Đến trang');
  for(const value of ['1','0','9999','']){
   await field.fill(value);assert.ok(await jumpButton.isDisabled());
  }
  await field.fill('2');assert.ok(await jumpButton.isEnabled());
  await field.press('Enter');await ready();
  assert.equal(await field.inputValue(),'2');assert.ok(await jumpButton.isDisabled());
  await pager.locator('[data-action=academic-page]').last().hover();
  const hint=p.locator('#atlas-action-tip');
  await hint.waitFor();assert.match(await hint.textContent(),/Trang sau · 3/);
  await p.keyboard.press('Escape');await hint.waitFor({state:'detached'});
  for(const width of [390,320,1024]){
   await p.setViewportSize({width,height:700});
   await p.evaluate(large=>document.documentElement.style.fontSize=large?'125%':'',width===320);
   await pager.evaluate(el=>el.scrollIntoView({block:'center'}));
   await fits();
   assert.ok(await pager.evaluate(nav=>{
    const controls=[...nav.querySelectorAll('button,input,form>span,label span')].filter(el=>el.offsetWidth);
    const boxes=controls.map(el=>el.getBoundingClientRect());
    const centers=boxes.map(rect=>rect.y+rect.height/2);
    return controls.filter(el=>el.matches('button,input')&&el.offsetWidth>=44&&el.offsetHeight>=44).length===4&&
     Math.max(...centers)-Math.min(...centers)<=1&&boxes.every((box,i)=>!i||box.left>=boxes[i-1].right);
   }),'Page label, field, total and actions align without overlapping at '+width);
   assert.equal(await p.locator('.exam-shelf .guide-focus').count(),0);
   assert.ok(await p.locator('.exam-shelf .exam-stats').evaluateAll(rows=>rows.length&&rows.every(el=>!el.innerText.trim().startsWith('·'))));
   await shot('ielts-page-2-'+width);
  }
  await p.setViewportSize({width:360,height:640});
  await tap('academic-page','2');assert.equal(await field.inputValue(),'3');
  assert.equal(await hint.count(),0,'Touch goes straight to the requested page');
  await tap('academic-page','1');assert.equal(await field.inputValue(),'2');
  checks.push('Jump to page two with Enter, use both arrows and check the pager at 390, 320 (125% text) and 1024 px');
  await p.goBack();await p.waitForFunction(()=>!!document.querySelector('.study-area[open] summary[data-study-category=exam]'));await ready();
  assert.ok(Math.abs(await p.evaluate(()=>scrollY)-openTop)<8,'Browser Back restores the open area and its reading position');
  checks.push('Slow foreground exam opening, focus release, English exam entry, Back to the selected shelf at its previous position');
  // Hold real requests until the wait is visible, including a failed first attempt.
  const logical=await assetNames(base);
  const slow=async(pattern,action,word,fail=false,value)=>{
   let resume;
   const gate=new Promise(resolve=>{resume=resolve;});
   const [prefix,suffix='']=pattern.slice(2).split('*');
   const matches=url=>logical(url).includes(prefix)&&logical(url).endsWith(suffix);
   await p.route(matches,async route=>{
    await gate;
    if(fail)await route.fulfill({status:503,headers:{'access-control-allow-origin':'*'},body:'offline'});
    else await route.continue();
   },{times:fail&&base.startsWith('https://phifin.github.io/')?2:1});
   const modal=p.locator('dialog.atlas-wait[open]');
   try{
    await button(action,value).tap();await modal.waitFor();
    assert.ok((await modal.innerText()).includes(word));
    assert.equal(await modal.locator('h2:focus').count(),1);
    await shot(action+'-wait');
   }finally{resume();}
   await ready();await modal.waitFor({state:'detached'});await skip();
  };
  await details('reading').tap();
  await slow('**/workshops/index.json','language-workshops','tìm bài');
  const jump=p.locator('.shelf-pager input');
  await jump.fill(await jump.getAttribute('max'));await p.locator('.shelf-pager button[type=submit]').tap();await ready();
  assert.equal(await jump.inputValue(),await jump.getAttribute('max'));await fits();
  const title=await button('context-open').locator('strong').innerText();
  await slow('**/workshops/book-*.json','context-open','mở bài',true);
  await slow('**/workshops/book-*.json','context-retry','mở bài');
  assert.ok((await p.locator('.context-lesson').innerText()).includes(title));
  checks.push('Last page of the context collection, visible loading for the index and lesson, retry of a failed request');
  await tap('home');await tap('course');await skip();await tap('course-band','A2');await tap('course-focus','grammar');
  await checkSurface(['.course-mast','.course-levels','.course-catalog li'],['.course-levels [aria-pressed=true]']);
  assert.ok(await p.locator('.course-levels [aria-pressed=true]').evaluate(el=>getComputedStyle(el).textDecorationLine.includes('underline')));
  await tap('course-unit','course-a2-last-weekend-v1');await skip();
  for(const width of [1320,360,320]){
   await p.setViewportSize({width,height:700});
   await p.evaluate(large=>document.documentElement.style.fontSize=large?'125%':'',width===320);
   const example=p.locator('.word-change').filter({hasText:'come → came'}).first();
   await example.waitFor();await fits();
   assert.ok(await example.evaluate(el=>{
    const text=document.createRange();text.selectNodeContents(el);
    const lines=Array.from(text.getClientRects());
    return lines.every(rect=>Math.abs(rect.y-lines[0].y)<3&&rect.left>=0&&rect.right<=innerWidth);
   }),'The transformation stays on one line');
   await shot('grammar-'+width);
  }
  await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await p.setViewportSize({width:360,height:640});
  checks.push('Vietnamese grammar example stays intact on desktop, mobile and at 125% text');
  await tap('library');await skip();
  await tap('path-open');await skip();
  await slow('**/fields/catalog.json','path-tab','kho bài',false,'fields');
  await slow('**/fields/book-*.json','path-field-open','mở bài');
  await button('path-field-next').waitFor();
  checks.push('Separate waits on the first practice library visit and first text download');
  await tap('library');await skip();
  await tap('guidance-language','en');if(!await button('course-readings').isVisible())await details('reading').tap();await tap('course-readings');await skip();await tap('course-book','red-box-v1');await skip();
  await tap('course-read-turn','1');await p.goBack();await button('course-book','red-box-v1').waitFor();await ready();
  await p.goForward();await button('course-read-turn').waitFor();await ready();await shot('returned-reader');
  checks.push('Reader to shelf with native Back, Forward to the previously open book');
  await tap('account');await skip();await p.setViewportSize({width:320,height:568});await fits();await shot('account-320');
  await tap('goals');await skip();await fits();await shot('goals-320');
  await p.setViewportSize({width:740,height:360});await fits();await shot('landscape-goals');
  await tap('library');await skip();await p.setViewportSize({width:320,height:568});
  const largeText=await p.addStyleTag({content:'html {font-size:125% !important}'});await fits();await details('everyday').tap();await fits();await shot('study-large-text');
  assert.ok(await p.locator('.main-nav button').evaluateAll(buttons=>buttons.length===4&&buttons.every(button=>{
   const text=document.createRange();text.selectNodeContents(button);
   const rects=Array.from(text.getClientRects()),box=button.getBoundingClientRect();
   return rects.length===1&&rects[0].left>=box.left&&rects[0].right<=box.right;
  })),'Enlarged English tab names stay in one piece within each touch target');
  checks.push('Phone account and goals, landscape, reduced motion and 125% root text in a narrow study shelf');
  await tap('guidance-language','vi');await tap('home');await tap('guide-replay');
  await tap('guide-next');await p.locator('.study-door[data-guide-target]').waitFor();
  await fits();await shot('exam-guide-320');
  await tap('guide-next');await p.locator('.game-choice[data-guide-target]').waitFor();
  await fits();await shot('picture-guide-320');
  await tap('little-open');await skip();await tap('little-start','count');
  const n=await p.locator('.play-stage .play-piece').count();
  assert.ok(n>=1&&n<=3);
  const grownup=p.locator('.little-play .little-grownup');
  await grownup.locator('summary').tap();
  await grownup.locator('p').first().waitFor();
  assert.ok(await grownup.evaluate(el=>el.getBoundingClientRect().top>=document.querySelector('.play-picks').getBoundingClientRect().bottom));
  assert.equal(await p.locator('#atlas-context-tip').count(),0);
  await fits();await shot('count-grownup');
  for(const pick of [1,2,3].filter(i=>i!==n)){
   await tap('little-pick',String(pick));
   assert.equal(await button('little-next').count(),0);
  }
  await fits();await shot('count-retry');
  await tap('little-pick',String(n));await tap('little-next');await tap('little-menu');
  await tap('little-start','missing');await tap('little-hide');
  await tap('little-peek');assert.equal(await p.locator('.play-piece.covered').count(),0);
  await tap('little-hide');await fits();await shot('picture-missing');
  const hidden=await p.locator('[data-little-word]').getAttribute('data-little-word');
  await tap('little-pick',hidden);await button('little-next').waitFor();
  checks.push('Vietnamese spotlight opens picture games at 125% text, with a counting retry and a second look at three pictures');
  await largeText.evaluate(style=>style.remove());await p.setViewportSize({width:360,height:680});
  await tap('home');await tap('section-tab','games');await tap('atlas');
  await p.locator('.workshop-tray[data-guide-target]').waitFor();
  const harbor=await p.locator('.workshop-landscape').elementHandle();
  await tap('workshop-select','boat');await p.locator('.workshop-scene[data-guide-target]').waitFor();
  assert.ok(await harbor.evaluate(svg=>svg.isConnected),'Selecting a toy keeps the landscape mounted');
  assert.equal(await button('workshop-select','boat').getAttribute('aria-pressed'),'true');
  assert.match(await p.locator('[data-slot=sand] .workshop-place').getAttribute('aria-label'),/thuyền/);
  await tap('workshop-place','sand');await p.locator('[data-slot=sand] [data-prop=boat]').waitFor();
  await fits();await shot('harbor-retry');
  await tap('workshop-select','boat');
  assert.equal(await p.locator('.workshop-result').getAttribute('data-feedback'),'');
  await tap('workshop-place','water');
  await button('workshop-next').waitFor();await fits();await shot('harbor-moved');
  assert.equal(await p.locator('[data-slot=sand] [data-prop=boat]').count(),0);
  assert.equal(await p.locator('[data-slot=water] [data-prop=boat]').count(),1);
  await tap('workshop-next');
  checks.push('Moved a boat from sand to water by touch and continued to the next request');
  // Fresh document and no service worker. WebKit keeps a rejected child
  // import until a reload. Recovery must not start a paper or loop.
  await tap('home');await p.reload();await ready();await tap('library');await skip();
  await details('exam').tap();
  let blocked=true,requests=0;
  await p.route('**/src/academic-glosses.js',route=>{
   requests++;
   return blocked?route.abort():route.continue();
  });
  await tap('academic-track','ielts');
  const recovery=p.locator('.atlas-dialog.error[open]');
  await recovery.waitFor();await shot('exam-interrupted');
  blocked=false;
  await recovery.locator('.primary').tap();
  await p.locator('#exam-learn-now').waitFor();await ready();await skip();
  assert.ok(requests>=2);
  await p.locator('#lesson-ielts-views').tap();await ready();await skip();
  assert.match(await p.locator('main h1').innerText(),/Not Given/i);
  assert.equal(await p.locator('[data-form=academic-paper]').count(),0);
  await fits();await shot('exam-recovered-b2');
  checks.push('A failed IELTS dependency recovers into the study shelf and opens a B2 lesson');
  assert.deepEqual(errors,[]);
  await writeFile(dir+'/'+engine+'-journeys.json',JSON.stringify({version:browser.version(),engine,measure,checks,errors},null,2));console.log(engine,browser.version(),measure,checks.length,'journeys');
 }finally{await ctx.close();await browser.close();}
}
