import {recordings} from '../src/studio-recordings.js';
import {posix} from 'node:path';

// Group actual module dependencies so each downloadable collection also works
// on a device that has never visited its entry screen.
export function staticDependencies(files,seeds){
 const found=new Set(),queue=[...seeds];
 while(queue.length){
  const path=queue.pop();
  if(!files.has(path)||found.has(path))continue;
  found.add(path);
  const code=files.get(path).toString('utf8');
  for(const match of code.matchAll(/(?:\bfrom\s*|\bimport\s*)['"](\.[^'"]+\.js)['"]/g)){
   queue.push(posix.normalize(posix.join(posix.dirname(path),match[1])));
  }
 }
 return found;
}

export function offlineCollections(files){
 const closure=seeds=>staticDependencies(files,seeds);
 const core=closure(['src/main.js','src/app.js','src/check-ins.js']);
 const study=closure(['src/course.js']);
 const workshops=closure(['src/language-workshops.js']);
 const paths=closure(['src/path-session.js']);
 const exams=closure(['src/academic.js','src/path-session.js']);
 const studio=closure([...files.keys()].filter(path=>path.startsWith('src/studio-')));
 const groups=new Map();
 const extracts=new Set(recordings.flatMap(c=>c.media?[c.media]:[]));
 for(const path of files.keys()){
  if(core.has(path)||path==='assets/picture-readers/0009/0.webp')continue;
  const packs=[];
  const search=path.match(/^data\/published\/search\/(\w+)-/);
  if(search)packs.push(...({
   routes:['exams','lessons','stories','books','audio','paths','workshops','drills'],
   exams:['exams'],study:['lessons','stories','books','audio','paths'],books:['paths'],
   context:['workshops'],fields:['paths'],drills:['drills']
  })[search[1]]);
  if(path==='data/published/catalogue.json'||path==='src/catalogue.js')packs.push('paths','drills','exams');
  if(/^assets\/atlas-scenes\/atlas-(?:town|school|campus|city)\.webp$/.test(path))packs.push('exams');
  if(/^assets\/atlas-scenes\/(?:topic|method|example|subject)-stamps\.webp$/.test(path)||path==='src/lesson-art.js')packs.push('exams','lessons','audio','paths','drills','workshops');
  if(path==='assets/atlas-scenes/wildlife-stamps.webp')packs.push('workshops');
  if(study.has(path))packs.push('lessons','dictionary','stories','books');
  if(paths.has(path)||path.startsWith('data/published/fields/'))packs.push('paths');
  if(paths.has(path)||path.startsWith('data/published/drills/'))packs.push('drills');
  if(exams.has(path))packs.push('exams');
  if(studio.has(path))packs.push('audio','stories');
  if(path.startsWith('data/published/reference/'))packs.push('dictionary');
  if(path.startsWith('data/published/workshops/')||workshops.has(path))packs.push('workshops');
  if(path.startsWith('assets/listening/')||extracts.has(path))packs.push('audio');
  if(path.startsWith('assets/narration/'))packs.push('stories');
  // A family choosing conversations and short stories shouldn't also need
  // all the illustrated pages, covers and their individual narrations.
  if(path.startsWith('assets/picture-readers/'))packs.push('books');
  if(packs.length)groups.set(path,[...new Set(packs)]);
 }
 // Everyday listening entry also needs its lesson bank for recorded activities.
 for(const [path,packs] of groups)if(packs.includes('lessons')&&!packs.includes('audio'))packs.push('audio');
 return groups;
}
