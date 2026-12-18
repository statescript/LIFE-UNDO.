/* Compare the open shell with the release listed on this same host.
 * This check never installs, reloads, writes storage, or sends account data. */
(function(){
'use strict';
const card=document.getElementById('prReleaseCard');
const button=document.getElementById('prReleaseCheck');
const status=document.getElementById('prReleaseStatus');
if(!card||!button||!status)return;
const sequence=Number(card.dataset.buildSequence),edition=card.dataset.edition;
const editionLabel={full:'Full Web',lite:'Storage-Friendly'};
button.addEventListener('click',async()=>{
 if(button.disabled)return;
 if(location.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
  status.textContent='Open the hosted app to compare versions. This copy still works for local testing.';
  return;
 }
 button.disabled=true;
 status.textContent='Checking the hosted version…';
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),6500);
 try{
  const endpoint=new URL('./release-info.json',location.href);
  const response=await fetch(endpoint,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
  if(!response.ok||!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')||''))throw Error();
  const remote=await response.json();
  if(remote?.schema!==1||!Number.isSafeInteger(remote.sequence)||remote.sequence<1||
     !Object.hasOwn(editionLabel,remote.edition)||typeof remote.label!=='string'||
     !/^[A-Za-z0-9][A-Za-z0-9 .()&-]{0,79}$/.test(remote.label))throw Error();
  const name=remote.label+' ('+editionLabel[remote.edition]+')';
  if(remote.sequence>sequence)status.textContent='Newer build listed on this host: '+name+'. Save any open work before reopening the app. This check won’t reload it or clear saved records.';
  else if(remote.sequence<sequence)status.textContent='This host lists an older build: '+name+'. Nothing was changed.';
  else if(remote.edition!==edition||remote.label!==card.dataset.releaseLabel)status.textContent='This host lists a different build: '+name+'. Nothing was changed.';
  else status.textContent='The open app matches the build listed on this host.';
 }catch{
  status.textContent='Couldn’t verify the hosted build. You may be offline, or the host may not publish version information yet. Nothing was changed.';
 }finally{
  clearTimeout(timer);
  button.disabled=false;
 }
});
})();
