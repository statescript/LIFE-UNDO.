(function(){
'use strict';
const $=id=>document.getElementById(id), dialog=$('prCompDialog'), root=$('prCompHero');
const choices={costume:['none','hoodie','jacket','sweater'],glassHair:['none','swoop','curls','bun'],charm:['none','glasses','headphones','bow'],neuralVoice:['sunny','luna','finn','milo','willow','nova'],gender:['unspecified','feminine','masculine','nonbinary'],bodyStyle:['classic','round','tall','petite'],outfit:['hoodie','blazer','tee','sweater'],accessory:['none','glasses','headphones','cap'],eyes:['round','almond','sparkle'],mood:['smile','wink','calm'],skin:['peach','tan','deep','lavender'],hair:['brown','black','blonde','silver'],shape:['neutral','masculine','feminine','droplet','prism','heart'],finish:['ice','aurora','pearl','obsidian','opal','rose'],iris:['blue','brown','green','gray','violet'],hairStyle:['classic','short','long','bun'],face:['soft','oval','square']};
const groups={
 buddy:{label:'Mascot',looks:[['Lavender',''],['Mint','']]},
 male:{label:'Male',looks:[['Midnight',''],['Daylight','']]},
 female:{label:'Female',looks:[['Aurora',''],['Daylight','']]},
 glass:{label:'Liquid Glass',looks:[['Prism',''],['Ice','']]},
 premium:{label:'Glass mascot',looks:[['Aurora',''],['Mint',''],['Rose',''],['Ocean',''],['Sunset',''],['Amethyst',''],['Frost','']]}
};
const lights=['violet','ice','pearl'],tones=['friendly','direct','encouraging'],backgrounds=['night','mist','bloom','app'];
const copy={it:['Ciao! Ti aiuto a fare un piano per le tue finanze.','Vediamo cosa vuoi pianificare.','Un passo alla volta. Scegliamo da dove cominciare.'],en:['Hi, I’m here to help you make a plan for your money.','Let’s review what you want to plan.','One step at a time. Let’s find a good next move.'],es:['Hola, estoy aquí para ayudarte a planificar tu dinero.','Revisemos lo que quieres planear.','Paso a paso. Busquemos un buen próximo paso.'],fr:['Bonjour, je suis là pour vous aider à gérer votre budget.','Voyons ce que vous souhaitez planifier.','Une étape à la fois. Choisissons la prochaine.'],pt:['Olá, posso ajudar a planejar seu dinheiro.','Vamos revisar o que você quer planejar.','Um passo de cada vez. Vamos escolher o próximo.'],de:['Hallo, ich helfe dir bei deiner Geldplanung.','Was möchtest du planen?','Schritt für Schritt. Finden wir den nächsten.'],ar:['مرحبًا، يمكنني مساعدتك في التخطيط لأموالك.','لنراجع ما تريد التخطيط له.','خطوة بخطوة. لنحدد خطوتك التالية.'],'zh-Hans':['你好，我可以帮你制定财务计划。','我们来看看你想规划什么。','一步一步来，先找出合适的下一步。'],hi:['नमस्ते, मैं पैसों की योजना बनाने में आपकी मदद कर सकता हूँ।','आइए देखें कि आपको किस चीज़ की योजना बनानी है।','एक बार में एक कदम। आइए अगला कदम चुनें।']};
const amount=v=>Number.isFinite(v)&&v>=.75&&v<=1.25?Math.round(v*20)/20:1;
const cleanName=v=>typeof v==='string'&&/^[\p{L}\p{M} .’'\-]{1,24}$/u.test(v.trim())?v.trim():'';
const clean=v=>{
 const base=v&&Object.hasOwn(groups,v.base)?v.base:'premium';
 return {...Object.fromEntries(Object.entries(choices).map(([k,vals])=>[k,vals.includes(v?.[k])?v[k]:vals[0]])),base,look:Number.isInteger(v?.look)&&v.look>=0&&v.look<groups[base].looks.length?v.look:0,light:lights.includes(v?.light)?v.light:'violet',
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
 try{const s=JSON.parse(localStorage.getItem(k)||'null');let current=s?.current?clean(s.current):null;/* Upgrade only the unmodified legacy Buddy appearance. Keep custom characters, voice, nickname, and presets. */if(current&&current.base==='buddy'&&!s?.premiumMigrated&&Object.entries(choices).every(([key,values])=>current[key]===values[0]))current=clean({...current,base:'premium'});return {current,presets:Array.isArray(s?.presets)?s.presets.slice(0,4).map(clean):[]}}catch{return {current:null,presets:[]}}
}
function write(next){if(!session())return false;try{localStorage.setItem(scope,JSON.stringify({...next,premiumMigrated:true}));return true}catch{return false}}
function portrait(host,base,look,profile={}){
 const p=clean({...profile,base,look}),model=document.createElement('div');
 model.className='pr79Avatar';for(const [k,v] of Object.entries(p))if((k in choices&&k!=='neuralVoice')||['base','look'].includes(k))model.dataset[k]=String(v);
 model.setAttribute('aria-hidden','true');
 if(base==='premium'){const img=document.createElement('img');img.className='pr81PremiumImage';img.src='pr81-mascot.webp';img.alt='';if(['prChatMascot','prCompHero'].includes(host.id)&&window.PR88BuddyMotion)window.PR88BuddyMotion.mount(model,img);else model.append(img);host.replaceChildren(model);return}
 model.innerHTML='<div class="pr79ModelShadow"></div><div class="pr79Model"><div class="pr79HairBack"></div><div class="pr79Head"><div class="pr79Ear l"></div><div class="pr79Ear r"></div><div class="pr79Hair"></div><div class="pr79Brow l"></div><div class="pr79Brow r"></div><div class="pr79Eye l"><i></i></div><div class="pr79Eye r"><i></i></div><div class="pr79Nose"></div><div class="pr79Mouth"></div><div class="pr79Blush l"></div><div class="pr79Blush r"></div><div class="pr79Glasses"></div><div class="pr79Headset"></div><div class="pr79Cap"></div></div><div class="pr79Neck"></div><div class="pr79Torso"><div class="pr79Collar"></div><div class="pr79Zip"></div><b class="pr79Badge">P</b></div><div class="pr79Arm l"><div class="pr79Hand"></div></div><div class="pr79Arm r"><div class="pr79Hand"></div></div><div class="pr79Leg l"><span></span></div><div class="pr79Leg r"><span></span></div></div>';
 host.replaceChildren(model);
}
function persistDraft(){if(session()){const ok=write({...read(),current:clean(draft)});if(!ok)status('Could not save this customization.');else{refresh();status('Customization saved on this device.')}}}
function button(label,pressed,action){
 const b=document.createElement('button');b.className='prCompChoice';b.type='button';b.setAttribute('aria-pressed',String(pressed));b.onclick=action;const title=document.createElement('span');title.textContent=window.PR79L?.word(label,poLocale())||label;b.append(title);return b;
}
function cards(){
 const bases=$('prCompBases');bases.replaceChildren();
 for(const [base,g] of Object.entries(groups).filter(([k])=>k==='premium')){
  const b=button(g.label,base===draft.base,()=>{if(!session())return;draft.base=base;draft.look=0;render();persistDraft();[...bases.children].find(x=>x.getAttribute('aria-pressed')==='true')?.focus()});
  const pane=document.createElement('span');pane.className='prCompPortrait';portrait(pane,base,0);b.prepend(pane);bases.append(b);
 }
 const looks=$('prCompLooks');looks.replaceChildren();
 groups[draft.base].looks.forEach(([label],i)=>{
  const b=button(label,i===draft.look,()=>{if(!session())return;draft.look=i;render();persistDraft();looks.children[i]?.focus()});
  const pane=document.createElement('span');pane.className='prCompPortrait';portrait(pane,draft.base,i);b.prepend(pane);looks.append(b);
 });
}
function voices(){
 const list=poLocalVoices(),sel=$('prCompVoice');sel.replaceChildren(new Option(list.length?'Best available local voice':'No compatible local voices',''));
 for(const v of list){
  let region='';try{const r=new Intl.Locale(v.lang).region;if(r)region=new Intl.DisplayNames([poLocale()],{type:'region',fallback:'none'}).of(r)||'';}catch{}
  sel.add(new Option(String(v.name||v.voiceURI).slice(0,100)+' · '+(region?region+' ('+v.lang+')':v.lang)+(/enhanced|premium|natural|neural/i.test(String(v.name))?' · Enhanced (device)':''),v.voiceURI));
 }
 sel.value=list.some(v=>v.voiceURI===draft.voice)?draft.voice:'';sel.disabled=!list.length;$('prCompTalk').disabled=!list.length;
}
function presets(){
 const list=read().presets,sel=$('prCompSaved');sel.replaceChildren(new Option('Choose a saved look',''));
 list.forEach((p,i)=>sel.add(new Option(p.name||groups[p.base].label+' · '+groups[p.base].looks[p.look][0],String(i))));
 const selected=/^[0-3]$/.test(presetIndex)&&Number(presetIndex)<list.length;presetIndex=selected?presetIndex:'';
 sel.value=presetIndex;$('prCompLoad').disabled=$('prCompRemove').disabled=!selected;$('prCompSavePreset').disabled=list.length>=4;
}
function showPreview(){
 const glass=draft.base==='glass',abstract=glass&&['droplet','prism','heart'].includes(draft.shape),human=['male','female'].includes(draft.base);for(const [id,enabled] of Object.entries({prCompCostume:draft.base==='premium',prCompGlassHair:draft.base==='premium',prCompCharm:draft.base==='premium',prCompShape:glass,prCompFinish:glass,prCompSkin:human,prCompHair:!abstract&&draft.base!=='buddy'&&draft.base!=='premium',prCompHairStyle:!abstract&&draft.base!=='buddy'&&draft.base!=='premium',prCompFace:!abstract&&draft.base!=='buddy'&&draft.base!=='premium',prCompOutfit:draft.base!=='premium',prCompAccessory:draft.base!=='premium',prCompEyes:draft.base!=='premium',prCompMood:draft.base!=='premium',prCompIris:draft.base!=='premium'})){const node=$(id);node.disabled=!enabled;const label=node.closest('label');if(label)label.hidden=!enabled}portrait(root,draft.base,draft.look,draft);root.dataset.light=draft.light;root.dataset.compTone='slow';
 $('prCompCaption').textContent=(draft.name||'Assistant')+' · '+(window.PR79L?.word(groups[draft.base].label,poLocale())||groups[draft.base].label)+(draft.base==='premium'?' · Glass colors and optional looks':'');
 $('prCompReview').textContent=groups[draft.base].label+' · '+groups[draft.base].looks[draft.look][0]+'\nGreeting: '+greeting(draft);
}
function render(){
 window.PR79L?.apply(document,poLocale());dialog.dataset.step=String(step);for(const n of dialog.querySelectorAll('[data-pr79-step]'))n.setAttribute('aria-pressed',String(Number(n.dataset.pr79Step)===step));showPreview();cards();voices();presets();
 for(let j=0;j<4;j++){$('prCompStep'+j).hidden=j!==step;const marker=dialog.querySelector('.prCompSteps').children[j];if(j===step)marker.setAttribute('aria-current','step');else marker.removeAttribute('aria-current')}
 for(const b of dialog.querySelectorAll('[data-pr-comp-light]'))b.setAttribute('aria-pressed',String(b.dataset.prCompLight===draft.light));
 for(const [k,vals] of Object.entries(choices))$('prComp'+k[0].toUpperCase()+k.slice(1)).value=draft[k];
 for(const [id,v] of Object.entries({prCompBg:draft.bg,prCompTone:draft.tone,prCompName:draft.name,prCompRate:draft.rate,prCompPitch:draft.pitch}))$(id).value=v;
 $('prCompSpeed').textContent=draft.rate.toFixed(2)+'×';$('prCompPitchOut').textContent=draft.pitch.toFixed(2);
 $('prCompBack').textContent=step?'Back':'Cancel';$('prCompNext').textContent=['Continue to Customize','Continue to Voice & Personality','Continue to Final Setup','Save companion'][step];
}
function status(s){$('prCompStatus').textContent=s}
function stop(){if(speech)try{window.speechSynthesis.cancel()}catch{}speech=null;delete dialog.dataset.poSpeaking;window.PR88BuddyMotion?.resetSpeech(dialog);$('prCompStop').disabled=true}
function say(){
 if(!session())return;
 const list=poLocalVoices(),v=list.find(x=>x.voiceURI===draft.voice)||list[0];
 if(!v||typeof window.SpeechSynthesisUtterance!=='function'){status('No compatible local voice is available on this device.');return}
 poDictReset();poStopSpeech();stop();
 try{
  const msg=new window.SpeechSynthesisUtterance(window.PRFriendly?.speechText(greeting(draft))||greeting(draft));msg.voice=v;msg.lang=v.lang;msg.rate=window.PRFriendly?.speechRate(draft.rate)??1;msg.pitch=draft.pitch;msg.volume=1;speech=msg;
  msg.onstart=()=>{if(speech===msg&&session()){window.PR88BuddyMotion?.stop(dialog);dialog.dataset.poSpeaking='active'}};
  msg.onboundary=e=>{if(speech===msg&&session())window.PR88BuddyMotion?.boundary(dialog,msg.text,e,msg.rate)};
  msg.onend=()=>{if(speech===msg){speech=null;stop();status('Voice sample complete.')}};
  msg.onerror=()=>{if(speech===msg){speech=null;stop();status('This device could not play the local voice sample.')}};
  window.speechSynthesis.speak(msg);$('prCompStop').disabled=false;status('Playing a local voice sample.');
 }catch{stop();status('This device could not play the local voice sample.')}
}
function applyStudio(studio){studio.setAttribute('data-po-bg',read().current?.bg||'night')}
function currentName(){return read().current?.name||'Assistant'}
function refresh(){
 const banner=$('prCompBanner');banner.hidden=!allowed();$('prCompSettings').hidden=!allowed();
 const p=read().current||clean(null);if(currentScreen==='pockora'&&allowed()){const mini=$('prCompMini');if(mini.dataset.look!==JSON.stringify(p)){portrait(mini,p.base,p.look,p);mini.dataset.look=JSON.stringify(p)}mini.dataset.light=p.light;}
 $('prCompBannerName').textContent=p.name||'Pocket Resolve Assistant';$('prCompEntry').textContent=read().current?'Customize companion':'Create your companion';
 applyStudio($('poStudio'));
 const mascot=$('prChatMascot');if(mascot&&mascot.dataset.look!==JSON.stringify(p)){portrait(mascot,'premium',p.base==='premium'?p.look:0,p);mascot.dataset.look=JSON.stringify(p)}

}
function open(e){
 if(!allowed()||typeof dialog.showModal!=='function')return;
 poDictReset();poStopSpeech();comingFrom=e.currentTarget;scope=key();const saved=read().current;draft=clean({...saved,base:'premium',look:saved?.base==='premium'?saved.look:0});step=1;presetIndex='';status('');render();dialog.showModal();window.PR88BuddyMotion?.wave(dialog);$('prCompClose').focus();
}
function closed(){
 window.PR88BuddyMotion?.stop(dialog);stop();draft=null;scope='';presetIndex='';if(comingFrom&&!comingFrom.closest('[hidden]'))comingFrom.focus();comingFrom=null;
}
function close(){if(dialog.open){if(session())persistDraft();dialog.close()}stop();}
function draftName(){const raw=$('prCompName').value;if(raw.trim()&&!cleanName(raw)){status('Use up to 24 letters, spaces, apostrophes, periods or hyphens for your nickname.');$('prCompName').focus();return false}draft.name=cleanName(raw);return true}
function go(next){stop();step=next;status('');render();$('prCompStep'+step).querySelector('h3').setAttribute('tabindex','-1');$('prCompStep'+step).querySelector('h3').focus()}
$('prCompEntry').onclick=$('prCompSettings').onclick=open;$('pr79Customize').onclick=open;
for(const [k,vals] of Object.entries(choices)){const n=$('prComp'+k[0].toUpperCase()+k.slice(1));n.onchange=()=>{if(session()&&vals.includes(n.value)){draft[k]=n.value;showPreview();persistDraft()}}}
$('prCompClose').onclick=close;dialog.addEventListener('close',closed);
for(const n of dialog.querySelectorAll('[data-pr79-step]'))n.onclick=()=>{if(session()){persistDraft();go(Number(n.dataset.pr79Step))}};
$('prCompBack').onclick=()=>{if(session()){persistDraft();if(step)go(step-1);else close()}};
$('prCompNext').onclick=()=>{
 if(!session())return;if(step<3){go(step+1);return}if(!draftName())return;
 if(write({...read(),current:clean(draft)})){close();refresh();$('prCompSavedStatus').textContent='Companion saved on this device.'}
 else status('Could not save this look. Nothing was changed.');
};
for(const b of dialog.querySelectorAll('[data-pr-comp-light]'))b.onclick=()=>{if(session()){draft.light=b.dataset.prCompLight;showPreview();persistDraft();for(const x of dialog.querySelectorAll('[data-pr-comp-light]'))x.setAttribute('aria-pressed',String(x.dataset.prCompLight===draft.light))}};
$('prCompBg').onchange=()=>{if(session()&&backgrounds.includes($('prCompBg').value)){draft.bg=$('prCompBg').value;persistDraft()}};
$('prCompRandom').onclick=()=>{if(session()){const max=groups[draft.base].looks.length;draft.look=(draft.look+1+Math.floor(Math.random()*(max-1)))%max;draft.light=lights[(lights.indexOf(draft.light)+1)%lights.length];render();persistDraft();status('A new look was saved.')}};
$('prCompVoice').onchange=()=>{if(session()){stop();const v=$('prCompVoice').value;if(v===''||poLocalVoices().some(x=>x.voiceURI===v)){draft.voice=v;persistDraft()}}};
$('prCompRate').oninput=()=>{if(session()){draft.rate=amount(Number($('prCompRate').value));$('prCompSpeed').textContent=draft.rate.toFixed(2)+'×';persistDraft()}};
$('prCompPitch').oninput=()=>{if(session()){draft.pitch=amount(Number($('prCompPitch').value));$('prCompPitchOut').textContent=draft.pitch.toFixed(2);persistDraft()}};
$('prCompTone').onchange=()=>{if(session()&&tones.includes($('prCompTone').value)){draft.tone=$('prCompTone').value;showPreview();persistDraft()}};
$('prCompName').oninput=()=>{if(session()){draft.name=cleanName($('prCompName').value);$('prCompCaption').textContent=(draft.name||'Assistant')+' · '+groups[draft.base].label;persistDraft()}};
$('prCompTalk').onclick=say;$('prCompStop').onclick=()=>{stop();status('Voice stopped.')};
$('prCompSaved').onchange=()=>{if(session()){presetIndex=$('prCompSaved').value;presets()}};
$('prCompLoad').onclick=()=>{if(session()){const item=read().presets[presetIndex];if(item){draft=clean({...item,base:'premium',look:item.base==='premium'?item.look:0});render();persistDraft();status('Saved look applied.')}}};
$('prCompSavePreset').onclick=()=>{if(session()&&draftName()){const s=read();if(s.presets.length<4&&write({...s,presets:[...s.presets,clean(draft)]})){presetIndex=String(s.presets.length);presets();status('Preset saved.')}else status('Could not save the preset.')}};
$('prCompRemove').onclick=()=>{if(session()&&/^[0-3]$/.test(presetIndex)){const s=read();if(write({...s,presets:s.presets.filter((_,i)=>i!==Number(presetIndex))})){presetIndex='';presets();status('Preset removed.')}}};
window.addEventListener('storage',e=>{if(e.key===null||e.key===key()){close();refresh()}});
window.addEventListener('pagehide',close);
document.addEventListener('visibilitychange',()=>{if(document.hidden){window.PR88BuddyMotion?.stop(dialog);stop()}});
try{window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{if(session())voices()})}catch{}
window.PRCompanion=Object.freeze({refresh,close,applyStudio,currentName,voice:()=>read().current?.voice??null,speechSettings:()=>read().current,
 neuralVoice:()=>allowed()?(read().current?.neuralVoice||'sunny'):null,profile:()=>read().current,restoreProfile:p=>{if(!allowed()||!p||typeof p!=='object')return false;try{localStorage.setItem(key(),JSON.stringify({...read(),current:clean(p)}));refresh();return true}catch{return false}},greet:()=>{const p=read().current;if(poLocale()==='en')return 'Hey! 😊 I’m your Pocket Resolve assistant. I can chat, help you explore the app, or make a plan for your money. How’s your day going?';return p?greeting(p)+' '+poText('poWelcome'):null}});
refresh();
})();
