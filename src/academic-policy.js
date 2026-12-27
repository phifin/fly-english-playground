// Older openings, including saved drafts, have no policy marker. Their answer
// choices and scores retain the original rules. The same opening marker travels
// on a new submission so a replay can apply the exact answer policy it used.
import {permute} from './practice-order.js';

const distinctPeople='school-community-and-leadership-check-v2';
const shuffled=new Set(['campus-notices-v1','street-names-v1']);
// One-based gap numbers in the published school papers.
const pluralDescriptions=new Map([
  ['school-from-rock-to-soil-v1',6],
  ['school-mapping-an-ecosystem-v1',6],
  ['school-a-conceptual-model-v1',4],
  ['school-a-visual-notebook-v1',3],
  ['school-civil-debate-v1',5],
  ['school-ties-in-industrial-society-v1',3],
  ['school-solving-a-new-problem-v1',1],
  ['school-images-and-words-v1',2],
]);

export function editionPolicy(set){
  return set.id===distinctPeople||shuffled.has(set.id)||pluralDescriptions.has(set.id)?{paperPolicy:1}:{};
}

export function attemptPolicy(set,record){
  return record?.paperPolicy===1?editionPolicy(set):{};
}

export function revisedOptionOrder(set,index,state){
  if (state?.paperPolicy===1 && shuffled.has(set.id)){
    // Stable permutation salt selected after checking both complete sequences.
    return permute(set.items[index].options,'form5/'+set.id+'/'+index);
  }
}

const revised=new WeakMap();
export function scoredPaper(set,payload){
  if (!set||payload?.paperPolicy!==1||!(pluralDescriptions.has(set.id)||set.id===distinctPeople)) return set;
  if (!revised.has(set)){
    const distinct=set.id===distinctPeople;
    const index=distinct?10:pluralDescriptions.get(set.id)-1, item=set.items[index];
    const replacement=distinct?{...item,prompt:item.prompt+' Choose the adjective meaning distinct.'}:
      {...item,keys:[...item.keys,'differing'],why:[
      item.why[0]+' “Differing” also describes things that vary from one another.',
      item.why[1]+' “Differing” cũng có thể dùng để chỉ những sự vật khác nhau.'
    ]};
    const items=set.items.slice();
    items[index]=replacement;
    revised.set(set,{...set,items});
  }
  return revised.get(set);
}
