// Exercise the same category disclosure a learner taps before choosing a tool.
export async function revealStudyAction(page,action,value) {
 if (!/^(?:language-workshops$|course(?:-|$)|studio(?:-|$)|academic(?:-|$))/.test(action)) return;
 const selector='[data-action="'+action+'"]'+(value===undefined?'':'[data-value="'+value+'"]');
 const area=page.locator('details.study-area:not([open])').filter({has:page.locator(selector)}).first();
 if(await area.count()&&!await page.locator(selector+':visible').count())await area.locator('summary').click();
}
