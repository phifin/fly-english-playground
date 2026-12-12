// Stored answers are tied to a single, immutable text edition. They never
// contribute to placement or independent recall in the core course.
export const contextExperience='context-practice-v1';
export const contextId=id=>typeof id==='string'&&/^(?:voa-\d{5,9}|aesop-[a-f0-9]{12})-v\d+$/.test(id);
export function contextHistory(events){
 const pending=new Map(),completed=new Map();
 for(const {kind,payload:p,at} of events){
  if(p?.experience!==contextExperience||!contextId(p.unit)||p.activityId!=='context:'+p.unit||!Array.isArray(p.answer))continue;
  const row={...p,at};
  if(kind==='draft')pending.set(p.unit,row);
  if(kind==='attempt'&&p.answer.length>=4){completed.set(p.unit,row);pending.delete(p.unit);}
 }
 return {pending,completed,recent:[...pending.values()].sort((a,b)=>b.at.localeCompare(a.at))[0]};
}
