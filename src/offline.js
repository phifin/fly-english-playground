/** Register only a built static release; development has no stale service worker. */
export async function registerOffline({ onUpdate = () => {}, onReady = () => {} } = {}) {
  if (!globalThis.document?.querySelector('meta[name="atlas-release"]')
      || !globalThis.navigator?.serviceWorker || !globalThis.isSecureContext) return null;
  const url = new URL('../sw.js', import.meta.url);
  const scope = new URL('../', import.meta.url);
  const registration = await navigator.serviceWorker.register(url, { scope: scope.pathname, updateViaCache: 'none' });
  navigator.serviceWorker.ready.then(active=>{if(active.scope===new URL(scope.pathname,location.origin).href)onReady();}).catch(()=>{});
  const notify = () => {
    if (registration.waiting && navigator.serviceWorker.controller) {
      onUpdate({ activate: () => registration.waiting?.postMessage({ type: 'ACTIVATE_UPDATE' }) });
    }
  };
  notify();
  registration.addEventListener('updatefound', () => {
    registration.installing?.addEventListener('statechange', notify);
  });
  return registration;
}

// Retry only a failed module fetch. No action, draft write or submission is
// replayed. Keep the original URL so the installed release can verify it.
export async function loadSection(load){
 for(let attempt=0;;attempt++){
  try{return await load();}
  catch(cause){
   const syntax=cause instanceof SyntaxError;
   const network=cause instanceof TypeError&&/dynamically imported module|importing a module script failed|loading module|load failed|failed to fetch/i.test(cause.message);
   if(!network&&!syntax)throw cause;
   if(syntax||attempt||globalThis.navigator?.onLine===false){
    const error=new Error('Unable to load section',{cause});
    error.code=syntax?'SECTION_VERSION':'SECTION_NETWORK';
    throw error;
   }
   await new Promise(resolve=>setTimeout(resolve,250));
  }
 }
}

// WebKit retains failed dependency imports in the current document. On the
// learner's request, remember only a safe shelf, never a paper or an answer.
const restoreKey='atlas-reopen-section';
const shelves=new Set(['academic','course','course-grammar','course-words','course-listening','course-readings',
 'course-vocabulary','studio-conversations','studio-dictation','studio-stories','language-workshops','path-open','help']);
export function recoveryShelf(action,value=''){
 if(action==='academic-track'&&['ielts','toeic','toefl','school'].includes(value))return {action,value};
 if(action==='course-focus'&&['grammar','expressions'].includes(value))return {action,value};
 if(action==='path-tab'&&['books','fields','map','skills'].includes(value))return {action,value};
 if(shelves.has(action))return {action,value:''};
}
export function reopenSection(owner,shelf){
 try{sessionStorage.setItem(restoreKey,JSON.stringify({owner,...shelf,at:Date.now()}));}catch{}
 location.reload();
}
export function takeSection(){
 try{
  const saved=sessionStorage.getItem(restoreKey);
  sessionStorage.removeItem(restoreKey);
  if(!saved)return;
  const {owner,action,value,at}=JSON.parse(saved),shelf=recoveryShelf(action,value);
  if(shelf&&typeof owner==='string'&&Number.isSafeInteger(at)&&at<=Date.now()&&Date.now()-at<120000)return {owner,shelf};
 }catch{} // Private browsing may disable session storage.
}
