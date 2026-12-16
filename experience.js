/* V20: appearance and mandatory launch experience. This file is also inlined in index.html. */
(function(){
'use strict';
const KEY='lifeundo-ui-v1',themes=['midnight','aurora','electric'];
const names={midnight:'Midnight Teal',aurora:'Aurora Violet',electric:'Electric Blue'};
const colors={midnight:'#080f1f',aurora:'#100e24',electric:'#081326'};
const $=id=>document.getElementById(id);
function savedTheme(){try{const p=JSON.parse(localStorage.getItem(KEY)||'{}');return themes.includes(p&&p.theme)?p.theme:'midnight'}catch{return 'midnight'}}
const radios=[...document.querySelectorAll('input[name="lifeundoTheme"]')];
function applyTheme(theme,remember=false){
 if(!themes.includes(theme))theme='midnight';
 document.documentElement.setAttribute('data-theme',theme);
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=colors[theme];
 for(const radio of radios){radio.checked=radio.value===theme;const label=radio.closest('label');if(label)label.classList.toggle('selected',radio.checked)}
 const msg=$('themeStatus');if(msg)msg.textContent=names[theme]+' applied.';
 if(remember){try{localStorage.setItem(KEY,JSON.stringify({theme}))}catch{if(msg)msg.textContent=names[theme]+' applied for this session; this browser blocked saving preferences.'}}
}
for(const radio of radios)radio.addEventListener('change',()=>{if(radio.checked)applyTheme(radio.value,true)});
applyTheme(savedTheme());

const overlay=$('launchOverlay'),video=$('launchVideo'),still=$('launchStill'),start=$('launchStart'),status=$('launchStatus');
if(!overlay||!video||!still||!start||!status)return;
const layers=[document.querySelector('header'),document.querySelector('main'),document.querySelector('nav')].filter(Boolean);
let active=false,phase='closed',attempt=0,timer=null,lastFocus=null,embedded=false,blobUrl=null;
let hiddenAt=null,interrupted=false,lastOpened=0,waitingFirst=true,pickerUntil=0,filePickerHidden=false;
const now=()=>Date.now();
const reduced=()=>{try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch{return false}};
function clearTimer(){if(timer!==null){clearTimeout(timer);timer=null}}
function watchdog(fn,ms){clearTimer();timer=setTimeout(fn,ms)}
function releaseBlob(){if(blobUrl){try{URL.revokeObjectURL(blobUrl)}catch{}blobUrl=null}}
function close(restoreFocus=true){
 if(!active)return;
 active=false;phase='closed';attempt++;clearTimer();
 try{video.pause();video.removeAttribute('src');video.load()}catch{}
 releaseBlob();overlay.hidden=true;start.hidden=true;
 for(const layer of layers){layer.inert=false;layer.removeAttribute('aria-hidden')}
 if(restoreFocus){
  let target=lastFocus;if(!target||target===document.body||!target.isConnected)target=document.querySelector('nav [data-go="home"]');
  try{target?.focus({preventScroll:true})}catch{}
 }
}
function posterFallback(message){
 if(!active)return;
 attempt++;phase='poster';clearTimer();try{video.pause()}catch{}
 video.hidden=true;still.hidden=false;start.hidden=true;status.textContent=message;
 // Never trap a user if video decoding fails, or when reduced motion is enabled.
 watchdog(()=>close(),2300);
}
function gate(){
 if(!active)return;
 phase='gesture';clearTimer();still.hidden=false;start.hidden=false;status.textContent='Tap to start the LifeUndo intro.';
 try{start.focus({preventScroll:true})}catch{}
}
function tryEmbedded(){
 if(!active||embedded){posterFallback('Opening LifeUndo…');return}
 embedded=true;attempt++;clearTimer();
 try{
  const payload=$('launchEmbeddedVideo').textContent.trim();
  const raw=atob(payload),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  releaseBlob();blobUrl=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
  video.src=blobUrl;video.load();
  requestPlayback(false);
 }catch{posterFallback('Opening LifeUndo…')}
}
function requestPlayback(gesture){
 if(!active)return;
 const token=++attempt;
 phase='loading';video.hidden=false;still.hidden=false;start.hidden=gesture;status.textContent=gesture?'Opening LifeUndo…':'LifeUndo is ready to start.';
 // Intentionally request sound. Safari may require the direct tap above.
 video.muted=false;video.defaultMuted=false;
 watchdog(()=>{if(active&&token===attempt)tryEmbedded()},6500);
 const reject=err=>{
  if(!active||token!==attempt||phase==='poster')return;
  if(err?.name==='NotAllowedError'||err?.name==='SecurityError'){
   if(gesture)posterFallback('Your device could not start the intro. Opening LifeUndo…');
   else gate();
  }else if(err?.name==='AbortError'&&phase==='loading'){
   // Source change can abort a play promise; the active watchdog handles it.
  }else if(!embedded)tryEmbedded();
  else posterFallback('Opening LifeUndo…');
 };
 try{const result=video.play();if(result&&typeof result.catch==='function')result.catch(reject)}catch(err){reject(err)}
}
function open(){
 if(active||document.hidden)return;
 waitingFirst=false;lastOpened=now();active=true;phase='loading';attempt++;embedded=false;lastFocus=document.activeElement;
 overlay.hidden=false;still.hidden=false;video.hidden=false;start.hidden=true;status.textContent='Opening LifeUndo…';
 for(const layer of layers){layer.inert=true;layer.setAttribute('aria-hidden','true')}
 try{overlay.focus({preventScroll:true})}catch{}
 if(reduced()){posterFallback('Opening LifeUndo…');return}
 try{video.src='launch-intro.mp4';video.load();video.currentTime=0}catch{}
 requestPlayback(false);
}
start.addEventListener('click',()=>{if(active&&(phase==='gesture'||phase==='loading'))requestPlayback(true)});
video.addEventListener('playing',()=>{
 if(!active||phase==='poster'||phase==='closed')return;
 phase='playing';still.hidden=true;start.hidden=true;status.textContent='';
 watchdog(()=>close(),8000);
});
video.addEventListener('ended',()=>{if(active&&phase==='playing')close()});
video.addEventListener('error',()=>{if(active&&phase!=='poster'&&phase!=='closed')tryEmbedded()});
overlay.addEventListener('keydown',e=>{
 if(e.key==='Tab'){
  e.preventDefault();try{(start.hidden?overlay:start).focus()}catch{}
 }
});
document.addEventListener('click',event=>{
 const el=event.target;
 if(el&&typeof el.closest==='function'&&el.closest('input[type="file"]'))pickerUntil=now()+120000;
},true);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  hiddenAt=now();filePickerHidden=hiddenAt<pickerUntil;interrupted=active;
  if(active)close(false);
 }else{
  const should=waitingFirst||interrupted||(!filePickerHidden&&hiddenAt!==null);
  hiddenAt=null;interrupted=false;filePickerHidden=false;pickerUntil=0;
  if(should)open();
 }
});
window.addEventListener('pageshow',event=>{if(event.persisted&&now()-lastOpened>3000&&!active&&!document.hidden)open()});
if(!document.hidden)open();
})();
