import {practiceEditionFile} from './practice-release.js';

const files=['atlas.json','boards.json',...(practiceEditionFile?[practiceEditionFile]:[])];
let loading=false;

// Let the browser paint the welcome screen before its limited bandwidth goes
// to data. Warm only the same files boot requires, while its modules arrive.
requestAnimationFrame(()=>requestAnimationFrame(()=>{
 if(loading)return;
 for(const file of files){
  const link=document.createElement('link');
  link.rel='preload';link.as='fetch';link.crossOrigin='anonymous';link.fetchPriority='low';
  link.href=new URL('../data/published/'+file,import.meta.url).href;
  document.head.append(link);
 }
}));
export function loadLearningLibrary(loadCollection){
 loading=true;
 return Promise.all(files.map(loadCollection));
}
