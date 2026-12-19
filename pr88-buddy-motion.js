(function(root){
'use strict';
// Runtime SVG overlay only. The original mascot and intro artwork are not edited.
let serial=0;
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
<linearGradient id="pr88GlassHair" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#e7fbff"/><stop offset=".43" stop-color="#8faaff"/><stop offset=".73" stop-color="#bea0fa"/><stop offset="1" stop-color="#e3a9ef"/></linearGradient>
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
<g data-buddy-costume="hoodie">
 <path d="M280 443Q365 465 432 428Q492 474 517 571Q537 635 486 666Q409 711 254 673Q216 656 220 591Q231 546 263 510Q287 483 280 443Z" fill="#5042a3" fill-opacity=".91" stroke="#e3ccff" stroke-width="5"/>
 <path d="M289 440Q333 465 362 492Q394 464 435 432M343 478l-9 63m44-65 13 63M310 586q54 26 113 0l15 33q-80 37-144 4z" fill="none" stroke="#bca2ff" stroke-width="7" stroke-linecap="round"/>
 <text x="366" y="576" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="31" font-weight="800">P</text>
</g>
<g data-buddy-costume="jacket">
 <path d="M287 446Q319 441 342 441L364 510 370 681Q294 689 250 669Q219 653 224 593Q242 545 267 512Q290 482 287 446Z M374 506L406 436Q425 429 446 436Q497 477 519 577Q536 622 502 652Q459 685 382 683Z" fill="#243866" fill-opacity=".93" stroke="#a8deff" stroke-width="5"/>
 <path d="M340 443l-30 45 43 36M406 437l43 41-55 48M258 593l65 8m104 2 63-14" fill="none" stroke="#85c6ff" stroke-width="8" stroke-linecap="round"/>
</g>
<g data-buddy-costume="sweater">
 <path d="M290 442Q354 467 426 430Q483 453 516 572Q533 630 490 664Q401 712 253 674Q218 658 224 598Q240 548 268 512Q291 478 290 442Z" fill="#d784aa" fill-opacity=".91" stroke="#ffe2f7" stroke-width="5"/>
 <path d="M294 456Q355 484 432 443M236 573q128 63 274-10m-285 28q125 70 294-11M252 655q102 40 224-5" fill="none" stroke="#fff0f8" stroke-width="7" stroke-linecap="round"/>
 <text x="376" y="557" text-anchor="middle" fill="#52254a" font-family="system-ui,sans-serif" font-size="31" font-weight="800">P</text>
</g>
<g data-buddy-hair="swoop">
 <path d="M111 161Q151 68 294 42Q410 15 487 92Q423 61 387 101Q350 138 273 118Q202 105 111 161Z" fill="url(#pr88GlassHair)" stroke="#efd8ff" stroke-width="5"/>
 <path d="M153 118Q243 50 348 70" fill="none" stroke="#fff3ff" opacity=".72" stroke-linecap="round" stroke-width="7"/>
</g>
<g data-buddy-hair="curls">
 <path d="M102 150C92 113 126 79 165 95C160 58 201 40 230 63C249 25 288 24 311 52C330 18 369 18 388 44C426 24 467 47 465 77C500 76 517 100 507 134C475 111 455 116 435 124C406 135 391 113 385 98C352 129 322 116 309 96C284 122 248 124 235 105C208 133 176 133 159 118Z" fill="url(#pr88GlassHair)" stroke="#f4daff" stroke-width="5"/>
</g>
<g data-buddy-hair="bun">
 <path d="M267 54Q244 20 283 9Q306 -1 336 9Q371 21 355 55Z M133 133Q194 63 287 46Q401 27 476 78Q411 61 375 88Q338 114 260 107Q195 107 133 133Z" fill="url(#pr88GlassHair)" stroke="#f4daff" stroke-width="5"/>
 <path d="M283 48q30 15 72-2" fill="none" stroke="#a798e8" stroke-width="9"/>
</g>
<g data-buddy-charm="glasses" fill="#e4ceff" fill-opacity=".20" stroke="#413377" stroke-width="10">
 <ellipse cx="258" cy="255" rx="69" ry="55" transform="rotate(-16 258 255)"/>
 <ellipse cx="450" cy="202" rx="65" ry="54" transform="rotate(-16 450 202)"/>
 <path d="M321 230q26-24 65-20M191 269l-85-5m407-70 33-23" fill="none" stroke-linecap="round"/>
</g>
<g data-buddy-charm="headphones">
 <path d="M76 263Q39 134 167 66Q341-19 467 65Q556 114 551 218" fill="none" stroke="#35306c" stroke-width="18" stroke-linecap="round"/>
 <path d="M81 243Q59 135 166 77Q307 7 434 64" fill="none" stroke="#acddff" stroke-width="7" stroke-linecap="round"/>
 <rect x="59" y="245" rx="19" width="47" height="91" transform="rotate(-13 82 291)" fill="url(#pr88GlassHair)" stroke="#35306c" stroke-width="7"/>
 <rect x="512" y="197" rx="19" width="48" height="83" transform="rotate(14 536 238)" fill="url(#pr88GlassHair)" stroke="#35306c" stroke-width="7"/>
</g>
<g data-buddy-charm="bow">
 <path d="M146 116Q99 116 86 68Q83 49 105 52Q138 50 153 91Q166 54 203 49Q220 48 219 69Q216 103 165 111Z" fill="url(#pr88GlassHair)" stroke="#fce9ff" stroke-width="5"/>
 <circle cx="154" cy="102" r="16" fill="#d9a7ff" stroke="#fff0fb" stroke-width="4"/>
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
 frame.className='pr88BuddyFrame';const slot=++serial;frame.innerHTML=art.replace(/pr88(?:WristBase|WristTip|Feather|LeftBase|RightBase|MouthBase|EyeFill|PropBg|GlassHair)/g,id=>id+'-'+slot);
 const waveImages=[...frame.querySelectorAll('.pr88WaveArt image')];let ready=0;
 for(const image of waveImages)image.addEventListener('load',()=>{
  if(++ready===waveImages.length)frame.dataset.pr88WaveReady='yes';
 },{once:true});
 frame.prepend(img);model.append(frame);
 frame.addEventListener('animationend',ev=>{
  if(ev.animationName==='pr88HandWave')stop(frame.closest('#prCompDialog, #poStudio, #prBuddyCall'));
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
 if(!studio.querySelector('.pr88BuddyFrame[data-pr88-wave-ready=yes]')){waveTimers.set(studio,setTimeout(()=>{if(studio.querySelector('.pr88BuddyFrame[data-pr88-wave-ready=yes]')&&(!studio.matches('dialog')||studio.open)&&studio.getClientRects().length)wave(studio)},350));return;}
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
