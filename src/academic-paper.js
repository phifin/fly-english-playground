import {sourceKey, validMarks} from './passage-marks.js';
import {attemptPolicy, revisedOptionOrder} from './academic-policy.js';
import {permute} from './practice-order.js';

// Two independent multiple-choice sets shared the same repeating answer
// positions. Keep the authored keys, response values and linked lists intact.
const reorder=new Set(['school-precision-v1','linen-orders-check-v1']);
export function paperOptions(set,index,state){
  const options=set.items[index].options;
  return options&&reorder.has(set.id)?permute(options,set.id+'-'+index):revisedOptionOrder(set,index,state)??options;
}

export const supportsRehearsal = set => Boolean(set?.checkpoint && ['ielts','toeic','toefl'].includes(set.track));
export const toolsFor = (set, rehearsal) => ({
  highlight: !rehearsal || set.track === 'ielts',
  flag: !rehearsal || set.track !== 'toefl',
});

export function paperState(set, input, rehearsal = false) {
  const tools = toolsFor(set,rehearsal);
  const key = sourceKey(set);
  const validIndex = n => Number.isInteger(n) && n >= 0 && n < set.items.length;
  const flags = tools.flag && Array.isArray(input?.flags) ? [...new Set(input.flags.filter(validIndex))] : [];
  const marks = tools.highlight ? validMarks(set,input) : [];
  return {key, flags, marks, current:validIndex(input?.current) ? input.current : 0};
}

// Use the authored extract boundary. The two mixed papers explicitly name
// their question ranges and include any linked messages in the same group.
export function documentGroup(set,i) {
  if(set.groups)return set.groups.find(([limit])=>i<limit).slice(1);
  if (set.sources) return [set.items[i].doc];
  if (set.id==='print-room-check-v1') return i<3?[0]:i<7?[1]:[2,3];
  if (set.id==='replica-check-v1') return i<3?[0]:i<9?[1,2,3]:[4];
  return set.docs.map((_,j)=>j);
}

// The endpoint is inclusive for the timer, exclusive for edits. Closing a tab,
// switching screens and opening the saved draft cannot pause the deadline.
export function paperDeadline(state,set) {
  return state.rehearsal && supportsRehearsal(set) && Number.isFinite(state.startedAt)
    ? state.startedAt + set.targetMinutes * 60000 : null;
}

export function paperSubmission(state,set,data,now=Date.now()) {
  const deadline = paperDeadline(state,set);
  const expired = deadline !== null && now >= deadline;
  const answers = set.items.map((_,i) => (expired ? state.answers[i] : String(data.get('q'+i) ?? '')).trim());
  return {experience:'academic-practice-v1',setId:set.id,conditionsVersion:1,sessionId:state.sessionId,
    ...attemptPolicy(set,state),supported:state.supported,resumed:state.resumed,answers,
    workspace:paperState(set,state.workspace,state.rehearsal),
    ...(deadline !== null ? {rehearsal:true} : {}),
    ...(state.startedAt != null ? {elapsedMs:Math.max(0,(expired?deadline:now)-state.startedAt)} : {})};
}
