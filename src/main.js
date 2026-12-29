import {pageTopic} from './page-guide.js';
import {installSearch,searchButton} from './search-ui.js';
import {sectionTabs,selectTab,revealTab,tabKeyboard} from './section-tabs.js';
import {syncPageJump} from './lesson-shelf.js';
import {guideArt} from './guide-art.js';
import {adventureLibrary} from './adventure-library.js';
import {learningHome,studyPath} from './learning-home.js';
import {mountSpotlight} from './spotlight.js';
import {captureCoach,captureVisual,finishVisual,installMotion,animateVisual} from './motion.js';
import {guideStep} from './guide-step.js';
import {introductionKey,pageIntroductions} from './page-introductions.js';
import {tourEntry,hasScreenTour,tourStep} from './screen-tour.js';
import {startAtlasTour,rememberStop,tourTarget,atlasCoach,labelTourEntry} from './atlas-tour.js';
let coachCleanup=()=>{};
import {initialLearningState,guideStatus} from './entry-policy.js';
import {learningDestination,readingActionBlocked,establishLearningStart} from './entry-navigation.js';
import {firstStepsView,guideView} from './first-steps-view.js';
import {showDialog,updateDialog} from './dialog.js';
import {foregroundWait} from './foreground-wait.js';
import {createMemory,restoreMemory,flipMemory,memoryView} from './memory-play.js';
import {openStore,STORE_LIMITS} from './storage.js';
import {dueRecords,LEVELS,REGIONS,assess,solution,indexContent,availableMissions,nextMission,nextActivity,newEvent,placementRecommendation,suggestPractice} from './learning.js';
import {emblem,islandArt} from './world.js';
import {lessonStamp} from './lesson-art.js';
import {applyQuality} from './quality.js';
import {createCloud,cloudErrorMessage} from './cloud.js';
import {offlineMessage,offlineProgressText,offlineView,calendarReminder,reminderForm} from './offline-learning.js';
import {releaseGate,registerOffline,loadSection,recoveryShelf,reopenSection,takeSection} from './offline.js';
import {createExpedition,replayExpedition,findRoute} from './expedition.js';
import {explorationView,parseWorldPlan} from './exploration-view.js';
import {journeyProgress} from './journey.js';
let studioModule, studioState;
import {readGuidance,writeGuidance} from './guidance.js';
import {cloudView} from './cloud-view.js';
import {adventureView,adventureStep,canCollect} from './adventure-view.js';
import {picturePlayView,pictureItems} from './picture-play.js';
import {workshopView,harborArt,creationPreview} from './workshop-view.js';
import {workshopBriefs} from './workshop-content.js';
import {deriveWorkshop,placeToy,fulfillsBrief,placementFeedback,startingBrief,WORKSHOP_PROPS,WORKSHOP_SLOTS} from './workshop.js';
import {accountHeader,accountView,accountLabel,entryChoices,entryAccountAction,googleButton} from './identity-view.js';
import {accessibleProfiles,accountBackup,profileSaveStatus} from './identity-policy.js';
import {startingView,placementResultView,rangeNames} from './starting-view.js';
import {nextPlacementItem,startingPointResult,savedPlacement,placementPool,NEW_PLACEMENT_METHOD} from './placement.js';
import {applyPracticeEdition,practiceSupport} from './practice-edition.js';
import {practiceSupportView} from './practice-support-view.js';
import {loadLearningLibrary} from './warm-library.js';
import {placementItems} from './placement-content.js';
import {journalView,reviewView} from './progress-view.js';
import {learningEvidence} from './learning-notebook.js';
import {guardianChildren, assignmentTask, familyAssignment, childAssignmentView, guardianView} from './guardian.js';
import {studyDoors} from './learning-doors.js';
import {dueReminder,storeReminder,loadReminder,dismissReminder,watchStudyDate,saveReminderForm,reminderSettings} from './study-reminders.js';
import {studyLog,localDay,shiftDay} from './daily-study.js';
import {dailySuggestion,studyWeek,planLine,weekView,todayView, goalPayload, goalsView, learningGoal} from './companion.js';
import {studyTimeMeter} from './study-time.js';
import {homeView} from './home-view.js';
import {quickActivities,savedQuick} from './quick-practice.js';
import {pictureWords as littleWords} from './picture-library.js';
import {createLittleSession,littleAction,restoreLittleSession,littlePlayView,littleCurrent,playSpeech} from './little-play.js';
import {installWorkshopInput} from './workshop-input.js';

import {installContextHelp} from './context-help.js';
let courseModule,courseState;
let contextModule,contextState,pathModule,pathState;
const pathHistory=()=>academicModule?.academicHistory(events)??[];
async function pathAction(name,el){
 if(!profile||!learningStart().readerReady){await navigate('entry');return;}
 if(pathState?.study&&['path-book-tile','path-book-undo'].includes(name)){
  const input=app.querySelector('[data-form="book-answer"] input');
  if(!input)return;
  const words=input.value.trim().split(/\s+/).filter(Boolean);
  if(name==='path-book-tile')words.push(el.textContent);else words.pop();
  input.value=words.join(' ').slice(0,220);input.dispatchEvent(new Event('input',{bubbles:true}));return;
 }
 if((name==='path-drill-word'||name==='path-drill-undo')&&pathState?.round){
  const input=app.querySelector('[data-form="drill-answer"] input');
  if(!input)return;
  const words=input.value.trim().split(/\s+/).filter(Boolean);
  if(name==='path-drill-word')words.push(el.textContent);else words.pop();
  input.value=words.join(' ').slice(0,220);
  input.dispatchEvent(new Event('input',{bubbles:true}));
  return;
 }
 const owner=profile.id;
 let state=ui.screen==='paths'&&pathState?.owner===owner?pathState:{owner,page:'overview'};
 // An exam lesson is a detour from this exact shelf, not a change to the
 // learner's chosen study path. Keep its filters with the history entry.
 if(name==='path-unit'&&ui.screen==='academic'&&el.hasAttribute?.('data-exam-lesson')){
  const {track,catalog}=academicState();
  const form=app.querySelector('[data-form="academic-filter"]');
  const panel=el.closest('[role=tabpanel]')?.id==='panel-exam-'+track+'-lessons'?'lessons':'practice';
  const examEntry={catalog:{...catalog},unit:el.dataset.value,scroll:scrollY,panel,source:el.id,
   query:form.elements.query.value,status:form.elements.status.value};
  state={owner,page:'program',path:track,examEntry};
 }
 if(name==='path-return'&&state.from?.examEntry){
  const {path:track,examEntry}=state.from;
  await academicModule.preparePapers(events);
  if(profile?.id!==owner)return;
  academic={owner,track,panel:examEntry.panel,catalog:{...examEntry.catalog}};
  await navigate('academic');
  const form=app.querySelector('[data-form="academic-filter"]');
  if(!form||profile?.id!==owner)return;
  form.elements.query.value=examEntry.query;
  form.elements.status.value=examEntry.status;
  const link=document.getElementById(examEntry.source)||app.querySelector('[role=tabpanel]:not([hidden]) [data-exam-lesson][data-value="'+CSS.escape(examEntry.unit)+'"]');
  window.scrollTo({top:examEntry.scroll,behavior:'instant'});
  link?.focus({preventScroll:true});
  link?.scrollIntoView({block:'nearest',behavior:'instant'});
  return;
 }
 await saveDraft();
 pathModule??=await loadSection(()=>import('./path-session.js'));
 if(!academicModule&&events.some(e=>e.payload?.experience==='academic-practice-v1')){
  try{academicModule=await import('./academic.js');}catch{} // Open the lessons even without offline papers.
 }
 if(academicModule)await academicModule.preparePapers(events,false);
 if(profile?.id!==owner)return;
 const next=await pathModule.visitPath(state,name,el,{events,level:profile.journey.region,history:pathHistory(),speak:speakText,
  write:async(kind,payload)=>{if(profile?.id===owner)await append(kind,payload);},
  paper:async(track,type,id,reserved)=>{
   if(profile?.id!==owner)return;
   if(state.from?.examEntry&&type&&!id&&track===state.from.path){
    // The learner just chose independent practice. Go straight to the
    // matching sets, without mounting the unfiltered screen in between.
    academic={owner,track,panel:'practice',catalog:{type,fromMethod:true}};
    await navigate('academic');
    const list=document.getElementById('exam-results');
    list?.focus({preventScroll:true});list?.scrollIntoView({block:'start',behavior:'instant'});
    return;
   }
   await action('academic-track',{dataset:{value:track}});
   if(profile?.id!==owner||academic.track!==track)return;
   if(reserved){
    const target=app.querySelector('.exam-checks [data-action="academic-start"][data-value="'+id+'"]');
    revealTab(target);
    if(place&&target)place.tab=target.closest('[role=tabpanel]').getAttribute('aria-labelledby');
    target?.focus();target?.scrollIntoView({block:'center'});return;
   }
   if(id){await action('academic-start',{dataset:{value:id}});return;}
   academic.catalog={type};academic.panel='practice';render(true);
  }
 });
 if(!next||profile?.id!==owner)return;
 pathState=next;
 if(['path-route-page','path-clear-search','path-route-search'].includes(name)){
  render();
  const range=app.querySelector('.route-range');
  range?.focus({preventScroll:true});
  range?.scrollIntoView({block:name==='path-route-page'?'start':'nearest'});
  return;
 }
 if(name==='path-filter'){
  render();
  app.querySelector('.route-filter [aria-pressed=true]')?.focus({preventScroll:true});
  return;
 }
 if(['path-field-mark','path-field-remove'].includes(name)){
  const y=window.scrollY;
  render();
  window.scrollTo({top:y,behavior:'instant'});
  return;
 }
 await navigate('paths');
 if(['path-field-page','path-drill-page','path-book-page','path-book-filter','path-field-search','path-drill-filter'].includes(name)){
  const range=app.querySelector('.shelf-results,.book-results');
  range?.focus({preventScroll:true});range?.scrollIntoView({block:'start'});
 }
 if(next.page==='books'){
  if(next.study&&next.answers[next.index])app.querySelector('.book-feedback')?.focus();
 }
}

async function saveContextDraft(){
 const s=contextState;
 if(!s?.dirty||s.done||!s.unit||s.owner!==profile?.id)return;
 const payload=contextModule.contextRecord(s);
 const write=draftSave.catch(()=>{}).then(()=>store.appendEvent(s.owner,newEvent('draft',payload)));
 draftSave=write;await write;
 if(s===contextState&&profile?.id===s.owner){
  s.dirty=JSON.stringify(contextModule.contextRecord(s))!==JSON.stringify(payload);
  await refresh();
 }
}
async function visitContext(filter={},id,again=false){
 if(!profile||!learningStart().readerReady){await navigate('entry');return;}
 const owner=profile.id;
 await saveDraft();
 contextModule??=await loadSection(()=>import('./language-workshops.js'));
 let next;
 try{
  next=await contextModule.loadShelf(owner,filter);
  if(id)next=await contextModule.openText(next,id,events,again);
 }catch{next={owner,filter,failure:true,id};}
 if(profile?.id!==owner)return;
 contextState=next;ui.screen='workshops';render(true);
}
async function contextAction(name,el){
 const s=contextState;
 if(name==='language-workshops'){
  await visitContext({strand:el.dataset.strand||''},el.dataset.value);return;
 }
 if(ui.screen!=='workshops'||s?.owner!==profile?.id)return;
 const value=el.dataset.value;
 if(name==='context-page'){
  await visitContext({...s.filter,page:Number(value)});
  const range=app.querySelector('.context-summary strong');
  range?.focus({preventScroll:true});range?.scrollIntoView({block:'start'});return;
 }
 if(name==='context-clear'){await visitContext();return;}
 if(name==='context-shelf'){await visitContext(s.filter);return;}
 if(name==='context-open'){await visitContext(s.filter,value);return;}
 if(name==='context-again'){await visitContext(s.filter,s.unit.id,true);return;}
 if(name==='context-retry'){await visitContext(s.filter,s.id);return;}
 await draftSave.catch(()=>{});
 await contextModule.interact(s,name.slice(8),el,{app,events,t,save:saveContextDraft,append});
 // This lesson replaces only the exercise, leaving the text and audio intact.
 if(s===contextState&&ui.screen==='workshops'&&['context-begin','context-next','context-check'].includes(name))refreshGuidance();
}
let academicModule,checkModule;
let timingOwner=null,timeWrite=Promise.resolve();
const studyMeter=studyTimeMeter((owner,payload)=>{
 timeWrite=timeWrite.then(()=>store.appendEvent(owner,newEvent('mission',payload))).catch(error=>{if(profile?.id===owner)reportError(error);});
});
function inLesson(){
 return (ui.screen==='paths'&&(pathState?.unit||pathState?.field||pathState?.round))||(ui.screen==='workshops'&&contextState?.unit&&!contextState.done)
  ||(ui.screen==='course'&&['reader','book-check','practice','word-practice','lesson','grammar-note'].includes(courseState?.page))
  ||(ui.screen==='academic'&&academic.set&&!academic.record)||(ui.screen==='checks'&&checkSession)
  ||(ui.screen==='studio'&&['story','dictation','dialogue','retell'].includes(studioState?.page))
  ||(ui.screen==='little'&&(ui.pictureStory?.book||ui.little&&ui.little.index<ui.little.deck.length))
  ||(ui.screen==='memory'&&ui.memory?.found.length<3)
  ||(ui.screen==='quick'&&ui.quick?.index<5)||(ui.screen==='mission'&&['activity','clue'].includes(ui.stage));
}
function timeOnTask(){
 if(!profile||timingOwner!==profile.id||document.hidden||atlasTour||tourOrigin)return null;
 return inLesson()?profile.id:null;
}
let offlineRows=null,offlineJob=null,installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(ui.screen==='offline')renderBackground();});
window.addEventListener('appinstalled',()=>{installPrompt=null;if(ui.screen==='offline')renderBackground();});
let checkSession=null,checkDraftValue='';
const app=document.querySelector('#app');
const mountHelp=installContextHelp(app);
let academic={};
function academicState(){if(academic.owner!==profile?.id)academic={owner:profile?.id};return academic;}
let examDraftTimer;
async function saveExamDraft(state=academic){
 if(!state.set||!state.answers||state.owner!==profile?.id)return;
 clearTimeout(examDraftTimer);
 const data=academicModule.academicDraft(state),key=JSON.stringify(data);
 // Compare in write order. A second toggle may undo a still-pending first one.
 const operation=draftSave.catch(()=>{}).then(async()=>{
  if(state.savedKey===key)return;
  await store.appendEvent(state.owner,newEvent('draft',data));
  state.savedKey=key;
 });
 draftSave=operation;await operation;
 if(state===academic&&profile?.id===state.owner){
  const marker=app.querySelector('[data-academic-save]');
  if(marker&&JSON.stringify(academicModule.academicDraft(state))===key)marker.textContent=t('Saved on this device','Đã lưu trên thiết bị');
 }
}
installMotion(app);
// Keep the native file chooser outside rebuilt views. Replacing/detaching it
// between the browser's input/change events can otherwise drop an import.
const importInput=document.createElement('input');
Object.assign(importInput,{type:'file',id:'import-file',accept:'application/json,.json',hidden:true});
app.after(importInput);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let store,pack,boards=[],profiles=[],profile=null,events=[],progress,cloud,qualityCleanup=()=>{},refreshGeneration=0,draftTimer=null,draftSave=Promise.resolve(),renderedContext=null,guidanceLanguage=readGuidance();
const ui={screen:'atlas',mission:null,activity:null,answer:null,feedback:null,supported:false,stage:'intro',busy:false,error:'',notice:'',showModel:false,review:false,placement:[],placementItems:[],placementIndex:0,cloudStatus:{state:'disabled',configured:false},draftKey:'',lastSaved:null};
const language=()=>profile?.settings.language??guidanceLanguage;
const t=(en,vi)=>language()==='vi'?vi:en;
const loc=v=>v?.[language()]??v?.en??'';
const btn=(label,action,extra='',cls='')=>`<button type="button" class="${cls}" data-action="${action}" ${extra}>${label}</button>`;
const selected=(a,b)=>a===b?' selected':'';
const pressed=(a,b)=>`aria-pressed="${a===b}"`;
let indexedPack,indexedContent,startCache;
const content=()=>{if(indexedPack!==pack){indexedPack=pack;indexedContent=indexContent(pack);}return indexedContent;};
const learningStart=()=>{
 if(!startCache||startCache.id!==profile?.id||startCache.events!==events||startCache.pack!==pack){
  startCache={id:profile?.id,events,pack,value:initialLearningState(profile,events,{pack,activities:content().activities,placementItems,assess})};
 }
 return startCache.value;
};
async function chooseLearningStart(path,level=null){
 await saveDraft();
 await establishLearningStart({path,level,updateProfile:async change=>{profile=await store.updateProfile(profile.id,change);},append});
 ui.entryManual=false;ui.guideReplay=null;ui.guideCelebrate=null;ui.workshopSpace=null;
 const discovery=ui.discovery;ui.discovery=null;
 if(path==='reader'&&discovery){await action(discovery,{dataset:{}});return;}
 if(path==='supported-pictures'){ui.little=littleSaved();await navigate('little');}
 else await navigate('home');
}
// Home and task guidance use guide-v1. First visits to other pages are local.
const introductions=pageIntroductions();
let tourPosition = 0, tourOrigin = null, atlasTour = null;

function showAtlasStop(previous) {
 const step=atlasTour.route[atlasTour.index];
 const target=tourTarget(app,step);
 revealTab(target);
 if(!target?.getClientRects().length){
  atlasTour=null;
  throw Error(t('This page has changed. Open the tour again from Home.','Trang đã thay đổi. Về Trang chủ để mở lại hướng dẫn.'));
 }
 rememberStop(atlasTour.owner,step.id);
 shellMain.insertAdjacentHTML('beforeend',atlasCoach(atlasTour,language()));
 const bubble=app.querySelector('[data-guide-mode="atlas"]');
 const next=atlasTour.route[atlasTour.index+1];
 // Looking ahead must never open a tab or a disclosure.
 const upcoming=next&&{...next,target:next.route===step.route?app.querySelector(next.target):null};
 coachCleanup=mountSpotlight({root:app,target,bubble,previous,upcoming,onEscape:()=>run(()=>tourAction('atlas-pause'))});
 bubble.querySelector('[data-guide-forward]').focus({preventScroll:true});
}
async function tourAction(name,stop){
 if(!profile||!learningStart().established)return;
 const owner=profile.id;
 if(name==='atlas-tour'){
  if(!['home','account','help'].includes(ui.screen))return;
  await rememberGuide('home','skipped');
  if(profile?.id!==owner)return;
  atlasTour=startAtlasTour(owner,learningStart().readerReady,ui.screen,tourOrigin?.y??scrollY);
  ui.guideReplay=null;tourOrigin=null;tourPosition=0;
 }else if(atlasTour?.owner!==owner)return;
 else if(name==='atlas-jump'){
  const next=atlasTour.route.findIndex(step=>step.id===stop);
  if(next<0)return;
  atlasTour.index=next;
 }else if(name==='atlas-next'||name==='atlas-back'){
  const next=atlasTour.index+(name==='atlas-next'?1:-1);
  if(!atlasTour.route[next])return;
  atlasTour.index=next;
 }else{
  const {origin,y}=atlasTour;
  if(name!=='atlas-pause')rememberStop(owner,null);
  atlasTour=null;
  await navigate(origin);
  if(profile?.id!==owner)return;
  app.querySelector('main [data-action="atlas-tour"]')?.focus({preventScroll:true});
  scrollTo({top:y,behavior:'instant'});
  return;
 }
 const {route,index}=atlasTour;
 const destination=route[index].route;
 try{
  if(destination==='help'&&!guideBook)guideBook=await loadSection(()=>import('./user-guide.js'));
  if(atlasTour?.owner!==profile?.id||profile?.id!==owner)return;
  if(destination===ui.screen){
   const previous=captureVisual(app).coach;
   coachCleanup();app.querySelector('.coach-popover')?.remove();
   showAtlasStop(previous);
  }else await navigate(destination);
 }catch(error){atlasTour=null;throw error;}
}
function guideOwner(){return profile?.id??'visitor-'+ui.screen;}
function guideTopic(){
 const current=app.querySelector('[data-tabs] [aria-selected="true"]');
 // A step may temporarily expose another panel. Its topic still belongs
 // to the panel from which the learner asked for the tour.
 const tab=tourOrigin?.screen===ui.screen&&document.getElementById(tourOrigin.tab)?tourOrigin.tab:current?.id;
 return pageTopic({ui,tab,path:pathState,course:courseState,studio:studioState,academic,
  activity:['quick','mission'].includes(ui.screen)?currentActivity()?.type:null,
  has:selector=>Boolean(app.querySelector(selector))});
}
async function rememberGuide(topic,state='completed'){
 if(!topic||!profile||(hasScreenTour(topic)&&topic!=='home'))return;
 if(guideStatus(events,topic)==='new')await append('mission',{experience:'guide-v1',version:1,topic,state});
 ui.guideReplay=null;
}
function currentGuideStep(topic){
 if(hasScreenTour(topic)){
  const origin=tourOrigin?.tab?document.getElementById(tourOrigin.tab):app.querySelector('[data-tabs] [aria-selected=true]');
  return tourStep(topic,tourPosition,app,origin);
 }
 return guideStep({topic,kids:ui.screen==='mission'&&!ui.studySession&&profile.settings.mode==='kids',answer:ui.answer,activity:currentActivity(),stage:ui.screen==='mission'?ui.stage:null,feedback:['mission','quick'].includes(ui.screen)?ui.feedback:null,moved:ui.guideOrderFor===ui.activity,workshopSelected:ui.workshopSelected,little:ui.little,memory:ui.memory});
}
function introducePage(topic,owner){
 // Wait for the destination, including a deferred download. Never interrupt
 // typing, media, a second guide or an overlay that needs a response.
 if(document.hidden||ui.busy)return 'defer';
 if(!document.getSelection()?.isCollapsed&&app.contains(document.getSelection()?.anchorNode))return false;
 if(atlasTour||restoringHistory||errorDialog||ui.responseValidation||
    guideOwner()!==owner||guideTopic()!==topic||app.querySelector('.coach-popover')||
    document.querySelector('dialog[open],#atlas-context-tip')||(document.activeElement?.matches('input,textarea,select,button[data-explanation],[contenteditable=true]')&&
    !(topic==='new-learner'&&document.activeElement.matches('#traveler-name:placeholder-shown')))||
    [...app.querySelectorAll('audio,video')].some(media=>!media.paused))return false;
 tourPosition=0;ui.guideScrollKey=null;
 renderGuidance(null,true);
 const bubble=app.querySelector('[data-guide-automatic]');
 if(!bubble||bubble.hidden||!app.querySelector('[data-guide-target]')){
  if(bubble)closePageTour(bubble);
  return false;
 }
 // Keep arrow-key navigation on a tab list and typing in the name field.
 if(!document.activeElement?.matches('[role="tab"],#traveler-name'))bubble.querySelector('[data-guide-forward]')?.focus({preventScroll:true});
 return true;
}
function closePageTour(bubble){
 ui.guideReplay=null;tourOrigin=null;tourPosition=0;
 coachCleanup();coachCleanup=()=>{};bubble.remove();
}
function renderGuidance(previousCoach,automatic=false,resolvedStep){
 if(atlasTour&&atlasTour.owner!==profile?.id)atlasTour=null;
 const topic=atlasTour?null:guideTopic(),tour=hasScreenTour(topic);
 const scope=tour?introductionKey(topic,{path:pathState,track:academic.track,
  courseKind:ui.screen==='course'?courseModule.courseUnit(courseState.unit)?.kind:null}):null;
 const owner=guideOwner();
 introductions.enter(owner,scope,restoringHistory);
 if(tourOrigin&&(tourOrigin.topic!==topic||tourOrigin.scope!==scope||tourOrigin.owner!==owner||restoringHistory)){
  tourPosition=0;tourOrigin=null;
 }
 if(atlasTour)return showAtlasStop(previousCoach);
 labelTourEntry(app,profile?.id,language());
 if(!topic||ui.responseValidation||errorDialog)return;
 const shown=automatic||tourOrigin?.automatic||ui.guideReplay===topic||ui.guideCelebrate===topic||((!tour||topic==='home')&&guideStatus(events,topic)==='new');
 // A dormant launcher needs one eligible target, not layout for every step.
 const step=tour&&!shown?tourEntry(topic,app):resolvedStep??currentGuideStep(topic);
 const fallback={
  pictures:'.picture-options:has(button:not(:disabled))',
  'picture-explore':'.little-flashcard button'
 };
 const selector=step?.selector??fallback[topic];
 const target=step?.target??(selector?app.querySelector(selector):null),heading=app.querySelector('.activity-top')??app.querySelector('main h1');
 if(!heading||!target||target.disabled)return;
 const hasExplanation=Boolean(heading.parentElement.querySelector('.context-help'));
 const helpLabel=tour?t('Show me around this page','Hướng dẫn trang này'):hasExplanation?t('Show me','Chỉ cách làm'):t('Help','Hướng dẫn');
 const icon=tour||hasExplanation?'<svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><circle cx="12" cy="12" r="9.25"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z" fill="currentColor" stroke-width="1.2"/></svg>':'<span aria-hidden="true">?</span>';
 const helpPage=topic==='help-page';
 const label=helpPage?t('How to use Help','Cách dùng trang này'):topic==='level-options'?t('Compare my options','Tìm hiểu từng cách'):helpLabel;
 const helpButton=btn(icon+(helpPage||topic==='level-options'?label:''),'guide-replay','data-value="'+topic+'" aria-label="'+label+'"',tour||hasExplanation?'help-launcher page-compass':'help-launcher guide-question');
 const existing=app.querySelector('.help-launcher');
 if(existing&&existing.dataset.value!==topic)existing.remove();
 if(!app.querySelector('.help-launcher')){
  if(helpPage)heading.insertAdjacentHTML('afterend',helpButton);
  else if(topic==='level-options')app.querySelector('.first-steps-heading > div').insertAdjacentHTML('beforeend',helpButton);
  else if(heading.classList.contains('activity-top'))heading.insertAdjacentHTML('beforeend',helpButton);
  else {const line=heading.parentElement.classList.contains('heading-line')?heading.parentElement:document.createElement('div');if(!line.classList.contains('heading-line')){line.className='heading-line';heading.before(line);line.append(heading);}line.insertAdjacentHTML('beforeend',helpButton);}
 }
 if(!shown){
  // The clock is already running. Keep timing instructions next to the
  // controls and let the learner request the longer tour without losing time.
  if(scope&&topic!=='exam-clock')introductions.offer(()=>introducePage(topic,owner));
  return;
 }
 if(tour&&!tourOrigin){
  tourOrigin={owner,topic,scope,automatic,screen:ui.screen,y:scrollY,tab:app.querySelector('[data-tabs] [aria-selected="true"]')?.id};
  if(scope&&ui.guideReplay===topic)introductions.remember();
 }
 if(tour){
  tourPosition=step.index;
  studyMeter.enter(null);
  // A preview changes only the visible panel. Going back to a step above
  // the tabs must also restore the starting panel, even on a direct jump.
  if(target.matches('[role=tab]'))selectTab(target);
  else if(target.closest('.section-panel'))revealTab(target);
  else if(tourOrigin.tab)selectTab(document.getElementById(tourOrigin.tab));
 }
 const undoPreview=helpPage&&guideBook.previewHelpAnswer(target);
 app.querySelector('main').insertAdjacentHTML('beforeend',guideView({topic,automatic:tourOrigin?.automatic,language:language(),help:ui.guideReplay===topic,variant:ui.screen==='little'?ui.little?.mode:null,request:topic==='workshop'?app.querySelector('.workshop-brief')?.textContent:null,step}));
 const bubble=app.querySelector('[data-guide-topic]');
 bubble.dataset.guideStep=step?.id??'start';
 const scrollKey=[owner,ui.screen,topic,ui.activity,selector].join(':');
 // Keep the sentence under the learner's fingers while more words are being moved.
 const arranging=topic==='order'&&step?.id==='check'&&ui.guideScrollKey!=null&&document.activeElement?.matches('[data-action="move"]');
 const revealTarget=ui.guideScrollKey!==scrollKey&&!arranging;ui.guideScrollKey=scrollKey;
 const unmount=mountSpotlight({root:app,target,bubble,revealTarget,upcoming:step?.next,previous:previousCoach,onEscape:()=>run(()=>action('guide-skip',bubble.querySelector('button')))});
 coachCleanup=undoPreview?()=>{unmount();undoPreview();}:unmount;
}
function refreshGuidance({preserveViewport=false}={}){
 // Typing and IME composition are one interaction, not one tutorial step per
 // character. Wait until the editor is left before pointing at another control.
 if(preserveViewport&&document.activeElement?.matches('[data-answer="gap"],[data-answer="writing"]'))return;
 const old=app.querySelector('.coach-popover'),previous=captureCoach(old);
 const topic=guideTopic(),step=currentGuideStep(topic);
 // Further keystrokes within one step do not rebuild its overlay or restart motion.
 if(old&&old.dataset.guideTopic===topic&&old.dataset.guideStep===(step?.id??'start'))return;
 coachCleanup();coachCleanup=()=>{};old?.remove();
 // Keep the active editor/caret and viewport. Do not measure each stop again.
 renderGuidance(previous,false,step);
}
const currentPlacementPool=()=>placementPool(pack,ui.placementMethod??NEW_PLACEMENT_METHOD);
const currentSavedPlacement=()=>savedPlacement(events,{pack,activities:content().activities,grade:assess});
const placementResult=()=>startingPointResult(ui.placement,currentPlacementPool(),content().activities,assess,ui.placementMethod??NEW_PLACEMENT_METHOD);
const identityStatus=()=>profileSaveStatus({...ui.cloudStatus,offline:navigator.onLine===false},profile,events);
function accountScreen(){return accountView({status:identityStatus(),profile,profiles,language:language(),toolsHtml:(profile?`<nav class="account-tools" aria-label="${t('Account tools','Tùy chọn tài khoản')}">${btn(t('My study plan','Mục tiêu học'),'goals')}${profile.kind==='independent'?btn(t('Family learning','Học cùng con'),'guardian'):''}${btn(t('Downloads','Bài đã tải'),'offline-learning')}${btn(t('Settings & backup','Cài đặt và sao lưu'),'settings')}${learningStart().established?btn(t('Explore Atlas','Khám phá Atlas'),'atlas-tour'):''}</nav>`:`<section class="account-recovery"><h2>${t('Recover a learner','Khôi phục hồ sơ học')}</h2><p>${t('Have a backup file? Restore it here to bring back saved learners and their progress.','Chọn tệp sao lưu Atlas để khôi phục hồ sơ và tiến độ học.')}</p>${btn(t('Choose a backup file','Chọn tệp sao lưu'),'import')}</section>`)+(ui.cloudStatus.approved&&ui.cloudStatus.familyOwner?`<div class="account-family-link">${btn(t('Manage my family','Quản lý gia đình'),'family','','text-button')}</div>`:''),cloudHtml:cloudView({status:ui.cloudStatus,profile,language:language(),presentation:'inline',compact:true})})+(ui.linkConfirm&&profile?`<section class="panel link-confirm"><h2>${t('Save this learner to your account?','Lưu người học này vào tài khoản?')}</h2><p><strong>${esc(profile.name)}</strong> → <strong translate="no">${esc(ui.cloudStatus.email??ui.cloudStatus.displayName??'')}</strong></p><p>${t('Your guest progress is kept. This account will own the cloud copy. Nothing is linked until you confirm.','Tiến độ trên máy vẫn được giữ. Khi bạn xác nhận liên kết, bản lưu trực tuyến sẽ thuộc về tài khoản này.')}</p><div class="button-row">${btn(t('Save this learner','Lưu người học này'),'cloud-link-confirm','','primary')}${btn(t('Cancel','Hủy'),'cloud-link-cancel')}</div></section>`:'');}
async function cloudStatusChanged(s){
 const previous=ui.cloudStatus.uid;ui.cloudStatus=s;
 if(!store||!pack)return;
 if(profile?.cloudOwnerUid&&profile.cloudOwnerUid!==s.uid){familyStudy=null;++refreshGeneration;academic={};courseState=null;ui.briefStep=null;profile=null;events=[];progress=journeyProgress([],pack,boards);ui.screen='account';ui.linkConfirm=false;globalThis.speechSynthesis?.cancel();}
 const next=await store.listProfiles();if(ui.cloudStatus!==s)return;
 profiles=accessibleProfiles(next,s);
 if(previous!==s.uid)ui.linkConfirm=false;
 if(s.uid&&!previous&&!profile&&!ui.entering&&ui.screen==='profiles'){
  let remembered;try{remembered=localStorage.getItem('atlas-active-profile');}catch{}
  if(profiles.some(p=>p.id===remembered&&p.cloudOwnerUid===s.uid)){await selectProfile(remembered);if(ui.cloudStatus!==s)return;}
 }
 updates.check();
 if(ui.busy)return;
 if(!previous&&!s.uid&&profile&&['home','library','journal','review'].includes(ui.screen)){
  updateHeader();
  return;
 }
 // Silent guest-session checks can complete several times during first paint.
 // Keep the scene, current tour, controls and their animations mounted.
 if(!previous&&!s.uid&&!profile&&ui.screen==='profiles'&&!ui.entering&&!profiles.length&&
    !app.querySelector('.traveler')&&app.querySelector('.entry-choices')){
  const before=app.querySelector('.entry-choices :is(.entry-account-check,.google-signin)');
  const secondary=entryAccountAction(s,language());
  if(before){
   if(secondary)before.outerHTML=secondary;
   else before.remove();
  }else if(secondary)app.querySelector('.entry-choices').insertAdjacentHTML('beforeend',secondary);
  updateHeader();
  return;
 }
 renderBackground();
}
function currentActivity(){return content().activities.get(ui.activity);}
function nextStudy(){
 if(learningStart().readerReady){const pick=pathModule?.pathSuggestion(events,profile.journey.region,pathHistory(),language());if(pick)return pick;}
 return dailySuggestion({events,progress,readerReady:learningStart().readerReady,level:profile.journey.region,quick:savedQuick(events,content().activities),language:language(),course:courseModule});
}
// History retains its identity until a commit, import or learner switch.
let logCache;
function myStudyLog(){
 const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
 if(logCache?.events!==events||logCache.zone!==zone||logCache.units!==pathModule?.units){
  const units=pathModule?.units;
  logCache={events,zone,units,value:studyLog(events,{...content(),units})};
 }
 return logCache.value;
}
function dayJournal(){
 const goal=learningGoal(events,learningStart().readerReady);
 return weekView(myStudyLog(),goal.weekly,language(),place?.day,goal.trackTime);
}
function chooseStudyDate(el){
 const today=localDay(),current=place.day??today,action=el.dataset.action;
 const value=Number(el.dataset.value);
 const day=action==='study-today'?today:action==='study-week'?shiftDay(current,value):value;
 if(!Number.isFinite(day)||day>today)return;
 place.day=day===today?null:day;
 const root=app.querySelector('[data-day-journal]');
 root.innerHTML=dayJournal();
 const arrow=action==='study-week'&&root.querySelector('[data-action="study-week"][data-value="'+value+'"]:enabled');
 (arrow||root.querySelector('[aria-pressed="true"]')).focus({preventScroll:true});
}
function homePlan(owner=profile?.id){
 if(!profile||profile.id!==owner||ui.screen!=='home')return '';
 const goal=learningGoal(events,learningStart().readerReady),reminder=loadReminder(profile.id);
 if(!goal.experience&&goal.direction!=='exam'&&!reminder)return '';
 const week=studyWeek(myStudyLog());
 const due=week&&dueReminder(reminder,week,goal.weekly);
 return planLine(goal,week,language())+(due?'<div class="plan-reminder"><span>'+t('Time for your practice','Đến giờ học rồi')+'</span>'+btn(t('Dismiss for today','Ẩn hôm nay'),'reminder-dismiss','','text-button')+'</div>':'');
}
let stopPlan;
function homeScreen(){
 const readerReady=learningStart().readerReady,suggestion=nextStudy();
 const planHtml='<div data-home-plan aria-live="polite">'+homePlan()+'</div>';
 const assignment=childAssignmentView(familyAssignment(profile,events,{words:littleWords,course:courseModule,studio:studioEvidenceModule}),language());
 const todayHtml=todayView(myStudyLog(),timingOwner===profile.id,language());
 return homeView({language:language(),name:profile.name,readerReady,suggestion,assignment,planHtml,todayHtml});
}
let familyStudy=null;
function myChildren(){return guardianChildren(profile,profiles,ui.cloudStatus);}
async function openGuardian(childId){
 const owner=profile?.id;
 if(!owner||profile.kind!=='independent')return;
 const child=myChildren().find(p=>p.id===childId)??(!childId?myChildren()[0]:null);
 if(childId&&!child)return;
 familyStudy=null;
 if(child){
  const history=await store.getEvents(child.id);
  const cutoff=new Date();cutoff.setHours(0,0,0,0);cutoff.setDate(cutoff.getDate()-6);
  const week=history.filter(e=>Date.parse(e.at)>=cutoff.getTime());
  const complete=await loadEvidenceModules(history);
  if(profile?.id!==owner||!myChildren().some(p=>p.id===child.id))return;
  const weekProgress=journeyProgress(week,pack,boards);
  const start=initialLearningState(child,history,{pack,activities:content().activities,placementItems,assess});
  const names=new Set();
  for(const e of week){
   if(e.kind!=='mission'||e.payload?.experience!=='little-play-v1')continue;
   const round=restoreLittleSession(e.payload.session,littleWords);
   for(const id of round?.found??[])names.add(littleWords.find(w=>w.id===id)?.word.en??id);
  }
  familyStudy={owner,selected:child.id,history,week,weekProgress,ready:start.readerReady,roundWords:[...names],complete};
 }
 await navigate('guardian');
}
function guardianScreen(){
 const children=myChildren(),saved=familyStudy?.owner===profile?.id&&children.some(c=>c.id===familyStudy?.selected)?familyStudy:null;
 const child=children.find(c=>c.id===saved?.selected);
 const report=saved&&learningEvidence({events:saved.week,progress:saved.weekProgress,activities:content().activities,course:courseModule,academic:academicModule,checks:checkModule,studio:studioEvidenceModule,language:language()});
 return (saved?.complete===false?offlineEvidenceNote():'')+guardianView({children,selected:child?.id,report,ready:saved?.ready,language:language(),roundWords:saved?.roundWords,
  assignment:child&&familyAssignment(child,saved.history,{words:littleWords,course:courseModule,studio:studioEvidenceModule})});
}
async function setFamilyTask(task){
 const saved=familyStudy,owner=profile?.id;
 if(ui.screen!=='guardian'||!owner||saved?.owner!==owner)return;
 const current=accessibleProfiles(await store.listProfiles(),ui.cloudStatus);
 const guardian=current.find(p=>p.id===owner),child=guardianChildren(guardian,current,ui.cloudStatus).find(p=>p.id===saved.selected);
 if(profile?.id!==owner||!child||task!=='clear'&&!assignmentTask(task,saved.ready))return;
 await store.appendEvent(child.id,newEvent('mission',{experience:'family-assignment-v1',guardian:owner,task}));
 if(owner===profile?.id)await openGuardian(child.id);
}
function familyScreen(){if(!ui.cloudStatus.approved||!ui.cloudStatus.familyOwner)return `<section class="panel"><h1>${t('Family access','Quyền gia đình')}</h1><p>${t('Sign in with the family owner’s account to manage invitations.','Đăng nhập bằng tài khoản của người quản lý gia đình để xem và quản lý lời mời.')}</p>${btn(t('Back to account','Về tài khoản'),'account')}</section>`;return `<section class="family-page">${btn('← '+t('Account','Tài khoản'),'account','','back-link')}<h1>${t('Your family','Gia đình của bạn')}</h1>${cloudView({status:ui.cloudStatus,language:language(),presentation:'inline',section:'family'})}</section>`;}
function practiceTitle(type){
 const titles={
  choice:['Read and choose','Đọc và chọn đáp án'],
  gap:['Fill in the gap','Điền từ còn thiếu'],
  match:['Match each pair','Ghép các cặp phù hợp'],
  order:['Put the pieces in order','Sắp xếp các cụm từ'],
  writing:['Write a short response','Viết câu trả lời ngắn']
 };
 return t(...titles[type]);
}
function quickScreen(){
 const q=ui.quick;
 if(!q)return homeScreen();
 if(q.index>=q.ids.length)return `<section class="quick-session quick-finish" data-quick-complete><span class="finish-star" aria-hidden="true">✦</span>
 <h1>${t('Practice complete','Bạn đã luyện xong!')}</h1><p>${t('Your five responses are saved.','Đã lưu câu trả lời của bạn cho cả năm câu.')}</p>
 <div class="button-row">${btn(t('Another five','Thêm năm câu'),'quick-start','','primary')}${btn(t('Choose something else','Chọn hoạt động khác'),'home')}${btn(t('Revisit mistakes','Ôn câu cần luyện'),'review')}</div></section>`;
 const a=currentActivity();
 return `<section class="quick-session" data-quick-activity="${a.id}">
 <div class="quick-heading">${btn('← '+t('Home','Trang chủ'),'home','','back-link')}
 <span>${a.level} · ${t('Question','Câu')} ${q.index+1}/${q.ids.length}</span></div>
 <div class="quick-track" aria-hidden="true">${q.ids.map((_,i)=>`<i class="${i===q.index?'current':i<q.index?'done':''}"></i>`).join('')}</div>
 <h1>${practiceTitle(a.type)}</h1>${responseWorkspace(a,'serious')}</section>`;
}
async function openQuick(){if(!learningStart().readerReady){await navigate('entry');return;}await saveDraft();ui.quick=savedQuick(events,content().activities);if(!ui.quick||ui.quick.index>=5){ui.quick={sessionId:crypto.randomUUID(),ids:quickActivities(pack,progress,profile.journey.region),index:0};await append('mission',{experience:'quick-practice-v1',...ui.quick});}prepareQuick();ui.screen='quick';render(true);}
function prepareQuick(){const a=content().activities.get(ui.quick.ids[ui.quick.index]);if(!a)return;ui.mission=a.missionId;ui.review=false;ui.stage='activity';initActivity(a);const prior=[...events].reverse().find(e=>e.kind==='attempt'&&e.payload?.quickSessionId===ui.quick.sessionId&&e.payload.quickIndex===ui.quick.index);if(prior){ui.answer=prior.payload.answer;ui.supported=prior.payload.supported;ui.feedback=assess(a,ui.answer);}}
function littleSaved(){const matches=events.filter(e=>e.kind==='mission'&&e.payload?.experience==='little-play-v1').sort((a,b)=>b.at.localeCompare(a.at)||b.id.localeCompare(a.id));for(const e of matches){try{const value=restoreLittleSession(e.payload.session,littleWords);if(value)return value;}catch{}}return null;}
let pictureLibrary;
function littleScreen(){
 if(ui.pictureStory?.owner===profile.id&&pictureLibrary)return pictureLibrary.pictureBookView(ui.pictureStory,events,t);
 return littlePlayView({words:littleWords,topicOffset:ui.littleTopic??0,session:ui.little??null,language:language(),audioAvailable:'speechSynthesis'in window&&!ui.littleVoiceFailed});}
async function handleLittle(name,value){
 const previous=ui.little;
 if(name==='little-books'||name.startsWith('little-book-')){
  const owner=profile.id;
  pictureLibrary??=await loadSection(()=>import('./picture-library-view.js'));
  if(owner!==profile?.id||ui.screen!=='little')return;
  const next=await pictureLibrary.turnPictureBook(name,value,ui.pictureStory,events,payload=>append('mission',payload));
  if(owner===profile?.id&&ui.screen==='little'&&next){ui.pictureStory={...next,owner};render(true);}
  return;
 }
 if(name==='little-open'){await saveDraft();ui.pictureStory=null;ui.little=littleSaved();ui.screen='little';render(true);return;}
 if(name==='little-menu'){ui.pictureStory=null;ui.little=null;render(true);return;}
 if(name==='little-start'||name==='little-restart'){ui.little=createLittleSession(littleWords,{mode:name==='little-start'?value:ui.little?.mode??'explore',offset:name==='little-restart'?(ui.little?.offset??0)+4:(ui.littleTopic??0)});}
 else if(name==='little-listen'||name==='little-sentence'){const word=littleCurrent(ui.little,littleWords);if(word){ui.little=littleAction(ui.little,{type:'listen'},littleWords);try{await append('mission',{experience:'little-play-v1',session:ui.little});}catch(error){ui.little=previous;throw error;}render();try{speakText(name==='little-sentence'?word.example.en:playSpeech(ui.little,littleWords));}catch{ui.littleVoiceFailed=true;render();}}return;}
 else {
  const type={'little-pick':'pick','little-next':'next','little-hide':'hide','little-peek':'peek'}[name];
  if(!type||!ui.little)return;
  ui.little=littleAction(ui.little,{type,value},littleWords);
 }
 try{await append('mission',{experience:'little-play-v1',session:ui.little});}catch(error){ui.little=previous;throw error;}
 const discovery=['missing','count'].includes(ui.little.mode);
 if(!discovery&&(name==='little-pick'||(name==='little-next'&&previous?.mode==='explore')))await rememberGuide('picture-'+ui.little.mode);
 render(name==='little-start'||name==='little-restart'||name==='little-next');
 if(discovery){
  if(ui.little.feedback==='found')app.querySelector('.little-next')?.focus();
  else if(name==='little-hide')app.querySelector('.play-picks button')?.focus();
  else if(name==='little-peek')app.querySelector('[data-action="little-hide"]')?.focus();
 }
}
function currentMission(){return content().missions.get(ui.mission);}
function setActive(id){try{localStorage.setItem('atlas-active-profile',id??'');}catch{/* IDB is authoritative; this shortcut is optional. */}}
function errorMessage(error){
 if(error?.code==='BACKUP_ACCOUNT')return t('Sign in with the account that owns the learners in this backup, then restore the file again. Your saved work is safe.','Hãy đăng nhập bằng tài khoản đã lưu các hồ sơ trong tệp này, rồi chọn lại tệp sao lưu. Tiến độ hiện có vẫn được giữ nguyên.');
 if(error?.code?.startsWith('cloud/')||error?.code?.startsWith('auth/')||['permission-denied','unavailable','unauthenticated','deadline-exceeded','resource-exhausted','failed-precondition'].includes(error?.code?.replace(/^firestore\//,'')))return cloudErrorMessage(error,language());
 const messages={STORAGE_QUOTA:['This device is out of storage. Your saved progress is safe. Export a backup and free some space before trying again.','Máy đã hết chỗ lưu. Tiến độ đã lưu vẫn còn. Hãy tải bản sao lưu, dọn bớt dung lượng rồi thử lại.'],STORAGE_UNAVAILABLE:['This browser cannot save your journey. Check its storage or private-browsing settings, then try again.','Trình duyệt chưa lưu được tiến độ. Hãy kiểm tra quyền lưu dữ liệu hoặc thoát chế độ duyệt web riêng tư rồi thử lại.'],STORAGE_FAILED:['Your progress could not be saved. Keep this page open and try again; export a backup if possible.','Chưa lưu được tiến độ. Hãy giữ trang này mở và thử lại. Nếu có thể, hãy tải bản sao lưu.']};
 if(messages[error?.code])return t(...messages[error.code]);
 if(error?.code==='BACKUP_JSON')return t('This backup could not be read. Choose an original Atlas JSON backup; your existing journey has not changed.','Chưa đọc được tệp. Hãy chọn tệp sao lưu JSON gốc bạn đã tải từ Atlas. Dữ liệu hiện có vẫn được giữ nguyên.');
 if(error?.code==='SECTION_VERSION'||(error?.code==='SECTION_NETWORK'&&ui.updateReady))return t('Close all Atlas tabs and reopen the site to use the latest version. If this keeps happening, try an updated browser.','Đóng các thẻ Atlas rồi mở lại trang để dùng bản mới. Nếu vẫn gặp lỗi, hãy thử cập nhật trình duyệt.');
 if(error?.code==='SECTION_NETWORK')return navigator.onLine?
  t('The download was interrupted. Try again. If it still fails, close all Atlas tabs and reopen the site.','Chưa tải xong nội dung. Bạn thử mở lại mục này nhé. Nếu vẫn gặp lỗi, đóng các thẻ Atlas rồi mở lại trang.'):
  t('You’re offline. Reconnect and try again, or go back to choose a downloaded lesson.','Bạn đang ngoại tuyến. Kết nối lại rồi thử lại hoặc quay lại chọn bài đã tải.');
 if(error instanceof SyntaxError||error?.message?.includes('dynamically imported module'))return t('This section could not load. Reconnect and try again, or use a downloaded collection.','Chưa mở được mục này. Kiểm tra kết nối mạng rồi thử lại hoặc chọn bộ bài đã tải về.');
 return error?.message??String(error);
}

function applyJourney({profiles:visible,profile:learner,events:history}){
 const preferencesChanged=JSON.stringify(profile?.settings)!==JSON.stringify(learner?.settings);
 profiles=visible;
 if(profile&&!learner)ui.screen='profiles';
 profile=learner;
 if(events===history&&progress){
  // A review can become due even without any new history.
  progress.due=dueRecords(progress.records);
 }else{
  events=history;
  progress=journeyProgress(events,pack,boards);
 }
 if(preferencesChanged)setPreferences();
 timingOwner=profile&&learningGoal(events,true).trackTime?profile.id:null;
}
async function refresh(){
 const generation=++refreshGeneration,id=profile?.id??null,uid=ui.cloudStatus.uid;
 const next=await store.readJourney(id,uid);
 if(generation!==refreshGeneration||uid!==ui.cloudStatus.uid||(profile?.id??null)!==id||
    (next.profile&&profile&&next.profile.revision<profile.revision))return;
 applyJourney(next);
}
let requestedShelf=takeSection();
async function selectProfile(id){contextState=null;pathState=null;familyStudy=null;checkSession=null;checkDraftValue='';ui.noteId=null;ui.noteLimit=12;ui.noteFilter='all';ui.noteQuery='';academic={};courseState=null;ui.littleTopic=0;ui.briefStep=null;ui.linkConfirm=false;ui.error='';ui.errorSource=null;ui.notice='';globalThis.speechSynthesis?.cancel();const generation=++refreshGeneration,uid=ui.cloudStatus.uid;
 const next=await store.readJourney(id,uid);
 if(generation!==refreshGeneration||uid!==ui.cloudStatus.uid||!next.profile)throw new Error(t('Sign in to the account that owns this learner.','Hãy đăng nhập bằng tài khoản đã liên kết với hồ sơ này.'));
 applyJourney(next);
 setActive(id);ui.workshopProfile=null;ui.screen='home';ui.mission=null;ui.activity=null;ui.guideReplay=null;ui.guideCelebrate=null;ui.entryManual=false;
 if(profile?.id===id&&events.some(e=>typeof e.payload?.experience==='string'&&e.payload.experience.startsWith('course-'))){
  try{courseModule??=await import('./course.js');}catch{} // The core is still usable offline.
 }
 if(profile?.id===id&&profile.kind==='dependent'&&events.some(e=>e.payload?.experience==='studio-dialogue-v1')){
  try{studioEvidenceModule??=await import('./studio-practice.js');}catch{}
 }
 if(profile?.id!==id)return;
 ui.evidenceIncomplete=false;
 await preparePlan();
 if(profile?.id!==id)return;
 ui.screen=learningDestination('home',learningStart());
 const request=requestedShelf;requestedShelf=null;
 if(request?.owner===id&&learningStart().readerReady&&ui.screen==='home'){
  try{
   await action(request.shelf.action,{dataset:request.shelf});
  }catch(error){
   if(profile?.id===id){ui.screen='library';ui.notice=errorMessage(error);}
  }
 }
}
async function preparePlan(){
 const goal=learningGoal(events,learningStart().readerReady);
 const paths=events.some(e=>['path-plan-v1','path-answer-v1'].includes(e.payload?.experience));
 // Independent packs start in parallel. Keep the offline fallbacks per pack.
 const pending=[];
 if(paths&&!pathModule)pending.push(import('./path-session.js').then(m=>{pathModule=m;}).catch(()=>{}));
 if(paths&&events.some(e=>e.payload?.experience==='academic-practice-v1'))pending.push(loadEvidenceModules(events));
 if(goal.direction==='everyday'&&!courseModule)pending.push(import('./course.js').then(m=>{courseModule=m;}).catch(()=>{}));
 await Promise.all(pending);
}
function setPreferences(){qualityCleanup();document.documentElement.lang=language();const skip=document.querySelector('.skip-link');if(skip)skip.textContent=t('Skip to content','Đến nội dung chính');if(profile)qualityCleanup=applyQuality(profile.settings);}
async function changeGuidance(value){
 if(!['en','vi'].includes(value))return;
 await saveDraft();
 if(profile)profile=await store.updateProfile(profile.id,{settings:{language:value}});
 guidanceLanguage=writeGuidance(value);setPreferences();if(ui.error&&ui.errorSource)ui.error=errorMessage(ui.errorSource);
 // An explicit header-language action can scroll away from a guided task.
 // Rejoin that task once; background redraws retain the existing scroll key.
 if(app.querySelector('.coach-popover'))ui.guideScrollKey=null;
 render();
}

async function append(kind,payload){await store.appendEvent(profile.id,newEvent(kind,payload));ui.lastSaved=new Date();await refresh();}
function workshopState(){return deriveWorkshop(events,workshopBriefs);}
function workshopSpace(){
 const state=workshopState();
 if(ui.workshopProfile!==profile.id){ui.workshopProfile=profile.id;ui.workshopSpace=null;ui.workshopSelected=null;ui.workshopFeedback=null;}
 if(!ui.workshopSpace)ui.workshopSpace=!learningStart().readerReady?'free':state.lastSpace??(profile.settings.mode==='kids'?'free':startingBrief(workshopBriefs,profile.journey.region,state.completed).id);
 return ui.workshopSpace;
}
function workshopScreen(){
 const space=workshopSpace(),state=workshopState(),brief=workshopBriefs.find(b=>b.id===space),placement=state.layouts[space]??{};
 return workshopView({language:language(),mode:profile.settings.mode,brief,placement,selected:ui.workshopSelected,feedback:ui.workshopFeedback,finished:fulfillsBrief(placement,brief),free:space==='free',completedCount:state.completed.size,availableBriefs:workshopBriefs.length,index:workshopBriefs.indexOf(brief),help:ui.workshopHelp===space,settled:true,firstPlay:!events.some(e=>e.kind==='mission'&&e.payload?.experience==='workshop-layout-v1'&&e.payload.operation==='place')});
}
async function workshopAction(name,value){
 const space=workshopSpace(),state=workshopState(),brief=workshopBriefs.find(b=>b.id===space),placement=state.layouts[space]??{};
 if(name==='workshop-revisit'){
  if(!workshopBriefs.some(b=>b.id===value))return;ui.workshopSpace=value;ui.workshopSelected=null;ui.workshopHelp=null;ui.workshopFeedback=null;
  if(Object.keys(state.layouts[value]??{}).length)await append('mission',{experience:'workshop-layout-v1',space:value,placement:{},operation:'reset'});
  await navigate('workshop');return;
 }
 if(name==='workshop-select'){
  if(!WORKSHOP_PROPS.includes(value))return;
  ui.workshopSelected=ui.workshopSelected===value?null:value;
  ui.workshopFeedback=null;
  render();
  if(ui.workshopSelected&&profile.settings.sound&&'speechSynthesis' in window)speakText(value);
  return;
 }
 if(name==='workshop-listen'){if(brief){await append('mission',{experience:'workshop-help-v1',briefId:brief.id});speakText(brief.request);}return;}
 if(name==='workshop-help'){if(brief){await append('mission',{experience:'workshop-help-v1',briefId:brief.id});ui.workshopHelp=ui.workshopHelp===space?null:space;render();}return;}
 if(['workshop-free','workshop-request','workshop-next'].includes(name)){
  if(name==='workshop-free')ui.workshopSpace='free';
  else if(name==='workshop-request')ui.workshopSpace=startingBrief(workshopBriefs,profile.journey.region,state.completed).id;
  else {const index=workshopBriefs.findIndex(b=>b.id===space);ui.workshopSpace=workshopBriefs[(index+1)%workshopBriefs.length].id;
   if(state.completed.has(ui.workshopSpace))await append('mission',{experience:'workshop-layout-v1',space:ui.workshopSpace,placement:{},operation:'reset'});
  }
  ui.workshopSelected=null;ui.workshopFeedback=null;ui.workshopHelp=null;render(true);return;
 }
 let next,operation;
 if(name==='workshop-place'){
  if(!ui.workshopSelected){
   ui.workshopFeedback='pick-first';render();
   app.querySelector('[data-action="workshop-select"]')?.focus();return;
  }
  if(!WORKSHOP_SLOTS.includes(value))return;
  next=placeToy(placement,ui.workshopSelected,value);operation='place';
 }else if(name==='workshop-remove'){
  if(!WORKSHOP_SLOTS.includes(value)||!placement[value])return;
  next={...placement};delete next[value];operation='remove';
 }else if(name==='workshop-reset'){if(!Object.keys(placement).length)return;next={};operation='reset';}
 else return;
 if(JSON.stringify(next)===JSON.stringify(placement)){
  ui.workshopSelected=null;
  ui.workshopFeedback='saved';
  render();
  return;
 }
 const prop=ui.workshopSelected;
 await append('mission',{experience:'workshop-layout-v1',space,placement:next,operation,...(operation==='place'?{prop,slot:value}:operation==='remove'?{slot:value}:{})});
 ui.workshopFeedback=operation==='place'?placementFeedback(brief,next,prop,value):'saved';ui.workshopSelected=null;if(operation==='place')await rememberGuide('workshop');render();
 if(operation==='place'){
  const nextButton=app.querySelector('[data-action="workshop-next"]');
  if(nextButton)nextButton.focus({preventScroll:true});
  else app.querySelector(`[data-action="workshop-select"][data-value="${prop}"]`)?.focus({preventScroll:true});
  app.querySelector('.workshop-result')?.scrollIntoView({block:'nearest',behavior:'instant'});
 }
 if(operation==='remove')app.querySelector(`[data-action="workshop-place"][data-value="${value}"]`)?.focus({preventScroll:true});
}
function courseInteraction(s,origin){
 const active=()=>courseState===s&&profile?.id===s.owner&&ui.screen===origin;
 return {state:s,events,active,speak:speakText,save:async payload=>{
  if(!active())return;
  await store.appendEvent(s.owner,newEvent('mission',payload));await refresh();
 }};
}
function renderCourseInteraction(result){
 if(result?.render===false)return;
 render(Boolean(result?.move));
 if(!result?.focus)return;
 const target=app.querySelector(result.focus);
 if(!target)return;
 if(Number.isFinite(result.returnTop)){
  target.focus({preventScroll:true});
  const top=Math.max(0,Math.min(result.returnTop,innerHeight-target.offsetHeight));
  window.scrollBy({top:target.getBoundingClientRect().top-top,behavior:'instant'});
 }else if(target.matches('.reading-gloss')){
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest',behavior:'instant'});
 }else target.focus({preventScroll:!result.scroll});
}
async function saveCourseDraft(){
 const s=courseState,owner=profile?.id;
 if(s?.owner!==owner||!owner)return;
 const payload=courseModule?.courseDraftPayload(s);
 if(!payload||!payload.answers.some(Boolean)&&!payload.supported)return;
 const key=JSON.stringify(payload);
 if(s.draftKey===key)return;
 const event=newEvent('draft',payload);
 const write=draftSave.catch(()=>{}).then(()=>store.appendEvent(owner,event));
 draftSave=write;await write;
 if(courseState===s&&profile?.id===owner){s.draftKey=key;ui.lastSaved=new Date();await refresh();}
}
async function saveDraft(){
 if(ui.screen==='paths'&&pathState?.study&&pathState.owner===profile?.id&&pathState.dirty){
  const s=pathState,owner=s.owner,data=pathModule.bookDraft(s);
  if(!data)return;
  const event=newEvent('draft',data);
  const operation=draftSave.catch(()=>{}).then(()=>store.appendEvent(owner,event));
  draftSave=operation;await operation;
  if(profile?.id===owner&&pathState===s){
   if(s.typed===data.typed)s.dirty=false;
   await refresh();
  }
  return;
 }
 if(ui.screen==='paths'&&pathState?.owner===profile?.id&&pathState?.round&&pathState.dirty){
  const s=pathState,owner=s.owner;
  const data=pathModule.drillDraft(s);
  if(!data)return;
  const key=JSON.stringify(data);
  if(s.savedKey===key)return;
  const event=newEvent('draft',data);
  const operation=draftSave.catch(()=>{}).then(()=>store.appendEvent(owner,event));
  draftSave=operation;await operation;
  if(profile?.id===owner&&pathState===s){
   s.savedKey=key;
   if(s.typed===data.typed)s.dirty=false;
   await refresh();
  }
  return;
 }
 if(ui.screen==='workshops')return saveContextDraft();
 if(ui.screen==='course')return saveCourseDraft();
 if(ui.screen==='studio')return saveStudioDraft();
 if(ui.screen==='academic')return saveExamDraft();
 if(ui.screen==='checks'&&checkSession&&profile){
  const form=app.querySelector('[data-form="personal-check"]');
  if(!form)return;
  const answers=[0,1,2].map(i=>String(new FormData(form).get('q'+i)??''));
  const key=JSON.stringify([profile.id,checkSession,answers]);
  const row=checkModule.checkHistory(events).sessions.get(checkSession);
  if(!row||row.done||key===checkDraftValue||!answers.some(Boolean))return;
  const payload={experience:'personal-check-draft-v1',activityId:'personal-check:'+checkSession,form:row.form.id,session:checkSession,answers};
  await append('draft',payload);checkDraftValue=key;return;
 }
 if(!['mission','quick'].includes(ui.screen)||ui.stage!=='activity'||!ui.activity||ui.feedback||ui.submitting||!profile)return;
 const a=currentActivity();if(!a)return;
 const value=JSON.stringify({answer:ui.answer,supported:ui.supported});if(value===ui.draftKey||(ui.answer===null&&!ui.supported))return;
 const profileId=profile.id,activityId=a.id,event=newEvent('draft',{activityId,missionId:ui.mission,answer:ui.answer,supported:ui.supported});
 const operation=draftSave.catch(()=>{}).then(()=>store.appendEvent(profileId,event));draftSave=operation;await operation;
 if(profile?.id===profileId&&ui.activity===activityId){ui.draftKey=value;ui.lastSaved=new Date();await refresh();}
}
function draftStatus(){const el=app.querySelector('.draft-status');if(!el||!['mission','quick'].includes(ui.screen)||ui.stage!=='activity')return;const saved=ui.feedback||JSON.stringify({answer:ui.answer,supported:ui.supported})===ui.draftKey;const message=saved?t('Saved on this device','Đã lưu trên thiết bị'):t('Draft not yet saved…','Bản nháp chưa lưu…');if(el.textContent!==message)el.textContent=message;}
function queueDraft(){clearTimeout(draftTimer);draftStatus();draftTimer=setTimeout(()=>{if(!ui.busy&&!ui.submitting)saveDraft().then(draftStatus).catch(reportError);},1500);}
async function navigate(screen,notice=''){await saveDraft();
 if(profile&&['home','journal','review'].includes(screen)){
  const owner=profile.id;
  studyMeter.enter(null);
  if(timingOwner===owner){await timeWrite;await refresh();}
  if(profile?.id!==owner)return;
 }
 if(screen==='home'&&profile){const owner=profile.id;await preparePlan();if(profile?.id!==owner)return;}
 if(['journal','review'].includes(screen)){const owner=profile?.id;const complete=await loadEvidenceModules(events);if(profile?.id!==owner)return;ui.evidenceIncomplete=!complete;ui.noteId=null;ui.noteLimit=12;}
 globalThis.speechSynthesis?.cancel();ui.screen=learningDestination(screen==='atlas'?'workshop':screen,learningStart());ui.guideReplay=null;ui.guideCelebrate=null;ui.error='';ui.notice=notice;ui.feedback=null;ui.showModel=false;render(true);}
function initActivity(a){
 globalThis.speechSynthesis?.cancel();
 ui.activity=a.id;ui.feedback=null;ui.guideCelebrate=null;ui.guideOrderFor=null;ui.showModel=false;ui.supported=false;ui.practiceHelp=false;ui.practiceTerm=null;ui.practiceHint=false;
 const draft=ui.review?null:progress.drafts[a.id];
 ui.answer=structuredClone(draft?.answer)??(a.type==='order'?shuffle(a.tokens.map(x=>x.id),a.id):a.type==='match'?{}:a.type==='writing'?{text:'',checks:[]}:null);
 // Resuming a stored response is useful practice, but is not fresh retrieval.
 ui.supported=Boolean(draft)||events.some(e=>e.kind==='support'&&e.payload?.activityId===a.id&&e.at.slice(0,10)===new Date().toISOString().slice(0,10));ui.draftKey=JSON.stringify({answer:ui.answer,supported:ui.supported});
}
// Stable non-answer ordering: different across activities, safe across re-renders.
function shuffle(values,seed){
 const out=[...values];let n=[...seed].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,19);
 for(let i=out.length-1;i>0;i--){n=(n*1664525+1013904223)>>>0;const j=n%(i+1);[out[i],out[j]]=[out[j],out[i]];}
 if(out.length>1&&out.every((v,i)=>v===values[i]))out.push(out.shift());return out;
}
async function beginMission(id,reviewActivity=null,study=false){
 ui.studySession=study;
 if(!learningStart().readerReady){await navigate('entry');return;}await saveDraft();const mission=content().missions.get(id);if(!mission)throw new Error('Expedition unavailable');
 const item=availableMissions(pack,mission.level,progress).find(m=>m.mission.id===id);if(!study&&!reviewActivity&&!item.unlocked)throw new Error(t('Complete the preceding expedition first.','Hãy hoàn thành chuyến khám phá trước.'));
 ui.notice='';ui.error='';
 ui.screen='mission';ui.mission=id;ui.review=Boolean(reviewActivity);ui.stage=reviewActivity||study?'activity':profile.settings.mode==='kids'?'intro':profile.settings.mode==='balanced'?'world':progress.completedMissions.has(id)?'world':'activity';ui.worldQueue=[];ui.worldPlan='';ui.worldTranslation=false;ui.worldHint=false;ui.worldRoute=null;ui.worldInspected=null;initActivity(reviewActivity??nextActivity(mission,progress));render(true);
}

function currentBoard(){return boards.find(b=>b.missionId===ui.mission);}
function worldView(){const board=currentBoard();if(!board)return `<section class="panel"><h1>${t('This route is being charted.','Lộ trình đang được hoàn thiện.')}</h1>${btn(t('Read a field clue','Đọc manh mối'),'activity',`data-id="${currentMission().activities[0].id}"`,'primary')}</section>`;const saved=progress.worlds.states[board.id];return explorationView({board,state:saved?.state??createExpedition(board),commands:saved?.commands??[],mode:profile.settings.mode,language:profile.settings.language,mission:currentMission(),progress,queue:ui.worldQueue??[],planText:ui.worldPlan??'',translation:ui.worldTranslation,hint:ui.worldHint,route:ui.worldRoute,inspected:ui.worldInspected});}
async function saveWorld(commands){const board=currentBoard();replayExpedition(board,commands);await append('expedition',{boardId:board.id,commands,supported:Boolean(progress.worlds.states[board.id]?.supported||ui.worldTranslation||ui.worldHint||ui.worldRoute)});render();}
async function runWorld(added){const board=currentBoard(),prior=progress.worlds.states[board.id]?.commands??[],commands=[...prior,...added];if(commands.length>400)throw new Error(t('This route is getting long. Reset the route to explore again; earned discoveries are kept.','Lộ trình đã đủ số bước. Chọn “Làm lại lộ trình” để đi tiếp. Bạn vẫn giữ được những gì đã tìm thấy.'));await saveWorld(commands);}

// Guide filters are private to a visit. Native history stores only the opaque
// bookmark ID, never a learner's typed query.
let guideBook, helpFilter={};
async function openHelp(filter={}){
 const owner=profile?.id;
 guideBook??=await loadSection(()=>import('./user-guide.js'));
 if(owner!==profile?.id)return;
 helpFilter=filter;
 await navigate('help');
}
function helpScreen(){
 const start=profile&&learningStart();
 const back=!profile?'profiles':!start?.established?'entry':null;
 return (back?btn(t('← Back','← Quay lại'),back==='entry'?'entry-options':'profiles','','back-link'):'')+
  guideBook.userGuideView({language:language(),filter:helpFilter,readerReady:Boolean(start?.readerReady),established:Boolean(start?.established),hasProfile:Boolean(profile),dependent:profile?.kind==='dependent'});
}
function canSearch(){
 return profile&&learningStart().readerReady&&!['placement','checks','entry','onboard','little','memory'].includes(ui.screen)
  &&!(ui.screen==='academic'&&academic.set);
}
function header(){
 const navigation=profile&&learningStart().established&&!['entry','onboard','little','memory','placement'].includes(ui.screen)?`<nav class="main-nav" aria-label="${t('Main navigation','Điều hướng chính')}">${[['home',t('Home','Trang chủ')],['library',t('Study','Học')],['journal',t('Progress','Tiến bộ')],['help',t('Help','Hướng dẫn')]].map(([route,label])=>`<button type="button" data-action="${route}">${label}</button>`).join('')}</nav>`:'';
 return `<header class="masthead"><a class="wordmark" href="#" aria-label="The Unfolding Atlas" data-action="home"><img src="./assets/atlas-mark.svg" alt="" width="34" height="34"><span><span class="wordmark-prefix">The Unfolding </span><strong>Atlas</strong></span></a><span class="edition">${t('Play. Learn. Grow.','Chơi vui, học mỗi ngày.')}</span>${navigation}${navigation&&canSearch()?searchButton(t):''}<div class="guidance-switch" role="group" aria-label="${t('Interface language','Ngôn ngữ giao diện')}"><button type="button" data-action="guidance-language" data-value="en" lang="en" aria-label="EN · English" aria-pressed="${language()==='en'}"><span class="language-long">English</span><span class="language-short" aria-hidden="true">EN</span></button><button type="button" data-action="guidance-language" data-value="vi" lang="vi" aria-label="VI · Tiếng Việt" aria-pressed="${language()==='vi'}"><span class="language-long">Tiếng Việt</span><span class="language-short" aria-hidden="true">VI</span></button><span class="language-marker" aria-hidden="true"></span></div>${accountHeader({status:identityStatus(),profile,language:language()})}
 </header>`;
}

let shellHeader, shellMain;
function updateHeader(){
 const nextHeader=header();
 if(!shellMain?.isConnected){
  app.innerHTML=nextHeader+'<main id="main" tabindex="-1"></main>'+footer();
  shellMain=app.querySelector('main');
 }else if(nextHeader!==shellHeader){
  const focused=app.querySelector('.masthead :focus');
  app.querySelector('.masthead').outerHTML=nextHeader;
  if(focused){
   const controls=app.querySelectorAll('.masthead [data-action]');
   const replacement=[...controls].find(el=>el.dataset.action===focused.dataset.action&&el.dataset.value===focused.dataset.value);
   replacement?.focus({preventScroll:true});
  }
 }
 if(shellHeader!==nextHeader){
  const current=app.querySelector('.guidance-switch [aria-pressed="true"]');
  current?.append(app.querySelector('.language-marker'));
 }
 shellHeader=nextHeader;
 const navSection=ui.screen==='help'?'help':['home','workshop','little','memory','pictures','adventures'].includes(ui.screen)||ui.screen==='mission'&&!ui.studySession?'home':['library','paths','course','workshops','academic','mission','studio','quick'].includes(ui.screen)?'library':['journal','review','checks'].includes(ui.screen)?'journal':null;
 for(const link of app.querySelectorAll('.main-nav button')){
  if(link.dataset.action===navSection){if(!link.hasAttribute('aria-current'))link.setAttribute('aria-current','page');}
  else link.removeAttribute('aria-current');
 }
}
function mountScreen(markup){
 updateHeader();
 shellMain.innerHTML=markup;
 finder.bind(ui.screen==='course'&&['listening','grammar'].includes(courseState?.page));
 if(place?.screen===ui.screen&&place.tab)selectTab(document.getElementById(place.tab));
 const notice=shellMain.querySelector('.alert.notice');
 if(notice)placeNotice(notice);
}
// A connection change must not cover a choice, replace an active editor or
// move its caret. Put practice notices beside the draft status on every render.
function placeNotice(notice){
 const response=shellMain.querySelector('.practice-response');
 if(response)response.append(notice);
 else if(!notice.isConnected)shellMain.append(notice);
}
function footer(){return `<footer class="site-footer"><span>✦ The Unfolding Atlas</span></footer>`;}

function profilesScreen(){
 if(ui.entering)return entryScreen();
 let remembered;try{remembered=localStorage.getItem('atlas-active-profile');}catch{}
 const resume=profiles.find(p=>p.id===(profile?.id??remembered))??profiles[0];
 return `<section class="welcome"><div class="welcome-copy"><p class="eyebrow">${t('ENGLISH, WITH A LITTLE WONDER','HỌC TIẾNG ANH, KHÁM PHÁ ĐIỀU MỚI')}</p><h1>${t('English opens new worlds.','Khám phá tiếng Anh theo cách của bạn.')}</h1><p class="lede">${t('Play with Nim, learn everyday English, or practise for IELTS, TOEIC, TOEFL and school exams.','Chơi cùng Nim, học tiếng Anh hằng ngày hoặc luyện thi IELTS, TOEIC, TOEFL và tiếng Anh thi chuyên.')}</p>${entryChoices({status:ui.cloudStatus,resume,language:language()})}</div><figure class="welcome-world"><img class="arrival-panorama" src="./assets/atlas-scenes/harbor.webp" srcset="./assets/atlas-scenes/harbor-small.webp 600w, ./assets/atlas-scenes/harbor.webp 1080w" sizes="(max-width: 650px) 95vw, (max-width: 1280px) 48vw, 640px" width="1080" height="432" alt="${t('Nim opens a map beside the harbour.','Nim mở bản đồ bên bến cảng.')}" fetchpriority="high" decoding="async"></figure></section>
 <section class="arrival-doors"><div class="welcome-directory"><h2>${t('Where would you like to start?','Bạn muốn bắt đầu từ đâu?')}</h2><button data-action="help" class="text-button welcome-help">${t('User guide','Hướng dẫn')} →</button></div>${studyDoors(t,{arrival:true})}</section>
 <section class="returning-travelers">${profiles.length?`<h2>${t('Who’s playing today?','Hôm nay ai cùng chơi?')}</h2><div class="profile-grid">${profiles.map(p=>btn(`<span class="avatar" aria-hidden="true">${esc(p.name.slice(0,1))}</span><strong>${esc(p.name)}</strong><small>${t('Continue the journey','Tiếp tục hành trình')}</small>`,'choose-profile',`data-id="${p.id}"`,'traveler')).join('')}</div>`:''}</section>
`;

}

function entryScreen(){
 const modes=[
  ['kids','fox',t('Play with Nim','Chơi cùng Nim'),t('Listen for clues and play with pictures.','Nghe gợi ý và chơi với tranh.')],
  ['balanced','boat',t('Learn & play','Học và chơi'),t('Mix lessons with games and stories.','Xen kẽ bài học với trò chơi và truyện.')],
  ['serious','notes',t('Focus on English','Học tập trung'),t('Practise and review your answers.','Làm bài và xem lại lời giải.')]
 ];
 const family=profiles.length?`<details class="family-options">
  <summary>${t('Set up a guardian connection (optional)','Liên kết người giám hộ (tùy chọn)')}</summary>
  <label>${t('Profile type','Loại hồ sơ')}<select name="kind">
   <option value="independent">${t('Personal traveler','Hồ sơ cá nhân')}</option>
   <option value="dependent">${t('Guardian managed','Người giám hộ quản lý')}</option>
  </select></label>
  <label>${t('Guardian','Người giám hộ')}<select name="guardianId">
   <option value="">${t('Choose a guardian','Chọn người giám hộ')}</option>
   ${profiles.filter(p=>p.kind==='independent').map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}
  </select></label>
 </details>`:'';
 const cloud=ui.cloudStatus.approved?`<label class="entry-cloud-choice">
  <input type="checkbox" name="cloudSave" checked>
  <span>${t('Save this new learner to','Lưu người học mới vào')} <strong translate="no">${esc(ui.cloudStatus.email??ui.cloudStatus.displayName??'')}</strong></span>
 </label>`:'';
 return `<section class="entry-scene">
  <button class="back-link" data-action="entry-back">← ${t('Back','Quay lại')}</button>
  <img class="entry-companion" src="./assets/atlas-scenes/nim-welcome.webp" width="848" height="848" alt="">
  <div class="heading-line"><h1>${t('Hi, I’m Nim!','Chào bạn, mình là Nim!')}</h1></div>
  <form data-form="create-profile" class="traveler-form">
   <label class="entry-name" for="traveler-name">
    <span>${t('Your nickname','Biệt danh của bạn')} <span>${t('(optional)','(tùy chọn)')}</span></span>
    <input id="traveler-name" name="name" maxlength="40" autocomplete="off" placeholder="${t('Explorer','Nhà khám phá')}">
   </label>
   <fieldset class="entry-modes">
    <legend>${t('How would you like to learn?','Bạn thích học theo cách nào?')}</legend>
    ${modes.map(([id,art,title,copy])=>`<label>
     ${lessonStamp('',art)}
     <span><strong>${title}</strong><small>${copy}</small></span>
     <input type="radio" name="mode" value="${id}" ${id==='balanced'?'checked':''}>
    </label>`).join('')}
   </fieldset>
   ${family}${cloud}
   <button class="primary" type="submit" name="start" value="play">${t('Continue →','Tiếp tục →')}</button>
   <p class="local-save-note">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" width="18" height="18"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4m-5 0h10"/></svg>
    ${t('Progress is saved in this browser. Anyone using it can open your profile.','Trình duyệt này lưu tiến độ của bạn. Người dùng chung cũng có thể mở hồ sơ này.')}
   </p>
  </form>
  ${ui.showCloud?cloudView({status:ui.cloudStatus,profile:null,language:language(),presentation:'inline'}):''}
 </section>`;
}

function modeCards(){return `<div class="mode-cards">${[
 ['kids',t('Play first','Chơi để học'),t('Explore pictures and build with a grown-up.','Cùng người lớn xem tranh và xây bến cảng.')],
 ['balanced',t('Learn & play','Học và chơi'),t('Mix English practice with Nim’s adventures.','Luyện tiếng Anh qua những chuyến phiêu lưu của Nim.')],
 ['serious',t('Study first','Học tập trung'),t('Work through lessons and review your answers.','Làm bài rồi xem lại lời giải.')],
 ].map(([id,label,description])=>`<button type="button" class="mode-card ${profile.settings.mode===id?'chosen':''}" data-action="mode" data-value="${id}" ${pressed(profile.settings.mode,id)}><span class="mode-icon" aria-hidden="true">${profile.settings.mode===id?'✓':''}</span><strong>${label}</strong><span>${description}</span></button>`).join('')}</div>`;}
function onboardScreen(){return `<section class="onboard panel"><p class="onboard-progress">${t('Your traveler is ready · Step 2 of 3','Đã tạo hồ sơ · Bước 2 trong 3')}</p><p class="eyebrow">${t('YOUR ATLAS, YOUR WAY','CÁCH HỌC')}</p><h1>${t('Choose your way to explore.','Hôm nay bạn muốn học thế nào?')}</h1><p class="lede">${t('Playful, balanced or focused: choose what feels good today. Every style keeps the same discoveries and learning progress.','Chọn một cách học bên dưới. Sau này bạn có thể đổi mà vẫn giữ được tiến độ và những gì đã khám phá cùng Nim.')}</p>${modeCards()}<div class="settings-grid"><label>${t('Guidance language','Ngôn ngữ hướng dẫn')}<select data-setting="language"><option value="en"${selected(profile.settings.language,'en')}>English only</option><option value="vi"${selected(profile.settings.language,'vi')}>Tiếng Việt</option></select></label></div><details class="range-options"><summary>${t('Already know your English level? Choose a starting region.','Bạn đã biết trình độ của mình? Chọn mức bắt đầu')}</summary><div class="settings-grid"><label>${t('Starting practice range','Mức luyện tập ban đầu')}<select data-journey="region">${LEVELS.map(level=>`<option${selected(profile.journey.region,level)}>${level}</option>`).join('')}</select></label></div><p class="fineprint">${t('This is a practice choice, not a test result. You can explore another range whenever you like.','Mức này giúp bạn chọn bài vừa sức. Bạn có thể đổi bất cứ lúc nào.')}</p></details><div class="onboard-next"><div class="button-row">${btn(t('Start exploring →','Bắt đầu khám phá →'),'finish-onboard','','primary')}${btn(t('Help me find a starting point','Tìm mức học phù hợp'),'start-placement','','text-button')}</div><p class="fineprint">${t('Start with a gentle first island, or try the optional reading orientation. You can change these preferences later.','Chọn “Bắt đầu khám phá” để học ngay. Nếu chưa biết nên học ở mức nào, chọn “Tìm mức học phù hợp” để thử một bài đọc ngắn.')}</p></div></section>`;}

function atlasScreen(){const seen=events.some(e=>e.kind==='mission'&&['adventure-map-intro-v1','story-v1'].includes(e.payload?.experience));
 return adventureLibrary({brief:ui.briefStep??(seen?'closed':'invitation'),language:language(),level:profile.journey.region,missions:availableMissions(pack,profile.journey.region,progress)});}

function practiceBanner(){
 if(progress.rewards.size===pack.missions.length)return `<aside class="atlas-finale"><div class="finale-emblems">${REGIONS.map(r=>emblem(r.icon)).join('')}</div><p class="eyebrow">${t('A WORLD UNFOLDED BY YOU','THẾ GIỚI DO BẠN MỞ RA')}</p><h2>${t('The last fold opens onto a new beginning.','Bạn đã mở hết bản đồ!')}</h2><p>${t('Nim sets down the finished map. There is a place for every discovery—and room in the margins for everything you will learn next. Your journeys remain here to revisit.','Nim đã đánh dấu những nơi hai bạn từng đến. Mở nhật ký để xem lại những gì bạn đã học và chọn bài muốn ôn.')}</p>${btn(t('Open my field journal →','Mở nhật ký của mình →'),'journal','','primary')}</aside>`;
 const suggestion=suggestPractice(progress,profile.journey.region);
 if(suggestion.action==='review')return `<aside class="practice-suggestion"><p>${t('A couple of recent clues deserve another look. A short review may help.','Bạn có thể ôn lại vài câu vừa làm để nhớ lâu hơn.')}</p>${btn(t('Try targeted practice →','Luyện thêm →'),'review','','text-button')}</aside>`;
 if(suggestion.action==='region')return `<aside class="practice-suggestion"><p>${t('Your recent independent responses suggest trying a stretch expedition. This is a practice suggestion, not a level award.','Gần đây bạn đã tự trả lời đúng nhiều câu. Hãy thử một bài khó hơn nếu bạn muốn. Gợi ý này chỉ giúp bạn chọn bài luyện.')}</p>${btn(`${t('Explore','Khám phá')} ${suggestion.level} →`,'region',`data-value="${suggestion.level}"`,'text-button')}</aside>`;
 return '';
}

function activityControls(a,placement=false){
 const disabled=Boolean(ui.feedback);const attr=disabled?'disabled':'';
 if(a.type==='choice')return `<div class="choice-grid">${shuffle(a.options,a.id).map((o,i)=>`<button type="button" class="choice ${ui.answer===o.id?'chosen':''}" data-action="choose" data-value="${o.id}" ${pressed(ui.answer,o.id)} ${attr}><span class="choice-letter">${String.fromCharCode(65+i)}</span><span lang="en">${esc(o.text)}</span>${profile.settings.mode==='kids'?'<span class="choice-arrow" aria-hidden="true">✦</span>':''}</button>`).join('')}</div>`;
 if(a.type==='gap')return `<label class="answer-label">${t('Your answer','Câu trả lời')}<input id="answer-input" class="gap-input" data-answer="gap" value="${esc(ui.answer??'')}" maxlength="500" autocomplete="off" spellcheck="false" lang="en" ${attr} placeholder="${t('Type the missing word(s)…','Nhập từ còn thiếu…')}"></label>`;
 if(a.type==='order')return `<div class="order-workspace"><p class="fineprint">${t('Use the arrows to arrange the pieces. No dragging required.','Dùng các nút mũi tên để đưa từng phần lên hoặc xuống. Bạn cũng có thể sắp xếp mà không cần kéo thả.')}</p><ol class="order-list">${ui.answer.map((id,i)=>{const token=a.tokens.find(t=>t.id===id);return `<li><span class="order-number">${i+1}</span><span lang="en">${esc(token.text)}</span><div>${btn('↑','move',`data-id="${id}" data-dir="-1" ${i===0||disabled?'disabled':''} aria-label="${t('Move up','Đưa lên')}: ${esc(token.text)}"`)}${btn('↓','move',`data-id="${id}" data-dir="1" ${i===ui.answer.length-1||disabled?'disabled':''} aria-label="${t('Move down','Đưa xuống')}: ${esc(token.text)}"`)}</div></li>`;}).join('')}</ol></div>`;
 if(a.type==='match')return `<div class="match-grid">${a.pairs.map(p=>`<label class="match-row"><span lang="en">${esc(p.left)}</span><span aria-hidden="true">→</span><select data-match="${p.id}" ${attr} lang="en"><option value="">${t('Choose its connection','Chọn vế phù hợp')}</option>${shuffle(a.pairs,a.id).map(q=>`<option value="${q.id}"${selected(ui.answer?.[p.id],q.id)}>${esc(q.right)}</option>`).join('')}</select></label>`).join('')}</div>`;
 return `<label class="answer-label">${t('Your response','Bài viết của bạn')}<textarea data-answer="writing" rows="5" maxlength="5000" lang="en" ${attr} placeholder="${t('Write in English…','Viết bằng tiếng Anh…')}">${esc(ui.answer?.text??'')}</textarea></label><div class="rubric"><p><strong>${t('Self-review, not automatic scoring','Bạn tự soát bài. Atlas không chấm điểm phần viết.')}</strong></p>${a.rubric.map((r,i)=>`<label><input type="checkbox" data-check="${i}" ${ui.answer?.checks.includes(i)?'checked':''} ${attr}>${esc(loc(r))}</label>`).join('')}</div>${!placement?btn(t('Compare with one possible example','Đối chiếu với bài mẫu'),'model','','text-button'):''}${ui.showModel?`<blockquote lang="en">${esc(a.example)}</blockquote>`:''}`;
}
function feedbackView(a){
 const f=ui.feedback;if(!f)return '';
 return `<section class="feedback ${f.correct===false?'try-again':'success'}" role="status" tabindex="-1"><span class="feedback-symbol">${f.correct===false?'↻':'✦'}</span><div><h3>${f.correct===null?t('Your writing is saved','Đã lưu bài viết'):f.correct?t('That’s right!','Đúng rồi!'):t('Let’s try again','Thử lại nhé')}</h3><p>${esc(loc(a.explanation))}</p>${f.correct===false?`<p class="solution"><strong>${t('One possible answer','Đáp án tham khảo')}</strong> <span lang="en">${esc(solution(a))}</span></p>`:''}${f.correct===null?`<p class="fineprint">${t('Your writing is saved as self-reviewed practice. This does not show independently assessed writing proficiency.','Atlas đã lưu bài viết để bạn tự so sánh với bài mẫu. Phần này không tính điểm.')}</p>`:ui.supported?`<p class="fineprint">${t('You used help for this answer. Try it again later without help.','Bạn đã xem gợi ý. Lần ôn sau, hãy thử tự trả lời câu này nhé.')}</p>`:''}<div class="button-row">${f.correct===false?btn(t('Try again','Trả lời lại'),'retry','','primary'):btn(t(ui.screen==='quick'?'Next task →':ui.review?'Return to practice':'Keep exploring →',ui.screen==='quick'?'Câu tiếp theo →':ui.review?'Trở lại ôn tập':'Tiếp tục khám phá →'),'next','','primary')}${f.correct===false?btn(t('Continue and revisit later','Tiếp tục và ôn lại sau'),'next'):''}</div></div></section>`;
}

function clueScene(m,a,r,done){return `<section class="kids-clue panel"><div class="clue-illustration">${islandArt(m.level,done)}</div><div><span class="nim-avatar" aria-hidden="true">✦</span><p class="eyebrow">${t('LOOK WHAT NIM FOUND','XEM NIM TÌM ĐƯỢC GÌ')}</p><h1>${t('A little clue. A new possibility.','Đọc manh mối rồi thử sức nhé!')}</h1><p>${esc(loc(a.instruction))}</p><section class="source-card"><p lang="en">${esc(a.context)}</p></section>${btn(t('I’m ready to try →','Mình sẵn sàng thử →'),'ready','','primary')} ${btn(t('Save & return to the map','Lưu và về bản đồ'),'atlas','','text-button')}</div></section>`;}
function discoveryScene(m,r,done){return `<section class="discovery-scene panel"><div class="discovery-art">${islandArt(m.level,done)}</div><p class="eyebrow">${t('THE WORLD OPENS A LITTLE MORE','CÙNG NIM KHÁM PHÁ')}</p><h1>${done===5?t('The field clues are connected.','Bạn đã hoàn thành cả năm chặng!'):t('One more piece found its place.','Bạn vừa tìm thêm một mảnh ghép!')}</h1><p class="lede">${done===5?t('Your place is restored. Bring your discovery home.','Cùng Nim xem bạn vừa khám phá được gì nhé.'):t(`${done} of 5 connections restored. Nim is keeping your discoveries safe.`,`${done} trong 5 chặng đã xong. Cùng Nim tìm manh mối tiếp theo nhé.`)}</p><div class="discovery-pieces" aria-label="${done}/5">${m.activities.map(a=>`<span class="${progress.records[a.id]?.completed?'found':''}">${emblem(r.icon)}</span>`).join('')}</div>${btn(done===5?t('See my discovery →','Xem khám phá của mình →'):t('Follow the next clue →','Xem manh mối tiếp theo →'),'trail-next','','primary')}</section>`;}


function responseWorkspace(a,mode){
 const focused=ui.screen==='quick'||ui.studySession;
 const header=ui.screen==='quick'?'':`<div class="activity-top"><span class="activity-kind">${esc(ui.studySession?practiceTitle(a.type):adventureStep(a,language()))}</span>
  ${btn(ui.studySession?t('Back to lessons','Về bài học'):t('Back to this place','Về bản đồ'),ui.studySession?'library':'world','','text-button')}</div>`;
 const help=practiceSupportView({support:practiceSupport(pack,a.id),language:language(),open:ui.practiceHelp,index:ui.practiceTerm,hint:ui.practiceHint,afterResponse:Boolean(ui.feedback)});
 const checking=mode==='kids'?t('Try it ✦','Thử nào ✦'):t('Check answer','Kiểm tra');
 const actions=ui.feedback?'':`<div class="activity-actions">
  ${btn(checking,'submit','','primary')}
  ${a.type!=='writing'?btn(t('Show an answer','Xem đáp án gợi ý'),'reveal','','text-button'):''}
 </div>${ui.showModel&&a.type!=='writing'?`<div class="hint-card"><strong>${t('Supported practice','Luyện có hỗ trợ')}</strong><p lang="en">${esc(solution(a))}</p></div>`:''}`;
 return `<div class="activity-panel panel">${header}
 <div class="practice-sheet">
  <div class="practice-source">
   <p class="instruction">${esc(loc(a.instruction))}</p>
   <section class="source-card"><div class="source-title"><span>${focused?t('Read this','Đọc đoạn này'):t('Your clue','Manh mối của bạn')}</span>
   ${(profile.settings.sound||mode==='kids')?btn(t('Listen','Nghe'),'speak','','text-button'):''}</div>
   <p lang="en" translate="no">${esc(a.context)}</p></section>${help}
  </div>
  <div class="practice-response">
   <h2 class="activity-prompt" lang="en" translate="no">${esc(a.prompt)}</h2>${activityControls(a)}${actions}${feedbackView(a)}
   <p class="fineprint activity-save"><span class="draft-status" role="status">${ui.feedback?t('Response saved on this device','Đã lưu câu trả lời trên thiết bị'):t('Your draft saves automatically','Bài đang làm được lưu tự động')}</span></p>
  </div>
 </div></div>`;
}
function missionScreen(){
 const m=currentMission(),a=currentActivity(),mode=ui.studySession?'serious':profile.settings.mode,r=REGIONS.find(r=>r.level===m.level),done=m.activities.filter(a=>progress.records[a.id]?.completed).length;
 if(ui.stage==='route')return worldView();
 if(mode==='kids'&&ui.stage==='discovery')return discoveryScene(m,r,done);
 if(mode==='kids'&&ui.stage==='clue')return adventureView({mission:m,progress,mode,language:language(),activeId:a.id,workspace:`<section class="clue-preview">${btn(t("← This place","← Về nơi này"),"world","","back-link")}<span class="nim-face" aria-hidden="true">✦</span><h2>${esc(adventureStep(a,language()))}</h2><p>${esc(loc(a.instruction))}</p><section class="source-card"><p lang="en">${esc(a.context)}</p></section><div class="button-row">${btn(t('Hear the clue','Nghe manh mối'),'speak','','text-button')}${btn(t('Let’s try →','Cùng thử nhé →'),'ready','','primary')}</div><p class="fineprint">${t('A grown-up can help you read. Asking for help is always welcome.','Chỗ nào khó đọc, bạn có thể nhờ người lớn đọc cùng nhé.')}</p></section>`});
 if(!ui.studySession&&(mode!=='serious'||ui.stage==='world'||ui.stage==='intro'))return adventureView({mission:m,progress,mode,language:language(),intro:ui.stage==='intro',activeId:ui.stage==='activity'?a.id:null,workspace:ui.stage==='activity'?responseWorkspace(a,mode):''});
 return `<section class="study-session"><div class="expedition-header">${btn('← '+t('Learning path','Lộ trình học'),'library','','back-link')}<span class="chip">${m.level} · ${done}/5</span></div><h1>${esc(loc(m.title))}</h1><p>${esc(loc(m.objective))}</p><nav class="study-steps" aria-label="${t('Activities','Hoạt động')}">${m.activities.map((x,i)=>btn(`<span>${i+1}${progress.records[x.id]?.completed?' ✓':''}</span><span class="study-step-label">${esc(practiceTitle(x.type))}</span>`,'activity',`data-id="${x.id}" aria-label="${i+1}. ${esc(practiceTitle(x.type))}" ${x.id===a.id?'aria-current="step"':''}`)).join('')}</nav>${responseWorkspace(a,mode)}</section>`;
}

function workshopCollection(){
 const state=workshopState();
 return `<section class="panel workshop-collection"><h2>${t('Made with Nim','Sáng tạo cùng Nim')}</h2><p>${t('Saved creations and reading practice are separate from your study results. A completed scene is not proof of proficiency.','Atlas lưu riêng tranh bạn tạo và các lượt luyện đọc. Việc hoàn thành một bức tranh không dùng để đánh giá trình độ tiếng Anh.')}</p><div class="workshop-postcards">${workshopBriefs.filter(b=>state.completed.has(b.id)).map(b=>{const record=state.completed.get(b.id);return `<article>${creationPreview(record.placement)}<h3>${esc(loc(b.title))}</h3><p>${record.independent?t('Matched without recorded hints or corrections','Làm đúng ngay, chưa dùng gợi ý'):t('Made with practice or support','Đã hoàn thành sau khi thử lại hoặc xem gợi ý')}</p>${btn(t('Build again','Tạo lại'),'workshop-revisit',`data-value="${b.id}"`)}</article>`;}).join('')||`<p>${t('Your first creation starts with a toy and a place.','Chọn một món đồ rồi chọn chỗ đặt để bắt đầu bức tranh đầu tiên.')}</p>`}</div>${btn(t('Return to Nim','Trở lại với Nim'),'atlas','','primary')}</section>`;
}
let evidenceCache,studioEvidenceModule;
async function loadEvidenceModules(history){
 const has=experience=>history.some(e=>e.kind==='mission'&&e.payload?.experience===experience);
 const pending=[
  !courseModule&&(has('course-session-v1')||has('reading-check-v1'))?import('./course.js').then(m=>{courseModule=m;}):null,
  !academicModule&&has('academic-practice-v1')?import('./academic.js').then(m=>{academicModule=m;}):null,
  !studioEvidenceModule&&history.some(e=>['studio-dialogue-v1','studio-dictation-v1','studio-story-v1'].includes(e.payload?.experience))?import('./studio-practice.js').then(m=>{studioEvidenceModule=m;}):null,
  !checkModule&&has('personal-check-v1')?import('./check-ins.js').then(m=>{checkModule=m;}):null
 ].filter(Boolean);
 if(!pending.length)return academicModule&&has('academic-practice-v1')?academicModule.preparePapers(history,false):true;
 const loaded=await Promise.allSettled(pending);
 evidenceCache=null;
 return loaded.every(result=>result.status==='fulfilled')&&(!academicModule||await academicModule.preparePapers(history,false));
}
function offlineEvidenceNote(){
 return '<p role="status">'+t('Some learning records need their question collection to show the full summary. Reconnect or open Offline learning to download it.','Atlas cần tải bộ câu hỏi để hiện đầy đủ kết quả. Hãy kết nối lại hoặc vào “Học ngoại tuyến” để tải bộ bài đó.')+' '+btn(t('Downloads','Bài đã tải'),'offline-learning','','text-button')+'</p>';
}
function myEvidence(){
 const lang=language(),now=Date.now(),minute=Math.floor(now/60000);
 if(!evidenceCache||events!==evidenceCache.events||lang!==evidenceCache.language||minute!==evidenceCache.minute){
  evidenceCache={events,language:lang,minute,value:learningEvidence({events,log:myStudyLog(),progress,activities:content().activities,course:courseModule,academic:academicModule,checks:checkModule,studio:studioEvidenceModule,language:lang,now})};
 }
 return evidenceCache.value;
}
function progressViewState(){
 return {events,progress,content:content(),language:language(),evidence:myEvidence(),
  note:(learningStart().readerReady?btn(t('My skill map','Bản đồ kỹ năng'),'path-tab','data-value="map"','text-button'):'')+(ui.evidenceIncomplete?offlineEvidenceNote():'')};
}
function journalScreen(){
 return journalView({...progressViewState(),dayHtml:dayJournal(),missions:pack.missions,readerReady:learningStart().readerReady,
  level:profile.journey.region,creations:workshopCollection()});
}
function reviewScreen(){
 return reviewView({...progressViewState(),notebook:{opened:ui.noteId,limit:ui.noteLimit??12,filter:ui.noteFilter??'all',query:ui.noteQuery}});
}
function studioScreen(){return studioModule.roomView({state:studioState,missions:pack.missions,level:profile.journey.region,language:language(),activityId:ui.studioId,events});}
async function saveStudioDraft(){
 const s=studioState;
 if(s?.owner!==profile?.id||s?.page!=='dictation')return;
 const payload=studioModule.dictationDraft(s.dictation);
 if(!payload)return;
 const key=JSON.stringify(payload);
 if(key===s.savedDraft)return;
 const event=newEvent('draft',payload),owner=s.owner;
 const operation=draftSave.catch(()=>{}).then(()=>store.appendEvent(owner,event));
 draftSave=operation;await operation;
 if(studioState===s&&profile?.id===owner){s.savedDraft=key;await refresh();}
}
async function openStudio(page,hit){
 if(!profile||!learningStart().readerReady){await navigate('entry');return;}
 const owner=profile.id;
 await saveDraft();
 studioModule??=await loadSection(()=>import('./studio-room.js'));
 if(profile?.id!==owner)return;
 const s={owner,page};
 if(page==='conversations'&&ui.screen==='studio'&&studioState?.owner===owner&&studioState.page==='dialogue'){
  s.scenePage=studioState.scenePage;s.sceneBand=studioState.sceneBand;s.sceneQuery=studioState.sceneQuery;
 }
 if(page==='dictation')s.dictation=studioModule.openDictation(events,profile.journey.region,hit?.id);
 if(hit?.kind==='scene'){s.page='dialogue';s.dialogue=studioModule.startDialogue(hit.id,events,false);}
 if(hit?.kind==='story'){s.page='story';s.story=hit.id;}
 studioState=s;
 await navigate('studio');
}
async function studioAction(name,value){
 const s=studioState;
 if(ui.screen!=='studio'||!s||s.owner!==profile?.id)return;
 const current=()=>s===studioState&&s.owner===profile?.id&&ui.screen==='studio';
 const d=s.dictation;
 if(name==='studio-listen'){const a=currentStudioActivity();if(a)speakText(a.context);return;}
 if(name==='studio-stop'){globalThis.speechSynthesis?.cancel();return;}
 if(s.page==='conversations'&&(name==='studio-scene-band'||name==='studio-scene-page')){
  const changing=name==='studio-scene-band';
  if(changing){s.sceneBand=value;s.scenePage=0;}else s.scenePage=Number(value);
  render();
  app.querySelector(changing?'[data-scene-filter]':'.scene-choice')?.focus();
  return;
 }
 if(name==='studio-scenario'||name==='studio-replay'){
  const next=studioModule.startDialogue(value,events,name==='studio-replay');
  if(next){s.page='dialogue';s.dialogue=next;globalThis.speechSynthesis?.cancel();render(true);}
  return;
 }
 if(name==='studio-say'&&s.page==='dialogue'){speakText(studioModule.dialogueLine(s.dialogue));return;}
 if(name==='studio-reply'&&s.page==='dialogue'){
  const next=studioModule.chooseReply(s.dialogue,Number(value));
  if(!next||next.repair!==null&&next.repair===s.dialogue.repair)return;
  await append('mission',next);
  if(!current())return;
  s.dialogue=next;globalThis.speechSynthesis?.cancel();render();
  const turn=app.querySelector(next.repair==null?'[data-studio-turn]':'.studio-repair');
  if(turn){turn.tabIndex=-1;turn.focus();}
  return;
 }
 if(s.page==='dictation'){
  if(name==='studio-repeat-clip'){
   const player=app.querySelector('[data-dictation-audio]');
   if(!player)return;
   if(player.error)player.load();
   player.currentTime=0;
   player.play().catch(()=>{
    const note=current()&&app.querySelector('[data-studio-audio-error]');
    if(note)note.hidden=false;
   });
   return;
  }
  if(name==='studio-dictation-next'||name==='studio-change-recording'){
   await saveStudioDraft();if(!current())return;
   s.dictation=studioModule.openDictation(events,profile.journey.region,value??d.clipId,name==='studio-dictation-next');s.savedDraft='';render(name==='studio-dictation-next');return;
  }
  if(name==='studio-show-text'){
   const previous=d.transcriptUsed;d.transcriptUsed=true;
   try{await saveStudioDraft();}catch(error){d.transcriptUsed=previous;throw error;}
   if(current()){d.showText=true;render();app.querySelector('[data-action="studio-hide-text"]')?.focus();}
   return;
  }
  if(name==='studio-hide-text'){d.showText=false;render();app.querySelector('[data-action="studio-show-text"]')?.focus();return;}
 }
 if(name==='studio-story'&&studioModule.storyFor(value)){s.story=value;s.page='story';render(true);return;}
 if(s.page==='story'){
  const story=studioModule.storyFor(s.story);
  if(name==='studio-passage'){
   const passage=story.passages[Number(value)],player=app.querySelector('[data-studio-narration]');
   if(passage&&player){try{await studioModule.playPassage(player,passage);}catch{const note=app.querySelector('[data-studio-audio-error]');if(note)note.hidden=false;}}
   return;
  }
  if(name==='studio-story-answer'){
   const [index,choice]=String(value).split('-').map(Number);
   if(!Number.isInteger(index)||!Number.isInteger(choice)||!story.questions[index]?.options[choice])return;
   await append('mission',{experience:'studio-story-v1',storyId:story.id,index,choice});
   if(current())render();
  }
 }
}
function currentStudioActivity(){const activities=[...content().activities.values()].filter(a=>!a.retired&&a.level===profile.journey.region&&a.skill==='reading');return activities.find(a=>a.id===ui.studioId)??activities[0];}
function speakText(text,onEnd){if(!('speechSynthesis'in window))throw new Error(t('Read-aloud is unavailable. You can still read the transcript and rehearse aloud.','Thiết bị chưa có giọng đọc. Bạn vẫn có thể mở lời thoại và tập nói theo.'));speechSynthesis.cancel();const voice=new SpeechSynthesisUtterance(text),profileId=profile.id;voice.lang='en-GB';voice.rate=profile.journey.region==='A1'?.85:1;voice.onerror=event=>{if(profile?.id===profileId&&ui.screen==='little'&&!['canceled','interrupted'].includes(event.error)){ui.littleVoiceFailed=true;render();return;}if(profile?.id===profileId&&!['canceled','interrupted'].includes(event.error))reportError(new Error(t('The browser voice could not play. Read the transcript and rehearse aloud, or try another device voice.','Chưa phát được âm thanh. Hãy chọn giọng khác trên thiết bị hoặc mở lời thoại và tập nói theo.')));};if(onEnd)voice.onend=onEnd;speechSynthesis.speak(voice);}

function cloudPanel(){return cloudView({status:ui.cloudStatus,profile,language:language(),open:Boolean(ui.showCloud)});}

function settingsScreen(){return `<section class="page-heading settings-heading"><p class="eyebrow">${t('MAKE YOURSELF AT HOME','TÙY CHỌN CÁ NHÂN')}</p><h1>${t('Settings & backup','Cài đặt và sao lưu')}</h1><p>${t('Choose how you like to learn. Your progress stays with you.','Đổi cách học bất cứ lúc nào. Tiến độ của bạn vẫn được lưu.')}</p></section>${sectionTabs('settings',t('Preferences','Cài đặt'),[
 ['learn',t('Learning','Cách học'),'book',`<section id="learn-settings" class="panel"><h2>${t('Learning preferences','Cách học')}</h2>${modeCards()}<div class="button-row">${btn(t('Goal & reminders','Mục tiêu và nhắc học'),'goals')}${btn(t('Change level','Đổi trình độ'),'start-placement')}</div><label class="auto-tours-setting"><input type="checkbox" data-auto-tours ${introductions.enabled(profile.id)?'checked':''}><span>${t('Show a tour on my first visit to each section','Tự mở hướng dẫn khi vào mục mới')}<small>${t('See where to start on each new screen or question format. Use the compass to replay the steps on this device.','Atlas sẽ chỉ bạn cách bắt đầu khi gặp mục hoặc dạng bài mới. Bấm la bàn để xem lại. Cài đặt này áp dụng cho hồ sơ đang dùng trên máy này.')}</small></span></label></section>`],
 ['display',t('Display & sound','Hiển thị & âm thanh'),'screen',`<section id="device-settings" class="panel"><h2>${t('Display & sound','Hiển thị và âm thanh')}</h2><div class="settings-grid"><label>${t('Guidance language','Ngôn ngữ hướng dẫn')}<select data-setting="language"><option value="en"${selected(profile.settings.language,'en')}>English only</option><option value="vi"${selected(profile.settings.language,'vi')}>Tiếng Việt hỗ trợ</option></select></label><label>${t('Visual quality','Chất lượng hình ảnh')}<select data-setting="quality">${['auto','eco','balanced','ultra'].map(q=>`<option value="${q}"${selected(profile.settings.quality,q)}>${{auto:t('Auto — adapt to this device','Tự động — theo thiết bị'),eco:t('Eco — quiet & lightweight','Tiết kiệm — ít hiệu ứng'),balanced:t('Balanced — a little atmosphere','Cân bằng — hiệu ứng vừa phải'),ultra:t('Ultra — richer atmosphere','Cao — nhiều hiệu ứng')}[q]}</option>`).join('')}</select></label><label>${t('Motion','Chuyển động')}<select data-setting="motion">${[['system',t('Follow device preference','Theo thiết bị')],['reduced',t('Reduce motion','Giảm chuyển động')],['full',t('Allow gentle motion','Cho phép chuyển động nhẹ')]].map(([v,l])=>`<option value="${v}"${selected(profile.settings.motion,v)}>${l}</option>`).join('')}</select></label><label>${t('Read-aloud assistance','Hỗ trợ đọc thành tiếng')}<select data-setting="sound"><option value="false"${selected(String(profile.settings.sound),'false')}>${t('Off','Tắt')}</option><option value="true"${selected(String(profile.settings.sound),'true')}>${t('Available on request','Đọc khi yêu cầu')}</option></select></label></div><p class="fineprint">${t('Auto reduces effects on slower devices. Lessons stay the same. Read-aloud may use your browser’s online voice service when requested.','Ở chế độ tự động, Atlas giảm hiệu ứng khi máy chạy chậm. Nội dung học vẫn giữ nguyên. Khi bạn chọn nghe, trình duyệt có thể dùng dịch vụ đọc trực tuyến.')}</p></section><section class="panel"><h2>${t('About Atlas','Về Atlas')}</h2><p>${t('Practise English from A1 to C2. Levels guide your choice of lessons. You review your own writing and speaking.','Luyện tiếng Anh từ A1 đến C2. Chọn bài theo mức phù hợp và tự đánh giá phần nói, viết.')}</p><details><summary>${t('Content references & rights','Nguồn tham khảo và quyền sử dụng')}</summary>${pack.provenance.map(s=>`<p><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a><br><small>${esc(s.usage)}</small></p>`).join('')}</details></section>`],
 ['backup',t('Profile & backup','Hồ sơ & sao lưu'),'save',`<section id="backup-settings" class="panel"><h2>${t('Your profile & backups','Hồ sơ và bản sao lưu')}</h2><p class="offline-status" role="status">${ui.offlineReady?t('Offline library ready on this device.','Bạn đã có thể học ngoại tuyến trên máy này.'):t('Offline library not yet confirmed. Keep a connection until the first full download finishes.','Atlas đang kiểm tra xem bạn có thể học ngoại tuyến chưa. Lần đầu tải bài, hãy giữ kết nối đến khi tải xong.')}</p><form class="form-row" data-form="rename"><label>${t('Display name','Tên hiển thị')}<input name="name" value="${esc(profile.name)}" maxlength="40" required></label><button type="submit">${t('Save name','Lưu tên')}</button></form><p>${t('Local progress is private to this browser’s storage, but is accessible to other people using this browser. Export regularly before clearing site data.','Người dùng chung trình duyệt có thể xem tiến độ của bạn. Hãy chọn “Tải bản sao lưu” trước khi xóa dữ liệu trang.')}</p><div class="button-row">${btn(t('Export available learners','Tải bản sao lưu'),'export','','primary')}${btn(t('Import / merge a backup','Khôi phục từ tệp'),'import')}${btn(t('Request persistent device storage','Giữ dữ liệu trên máy'),'persist')}</div><p class="fineprint">${t('Backups contain names and written practice. Keep them somewhere private. Imports keep existing progress and check for conflicting copies.','Tệp chứa tên và bài viết của bạn. Hãy cất tệp ở nơi riêng tư. Khi khôi phục, Atlas kiểm tra xem dữ liệu có khớp nhau không và giữ lại tiến độ hiện có.')}</p>${cloudPanel()}<details class="danger"><summary>${t('Remove this local profile','Xóa hồ sơ trên thiết bị')}</summary><p>${t('Export first if you want a recovery copy. This removes local history only. Cloud copies must be deleted separately. Guardians with dependent profiles cannot be removed until those dependents are removed.','Hãy tải bản sao lưu nếu muốn khôi phục sau này. Bạn sẽ chỉ xóa hồ sơ và lịch sử trên máy này. Bản lưu trong tài khoản cần xóa riêng. Bạn chưa thể xóa hồ sơ người giám hộ khi vẫn còn hồ sơ do người này quản lý.')}</p><form data-form="delete"><label>${t('Type the display name to confirm','Nhập tên hiển thị để xác nhận')}<input name="confirm" autocomplete="off" required></label><button type="submit" class="danger-button">${t('Delete local profile','Xóa hồ sơ thiết bị')}</button></form>${ui.cloudStatus.approved&&profile.cloudOwnerUid===ui.cloudStatus.uid?btn(t('Delete this profile’s cloud copy','Xóa bản đám mây của hồ sơ'),'cloud-delete'):''}</details></section>`],
 ['family',t('Family','Gia đình'),'people',`<section class="panel"><h2>${t('Family care','Đồng hành gia đình')}</h2><p>${t('Create a child profile, choose activities together and follow progress here. Anyone using this browser can switch local profiles.','Tạo hồ sơ cho con để cùng chọn bài và theo dõi tiến độ. Ai dùng chung trình duyệt cũng có thể chuyển giữa các hồ sơ trên máy.')}</p>${profile.kind==='dependent'?`<p>${t('Guardian','Người giám hộ')}: <strong>${esc(profiles.find(p=>p.id===profile.guardianId)?.name??'—')}</strong></p>`:`<ul class="family-list">${profiles.filter(p=>p.guardianId===profile.id).map(p=>`<li><span>${esc(p.name)}</span>${btn(t('Open journal & preferences','Mở nhật ký và tùy chọn'),'dependent',`data-id="${p.id}"`)}</li>`).join('')}</ul>${btn(t('Add a family traveler','Thêm thành viên gia đình'),'profiles')}`}</section>`]
])}`;}

function startPlacement(){ui.entryManual=false;ui.screen='entry';ui.answer=null;ui.feedback=null;render(true);}
function placementExposures(){return [...new Set(events.flatMap(e=>e.payload?.sessionId===ui.placementSession?[]:e.kind==='placement'?(e.payload.responses??[]).map(r=>r.activityId):['attempt','support','draft'].includes(e.kind)?[e.payload.activityId]:[]).filter(Boolean))];}
function preparePlacementItem(){
 const item=nextPlacementItem(ui.placement,currentPlacementPool(),content().activities,assess,placementExposures());
 ui.placementActivity=item?.activityId??null;ui.feedback=null;ui.showModel=false;
 const a=content().activities.get(ui.placementActivity);
 ui.answer=a?.type==='order'?shuffle(a.tokens.map(x=>x.id),a.id+ui.placementSession):a?.type==='match'?{}:null;
}
function beginPlacement(){
 const saved=currentSavedPlacement();ui.placementMethod=saved&&saved.stage!=='accepted'?saved.method:NEW_PLACEMENT_METHOD;ui.placementSession=saved&&saved.stage!=='accepted'?saved.sessionId:crypto.randomUUID();
 ui.placement=saved&&saved.stage!=='accepted'?structuredClone(saved.responses):[];preparePlacementItem();ui.screen='placement';render(true);
}
function placementScreen(){
 const a=content().activities.get(ui.placementActivity);
 if(!a){const result=placementResult();
 const reviewHtml=Object.entries(result.bands).filter(([,b])=>b.total).map(([l,b])=>`<p>${l}: ${b.correct}/${b.total} ${t('responses matched','câu trả lời đúng')} · ${esc(rangeNames[l][language()])}</p>`).join('');
 return placementResultView({result,language:language(),reviewHtml});}
 return `<section class="panel orientation" data-placement-item="${a.id}"><p class="eyebrow">${t('FINDING YOUR START','TÌM ĐIỂM BẮT ĐẦU')} · ${ui.placement.length+1}/10 ${t('at most','tối đa')}</p><h1>${t('Take your time.','Bạn cứ làm từ từ nhé.')}</h1><p>${t('Read on your own. If this feels unfamiliar, choose “Not sure yet”. The next task may be easier.','Hãy tự đọc và chọn câu trả lời. Nếu còn phân vân, chọn “Tôi chưa chắc”. Câu tiếp theo có thể dễ hơn.')}</p><div class="source-card" lang="en" translate="no">${esc(a.context)}</div><h2 class="activity-prompt" lang="en" translate="no">${esc(a.prompt)}</h2>${activityControls(a,true)}<div class="button-row">${btn(t('Continue','Tiếp tục'),'placement-next','','primary')}${btn(t('Not sure yet','Tôi chưa chắc'),'placement-skip')}${btn(t('Pause and choose another start','Tạm dừng, chọn cách khác'),'placement-exit','','text-button')}</div><p class="fineprint">${t('Completed responses are saved. No timer, hints or translated answers. You can return from your journal.','Bạn có thể làm từ từ. Bài này không có gợi ý hay bản dịch đáp án. Atlas lưu từng câu bạn đã làm để bạn có thể vào nhật ký và tiếp tục sau.')}</p></section>`;
}

function renderBackground(){
 // Background saving/status changes must not replace an active editor or move
 // its caret. Explicit navigation and account isolation still redraw immediately.
 if(profile&&(atlasTour||['mission','quick','placement','academic','course','checks','studio','workshops','paths','goals','guardian'].includes(ui.screen)||document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))){
  // Connection feedback remains timely, but only its own small surface changes.
  const notice=app.querySelector('.alert.notice');
  if(ui.notice&&notice?.dataset.message!==ui.notice){notice?.remove();const node=document.createElement('div');node.className='alert notice';node.setAttribute('role','status');node.dataset.message=ui.notice;node.innerHTML=`${esc(ui.notice)} ${btn(t('Dismiss','Đóng'),'dismiss-notice','','text-button')}`;placeNotice(node);animateVisual(node,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}]);}
  return;
 }
 render();
}
// Native history contains only a destination and opaque IDs. View bookmarks live
// in this tab for the current learner. Scores and answers come from the store.
const historyRoutes=new Set(['help','entry','paths','workshops','home','library','journal','review','account','settings','goals','offline','guardian','adventures','workshop','course','academic','studio','checks','quick','little','memory','mission']);
const places=new Map();
let browserJourney=null,historyOwner=null,place=null,restoringHistory=false,pendingHistory;
history.scrollRestoration='manual';
function viewBookmark(){
 if(ui.screen==='help')return {key:'',filter:helpFilter};
 if(ui.screen==='paths'&&pathState?.owner===profile.id){
  const s=pathState;
  return {key:[s.page,s.path,s.kind,s.unit,s.field?.id,s.drills?'focus':'',s.trackKey,s.round?.id].join('/'),path:{...s}};
 }
 if(ui.screen==='workshops'&&contextState?.owner===profile.id){
  const {unit,filter}=contextState;
  return {key:unit?.id??'shelf',filter,id:unit?.id};
 }
 if(ui.screen==='little'&&ui.pictureStory?.owner===profile.id)return {key:'picture/'+(ui.pictureStory.book??'shelf'),story:ui.pictureStory};
 if(ui.screen==='library')return {key:'',pathPage:ui.pathLevel===profile.journey.region&&ui.pathOwner===profile.id?ui.pathPage:undefined};
 if(ui.screen==='academic'){
  const {track,set,record,sessionId,catalog,panel}=academicState();
  return {key:[track,set,record,sessionId].join('/'),track,set,record,sessionId,panel,catalog:{...catalog}};
 }
 if(ui.screen==='course'&&courseState){
  const s=courseState;
  const fields=['page','unit','level','skill','lessonQuery','browseAll','entryPage','book','section','origin','noteOrigin','grammarNote','grammarBand','shelfBand','shelfQuery','shelfPage','lessonPage','wordPage','notePage','vocabularyQuery','grammarQuery','listeningQuery','audioPage','voiceMode','filter','query','limit','reference','session','bookFilter','resultFilter'];
  return {key:[s.page,s.unit,s.book,s.grammarNote].join('/'),course:Object.fromEntries(fields.filter(k=>s[k]!==undefined).map(k=>[k,s[k]]))};
 }
 if(ui.screen==='studio'&&studioState){
  const {page,story,passage,dialogue,sceneBand,scenePage,sceneQuery,dictation}=studioState;
  return {key:[page,story,dialogue?.scenarioId].join('/'),page,story,passage,sceneBand,scenePage,sceneQuery,clip:dictation?.clipId,scenario:dialogue?.scenarioId};
 }
 return {key:''};
}
function keepReadingPlace(){
 if(!place)return;
 place.top=window.scrollY;
 place.openStudy=app.querySelector('.study-area[open] summary')?.dataset.studyCategory;
}
function rememberDestination(){
 // The tour is one visit. Returning to its origin restores the existing history entry.
 if(atlasTour?.owner&&atlasTour.owner===profile?.id)return;
 if(!profile||historyOwner!==profile.id){
  if(historyOwner!==profile?.id)helpFilter={};
  places.clear();place=null;historyOwner=profile?.id;browserJourney=profile?crypto.randomUUID():null;
 }
 if(!profile||restoringHistory||!historyRoutes.has(ui.screen))return;
 const bookmark=viewBookmark();
 if(place?.screen===ui.screen&&place.bookmark.key===bookmark.key){place.bookmark=bookmark;return;}
 keepReadingPlace();
 const first=!place;
 place={id:crypto.randomUUID(),screen:ui.screen,bookmark,top:0};
 places.set(place.id,place);
 if(places.size>80)places.delete(places.keys().next().value);
 const state={atlasJourney:browserJourney,screen:ui.screen,place:place.id};
 try{if(first)history.replaceState(state,'');else history.pushState(state,'');}catch{}
}
async function visitHistory(state){
 if(!profile||updates.locked())return;
 if(ui.busy){pendingHistory={state};return;}
 await run(async()=>{
  atlasTour=null;restoringHistory=true;
  try{
   const owner=profile.id;
   const saved=state?.atlasJourney===browserJourney?places.get(state.place):null;
   const destination=saved?.screen??'home',book=saved?.bookmark??{};
   keepReadingPlace();
   await saveDraft();if(profile?.id!==owner)return;
   place=saved??null;
   if(destination==='library'){ui.pathPage=book.pathPage;ui.pathOwner=owner;ui.pathLevel=profile.journey.region;await navigate('library');}
   else if(destination==='help')await openHelp(book.filter);
   else if(destination==='paths'&&book.path?.owner===owner){
    pathState={...book.path,resumed:true};await navigate('paths');
   }
   else if(destination==='workshops')await visitContext(book.filter,book.id);
   else if(destination==='offline')await action('offline-learning',{dataset:{}});
   else if(destination==='guardian')await openGuardian();
   else if(destination==='course'&&courseModule&&book.course){
    const s=Object.assign(courseModule.newCourseState(owner,profile.journey.region),book.course);
    if(s.page==='practice'){
     const finished=events.some(e=>e.payload?.experience==='course-session-v1'&&e.payload.session===s.session);
     if(finished)s.page='results';else if(!courseModule.resumeCourseDraft(s,events,s.unit))s.page='lesson';
    }
    if(s.page==='book-check')s.checkAnswers=courseModule.readingChecks(events).filter(r=>r.book.id===s.book).at(-1)?.answers;
    if(['word-end','word-practice'].includes(s.page))s.page='vocabulary';
    courseState=s;await navigate('course');
   }
   else if(destination==='studio'&&studioModule){
    const s={owner,page:book.page,story:book.story,passage:book.passage,sceneBand:book.sceneBand,scenePage:book.scenePage,sceneQuery:book.sceneQuery};
    if(s.page==='dictation')s.dictation=studioModule.openDictation(events,profile.journey.region,book.clip);
    if(s.page==='dialogue')s.dialogue=studioModule.startDialogue(book.scenario,events);
    studioState=s;await navigate('studio');
   }
   else if(destination==='academic'&&academicModule){
    await academicModule.preparePapers(events);
    if(profile?.id!==owner)return;
    const progress=academicModule.examProgress(events),paper=progress.active.get(book.set);
    academic={owner,track:book.track,panel:book.panel,catalog:book.catalog,record:book.record};
    if(paper&&paper.sessionId===book.sessionId){
     if(!paper.resumed)await append('mission',{experience:'academic-resume-v1',setId:book.set,sessionId:paper.sessionId});
     if(profile?.id!==owner)return;
     academic={...academicModule.restorePaper(owner,paper,true),catalog:book.catalog};
    }else if(book.sessionId){academic.record=progress.history.find(r=>r.sessionId===book.sessionId)?.id;}
    await navigate('academic');
   }
   else if(destination==='quick'&&ui.quick)await openQuick();
   else if(destination==='little'&&book.story?.owner===owner&&pictureLibrary){ui.pictureStory=book.story;ui.little=null;ui.screen='little';render(true);}
   else if(destination==='little')await handleLittle('little-open');
   else if(destination==='mission'&&!currentMission()||destination==='checks'&&!checkModule||destination==='memory'&&!ui.memory)await navigate('home');
   else await navigate(destination);
   if(profile?.id!==owner)return;
   place=saved??null;
   if(saved){
    if(saved.openStudy){const summary=app.querySelector('[data-study-category="'+CSS.escape(saved.openStudy)+'"]');if(summary)summary.parentElement.open=true;}
    scrollTo({top:saved.top,behavior:'instant'});
   }
  }finally{restoringHistory=false;}
 },{dataset:{action:'history-restore'}});
}
window.addEventListener('popstate',event=>visitHistory(event.state));
// A background redraw can restore unfinished typing. A new result page or
// a cleared search must instead show the newly committed value.
function formIdentity(form){
 const {form:name,destination}=form.dataset;
 if(name==='shelf-page'){
  const page=form.elements.namedItem('page');
  return [name,destination,page.defaultValue,page.max].join(':');
 }
 if(name==='studio-dictation')return name+':'+form.dataset.clipId;
 if(name==='route-search')return name+':'+form.elements.namedItem('q').defaultValue;
 return name;
}
function render(focusHeading=false){
 if(ui.screen!=='paths'||!pathState?.audio)pathModule?.releaseAudio();
 clearResponseValidation();
 const visual=captureVisual(app);
 coachCleanup();coachCleanup=()=>{};
 const active=document.activeElement,selection=active&&'selectionStart'in active?[active.selectionStart,active.selectionEnd]:null;
 if(!profile&&!['profiles','account','family','help'].includes(ui.screen))ui.screen='profiles';
 if(profile)ui.screen=learningDestination(ui.screen,learningStart());
 studyMeter.enter(timeOnTask());
 rememberDestination();
 if(focusHeading)scrollTo({top:0,behavior:'instant'});
 const context=`${ui.screen}:${profile?.id??''}`;
 const disclosureKey=detail=>detail.dataset.disclosure||detail.id||`${detail.className}:${detail.querySelector(':scope > summary')?.textContent??''}`;
 const focusKey=!focusHeading&&active&&app.contains(active)?controlKey(active):null;
 const disclosures=!focusHeading&&context===renderedContext?new Map([...app.querySelectorAll('details')].map(detail=>[disclosureKey(detail),detail.open])):new Map();
 // Readiness/status notifications may rebuild this view while a person types.
 // Keep transient profile forms only within the same view and learner. Explicit
 // navigation and successful create/delete flows render with focusHeading=true.
 const forms=!focusHeading&&context===renderedContext?[...app.querySelectorAll('form[data-form]')].map(form=>({
  name:formIdentity(form),open:form.closest('details')?.open,
  disclosures:[...form.querySelectorAll('details')].map(detail=>detail.open),
  controls:[...form.elements].filter(el=>el.name&&el.type!=='file').map(el=>({name:el.name,type:el.type,value:el.value,checked:el.checked})),
 })):[];
 const screens={
  help:helpScreen,
  paths:()=>pathModule.pathView(pathState,events,profile.journey.region,pathHistory(),language()),
  workshops:()=>contextModule.contextView(contextState,events,language()),
  offline:()=>offlineView({language:language(),rows:offlineRows,job:offlineJob,installable:Boolean(installPrompt),installed:matchMedia('(display-mode: standalone)').matches}),
  guardian:guardianScreen,
  checks:()=>checkModule.checkView({events,level:profile.journey.region,language:language(),session:checkSession}),
  goals:()=>goalsView({events,readerReady:learningStart().readerReady,language:language(),level:profile.journey.region,reminder:reminderSettings(t,loadReminder(profile.id),learningGoal(events,learningStart().readerReady).weekly)+reminderForm(t)}),
  course:()=>courseModule.courseView({state:courseState,language:language(),events}),
  academic:()=>academicModule.academicView({language:language(),state:academicState(),events}),
  entry:()=>firstStepsView({language:language(),mode:profile.settings.mode,manual:Boolean(ui.entryManual),revisit:learningStart().established}),
  memory:()=>memoryView({session:ui.memory,words:littleWords,language:language()}),
  home:homeScreen,
  quick:quickScreen,
  little:littleScreen,
  family:familyScreen,
  account:accountScreen,
  starting:()=>startingView({language:language(),saved:currentSavedPlacement(),level:profile.journey.region}),
  profiles:profilesScreen,
  onboard:onboardScreen,
  atlas:atlasScreen,
  library:()=>learningHome({language:language(),suggestion:pathModule?.pathChoice(events)||learningGoal(events,true).experience||learningGoal(events,true).direction==='exam'?nextStudy():null,level:profile.journey.region,missions:studyPath(pack,profile.journey.region,progress),pathPage:ui.pathLevel===profile.journey.region&&ui.pathOwner===profile.id?ui.pathPage:undefined,due:progress.due.length}),
  adventures:atlasScreen,
  workshop:workshopScreen,
  mission:missionScreen,
  journal:journalScreen,
  review:reviewScreen,
  settings:settingsScreen,
  placement:placementScreen,
  studio:studioScreen,
  pictures:()=>picturePlayView({language:language(),index:ui.pictureIndex,found:ui.pictureFound,feedback:ui.pictureFeedback})
 };
 const mode=`mode-${profile?.settings.mode??'balanced'}`;
 if(document.body.className!==mode)document.body.className=mode;
 mountScreen(`${ui.notice?`<div class="alert notice" role="status">${esc(ui.notice)} ${btn(t('Dismiss','Đóng'),'dismiss-notice','','text-button')}</div>`:''}${screens[ui.screen]()}`);

 if(ui.screen==='studio'&&studioState.page==='dictation'){
  studioModule.bindRecordingPicker(app,id=>run(()=>studioAction('studio-change-recording',id)));
 }
 stopPlan?.();stopPlan=null;
 if(profile&&['home','journal'].includes(ui.screen)){
  const home=ui.screen==='home';
  stopPlan=watchStudyDate(app.querySelector(home?'[data-home-plan]':'[data-day-journal]'),profile.id,
   home?homePlan.bind(null,profile.id):null,renderBackground);
 }
 mountHelp();
 for(const detail of app.querySelectorAll('details')){const key=disclosureKey(detail);if(disclosures.has(key))detail.open=disclosures.get(key);}
 for(const saved of forms){
  const form=[...app.querySelectorAll('form[data-form]')].find(el=>formIdentity(el)===saved.name);if(!form)continue;
  const controls=[...form.elements].filter(el=>el.name&&el.type!=='file');
  saved.controls.forEach((value,index)=>{const el=controls[index];if(!el||el.name!==value.name||el.type!==value.type)return;
   if(el.tagName==='SELECT'&&![...el.options].some(option=>option.value===value.value))return;
   el.value=value.value;if(el.type==='checkbox'||el.type==='radio')el.checked=value.checked;
  });
  if(form.dataset.form==='shelf-page')syncPageJump(form.elements.namedItem('page'));
  const details=form.closest('details');if(details&&saved.open!==undefined)details.open=saved.open;
  [...form.querySelectorAll('details')].forEach((detail,index)=>{if(saved.disclosures[index]!==undefined)detail.open=saved.disclosures[index];});
 }
 function controlKey(el){
  const index=()=>[...app.querySelectorAll('button,input,select,textarea,summary,a')].indexOf(el);
  const form=el.closest('form[data-form]')||(el.tagName==='SUMMARY'?el.parentElement.querySelector('form[data-form]'):null);
  return form?`form-${form.dataset.form}-${(el.type==='radio'?el.name+'-'+el.value:el.name)||(el.tagName==='SUMMARY'?(el.parentElement.id||el.parentElement.className||index()):el.tagName)}`:el.tagName==='SUMMARY'?`detail-${disclosureKey(el.parentElement)}`:`${el.dataset.action??el.dataset.setting??el.dataset.answer??el.dataset.match??el.tagName}-${el.dataset.id??el.dataset.value??el.name??index()}-${el.dataset.dir??''}`;
 }
 renderedContext=context;
 if(focusHeading){
  const h=app.querySelector('h1');
  if(h)h.tabIndex=-1;
  renderGuidance(visual.coach);
  if(!atlasTour)h?.focus({preventScroll:true});
 }else{
  if(focusKey&&!active.isConnected){
   const target=[...app.querySelectorAll('button,input,select,textarea,summary,a')].find(e=>controlKey(e)===focusKey);
   if(target){
    target.focus({preventScroll:true});
    if(selection&&'setSelectionRange'in target&&target.type!=='checkbox')try{target.setSelectionRange(...selection);}catch{}
   }
  }
  renderGuidance(visual.coach);
 }
 // Coaching is mounted after scroll restoration. Restore its controls too
 // when a background account/status update redraws this same screen.
 if(!focusHeading&&active?.dataset?.action?.startsWith('guide-')){
  const replacement=[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action===active.dataset.action&&el.dataset.value===active.dataset.value);
  replacement?.focus({preventScroll:true});
 }
 app.setAttribute('aria-busy',String(ui.busy));
 const taskPage=ui.screen==='academic'?(academic.record?'correction':academic.set?'paper':academic.track):ui.screen==='course'?courseState?.page:ui.screen==='studio'?studioState?.page:'';
 finishVisual(app,visual,[context,taskPage,ui.entering,ui.stage,ui.activity,ui.quick?.index,ui.placement.length].join(':'),restoringHistory,introductions.scheduled);
}

async function submit(){
 if(!learningStart().readerReady){await navigate('entry');return;}
 const a=currentActivity(),answer=structuredClone(ui.answer),result=assess(a,answer);
 // Using Check demonstrates the control, even for an incomplete/wrong answer.
 await rememberGuide(a.type);ui.guideCelebrate=null;ui.guideReplay=null;
 coachCleanup();coachCleanup=()=>{};app.querySelector('.coach-popover')?.remove();
 if(!result.complete){
  const instructions={
   gap:['Enter the missing word.','Điền từ còn thiếu nhé.'],
   choice:['Choose an answer first.','Chọn một câu trả lời nhé.'],
   match:['Choose a match for each line.','Chọn phần phù hợp để ghép vào từng dòng.'],
   writing:['Write a short response, then check each review point.','Viết câu trả lời ngắn. Đọc lại từng yêu cầu rồi đánh dấu những mục bạn đã kiểm tra.']
  };
  responseValidation(t(...(instructions[a.type]??['Finish your response first.','Hoàn thành câu trả lời trước nhé.'])));return;
 }
 ui.submitting=true;const controls=[...app.querySelectorAll('.activity-panel button,.activity-panel input,.activity-panel select,.activity-panel textarea')].filter(el=>!el.disabled);controls.forEach(el=>el.disabled=true);
 try{await append('attempt',{activityId:a.id,missionId:ui.mission,contentVersion:pack.batchId,answer,supported:ui.supported,mode:profile.settings.mode,...(ui.screen==='quick'?{quickSessionId:ui.quick.sessionId,quickIndex:ui.quick.index}:{})});ui.answer=answer;ui.feedback=result;ui.draftKey=JSON.stringify({answer,supported:ui.supported});}
 finally{ui.submitting=false;controls.forEach(el=>el.disabled=false);}
 render();app.querySelector('.feedback')?.focus({preventScroll:true});
}
async function advance(){
 ui.guideCelebrate=null;ui.guideReplay=null;
 if(ui.screen==='quick'){if(!ui.feedback)return;const next={...ui.quick,index:ui.quick.index+1};await append('mission',{experience:'quick-practice-v1',...next});ui.quick=next;if(ui.quick.index<ui.quick.ids.length)prepareQuick();render(true);return;}
 if(ui.review){await navigate('review');return;}
 if(!ui.studySession&&profile.settings.mode==='kids'){
  if(ui.feedback?.correct===false){ui.stage='world';ui.feedback=null;render(true);return;}
  ui.stage='discovery';render(true);return;
 }
 if(!ui.studySession&&profile.settings.mode==='balanced'){ui.stage='world';ui.feedback=null;render(true);return;}
 await continueTrail();
}
async function continueTrail(){
 const m=currentMission(),i=m.activities.findIndex(a=>a.id===ui.activity);
 if(i<m.activities.length-1){initActivity(m.activities[i+1]);ui.stage=!ui.studySession&&profile.settings.mode==='kids'?'clue':'activity';render(true);}
 else if(ui.studySession){await navigate('library');}
 else if(progress.completedMissions.has(m.id)){ui.stage='world';ui.feedback=null;render(true);}
 else {const notice=progress.rewards.has(m.id)?`${t('Discovery restored:','Đã khôi phục khám phá:')} ${loc(m.reward)}`:t('Your progress is saved. Revisit unfinished moments to complete this discovery.','Atlas đã lưu tiến độ. Chọn một chặng chưa xong để tiếp tục.');await navigate('atlas');ui.notice=notice;render();}
}

async function action(name,el){
 if(['atlas-tour','atlas-back','atlas-next','atlas-pause','atlas-skip','atlas-finish'].includes(name)){
  await tourAction(name);return;
 }
 if(atlasTour&&atlasTour.route[atlasTour.index].action===name&&el.matches('[data-guide-target]')){
  await tourAction('atlas-next');return;
 }
 if(atlasTour&&name!=='guidance-language'){
  atlasTour=null;coachCleanup();coachCleanup=()=>{};
  app.querySelector('[data-guide-mode="atlas"]')?.remove();
  rememberDestination();
 }
 const openTour=app.querySelector('[data-guide-mode="tour"]');
 if(openTour&&!name.startsWith('guide-')&&name!=='guidance-language'){
  // Following a real link makes this the learner's open article on Back.
  const preview=el?.closest?.('[data-help-preview]');
  if(preview){
   preview.removeAttribute('data-help-preview');
   guideBook.handleUserGuide(preview,helpFilter);
  }
  await rememberGuide(openTour.dataset.guideTopic,'skipped');
  closePageTour(openTour);
 }
 if(name==='find-lessons'&&canSearch()){introductions.quiet();finder.open();return;}
 if(name==='section-tab'){
  const list=el.closest('[data-tabs]');
  if(!list)return;
  const pinned=list.getBoundingClientRect().top<=1;
  selectTab(el);
  if(place)place.tab=el.id;
  renderGuidance();
  el.focus({preventScroll:true});
  if(pinned){
   const panel=document.getElementById(el.getAttribute('aria-controls'));
   window.scrollBy({top:panel.getBoundingClientRect().top-list.offsetHeight-16,behavior:'instant'});
  }
  return;
 }
 if(name==='help'){await openHelp();return;}
 if(ui.screen==='help'&&name.startsWith('user-guide-')){guideBook.handleUserGuide(el,helpFilter);return;}
 if(ui.screen==='help'&&name==='help-replay'){
  const destination=el.dataset.value,owner=profile?.id;
  if(!owner||!guideBook.replays.has(destination))return;
  await action(destination,el);
  if(profile?.id===owner&&guideTopic())await action('guide-replay',el);
  return;
 }
 if(name.startsWith('path-')){await pathAction(name,el);return;}
 if(name==='language-workshops'||name.startsWith('context-')){await contextAction(name,el);return;}
 if(name==='discover-start'){
  const destination=el.dataset.value;
  if(!['course','course-readings','study-reading','academic'].includes(destination))return;
  if(profile&&learningStart().readerReady){await action(destination,el);return;}
  ui.discovery=destination;
  if(profile){await navigate('entry');return;}
  ui.entering=true;ui.screen='profiles';render(true);app.querySelector('#traveler-name')?.focus({preventScroll:true});return;
 }
 if(name==='check-ins'){
  if(!profile||!learningStart().readerReady){await navigate('entry');return;}
  const owner=profile.id;
  checkModule??=await loadSection(()=>import('./check-ins.js'));
  if(profile?.id!==owner)return;
  checkSession=null;checkDraftValue='';await navigate('checks');return;
 }
 if(name==='check-start'&&ui.screen==='checks'){
  const next=checkModule.nextCheck(checkModule.checkHistory(events),profile.journey.region);
  if(next.active){checkSession=next.active.session;}
  else{
   const session=crypto.randomUUID();
   await append('mission',{experience:'personal-check-v1',phase:'open',form:next.form.id,session});checkSession=session;
  }
  render(true);return;
 }
 if(name==='check-record'&&['checks','review'].includes(ui.screen)&&checkModule?.checkHistory(events).sessions.get(el.dataset.id)?.done){
  checkSession=el.dataset.id;if(ui.screen==='review')await navigate('checks');else render(true);return;
 }
 if(name==='notebook-details'&&ui.screen==='review'){
  const id=el.dataset.value,note=myEvidence().mistakes.find(m=>m.id===id);
  if(!note)return;
  if(ui.noteId===id){ui.noteId=null;render();return;}
  if(note.kind==='guided')await append('support',{activityId:note.ref,reason:'notebook-review'});
  if(note.kind==='course')await append('mission',{experience:'course-notebook-help-v1',unit:note.ref,index:note.index});
  ui.noteId=id;render();return;
 }
 if(name==='notebook-clear'&&ui.screen==='review'){
  ui.noteQuery='';ui.noteLimit=12;ui.noteId=null;render(true);app.querySelector('.collection-search input')?.focus();return;
 }
 if(name==='notebook-filter'&&ui.screen==='review'&&['all','open','resolved'].includes(el.dataset.value)){
  ui.noteFilter=el.dataset.value;ui.noteLimit=12;ui.noteId=null;render();return;
 }
 if(name==='notebook-more'&&ui.screen==='review'){ui.noteLimit=(ui.noteLimit??12)+12;render();return;}
 if(name==='guardian'||name==='guardian-child'){await openGuardian(el.dataset.id);return;}
 if(name==='guardian-clear'){await setFamilyTask('clear');return;}
 if(name==='offline-learning'){
  await navigate('offline');offlineRows=await offlineMessage();if(ui.screen==='offline')render();return;
 }
 if(name==='offline-download'&&ui.screen==='offline'){
  if(offlineJob&&!offlineJob.failed)return;
  const job={id:el.dataset.value,saved:0,total:0,failed:false};
  offlineJob=job;render();
  offlineMessage(job.id,progress=>{
   Object.assign(job,progress);
   const status=app.querySelector('[data-download-progress]');
   if(status&&ui.screen==='offline')status.textContent=offlineProgressText(job,t);
  }).then(rows=>{
   if(rows){offlineRows=rows;offlineJob=null;}else job.failed=true;
  }).catch(async()=>{job.failed=true;try{offlineRows=await offlineMessage()??offlineRows;}catch{}})
   .finally(()=>{if(ui.screen==='offline')renderBackground();});
  return;
 }
 if(name==='install-atlas'&&installPrompt){
  const prompt=installPrompt;installPrompt=null;await prompt.prompt();await prompt.userChoice;render();return;
 }
 if(name==='reminder-dismiss'&&ui.screen==='home'&&profile){
  if(dismissReminder(profile.id)){
   app.querySelector('[data-home-plan]').innerHTML=homePlan();
   app.querySelector('[data-home-recommended]')?.focus({preventScroll:true});
  }else el.textContent=t('Could not save. Try again','Chưa lưu được. Thử lại');
  return;
 }
 if(name==='daily-progress'&&ui.screen==='home'){await navigate('journal');return;}
 if(['study-date','study-week','study-today'].includes(name)&&ui.screen==='journal'&&place){chooseStudyDate(el);return;}
 if(name==='study-clock'&&profile&&['home','journal'].includes(ui.screen)){
  const owner=profile.id;
  await append('mission',{experience:'study-clock-v1',enabled:el.dataset.value==='on'});
  if(profile?.id!==owner)return;
  render();
  const target=app.querySelector(ui.screen==='home'?'.today-link':'.day-journal .set-clock');
  target?.focus({preventScroll:true});
  return;
 }
 if(name==='goals'){await navigate('goals');return;}
 if(profile&&readingActionBlocked(name,learningStart())){await navigate('entry');return;}
 if(name==='adventure-brief'){ui.briefStep=el.dataset.value;render();app.querySelector('[data-brief-focus]')?.focus({preventScroll:true});return;}
 if(name==='course'||name.startsWith('course-')){
  const entering=ui.screen!=='course'||courseState?.owner!==profile?.id;
  const external=['course','course-focus','course-readings','course-resume-reading','course-listening','course-words','course-vocabulary','course-grammar','course-unit','course-retry','course-last','course-resume','course-book','course-note'];
  if(entering&&!external.includes(name))return;
  if(!profile||!learningStart().readerReady){await navigate('entry');return;}
  const owner=profile.id,origin=ui.screen;
  if(entering){
   courseModule??=await loadSection(()=>import('./course.js'));
   if(owner!==profile?.id||origin!==ui.screen)return;
   courseState=courseModule.newCourseState(owner,profile.journey.region);
   if(['home','library','journal','review','studio'].includes(origin))courseState.origin=origin;
  }
  const s=courseState,value=el.dataset.value??'',unit=s.unit;
  if(s.owner!==profile?.id||origin!==ui.screen)return;
  if(name==='course-jump'&&s.page==='practice'){
   const {target}=courseModule.courseNavigation(s.answers,t);
   const control=target<0?app.querySelector('.course-paper .primary'):app.querySelector(`[data-course-index="${target}"]`);
   control?.focus({preventScroll:true});
   (control?.closest('fieldset')??control)?.scrollIntoView({block:'center',behavior:'instant'});
   return;
  }
  if(name==='course-read-gloss'&&el.dataset.readerWord){
   s.glossAnchor=el.dataset.readerWord;s.glossTop=el.getBoundingClientRect().top;
  }
  if(s.page==='practice'&&!['course-message','course-speak','course-transcript','course-help','course-save-word'].includes(name))await saveCourseDraft();
  const ctx=courseInteraction(s,origin);
  if(!ctx.active())return;
  let result=await courseModule.handleLibraryAction(name,value,ctx);
  if(!ctx.active())return;
  if(!result){
   result={move:true};
   switch(name){
    case 'course':case 'course-home': s.page='home';break;
    case 'course-band': if(LEVELS.includes(value)){s.level=value;s.page='home';}break;
    case 'course-unit':courseModule.openUnit(s,value);break;
    case 'course-practise':courseModule.startCoursePractice(s,events);break;
    case 'course-retry':courseModule.openUnit(s,value);courseModule.startCoursePractice(s,events,true);break;
    case 'course-note-practice':courseModule.openUnit(s,value);s.noteOrigin=value;courseModule.startCoursePractice(s,events);break;
    case 'course-resume':if(!courseModule.resumeCourseDraft(s,events,value))s.page='home';break;
    case 'course-last':{
     courseModule.openUnit(s,value);
     const last=courseModule.courseProgress(events).last.get(value);
     if(last){
      await ctx.save({experience:'course-solution-help-v1',unit:value,indices:last.indices});
      s.page='results';
     }
     break;
    }
    case 'course-help':case 'course-transcript':{
     if(s.page!=='practice')return;
     if(!s.helpRecorded){
      await ctx.save({experience:'course-solution-help-v1',unit:s.unit,indices:s.indices});
      if(!ctx.active())return;
      s.helpRecorded=true;
     }
     if(name==='course-help')s.help=!s.help;else s.transcript=!s.transcript;
     s.supported=true;await saveCourseDraft();result={move:false};break;
    }
    case 'course-listening':s.page='listening';break;
    case 'course-message':speakText(value,()=>{if(courseState===s&&ui.screen==='course'&&s.unit===unit)s.heard?.add('script');});return;
    case 'course-speak':speakText(value);return;
    case 'course-more':s.limit+=20;result={move:false};break;
    default:return;
   }
  }
  if(!ctx.active())return;
  if(entering){s.entryPage=s.page;await navigate('course');}
  else{if(result.move)globalThis.speechSynthesis?.cancel();renderCourseInteraction(result);}
  return;
 }
 if(name==='academic'||(['academic-record','academic-track'].includes(name)&&ui.screen!=='academic')){
  const learner=profile?.id;academicModule??=await loadSection(()=>import('./academic.js'));
  await academicModule.preparePapers(events);
  if(!learner||profile?.id!==learner)return;
  const record=name==='academic-record'?academicModule.academicHistory(events).find(row=>row.id===el.dataset.value):null;
  const track=record?.result.set.track??el.dataset.value;
  const index=/^\d+$/u.test(el.dataset.id??'')?Number(el.dataset.id):null;
  const reviewQuestion=record&&Number.isInteger(index)&&index>=0&&index<record.result.set.items.length?index:null;
  academic={owner:learner,...(academicModule.isAcademicTrack(track)?{track}:{}),...(record?{record:record.id,reviewQuestion}:{})};
  await navigate('academic');
  if(reviewQuestion!==null&&academic.record===record.id&&profile?.id===learner&&ui.screen==='academic'){
   const entry=app.querySelector('[data-question="'+(reviewQuestion+1)+'"] summary');
   entry?.focus({preventScroll:true});entry?.scrollIntoView({block:'start'});
  }
  return;
 }
 if(name.startsWith('academic-')&&ui.screen==='academic'){
  const value=el.dataset.value,state=academicState(),owner=state.owner;
  const active=()=>state===academic&&profile?.id===owner&&ui.screen==='academic';
  if(state.record&&academicModule.handleReviewAction?.(state,name,value)){
   render();app.querySelector('[data-review-focus]')?.focus({preventScroll:true});return;
  }
  if(!state.set&&!state.record&&academicModule.isAcademicTrack(state.track)){
   if(name==='academic-plan-edit'){
    state.planEditing=!state.planEditing;render();
    app.querySelector(state.planEditing?'[data-form="academic-plan"] select':'[data-action="academic-plan-edit"]')?.focus({preventScroll:true});
    return;
   }
   if(['academic-type','academic-page','academic-filter-clear','academic-history-more'].includes(name)){
    state.catalog??={};
    if(name==='academic-type'){
     const form=app.querySelector('[data-form="academic-filter"]');
     state.catalog={type:value,page:0,query:form.elements.query.value.trim().slice(0,90),status:form.elements.status.value};
    }
    if(name==='academic-page')state.catalog.page=Number(value);
    if(name==='academic-filter-clear'){
     state.catalog={};const form=app.querySelector('[data-form="academic-filter"]');
     if(form){form.elements.query.value='';form.elements.status.value='';}
    }
    if(name==='academic-history-more')state.historyLimit=Number(value);
    render();
    if(name==='academic-type'){
     const picker=app.querySelector('[data-exam-type-picker]');
     picker?.focus({preventScroll:true});
    }
    else if(name==='academic-history-more')app.querySelector('.academic-history li:nth-child('+Math.max(1,state.historyLimit-4)+') button')?.focus();
    else document.getElementById('exam-results')?.focus();
    return;
   }
  }
  if(name==='academic-jump'&&state.set&&['exam-source','exam-questions'].includes(value)){
   if(value==='exam-source'&&app.querySelector('exam-workspace')?.openSource('[data-action="academic-jump"][data-value="exam-source"]'))return;
   const region=document.getElementById(value);region?.focus({preventScroll:true});region?.scrollIntoView({block:'start'});
   return;
  }
  if(state.set&&['academic-source-at','academic-return-question'].includes(name)){
   const index=Number(value),set=academicModule.lookupSet(state.set);
   if(name==='academic-source-at'&&Number.isInteger(index)&&set?.items[index])state.sourceFrom=index;
   const workspace=app.querySelector('exam-workspace');
   if(name==='academic-return-question'&&workspace?.closeSource())return;
   const back=app.querySelector('[data-action="academic-return-question"]');
   if(back&&Number.isInteger(state.sourceFrom))back.textContent=t('Back to question','Về câu')+' '+(state.sourceFrom+1);
   if(name==='academic-source-at'&&workspace?.openSource('#exam-question-'+index))return;
   const id=name==='academic-source-at'?'exam-source':Number.isInteger(state.sourceFrom)?'exam-question-'+state.sourceFrom:'exam-questions';
   const region=document.getElementById(id);region?.focus({preventScroll:true});region?.scrollIntoView({block:'start'});
   return;
  }
  if(['academic-word-menu','academic-close-help','academic-gloss','academic-save-word'].includes(name)){
   const set=academicModule.lookupSet(state.set),dialog=app.querySelector('.exam-word-dialog');
   if(!set||set.checkpoint||!dialog)return;
   const body=dialog.querySelector('[data-gloss-body]');
   const open=()=>{if(!dialog.open)dialog.showModal();};
   if(name==='academic-close-help'){dialog.close();return;}
   if(name==='academic-word-menu'){state.gloss=null;body.innerHTML=academicModule.glossBody(set,state,events,t);open();return;}
   const index=Number(value),gloss=academicModule.academicGlosses(set)[index];if(!Number.isInteger(index)||!gloss)return;
   const fromSelection=el.hasAttribute('data-from-selection');
   if(name==='academic-save-word'){
    if(state.gloss!==index||!state.supported)return;
    await append('mission',{experience:'word-collection-v1',action:'save',...gloss});
   }else{
    if(!state.supported){
     await append('mission',{experience:'academic-help-v1',setId:set.id,sessionId:state.sessionId});
     if(!active())return;
     state.supported=true;
    }
    state.gloss=state.gloss===index&&!fromSelection?null:index;
   }
   if(active()&&dialog.isConnected){
    if(fromSelection){
     el.hidden=true;document.getSelection()?.removeAllRanges();
     (app.querySelector('.exam-source-sheet[open] [data-action="academic-word-menu"]')??app.querySelector('[data-action="academic-word-menu"]'))?.focus({preventScroll:true});
    }
    body.innerHTML=academicModule.glossBody(set,state,events,t);open();
    dialog.querySelector(`.exam-terms [data-value="${index}"]`)?.focus({preventScroll:true});
   }
   return;
  }
  if(name==='academic-clear-plan'){
   await append('mission',{experience:'academic-plan-v1',action:'clear'});
   if(active()){state.planEditing=false;render();app.querySelector('[data-action="academic-plan-edit"]')?.focus({preventScroll:true});}
   return;
  }
  await saveExamDraft(state);if(!active())return;
  if(name==='academic-home'){academic={owner:profile.id};}
  if(name==='academic-track'&&academicModule.isAcademicTrack(value)){academic={owner:profile.id,track:value,panel:state.set||state.record?'practice':undefined,catalog:state.track===value?state.catalog:undefined};}
  if(['academic-start','academic-timed','academic-rehearse'].includes(name)){
   const set=await academicModule.loadPaper(value),rehearsal=name==='academic-rehearse';
   if(!active())return;
   if(!set||(name==='academic-timed'&&!set.checkpoint)||(rehearsal&&!academicModule.supportsRehearsal(set)))return;
   if(rehearsal){
    const minutes=set.targetMinutes;
    const begin=await showDialog({title:t('Start a timed reading set?','Bắt đầu bài đọc có giới hạn giờ?'),
     message:t(`This reading set lasts ${minutes} minutes. Time continues while you’re away. At zero, Atlas submits your saved work here or when you return. Blank answers score zero.`,
      `Bạn có ${minutes} phút để làm bài đọc. Đồng hồ vẫn chạy khi bạn rời bài. Khi hết giờ, Atlas tự nộp những câu đã lưu ngay lúc đó hoặc khi bạn quay lại. Câu bỏ trống được 0 điểm.`),
     confirmLabel:t('Start timer','Bắt đầu tính giờ'),cancelLabel:t('Cancel','Hủy')});
    if(!begin||!active())return;
   }
   await refresh();if(!active())return;
   let opening=academicModule.examProgress(events).active.get(value);
   const resumed=Boolean(opening);
   if(set.supersededBy&&!resumed)return;
   if(opening){
    if(!opening.resumed)await append('mission',{experience:'academic-resume-v1',setId:value,sessionId:opening.sessionId});
   }else{
    const sessionId=crypto.randomUUID();
    await append('mission',{experience:'academic-open-v1',setId:value,sessionId,timed:name==='academic-timed'||rehearsal,rehearsal,...academicModule.editionPolicy(set)});
    if(!active())return;
    opening=academicModule.examProgress(events).active.get(value);
   }
   if(!active()||!opening)return;
   academic=academicModule.restorePaper(owner,opening,resumed);
   academic.catalog=state.catalog;
   academic.savedKey=JSON.stringify(academicModule.academicDraft(academic));
  }
  if(name==='academic-record'){
   const record=academicModule.academicHistory(events).find(row=>row.id===value);if(!record)return;
   academic={owner,track:record.result.set.track,record:value,catalog:state.catalog};
  }
  render(true);return;
 }
 if(name==='entry-beginner'){await chooseLearningStart('reader','A1');return;}
 if(name==='entry-pictures'||name==='placement-assisted'){await chooseLearningStart('supported-pictures');return;}
 if(name==='entry-manual'||name==='entry-options'){ui.entryManual=name==='entry-manual';ui.screen='entry';render(true);return;}
 if(name==='guide-replay'){
  // A requested demonstration also provides the recovery path after an
  // incomplete check. Retire the local validation without replacing its input.
  clearResponseValidation();
  tourPosition=0;tourOrigin=null;ui.guideScrollKey=null;ui.guideReplay=guideTopic();ui.guideCelebrate=null;
  // Replaying an explanation must leave forms, open disclosures and audio intact.
  const old=app.querySelector('.coach-popover');
  coachCleanup();coachCleanup=()=>{};old?.remove();renderGuidance();
  app.querySelector('[data-guide-forward], [data-guide-topic] .guide-actions button')?.focus({preventScroll:true});return;
 }
 if(name==='guide-next'||name==='guide-back'||name==='guide-jump'){
  if(!tourOrigin||el.dataset.value!==tourOrigin.topic||!app.querySelector('[data-guide-mode="tour"]'))return;
  const index=name==='guide-jump'?el.selectedIndex:tourPosition+(name==='guide-next'?1:-1);
  if(index<0||index===tourPosition)return;
  tourPosition=index;
  refreshGuidance();
  const next=app.querySelector(name==='guide-back'?'[data-action="guide-back"]':'[data-guide-forward]');
  (next??app.querySelector('[data-guide-forward]'))?.focus({preventScroll:true});return;
 }
 if(name==='guide-skip'||name==='guide-complete'){
  const topic=guideTopic(),target=app.querySelector('[data-guide-target]'),origin=tourOrigin;
  await rememberGuide(topic,name==='guide-skip'?'skipped':'completed');ui.guideReplay=null;ui.guideCelebrate=null;
  coachCleanup();coachCleanup=()=>{};app.querySelector('.coach-popover')?.remove();
  if(origin&&origin.topic===topic&&origin.owner===guideOwner()){
   if(origin.tab)selectTab(document.getElementById(origin.tab));
   app.querySelector('.help-launcher')?.focus({preventScroll:true});window.scrollTo({top:origin.y,behavior:'instant'});
  }else(target?.matches('button,input,textarea,select')?target:app.querySelector('.help-launcher'))?.focus({preventScroll:true});
  tourPosition=0;tourOrigin=null;studyMeter.enter(timeOnTask());return;
 }
 if(name==='memory-open'||name==='memory-again'){
  await saveDraft();const saved=[...events].reverse().find(e=>e.kind==='mission'&&e.payload?.experience==='memory-pairs-v1'&&restoreMemory(e.payload.session,littleWords));
  const topic=ui.screen==='little'?(ui.littleTopic??0):0;
  ui.memory=name==='memory-open'&&!topic&&saved?(restoreMemory(saved.payload.session,littleWords)??createMemory(littleWords)):createMemory(littleWords,name==='memory-again'?(ui.memory?.offset??0)+3:topic);ui.screen='memory';render(true);return;
 }
 if(name==='memory-flip'){
  const previous=ui.memory,next=flipMemory(previous,Number(el.dataset.value),littleWords);if(JSON.stringify(next)===JSON.stringify(previous))return;
  await append('mission',{experience:'memory-pairs-v1',session:next});ui.memory=next;if(next.turns>previous.turns)await rememberGuide('memory');render();
  if(next.found.length===3&&previous.found.length<3){
   // The completion dialog already explains the next action. A second
   // overlay would steal focus as soon as the learner dismisses it.
   introductions.quiet();
   await showDialog({title:t('Three pairs, well spotted!','Tìm đủ ba đôi rồi!'),message:t('Say the picture names together, then try a new set.','Cùng đọc tên các hình bằng tiếng Anh, rồi thử bộ thẻ mới nhé.'),confirmLabel:t('Keep playing','Chơi tiếp'),celebrate:true});
  }
  return;
 }

 if(name.startsWith('little-')){await handleLittle(name,el.dataset.value);return;}
 if(name==='quick-start'){await openQuick();return;}
 if(name.startsWith('workshop-')){await workshopAction(name,el.dataset.value);return;}

 if(name==='dismiss-error'){ui.error='';render();return;}if(name==='dismiss-notice'){ui.notice='';render();return;}
 if(name==='guidance-language'){await changeGuidance(el.dataset.value);return;}
 if(name==='start-traveler'){ui.discovery=null;await saveDraft();ui.entering=true;ui.screen='profiles';render(true);app.querySelector('#traveler-name')?.focus({preventScroll:true});return;}
 if(name==='entry-back'){ui.discovery=null;ui.entering=false;render(true);return;}
 if(name==='collect-discovery'){if(!canCollect(currentMission(),progress))throw new Error(t('Finish the remaining connections first.','Hoàn thành các chặng còn lại nhé.'));if(!progress.rewards.has(ui.mission))await append('mission',{missionId:ui.mission,experience:'story-v1'});ui.stage='world';render(true);return;}
 if(name==='route-game'){await saveDraft();ui.stage='route';render(true);return;}
 if(name==='picture-play'){await saveDraft();ui.pictureIndex=0;ui.pictureFound=[];ui.pictureFeedback=null;ui.screen='pictures';render(true);return;}
 if(name==='picture-listen'){speakText(pictureItems[ui.pictureIndex].adultCue.en);return;}
 if(name==='picture-pick'){const item=pictureItems[ui.pictureIndex];if(!item||ui.pictureFeedback==='found')return;await rememberGuide('pictures');ui.pictureFeedback=el.dataset.value===item.answerId?'found':'again';if(ui.pictureFeedback==='found'&&!ui.pictureFound.includes(item.id)){if(!progress.pictureFinds.has(item.id))await append('mission',{experience:'picture-play-v1',itemId:item.id});ui.pictureFound.push(item.id);}render();app.querySelector('.picture-feedback')?.scrollIntoView({block:'nearest',behavior:'instant'});return;}
 if(name==='picture-next'){if(ui.pictureFeedback!=='found')return;ui.pictureIndex++;ui.pictureFeedback=null;render(true);return;}
 if(name==='picture-restart'){ui.pictureIndex=0;ui.pictureFound=[];ui.pictureFeedback=null;render(true);return;}
 if(name==='profiles'){ui.entering=false;await navigate('profiles');return;}
 if(['home','family','atlas','library','adventures','journal','review','settings','account'].includes(name)){await navigate(name);if(name==='settings')cloud.prepare?.().catch(reportError);return;}
 if(name==='choose-profile'){ui.discovery=null;await saveDraft();await selectProfile(el.dataset.id);render(true);return;}
 if(name==='dependent'){await selectProfile(el.dataset.id);ui.screen='journal';render(true);return;}
 if(name==='mode'){await saveDraft();profile=await store.updateProfile(profile.id,{settings:{mode:el.dataset.value}});setPreferences();render();return;}
 if(name==='region'){await saveDraft();profile=await store.updateProfile(profile.id,{journey:{region:el.dataset.value}});render(true);return;}
 if(name==='finish-onboard'){await navigate('entry');return;}
 if(name==='study-reading'){
  await navigate('library');
  const summary=app.querySelector('[data-study-category="reading"]');
  if(summary){summary.parentElement.open=true;summary.focus({preventScroll:true});summary.scrollIntoView({block:'nearest'});}
  return;
 }
 if(name==='study-page'&&ui.screen==='library'){
  ui.pathPage=Math.max(0,Number.parseInt(el.dataset.value,10)||0);ui.pathLevel=profile.journey.region;ui.pathOwner=profile.id;
  render();app.querySelector('.path-lesson')?.focus();return;
 }
 if(name==='study-begin'){await beginMission(el.dataset.id,null,true);return;}
 if(name==='begin'){
  if(ui.screen==='adventures'&&!events.some(e=>e.kind==='mission'&&e.payload?.experience==='adventure-map-intro-v1'))await append('mission',{experience:'adventure-map-intro-v1'});
  ui.briefStep=null;await beginMission(el.dataset.id);return;
 }
 if(name==='review-item'){const a=content().activities.get(el.dataset.id);await beginMission(a.missionId,a);return;}
 if(name==='activity'){await saveDraft();initActivity(content().activities.get(el.dataset.id));ui.stage=!ui.studySession&&profile.settings.mode==='kids'&&!ui.review?'clue':'activity';render(true);return;}
 if(name==='investigate'){ui.stage='clue';render(true);return;}
 if(name==='ready'){ui.stage='activity';render(true);return;}
 if(name==='board'||name==='world'){await saveDraft();globalThis.speechSynthesis?.cancel();ui.stage='world';ui.feedback=null;render(true);return;}
 if(name==='trail-next'){await continueTrail();return;}
 if(['studio','studio-conversations','studio-dictation','studio-stories'].includes(name)){
  await openStudio(name==='studio'?'retell':name.slice(7));return;
 }
 if(name.startsWith('studio-')){await studioAction(name,el.dataset.value);return;}
 if(name==='world-inspect'){ui.worldInspected=[Number(el.dataset.x),Number(el.dataset.y)];render();return;}
 if(name==='world-move'){const command=el.dataset.value;if(profile.settings.mode==='kids')await runWorld([command]);else if(profile.settings.mode==='serious'){const plan=parseWorldPlan(ui.worldPlan??'');if(plan.length>=40)throw new Error(t('Run or clear this route before adding more.','Chọn “Thử lộ trình” hoặc “Xóa kế hoạch” trước khi thêm bước.'));ui.worldPlan=[...plan,command].join(' ');render();}else{ui.worldQueue??=[];if(ui.worldQueue.length>=40)throw new Error(t('Try your plan before adding more steps.','Thử kế hoạch trước khi thêm bước.'));ui.worldQueue.push(command);render();}return;}
 if(name==='world-run'){const commands=profile.settings.mode==='serious'?parseWorldPlan(ui.worldPlan??''):ui.worldQueue??[];if(!commands.length)throw new Error(t('Add a few route commands first.','Thêm lệnh đi trước nhé.'));await runWorld(commands);ui.worldQueue=[];ui.worldPlan='';render();return;}
 if(name==='world-clear'){ui.worldQueue=[];ui.worldPlan='';render();return;}
 if(name==='world-reset'){await saveWorld([]);ui.worldQueue=[];ui.worldPlan='';ui.worldRoute=null;render();return;}
 if(name==='world-translate'){ui.worldTranslation=!ui.worldTranslation;await saveWorld(progress.worlds.states[currentBoard().id]?.commands??[]);return;}
 if(name==='world-hint'){ui.worldHint=true;await saveWorld(progress.worlds.states[currentBoard().id]?.commands??[]);return;}
 if(name==='world-route'){ui.worldHint=true;ui.worldRoute=findRoute(currentBoard());await saveWorld(progress.worlds.states[currentBoard().id]?.commands??[]);return;}
 if(name==='choose'){
  ui.answer=el.dataset.value;queueDraft();clearResponseValidation();
  // Selection changes the answers, not the page. Keep DOM identity, focus,
  // navigation and all in-flight motion intact.
  for(const option of app.querySelectorAll('[data-action="choose"]')){const chosen=option.dataset.value===ui.answer;option.classList.toggle('chosen',chosen);option.setAttribute('aria-pressed',String(chosen));}
  animateVisual(el,[{transform:'scale(.97)'},{transform:'none'}]);refreshGuidance();return;
 }
 if(name==='move'){const i=ui.answer.indexOf(el.dataset.id),j=i+Number(el.dataset.dir);if(j>=0&&j<ui.answer.length){[ui.answer[i],ui.answer[j]]=[ui.answer[j],ui.answer[i]];ui.guideOrderFor=ui.activity;}queueDraft();render();return;}
 if(name==='submit'){await submit();return;}
 if(['practice-help','practice-word','practice-hint'].includes(name)){
  if(!['mission','quick'].includes(ui.screen)||ui.stage!=='activity')return;
  const activity=currentActivity(),support=practiceSupport(pack,activity?.id);if(!support)return;
  if(name==='practice-help'){
   if(!ui.practiceHelp){
    // Even a curated term list can draw attention to an answer-bearing phrase.
    await append('support',{activityId:activity.id,reason:'vocabulary-menu'});
    if(!ui.feedback)ui.supported=true;
   }
   ui.practiceHelp=!ui.practiceHelp;await saveDraft();render();return;
  }
  const index=Number(el.dataset.value);if(name==='practice-word'&&(!Number.isInteger(index)||!support.terms[index]))return;
  if(name==='practice-hint'&&!support.hint)return;
  // Failed writes never expose assisted material as an independent response.
  await append('support',{activityId:activity.id,reason:name==='practice-word'?'vocabulary-lookup':'contextual-hint'});
  // Post-answer review cannot relabel the immutable submitted response.
  if(!ui.feedback)ui.supported=true;
  ui.practiceHelp=true;ui.practiceTerm=name==='practice-word'?index:ui.practiceTerm;ui.practiceHint=name==='practice-hint'||ui.practiceHint;
  await saveDraft();render();return;
 }
 if(name==='retry'){ui.feedback=null;ui.supported=true;ui.showModel=false;render();return;}
 if(name==='reveal'||name==='model'){const activity=currentActivity();await append('support',{activityId:activity.id,reason:'answer-revealed'});ui.showModel=true;ui.supported=true;queueDraft();render();return;}
 if(name==='next'){await advance();return;}
 if(name==='start-placement'){await saveDraft();startPlacement();return;}
 if(name==='placement-begin'){beginPlacement();return;}
 if(name==='placement-exit'){ui.discovery=null;await navigate(learningStart().established?'home':'entry');return;}
 if(name==='placement-manual'){
  if(!LEVELS.includes(el.dataset.value))return;await chooseLearningStart('reader',el.dataset.value);return;
 }
 if(name==='placement-next'||name==='placement-skip'){
  const a=content().activities.get(ui.placementActivity);if(!a)return;
  const result=assess(a,ui.answer);if(name==='placement-next'&&!result.complete){responseValidation(t('Choose a response, or choose “Not sure yet”.','Chọn câu trả lời hoặc chọn “Tôi chưa chắc”.'));return;}
  ui.error='';ui.errorSource=null;
  const next=[...ui.placement,{activityId:a.id,answer:name==='placement-skip'?null:structuredClone(ui.answer),skipped:name==='placement-skip',seenBefore:placementExposures().includes(a.id)}];
  await append('placement',{method:ui.placementMethod,sessionId:ui.placementSession,stage:'progress',responses:next});
  ui.placement=next;preparePlacementItem();render(true);return;
 }
 if(name==='accept-placement'){
  if(ui.placementActivity)return;const recommendation=placementResult();
  if(recommendation.count<4)return;profile=await store.updateProfile(profile.id,{journey:{region:recommendation.level,onboarded:true}});
  await append('placement',{...recommendation,sessionId:ui.placementSession,stage:'accepted'});ui.workshopSpace=null;
  const discovery=ui.discovery;ui.discovery=null;
  if(discovery){await action(discovery,{dataset:{}});return;}
  await navigate('home');return;
 }
 if(name==='speak'){speakText(currentActivity().context);return;}
 if(name==='export'){await saveDraft();const data=accountBackup(await store.exportAll(),ui.cloudStatus),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`unfolding-atlas-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);ui.notice=t('Backup exported. Keep it somewhere private.','Đã tải bản sao lưu. Hãy giữ tệp ở nơi riêng tư.');render();return;}
 if(name==='import'){document.querySelector('#import-file').click();return;}
 if(name==='persist'){const granted=await navigator.storage?.persist?.();ui.notice=granted?t('This browser granted persistent storage. Backups are still useful.','Trình duyệt đã cho phép giữ dữ liệu lâu dài trên máy. Bạn vẫn nên tải bản sao lưu.'):t('Persistent storage was not granted. Local saving still works; keep a backup.','Trình duyệt chưa cho phép giữ dữ liệu lâu dài. Bạn vẫn có thể lưu trên máy. Hãy tải thêm bản sao lưu để phòng khi mất dữ liệu.');render();return;}
 if(name==='cloud-panel'){ui.showCloud=true;await cloud.prepare();render();app.querySelector('.cloud-panel summary,.cloud-panel button')?.focus({preventScroll:true});return;}
 if(name==='cloud-link-cancel'){ui.linkConfirm=false;render();return;}
 if(name==='cloud-link-confirm'){if(!ui.linkConfirm||!profile||!ui.cloudStatus.approved||ui.linkConfirm.uid!==ui.cloudStatus.uid||ui.linkConfirm.profileId!==profile.id)return;const linkingId=profile.id;await cloud.linkProfile(linkingId);await cloud.sync(linkingId);ui.linkConfirm=false;await refresh();render();return;}
 if(name==='family-invitations'){await cloud.listFamilyInvitations();render();return;}
 if(name==='family-revoke-invite'){await cloud.revokeFamilyInvitation(el.dataset.email);render();return;}
 if(name==='cloud-refresh'){ui.error='';await cloud.refreshAccess();render();return;}
 if(name==='cloud-request'){ui.error='';await cloud.requestFamilyAccess();render();return;}
 if(name==='family-refresh'){await cloud.listFamilyRequests();render();return;}
 if(name==='family-approve'||name==='family-block'){
  if(name==='family-block'&&!confirm(t('Turn off cloud access for this person? Their local travelers and saved cloud history are kept.','Tắt quyền lưu trực tuyến của thành viên này? Hồ sơ trên máy và lịch sử đã lưu trong tài khoản vẫn được giữ nguyên.')))return;
  await cloud.setFamilyAccess(el.dataset.id,name==='family-approve');render();return;
 }
 const operations={'cloud-signin':async()=>{ui.error='';ui.showCloud=true;await cloud.signIn();ui.entering=false;ui.screen='account';if(ui.cloudStatus.uid)ui.notice=t('You’re signed in.','Bạn đã đăng nhập.');},'cloud-signout':async()=>{await cloud.signOut();ui.linkConfirm=false;await refresh();ui.screen='account';},'cloud-link':()=>{ui.linkConfirm={uid:ui.cloudStatus.uid,profileId:profile.id};ui.screen='account';},'cloud-sync':async()=>{await cloud.sync(profile.id);if(ui.cloudStatus.code==='cloud/sync-complete')ui.notice=t('Your progress is saved to your account.','Tiến độ đã lưu vào tài khoản.');},'cloud-restore':()=>cloud.restoreProfiles(),'cloud-delete':async()=>{if(!await showDialog({title:t('Delete the online copy?','Xóa bản lưu trực tuyến?'),message:t('Local progress stays on this device. This removes only the copy saved to your account.','Tiến độ trên thiết bị vẫn được giữ. Thao tác này chỉ xóa bản lưu trong tài khoản.'),confirmLabel:t('Delete online copy','Xóa bản trực tuyến'),cancelLabel:t('Cancel','Hủy')}))return;return cloud.deleteRemoteProfile(profile.id);}};
 if(operations[name]){await saveDraft();await operations[name]();await refresh();render();}
}
// Background work may fail while a foreground action still owns the interaction
// lock. Only run() releases that lock, after its awaited operation finishes.
function clearResponseValidation(){
 ui.responseValidation=false;app.querySelector('#response-validation')?.remove();
 for(const el of app.querySelectorAll('[aria-errormessage="response-validation"]')){el.removeAttribute('aria-invalid');el.removeAttribute('aria-errormessage');}
}
function responseValidation(message){
 clearResponseValidation();ui.responseValidation=true;coachCleanup();coachCleanup=()=>{};app.querySelector('.coach-popover')?.remove();
 const area=app.querySelector('.activity-actions,.orientation .button-row');if(!area)return;
 const note=document.createElement('p');note.id='response-validation';note.className='response-validation';note.setAttribute('role','alert');note.textContent=message;area.before(note);
 const emptyEditor=[...app.querySelectorAll('[data-answer="gap"],[data-answer="writing"]')].find(el=>!el.value.trim());
 const target=emptyEditor??app.querySelector('.match-row select:has(option[value=""]:checked),.rubric input:not(:checked),.choice-grid button,[data-answer="gap"],[data-answer="writing"]');
 if(target){target.setAttribute('aria-invalid','true');target.setAttribute('aria-errormessage',note.id);target.focus({preventScroll:true});}
 note.scrollIntoView({block:'nearest',behavior:'instant'});animateVisual(note,[{opacity:0},{opacity:1}]);
}
let errorDialog=null;
function reportError(error,returnFocus=document.activeElement){
 ui.errorSource=error;ui.error=errorMessage(error);
 if(errorDialog){const copy=document.querySelector('.atlas-dialog.error #atlas-dialog-message');if(copy)copy.textContent=ui.error;return;}
 coachCleanup();coachCleanup=()=>{};app.querySelector('.coach-popover')?.remove();
 // Reopen only the same navigation control for the same learner. Never
 // simulate a form submission or an assessment action in response to an error.
 const owner=profile?.id;
 const entry=returnFocus?.dataset;
 const lesson=entry?.action==='path-unit'&&returnFocus.hasAttribute('data-exam-lesson')&&ui.screen==='academic'&&!academic.set;
 const shelf=lesson?recoveryShelf('academic-track',academic.track):recoveryShelf(entry?.action,entry?.value);
 const retry=error?.code==='SECTION_NETWORK'&&!ui.updateReady&&returnFocus?.matches?.('button[data-action]')&&
  (shelf||entry.action==='path-unit');
 const reload=retry&&owner&&shelf&&/importing a module script failed/i.test(error.cause?.message)&&
  (['home','library'].includes(ui.screen)||lesson);
 const back=t('Back to what I was doing','Quay lại');
 errorDialog=showDialog({
  title:error?.code?.startsWith('SECTION_')?t('Couldn’t open this section','Chưa mở được mục này'):t('Let’s get you back on track','Cùng tiếp tục nhé'),
  message:reload?t('Check your connection, then reload Atlas to reopen this section. Your saved work will be kept.','Kiểm tra kết nối rồi tải lại trang để mở lại mục này. Tiến độ đã lưu vẫn được giữ nguyên.'):ui.error,
  confirmLabel:reload?t('Reload and retry','Tải lại và thử lại'):retry?t('Try again','Thử lại'):back,cancelLabel:retry?back:null,error:true,returnFocus
 }).then(confirmed=>{
  errorDialog=null;ui.error='';ui.errorSource=null;
  if(!confirmed||!retry||profile?.id!==owner)return;
  if(reload&&navigator.onLine){reopenSection(owner,shelf);return;}
  if(returnFocus.isConnected)returnFocus.click();
 });
}
async function run(task,initiator=document.activeElement){
 if(ui.busy)return;
 ui.busy=true;app.setAttribute('aria-busy','true');
 const finishWait=foregroundWait(initiator,t);
 try{await task();}catch(error){finishWait();reportError(error,initiator);}
 finally{
  ui.busy=false;app.setAttribute('aria-busy','false');finishWait();introductions.ready();
  if(pendingHistory){const {state}=pendingHistory;pendingHistory=undefined;queueMicrotask(()=>visitHistory(state));}
  else updates.check();
 }
}
// Restrict suggestions to the same catalogue and explicit filters as the shelf.
function searchScope(input){
 const form=input.form;
 if(input.hasAttribute('data-clip-query'))return {pack:'study',kinds:['clip']};
 if(input.dataset.contextFilter)return {pack:'context',ids:contextModule.contextIds(contextState,events)};
 const filters=Object.fromEntries(new FormData(form));
 switch(form.dataset.form){
  case 'academic-filter':return academicModule.examSearchScope(academic.track,filters.status,form.querySelector('[data-exam-type-picker]').value,events);
  case 'lesson-search':return courseModule.courseSearchScope(courseState);
  case 'collection-search':return courseState.page==='grammar'?
   {pack:'study',kinds:['grammar'],level:courseState.grammarBand??courseState.level}:courseModule.courseSearchScope(courseState);
  case 'shelf-search':return {pack:'study',kinds:['reader'],ids:courseModule.readerIds(courseState)};
  case 'scene-search':return {pack:'study',kinds:['scene'],ids:form.dataset.searchIds.split(' ')};
  case 'route-search':return {pack:'study',kinds:['path'],ids:form.dataset.searchIds.split(' ')};
  case 'book-filter':return pathModule.bookSearchScope(pathState,filters,events);
  case 'drill-filter':return {pack:'drills',ids:pathModule.drillIds(filters)};
  case 'field-search':return {pack:'fields',tag:filters.strand,level:filters.level};
 }
}

async function openSearchHit(hit,input){
 if(!canSearch())return;
 const owner=profile.id,{id,tag,kind}=hit;
 const localExam=input?.form?.dataset.form==='academic-filter';
 if(['track','type','paper'].includes(kind)){
  const status=localExam?input.form.elements.status.value:'';
  const type=kind==='type'?id:localExam?academic.catalog?.type:'';
  const catalog={status,type};
  if(kind==='paper')Object.assign(catalog,{paper:id,query:hit.title[0]});
  academicModule??=await loadSection(()=>import('./academic.js'));
  await academicModule.preparePapers(events);
  if(owner!==profile?.id)return;
  if(kind==='paper'&&!academicModule.isPracticePaper(tag,id))throw Error(t('Reconnect to open this set.','Hãy kết nối mạng để mở đề này.'));
  await saveDraft();
  if(owner!==profile?.id)return;
  academic={owner,track:tag,catalog,panel:kind==='track'?'lessons':'practice'};
  if(place?.screen==='academic')place.tab=null;
  await navigate('academic');
  if(kind!=='track'){
   const results=document.getElementById('exam-results');
   results?.focus({preventScroll:true});results?.scrollIntoView({block:'nearest'});
  }
  return;
 }
 if(kind==='context')return input?contextAction('context-open',{dataset:{value:id}}):visitContext({},id);
 if(kind==='mission')return beginMission(id,null,true);
 if(['clip','story','scene'].includes(kind)){
  if(input&&kind==='clip')return studioAction('studio-change-recording',id);
  if(input&&kind==='scene')return studioAction('studio-scenario',id);
  return openStudio({clip:'dictation',story:'stories',scene:'conversations'}[kind],hit);
 }
 const route={course:'course-unit',audio:'course-unit',reader:'course-book',grammar:'course-note',
  path:'path-unit',field:input?'path-field-open':'path-search-field',drill:input?'path-drill-track':'path-search-drill',
  lesson:input?'path-book-open':'path-search-book',listening:input?'path-book-open':'path-search-book',extract:input?'path-book-open':'path-search-book'}[kind];
 if(route)await action(route,{dataset:{value:id,kind}});
}
const finder=installSearch({app,t,scopeFor:searchScope,shortcut:button=>button.click(),
 select:(hit,input)=>run(()=>openSearchHit(hit,input),{dataset:{action:'open-search-hit'}})});
app.addEventListener('keydown',tabKeyboard);
app.addEventListener('click',e=>{
 const summary=e.target.closest('summary[data-study-category]');
 if(atlasTour&&summary&&atlasTour.route[atlasTour.index].expand===summary.dataset.studyCategory){
  e.preventDefault();run(()=>tourAction('atlas-next'),summary);return;
 }
 const el=e.target.closest('[data-action]');if(!el)return;e.preventDefault();if(el.disabled)return;run(()=>action(el.dataset.action,el),el);});
// Keep the editor active through the compatibility mouse event. Cancelling a
// touch pointerdown can also suppress the activation click in WebKit.
app.addEventListener('mousedown',e=>{
 if(e.target.closest?.('[data-action="studio-repeat-clip"]')&&document.activeElement?.hasAttribute('data-dictation-answer'))e.preventDefault();
});
app.addEventListener('playing',e=>{
 if(e.target.matches?.('audio[data-story-voice]'))e.target.nextElementSibling.hidden=true;
 if(e.target.matches?.('audio[data-dictation-audio],audio[data-studio-narration]')){
  const note=app.querySelector('[data-studio-audio-error]');if(note)note.hidden=true;
 }
},true);
app.addEventListener('ended',e=>{if(ui.screen==='course'&&e.target.matches?.('audio[data-course-clip]'))courseState?.heard?.add(e.target.dataset.courseClip);},true);
app.addEventListener('ended',e=>{
 const d=studioState?.dictation,player=e.target;
 if(ui.screen==='studio'&&studioState?.owner===profile?.id&&studioState?.page==='dictation'&&player.dataset?.dictationAudio===d?.clipId&&d&&!d.feedback){
  // A seek to the end does not constitute hearing the entire sentence.
  let played=0;for(let i=0;i<player.played.length;i++)played+=player.played.end(i)-player.played.start(i);
  if(played>=player.duration-.2){
   d.heard=true;queueDraft();
   const status=app.querySelector('#dictation-check[data-need="audio"]');if(status)status.hidden=true;
  }
 }
},true);
app.addEventListener('error',e=>{
 if(e.target.matches?.('audio[data-story-voice]'))e.target.nextElementSibling.hidden=false;
 if(ui.screen==='studio'&&e.target.matches?.('audio[data-dictation-audio],audio[data-studio-narration]')){
  const note=app.querySelector('[data-studio-audio-error]');if(note)note.hidden=false;
 }
},true);
app.addEventListener('toggle',e=>{
 if(ui.screen==='help'&&app.contains(e.target)&&e.target.matches('[data-help-article]'))guideBook.handleUserGuide(e.target,helpFilter);
},true);
app.addEventListener('paper-change',e=>{
 if(ui.screen!=='academic'||academic.owner!==profile?.id||!academic.answers||
    e.target!==app.querySelector('exam-workspace')||e.target.dataset.edition!==academic.set)return;
 academic.workspace=e.detail;
 const marker=app.querySelector('[data-academic-save]');if(marker)marker.textContent=t('Saving…','Đang lưu…');
 saveExamDraft(academic).catch(reportError);
});
app.addEventListener('input',e=>{
 if(e.target.form?.dataset.form==='shelf-page'){syncPageJump(e.target);return;}
 if(ui.screen==='paths'&&pathState?.study&&e.target.closest('[data-form="book-answer"]')){
  pathState.typed=e.target.value.slice(0,220);pathState.dirty=true;
  if(!e.isComposing)queueDraft();return;
 }
 if(ui.screen==='paths'&&pathState?.round&&e.target.closest('[data-form="drill-answer"]')){
  pathState.typed=e.target.value.slice(0,220);pathState.dirty=true;
  if(!e.isComposing)queueDraft();return;
 }
 if(ui.screen==='help'&&e.target.matches('[data-guide-query]')){if(!e.isComposing)guideBook.handleUserGuide(e.target,helpFilter);return;}
 if(ui.screen==='workshops'&&contextState?.owner===profile?.id){
  if(contextModule.editContext(contextState,e.target,app,events,t))queueDraft();
  return;
 }
 if(e.target.hasAttribute('data-dictation-answer')&&ui.screen==='studio'&&studioState?.page==='dictation'&&studioState.owner===profile?.id){
  studioState.dictation.answer=e.target.value;studioState.dictation.dirty=true;queueDraft();return;
 }
 const el=e.target;if(ui.submitting)return;
 if(ui.screen==='checks'&&el.closest('[data-form="personal-check"]')){queueDraft();return;}
 if(el.hasAttribute('data-little-topic')){ui.littleTopic=Number(el.value);return;}
 if(ui.screen==='course'&&el.hasAttribute('data-course-index')&&courseState?.answers){
  courseState.answers[Number(el.dataset.courseIndex)]=el.value;
  const tracker=app.querySelector('.course-tracker');
  if(tracker){
   const {filled,status,action}=courseModule.courseNavigation(courseState.answers,t);
   const meter=tracker.querySelector('progress');
   if(meter.value!==filled){
    meter.value=filled;
    tracker.querySelector('[role=status]').textContent=status;
    tracker.querySelector('button').textContent=action;
   }
  }
  queueDraft();return;
 }
 if(ui.screen==='academic'&&el.hasAttribute('data-academic-index')){
  const state=academicState();if(!state.answers)return;
  if(state.rehearsal && Date.now()>=academicModule.paperDeadline(state,academicModule.lookupSet(state.set)))return;
  state.answers[Number(el.dataset.academicIndex)]=el.value;
  const marker=app.querySelector('[data-academic-save]');if(marker)marker.textContent=t('Saving answers…','Đang lưu câu trả lời…');
  clearTimeout(examDraftTimer);
  if(el.type==='radio')saveExamDraft(state).catch(reportError);
  else examDraftTimer=setTimeout(()=>saveExamDraft(state).catch(reportError),300);
  return;
 }
 if(el.dataset.answer==='gap')ui.answer=el.value;
 if(el.dataset.answer==='writing')ui.answer={...ui.answer,text:el.value};
 if(el.hasAttribute('data-world-plan'))ui.worldPlan=el.value;
 if(el.dataset.answer){clearResponseValidation();queueDraft();if(!e.isComposing)refreshGuidance({preserveViewport:true});}
});
app.addEventListener('compositionend',e=>{if(e.target.dataset.answer&&!ui.submitting)refreshGuidance({preserveViewport:true});});
app.addEventListener('focusout',e=>{if(e.target.matches('[data-answer="gap"],[data-answer="writing"]'))requestAnimationFrame(()=>{if(!ui.busy&&!document.activeElement?.matches('[data-answer="gap"],[data-answer="writing"]'))refreshGuidance();});});
app.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.dataset.answer==='gap'&&!ui.feedback){e.preventDefault();run(()=>ui.screen==='placement'?action('placement-next',e.target):submit());}});
app.addEventListener('keydown',e=>{const direction={ArrowUp:'N',ArrowRight:'E',ArrowDown:'S',ArrowLeft:'W'}[e.key];if(direction&&e.target.closest('.expedition-grid')){e.preventDefault();run(async()=>{await action('world-move',{dataset:{value:direction}});app.querySelector('.world-cell.nim-here')?.focus({preventScroll:true});});}});
app.addEventListener('toggle',e=>{if(e.target.classList?.contains('cloud-panel')&&app.contains(e.target)){const opening=e.target.open&&!ui.showCloud;ui.showCloud=e.target.open;if(opening)cloud?.prepare().catch(reportError);}},true);
const handleChange=e=>run(async()=>{
 const el=e.target;
 if(ui.screen==='help'&&el.matches('[data-help-group]')){guideBook.handleUserGuide(el,helpFilter);return;}
 if(el.hasAttribute('data-guide-jump')){await action('guide-jump',el);return;}
 if(el.hasAttribute('data-tour-jump')){await tourAction('atlas-jump',el.value);return;}
 if(el.hasAttribute('data-exam-type-picker')){await action('academic-type',{dataset:{value:el.value}});return;}
 if(el.hasAttribute('data-little-topic')){ui.littleTopic=Number(el.value);return;}
 if(el.hasAttribute('data-studio-item')){ui.studioId=el.value;globalThis.speechSynthesis?.cancel();render();}
 if(el.hasAttribute('data-scene-filter')){await studioAction('studio-scene-band',el.value);return;}
 if(el.dataset.setting==='language')await changeGuidance(el.value);
 else if(el.dataset.setting){await saveDraft();profile=await store.updateProfile(profile.id,{settings:{[el.dataset.setting]:el.dataset.setting==='sound'?el.value==='true':el.value}});setPreferences();render();}
 if(el.dataset.journey){profile=await store.updateProfile(profile.id,{journey:{[el.dataset.journey]:el.value}});render();}
 if(el.dataset.match){clearResponseValidation();ui.answer={...ui.answer,[el.dataset.match]:el.value};queueDraft();refreshGuidance();}
 if(el.dataset.check!==undefined){clearResponseValidation();const set=new Set(ui.answer.checks);el.checked?set.add(Number(el.dataset.check)):set.delete(Number(el.dataset.check));ui.answer={...ui.answer,checks:[...set]};queueDraft();refreshGuidance();}
 if(el.id==='import-file'&&el.files[0]){const file=el.files[0];el.value='';if(file.size>STORE_LIMITS.importBytes)throw new Error(t('Backup is too large.','Bản sao quá lớn.'));const text=await file.text();let data;try{data=JSON.parse(text);}catch{throw Object.assign(new Error(),{code:'BACKUP_JSON'});}await store.importAll(data,{accountUid:ui.cloudStatus.uid??null});await refresh();ui.notice=t('Backup validated and merged. Existing history was preserved.','Atlas đã kiểm tra và gộp dữ liệu từ tệp sao lưu. Lịch sử hiện có vẫn được giữ nguyên.');render();}
});
// Firefox can emit change and submit in the same task on Enter. An idle
// search change must never acquire the foreground lock ahead of submission.
// Cancel before a navigation click so the new page can still offer its own tour.
// A drag can begin on ordinary prose, including text selected for a note.
for(const kind of ['pointerdown','keydown','wheel','touchstart','input','compositionstart','play']){
 app.addEventListener(kind,introductions.quiet,{capture:true,passive:true});
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)introductions.ready();});
// Native controls don't pass through action(). Let learners use the lit control
// immediately, without replacing the form, resetting audio, or moving focus.
function yieldPageTour(event){
 if(event.target.closest('[data-guide-mode]'))return;
 const help=tourOrigin?.topic==='help-page';
 // Opening the highlighted explanation also ends a manually replayed tour.
 const explaining=event.type==='click'&&event.target.closest('[data-guide-group] summary[data-guide-target]');
 if((!tourOrigin?.automatic&&!help&&!explaining)||!event.target.closest('input,textarea,select,[data-dictation-picker],summary,audio,video,button[data-explanation],[data-read-source],[contenteditable=true]'))return;
 const bubble=app.querySelector('[data-guide-mode="tour"]');
 if(help&&event.target.matches('summary'))event.target.closest('[data-help-preview]')?.removeAttribute('data-help-preview');
 if(bubble)closePageTour(bubble);
}
for(const kind of ['pointerdown','focusin','click','input','play','change'])app.addEventListener(kind,yieldPageTour,true);
// Highlighting text for a note is already a deliberate action. Leave the
// selection and the toolbar usable, even when the first tour just opened.
document.addEventListener('selectionchange',()=>{
 if(!tourOrigin?.automatic)return;
 const selection=document.getSelection(),bubble=app.querySelector('[data-guide-automatic]');
 if(bubble&&selection&&!selection.isCollapsed&&app.contains(selection.anchorNode)&&!bubble.contains(selection.anchorNode))closePageTour(bubble);
});
app.addEventListener('change',event=>{
 if(event.target.matches('[data-auto-tours]')&&profile){introductions.setEnabled(profile.id,event.target.checked);return;}
 if(event.target.matches('[data-help-group],[data-tour-jump],[data-guide-jump],[data-exam-type-picker],[data-little-topic],[data-studio-item],[data-scene-filter],[data-setting],[data-journey],[data-match],[data-check]'))handleChange(event);
});
importInput.addEventListener('change',handleChange);
app.addEventListener('compositionend',e=>{
 if(ui.screen==='help'&&e.target.matches('[data-guide-query]'))guideBook.handleUserGuide(e.target,helpFilter);
});
app.addEventListener('submit',e=>{e.preventDefault();const form=e.target,data=new FormData(form,e.submitter);run(async()=>{
 if(form.dataset.form==='shelf-page'){
  const {destination}=form.dataset,input=form.elements.namedItem('page');
  const value=syncPageJump(input);
  if(value!==null)await action(destination,{dataset:{value}});
  return;
 }
 if(form.dataset.form==='scene-search'&&ui.screen==='studio'){
  studioState.sceneQuery=String(data.get('q')??'').trim().slice(0,80);studioState.scenePage=0;
  render();app.querySelector('.scene-tools [role=status]')?.focus();return;
 }
 if(form.dataset.form==='route-search'){await pathAction('path-route-search',form);return;}
 if(['field-search','field-answer','drill-answer','drill-filter','drill-number','book-answer','book-filter','book-position'].includes(form.dataset.form)){await pathAction('path-'+form.dataset.form,form);return;}
 if(form.dataset.form==='context-check'){await contextAction('context-check',form);return;}
 if(form.dataset.form==='studio-dictation'&&ui.screen==='studio'&&studioState?.page==='dictation'&&studioState.owner===profile?.id){
  const s=studioState,d=s.dictation;d.answer=String(data.get('dictation')??'');
  const result=studioModule.dictationResult(d);
  if(!result){
   const needAudio=!d.heard&&!d.transcriptUsed,notice=form.querySelector('#dictation-check');
   notice.textContent=needAudio?t('Listen to the whole sentence or open the transcript, then compare again.','Nghe hết câu hoặc mở lời thoại rồi so lại với câu bạn đã viết.'):t('Write some English words to compare.','Hãy viết vài từ tiếng Anh để so với bài mẫu.');
   notice.dataset.need=needAudio?'audio':'words';notice.hidden=false;
   notice.focus({preventScroll:true});notice.scrollIntoView({block:'nearest'});return;
  }
  await append('mission',result.payload);
  if(s===studioState&&s.owner===profile?.id&&ui.screen==='studio'){d.feedback=result.result;render();app.querySelector('[data-studio-feedback]')?.focus();}
  return;
 }
 if(form.dataset.form==='personal-check'&&ui.screen==='checks'){
  const row=checkModule.checkHistory(events).sessions.get(checkSession);if(!row||row.done)return;
  const answers=row.form.items.map((_,i)=>String(data.get('q'+i)??'').trim());
  if(!answers.every(Boolean))throw Error(t('Complete the three answers first.','Hãy trả lời cả ba câu.'));
  await append('mission',{experience:'personal-check-v1',phase:'finish',form:row.form.id,session:checkSession,answers});
  render(true);return;
 }
 if(form.dataset.form==='notebook-search'&&ui.screen==='review'){
  ui.noteQuery=String(data.get('text')??'').trim().slice(0,80);
  ui.noteLimit=12;ui.noteId=null;render();app.querySelector('.collection-summary')?.focus();return;
 }
 if(form.dataset.form==='home-reminder'&&ui.screen==='goals'&&profile){saveReminderForm(profile.id,form,data,t);return;}
 if(form.dataset.form==='study-reminder'&&ui.screen==='goals'){
  const stamp=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(profile.id)));
  const uid=Array.from(stamp.slice(0,12),b=>b.toString(16).padStart(2,'0')).join('');
  const text=calendarReminder(data.get('time'),data.get('frequency'),language(),uid,new Date(),learningGoal(events,learningStart().readerReady).minutes);
  const url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='atlas-study.ics';link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);return;
 }
 if(form.dataset.form==='family-assignment'){await setFamilyTask(data.get('task'));return;}
 if(form.dataset.form==='learning-goal'&&ui.screen==='goals'&&profile){
  const payload=goalPayload(data.get('direction'),Number(data.get('minutes')),Number(data.get('weekly')),data.has('trackTime'));
  if(!payload)return;
  await append('mission',payload);
  if(payload.direction!=='play'&&!learningStart().readerReady){
   ui.discovery=({exam:'academic',reading:'course-readings',conversation:'studio-conversations',listening:'studio-dictation',everyday:'course'})[payload.direction];
   await navigate('entry');return;
  }
  await navigate('home');return;
 }
 if(ui.screen==='course'&&['reading-check','word-recall','reader-lookup','lesson-search','collection-search','shelf-search'].includes(form.dataset.form)){
  const ctx=courseInteraction(courseState,'course');
  const result=await courseModule.handleLibraryForm(form.dataset.form,data,ctx);
  if(result&&ctx.active())renderCourseInteraction(result);
  return;
 }
 if(form.dataset.form==='word-search'&&ui.screen==='course'){
  const s=courseState,query=String(data.get('query')??'').trim().slice(0,60),ref=await courseModule.referenceRows(query);
  if(s!==courseState||s.owner!==profile?.id||ui.screen!=='course')return;Object.assign(s,{query,reference:ref,limit:20});render();return;
 }
 if(form.dataset.form==='course-paper'&&ui.screen==='course'){
  const s=courseState,payload=courseModule.courseSubmission(s,data,events);if(!payload)throw Error(t('Finish each answer first.','Bạn hãy trả lời đủ các câu.'));
  await append('mission',payload);if(s!==courseState||s.owner!==profile?.id||ui.screen!=='course')return;s.page='results';render(true);return;
 }
 if(form.dataset.form==='academic-filter'&&ui.screen==='academic'){
  const state=academicState();if(state.set||state.record||!academicModule.isAcademicTrack(state.track))return;
  state.catalog={...state.catalog,fromMethod:false,paper:undefined,query:String(data.get('query')??'').trim().slice(0,90),status:String(data.get('status')??''),page:0};
  render();document.getElementById('exam-results')?.focus();return;
 }
 if(form.dataset.form==='academic-plan'&&ui.screen==='academic'){
  const state=academicState(),plan=academicModule.examPlan(state.track,Number(data.get('minutes')),data.get('examDate'),data.get('target'));
  if(!plan)throw new Error(t('Check your plan details.','Hãy kiểm tra lại kế hoạch.'));
  await append('mission',{experience:'academic-plan-v1',...plan});
  if(profile?.id===state.owner&&academic===state&&ui.screen==='academic'){
   state.planEditing=false;render();app.querySelector('[data-action="academic-plan-edit"]')?.focus({preventScroll:true});
  }
  return;
 }
 if(form.dataset.form==='academic-paper'&&ui.screen==='academic'){
  const state=academicState(),set=academicModule.lookupSet(state.set);if(!set)return;
  const payload=academicModule.paperSubmission(state,set,data);
  if(!academicModule.academicResult(payload))throw new Error(t('Please answer every question.','Bạn hãy trả lời tất cả các câu.'));
  const owner=profile.id;await saveExamDraft(state);
  if(owner!==profile?.id||state!==academic)return;
  const event={...newEvent('mission',payload),id:'exam-result:'+state.sessionId};
  try{await store.appendEvent(owner,event);}
  catch(error){if(error?.code!=='EVENT_CONFLICT')throw error;}
  await refresh();
  if(profile?.id!==owner||state!==academic||ui.screen!=='academic')return;
  const saved=academicModule.academicHistory(events).find(row=>row.id===event.id&&row.sessionId===state.sessionId);
  if(!saved)throw new Error(t('The exam result could not be read back.','Chưa đọc lại được kết quả bài luyện.'));
  academic={owner,track:set.track,record:saved.id,catalog:state.catalog};render(true);return;
 }
 if(form.dataset.form==='create-profile'){const kind=data.get('kind')??'independent';if(kind==='dependent'&&!data.get('guardianId'))throw new Error(t('Choose a guardian first, or create a personal traveler.','Hãy chọn người giám hộ hoặc đổi sang hồ sơ cá nhân.'));const mode=['kids','balanced','serious'].includes(data.get('mode'))?data.get('mode'):'balanced';const accountUid=ui.cloudStatus.uid,saveToAccount=data.get('cloudSave')==='on'&&ui.cloudStatus.approved;const p=await store.createProfile({name:String(data.get('name')??'').trim()||t('Explorer','Nhà khám phá'),kind,guardianId:kind==='dependent'?data.get('guardianId'):null,settings:{language:language(),mode}});await selectProfile(p.id);profile=await store.updateProfile(p.id,{journey:{onboarded:true}});ui.entering=false;if(saveToAccount){
  if(ui.cloudStatus.uid!==accountUid)ui.notice=t('Your learner is saved here. Choose the account to save it to from Account & learners.','Hồ sơ đã được lưu trên máy. Vào “Tài khoản và người học” để chọn tài khoản muốn liên kết.');
  else try{await cloud.linkProfile(p.id);await cloud.sync(p.id);await refresh();}catch(error){ui.notice=t('Your learner is saved on this device. Cloud saving needs attention in Account & learners. ','Hồ sơ đã được lưu trên máy. Vào “Tài khoản và người học” để kiểm tra xem tiến độ đã được lưu vào tài khoản chưa. ')+errorMessage(error);}
 }await navigate('entry',ui.notice);}

 if(form.dataset.form==='family-invite'){await cloud.inviteFamilyMember(String(data.get('email')??'').trim());render();return;}
 if(form.dataset.form==='rename'){profile=await store.updateProfile(profile.id,{name:data.get('name')});await refresh();ui.notice=t('Name saved.','Đã lưu tên.');render();}
 if(form.dataset.form==='delete'){if(data.get('confirm')!==profile.name)throw new Error(t('The name does not match.','Tên chưa khớp.'));await store.deleteProfile(profile.id);introductions.forget(profile.id);storeReminder(profile.id,null);rememberStop(profile.id,null);profile=null;setActive('');setPreferences();await refresh();ui.screen='profiles';render(true);}
},form);});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&profile)saveDraft().catch(reportError);if(!document.hidden&&profile)refresh().then(()=>{if(!ui.entering)renderBackground();}).catch(reportError);});
for(const type of ['pointerdown','keydown','scroll','timeupdate'])document.addEventListener(type,event=>{
 if(!timingOwner||document.hidden||!event.isTrusted)return;
 if(atlasTour||tourOrigin||event.target.closest?.('.coach-popover,.help-launcher')){
  studyMeter.enter(null);
  return;
 }
 studyMeter.enter(timeOnTask());
 if(type==='timeupdate'&&(event.target.tagName!=='AUDIO'||event.target.paused))return;
 studyMeter.interact();
},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>studyMeter.enter(timeOnTask()));
window.addEventListener('pagehide',()=>studyMeter.enter(null));
window.addEventListener('atlas:store-change',({detail})=>{
 if(ui.busy||!profile)return;
 // A local draft awaits refresh in its save routine. The academic timer
 // and external changes still need their own notification.
 if(!detail?.external&&detail?.operation==='append'&&detail?.kind==='draft'&&ui.screen!=='academic')return;
 refresh().then(()=>{if(!ui.entering)renderBackground();}).catch(reportError);
});
window.addEventListener('offline',()=>{ui.notice=ui.offlineReady?t('You’re offline. Downloaded journeys and local saving are available. Synchronize when you reconnect.','Bạn đang ngoại tuyến. Bạn vẫn có thể học các bài đã tải về máy. Hãy đồng bộ khi có mạng trở lại.'):t('You’re offline. Keep this tab open to continue. Local saving works; reopening may need a connection until the offline library is ready.','Bạn đang ngoại tuyến. Hãy giữ trang này mở để học tiếp. Tiến độ vẫn được lưu trên máy. Nếu chưa tải xong thư viện, bạn có thể cần mạng để mở lại trang.');renderBackground();});
window.addEventListener('online',()=>{ui.notice=t('You’re back online.','Đã có kết nối mạng.');renderBackground();});

function safeToUpdate(){
 if(ui.busy||ui.submitting||restoringHistory||pendingHistory||errorDialog||ui.cloudStatus.syncingProfileId||
    (offlineJob&&!offlineJob.failed)||document.querySelector('dialog[open]'))return false;
 if(inLesson()||ui.screen==='placement'||(ui.screen==='paths'&&pathState?.study))return false;
 if([...app.querySelectorAll('audio,video')].some(media=>!media.paused))return false;
 if(document.activeElement?.matches('input:not([type=button]):not([type=submit]),textarea,select,[contenteditable=true]'))return false;
 // Native fields can contain unsaved data before a profile even exists.
 for(const field of app.querySelectorAll('form[data-form] input, form[data-form] textarea, form[data-form] select')){
  if(['search','hidden','submit','button'].includes(field.type))continue;
  if(field.tagName==='SELECT'){
   const original=[...field.options].findIndex(option=>option.defaultSelected);
   if(field.selectedIndex!==Math.max(0,original))return false;
  }else if(['checkbox','radio'].includes(field.type)?field.checked!==field.defaultChecked:field.value!==field.defaultValue)return false;
 }
 return true;
}
const updates=releaseGate({
 t,canPause:safeToUpdate,showDialog:updateDialog,
 flush:async()=>{
  studyMeter.enter(null);
  await saveDraft();
  await Promise.all([timeWrite,draftSave]);
 }
});
async function boot(){
 try{
  async function loadCollection(path){
   const response=await fetch(new URL('../data/published/'+path,import.meta.url));
   if(!response.ok)throw new Error(t('The learning library could not load. Try again when connected.','Chưa tải được thư viện học. Hãy thử lại khi có mạng.'));
   return response.json();
  }
  const [[base,worlds,edition],local]=await Promise.all([
   loadLearningLibrary(loadCollection),
   openStore().then(async db=>({db,profiles:await db.listProfiles()}))
  ]);
  pack=edition?applyPracticeEdition(base,edition):base;boards=worlds.boards;
  if(pack.schemaVersion!==1||!pack.missions?.length||!Array.isArray(boards)||pack.missions.some(m=>!boards.some(b=>b.missionId===m.id)))throw new Error('The atlas library is incomplete.');
  store=local.db;profiles=accessibleProfiles(local.profiles,{});cloud=createCloud({store,onStatus:s=>{cloudStatusChanged(s).catch(reportError);}});ui.cloudStatus=cloud.status();
  let active;try{active=localStorage.getItem('atlas-active-profile');}catch{}
  if(active&&profiles.some(p=>p.id===active))await selectProfile(active);else ui.screen='profiles';
  if(!profile)setPreferences();
  render(true);
  if(ui.cloudStatus.configured)cloud.restoreSession().catch(()=>{});
  registerOffline({
   onReady:()=>{ui.offlineReady=true;if(ui.screen==='settings'||ui.screen==='offline')renderBackground();},
   onUpdate:update=>{ui.updateReady=true;updates.offer(update);},
   readyToActivate:updates.readyToActivate
  }).catch(()=>{});
 }catch(error){app.innerHTML=`<main class="startup-error panel"><img src="./assets/atlas-mark.svg" alt="" width="50"><h1>${t('The atlas needs a moment.','Bản đồ cần thêm một chút thời gian.')}</h1><p>${esc(errorMessage(error))}</p><p>${t('Your saved journey has not been reset. Check your connection and allow browser storage for this site.','Tiến độ đã lưu vẫn còn. Hãy kiểm tra kết nối mạng và cho phép trang này lưu dữ liệu.')}</p><button type="button" id="reload">${t('Try again','Thử lại')}</button></main>`;document.querySelector('#reload').onclick=()=>location.reload();}
}
installWorkshopInput(app,{onPlace:(prop,slot)=>run(async()=>{if(ui.screen!=='workshop')return;ui.workshopSelected=prop;await workshopAction('workshop-place',slot);})});
boot();

