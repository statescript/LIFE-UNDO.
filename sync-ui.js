/* V75 private staging bridge; does not use the old production backup endpoint.
   No authentication/session token is written to persistent browser storage. */
(function(){
'use strict';
const S=window.PRSync,$=id=>document.getElementById(id),uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const RV='NY-preview-2026.12.17-1',RH='a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc',SV='PR-sync-staging-2026.12.17-1',SH='0dd88c8147694164cfb5d027ff6cf674990b6e352d8d5f99c48e06868e704035';
const orig={recovery:guestKey,watchlist:watchKey,billplan:billKey,budget:budgetKey,plan:planKey,review:weeklyReviewKey,audit:consentReceiptKey};
const labels={recovery:'Recovery records',watchlist:'Subscription watchlist',billplan:'Bill planner',budget:'Monthly budget',plan:'Recovery plan preferences'};
let auth=null,account=null,ready=false,working=false,cycle=false,conflict=null,epoch=0,lastText='',lastState='disconnected';
const active=()=>!!account&&!!auth;
window.prSyncActive=active;
window.prSyncCanSignOut=()=>active()&&!busy&&!cycle&&!working;
window.prSyncHeader=()=>active()?lastState==='synced'?'Account workspace · Synced to staging':'Account workspace · Local changes / sync pending':null;
const prefix=id=>'pocketresolve-sync-v1:'+id+':',names=id=>Object.fromEntries(Object.keys(orig).map(k=>[k,prefix(id)+k]));
const currentKeys=()=>account?names(account):orig;
const metaKey=(id,k)=>prefix(id)+'base:'+k;
const canLocal=()=>legalAllowed()&&prRegionFeature('localPreview')&&prRegionGet()?.subdivision==='US-NY'&&window.isSecureContext===true;
function config(){
 const c=window.PR_SYNC_CONFIG;
 if(!c||!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(c.projectUrl)||!Array.isArray(c.stagingOrigins)||!c.stagingOrigins.includes(location.origin))throw Error('Staging sync is not configured for this origin.');
 const k=c.publishableKey;if(typeof k!=='string')throw Error('Staging publishable key is missing.');
 if(!/^sb_publishable_[a-zA-Z0-9_-]+$/.test(k)){
  try{const x=k.split('.');if(x.length!==3||JSON.parse(atob(x[1].replace(/-/g,'+').replace(/_/g,'/'))).role!=='anon')throw Error();}catch{throw Error('Use only a staging publishable or anon key.');}
 }
 return {url:c.projectUrl,key:k};
}
function message(text,state='pending'){
 lastText=text;lastState=state;$('prSyncStatus').textContent=text;$('prSyncMode').textContent=active()?'Same-account staging workspace · '+(state==='synced'?'Synced':state==='conflict'?'Needs review':'Changes pending'):'Guest workspace · No automatic transmission';
 if(active())workspaceState($('prSyncMode').textContent,state==='synced'?'cloud':state==='conflict'?'error':'dirty');
 $('prSyncForm').hidden=!ready||active();$('prSyncControls').hidden=!active();$('prSyncCheckReady').hidden=active();
 $('prSyncConflict').hidden=!conflict; if(conflict)$('prSyncConflictText').textContent=labels[conflict.kind]+' · '+conflict.count+' item(s) changed on both devices. Choose which side to keep for conflicting items only.';
}
function readAuth(v){
 if(typeof v?.access_token!=='string'||!v.access_token||typeof v?.user?.id!=='string'||!uuid.test(v.user.id))throw Error('Unverified account session.');
 return {id:v.user.id,access:v.access_token,refresh:typeof v.refresh_token==='string'?v.refresh_token:''};
}
async function call(route,body,authorized=false,retry=true){
 const c=config(),token=epoch,owner=auth?.id;
 if(authorized&&!auth)throw Error('Sign in first.');
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),18000);
 try{
  const res=await fetch(c.url+route,{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json',...(authorized?{Authorization:'Bearer '+auth.access}:{})},body:JSON.stringify(body||{}),cache:'no-store',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
  if(token!==epoch)throw Error('Session changed.');
  if(res.status===401&&authorized&&retry&&auth?.refresh){
   const refreshed=readAuth(await call('/auth/v1/token?grant_type=refresh_token',{refresh_token:auth.refresh},false,false));
   if(refreshed.id!==owner||token!==epoch)throw Error('Account changed during refresh.');
   auth=refreshed;return await call(route,body,true,false);
  }
  if(!res.ok)throw Error('Staging request unavailable ('+res.status+').');
  if(Number(res.headers.get('content-length'))>8000000)throw Error('Response too large.');
  const raw=await res.text();if(raw.length>8000000||token!==epoch)throw Error('Response could not be verified.');
  return JSON.parse(raw);
 }finally{clearTimeout(timeout);}
}
const rpc=(name,body={},signed=true)=>call('/rest/v1/rpc/'+name,body,signed);
function verifyReady(v){
 return v?.protocol===S.PROTOCOL&&v.staging_only===true&&v.enabled===true&&v.regional_version===RV&&v.regional_sha===RH&&v.sync_version===SV&&v.sync_sha===SH;
}
async function checkReady(){
 if(!canLocal())throw Error('Confirm New York testing jurisdiction and current legal agreement in a secure browser.');
 const v=await rpc('pr_sync_ready',{},false);if(!verifyReady(v))throw Error('Staging sync is disabled or the reviewed release does not match.');
 ready=true;
}
function applyScope(id){
 const k=id?names(id):orig;
 guestKey=k.recovery;watchKey=k.watchlist;billKey=k.billplan;budgetKey=k.budget;planKey=k.plan;weeklyReviewKey=k.review;consentReceiptKey=k.audit;
 switchWorkspace(false);
}
function checked(kind,items){
 S.snapshot(kind,items);
 let normalized;
 if(kind==='recovery')normalized=normalizeRecords(items);
 else if(kind==='watchlist')normalized=watchEngine().normalize(items);
 else if(kind==='billplan')normalized=billEngine().normalize(items);
 else if(kind==='budget')normalized=budgetEngine().normalize(items);
 else normalized=items.map(x=>({id:'plan',value:planEngine().preferences(x.value)}));
 S.snapshot(kind,normalized);
 if(!S.same(kind,items,normalized))throw Error('Dataset needs manual validation. Existing records are unchanged.');
 return normalized;
}
function local(kind,id=account){
 const key=names(id)[kind],raw=localStorage.getItem(key);
 if(raw===null)return {raw,items:[]};
 const data=JSON.parse(raw);
 return {raw,items:checked(kind,kind==='plan'?(data===null?[]:[{id:'plan',value:data}]):data)};
}
function baseline(kind,id=account){
 const raw=localStorage.getItem(metaKey(id,kind));if(raw===null)return null;
 const b=JSON.parse(raw);
 if(!Number.isSafeInteger(b?.revision)||b.revision<0)throw Error('Stored baseline invalid.');
 return {revision:b.revision,items:checked(kind,b.items)};
}
function writeBase(kind,b,id=account){
 localStorage.setItem(metaKey(id,kind),JSON.stringify({revision:b.revision,items:checked(kind,b.items)}));
}
function writeLocal(kind,items,expected,id=account){
 const key=names(id)[kind];if(localStorage.getItem(key)!==expected)throw Error('Local record changed in another tab; retry.');
 const clean=checked(kind,items);
 localStorage.setItem(key,JSON.stringify(kind==='plan'?(clean[0]?.value??null):clean));
}
async function getRemote(kind){const v=await rpc('pr_sync_get',{p_kind:kind});if(v?.allowed!==true)throw Error('Sync permission revoked or unavailable.');const r=S.validateRemote(kind,v);r.items=checked(kind,r.items);return r;}
const safeApply=()=>!busy&&!guestStorageError&&['home','settings'].includes(currentScreen)&&!document.documentElement.hasAttribute('data-pr-pin-pending');
function rerender(kind){
 if(kind==='recovery')readGuest();
 if(kind==='plan')resetPlanWorkspace();
 render();
}
function pending(){
 if(!account)return false;
 try{return S.kinds.some(k=>{const b=baseline(k),l=local(k);return !b||l.raw===null||!S.same(k,l.items,b.items);});}catch{return true}
}
function forgetLocal(id){
 if(!uuid.test(id))return;
 for(const k of Object.values(names(id)))localStorage.removeItem(k);
 for(const k of S.kinds)localStorage.removeItem(metaKey(id,k));
}
window.prSyncForgetLocal=forgetLocal;
function stopLocal(keep=true){
 const id=account;epoch++;auth=null;account=null;ready=false;conflict=null;
 $('prSyncPassword').value='';$('prSyncConsent').checked=false;
 if(id){if(!keep)try{forgetLocal(id)}catch{}applyScope(null);}
 message(keep&&id?'Disconnected. Account cache retained privately for pending change recovery; sign in again to resume.':'Disconnected. Guest records remain separate.','disconnected');
}
async function syncOne(kind,resolution=null){
 const id=account,t=epoch,b=baseline(kind),l=local(kind);
 if(!b||l.raw===null)throw Error('Saved account cache is missing. Automatic deletion is blocked; reconnect to review.');
 if(kind==='recovery'&&(guestStorageError||JSON.stringify(entries)!==JSON.stringify(normalizeRecords(JSON.parse(l.raw)))))throw Error('Resolve unsaved recovery changes before syncing.');
 const remote=await getRemote(kind);
 if(t!==epoch||id!==account||!canLocal())return 'stopped';
 if(local(kind).raw!==l.raw)return 'pending';
 if(resolution&&(resolution.raw!==l.raw||resolution.revision!==remote.revision))resolution=null;
 let result=S.decide(kind,b,l.items,remote,resolution?.choice||null);
 if(result.mode==='conflict'){
  conflict={kind,count:result.conflicts.length,revision:remote.revision,raw:l.raw};
  message('Two devices changed the same record. Nothing has been overwritten.','conflict');return 'conflict';
 }
 if(result.localChange){
  if(!safeApply())return 'pending';
  writeLocal(kind,result.items,l.raw);writeBase(kind,remote);rerender(kind);
 }
 if(result.mode==='pull'){
  writeBase(kind,remote);return 'synced';
 }
 const items=checked(kind,result.items);
 // The order is part of the request identity; ambiguity on a retry cannot overwrite a newer revision.
 const mid=await S.mutationId(kind,result.revision,items,crypto);
 if(t!==epoch||id!==account||!canLocal())return 'stopped';
 const ack=await rpc('pr_sync_put',{p_kind:kind,p_expected_revision:result.revision,p_mutation_id:mid,p_items:items});
 if(t!==epoch||id!==account)return 'stopped';
 if(ack?.allowed!==true)throw Error('Sync permission denied; local changes remain pending.');
 const verified=S.validateRemote(kind,ack);
 if(ack.applied===false)return 'pending'; // Pull/merge the newer version on the next cycle.
 if(ack.applied!==true||verified.revision!==result.revision+1||!S.same(kind,verified.items,items))throw Error('Commit not verified; local changes retained.');
 writeBase(kind,verified);
 return S.same(kind,local(kind).items,verified.items)?'synced':'pending';
}
async function run(resolution=null){
 if(!active()||cycle||working||conflict&&!resolution)return;
 if(!canLocal()){if(!busy)stopLocal(true);return;}
 if(document.hidden||document.documentElement.hasAttribute('data-pr-pin-pending'))return;
 cycle=true;const t=epoch;
 try{
  const v=await rpc('pr_sync_status');
  if(t!==epoch)return;
  if(v?.protocol!==S.PROTOCOL||v.allowed!==true){if(!busy)stopLocal(true);return;}
  let all=true;const chosen=conflict;
  if(resolution&&chosen){
   const current=local(chosen.kind),remote=await getRemote(chosen.kind);
   if(current.raw!==chosen.raw||remote.revision!==chosen.revision){conflict=null;message('Records changed again. Rechecking before any resolution.');return;}
   conflict=null;
  }
  for(const k of S.kinds){
   if(t!==epoch||!active())return;
   const r=await syncOne(k,resolution&&chosen?.kind===k?{choice:resolution,raw:chosen.raw,revision:chosen.revision}:null);
   if(r==='conflict')break;if(r!=='synced')all=false;
  }
  if(t===epoch&&!conflict&&active())message(all&&!pending()?'All five approved datasets synchronized.':'Changes pending or remote updates waiting for a safe screen.',''+(all&&!pending()?'synced':'pending'));
 }catch(e){if(t===epoch&&active())message('Sync pending: '+e.message+' Local account records remain on this device.','pending');}
 finally{cycle=false}
}
async function connect(){
 if(working||cycle||active()||currentScreen!=='settings'||!canLocal()||busy||window.prCloudAuthenticated?.())return;
 if(!ready||!$('prSyncConsent').checked)throw Error('Check staging readiness and affirm the separate sync supplement.');
 const email=$('prSyncEmail').value.trim(),password=$('prSyncPassword').value;
 if(!$('prSyncEmail').checkValidity()||!email||password.length<12)throw Error('Enter the invited account email and password.');
 working=true;const t=++epoch;$('prSyncPassword').value='';
 try{
  await checkReady();
  auth=readAuth(await call('/auth/v1/token?grant_type=password',{email,password},false,false));
  let status=await rpc('pr_sync_status');
  if(status?.protocol!==S.PROTOCOL||status.eligible!==true)throw Error('Account not approved for NY staging sync.');
  if(status.allowed!==true)status=await rpc('pr_sync_accept',{p_regional_version:RV,p_regional_sha:RH,p_sync_version:SV,p_sync_sha:SH,p_explicit:true});
  if(status?.protocol!==S.PROTOCOL||status.allowed!==true||t!==epoch||!canLocal())throw Error('Server did not confirm current sync consent.');
  const id=auth.id;
  // Use only fresh server snapshots or this authenticated account's private cache. Never upload guest data.
  for(const kind of S.kinds){
   if(t!==epoch||!canLocal())throw Error('Jurisdiction or agreement changed.');
   const r=await getRemote(kind);if(t!==epoch||!canLocal())throw Error('Jurisdiction or agreement changed.');
   const saved=baseline(kind,id),l=local(kind,id);
   if(!saved&&l.raw!==null)throw Error('Unverified local account cache; export/inspect before resuming.');
   if(!saved){writeLocal(kind,r.items,l.raw,id);writeBase(kind,r,id);}
   else if(l.raw===null)throw Error('Local account cache is incomplete. Do not infer a deletion.');
  }
  if(currentScreen!=='settings'||busy||t!==epoch||!canLocal())throw Error('Return to Settings to connect safely.');
  account=id;applyScope(id);message('Account connected. Automatic staging sync will check all five datasets.','pending');
 }catch(e){if(t===epoch){if(account)stopLocal(true);else{auth=null;message(e.message,'disconnected');}}}
 finally{working=false}
 if(active())void run();
}
$('prSyncCheckReady').onclick=async()=>{if(working||active())return;working=true;try{await checkReady();message('Approved staging route is available. Sign in with your invited account.','disconnected')}catch(e){ready=false;message(e.message,'disconnected')}finally{working=false}};
$('prSyncForm').onsubmit=e=>{e.preventDefault();connect().catch(x=>message(x.message,'disconnected'))};
$('prSyncNow').onclick=()=>run();
$('prSyncUseDevice').onclick=()=>{if(conflict&&confirm('Keep the device version or deletion for conflicting items? Nonconflicting changes on both devices will be kept.'))void run('local')};
$('prSyncUseWeb').onclick=()=>{if(conflict&&confirm('Keep the server version or deletion for conflicting items? Nonconflicting changes on both devices will be kept.'))void run('remote')};
$('prSyncDisconnect').onclick=()=>{if(!active()||busy||cycle||working)return;const keep=pending();if(!confirm(keep?'Sign out? Pending account copies remain on this device. Reconnect this same account or export an encrypted backup first.':'Sign out and clear the local synchronized account cache? Your server workspace and guest data remain.'))return;const old=auth;stopLocal(keep);try{const c=config();void fetch(c.url+'/auth/v1/logout',{method:'POST',headers:{apikey:c.key,Authorization:'Bearer '+old.access},credentials:'omit',cache:'no-store',redirect:'error'}).catch(()=>{})}catch{}};
setInterval(()=>{if(active())void run()},10000);
window.addEventListener('online',()=>{if(active())void run()});
window.addEventListener('pageshow',()=>{if(active())void run()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active())void run()});
window.addEventListener('storage',e=>{if(active()&&(e.key===legalKey||e.key===prRegionKey||e.key===null)&&!canLocal()&&!busy)stopLocal(true)});
window.prSyncBeforeRegionChange=()=>{if(active()&&!busy){stopLocal(true);return true;}return !active();};
message('Account sync awaits the authorized staging backend. Guest mode remains available.','disconnected');
})();
