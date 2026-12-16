(()=>{
'use strict';
const $=id=>document.getElementById(id);
let session=null,baseline='[]',lastVersion=null,working=false;
const actionIds=['signup','signin','cloudSave','cloudRestore','cloudDownload','signout','deleteAccount'];
const status=(t,error=false)=>{$('accountStatus').textContent=t;$('accountStatus').dataset.error=String(error)};
const config=()=>({url:$('backendUrl').value.trim().replace(/\/$/,''),key:$('backendKey').value.trim()});
const snapshot=()=>JSON.stringify(entries);
const dirty=()=>!!session&&storageKey===null&&snapshot()!==baseline;
function updateWorkspace(){
 if(session&&storageKey===null)workspaceState(dirty()?'Cloud workspace · Unsaved changes':'Cloud workspace · No unsaved changes',dirty()?'dirty':'cloud');
}
window.addEventListener('lifeundo:change',updateWorkspace);
window.addEventListener('beforeunload',e=>{if(dirty()||guestStorageError){e.preventDefault();e.returnValue=''}});
async function api(path,method='GET',body,auth=false,extra={},retry=true){
 const {url,key}=config();
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!key||key.startsWith('sb_secret_'))throw Error('Cloud configuration unavailable.');
 if(auth&&!session?.access_token)throw Error('Sign in first.');
 let r;
 try{r=await fetch(url+path,{method,headers:{apikey:key,...(auth?{Authorization:'Bearer '+session.access_token}:{}),'Content-Type':'application/json',...extra},...(body===undefined?{}:{body:JSON.stringify(body)})})}catch{throw Error('Could not reach cloud service. Check your internet connection. Your workspace is unchanged.')}
 if(r.status===401&&auth&&retry&&session?.refresh_token){
  const next=await api('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:session.refresh_token},false,{},false);
  if(!next?.access_token||!next?.user?.id||next.user.id!==session.user.id)throw Error('Session could not be refreshed. Export your current records before signing out.');
  session=next;return api(path,method,body,auth,extra,false);
 }
 const t=await r.text();
 if(!r.ok)throw Error('Cloud request failed ('+r.status+'). Check your account verification, connection or permissions.');
 return t?JSON.parse(t):null;
}
function show(){
 $('cloudActions').hidden=!session;$('ownerPanel').hidden=true;$('accountLogin').hidden=!!session;
 $('backendUrl').disabled=$('backendKey').disabled=!!session;
}
function action(id,fn){
 $(id).onclick=async()=>{
  if(working)return;
  working=true;for(const x of actionIds)$(x).disabled=true;
  try{await fn()}catch(e){status(e.message||'Cloud request failed.',true)}finally{working=false;for(const x of actionIds)$(x).disabled=false;updateWorkspace()}
 };
}
function credentials(){
 const email=$('accountEmail').value.trim(),password=$('accountPassword').value;
 if(!email||!$('accountEmail').checkValidity()||password.length<12)throw Error('Enter a valid email and a password of at least 12 characters.');
 return {email,password};
}
async function getBackup(){
 const rows=await api('/rest/v1/recovery_backups?select=records,updated_at&user_id=eq.'+encodeURIComponent(session.user.id),'GET',undefined,true);
 if(!Array.isArray(rows)||rows.length>1)throw Error('Cloud backup response is invalid.');
 if(!rows.length)return {records:[],version:null};
 if(typeof rows[0].updated_at!=='string')throw Error('Cloud backup version is invalid.');
 return {records:normalizeRecords(rows[0].records),version:rows[0].updated_at};
}
function resetSession(){session=null;baseline='[]';lastVersion=null;}
action('signup',async()=>{
 if(!$('betaConsent').checked)throw Error('Review the privacy notice and beta terms, then confirm before creating a test account.');
 await api('/auth/v1/signup','POST',credentials());
 $('accountPassword').value='';$('betaConsent').checked=false;status('Check your email for confirmation before signing in.');
});
action('signin',async()=>{
 if(busy)throw Error('Wait for receipt scanning to finish.');
 if(guestStorageError)throw Error('Export or resolve unsaved guest data before signing in.');
 status('Signing in and checking for your saved backup…');
 try{
  session=await api('/auth/v1/token?grant_type=password','POST',credentials());
  if(!session?.access_token||!session?.user?.id)throw Error('Sign-in did not return a valid session.');
  const backup=await getBackup();
  if(busy||guestStorageError)throw Error('Finish scanning and resolve any guest storage errors before signing in.');
  switchWorkspace(true,backup.records);
  baseline=snapshot();lastVersion=backup.version;
 }catch(e){resetSession();throw e}
 $('accountPassword').value='';show();updateWorkspace();
 status(lastVersion?'Your latest cloud backup was restored ('+entries.length+' records). Save any new changes manually.':'Signed in. No cloud backup yet. Save manually when ready. Guest records remain separate.');
 try{const v=await api('/rest/v1/rpc/owner_summary','POST',{},true);if(Number.isFinite(v?.accounts)&&Number.isFinite(v?.backups)){$('ownerPanel').hidden=false;$('ownerStats').textContent='Accounts: '+v.accounts+' · Backups: '+v.backups}}catch{}
});
action('cloudSave',async()=>{
 if(!confirm('Save all current cloud workspace records, replacing your previous cloud backup?'))return;
 const saved=snapshot(),records=normalizeRecords(JSON.parse(saved));
 const remote=await getBackup();
 if((remote.version===null?null:Date.parse(remote.version))!==(lastVersion===null?null:Date.parse(lastVersion))&&!confirm('A different cloud backup exists. Overwrite it with the current workspace? Cancel and restore that backup instead if you need its records.')){status('Cloud save canceled. Your current workspace was not changed.');return}
 const updated_at=new Date().toISOString();
 await api('/rest/v1/recovery_backups','POST',{user_id:session.user.id,records,updated_at},true,{Prefer:'resolution=merge-duplicates'});
 lastVersion=updated_at;baseline=saved;
 // Server timestamps may use a different ISO representation. Compare the actual next read version when possible.
 try{const latest=await getBackup();if(Date.parse(latest.version)===Date.parse(updated_at))lastVersion=latest.version}catch{}
 status(dirty()?'Backup saved, but newer changes remain unsaved. Save again when ready.':'Cloud backup saved.');
});
action('cloudRestore',async()=>{
 if(busy)throw Error('Wait for receipt scanning to finish.');
 const remote=await getBackup();
 if(!remote.version){status('No saved cloud backup found. Current records were not replaced.');return}
 if(!confirm('Restore '+remote.records.length+' saved records? This replaces the current temporary workspace, including unsaved changes.'))return;
 replaceCloudRecords(remote.records);baseline=snapshot();lastVersion=remote.version;
 status('Restored '+entries.length+' records from your last cloud backup.');
});
action('cloudDownload',async()=>{
 const remote=await getBackup();
 if(!remote.version){status('No backup found.');return}
 download('lifeundo-cloud-backup.json',JSON.stringify(remote.records,null,2),'application/json');
 status('Backup download prepared. Restore it from Settings if needed.');
});
action('signout',async()=>{
 if(busy)throw Error('Wait for receipt scanning to finish.');
 if(dirty()&&!confirm('You have unsaved cloud changes. Sign out and discard them? Cancel to save or export first.'))return;
 if(!dirty()&&!confirm('Sign out and return to your guest workspace?'))return;
 // Remain signed in if scanning or new changes begin during the request. The local session is ended without an extra network delay.
 const old=session;
 resetSession();switchWorkspace(false);show();status('Signed out. Guest workspace restored.');
 // Best-effort revocation of the old access token. Local sign-out does not depend on network availability.
 try{const {url,key}=config();await fetch(url+'/auth/v1/logout',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+old.access_token}})}catch{}
});
action('deleteAccount',async()=>{
 if(busy)throw Error('Wait for receipt scanning to finish.');
 if(!confirm('Permanently delete your cloud account and cloud backup? Unsaved cloud records will also be discarded. Guest records remain on this device.'))return;
 // Disable canvas and document input until deletion completes to prevent a scan or new records during the operation.
 const app=$('screenContent');const nav=document.querySelector('nav');
 app.inert=true;nav.inert=true;
 try{await api('/rest/v1/rpc/delete_my_account','POST',{},true);resetSession();switchWorkspace(false);show();status('Cloud account deleted. Guest records remain on this device.')}
 finally{app.inert=false;nav.inert=false}
});
show();
})();
