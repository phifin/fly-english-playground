import {verifyEducation} from './check-education.mjs';
import {publication} from './catalogue/publish.mjs';
import {verifyPaths} from './check-paths.mjs';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {verifyContext} from './check-context.mjs';
import {courseUnits} from '../src/course-bank.js';
import {expressionUnits} from '../src/course-expressions.js';
import {listeningUnits} from '../src/course-listening.js';
import {readingBooks} from '../src/reading-books.js';
import {academicSets} from '../src/academic-content.js';
import {dialogues} from '../src/studio-dialogues.js';
import {recordings,narrations} from '../src/studio-recordings.js';
import {pictureTopics,pictureWords} from '../src/picture-library.js';
import {workshopBriefs} from '../src/workshop-content.js';
import {checkForms} from '../src/check-ins.js';
import {placementItems} from '../src/placement-content.js';
import {retiredFields} from '../src/field-library.js';

// Production 488b3e20ecfb6a5fa2f2 (3ec9849), 13 December 2026. The placement pool, pages, words and activities
// are supporting counts. Replaying a different mode on a text counts once.
const baseline={written:109,listening:15,readers:38,dialogues:30,narrations:3,checks:12,
 missions:24,pictureTopics:8,construction:9,placement:1,exams:311,context:1117,pathOriginals:0,fields:0};
const total=rows=>Object.values(rows).reduce((n,r)=>n+r,0);
const sum=(arr,fn)=>arr.reduce((n,r)=>n+fn(r),0);
const distinct=words=>new Set(words.map(w=>w.normalize('NFC').replace(/’/g,"'").trim().toLowerCase())).size;
const counts=keys=>Object.fromEntries([...new Set(keys)].sort().map(k=>[k,keys.filter(v=>v===k).length]));
const unitsByLevel=arr=>counts(arr.map(x=>x.level));
export async function inventory(){
 const units=await verifyContext();
 const {original,fields}=await verifyPaths();
 const {missions}=JSON.parse(await readFile(new URL('../data/published/atlas.json',import.meta.url)));
 const written=courseUnits.concat(expressionUnits);
 const current={written:written.length,listening:listeningUnits.length,readers:readingBooks.length,
  dialogues:dialogues.length,narrations:narrations.length,checks:checkForms.size,missions:missions.length,
  pictureTopics:pictureTopics.length,construction:workshopBriefs.length,placement:placementItems.length?1:0,
  exams:academicSets.length,context:units.length,pathOriginals:original.count,fields:fields.count-retiredFields.size};
 const examCounts=rows=>({sets:rows.length,items:sum(rows,s=>s.items.length)});
 const exams=Object.fromEntries(['ielts','toeic','toefl','school'].map(track=>{
  const sets=academicSets.filter(x=>x.track===track);
  return [track,{practice:examCounts(sets.filter(x=>!x.checkpoint)),reserved:examCounts(sets.filter(x=>x.checkpoint))}];
 }));
 // The historical resource ledger keeps its original categories. Use the
 // dedicated question inventory for comparisons with the last public edition.
 const questionInventory=await verifyEducation(units);
 const engine=publication();
 const beforeRelease=432289,after=questionInventory.total+(engine?.counters.total??0);
 return {contentRelease:{baselineRelease:'6fdec3a96a302c890893',before:beforeRelease,after,net:after-beforeRelease,
  multiplier:after/beforeRelease,shortfall:Math.max(0,10*beforeRelease-after),counters:engine?.counters,storage:engine?.storage,head:engine?.head},
  questionInventory:{baselineRelease:'31f1baa75c25ed10431d',...questionInventory},
  practiceSets:{source:current.fields,focused:questionInventory.drills.rounds,total:current.fields+questionInventory.drills.rounds},
  resourceLedger:'Historical 3ec9849 categories only, excluding focused rounds',
  baseline,current,original,fields,before:total(baseline),now:total(current),factor:total(current)/total(baseline),
  levels:{written:unitsByLevel(written),listening:unitsByLevel(listeningUnits),readers:unitsByLevel(readingBooks),
   dialogues:unitsByLevel(dialogues),context:unitsByLevel(units),missions:unitsByLevel(missions),checks:unitsByLevel([...checkForms.values()])},
  written:{kinds:counts(written.map(u=>u.kind)),items:sum(written,u=>u.items.length),examples:sum(written,u=>u.examples.length),
   distinctGlosses:distinct(written.flatMap(u=>u.lexicon.map(w=>w.term)))},
  exams,examTotal:examCounts(academicSets),examChecks:examCounts(academicSets.filter(s=>s.checkpoint)),
  placementPool:placementItems.length,adventureTasks:sum(missions,m=>m.activities.length),pictureCards:pictureWords.length,
  readerPages:sum(readingBooks,b=>b.pages.length),readerChecks:sum(readingBooks,b=>b.checks.length),
  listeningItems:sum(listeningUnits,u=>u.items.length),dictations:recordings.length,checkItems:sum([...checkForms.values()],c=>c.items.length),
  context:{topics:counts(units.map(u=>u.strand)),items:sum(units,u=>u.tasks.length),taskTypes:counts(units.flatMap(u=>u.tasks.map(q=>q.type))),
   distinctGlosses:distinct(units.flatMap(u=>u.gloss.map(g=>g[0]))),onlineRecordings:units.filter(u=>u.audio).length,
   approximateSeconds:sum(units,u=>u.audio?.seconds??0)}};
}
if(resolve(process.argv[1]??'')===fileURLToPath(import.meta.url))console.log(JSON.stringify(await inventory(),null,2));
