(function(){
'use strict';
const $=id=>document.getElementById(id), dialog=$('prCompDialog'), root=$('prCompHero');
const art='./companion-reference.jpg',ns='http://www.w3.org/2000/svg';
const groups={
 buddy:{label:'Pocket Buddy',looks:[['Lavender',''],['Mint','']]},
 male:{label:'Male',looks:[['Midnight','49 310 149 165'],['Close-up','71 324 96 110']]},
 female:{label:'Female',looks:[['Aurora','560 204 405 547'],['Close-up','630 244 274 360']]},
 glass:{label:'Liquid Glass',looks:[['Prism','54 708 146 185'],['Close-up','72 722 117 134']]}
};
const lights=['violet','ice','pearl'],tones=['friendly','direct','encouraging'],backgrounds=['night','mist','bloom','app'];
const copy={en:['Hi, I’m here to help you make a plan for your money.','Let’s review what you want to plan.','One step at a time. Let’s find a good next move.'],es:['Hola, estoy aquí para ayudarte a planificar tu dinero.','Revisemos lo que quieres planear.','Paso a paso. Busquemos un buen próximo paso.'],fr:['Bonjour, je suis là pour vous aider à gérer votre budget.','Voyons ce que vous souhaitez planifier.','Une étape à la fois. Choisissons la prochaine.'],pt:['Olá, posso ajudar a planejar seu dinheiro.','Vamos revisar o que você quer planejar.','Um passo de cada vez. Vamos escolher o próximo.'],de:['Hallo, ich helfe dir bei deiner Geldplanung.','Was möchtest du planen?','Schritt für Schritt. Finden wir den nächsten.'],ar:['مرحبًا، يمكنني مساعدتك في التخطيط لأموالك.','لنراجع ما تريد التخطيط له.','خطوة بخطوة. لنحدد خطوتك التالية.'],'zh-Hans':['你好，我可以帮你制定财务计划。','我们来看看你想规划什么。','一步一步来，先找出合适的下一步。'],hi:['नमस्ते, मैं पैसों की योजना बनाने में आपकी मदद कर सकता हूँ।','आइए देखें कि आपको किस चीज़ की योजना बनानी है।','एक बार में एक कदम। आइए अगला कदम चुनें।']};
const amount=v=>Number.isFinite(v)&&v>=.75&&v<=1.25?Math.round(v*20)/20:1;
const cleanName=v=>typeof v==='string'&&/^[\p{L}\p{M} .’'\-]{1,24}$/u.test(v.trim())?v.trim():'';
const clean=v=>{
 const base=v&&Object.hasOwn(groups,v.base)?v.base:'buddy';
 return {base,look:Number.isInteger(v?.look)&&v.look>=0&&v.look<groups[base].looks.length?v.look:0,light:lights.includes(v?.light)?v.light:'violet',
 bg:backgrounds.includes(v?.bg)?v.bg:'night',tone:tones.includes(v?.tone)?v.tone:'friendly',
 name:cleanName(v?.name),voice:typeof v?.voice==='string'&&v.voice.length<=240?v.voice:'',rate:amount(v?.rate),pitch:amount(v?.pitch)};
};
let draft=null,scope='',step=0,speech=null,presetIndex='',comingFrom=null;
const key=()=>storageKey===guestKey?guestKey+':companion-creator-v1':null;
const allowed=()=>key()&&legalAllowed()&&prRegionFeature('localPreview')&&!document.documentElement.hasAttribute('data-pr-pin-pending');
const session=()=>dialog.open&&draft&&allowed()&&scope===key()&&!document.hidden;
const greeting=p=>(copy[poLocale()]||copy.en)[tones.indexOf(p.tone)];
function read(){
 const k=key();if(!k)return {current:null,presets:[]};
 try{const s=JSON.parse(localStorage.getItem(k)||'null');return {current:s?.current?clean(s.current):null,presets:Array.isArray(s?.presets)?s.presets.slice(0,4).map(clean):[]}}catch{return {current:null,presets:[]}}
}
function write(next){if(!session())return false;try{localStorage.setItem(scope,JSON.stringify(next));return true}catch{return false}}
function portrait(host,base,look){
 if(base==='buddy'){const b=document.createElement('div');b.className='prBuddy';b.dataset.look=String(look);b.setAttribute('aria-hidden','true');b.innerHTML='<div class="prBuddyShadow"></div><div class="prBuddyAntenna"></div><div class="prBuddyBody"><div class="prBuddyFace"><i class="prBuddyEye"></i><i class="prBuddyEye"></i><b class="prBuddyMouth"></b><i class="prBuddyCheek"></i><i class="prBuddyCheek"></i></div></div>';host.replaceChildren(b);return;}

 const view=groups[base].looks[look][1],svg=document.createElementNS(ns,'svg'),image=document.createElementNS(ns,'image');
 svg.setAttribute('viewBox',view);svg.setAttribute('preserveAspectRatio',host===root?'xMidYMid meet':'xMidYMid slice');svg.setAttribute('aria-hidden','true');
 image.setAttribute('href',art);image.setAttribute('width','1536');image.setAttribute('height','1024');svg.append(image);host.replaceChildren(svg);
}
function button(label,pressed,action){
 const b=document.createElement('button');b.className='prCompChoice';b.type='button';b.setAttribute('aria-pressed',String(pressed));b.onclick=action;const title=document.createElement('span');title.textContent=label;b.append(title);return b;
}
function cards(){
 const bases=$('prCompBases');bases.replaceChildren();
 for(const [base,g] of Object.entries(groups)){
  const b=button(g.label,base===draft.base,()=>{if(!session())return;draft.base=base;draft.look=0;render();[...bases.children].find(x=>x.getAttribute('aria-pressed')==='true')?.focus()});
  const pane=document.createElement('span');pane.className='prCompPortrait';portrait(pane,base,0);b.prepend(pane);bases.append(b);
 }
 const looks=$('prCompLooks');looks.replaceChildren();
 groups[draft.base].looks.forEach(([label],i)=>{
  const b=button(label,i===draft.look,()=>{if(!session())return;draft.look=i;render();looks.children[i]?.focus()});
  const pane=document.createElement('span');pane.className='prCompPortrait';portrait(pane,draft.base,i);b.prepend(pane);looks.append(b);
 });
}
function voices(){
 const list=poLocalVoices(),sel=$('prCompVoice');sel.replaceChildren(new Option(list.length?'Automatic local voice':'No compatible local voices',''));
 for(const v of list)sel.add(new Option(String(v.name||v.voiceURI).slice(0,100)+' · '+v.lang,v.voiceURI));
 sel.value=list.some(v=>v.voiceURI===draft.voice)?draft.voice:'';sel.disabled=!list.length;$('prCompTalk').disabled=!list.length;
}
function presets(){
 const list=read().presets,sel=$('prCompSaved');sel.replaceChildren(new Option('Choose a saved look',''));
 list.forEach((p,i)=>sel.add(new Option(p.name||groups[p.base].label+' · '+groups[p.base].looks[p.look][0],String(i))));
 const selected=/^[0-3]$/.test(presetIndex)&&Number(presetIndex)<list.length;presetIndex=selected?presetIndex:'';
 sel.value=presetIndex;$('prCompLoad').disabled=$('prCompRemove').disabled=!selected;$('prCompSavePreset').disabled=list.length>=4;
}
function showPreview(){
 portrait(root,draft.base,draft.look);root.dataset.light=draft.light;root.dataset.compTone='slow';
 $('prCompCaption').textContent=(draft.name||'Assistant')+' · '+groups[draft.base].label;
 $('prCompReview').textContent=groups[draft.base].label+' · '+groups[draft.base].looks[draft.look][0]+'\nGreeting: '+greeting(draft);
}
function render(){
 dialog.dataset.step=String(step);showPreview();cards();voices();presets();
 for(let j=0;j<4;j++){$('prCompStep'+j).hidden=j!==step;const marker=dialog.querySelector('.prCompSteps').children[j];if(j===step)marker.setAttribute('aria-current','step');else marker.removeAttribute('aria-current')}
 for(const b of dialog.querySelectorAll('[data-pr-comp-light]'))b.setAttribute('aria-pressed',String(b.dataset.prCompLight===draft.light));
 for(const [id,v] of Object.entries({prCompBg:draft.bg,prCompTone:draft.tone,prCompName:draft.name,prCompRate:draft.rate,prCompPitch:draft.pitch}))$(id).value=v;
 $('prCompSpeed').textContent=draft.rate.toFixed(2)+'×';$('prCompPitchOut').textContent=draft.pitch.toFixed(2);
 $('prCompBack').textContent=step?'Back':'Cancel';$('prCompNext').textContent=['Continue to Customize','Continue to Voice & Personality','Continue to Final Setup','Save companion'][step];
}
function status(s){$('prCompStatus').textContent=s}
function stop(){if(speech)try{window.speechSynthesis.cancel()}catch{}speech=null;$('prCompStop').disabled=true}
function say(){
 if(!session())return;
 const list=poLocalVoices(),v=list.find(x=>x.voiceURI===draft.voice)||list.find(x=>x.default)||list[0];
 if(!v||typeof window.SpeechSynthesisUtterance!=='function'){status('No compatible local voice is available on this device.');return}
 poDictReset();poStopSpeech();stop();
 try{
  const msg=new window.SpeechSynthesisUtterance(greeting(draft));msg.voice=v;msg.lang=v.lang;msg.rate=draft.rate;msg.pitch=draft.pitch;speech=msg;
  msg.onend=()=>{if(speech===msg){speech=null;$('prCompStop').disabled=true;status('Voice sample complete.')}};
  msg.onerror=()=>{if(speech===msg){speech=null;$('prCompStop').disabled=true;status('This device could not play the local voice sample.')}};
  window.speechSynthesis.speak(msg);$('prCompStop').disabled=false;status('Playing a local voice sample.');
 }catch{stop();status('This device could not play the local voice sample.')}
}
function applyStudio(studio){studio.setAttribute('data-po-bg',read().current?.bg||'night')}
function currentName(){return read().current?.name||'Assistant'}
function refresh(){
 const banner=$('prCompBanner');banner.hidden=!allowed();$('prCompSettings').hidden=!allowed();
 const p=read().current||clean(null);if(currentScreen==='pockora'&&allowed()){const mini=$('prCompMini');if(mini.dataset.look!==p.base+':'+p.look){portrait(mini,p.base,p.look);mini.dataset.look=p.base+':'+p.look}mini.dataset.light=p.light;}
 $('prCompBannerName').textContent=p.name||'Pocket Resolve Assistant';$('prCompEntry').textContent=read().current?'Customize companion':'Create your companion';
 applyStudio($('poStudio'));
 const mascot=$('prChatMascot');if(mascot&&mascot.dataset.look!==p.base+':'+p.look){portrait(mascot,p.base,p.look);mascot.dataset.look=p.base+':'+p.look}

}
function open(e){
 if(!allowed()||typeof dialog.showModal!=='function')return;
 poDictReset();poStopSpeech();comingFrom=e.currentTarget;scope=key();draft=read().current||clean(null);step=0;presetIndex='';status('');render();dialog.showModal();$('prCompClose').focus();
}
function closed(){
 stop();draft=null;scope='';presetIndex='';if(comingFrom&&!comingFrom.closest('[hidden]'))comingFrom.focus();comingFrom=null;
}
function close(){if(dialog.open)dialog.close();stop();}
function draftName(){const raw=$('prCompName').value;if(raw.trim()&&!cleanName(raw)){status('Use up to 24 letters, spaces, apostrophes, periods or hyphens for your nickname.');$('prCompName').focus();return false}draft.name=cleanName(raw);return true}
function go(next){stop();step=next;status('');render();$('prCompStep'+step).querySelector('h3').setAttribute('tabindex','-1');$('prCompStep'+step).querySelector('h3').focus()}
$('prCompEntry').onclick=$('prCompSettings').onclick=open;
$('prCompClose').onclick=close;dialog.addEventListener('close',closed);
$('prCompBack').onclick=()=>{if(session()){if(step)go(step-1);else close()}};
$('prCompNext').onclick=()=>{
 if(!session())return;if(step<3){go(step+1);return}if(!draftName())return;
 if(write({...read(),current:clean(draft)})){close();refresh();$('prCompSavedStatus').textContent='Companion saved on this device.'}
 else status('Could not save this look. Nothing was changed.');
};
for(const b of dialog.querySelectorAll('[data-pr-comp-light]'))b.onclick=()=>{if(session()){draft.light=b.dataset.prCompLight;showPreview();for(const x of dialog.querySelectorAll('[data-pr-comp-light]'))x.setAttribute('aria-pressed',String(x.dataset.prCompLight===draft.light))}};
$('prCompBg').onchange=()=>{if(session()&&backgrounds.includes($('prCompBg').value))draft.bg=$('prCompBg').value};
$('prCompRandom').onclick=()=>{if(session()){const max=groups[draft.base].looks.length;draft.look=(draft.look+1+Math.floor(Math.random()*(max-1)))%max;draft.light=lights[(lights.indexOf(draft.light)+1)%lights.length];render();status('A new look is ready to review.')}};
$('prCompVoice').onchange=()=>{if(session()){stop();const v=$('prCompVoice').value;if(v===''||poLocalVoices().some(x=>x.voiceURI===v))draft.voice=v}};
$('prCompRate').oninput=()=>{if(session()){draft.rate=amount(Number($('prCompRate').value));$('prCompSpeed').textContent=draft.rate.toFixed(2)+'×'}};
$('prCompPitch').oninput=()=>{if(session()){draft.pitch=amount(Number($('prCompPitch').value));$('prCompPitchOut').textContent=draft.pitch.toFixed(2)}};
$('prCompTone').onchange=()=>{if(session()&&tones.includes($('prCompTone').value)){draft.tone=$('prCompTone').value;showPreview()}};
$('prCompName').oninput=()=>{if(session()){draft.name=cleanName($('prCompName').value);$('prCompCaption').textContent=(draft.name||'Assistant')+' · '+groups[draft.base].label}};
$('prCompTalk').onclick=say;$('prCompStop').onclick=()=>{stop();status('Voice stopped.')};
$('prCompSaved').onchange=()=>{if(session()){presetIndex=$('prCompSaved').value;presets()}};
$('prCompLoad').onclick=()=>{if(session()){const item=read().presets[presetIndex];if(item){draft=clean(item);render();status('Look loaded for review. Save companion to apply it.')}}};
$('prCompSavePreset').onclick=()=>{if(session()&&draftName()){const s=read();if(s.presets.length<4&&write({...s,presets:[...s.presets,clean(draft)]})){presetIndex=String(s.presets.length);presets();status('Preset saved.')}else status('Could not save the preset.')}};
$('prCompRemove').onclick=()=>{if(session()&&/^[0-3]$/.test(presetIndex)){const s=read();if(write({...s,presets:s.presets.filter((_,i)=>i!==Number(presetIndex))})){presetIndex='';presets();status('Preset removed.')}}};
window.addEventListener('storage',e=>{if(e.key===null||e.key===key()){close();refresh()}});
window.addEventListener('pagehide',close);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
try{window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{if(session())voices()})}catch{}
window.PRCompanion=Object.freeze({refresh,close,applyStudio,currentName,voice:()=>read().current?.voice??null,speechSettings:()=>read().current,
 greet:()=>{const p=read().current;if(poLocale()==='en')return 'Hey! 😊 I’m your Pocket Resolve assistant. I can chat, help you explore the app, or make a plan for your money. How’s your day going?';return p?greeting(p)+' '+poText('poWelcome'):null}});
refresh();
})();
