(function(root){
'use strict';
// Runtime SVG overlay only. The original mascot and intro artwork are not edited.
const art=`<svg class="pr88Face" viewBox="0 0 727 900" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
<defs>
 <mask id="pr88WristBase" maskUnits="userSpaceOnUse" x="0" y="0" width="727" height="900">
  <rect width="727" height="900" fill="white"/>
  <path d="M 565 200 H 727 V 358 L 650 367 Q 620 401 605 403 Q 559 399 529 373 L 534 352 L 531 316 L 547 274 Z" fill="black"/>
 </mask>
 <clipPath id="pr88WristTip" clipPathUnits="userSpaceOnUse">
  <path d="M 565 200 H 727 V 358 L 650 378 Q 624 407 607 419 Q 558 418 519 389 L 534 352 L 531 316 L 547 274 Z"/>
 </clipPath>
 <filter id="pr88Feather" x="-30%" y="-35%" width="160%" height="170%"><feGaussianBlur stdDeviation="4"/></filter>
 <linearGradient id="pr88LeftBase" x1=".1" y1="1" x2=".8" y2="0"><stop stop-color="#9c91f4"/><stop offset="1" stop-color="#a6b6fa"/></linearGradient>
 <linearGradient id="pr88RightBase" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e6d0fc"/><stop offset="1" stop-color="#c39cea"/></linearGradient>
 <linearGradient id="pr88MouthBase" x2=".6" y2="1"><stop stop-color="#aea4f8"/><stop offset="1" stop-color="#8b9cf3"/></linearGradient>
 <linearGradient id="pr88EyeFill" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#17123e"/><stop offset="1" stop-color="#514791"/></linearGradient>
 <linearGradient id="pr88PropBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff8ff"/><stop offset="1" stop-color="#cec5ff"/></linearGradient>
</defs>
<g class="pr88WaveArt">
 <image class="pr88WaveTorso" href="pr81-mascot.webp" width="727" height="900" mask="url(#pr88WristBase)"/>
 <g class="pr88Wrist"><image href="pr81-mascot.webp" width="727" height="900" clip-path="url(#pr88WristTip)"/></g>
</g>
<g class="pr88Eyes">
 <path d="M222 284C237 229 280 222 309 247" stroke="url(#pr88LeftBase)" stroke-width="32" fill="none" stroke-linecap="round" filter="url(#pr88Feather)"/>
 <path d="M409 220C424 174 466 163 488 201" stroke="url(#pr88RightBase)" stroke-width="33" fill="none" stroke-linecap="round" filter="url(#pr88Feather)"/>
 <g class="pr88Pupil"><ellipse cx="261" cy="252" rx="16" ry="21" transform="rotate(-16 261 252)" fill="url(#pr88EyeFill)"/><circle cx="265" cy="245" r="5" fill="#f0eaff"/><circle cx="256" cy="259" r="2.2" fill="#93caff"/></g>
 <g class="pr88Pupil"><ellipse cx="449" cy="198" rx="16" ry="21" transform="rotate(-16 449 198)" fill="url(#pr88EyeFill)"/><circle cx="453" cy="191" r="5" fill="#f0eaff"/><circle cx="444" cy="204" r="2.2" fill="#93caff"/></g>
</g>
<g class="pr88Mouth">
 <path d="M336 290 Q380 282 418 257 Q442 246 434 283 Q428 325 403 335 Q370 351 344 317Z" fill="url(#pr88MouthBase)" stroke="url(#pr88MouthBase)" stroke-width="12" filter="url(#pr88Feather)"/>
 <g class="pr88MouthShape"><ellipse cx="389" cy="298" rx="31" ry="22" transform="rotate(-17 389 298)" fill="#271a54" stroke="#b8a4eb" stroke-width="2"/><ellipse cx="390" cy="307" rx="20" ry="9" transform="rotate(-17 390 307)" fill="#9c51b4"/></g>
</g>
<g class="pr88HandProp"><g transform="translate(594 122)">
 <rect width="118" height="106" rx="31" fill="url(#pr88PropBg)" stroke="#7764bd" stroke-width="3"/>
 <g transform="translate(27 21)" fill="none" stroke="#43326f" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
  <g data-pr88-glyph="saving"><path d="M10 34c0-13 9-22 25-22l14 0 9-6v14l7 8v12h-8l-5 12H42l-1-8H24l-2 8H13l-3-13H5v-8"/><path d="M28 20h11m10 6h1"/></g>
  <g data-pr88-glyph="purchase"><path d="M5 8h9l10 32h30l9-23H17"/><circle cx="28" cy="52" r="4"/><circle cx="51" cy="52" r="4"/></g>
  <g data-pr88-glyph="budget"><rect x="12" y="6" width="46" height="54" rx="8"/><path d="M25 19h20M25 34h1m17 0h1M25 48h1m17 0h1"/></g>
  <g data-pr88-glyph="bill"><path d="M15 8h40v48l-10-6-10 6-10-6-10 6zM24 22h22m-22 12h18"/></g>
  <g data-pr88-glyph="trip"><rect x="8" y="20" width="54" height="36" rx="7"/><path d="M25 20v-8h20v8M22 21v34m26-34v34"/></g>
 </g></g>
</g></svg>`;
const map={goal:'saving',saving:'saving',purchase:'purchase',budget:'budget',category:'budget',over:'budget',bill:'bill',watch:'bill',trip:'trip'};
function mount(model,img){
 const frame=document.createElement('div');
 frame.className='pr88BuddyFrame';frame.innerHTML=art;
 const waveImages=[...frame.querySelectorAll('.pr88WaveArt image')];let ready=0;
 for(const image of waveImages)image.addEventListener('load',()=>{
  if(++ready===waveImages.length)frame.dataset.pr88WaveReady='yes';
 },{once:true});
 frame.prepend(img);model.append(frame);
 frame.addEventListener('animationend',ev=>{
  if(ev.animationName==='pr88HandWave')stop(frame.closest('#poStudio'));
 });
}
function prop(studio,kind){studio.dataset.pr88HandProp=Object.hasOwn(map,kind)?map[kind]:'';}
const waveTimers=new WeakMap();
function stop(studio){
 if(!studio)return;
 clearTimeout(waveTimers.get(studio));waveTimers.delete(studio);delete studio.dataset.pr88Wave;
}
function wave(studio){
 stop(studio);
 if(!studio?.querySelector('.pr88BuddyFrame')||document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 studio.dataset.pr88Wave='yes';
 waveTimers.set(studio,setTimeout(()=>stop(studio),1500));
}
const speechTimers=new WeakMap();
function wordCue(text,index,length){
 if(typeof text!=='string'||!Number.isInteger(index)||index<0||index>=text.length)return null;
 const max=Number.isInteger(length)&&length>0?Math.min(length,24):24;
 const span=text.slice(index,index+max);
 const word=span.match(/^[\p{L}\p{M}\p{N}]+/u)?.[0];
 if(!word)return null;
 const latin=word.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 if(!/^[a-z]+$/u.test(latin))return {shape:'open',contact:false};
 const v=latin.match(/[aeiouy]/u)?.[0];
 return {shape:v==='o'||v==='u'?'round':v==='e'||v==='i'||v==='y'?'wide':'open',contact:/^[bmp]/u.test(latin)};
}
function resetSpeech(studio){
 if(!studio)return;
 for(const timer of speechTimers.get(studio)||[])clearTimeout(timer);
 speechTimers.delete(studio);delete studio.dataset.pr88SpeechCue;
}
function boundary(studio,text,event,rate=1){
 if(!studio||studio.dataset.poSpeaking!=='active'||document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(event?.name!=='word'&&!(event?.name==null&&event?.charLength>0))return;
 const cue=wordCue(text,event.charIndex,event.charLength);
 if(!cue)return;
 resetSpeech(studio);
 studio.dataset.pr88SpeechCue=cue.contact?'closed':cue.shape;
 const pace=Number.isFinite(rate)?Math.max(.65,Math.min(1.35,rate)):1,timers=[];
 if(cue.contact)timers.push(setTimeout(()=>{studio.dataset.pr88SpeechCue=cue.shape},42/pace));
 timers.push(setTimeout(()=>{studio.dataset.pr88SpeechCue='rest'},235/pace));
 speechTimers.set(studio,timers);
}
const api=Object.freeze({mount,prop,wave,stop,wordCue,boundary,resetSpeech});
root.PR88BuddyMotion=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
