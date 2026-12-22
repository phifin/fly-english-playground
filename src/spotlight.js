/** Nonmodal coaching: the real controls remain usable with every input method. */
import {animateVisual,motionTiming} from './motion.js';
export function positionCoach(target,coach,viewport,{preferAbove=false}={}){
 const ox=viewport.left??0,oy=viewport.top??0;
 if(ox||oy){const p=positionCoach({...target,left:target.left-ox,top:target.top-oy,bottom:target.bottom-oy},coach,{width:viewport.width,height:viewport.height},{preferAbove});return {...p,left:p.left+ox,top:p.top+oy};}
 const margin=12,gap=12,width=Math.min(320,viewport.width-2*margin),height=coach.height;
 const below=target.bottom+gap,above=target.top-gap-height;
 const top=preferAbove&&above>=margin?above:below+height<=viewport.height-margin?below:above>=margin?above:Math.max(margin,viewport.height-height-margin);
 return {left:Math.max(margin,Math.min(target.left+Math.max(0,((target.width??0)-width)/2),viewport.width-width-margin)),top,width};
}
export function mountSpotlight({root,target,bubble,onEscape,revealTarget=true,previous=null}){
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
 const tour=['atlas','tour'].includes(bubble.dataset.guideMode);
 const task=target.closest('.activity-panel');
 const answerActions=target.matches('[data-answer="gap"]')?task?.querySelector('.activity-actions'):null;
 // A book can reopen directly at a question. Leave its first choice or
 // editor tappable while the spotlight introduces the recording or prompt.
 const firstAnswer=topic==='book-question'&&bubble.dataset.guideStep==='question'
  ?target.closest('.book-study')?.querySelector('.book-options button, [data-form="book-answer"] input, [data-action="path-book-tile"]'):null;
 // Only the input is lit, but the adjacent Check and Show an answer buttons
 // must stay usable too. Reserve their space even before the first keystroke.
 function placementAnchor(r){
  const end=answerActions??firstAnswer;
  if(!end)return r;
  const bottom=Math.max(r.bottom,end.getBoundingClientRect().bottom);
  return {top:r.top,left:r.left,right:r.right,width:r.width,bottom,height:bottom-r.top};
 }
 let priorDescription;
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
  if(bubble.dataset.guideMode==='tour'&&next===group){
   const height=view().height;
   const room=height-Math.min(height*.6,bubble.scrollHeight+4)-36;
   if(group.getBoundingClientRect().height>room){
    // At large text sizes even the first set of choices can fill the screen.
    // Keep a usable choice in view together with Skip and Next.
    next=[...group.querySelectorAll('button:enabled, input:enabled, select:enabled, summary, h2, strong, legend, li, p')]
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
 fitGroup();
 root.dataset.coaching='true';let frame=0,closed=false,manipulating=false,lastWidth=null;
 function view(){
  const v=win.visualViewport;
  return {width:v?.width??win.innerWidth,height:v?.height??win.innerHeight,left:v?.offsetLeft??0,top:v?.offsetTop??0};
 }
 function place(){frame=0;if(closed||!target.isConnected)return;
  if(remeasure){
   remeasure=false;
   const nextSize=textSize(),changed=fitGroup();
   if((changed||tour&&nextSize!==size)&&!manipulating)reveal();
   size=nextSize;
  }
  const viewport=view(),r=target.getBoundingClientRect();
  const visible=!manipulating&&r.bottom>viewport.top&&r.top<viewport.top+viewport.height&&r.right>viewport.left&&r.left<viewport.left+viewport.width&&r.width>0;
  shade.hidden=!visible;bubble.hidden=!memoryBoard&&!visible;
  if(!visible)return;
  const width=Math.min(320,viewport.width-24);
  if(!memoryBoard&&width!==lastWidth){lastWidth=width;bubble.style.width=width+'px';}
  const radius=parseFloat(win.getComputedStyle(target).borderTopLeftRadius)||8;
  const x=Math.max(viewport.left,r.left-5),y=Math.max(viewport.top,r.top-5),right=Math.min(viewport.left+viewport.width,r.right+5),bottom=Math.min(viewport.top+viewport.height,r.bottom+5);
  Object.assign(shade.style,{left:x+'px',top:y+'px',width:(right-x)+'px',height:(bottom-y)+'px',borderRadius:Math.min(radius+5,(bottom-y)/2)+'px'});
  if(memoryBoard)return;
  // Leave the section switcher exposed if there is room on the other side.
  const tabs=root.querySelector('.section-tabs')?.getBoundingClientRect();
  const coversTabs=tabs&&tabs.bottom>r.top-bubble.scrollHeight-12&&tabs.top<r.top&&tabs.bottom>viewport.top;
  const preferAbove=!coversTabs&&(firstAnswer||['home','learning','progress','adventure','review','memory'].includes(topic));
  const anchor=placementAnchor(r);
  const above=r.top-viewport.top-24,below=viewport.top+viewport.height-anchor.bottom-24;
  // In landscape or beside a keyboard, the space on the clear side of
  // the target may be shorter than an ordinary coach. Keep its controls
  // scrollable rather than overlapping the answer or drawing off-screen.
  const available=Math.max(above,below);
  const left=r.left-viewport.left,rightSpace=viewport.left+viewport.width-r.right;
  const nextToAnswer=answerActions&&rightSpace>=width+24;
  const beside=nextToAnswer||((tour||topic==='workshop')&&available<bubble.scrollHeight&&Math.max(left,rightSpace)>=width+24);
  const cap=beside?viewport.height-24:Math.min(viewport.height-24,Math.max(56,available));
  const limit=Math.max(56,Math.floor(cap))+'px';if(bubble.style.maxHeight!==limit)bubble.style.maxHeight=limit;
  const height=bubble.offsetHeight;
  const p=positionCoach(anchor,{height},viewport,{preferAbove});
  // Keep the text that explains a task readable when the action sits near
  // the bottom. Anchor above the source instead of painting over the prompt.
  if(nextToAnswer){
   p.left=r.right+16;
   p.top=Math.max(viewport.top+12,Math.min(r.top-5,viewport.top+viewport.height-height-12));
  }else if(beside){
   p.left=left>rightSpace?r.left-width-12:r.right+12;
   p.top=Math.max(viewport.top+12,Math.min(r.top+(r.height-height)/2,viewport.top+viewport.height-height-12));
  }else if(task){
   const source=task.querySelector('.practice-source').getBoundingClientRect();
   if(source.right+12<=r.left&&source.width>=width&&source.bottom>=viewport.top&&source.bottom+height+24<=viewport.top+viewport.height){
    p.left=source.left+(source.width-width)/2;
    p.top=source.bottom+12;
   }else if(p.top<r.top&&source.top-viewport.top>=height+24)p.top=source.top-height-12;
  }
  Object.assign(bubble.style,{left:p.left+'px',top:p.top+'px'});
 }
 function schedule(){if(!frame)frame=win.requestAnimationFrame(place);}
 function key(event){if(event.key==='Escape'&&!event.defaultPrevented){event.preventDefault();onEscape?.();}}
 // Yield the whole scene to a real pointer gesture. The coach must never
 // intercept hit-testing at a toy's destination while it is being dragged.
 function pointerDown(event){if(event.target.closest?.('[data-action="workshop-select"]')){manipulating=true;place();}}
 function pointerEnd(){if(manipulating){manipulating=false;schedule();}}
 function reveal(){
  const viewport=view(),r=placementAnchor(target.getBoundingClientRect());
  // Reserve one complete side for a tour before centring a card. Centring
  // the card alone can split free space into two unusable half-height gaps.
  if(!memoryBoard&&(tour||task||topic==='workshop')){
   bubble.hidden=false;
   bubble.style.width=Math.min(320,viewport.width-24)+'px';
   const height=Math.min(bubble.scrollHeight+4,viewport.height*.6);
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
 if(revealTarget)reveal();
 place();
 // Redraws preserve the existing veil. Only a genuinely new guide fades in.
 // The spotlight itself always follows the actual control without spatial lag.
 if(!previous){animateVisual(shade,[{opacity:0},{opacity:1}],motionTiming.guide);animateVisual(bubble,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],motionTiming.guide);}
 else if(previous.box){const current=bubble.getBoundingClientRect(),dx=Math.max(-8,Math.min(8,previous.box.x-current.x)),dy=Math.max(-8,Math.min(8,previous.box.y-current.y));if(Math.abs(dx)+Math.abs(dy)>1||bubble.dataset.guideMode==='atlas')animateVisual(bubble,[{opacity:.54,transform:`translate(${dx}px,${dy}px)`},{opacity:1,transform:'none'}],motionTiming.guide);}
 // Revealing the target can resize the bubble. Defer layout writes to
 // the next frame to avoid a ResizeObserver feedback loop.
 const observer=new ResizeObserver(()=>{
  if(!closed){remeasure=true;schedule();}
 });
 observer.observe(group);observer.observe(bubble);
 win.addEventListener('resize',resized);win.addEventListener('scroll',schedule,true);win.visualViewport?.addEventListener('resize',resized);win.visualViewport?.addEventListener('scroll',schedule);root.addEventListener('keydown',key);
 root.addEventListener('pointerdown',pointerDown);win.addEventListener('pointerup',pointerEnd);win.addEventListener('pointercancel',pointerEnd);
 return ()=>{closed=true;if(frame)win.cancelAnimationFrame(frame);observer.disconnect();win.removeEventListener('resize',resized);win.removeEventListener('scroll',schedule,true);win.visualViewport?.removeEventListener('resize',resized);win.visualViewport?.removeEventListener('scroll',schedule);root.removeEventListener('keydown',key);root.removeEventListener('pointerdown',pointerDown);win.removeEventListener('pointerup',pointerEnd);win.removeEventListener('pointercancel',pointerEnd);shade.remove();delete root.dataset.coaching;detach();};
}
