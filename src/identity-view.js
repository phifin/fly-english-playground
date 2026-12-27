import {sectionTabs} from './section-tabs.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy=language=>(en,vi)=>language==='vi'?vi:en;
const button=(label,action,extra='',classes='')=>`<button type="button" class="${classes}" data-action="${action}" ${extra}>${label}</button>`;
const checking=s=>['restoring-session','checking-session','signing-in','checking-access'].includes(s?.state)||s?.restoringSession===true;
const visible=(profile,status)=>profile&&!profile.cloudOwnerUid||Boolean(profile&&status?.uid&&profile.cloudOwnerUid===status.uid);

/** Official logo asset; identity and data mutation remain the caller's responsibility. */
export function googleButton({language='en',label,action='cloud-signin'}={}){
 const t=copy(language),allowed=['cloud-signin','cloud-switch'];
 if(!allowed.includes(action))throw new TypeError('Unsupported Google sign-in action');
 return button(`<img src="./assets/google-g.svg" alt="" width="20" height="20"><span>${esc(label??t('Sign in with Google','Đăng nhập bằng Google'))}</span>`,action,'','google-signin');
}

/** A selected learner is not proof of Google authentication or successful sync. */
export function accountLabel({status:s={},profile=null,language='en'}={}){
 const t=copy(language),label=(title,detail,tone)=>({title,detail,tone});
 if(s.code==='cloud/signout-failed')return label(t('Sign-out needs another try','Cần thử đăng xuất lại'),t('Your Google session may still be active. Open your account and retry before leaving this shared device.','Có thể bạn vẫn đang đăng nhập Google. Hãy mở “Tài khoản” và thử đăng xuất lại trước khi rời máy dùng chung.'),'signout-error');
 if(checking(s))return label(t('Checking account…','Đang kiểm tra tài khoản…'),t('You can keep playing on this device.','Bạn vẫn có thể chơi trên thiết bị này.'),'checking');
 if(profile?.cloudOwnerUid&&profile.cloudOwnerUid!==s.uid)return label(t('Choose your learner','Chọn người học'),t('This learner is saved with another Google account.','Hồ sơ này đã được lưu bằng một tài khoản Google khác.'),'other-account');
 if(!s.uid)return label(t('Using a guest profile','Bạn chưa đăng nhập'),t('This browser saves your progress. Sign in to study on another device.','Tiến độ được lưu trên máy này. Đăng nhập và đồng bộ nếu bạn muốn học tiếp trên máy khác.'),'guest');
 if(s.state==='blocked')return label(t('Signed in · cloud access off','Chưa có quyền lưu trực tuyến'),t('Your local progress is kept. The family owner can help with cloud access.','Tiến độ trên máy vẫn còn. Hãy nhờ người quản lý gia đình kiểm tra quyền truy cập của bạn.'),'blocked');
 if(!s.approved)return label(t('Signed in · device saving','Đã đăng nhập · lưu trên thiết bị'),s.state==='access-error'?t('Family access could not be checked. Try again from your account.','Chưa kiểm tra được quyền gia đình. Hãy vào “Tài khoản” để thử lại.'):t('You can play now. Open your account to join family cloud saving.','Bạn có thể chơi ngay. Vào “Tài khoản” nếu muốn xin tham gia gia đình để lưu tiến độ trực tuyến.'),'pending');
 if(!profile)return label(t('Signed in with Google','Đã đăng nhập Google'),t('Choose a learner to continue.','Chọn người học để tiếp tục.'),'signed-in');
 if(!profile.cloudOwnerUid)return label(t('Signed in · learner saved here','Hồ sơ này chưa lưu vào tài khoản'),t('This learner is not linked yet. Choose whether to save it to your account.','Hồ sơ này chỉ được lưu trên máy. Bạn có thể liên kết hồ sơ với tài khoản để đồng bộ.'),'local');
 if(s.offline===true||s.online===false||s.state==='offline')return label(t('Offline · saving here','Ngoại tuyến · lưu ở đây'),t('Your linked learner can sync when you reconnect.','Khi có mạng trở lại, bạn có thể đồng bộ các hồ sơ đã liên kết.'),'offline');
 if(s.state==='syncing'&&s.syncingProfileId===profile.id)return label(t('Saving to your account…','Đang lưu vào tài khoản…'),t('Local progress stays saved while this finishes.','Tiến độ vẫn lưu trên thiết bị trong lúc chờ.'),'syncing');
 const stamp=Date.parse(s.syncedAt),updated=Date.parse(profile.updatedAt);
 const dirty=s.dirty===true||s.dirtyProfileIds?.includes(profile.id);
 if(s.syncedProfileId===profile.id&&Number.isFinite(stamp)&&(!Number.isFinite(updated)||updated<=stamp)&&!dirty)return label(t('Cloud save completed','Đã lưu lên đám mây'),t('Your latest confirmed save is on this account.','Tiến độ gần nhất đã được lưu vào tài khoản.'),'saved');
 return label(t('Linked · saved on this device','Tiến độ mới đang lưu trên thiết bị'),t('Save to your account before continuing on another device.','Chọn “Lưu và đồng bộ hồ sơ” trước khi chuyển sang máy khác.'),'linked');
}

export function accountHeader({status={},profile=null,language='en'}={}){
 const t=copy(language),state=accountLabel({status,profile,language});
 const name=visible(profile,status)?profile.name:status.uid?(status.displayName||t('My account','Tài khoản của tôi')):t('Guest','Khách');
 const initial=Array.from(name.trim())[0]||'•';
 const caption=state.tone==='checking'?t('Checking…','Đang kiểm tra…'):state.tone==='syncing'?t('Syncing…','Đang lưu…'):
  state.tone==='signout-error'?t('Sign out again','Đăng xuất lại'):t('Account','Tài khoản');
 return button(`<span class="avatar" aria-hidden="true">${esc(initial)}</span><span class="account-pill-copy"><strong translate="no">${esc(name)}</strong><small>${esc(caption)}</small></span>`,'account',`aria-description="${esc(t('Account and learners','Tài khoản và người học')+' · '+state.title)}"`,'profile-pill account-pill');
}

export function entryAccountAction(status,language){
 const t=copy(language);
 return checking(status)?`<p class="entry-account-check" role="status">${t('Checking your saved account…','Đang kiểm tra tài khoản đã lưu…')}</p>`:status.uid?button(t('Account & learners','Tài khoản và người học'),'account','','text-button'):status.configured?googleButton({language}):'';
}
export function entryChoices({status={},resume=null,language='en'}={}){
 const t=copy(language),learner=visible(resume,status)?resume:null;
 const primary=learner?button(`${esc(t('Continue as','Tiếp tục cùng'))} ${esc(learner.name)} <span aria-hidden="true">→</span>`,'choose-profile',`data-id="${esc(learner.id)}"`,'primary welcome-primary'):button(t(status.uid?'Create a learner →':'Play without signing in →',status.uid?'Tạo hồ sơ học →':'Chơi ngay →'),'start-traveler','','primary welcome-primary');
 const secondary=entryAccountAction(status,language);
 return `<div class="welcome-actions entry-choices">${primary}${secondary}${learner?button(t('New learner','Thêm hồ sơ học'),'start-traveler','','text-button'):''}</div><p class="entry-saving-note">${status.uid?t('Google is signed in. Each learner keeps a separate journey.','Bạn đã đăng nhập Google. Atlas lưu tiến độ riêng cho từng hồ sơ.'):t('Guest play saves on this device. You can connect an account later.','Bạn có thể bắt đầu ngay và đăng nhập sau. Trình duyệt này sẽ lưu tiến độ của bạn.')}</p>`;
}

export function accountView({status={},profile=null,profiles=[],language='en',cloudHtml='',toolsHtml=''}={}){
 const t=copy(language),state=accountLabel({status,profile,language}),learners=profiles.filter(p=>visible(p,status));
 const linked=learners.filter(p=>p.cloudOwnerUid),local=learners.filter(p=>!p.cloudOwnerUid);
 const cards=list=>list.map(p=>button(`<span class="avatar" aria-hidden="true">${esc(Array.from(p.name)[0])}</span><span><strong translate="no">${esc(p.name)}</strong><small>${p.id===profile?.id?t('Current learner','Đang học'):t('Continue learning','Học tiếp')}</small></span>`,'choose-profile',`data-id="${esc(p.id)}"${p.id===profile?.id?' aria-current="true"':''}`,'learner-card')).join('');
 const summary=`<section class="account-summary" data-identity-state="${state.tone}">
   <div><h2>${esc(state.title)}</h2><p>${esc(state.detail)}</p>
     ${status.uid?`<p class="account-address" translate="no">${esc(status.email||status.displayName||'')}</p>`:''}
   </div>${status.uid?'':cloudHtml}
  </section>`;
 const picker=`<section class="learner-picker" aria-labelledby="learners-heading">
   <div class="section-heading"><h2 id="learners-heading">${t('Choose a learner','Chọn hồ sơ học')}</h2>
     ${button(t('New learner','Thêm hồ sơ'),'start-traveler','','text-button')}</div>
   ${linked.length?`<h3>${t('Linked to this account','Đã liên kết với tài khoản')}</h3><div class="learner-cards">${cards(linked)}</div>`:''}
   ${local.length?`<h3>${t('Guests on this device','Hồ sơ trên máy này')}</h3><div class="learner-cards">${cards(local)}</div>
     <p class="fineprint">${t('Anyone using this browser can open guest profiles. You decide which to link.', 'Người dùng chung trình duyệt có thể mở hồ sơ khách. Bạn tự chọn hồ sơ muốn liên kết với tài khoản.')}</p>`:''}
   ${!learners.length?`<p class="account-empty">${t('Create a learner or restore a saved profile.','Tạo hồ sơ mới hoặc khôi phục hồ sơ đã lưu.')}</p>`:''}
  </section>`;
 return `<section class="account-page"><header class="page-heading"><h1>${t('Account & learners','Tài khoản và người học')}</h1></header>
  ${profile?sectionTabs('account',t('Account & learners','Tài khoản và người học'),[
   ['account',t('Account','Tài khoản'),'sliders',summary+toolsHtml+(status.uid?cloudHtml:'')],
   ['learners',t('Learners','Người học'),'people',picker]
  ]):summary+picker+toolsHtml+(status.uid?cloudHtml:'')}</section>`;
}
