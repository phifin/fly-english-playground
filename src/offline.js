/** Register only a built static release; development has no stale service worker. */
export async function registerOffline({ onUpdate = () => {}, onReady = () => {}, readyToActivate = () => false } = {}) {
  if (!globalThis.document?.querySelector('meta[name="atlas-release"]')
      || !globalThis.navigator?.serviceWorker || !globalThis.isSecureContext) return null;
  const url = new URL('../sw.js', import.meta.url);
  const scope = new URL('../', import.meta.url);
  const workers = navigator.serviceWorker;
  let controller = workers.controller;
  const registration = await workers.register(url, { scope: scope.pathname, updateViaCache: 'none' });
  workers.ready.then(active=>{if(active.scope===scope.href)onReady();}).catch(()=>{});

  let changed = false, offered;
  const notify = () => {
    const waiting = registration.waiting;
    if (!waiting || !controller || waiting === offered) return;
    offered = waiting;
    onUpdate({activate: () => activateUpdate(registration.waiting)});
  };
  function controlChanged() {
    const next = workers.controller;
    if (!next || next === controller) return;
    const upgrading = Boolean(controller);
    controller = next;
    // clients.claim() also fires during first install. Never reload for that.
    if (upgrading && !changed) {
      changed = true;
      onUpdate({activated: true});
    }
  }
  workers.addEventListener('message', async event => {
    if (event.data?.type !== 'UPDATE_CHECK' || !event.ports[0] || event.source !== registration.waiting) return;
    notify();
    event.ports[0].postMessage(await readyToActivate());
    event.ports[0].close();
  });
  workers.addEventListener('controllerchange', controlChanged);
  controlChanged();
  function observeInstall() {
    registration.installing?.addEventListener('statechange', notify);
    notify();
  }
  registration.addEventListener('updatefound', observeInstall);
  observeInstall();

  const interval = 15 * 60 * 1000;
  let last = Date.now();
  function check() {
    controlChanged();
    notify();
    if (document.hidden || !navigator.onLine || registration.waiting || registration.installing || Date.now() - last < interval) return;
    last = Date.now();
    registration.update().catch(() => {});
  }
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  window.addEventListener('online', () => { last = 0; check(); });
  setInterval(check, interval);
  return registration;
}

function activateUpdate(worker) {
  if (!worker) return Promise.reject(new Error('Update unavailable'));
  return new Promise((resolve, reject) => {
    const {port1, port2} = new MessageChannel();
    function finish(result) {
      clearTimeout(timer);
      port1.close();
      if (result === 'busy' || result === 'activating') resolve(result);
      else reject(new Error('Update unavailable'));
    }
    const timer = setTimeout(finish, 8000);
    port1.onmessage = event => finish(event.data);
    worker.postMessage({type:'ACTIVATE_UPDATE'}, [port2]);
  });
}

// Lock only between tasks. An update must never submit a paper, interrupt
// a timed attempt, discard a form or close a live recording.
export function releaseGate({canPause, flush, showDialog, t, reload = () => location.reload()}) {
  let pending, show, activated = false, reloading = false, timeout;
  function reloadOnce() {
    if (reloading) return;
    reloading = true;
    clearTimeout(timeout);
    reload();
  }
  let saving;
  async function readyToActivate() {
    if (!show) return false;
    try {
      // Every tab must settle its own pending writes before acknowledging.
      saving ??= flush();
      await saving;
      return true;
    } catch {
      saving = null;
      show(t('Saving failed. Check available storage and try again.', 'Chưa lưu được tiến độ. Hãy kiểm tra dung lượng trống rồi thử lại.'));
      return false;
    }
  }
  async function accept() {
    if (activated) return reloadOnce();
    show('', true);
    if (!await readyToActivate()) return;
    const failed = () => show(t('Could not update. Check your connection and try again.', 'Chưa cập nhật được. Kiểm tra kết nối rồi thử lại.'));
    try {
      const result = await pending.activate();
      if (activated) return;
      if (result === 'busy') {
        show(t('Finish studying in the other Atlas tabs, then try again. Close any tabs that are no longer in use.', 'Hãy hoàn tất bài ở các thẻ Atlas khác rồi thử lại. Bạn có thể đóng những thẻ không còn dùng.'));
      } else {
        // Do not load a new document under the outgoing controller.
        timeout = setTimeout(failed, 8000);
      }
    } catch { if (!activated) failed(); }
  }
  function check() {
    if (!pending || show || !canPause()) return;
    if (activated) return reloadOnce();
    show = showDialog(t, accept);
  }
  function offer(update) {
    if (!pending) {
      for (const type of ['close','pause','ended','focusout','change','visibilitychange']) {
        document.addEventListener(type, () => { if (!show) queueMicrotask(check); }, true);
      }
    }
    pending = update;
    activated ||= Boolean(update.activated);
    if (activated && show) reloadOnce();
    else check();
  }
  return {offer, check, readyToActivate, locked: () => Boolean(show)};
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
