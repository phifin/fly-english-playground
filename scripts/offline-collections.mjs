import {posix} from 'node:path';

// Group actual module dependencies so each downloadable collection also works
// on a device that has never visited its entry screen.
export function offlineCollections(files){
 const closure=seeds=>{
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
 };
 const core=closure(['src/main.js','src/app.js','src/check-ins.js']);
 const study=closure(['src/course.js','src/reading-library.js','src/grammar-notes.js']);
 const exams=closure(['src/academic.js']);
 const studio=closure([...files.keys()].filter(path=>path.startsWith('src/studio-')));
 const groups=new Map();
 for(const path of files.keys()){
  if(core.has(path))continue;
  const packs=[];
  if(study.has(path))packs.push('lessons','dictionary');
  if(exams.has(path))packs.push('exams');
  if(studio.has(path))packs.push('audio','stories');
  if(path.startsWith('data/published/reference/'))packs.push('dictionary');
  if(path.startsWith('assets/listening/'))packs.push('audio');
  if(path.startsWith('assets/narration/'))packs.push('stories');
  if(packs.length)groups.set(path,[...new Set(packs)]);
 }
 // Everyday listening entry also needs its lesson bank for recorded activities.
 for(const [path,packs] of groups)if(packs.includes('lessons')&&!packs.includes('audio'))packs.push('audio');
 return groups;
}
