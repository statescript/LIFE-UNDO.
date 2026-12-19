(() => {
 'use strict';
 const get=id=>document.getElementById(id);
 const chooser=get('prBuddySampleChoice'), audio=get('prBuddySampleAudio'), status=get('prBuddySampleStatus');
 const step=get('prCompStep2'), dialog=get('prCompDialog'), devicePlay=get('prCompTalk'), deviceStop=get('prCompStop');
 if(!chooser||!audio||!status||!step||!dialog)return;
 const copy={
 en:['Buddy voice samples','Voice sample','Short recordings. These don’t change read-aloud voices or live calls.','Your sample choice stays on this device. Tap Play to listen.','No sample in English is available. See Device voice preview.','This sample couldn’t load. Try reopening the app while online.','Play selected Buddy voice sample'],
 es:['Muestras de voz de Buddy','Muestra de voz','Grabaciones breves. No cambian la lectura en voz alta ni las llamadas.','La selección se queda en este dispositivo. Pulsa Reproducir.','No hay una grabación en español. Consulta la vista previa de voz del dispositivo.','No se pudo cargar la muestra. Vuelve a abrir la app con conexión.','Reproducir la muestra de voz de Buddy'],
 fr:['Extraits de voix de Buddy','Extrait de voix','Courts enregistrements. Ils ne modifient ni la lecture à voix haute ni les appels.','Le choix reste sur cet appareil. Appuie sur Lecture.','Pas d’enregistrement en français. Voir l’aperçu de la voix de l’appareil.','Impossible de charger l’extrait. Rouvre l’application en ligne.','Lire l’extrait de voix de Buddy'],
 it:['Esempi vocali di Buddy','Esempio vocale','Brevi registrazioni. Non cambiano la lettura ad alta voce o le chiamate.','La scelta resta su questo dispositivo. Tocca Riproduci.','Nessuna registrazione in italiano. Vedi l’anteprima della voce del dispositivo.','Impossibile caricare l’esempio. Riapri l’app con una connessione.','Riproduci l’esempio vocale di Buddy'],
 pt:['Amostras de voz do Buddy','Amostra de voz','Gravações curtas. Não alteram a leitura em voz alta nem as chamadas.','A escolha fica neste dispositivo. Toque em Reproduzir.','Sem gravação em português. Veja a prévia da voz do dispositivo.','Não foi possível carregar a amostra. Reabra o app com conexão.','Reproduzir a amostra de voz do Buddy'],
 de:['Stimmproben von Buddy','Stimmprobe','Kurze Aufnahmen. Sie ändern weder das Vorlesen noch Anrufe.','Die Auswahl bleibt auf diesem Gerät. Tippe auf Wiedergabe.','Keine Aufnahme auf Deutsch. Eine passende Stimme kannst du unten in der Geräte-Stimmvorschau prüfen.','Die Aufnahme konnte nicht geladen werden. Öffne die App erneut mit Internetverbindung.','Stimmprobe von Buddy abspielen'],
 ar:['عينات صوت Buddy','عينة صوت','تسجيلات قصيرة لا تغيّر القراءة بصوت عالٍ أو المكالمات.','يبقى اختيارك على هذا الجهاز. اضغط تشغيل للاستماع.','لا يتوفر تسجيل بالعربية. تحقق من معاينة صوت الجهاز أدناه.','تعذر تحميل العينة. افتح التطبيق مجددًا أثناء الاتصال بالإنترنت.','تشغيل عينة Buddy الصوتية'],
 'zh-Hans':['Buddy 的语音示例','语音示例','简短录音，不会更改朗读声音或通话。','选择仅保存在此设备上。轻点播放即可试听。','暂无普通话录音，请查看设备语音预览。','无法加载示例。请联网后重新打开应用。','播放 Buddy 的语音示例'],
 hi:['Buddy की आवाज़ के नमूने','आवाज़ का नमूना','छोटी रिकॉर्डिंग। इनसे पढ़कर सुनाने की आवाज़ या कॉल नहीं बदलती।','चुनाव इसी डिवाइस पर रहता है। सुनने के लिए चलाएँ दबाएँ।','हिंदी रिकॉर्डिंग उपलब्ध नहीं है। डिवाइस की आवाज़ का पूर्वावलोकन देखें।','नमूना लोड नहीं हुआ। ऑनलाइन होने पर ऐप फिर से खोलें।','Buddy की आवाज़ का नमूना चलाएँ']
 };
 const options={
 en:[['signature','Buddy · US English (default)'],['starlight','Starlight · UK English'],['warm','Warm · US English'],['sunny','Sunny · US English'],['calm','Calm · UK English']],
 es:[['es-es','Español · España'],['es-419','Español · Latinoamérica']],
 fr:[['fr-fr','Français · France']],
 it:[['it-it','Italiano · Italia']],
 pt:[['pt-br','Português · Brasil']],
 hi:[['hi-in','हिन्दी · भारत']],
 'zh-Hans':[['zh-cn','普通话 · 中国']]
 };
 const regional=document.documentElement;
 const panel=get('prBuddyVoiceSamples'),label=panel.querySelector('label[for="prBuddySampleChoice"]'),note=get('prBuddySampleNote');
 const key='pocketresolve-buddy-sample-choice-v1';
 const locale=()=>Object.hasOwn(copy,regional.lang)?regional.lang:'en';
 const stop=()=>{audio.pause(); if(audio.currentTime>0)try{audio.currentTime=0;}catch{}};
 let current='';
 function change(value,spec){
  const which=spec.find(x=>x[0]===value)?.[0]||spec[0]?.[0];
  stop();
  if(!which){audio.hidden=true;chooser.disabled=true;chooser.hidden=true;label.hidden=true;return;}
  audio.hidden=false;chooser.hidden=false;label.hidden=false;chooser.disabled=spec.length===1;
  chooser.value=which;audio.src='buddy-sample-'+which+'.mp3';return which;
 }
 function refresh(){
  const lang=locale();if(lang===current)return;current=lang;
  const strings=copy[lang],spec=options[lang]||[];
  panel.lang=lang;panel.dir=lang==='ar'?'rtl':'ltr';
  get('prBuddySampleTitle').textContent=strings[0];label.textContent=strings[1];get('prBuddySampleInfo').textContent=strings[2];
  audio.setAttribute('aria-label',strings[6]);note.textContent=spec.length?strings[3]:strings[4];status.textContent='';
  chooser.replaceChildren();
  if(lang==='en'){
   chooser.add(new Option(spec[0][1],spec[0][0]));
   const group=document.createElement('optgroup');group.label='Optional voices';for(const [v,n] of spec.slice(1))group.append(new Option(n,v));chooser.append(group);
  }else for(const [v,n] of spec)chooser.add(new Option(n,v));
  let saved;try{saved=localStorage.getItem(lang==='en'?key:key+':'+lang);}catch{}
  if(!spec.length){stop();audio.removeAttribute('src');audio.load();}
  change(saved,spec);
 }
 refresh();
 new MutationObserver(refresh).observe(regional,{attributes:true,attributeFilter:['lang']});
 chooser.addEventListener('change',()=>{
  status.textContent='';
  const value=change(chooser.value,options[current]||[]);
  if(value)try{localStorage.setItem(current==='en'?key:key+':'+current,value);}catch{}
 });
 audio.addEventListener('play',()=>{
  if(document.hidden||step.hidden||dialog.hidden||dialog.getAttribute('aria-hidden')==='true'||!dialog.getClientRects().length){stop();return;}
  if(deviceStop&&!deviceStop.disabled)deviceStop.click();
 });
 audio.addEventListener('error',()=>{if(audio.hasAttribute('src'))status.textContent=copy[current][5];});
 devicePlay?.addEventListener('click',stop,{capture:true});
 new MutationObserver(()=>{if(step.hidden||dialog.hidden||dialog.getAttribute('aria-hidden')==='true'||!dialog.getClientRects().length)stop()})
  .observe(dialog,{subtree:true,attributes:true,attributeFilter:['hidden','open','aria-hidden','class']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
})();
