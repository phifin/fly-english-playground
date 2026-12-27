import {spokenModel} from './lesson-coaching.js';
import {anotherExample,practiceFor,purposeTopic} from './path-support.js';
import {units,route,planModes,learnerPlan,track,projects} from './path-model.js';
import {fieldAction,loadFields,loadDrills} from './field-library.js';
import {validChoice} from './path-revisions.js';
import {visitBook} from './book-study.js';
export {units};
export {bookDraft} from './book-study.js';
export {bookSearchScope,releaseAudio} from './book-room.js';
export {drillDraft,drillIds} from './focused-practice.js';
export {pathView,pathChoice,pathSuggestion} from './path-view.js';

export async function visitPath(s,name,el,{events,history,level,write,speak,paper}){
 const value=el.dataset.value;
 const {p,proof}=learnerPlan(events,level,history,s.path);
 const view=(page,change={})=>({owner:s.owner,path:p.id,page,...change});
 if(name==='path-search-book'){
  const shelf=await visitBook(view('books'),'path-books',{dataset:{kind:el.dataset.kind}},{events,write,speak,paper});
  if(!shelf?.rows)return shelf;
  return visitBook(shelf,'path-book-open',el,{events,write,speak,paper});
 }
 if(name==='path-search-field'||name==='path-search-drill'){
  const drill=name==='path-search-drill';
  const shelf=drill?await loadDrills(view('fields')):await loadFields(view('fields'));
  if(shelf.failure)return shelf;
  return fieldAction(shelf,drill?'path-drill-track':'path-field-open',el,{events,write,speak});
 }
 if(name==='path-books'||name==='path-tab'&&value==='books'||s.page==='books'&&name.startsWith('path-book-')){
  return visitBook({...s,path:p.id},name,el,{events,write,speak,paper});
 }
 if(name==='path-open'){
  return value?view('program',{path:route(value)?.id??p.id,skill:el.dataset.skill}):view('overview');
 }
 if(name==='path-tab'){
  if(value==='fields')return loadFields(view('fields'));
  if(value==='map')return view('map',{allSkills:el.dataset.all==='yes'});
  return view(value==='projects'?'projects':'overview');
 }
 if(name==='path-related'){
  const strand=practiceFor[value];
  return loadFields(view('fields',{filter:strand?{strand}:{q:purposeTopic[value]??''}}));
 }
 if(name==='path-deepen')return loadDrills(view('fields'),value);
 if(name==='path-filter'&&['all','skills','lessons','unfinished'].includes(value))return {...s,filterBy:value,routePage:0};
 if(['program','map'].includes(s.page)){
  if(name==='path-route-page'&&/^\d+$/.test(value))return {...s,routePage:Number(value)};
  if(name==='path-clear-search')return {...s,routeQuery:'',routePage:0};
  if(name==='path-route-search')return {...s,routeQuery:String(new FormData(el).get('q')??'').trim().slice(0,80),routePage:0};
 }
 if(name==='path-area')return view('overview',{area:value});
 if(name==='path-group')return view('projects',{group:value});
 if(name==='path-lab')return view('map',{allSkills:value==='all'});
 if(name==='path-plan'&&planModes.includes(value)){
  await write('mission',{experience:'path-plan-v1',path:p.id,mode:value});
  return {...s,page:'program',path:p.id};
 }
 if(name==='path-return')return s.from??view('program');
 if(name==='path-evidence')return view('map',{expand:value,allSkills:!p.lessons.some(u=>u.id===value)&&!projects.some(u=>u.id===value)});
 if(name==='path-unit'){
  const u=units.get(value);
  if(!u)return;
  const path=u.path??p.id;
  const alternative=!!anotherExample[value]&&el.dataset.again==='yes';
  if(alternative)await write('mission',{experience:'path-revisit-v1',unit:value});
  if(!proof.rows.get(value)?.intro)await write('mission',{experience:'path-study-v1',unit:value});
  const pending=el.hasAttribute?.('data-resume-lesson')&&proof.rows.get(value)?.pending;
  return view('lesson',{path,unit:u.id,alternative,from:s.page==='lesson'?s.from:s,
   ...(pending?{index:pending.index,turn:pending.turn,resumed:true}:{})});
 }
 if(s.page==='fields')return fieldAction(s,name,el,{events,write,speak});
 const u=units.get(s.unit);
 if(!u)return;
 if(name==='path-audio'){
  const line=u.audio?.[s.index];
  if(line)speak(line);
  return;
 }
 if(name==='path-transcript'){
  const pending=proof.rows.get(u.id)?.pending;
  if(!s.turn||pending?.turn!==s.turn||!u.audio?.[s.index]||pending.supported)return;
  await write('mission',{experience:'path-transcript-v1',unit:u.id,index:s.index,turn:s.turn});
  return s;
 }
 if(name==='path-listen'){speak(spokenModel(u));return;}
 if(name==='path-paper'){await paper(track(p),value);return;}
 if(name==='path-begin'){
  const index=Number(value),pending=proof.rows.get(u.id)?.pending;
  if(!Number.isInteger(index)||!u.tasks[index])return;
  const resumed=pending?.index===index;
  const turn=resumed?pending.turn:crypto.randomUUID();
  if(!resumed)await write('mission',{experience:'path-open-v1',unit:u.id,index,turn,revision:2});
  return {...s,index,turn,resumed};
 }
 if(name==='path-answer'){
  if(!s.turn||!u.tasks[s.index]||!validChoice(u.tasks[s.index],+value)||proof.rows.get(u.id)?.all.some(x=>x.turn===s.turn))return;
  await write('mission',{experience:'path-answer-v1',unit:u.id,index:s.index,turn:s.turn,resumed:s.resumed,answer:+value});
  return {...s};
 }
}
