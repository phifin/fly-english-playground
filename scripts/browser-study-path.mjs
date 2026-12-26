// A first-visit introduction mounts on the next frame. A flow that intends
// to dismiss it must see that frame before asking whether Skip is available.
export async function guideFrame(page){
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
}

// Use the same tabs and disclosures as the learner, without forcing hidden controls.
export async function revealStudyAction(page,action,value) {
 const selector='[data-action="'+action+'"]'+(value===undefined?'':'[data-value="'+value+'"]');
 const tab=await page.evaluate(selector=>{
  const choices=[...document.querySelectorAll(selector)];
  if(choices.some(e=>e.getClientRects().length))return;
  return choices.find(e=>e.closest('.section-panel[hidden]'))?.closest('.section-panel')?.getAttribute('aria-labelledby');
 },selector);
 if(tab){
  await guideFrame(page);
  const skip=page.locator('[data-guide-mode=tour] [data-action=guide-skip]:visible');
  if(await skip.count())await skip.click();
  await page.locator('#'+tab).click();
 }
 if (!/^(?:language-workshops$|course(?:-|$)|studio(?:-|$)|academic(?:-|$))/.test(action)) return;
 const area=page.locator('details.study-area:not([open])').filter({has:page.locator(selector)}).first();
 if(await area.count()&&!await page.locator(selector+':visible').count())await area.locator('summary').click();
}
