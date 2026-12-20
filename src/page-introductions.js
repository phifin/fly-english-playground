// A page introduction is a local display preference, separate from evidence
// of learning. Never put the learner's query, level or lesson ID in a key.
export function introductionKey(topic,path){
 if(topic==='home')return null; // The existing Home welcome is saved in guide-v1.
 if(topic!=='path-room')return topic;
 if(!path||path.failure||path.study||path.field||path.round||path.trackKey||path.page==='lesson')return null;
 return path.drills?'path-drills':'path-'+path.page;
}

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
 let visit=null,timer;
 function quiet(){
  clearTimeout(timer);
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
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if(visit!==current||current.quiet||!eligible())return;
   current.quiet=true;
   if(show()&&visit===current)remember();
  },850);
 }
 return {enter,quiet,offer,remember,
  enabled:owner=>read(owner).enabled!==false,
  setEnabled(owner,enabled){quiet();save(owner,{...read(owner),enabled});},
  forget(owner){
   if(visit?.owner===owner)enter(null,null);
   fallback.delete(owner);
   try{storage().removeItem(key(owner));}catch{}
  }
 };
}
