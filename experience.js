/* LifeUndo launch and appearance — local preferences, no trackers or extra requests. */
(function(){
'use strict';
const PREFERENCES='lifeundo-ui-v1',SEEN='lifeundo-intro-seen-v19';
const themes=['midnight','aurora','electric'],modes=['first','always','off'];
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function write(key,value){try{localStorage.setItem(key,value)}catch{}}
function sanitize(raw){let p={};try{p=JSON.parse(raw)||{}}catch{}return {theme:themes.includes(p.theme)?p.theme:'midnight',intro:modes.includes(p.intro)?p.intro:'first'}}
let pref=sanitize(read(PREFERENCES)),seen=read(SEEN)==='1',active=false,attempt=0,timeout=null,lastFocus=null,sound=false,closing=false;
const $=id=>document.getElementById(id);
const overlay=$('launchOverlay'),video=$('launchVideo'),still=$('launchStill'),replay=$('replayIntro'),mode=$('introMode'),skip=$('launchSkip'),soundBtn=$('launchSound'),cont=$('launchContinue'),status=$('launchStatus');
const layers=[document.querySelector('header'),document.querySelector('main'),document.querySelector('nav')].filter(Boolean);
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
function applyTheme(){
 document.documentElement.dataset.theme=pref.theme;
 const colors={midnight:'#080f1f',aurora:'#100e24',electric:'#081326'};
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=colors[pref.theme];
 for(const b of document.querySelectorAll('[data-theme-choice]'))b.setAttribute('aria-pressed',String(b.dataset.themeChoice===pref.theme));
 mode.value=pref.intro;
}
function savePrefs(){write(PREFERENCES,JSON.stringify(pref))}
function setSound(on){sound=on;video.muted=!on;soundBtn.setAttribute('aria-pressed',String(on));soundBtn.textContent=on?'Sound on':'Sound off'}
function clearTimer(){if(timeout!==null){clearTimeout(timeout);timeout=null}}
function close(){
 if(!active||closing)return;
 closing=true;active=false;attempt++;clearTimer();video.pause();video.muted=true;overlay.hidden=true;
 for(const layer of layers){layer.inert=false;layer.removeAttribute('aria-hidden')}
 let target=lastFocus;if(!target||target===document.body)target=document.querySelector('nav [data-go="home"]');
 if(target&&typeof target.focus==='function')try{target.focus({preventScroll:true})}catch{}
 closing=false;
}
function fallback(message){
 if(!active)return;
 clearTimer();video.pause();video.hidden=true;still.hidden=false;soundBtn.hidden=true;status.textContent=message;cont.hidden=false;
 // The media never blocks access to the app.
 timeout=setTimeout(close,3500);
}
function tryPlay(){
 const token=attempt;
 try{
  const result=video.play();
  if(result&&typeof result.catch==='function')result.catch(()=>{if(active&&token===attempt)fallback('Intro unavailable. Continue to LifeUndo.')});
 }catch{if(active&&token===attempt)fallback('Intro unavailable. Continue to LifeUndo.')}
}
function open(manual=false){
 if(active)return;
 seen=true;write(SEEN,'1');
 active=true;attempt++;lastFocus=document.activeElement;overlay.hidden=false;still.hidden=false;video.hidden=true;cont.hidden=false;
 status.textContent='';setSound(false);soundBtn.hidden=false;
 for(const layer of layers){layer.inert=true;layer.setAttribute('aria-hidden','true')}
 try{skip.focus({preventScroll:true})}catch{}
 if(reduced()){
  fallback('Reduced motion is enabled.');return
 }
 try{video.currentTime=0}catch{}
 video.hidden=false;still.hidden=true;status.textContent='Tap Sound off to enable the intro sound.';
 // Muted playback is intentional. Any audio is a direct user choice.
 tryPlay();clearTimer();timeout=setTimeout(()=>fallback('Intro loading took too long. Continue to LifeUndo.'),8500);
}
video.addEventListener('ended',close);
video.addEventListener('error',()=>{if(active)fallback('Intro unavailable. Continue to LifeUndo.')});
video.addEventListener('playing',()=>{if(active){clearTimer();timeout=setTimeout(close,7000)}});
skip.addEventListener('click',close);cont.addEventListener('click',close);
soundBtn.addEventListener('click',()=>{
 if(!active||video.hidden)return;
 const on=!sound;setSound(on);status.textContent=on?'Original intro sound enabled.':'Intro sound muted.';
 if(on){const token=attempt;try{const p=video.play();if(p&&p.catch)p.catch(()=>{if(active&&token===attempt){setSound(false);status.textContent='Sound unavailable on this device. The intro is muted.';tryPlay()}})}catch{setSound(false);tryPlay()}}
});
overlay.addEventListener('keydown',event=>{
 if(event.key==='Escape'){event.preventDefault();close()}
 if(event.key==='Tab'){
  const targets=[soundBtn,skip,cont].filter(b=>!b.hidden);
  let i=targets.indexOf(document.activeElement),next=event.shiftKey?(i<=0?targets.length-1:i-1):(i===targets.length-1?0:i+1);
  if(targets[next]){event.preventDefault();targets[next].focus()}
 }
});
for(const b of document.querySelectorAll('[data-theme-choice]'))b.addEventListener('click',()=>{
 if(themes.includes(b.dataset.themeChoice)){pref.theme=b.dataset.themeChoice;savePrefs();applyTheme()}
});
mode.addEventListener('change',()=>{if(modes.includes(mode.value)){pref.intro=mode.value;savePrefs()}});
replay.addEventListener('click',()=>open(true));
applyTheme();
if(pref.intro!=='off'&&(pref.intro==='always'||!seen))open();
})();
