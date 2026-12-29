/** Nonmodal coaching: the real controls remain usable with every input method. */
import {animateVisual,motionEnabled,motionTiming} from './motion.js';
export function positionCoach(target,coach,viewport,{preferAbove=false}={}){
 const ox=viewport.left??0,oy=viewport.top??0;
 if(ox||oy){const p=positionCoach({...target,left:target.left-ox,top:target.top-oy,bottom:target.bottom-oy},coach,{width:viewport.width,height:viewport.height},{preferAbove});return {...p,left:p.left+ox,top:p.top+oy};}
 const margin=12,gap=12,width=Math.min(320,viewport.width-2*margin),height=coach.height;
 const below=target.bottom+gap,above=target.top-gap-height;
 const top=preferAbove&&above>=margin?above:below+height<=viewport.height-margin?below:above>=margin?above:Math.max(margin,viewport.height-height-margin);
 return {left:Math.max(margin,Math.min(target.left+Math.max(0,((target.width??0)-width)/2),viewport.width-width-margin)),top,width};
}
// All coordinates here are relative to the visible viewport. Move only as
// far as needed to fit the target and a full explanation on one side.
export function tourOffset(top,height,coach,viewport){
 const margin=12,last=Math.max(margin,viewport-margin-height);
 const room=Math.min(last-margin,coach+12);
 const below=Math.max(margin,Math.min(top,last-room));
 const above=Math.max(margin+room,Math.min(top,last));
 return top-(Math.abs(top-below)<Math.abs(top-above)?below:above);
}

export function mountSpotlight({root,target,bubble,onEscape,revealTarget=true,previous=null,upcoming}){
 if(!target||!bubble||!target.getClientRects().length)return ()=>{};
 const win=root.ownerDocument.defaultView;
 const shade=root.ownerDocument.createElement('div');shade.className='coach-shade';shade.setAttribute('aria-hidden','true');
 // Keep the two layers in the same stacking context during a page transition.
 bubble.before(shade);bubble.classList.add('coach-popover');bubble.setAttribute('role','region');
 // This game asks the learner to choose between several cards. Reserve space
 // for Nim above the whole board, including while a web font is settling.
 const memoryBoard=bubble.dataset.guideTopic==='memory'?target.closest('.memory-board'):null;
 if(memoryBoard){memoryBoard.before(bubble);bubble.classList.add('memory-coach');}
 bubble.id='active-coach';
 const group=target,topic=bubble.dataset.guideTopic;
 // Keep focus and the accessible description on the real button or summary.
 // Its question and instructions should share the light and placement bounds.
 const context=group.closest('[data-guide-group]');
 const tour=['atlas','tour'].includes(bubble.dataset.guideMode);
 const vi=root.ownerDocument.documentElement.lang==='vi';
 const forward=bubble.querySelector('[data-guide-forward]'),arrow=forward?.querySelector('[data-guide-arrow]');
 function pointAhead(viewport){
  if(!upcoming||!arrow)return;
  const r=upcoming.target?.getBoundingClientRect();
  const direction=!r?.height?'→':r.top<viewport.top?'↑':r.bottom>viewport.top+viewport.height?'↓':'→';
  if(arrow.textContent===direction&&forward.hasAttribute('aria-label'))return;
  const cue=direction==='↓'?(vi?'Cuộn xuống':'Scroll down'):direction==='↑'?(vi?'Cuộn lên':'Scroll up'):(vi?'Tiếp':'Next');
  arrow.textContent=direction;
  forward.setAttribute('aria-label',(vi?'Tiếp':'Next')+(direction==='→'?'':' · '+cue)+' · '+upcoming.title[vi?1:0]);
 }
 const task=target.closest('.activity-panel');
 const answerActions=target.matches('[data-answer="gap"]')?task?.querySelector('.activity-actions'):null;
 // A book can reopen directly at a question. Leave its first choice or
 // editor tappable while the spotlight introduces the recording or prompt.
 const firstAnswer=topic==='book-question'&&bubble.dataset.guideStep==='question'
  ?target.closest('.book-study')?.querySelector('.book-options button, [data-form="book-answer"] input, [data-action="path-book-tile"]'):null;
 // Keep the other sign-in choice and the immediately following tabs
 // reachable even on a phone too short for the coach to fit above.
 function adjacentControls(){
  // Keep the model and its actions together. Otherwise scrolling down
  // to practise can flip the coach over the button mid-tap.
  if(topic==='book-intro'||topic==='field-example'){
   return (upcoming?.target??group).closest('.path-actions');
  }
  if(topic==='welcome')return group.closest('.welcome-actions');
  // On Study the first suggestion and level picker precede the tabs.
  // If a larger font pushes the coach below either action, clear the
  // whole switcher, including its second row on narrow screens.
  if(group.closest('.learning-home .study-start, .learning-home .task-heading'))return root.querySelector('[data-tabs="study"]');
  if(group.matches('[role="tab"]'))return group.closest('[role="tablist"]');
  if(group.matches('[data-action="guardian-child"]'))return root.querySelector('[data-tabs="family"]');
  if(topic==='shared-reader'&&group.matches('audio'))return root.querySelector('.reader-navigation');
  if(group.matches('.adventure-primary'))return root.querySelector('.region-strip');
  return group.closest('[data-form="family-assignment"]');
 }
 const nearbyControls=adjacentControls();
 // Only the input is lit, but the adjacent Check and Show an answer buttons
 // must stay usable too. Reserve their space even before the first keystroke.
 function placementAnchor(r){
  const end=answerActions??firstAnswer??nearbyControls;
  if(!end)return r;
  const bottom=Math.max(r.bottom,end.getBoundingClientRect().bottom);
  return {top:r.top,left:r.left,right:r.right,width:r.width,bottom,height:bottom-r.top};
 }
 let priorDescription,travel,returnButton;
 let side=previous?.topic===topic?previous.side:null;
 // If the learner scrolls past a step, leave one small, explicit way back.
 // A gesture never advances the tour or starts another scroll.
 function locate(viewport,above){
  if(!returnButton){
   returnButton=root.ownerDocument.createElement('button');
   returnButton.type='button';returnButton.className='coach-return';
   returnButton.addEventListener('click',()=>{
    reveal(true);place();forward?.focus({preventScroll:true});
   });
   bubble.after(returnButton);
  }
  const label=(above?'↑ ':'↓ ')+(vi?'Về bước đang xem':'Return to step');
  if(returnButton.textContent!==label)returnButton.textContent=label;
  returnButton.hidden=false;
  const edge=above?viewport.top+12:viewport.top+viewport.height-returnButton.offsetHeight-12;
  Object.assign(returnButton.style,{top:edge+'px',left:(viewport.left+(viewport.width-returnButton.offsetWidth)/2)+'px'});
 }
 function detach(){
  delete target.dataset.guideTarget;
  if(priorDescription===null)target.removeAttribute('aria-describedby');
  else target.setAttribute('aria-describedby',priorDescription);
 }
 // Use a whole row when it fits. On a short phone or at large text sizes,
 // point to the actual example named in the copy instead of a clipped grid.
 function fitGroup(){
  let next=group;
  if(topic==='help-page'&&group.hasAttribute('data-help-topics')){
   // The same topic list becomes a native picker on a phone, including
   // when the learner rotates the screen halfway through this step.
   next=[...group.querySelectorAll('[data-value="exams"],[data-help-group]')]
    .find(el=>el.getClientRects().length)??group;
  }
  if(topic==='home'&&group.getBoundingClientRect().height>view().height-236){
   next=group.querySelector('.study-door:last-child, .game-choice')??group;
  }
  if(tour&&bubble.hidden)return;
  if(bubble.dataset.guideMode==='tour'&&next===group){
   const height=view().height;
   const room=height-Math.min(height*.6,bubble.scrollHeight+4)-36;
   if(group.getBoundingClientRect().height>room){
    // At large text sizes even the first set of choices can fill the screen.
    // Keep a usable choice in view together with Skip and Next.
    const chosen=group.matches('.entry-modes')&&group.querySelector('input:checked')?.closest('label');
    next=chosen&&chosen.getBoundingClientRect().height<=room?chosen:
     [...group.querySelectorAll('button:enabled, input:enabled, select:enabled, summary, h2, strong, legend, li, p')]
     .find(el=>el.getClientRects().length&&el.getBoundingClientRect().height<=room)??group;
   }
  }
  if(priorDescription!==undefined){
   if(target===next)return;
   detach();
  }
  target=next;
  target.dataset.guideTarget='true';
  priorDescription=target.getAttribute('aria-describedby');
  target.setAttribute('aria-describedby',[priorDescription,'active-coach'].filter(Boolean).join(' '));
  return true;
 }
 let frame=0,closed=false,manipulating=false,lastWidth=null;
 function sizeCoach(viewport){
  const width=Math.min(320,viewport.width-24);
  if(!memoryBoard&&width!==lastWidth){lastWidth=width;bubble.style.width=width+'px';}
  return width;
 }
 sizeCoach(view());
 fitGroup();
 root.dataset.coaching='true';
 function view(){
  const v=win.visualViewport;
  return {width:v?.width??win.innerWidth,height:v?.height??win.innerHeight,left:v?.offsetLeft??0,top:v?.offsetTop??0};
 }
 // A two-column lesson has room for the guide in the other column.
 // Use the same bounds for scrolling, positioning and painting the cutout.
 const sideGap=context?20:12;
 function fitsBeside(r,viewport){
  return Math.max(r.left-viewport.left,viewport.left+viewport.width-r.right)>=lastWidth+sideGap+12;
 }
 function spotRect(viewport){
  if(!context)return target.getBoundingClientRect();
  const {left,top,width,height}=context.getBoundingClientRect();
  const box={left:left-4,top:top-4,right:left+width+4,bottom:top+height+4,width:width+8,height:height+8};
  // Preserve space for the coach on stacked layouts. If the lesson is too
  // tall at large text sizes, fall back to the specific control it names.
  const reserve=fitsBeside(box,viewport)?0:12+Math.min(bubble.scrollHeight+4,viewport.height*.6);
  return box.height+reserve<=viewport.height-24?box:target.getBoundingClientRect();
 }
 function paintShade(viewport,r,visible){
  // The veil tracks the real element. Never sweep a fake highlight across
  // unrelated controls while the destination is still outside the screen.
  if(!visible){
   Object.assign(shade.style,{left:'-20px',top:'-20px',width:'1px',height:'1px'});
  }else{
   const radius=parseFloat(win.getComputedStyle(target).borderTopLeftRadius)||8;
   const x=Math.max(viewport.left,r.left-5),y=Math.max(viewport.top,r.top-5),right=Math.min(viewport.left+viewport.width,r.right+5),bottom=Math.min(viewport.top+viewport.height,r.bottom+5);
   Object.assign(shade.style,{left:x+'px',top:y+'px',width:(right-x)+'px',height:(bottom-y)+'px',borderRadius:Math.min(radius+5,(bottom-y)/2)+'px'});
  }
 }
 function place(){
  if(closed||!target.isConnected)return;
  if(remeasure){
   remeasure=false;
   const nextSize=textSize(),changed=fitGroup();
   if((changed||tour&&nextSize!==size)&&!manipulating)reveal();
   size=nextSize;
  }
  const viewport=view(),width=sizeCoach(viewport),r=spotRect(viewport);
  const visible=!manipulating&&r.bottom>viewport.top&&r.top<viewport.top+viewport.height&&r.right>viewport.left&&r.left<viewport.left+viewport.width&&r.width>0;
  const outside=!visible&&!travel;
  if(shade.hidden!==outside)shade.hidden=outside;
  if(bubble.hidden!==(!memoryBoard&&outside))bubble.hidden=!memoryBoard&&outside;
  if(tour&&!visible&&!travel){
   locate(viewport,r.bottom<=viewport.top);return;
  }
  if(returnButton&&!returnButton.hidden){
   if(returnButton===root.ownerDocument.activeElement)forward?.focus({preventScroll:true});
   returnButton.hidden=true;
  }
  if(!visible&&!travel)return;
  if(!travel)pointAhead(viewport);
  // Read geometry before moving the shade. Writing its size before the
  // anchor and tabs are measured forces layout on every scroll frame.
  if(memoryBoard){paintShade(viewport,r,visible);return;}
  // Hold the explanation at its final position throughout the scroll.
  const remaining=travel?travel.end-win.scrollY:0;
  const anchor=placementAnchor(r);
  const box={top:anchor.top-remaining,bottom:anchor.bottom-remaining,left:anchor.left,width:anchor.width,height:anchor.height};
  // Leave the section switcher exposed if there is room on the other side.
  const tabs=root.querySelector('.section-tabs')?.getBoundingClientRect();
  const coversTabs=tabs&&tabs.bottom>r.top-bubble.scrollHeight-12&&tabs.top<r.top&&tabs.bottom-remaining>viewport.top;
  const keepChoicesClear=['picture-count','picture-missing','path-question','lesson-questions','story-player','reminders','new-learner','shared-reader'].includes(topic);
  const preferAbove=side?side==='above'&&!coversTabs:keepChoicesClear||!coversTabs&&(firstAnswer||['home','learning','progress','adventure','review','memory'].includes(topic));
  const above=box.top-viewport.top-24,below=viewport.top+viewport.height-box.bottom-24;
  // In landscape or beside a keyboard, the space on the clear side of
  // the target may be shorter than an ordinary coach. Keep its controls
  // scrollable rather than overlapping the answer or drawing off-screen.
  // At large text sizes, keep a visible tab row tappable. If a full
  // explanation cannot fit above the tabs, use the space below the target
  // when it can show the controls and at least one line of guidance.
  const keepTabs=tour&&!context&&coversTabs&&tabs.top-remaining<viewport.top+bubble.scrollHeight+24&&below>=160;
  const available=keepTabs?below:Math.max(above,below);
  const left=r.left-viewport.left,rightSpace=viewport.left+viewport.width-r.right;
  const nextToAnswer=answerActions&&rightSpace>=width+24;
  const preferBeside=context||((tour||topic==='workshop')&&available<bubble.scrollHeight);
  const beside=nextToAnswer||(preferBeside&&fitsBeside(r,viewport));
  const cap=beside?viewport.height-24:Math.min(viewport.height-24,Math.max(56,available));
  const limit=Math.max(56,Math.floor(cap))+'px';if(bubble.style.maxHeight!==limit)bubble.style.maxHeight=limit;
  const height=bubble.offsetHeight;
  const p=positionCoach(box,{height},viewport,{preferAbove});
  if(tour&&!context&&coversTabs&&p.top<box.top&&tabs.top-remaining>=viewport.top+height+24){
   p.top=tabs.top-remaining-height-12;
  }
  if(tour&&!beside){
   side=p.top<box.top?'above':'below';
   if(bubble.dataset.guideSide!==side)bubble.dataset.guideSide=side;
  }
  // Keep the text that explains a task readable when the action sits near
  // the bottom. Anchor above the source instead of painting over the prompt.
  if(nextToAnswer){
   p.left=r.right+16;
   p.top=Math.max(viewport.top+12,Math.min(r.top-5,viewport.top+viewport.height-height-12));
  }else if(beside){
   p.left=left>rightSpace?r.left-width-sideGap:r.right+sideGap;
   const bottomLimit=viewport.top+viewport.height-height-12;
   const topLimit=context&&tabs&&tabs.bottom<=r.top?Math.max(viewport.top,tabs.bottom-remaining)+12:viewport.top+12;
   p.top=Math.min(bottomLimit,Math.max(topLimit,box.top+(box.height-height)/2));
  }else if(task){
   const source=task.querySelector('.practice-source').getBoundingClientRect();
   if(source.right+12<=r.left&&source.width>=width&&source.bottom>=viewport.top&&source.bottom+height+24<=viewport.top+viewport.height){
    p.left=source.left+(source.width-width)/2;
    p.top=source.bottom+12;
   }else if(p.top<r.top&&source.top-viewport.top>=height+24)p.top=source.top-height-12;
  }
  paintShade(viewport,r,visible);
  Object.assign(bubble.style,{left:p.left+'px',top:p.top+'px'});
 }
 function schedule(){
  if(!closed&&!frame&&!travel)frame=win.requestAnimationFrame(()=>{frame=0;place();});
 }
 function interrupt(){
  if(!travel)return;
  win.cancelAnimationFrame(travel.frame);travel=null;
  schedule();
 }
 function move(offset,smooth){
  interrupt();
  const start=win.scrollY;
  const end=Math.max(0,Math.min(start+offset,root.ownerDocument.scrollingElement.scrollHeight-win.innerHeight));
  const distance=end-start;
  if(Math.abs(distance)<1)return;
  if(!smooth||Math.abs(distance)<12||!motionEnabled()){
   win.scrollTo({top:end,behavior:'instant'});return;
  }
  const duration=Math.min(520,260+Math.abs(distance)*.36);
  const started=win.performance.now();
  function advance(now){
   if(closed||!travel)return;
   const t=motionEnabled()?Math.min(1,Math.max(0,(now-started)/duration)):1;
   win.scrollTo({top:start+distance*t*t*(3-2*t),behavior:'instant'});
   if(t===1)travel=null;
   else travel.frame=win.requestAnimationFrame(advance);
   place();
  }
  travel={end,frame:win.requestAnimationFrame(advance)};
 }
 function key(event){if(event.key==='Escape'&&!event.defaultPrevented&&!root.ownerDocument.querySelector('dialog[open]')){event.preventDefault();onEscape?.();}}
 // Yield the whole scene to a real pointer gesture. The coach must never
 // intercept hit-testing at a toy's destination while it is being dragged.
 function pointerDown(event){if(event.target.closest?.('[data-action="workshop-select"]')){manipulating=true;place();}}
 function pointerEnd(){if(manipulating){manipulating=false;schedule();}}
 function reveal(smooth=false){
  const viewport=view();
  sizeCoach(viewport);
  const r=placementAnchor(spotRect(viewport));
  // Keep the first action visible on entry. Only an explicit change of step
  // or a request to return to it should start a moving tour.
  if(!memoryBoard&&(tour||task||topic==='workshop')){
   bubble.hidden=false;
   const height=Math.min(bubble.scrollHeight+4,viewport.height*.6);
   if(tour){
    const top=r.top-viewport.top;
    if(context&&fitsBeside(r,viewport)){
     // The coach has its own column. Only scroll to bring the group into view.
     move(top-Math.max(12,Math.min(top,viewport.height-r.height-12)),smooth);
     return;
    }
    // At large text sizes the example and both actions may occupy the
    // entire phone. Keep Next and Skip visible above the example, then
    // let the learner scroll through the rest or advance to the action.
    const longExample=group.matches('.path-example')&&nearbyControls&&r.height+height+36>viewport.height;
    move(longExample?top-height-24:tourOffset(top,r.height,height,viewport.height),smooth);
    return;
   }
   const free=viewport.height-r.height-24;
   const before=r.top-viewport.top-12,after=free-before;
   if(before>=0&&after>=0&&Math.max(before,after)>=height+12){
    if(!task||after>=height+12||task.querySelector('.source-card').getBoundingClientRect().top-viewport.top>=height+24)return;
   }
   const spare=Math.max(0,free-height-12);
   const desired=viewport.top+12+(task?spare:before>after&&free>0?free-spare/2:spare/2);
   win.scrollBy({top:r.top-desired,behavior:'instant'});
   return;
  }
  if(r.top<viewport.top+12||r.bottom>viewport.top+viewport.height-12){
   const available=viewport.height-24;
   const desired=r.height<available?viewport.top+(viewport.height-r.height)/2:viewport.top+12;
   win.scrollBy({top:r.top-desired,behavior:'instant'});
  }
 }
 // Manual reading and routine browser-chrome height changes must not pull
 // the learner back. Rotation is a new layout; an editor also needs its
 // entire field to remain reachable when the visible viewport shrinks.
 let viewWidth=view().width,viewHeight=view().height;
 function resized(){
  const next=view(),turned=Math.abs(next.width-viewWidth)>40;
  const typing=target===root.ownerDocument.activeElement&&target.matches('input, textarea');
  const changed=fitGroup();
  if(!manipulating&&(changed||turned||typing&&next.height<viewHeight-50||tour&&Math.abs(next.height-viewHeight)>90))reveal();
  viewWidth=next.width;viewHeight=next.height;schedule();
 }
 const textSize=()=>win.getComputedStyle(root.ownerDocument.documentElement).fontSize;
 let size=textSize(),remeasure=false;
 if(revealTarget)reveal(tour&&Boolean(previous));
 place();
 // Redraws preserve the existing veil. Only a genuinely new guide fades in.
 // The spotlight itself always follows the actual control without spatial lag.
 if(!previous){
  animateVisual(shade,[{opacity:.7},{opacity:1}],120);
  animateVisual(bubble,[{opacity:.8},{opacity:1}],120);
 }else if(previous.step!==bubble.dataset.guideStep||previous.topic!==topic){
  animateVisual(bubble,[{opacity:.86},{opacity:1}],motionTiming.guide);
  if(tour)animateVisual(bubble.querySelector('#guide-tour-copy'),[{opacity:.45},{opacity:1}],320);
  animateVisual(shade,[{backgroundColor:'rgb(18 43 36 / 38%)'},{backgroundColor:'transparent'}],motionTiming.guide);
 }
 // Revealing the target can resize the bubble. Defer layout writes to
 // the next frame to avoid a ResizeObserver feedback loop.
 const observer=new ResizeObserver(()=>{
  if(!closed){remeasure=true;schedule();}
 });
 observer.observe(group);observer.observe(bubble);
 if(context)observer.observe(context);
 win.addEventListener('resize',resized);win.addEventListener('scroll',schedule,true);win.visualViewport?.addEventListener('resize',resized);win.visualViewport?.addEventListener('scroll',schedule);win.addEventListener('keydown',key);
 root.addEventListener('pointerdown',pointerDown);win.addEventListener('pointerup',pointerEnd);win.addEventListener('pointercancel',pointerEnd);
 const gestures=['pointerdown','touchstart','wheel','keydown'];
 for(const type of gestures)win.addEventListener(type,interrupt,{capture:true,passive:true});
 return ()=>{
  closed=true;interrupt();returnButton?.remove();
  for(const type of gestures)win.removeEventListener(type,interrupt,true);
  if(frame)win.cancelAnimationFrame(frame);observer.disconnect();win.removeEventListener('resize',resized);win.removeEventListener('scroll',schedule,true);win.visualViewport?.removeEventListener('resize',resized);win.visualViewport?.removeEventListener('scroll',schedule);win.removeEventListener('keydown',key);root.removeEventListener('pointerdown',pointerDown);win.removeEventListener('pointerup',pointerEnd);win.removeEventListener('pointercancel',pointerEnd);shade.remove();delete root.dataset.coaching;detach();};
}
