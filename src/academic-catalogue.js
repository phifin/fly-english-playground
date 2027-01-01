// Keep discovery cheap. Only an opening or saved work needs a scored edition.
// The original papers are bundled and remain available without a connection.
import {academicSets, academicEditions} from './academic-content.js';

const papers = new Map(academicEditions.map(s => [s.id,s]));
const pending = new Map();
const topics = {
  vocabulary:'detail',claims:'evidence',views:'evidence',headings:'discourse',information:'detail',notes:'detail',choice:'purpose',
  sentences:'grammar',texts:'grammar',single:'detail',linked:'link',daily:'purpose',passage:'discourse',
  letters:'lexis',formation:'form',forms:'form',transforms:'syntax',lexis:'lexis',cloze:'cohesion',
  editing:'grammar',argument:'discourse'
};
let listing, entries, active=academicSets, generation=0;
export const availablePapers = () => active;
export const lookupSet = id => papers.get(id);
export const paperGeneration = () => generation;

async function indexPapers() {
  if (entries) return;
  listing ??= import('./catalogue.js').then(m=>m.catalogue('paper')).then(({entries:rows})=>{
    const papers = rows.filter(e=>e.kind==='paper');
    // A restored release can reactivate an earlier edition. Mark the current
    // member of that family as familiar even if a learner skipped a revision.
    const family=new Map(papers.map(e=>[e.id,e.supersedes]));
    const origin=id=>{
      while (family.get(id)) id=family.get(id);
      return id;
    };
    const current=new Map(papers.filter(e=>e.active).map(e=>[origin(e.id),e.id]));
    entries=new Map(papers.map(entry=>[entry.id,{entry,next:current.get(origin(entry.id))}]));
    active=academicSets.concat(papers.filter(e=>e.active).map(({id,title,summary:s,volume})=>({
      warmBook:s.checkpoint?undefined:volume,
      id,title,track:s.track,count:s.items,checkpoint:s.checkpoint,targetMinutes:s.minutes,
      guide:{types:s.types,objective:s.objective,minutes:s.minutes},
      skills:[...new Set(s.types.map(type=>topics[type]).filter(Boolean))],
      section:s.section, indexed:true
    })));
  }).finally(()=>{listing=null;});
  await listing;
}

export async function loadPaper(id) {
  if (papers.has(id)) return papers.get(id);
  await indexPapers();
  const found=entries.get(id);
  if (!found) return;
  if (!pending.has(id)) {
    const request=import('./catalogue.js').then(m=>m.material(found.entry)).then(({body})=>{
      if(body.id!==id || body.items.length!==found.entry.summary.items)throw new Error('Paper edition mismatch');
      const set=found.entry.active?body:{...body,supersededBy:found.next??true};
      papers.set(id,set);
      generation++;
      return set;
    }).finally(()=>pending.delete(id));
    pending.set(id,request);
  }
  return pending.get(id);
}

// The journal can skip discovery. Load distinct referenced editions once even
// when an attempt has hundreds of drafts. Never fetch an unopened assessment
// on account of an arbitrary draft, plan or word-help event.
export async function preparePapers(events,discover=true) {
  const wanted=[...new Set(events.flatMap(({kind,payload:p})=>
    kind==='mission' && ['academic-open-v1','academic-practice-v1'].includes(p?.experience)
      && typeof p.setId==='string' && !papers.has(p.setId)?[p.setId]:[]))];
  if (!discover && !wanted.length) return true;
  try {await indexPapers();} catch {return false;}
  let ready=true;
  async function worker() {
    while (wanted.length) {
      const id=wanted.pop();
      try {if (!await loadPaper(id)) ready=false;} catch {ready=false;}
    }
  }
  await Promise.all(Array.from({length:Math.min(wanted.length,3)},worker));
  return ready;
}
