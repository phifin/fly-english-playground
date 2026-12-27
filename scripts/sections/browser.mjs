// Run against the built site with an external Playwright module. Uses a new,
// disposable local learner. Optional screenshots go outside all public inputs.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {deploymentUrl} from '../verify-deployment.mjs';
import {revealStudyAction} from '../browser-study-path.mjs';

const {chromium}=await import(process.env.ATLAS_PLAYWRIGHT_MODULE||'playwright');
const base=deploymentUrl(process.env.ATLAS_URL||'http://127.0.0.1:4173/');
const out=process.env.ATLAS_SECTION_REPORT;
if(out)mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.ATLAS_BROWSER_CHANNEL,chromiumSandbox:true});
const desktop={width:1366,height:840},phone={width:360,height:640};
const context=await browser.newContext({viewport:desktop,hasTouch:true,reducedMotion:'reduce'});
if(process.env.ATLAS_AXE_PATH)await context.addInitScript({path:process.env.ATLAS_AXE_PATH});
const page=await context.newPage(),errors=[],books=[],access=[];
page.setDefaultTimeout(12000);
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.url().includes('/volumes/'))books.push([r.status(),r.url(),r.fromServiceWorker()]);});
const at=s=>page.locator(s);
const by=(key,value)=>at('[data-action="'+key+'"]'+(value==null?'':'[data-value="'+value+'"]')+':visible').first();
async function ready(){
  await page.waitForFunction(()=>document.querySelector('#app')?.getAttribute('aria-busy')==='false'||document.querySelector('.startup-error h1'));
  assert.deepEqual(await at('.startup-error h1, .atlas-dialog.error[open]').allTextContents(),[]);
  assert.deepEqual(errors,[]);
}
async function shoot(name){
  if(out)await page.screenshot({path:join(out,name+'.png')});
  if(process.env.ATLAS_AXE_PATH){
    const issues=await page.evaluate(async()=> (await axe.run('#app',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
    if(issues.length)access.push({name,issues});
  }
  console.log('Checked',name);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Viewport overflow in '+name);
}
async function go(name,value){
  await revealStudyAction(page,name,value);
  await by(name,value).click();await ready();
}
async function skip(){
  if(await by('guide-skip').isVisible())await go('guide-skip');
}
async function track(value){
  if(!await by('academic-track',value).isVisible()){
    if(await by('academic-home').isVisible())await go('academic-home');
    else{await go('library');await skip();}
  }
  await go('academic-track',value);await skip();
  assert(await at('#exam-learn-now').isVisible());
  await go('section-tab','practice');await skip();
}
async function rehearse(id,n){
  await revealStudyAction(page,'academic-rehearse',id);
  await by('academic-rehearse',id).click();
  await at('.atlas-dialog[open] button.primary').click();await ready();
  await at('exam-workspace[data-rehearsal]').waitFor();
  assert.equal(await at('[data-from-selection],.exam-word-dialog,.exam-explanation,[data-action="academic-word-menu"]').count(),0);
  assert.equal(await at('fieldset').count(),n);
}
async function jump(index){
  await at('[data-paper-overview]').press('Enter');
  await at('[data-position="'+index+'"]').press('Enter');
  assert.equal(await at('[data-paper-position]').innerText(),(index+1)+' / '+await at('fieldset').count());
}
const fieldwork='atlas-reading-fieldwork-v1', workweek='atlas-reading-workweek-v1';
try{
  await page.goto(base.href);await ready();
  console.log(await browser.version(),await at('meta[name=atlas-release]').getAttribute('content'));
  await go('discover-start','academic');
  await at('#traveler-name').fill('Field reader');
  await at('[data-form="create-profile"] button[type=submit]').first().click();await ready();
  await go('entry-beginner');await skip();
  await track('ielts');
  assert(await by('academic-start','roof-v1').isVisible());
  assert(!await by('academic-rehearse',fieldwork).isVisible());
  await go('section-tab','checks');
  assert(await by('academic-rehearse',fieldwork).isVisible());
  await go('section-tab','practice');
  await at('[data-exam-type-picker]').selectOption('vocabulary');await ready();
  await at('#exam-results li').first().waitFor();
  const practice=await at('#exam-results li button').first().getAttribute('data-value');
  assert(practice.startsWith('read-ielts-'));
  await go('academic-start',practice);
  assert.equal(await at('.exam-credits a[href*="github.com"]').count(),0);
  await at('[name=q0]').fill('incorrect');
  await go('academic-track','ielts');
  await go('academic-start',practice);
  assert.equal(await at('[name=q0]').inputValue(),'incorrect');
  for(const input of await at('fieldset input').all())await input.fill('incorrect');
  await at('#exam-questions [type="submit"]').click();await ready();
  assert(await at('[data-correction=missed]').count()>=2);
  await at('.exam-explanation').first().locator('summary').click();
  assert(await at('.exam-explanation p[lang=vi]').first().isVisible());
  assert(await at('.exam-credits a[href*="github.com"]').count()>0);
  await shoot('ordinary');
  await go('academic-track','ielts');await go('academic-filter-clear');
  const requests=books.length;
  await rehearse(fieldwork,40);
  assert.equal(books.length,requests+1,'Opening a reserved section fetched unrelated volumes');
  await page.evaluate(()=>document.fonts.ready);
  const remaining=await at('exam-workspace').getAttribute('data-deadline');
  assert.equal(await at('[data-highlight]').count(),1);
  const independent=await page.evaluate(()=>{
    const source=document.querySelector('#exam-source'),questions=document.querySelector('#exam-questions');
    source.scrollTop=180;
    const first=source.scrollTop;
    questions.scrollTop=300;
    const ok=first>0&&questions.scrollTop>0&&source.scrollTop===first;
    source.scrollTop=questions.scrollTop=0;
    return ok;
  });
  assert(independent);
  await at('[name=q0][value=TRUE]').check();
  await at('[data-paper-flag="0"]').press('Enter');
  await at('[data-prose]').first().evaluate(el=>{
    const text=[...el.childNodes].find(n=>n.textContent.includes('market basket'));
    const i=text.textContent.indexOf('market basket'),r=document.createRange();
    r.setStart(text,i);r.setEnd(text,i+13);
    document.getSelection().removeAllRanges();document.getSelection().addRange(r);
  });
  await at('[data-highlight]').tap();
  assert.equal(await at('.paper-mark').first().innerText(),'market basket');
  await shoot('ielts');
  await jump(26);await page.keyboard.press('Tab');
  await go('academic-track','ielts');
  await page.reload();await ready();await track('ielts');
  await go('guidance-language','vi');
  const reloadBooks=books.length;
  await go('academic-start',fieldwork);
  assert.equal(books.length,reloadBooks);
  assert.equal(await at('exam-workspace').getAttribute('data-deadline'),remaining);
  assert(await at('[name=q0][value=TRUE]').isChecked());
  assert.equal(await at('[data-paper-flag="0"]').getAttribute('aria-pressed'),'true');
  assert.equal(await at('.paper-mark').first().innerText(),'market basket');
  await page.setViewportSize(phone);
  await go('academic-source-at','26');
  assert(await at('.exam-source-sheet[open]').isVisible());
  assert(await at('.exam-source-sheet [data-source-block="2"]').evaluate(el=>{
    const box=el.getBoundingClientRect();return box.top<innerHeight&&box.bottom>0;
  }));
  await shoot('ielts-small');
  await go('academic-return-question');
  await at('[data-paper-overview]').tap();
  assert.equal(await at('[data-position]').count(),40);
  await at('[data-paper-finish]').tap();await ready();
  await at('.correction-room').waitFor();
  assert.equal(await at('[data-correction=unanswered]').count(),39);
  assert.match(await at('.correction-heading').innerText(),/1 \/ 40/);
  await shoot('ielts-answers');
  await go('academic-track','ielts');await track('toeic');
  await page.setViewportSize(desktop);await go('guidance-language','en');
  await rehearse(workweek,100);
  assert.equal(await at('[data-highlight]').count(),0);
  await at('[name=q0][value=another]').check();
  await jump(75);
  assert.equal(await at('[data-source-block]:visible').count(),2);
  await jump(98);
  assert.equal(await at('[data-source-block]:visible').count(),3);
  assert.equal(await at('fieldset:visible').count(),1);
  await at('[data-paper-flag="98"]').press('Enter');
  await shoot('toeic-linked');await at('[data-paper-overview]').click();
  assert.equal(await at('[data-position]').count(),100);
  await at('[data-position="98"]').scrollIntoViewIfNeeded();
  await shoot('toeic-navigation');await at('[data-position="99"]').click();
  await at('[data-paper-overview]').click();await at('[data-paper-finish]').click();await ready();
  await at('.correction-room').waitFor();
  assert.match(await at('.correction-heading').innerText(),/1 \/ 100/);
  assert.equal(await at('[data-correction=unanswered]').count(),99);
  await go('academic-track','toeic');await track('school');
  const filter=at('[data-form="academic-filter"]');
  await filter.locator('[name=query]').fill('From rock to soil');
  await filter.locator('[type=submit]').click();await ready();
  await go('academic-start','school-from-rock-to-soil-v1');
  const forms=['directly','similar','composition','original','relatively','differing'];
  for(const [index,value] of forms.entries())await at('[name=q'+index+']').fill(value);
  await at('#exam-questions [type="submit"]').click();await ready();
  await at('.correction-room').waitFor();
  assert.match(await at('.correction-heading').innerText(),/6 \/ 6/);
  assert.match(await at('[data-question="6"] [lang="en"].correction-meta, [data-question="6"] .correction-why').last().textContent(),/Differing/);
  await go('academic-track','school');await go('academic-filter-clear');
  const school='atlas-debate-club-v1';
  assert.equal(await by('academic-rehearse',school).count(),0);
  await go('academic-timed',school);
  assert(await at('.practice-clock').isVisible());
  await jump(15);await at('[name=q15]').fill('despite its');
  await go('academic-track','school');await track('toefl');
  await rehearse('atlas-campus-field-notes-v1',20);
  assert.equal(await at('[data-highlight],[data-paper-flag],[data-position]').count(),0);
  await at('[name=q0]').fill('rison');
  await at('[data-step="1"]').click();await at('[data-step="-1"]').click();
  assert.equal(await at('[name=q0]').inputValue(),'rison');
  await page.setViewportSize({width:320,height:560});
  await page.evaluate(()=>{document.documentElement.style.fontSize='125%';});
  await shoot('toefl-small');
  await page.clock.setFixedTime(new Date(Number(await at('exam-workspace').getAttribute('data-deadline'))+100));
  await at('.correction-room').waitFor();await ready();
  assert.match(await at('.correction-heading').innerText(),/time up/);
  assert.equal(await at('[data-correction=unanswered]').count(),19);
  await go('academic-track','toefl');await track('school');
  await context.setOffline(true);
  await go('academic-start',school);
  assert.equal(await at('[name=q15]').inputValue(),'despite its');
  assert.deepEqual(errors,[]);
  assert.deepEqual(access,[]);
  console.log('Exam journey passed',books.length,'volume responses across all routes');
}catch(e){
  if(out)await page.screenshot({path:join(out,'failure.png')});
  console.error((await at('body').innerText()).slice(0,650),errors);
  throw e;
}finally{await browser.close();}
