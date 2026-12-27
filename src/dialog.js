/** Native modal semantics, text-only messages, and reliable keyboard dismissal. */
export function showDialog({title,message,confirmLabel,cancelLabel,celebrate=false,error=false,returnFocus=document.activeElement}={}) {
 return new Promise(resolve=>{
  const previous=returnFocus,dialog=document.createElement('dialog');
  dialog.className='atlas-dialog'+(error?' error':'');dialog.setAttribute('aria-labelledby','atlas-dialog-title');dialog.setAttribute('aria-describedby','atlas-dialog-message');
  const mark=document.createElement('span');mark.className='dialog-mark';mark.setAttribute('aria-hidden','true');mark.textContent=celebrate?'✦':error?'!':'◇';
  const heading=document.createElement('h2');heading.id='atlas-dialog-title';heading.textContent=title;heading.tabIndex=-1;
  const copy=document.createElement('p');copy.id='atlas-dialog-message';copy.textContent=message;
  const actions=document.createElement('div');actions.className='button-row';
  let settled=false;
  const finish=value=>{if(settled)return;settled=true;dialog.close();dialog.inert=true;
   // Native discrete transitions may finish after close; release focus and the
   // action immediately. Unsupported/reduced-motion browsers simply hide it.
   dialog.addEventListener('transitionend',()=>dialog.remove(),{once:true});setTimeout(()=>dialog.remove(),180);
   const fallback=document.querySelector('[data-action="memory-again"]')||document.querySelector('main button:not(:disabled)')||document.querySelector('main h1');
   const target=previous?.isConnected&&previous!==document.body&&!previous.disabled?previous:fallback;
   target?.focus({preventScroll:true});resolve(value);
  };
  if(cancelLabel){const cancel=document.createElement('button');cancel.type='button';cancel.textContent=cancelLabel;cancel.addEventListener('click',()=>finish(false));actions.append(cancel);}
  const confirm=document.createElement('button');confirm.type='button';confirm.className='primary';if(error)confirm.dataset.action='dismiss-error';confirm.textContent=confirmLabel;confirm.addEventListener('click',()=>finish(true));actions.append(confirm);
  dialog.append(mark,heading,copy,actions);document.body.append(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});dialog.showModal();heading.focus();
 });
}

/** One modal per document, independent of screen redraws and language tours. */
export function updateDialog(t, retry) {
 const dialog=document.createElement('dialog');
 dialog.className='atlas-dialog release-update';
 dialog.setAttribute('aria-labelledby','release-title');
 dialog.setAttribute('aria-describedby','release-info');
 dialog.innerHTML='<img src="./assets/atlas-mark.svg" alt="" width="46" height="46"><h2 id="release-title"></h2><p id="release-info"></p><p role="status" hidden></p><button type="button" class="primary" autofocus></button>';
 dialog.querySelector('h2').textContent=t('Atlas is ready to update','Atlas đã có bản mới');
 dialog.querySelector('#release-info').textContent=t('Update and reload to continue learning. Your saved progress stays on this device.','Cập nhật và tải lại trang để học tiếp. Bạn vẫn giữ được tiến độ đã lưu trên thiết bị này.');
 const button=dialog.querySelector('button'),status=dialog.querySelector('[role=status]');
 function show(message='',busy=false){
  status.hidden=!message;
  status.textContent=message;
  button.textContent=busy?t('Updating…','Đang cập nhật…'):message?t('Try again','Thử lại'):t('Update and reload','Cập nhật và tải lại');
  button.setAttribute('aria-disabled',String(busy));
 }
 button.addEventListener('click',()=>{if(button.getAttribute('aria-disabled')==='false')retry();});
 dialog.addEventListener('cancel',event=>event.preventDefault());
 show();
 document.body.append(dialog);
 dialog.showModal();
 return show;
}
