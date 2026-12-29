import {captureCoach} from './motion.js';
import {guideView} from './first-steps-view.js';
import {pageIntroductions} from './page-introductions.js';
import {mountSpotlight} from './spotlight.js';

// This puzzle runs in its own document, outside the main screen router.
const stops=[
 ['note','.roof-note',['Read a note','Đọc ghi chú'],
  ['Choose **1** or **2** on the map to read a clue. Close the note to try your plan.',
   'Chọn **số 1 hoặc 2** trên bản đồ để đọc manh mối. Đóng ghi chú để thử cách giải của bạn.']],
 ['goal','.goal-options',['Choose a discovery','Chọn mục tiêu'],
  ['Choose the stars or the flowers. Read the note for that destination.',
   'Chọn **Bản đồ sao** hoặc **Vườn hoa trăng**. Đọc ghi chú ở nơi bạn chọn.']],
 ['tools','.plan-panel .tool-control',['Set the tools','Chỉnh cửa chớp và gương'],
  ['Use the clues to set the shutter and the mirror. You can change both before you try.',
   'Dựa vào manh mối, chọn đóng hoặc mở **cửa chớp** rồi chỉnh hướng gương.']],
 ['order','.instructions',['Put the steps in order','Xếp thứ tự các bước'],
  ['Use the **arrows** to move a step up or down. Check which action needs to happen first.',
   'Dùng **mũi tên** để đưa một bước lên hoặc xuống. Xem lại ghi chú để biết việc nào cần làm trước.']],
 ['try','.run-button, [data-action="kids-next"]:enabled',['Test your plan','Thử kế hoạch'],
  ['When ready, use this button to continue. Watch what happens and try changing one step.',
   'Khi đã sẵn sàng, bấm vào đây để tiếp tục. Xem điều gì xảy ra rồi thử đổi một bước.']]
];

export function observatoryGuide(root,ui){
 const visits=pageIntroductions();
 let owner='visitor-observatory';
 try{owner=localStorage.getItem('atlas-active-profile')||owner;}catch{}
 visits.enter(owner,'observatory',performance.getEntriesByType('navigation')[0]?.type==='back_forward');
 let index=0,origin=0,bubble,unmount;
 function close(restore=false){
  if(!bubble)return;
  unmount();bubble.remove();bubble=null;
  if(restore){
   root.querySelector('[data-action="guide-replay"]')?.focus({preventScroll:true});
   window.scrollTo({top:origin,behavior:'instant'});
  }
 }
 function show(position,automatic){
  if(document.hidden)return 'defer';
  if(ui.running||ui.dialog)return false;
  const steps=stops.map(([id,selector,title,copy])=>({id,title,copy,target:root.querySelector(selector)}))
   .filter(step=>step.target?.getClientRects().length);
  if(!steps[position])return false;
  if(!bubble)origin=scrollY;
  const previous=captureCoach(bubble);
  close();index=position;
  const step={...steps[index],tour:true,index,total:steps.length,chapters:steps};
  root.insertAdjacentHTML('beforeend',guideView({topic:'observatory',language:ui.lang,automatic,step}));
  bubble=root.querySelector('[data-guide-topic]');
  bubble.dataset.guideStep=step.id;
  bubble.querySelector('[data-guide-jump]')?.addEventListener('change',event=>{
   show(steps.findIndex(item=>item.id===event.target.value),automatic);
  });
  unmount=mountSpotlight({root,target:step.target,bubble,previous,upcoming:steps[index+1],onEscape:()=>close(true)});
  bubble.querySelector('[data-guide-forward]').focus({preventScroll:true});
  return !bubble.hidden;
 }
 for(const kind of ['pointerdown','keydown','wheel','touchstart','input'])document.addEventListener(kind,visits.quiet,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)visits.ready();});
 visits.offer(()=>show(0,true));
 return {close,handle(action){
  if(!action.startsWith('guide-')){close();return false;}
  if(action==='guide-replay'){if(show(0,false)===true)visits.remember();}
  else if(action==='guide-next'||action==='guide-back')show(index+(action==='guide-next'?1:-1),bubble?.hasAttribute('data-guide-automatic'));
  else close(true);
  return true;
 }};
}
