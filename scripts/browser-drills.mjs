import {assetNames} from './browser-assets.mjs';
import {guideFrame} from './browser-study-path.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

export async function verifyDrills({newContext,observe,ready,noError,axe,base,directory,check}){
 const ctx=await newContext({viewport:{width:360,height:710},hasTouch:true,reducedMotion:'reduce'});
 const page=await ctx.newPage(),requests=[],errors=[];
 observe(page);
 page.on('pageerror',e=>errors.push(e.message));
 const logical=await assetNames(base);
  page.on('request',r=>{if(/published\/(fields|drills)\//.test(logical(r.url())))requests.push(logical(r.url()));});
 const at=s=>page.locator(s);
 const complete=async()=>{await ready(page);await noError(page);assert.deepEqual(errors,[]);};
 const go=async(name,value)=>{
  const btn=at(`[data-action="${name}"]${value==null?'':'[data-value="'+value+'"]'}:visible`).first();
  await btn.click();await complete();
 };
 const skip=async()=>{await guideFrame(page);if(await at('[data-action="guide-skip"]:visible').count())await go('guide-skip');};
 const shot=async id=>{
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflows');
  await page.screenshot({path:fileURLToPath(new URL('release-drill-'+id+'.png',directory))});
 };
 const filter=async(area,context,level)=>{
  for(const [name,value] of Object.entries({area,context,level}))await at(`.drill-shelf [name="${name}"]`).selectOption(value);
  await at('.drill-shelf button').click();await complete();
 };
 try{
  await page.goto(base.href);await complete();
  await go('guidance-language','vi');await go('start-traveler');
  await at('#traveler-name').fill('Mai');await at('button[value=play]').click();
  await complete();await go('entry-beginner');await skip();await go('library');await go('path-open');await skip();
  assert.equal(requests.length,0);
  await go('path-deepen');await skip();
  assert.ok(requests.every(url=>url.endsWith('/drills/index.json')));
  const groups=at('.drill-group');
  assert.equal(await groups.count(),6);
  assert.ok(await groups.evaluateAll(rows=>rows.every(row=>{
   const levels=[...row.querySelectorAll('[data-action=path-drill-track] strong')].map(el=>el.textContent);
   return levels.length>0&&levels.length<=4&&new Set(levels).size===levels.length;
  })));
  await shot('situations');await axe('Skill groups with level choices',page);
  await go('path-drill-page');await go('path-drill-reset');
  await filter('writing','work','B1');await shot('find');
  await go('path-drill-track');await go('path-drill-open');
  assert.equal(new Set(requests).size,2);
  const input=at('[data-form="drill-answer"] input');
  await go('path-drill-word');assert.ok(await input.inputValue());
  await go('path-drill-undo');assert.equal(await input.inputValue(),'');
  await input.fill('my words');await go('path-drill-track');
  await page.reload();await complete();await skip();
  await go('library');await go('path-open');await skip();await go('path-deepen');await go('path-drill-open');
  assert.equal(await input.inputValue(),'my words');
  await page.setViewportSize({width:320,height:620});
  await page.evaluate(()=>document.documentElement.style.fontSize='125%');
  await shot('narrow');
  await go('path-drill-reveal');assert.equal(await input.inputValue(),'my words');
  await input.press('Enter');await complete();await shot('correct');await go('path-drill-next');
  for(let n=1;n<10;n++){
   await go('path-drill-reveal');
   await input.fill(await at('.drill-source mark').innerText());
   await input.press('Enter');await complete();await go('path-drill-next');
  }
  assert.match(await at('.path-room').innerText(),/9\/10/);
  await go('path-drill-track');await go('path-drill-shelf');
  await page.setViewportSize({width:1240,height:850});await page.evaluate(()=>document.documentElement.style.fontSize='100%');
  await go('guidance-language','en');await filter('read','study','B1');await go('path-drill-track');
  const number=at('[data-form=drill-number] input');
  await number.fill(await number.getAttribute('max'));await number.press('Enter');await complete();
  await go('path-drill-pick',1);await shot('meaning');await axe('Focused practice feedback',page);
  await go('path-drill-track');await go('path-drill-shelf');await filter('listen','life','A2');
  await go('path-drill-track');await go('path-drill-open');await go('path-drill-reveal');
  assert.ok(await at('.drill-source mark').innerText());
  await go('path-drill-track');await go('path-drill-shelf');await go('path-tab','map');await go('path-lab','all');
  const search=async query=>{
   await at('.route-search input').fill(query);
   await at('.route-search input').press('Enter');await complete();
  };
  await search('where does');
  await at('.path-node:has([data-action=path-unit][data-value=particles]) summary').first().click();await go('path-unit','particles');
  await at('details:has([data-action="path-begin"]) summary').first().click();await go('path-begin',2);await skip();await go('path-answer',3);
  assert.match(await at('.path-example[role=status]').innerText(),/pronoun/i);
  await go('path-return');await search('between beats');
  await at('.path-node:has([data-action=path-unit][data-value=dictation]) summary').first().click();await go('path-unit','dictation');
  await at('details:has([data-action="path-begin"]) summary').first().click();await go('path-begin',1);
  assert.ok(await at('[data-action=path-audio]').isVisible());
  assert.equal(await at('[data-path-transcript]').count(),0);
  await go('path-transcript');
  assert.match(await at('[data-path-transcript]').innerText(),/could have forgotten/);
  await go('path-answer',1);
  assert.match(await at('.path-example[role=status]').innerText(),/With transcript support/);
  await shot('dictation');await axe('Listening with a transcript',page);
  assert.deepEqual(errors,[]);
  check('Focused practice · filtered access, credits, partial drafts, corrections, last round, transcript and targeted feedback');
 }finally{await ctx.close();}
}
