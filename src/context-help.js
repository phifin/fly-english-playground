import {helpButton} from './ui.js';
// Action hints share the same positioning as the longer, pinnable help notes.
// Use the accessible name for icons. Explicit hints can explain a consequence.
const controls='button[aria-label],button[aria-description],[role="button"][aria-label],[data-tip],button[data-explanation]';
function hintFor(button) {
  if(button.dataset.explanation)return button.dataset.explanation;
  if(button.hasAttribute('data-tip'))return button.dataset.tip;
  return button.getAttribute('aria-description')||button.getAttribute('aria-label');
}
export function installContextHelp(root) {
  let trigger, popup, timer, frame, pending, hoverCandidate, tabbing=false, pinned=false;
  function cancelHover(){
    hoverCandidate?.removeEventListener('pointermove',hover);
    hoverCandidate=undefined;
    clearTimeout(pending);
    pending=undefined;
  }
  function close() {
    cancelHover();
    hide();
  }
  // Leaving one button should not cancel the next button’s pending hint.
  function hide() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    if (trigger) {
      if(trigger.dataset.explanation)trigger.setAttribute('aria-expanded','false');
      const references=trigger.getAttribute('aria-describedby')?.split(/\s+/);
      if(references?.includes(popup.id)){
        const keep=references.filter(id=>id!==popup.id);
        if(keep.length)trigger.setAttribute('aria-describedby',keep.join(' '));
        else trigger.removeAttribute('aria-describedby');
      }
    }
    popup?.remove();
    trigger = popup = null;
    pinned = false;
  }
  function position() {
    if (!trigger?.isConnected) return close();
    const r = trigger.getBoundingClientRect();
    const view=window.visualViewport;
    const left=view?.offsetLeft??0, top=view?.offsetTop??0;
    const width=view?.width??document.documentElement.clientWidth, height=view?.height??window.innerHeight;
    if (!r.width || !r.height || r.bottom<=top || r.top>=top+height || r.right<=left || r.left>=left+width) return close();
    const below=top+height-r.bottom-14, above=r.top-top-14;
    popup.style.maxWidth=`min(34ch, ${Math.max(44,width-16)}px)`;
    popup.style.maxHeight=Math.max(44,Math.max(above,below))+'px';
    const b=popup.getBoundingClientRect();
    // A coach can move under a stationary pointer between two steps.
    // Keep both the new instructions and the highlighted control visible.
    const coach=trigger.closest('.coach-popover')?.getBoundingClientRect();
    let y=below>=b.height||below>=above ? r.bottom+6 : r.top-6-b.height;
    if(coach){
      const light=root.querySelector('.coach-shade:not([hidden])')?.getBoundingClientRect();
      const upper=Math.min(coach.top,light?.top??coach.top)-6-b.height;
      const lower=Math.max(coach.bottom,light?.bottom??coach.bottom)+6;
      const preferTop=light?light.top>coach.top:r.top-coach.top<coach.bottom-r.bottom;
      if(upper>=top+8&&(preferTop||lower+b.height>top+height-8))y=upper;
      else if(lower+b.height<=top+height-8)y=lower;
      else return close();
    }
    popup.style.left=Math.max(left+8,Math.min(left+width-b.width-8,r.left+r.width/2-b.width/2))+'px';
    popup.style.top=Math.max(top+8,Math.min(top+height-b.height-8,y))+'px';
  }
  function schedule() {if (popup) {cancelAnimationFrame(frame); frame=requestAnimationFrame(position);}}
  function open(button) {
    clearTimeout(timer);
    cancelHover();
    if (button===trigger || !button.isConnected) return;
    close();
    const copy=hintFor(button);
    if(!copy)return;
    const note=Boolean(button.dataset.explanation);
    trigger=button;
    popup=document.createElement('div');
    popup.id=note?'atlas-context-tip':'atlas-action-tip';
    popup.className=note?'context-tip':'context-tip action-tip';
    popup.setAttribute('role','tooltip');
    popup.textContent=copy;
    // A dialog is painted above the document, even above fixed elements.
    (button.closest('dialog[open]')||document.body).append(popup);
    if(note)button.setAttribute('aria-expanded','true');
    if(copy!==button.getAttribute('aria-label')&&copy!==button.getAttribute('aria-description')){
      const existing=button.getAttribute('aria-describedby')||'';
      button.setAttribute('aria-describedby',(existing+' '+popup.id).trim());
    }
    popup.addEventListener('pointerenter',()=>clearTimeout(timer));
    popup.addEventListener('pointerleave',defer);
    position();
  }
  function defer() {if(!pinned) {clearTimeout(timer); timer=setTimeout(hide,180);}}
  const buttonFrom=e=>e.target.closest?.(controls);
  function hover(e){
    const b=e.currentTarget;
    hoverCandidate=undefined;
    if(e.pointerType==='touch'||pinned||e.buttons)return;
    if(b.dataset.explanation)open(b);
    else pending=setTimeout(()=>open(b),300);
  }
  document.addEventListener('pointerover',e=>{
    if(e.pointerType==='touch'||pinned||e.buttons)return;
    const b=buttonFrom(e);
    if(!b||b.contains(e.relatedTarget))return;
    cancelHover();
    if(b===trigger){clearTimeout(timer);return;}
    // Scrolling or replacing a screen can move a control under a parked mouse.
    // Only real movement over that control should start a new hover hint.
    hoverCandidate=b;
    b.addEventListener('pointermove',hover,{once:true,passive:true});
  });
  document.addEventListener('pointerout',e=>{
    const b=buttonFrom(e);
    if(!b||b.contains(e.relatedTarget))return;
    cancelHover();
    if(b===trigger)defer();
  });
  document.addEventListener('focusin',e=>{
    const b=buttonFrom(e);
    // Do not cover the coach when it focuses Next, or a field on touch.
    const keyboard=b?.matches(':focus-visible')&&(tabbing||!b.matches('input,[data-guide-forward]'));
    if(b&&(b.dataset.explanation||keyboard))open(b);
    else close();
  });
  document.addEventListener('focusout',e=>{if(e.target===trigger)close();});
  document.addEventListener('pointerdown',e=>{
    cancelHover();
    if(popup&&!popup.contains(e.target)&&!trigger.dataset.explanation)close();
  },true);
  document.addEventListener('input',e=>{if(e.target===trigger)close();});
  document.addEventListener('click',e=>{
    const b=buttonFrom(e);
    if(b?.dataset.explanation){
      if(trigger===b&&pinned)close();
      else {open(b);pinned=trigger===b;}
    }else if(popup&&!popup.contains(e.target))close();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Tab'){
      tabbing=true;
      setTimeout(()=>{tabbing=false;},0);
    }
    if(e.key!=='Escape'||e.isComposing||e.keyCode===229)return;
    cancelHover();
    if(popup){
      e.preventDefault();e.stopPropagation();close();
    }
  },true);
  document.addEventListener('close',e=>{if(trigger&&e.target.contains(trigger))close();},true);
  window.addEventListener('blur',close);
  window.visualViewport?.addEventListener('resize',schedule);
  window.visualViewport?.addEventListener('scroll',schedule);
  window.addEventListener('resize',schedule);
  window.addEventListener('scroll',schedule,{capture:true,passive:true});
  return function mount() {
    close();
    for(const note of root.querySelectorAll('template[data-context-help]')){
      const heading=note.closest('main')?.querySelector('h1')??root.querySelector('main h2, h1');
      if(!heading)continue;
      const paragraphs=[...note.content.querySelectorAll('p')];
      const explanation=paragraphs.length?paragraphs.map(p=>p.textContent.trim()).join('\n\n'):note.content.textContent.trim();
      // Keep buttons outside headings and away from forms and nested controls.
      let line=heading.parentElement;
      if(!line.matches('.heading-line,.context-heading')){
        line=document.createElement('div');line.className='heading-line context-heading';
        heading.before(line);line.append(heading);
      }
      line.insertAdjacentHTML('beforeend',helpButton(note.dataset.contextHelp,explanation));
      note.remove();
    }
  };
}

