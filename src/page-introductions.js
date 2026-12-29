// A page introduction is a local display preference, separate from evidence
// of learning. Never put the learner's query, level or lesson ID in a key.
export function introductionKey(topic,{path,courseKind,track}={}){
 if(topic==='home')return null; // The original Home welcome is saved in guide-v1.
 if(topic==='path-program'&&path?.path)return 'path-program-'+path.path;
 if(topic==='path-room')return 'path-'+path.page;
 if(topic==='everyday')return 'everyday-start'; // The earlier tour only explained filters.
 if(topic==='lesson-start'||topic==='lesson-questions')return topic+'-'+courseKind;
 if(topic==='exam-library'&&track)return 'exam-start-'+track; // The former tour introduced filters first.
 if(topic.startsWith('exam-')&&track)return topic+'-'+track;
 return topic;
}

// Let the destination finish mounting, including the standalone puzzle.
// A background tab naturally waits for its next visible frame.
const nextFrame=callback=>globalThis.requestAnimationFrame
 ?requestAnimationFrame(callback):setTimeout(callback,16);
const cancelFrame=id=>globalThis.cancelAnimationFrame
 ?cancelAnimationFrame(id):clearTimeout(id);
export function pageIntroductions(storage=()=>globalThis.localStorage){
 const fallback=new Map();
 const key=id=>'atlas-page-tours-v1:'+id;
 function read(owner){
  if(fallback.has(owner))return fallback.get(owner);
  try{
   const data=JSON.parse(storage().getItem(key(owner))||'null');
   if(data&&Array.isArray(data.seen))return data;
  }catch{ /* Storage may be unavailable in a private tab. */ }
  return {enabled:true,seen:[]};
 }
 function save(owner,data){
  try{storage().setItem(key(owner),JSON.stringify(data));fallback.delete(owner);}
  catch{fallback.set(owner,data);}
 }
 let visit=null,timer,pending;
 function quiet(){
  if(timer!=null)cancelFrame(timer);
  timer=null;pending=null;
  if(visit)visit.quiet=true;
 }
 function enter(owner,scope,restoring=false){
  if(visit&&owner===visit.owner&&scope===visit.scope){
   if(restoring)quiet();
   return;
  }
  quiet();
  visit=owner&&scope?{owner,scope,quiet:restoring}:null;
 }
 function remember(){
  quiet();
  if(!visit)return;
  const {owner,scope}=visit,data=read(owner);
  if(!data.seen.includes(scope))save(owner,{...data,seen:[...data.seen,scope]});
 }
 function offer(show){
  if(!visit||visit.quiet)return;
  const current=visit;
  const eligible=()=>{
   const data=read(current.owner);
   return data.enabled!==false&&!data.seen.includes(current.scope);
  };
  if(!eligible())return;
  // A redraw should not restart the wait. Retry after a slow transition.
  if(timer!=null||pending)return;
  timer=nextFrame(()=>{
   timer=null;
   if(visit!==current||current.quiet||!eligible())return;
   const result=show();
   if(visit!==current)return;
   if(result==='defer')pending=show;
   else if(result)remember();
  });
 }
 function ready(){
  if(pending){const show=pending;pending=null;offer(show);}
 }
 return {enter,quiet,offer,remember,ready,
  get scheduled(){return timer!=null||Boolean(pending);},
  enabled:owner=>read(owner).enabled!==false,
  setEnabled(owner,enabled){quiet();save(owner,{...read(owner),enabled});},
  forget(owner){
   if(visit?.owner===owner)enter(null,null);
   fallback.delete(owner);
   try{storage().removeItem(key(owner));}catch{}
  }
 };
}
