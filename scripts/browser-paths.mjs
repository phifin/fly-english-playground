import {assetNames} from './browser-assets.mjs';
import {guideFrame} from './browser-study-path.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

export async function verifyPaths({newContext,observe,ready,noError,axe,base,directory,check}){
 const ctx=await newContext({viewport:{width:360,height:640},hasTouch:true,reducedMotion:'reduce'});
 const page=await ctx.newPage();
 observe(page);
 const errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));
 const logical=await assetNames(base);
  page.on('request',r=>requests.push(logical(r.url())));
 const at=s=>page.locator(s);
 const complete=async()=>{await ready(page);await noError(page);assert.deepEqual(errors,[]);};
 const go=async (name,value)=>{
  const target=at('[data-action="'+name+'"]'+(value==null?'':'[data-value="'+value+'"]')+':visible').first();
  await target.click();await complete();
 };
 const shot=async id=>{
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' fits');
  await page.screenshot({path:fileURLToPath(new URL('release-path-'+id+'.png',directory))});
 };
 const step=async(i,answer=1)=>{await go('path-begin',i);await go('path-answer',answer);};
 const skip=async()=>{await guideFrame(page);if(await at('[data-action="guide-skip"]:visible').count())await go('guide-skip');};
 try{
  await page.goto(base.href);await ready(page);
  await go('guidance-language','vi');await go('start-traveler');
  await at('#traveler-name').fill('An');
  await at('button[value=play]').click();await ready(page);await go('entry-beginner');await skip();
  await go('library');await shot('study');
  assert.ok(await at('[data-study-category=exam]').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight));
  assert.equal(requests.filter(r=>r.includes('/fields/')).length,0);
  await go('path-open');await shot('intro');
  await go('guide-replay');await at('[data-guide-target]').first().waitFor();await shot('tour');await skip();
  await go('path-open','zero');await go('path-plan','start');await go('path-unit','zero-hello');
  await shot('hello');await step(0,2);await shot('mistake');await step(1);
  await go('path-begin',2);assert.equal(await at('.path-clue,.path-example').count(),0);
  await page.reload();await complete();await skip();await at('[data-home-recommended][data-action="path-open"]').click();await complete();
  await go('path-unit','zero-hello');await go('path-begin',2);await go('path-answer',1);
  await go('path-evidence');assert.ok(await at('.path-node[open]').count());
  await shot('map');await axe('Skill evidence in Vietnamese',page);
  await go('path-tab','overview');await go('path-area','exam');await go('path-open','ielts');await go('path-plan','start');
  const jump=at('.shelf-pager input');
  assert.equal(await at('.route-list .path-line').count(),5);
  await jump.fill(await jump.getAttribute('max'));await jump.press('Enter');await complete();
  await at('.route-list [data-value=dictation]').waitFor();
  assert.equal(await at('.route-range').evaluate(el=>document.activeElement===el),true);
  await shot('last-page');
  await go('path-route-page',3);assert.equal(await jump.inputValue(),'4');
  await go('path-filter','skills');assert.equal(await jump.inputValue(),'1');
  const query=at('.route-search input');
  await query.fill('between beats');await query.press('Enter');await complete();
  assert.equal(await at('.route-list .path-line').count(),1);
  await go('path-clear-search');assert.equal(await query.inputValue(),'');
  assert.equal(await at('.route-list .path-line').count(),5);
  assert.equal(await at('.path-list [data-value="ielts-intro"]').count(),0);
  await go('path-filter','lessons');
  await go('path-unit','ielts-intro');
  assert.deepEqual(await at('.reading-example mark').allTextContents(),['on weekdays','every day']);
  await shot('ielts-model-vi');
  await step(0,2);await at('.lesson-result.revise').waitFor();
  await step(0);await step(1);await step(2);await go('path-open','ielts');
  await go('path-unit','meaning');await step(0);await step(1,2);await step(2,2);await go('path-evidence');
  assert.match(await at('.path-node[open]').innerText(),/Nên thử luyện thêm/);
  await go('path-tab','overview');await go('path-open','ielts');
  await go('guidance-language','en');await page.setViewportSize({width:1250,height:820});
  await shot('exam');await axe('IELTS path overview',page);
  await go('path-unit','ielts-claims');await step(0);await step(1);await step(2);await go('path-paper');
  assert.equal(await at('[data-exam-type-picker]').inputValue(),'claims');
  await go('section-tab','plan');await go('path-open','ielts');await at('.path-settings summary').click();await go('path-plan','free');await go('academic-track','ielts');
  await go('library');await at('.path-entry [data-action=path-open]').click();await complete();await go('path-area','work');await go('path-open','software');
  await go('path-plan','focus');
  await at('.route-search input').fill('saved views');
  await at('.route-search input').press('Enter');await complete();
  await go('path-unit','software-project');
  await shot('project');for(let i=0;i<4;i++)await step(i,i===1?2:1);
  await at('details:has-text("Compare with a model") summary').click();await shot('application');
  await go('path-open','software');await go('path-tab','fields');
  assert.equal(requests.filter(r=>r.includes('/fields/book-')).length,0);
  const search=async(q,strand)=>{
   await at('.field-search input').fill(q);await at('.field-search [name="strand"]').selectOption(strand);
   await at('.field-search input').press('Enter');await complete();
  };
  await search('zzzzzz','');assert.equal(await at('[data-action="path-field-open"]').count(),0);
  await search('airport','read');await shot('search');await go('path-field-open');await go('path-field-next');
  await shot('reading');
  await at('field-source [data-prose]').evaluate(e=>{
   const range=document.createRange();range.setStart(e.firstChild,0);range.setEnd(e.firstChild,8);
   const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
  });
  await go('path-field-mark');assert.equal(await at('field-source mark').count(),1);
  await go('path-field-pick',0);await go('path-field-shelf');
  await page.setViewportSize({width:320,height:580});await page.evaluate(()=>document.documentElement.style.fontSize='125%');
  await go('path-field-open');await shot('narrow');assert.equal(await at('field-source mark').count(),1);await go('path-field-pick',1);
  for(let i=2;i<4;i++){await go('path-field-next');await go('path-field-pick',0);}
  await go('path-field-next');await at('.field-answer input').fill('my guess');
  await at('.field-source details summary').click();await go('path-field-remove');
  assert.equal(await at('field-source mark').count(),0);
  assert.equal(await at('.field-answer input').inputValue(),'my guess');
  await at('.field-answer button').click();await complete();
  await go('path-field-next');await shot('feedback');
  await go('path-field-shelf');await search('tea','');await go('path-field-open');await shot('example');
  await go('path-field-next');await go('path-field-pick',0);await go('path-field-next');
  await go('help');await at('[data-guide-query]').fill('ban do ky nang');
  await at('[data-help-article=map] summary').click();await go('path-tab','map');await page.goBack();
  await at('[data-help-article=map][open]').waitFor();await complete();
  check('Completed beginner, exam, skill, project, saved-work and bilingual Help journeys. Searched the full practice catalogue, resumed a passage, reviewed evidence and opened a sentence set.');
 }catch(error){
  console.log('Path page at failure',await at('main').innerText().then(t=>t.slice(0,500)));
  await shot('failure').catch(()=>{});throw error;
 }finally{await ctx.close();}
}
