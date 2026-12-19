(() => {
 'use strict';
 const paths={status:'/api/buddy-voice/status',session:'/api/buddy-voice/session'};
 const states={off:'Live voice isn’t connected here. Your microphone is off.',ready:'Ready to test. Your microphone is off.',denied:'Microphone access was blocked. Check Safari’s microphone permission.',failed:'Couldn’t connect. Your microphone is off.'};
 function incomingRms(rows,previous){
  const next=new Map();let peak=null;
  for(const row of rows){
   if(row.type!=='inbound-rtp'||(row.kind||row.mediaType||'audio')!=='audio')continue;
   const {id,totalAudioEnergy:energy,totalSamplesDuration:duration}=row;
   const old=previous.get(id);
   let value=typeof row.audioLevel==='number'&&Number.isFinite(row.audioLevel)?row.audioLevel:null;
   if(Number.isFinite(energy)&&energy>=0&&Number.isFinite(duration)&&duration>=0){
    next.set(id,{energy,duration});
    if(old&&duration>old.duration&&energy>=old.energy)value=Math.sqrt((energy-old.energy)/(duration-old.duration));
   }
   if(value!==null&&Number.isFinite(value))peak=Math.max(peak??0,Math.min(1,Math.max(0,value)));
  }
  return {peak,next};
 }
 function mount(root,{canCall=()=>false}={}){
  root.insertAdjacentHTML('beforeend',`<button type="button" class="bc-launch">Call assistant</button>
   <dialog class="bc-dialog" id="prBuddyCall" aria-label="Call Buddy"><h2>Call Buddy</h2>
   <div id="prBuddyCallAvatar" aria-hidden="true"></div>
   <p class="bc-note">Checking private voice availability. Your microphone is off.</p>
   <p class="bc-status" role="status"></p>
   <section class="bc-options" hidden><label>Buddy’s voice <select class="bc-choice"><option value="warm">Warm · Fola</option><option value="bright">Bright · Puck</option><option value="steady">Steady · Kore</option></select></label>
   <label><input type="checkbox" class="bc-consent"> I’ll use fictional details only.</label></section>
   <button type="button" class="bc-start" disabled>Start call</button>
   <button type="button" class="bc-mute" aria-pressed="false" disabled>Mute</button>
   <button type="button" class="bc-end">Close</button>
   <button type="button" class="bc-audio-button" hidden>Turn on speaker</button><audio autoplay playsinline></audio></dialog>`);
  const q=s=>root.querySelector(s);
  const dlg=q('dialog'),launch=q('.bc-launch'),status=q('.bc-status'),note=q('.bc-note'),start=q('.bc-start'),mute=q('.bc-mute'),end=q('.bc-end'),play=q('.bc-audio-button'),audio=q('audio'),options=q('.bc-options'),consent=q('.bc-consent'),voice=q('.bc-choice');
  const av=q('#prBuddyCallAvatar'),portrait=document.createElement('img');portrait.className='pr81PremiumImage';portrait.src='pr81-mascot.webp';portrait.alt='';
  if(window.PR88BuddyMotion)window.PR88BuddyMotion.mount(av,portrait);else av.append(portrait);
  let call=null,checking=null,ready=false;
  const setStatus=t=>{if(status.textContent!==t)status.textContent=t};
  const sync=()=>{start.disabled=!ready||!consent.checked||!!call;voice.disabled=consent.disabled=!!call};
  function setSpeaking(on,amount){
   if(on)dlg.dataset.poSpeaking='active';else delete dlg.dataset.poSpeaking;
   if(on&&Number.isFinite(amount))dlg.style.setProperty('--bc-mouth',String(amount));
   else dlg.style.removeProperty('--bc-mouth');
  }
  function stop(msg='Call ended. Your microphone is off.'){
   const c=call;call=null;delete dlg.dataset.bcConnected;setSpeaking(false);
   if(c){
    clearTimeout(c.connectTimer);clearTimeout(c.limit);clearInterval(c.statsTimer);c.abort.abort();
    c.stream?.getTracks().forEach(t=>t.stop());
    if(c.events?.readyState==='open'){
     try{c.events.send(JSON.stringify({event_type:'interaction.complete'}))}catch{}
     const closePeer=()=>c.pc.close();
     c.events.addEventListener('message',e=>{try{if(JSON.parse(e.data).event_type==='interaction.completed')closePeer()}catch{}});
     setTimeout(closePeer,450);
    }else c.pc?.close();
   }
   audio.pause();audio.srcObject=null;mute.disabled=true;mute.textContent='Mute';mute.setAttribute('aria-pressed','false');play.hidden=true;end.textContent='Close';
   if(c){ready=false;consent.checked=false;options.hidden=true;note.textContent='Close and reopen to check whether another call is available.';}
   sync();setStatus(msg);
  }
  function close(){checking?.abort();checking=null;ready=false;if(call)stop();if(dlg.open)dlg.close();sync()}
  launch.onclick=async()=>{
   if(dlg.open||!canCall())return;
   ready=false;options.hidden=true;consent.checked=false;sync();
   dlg.showModal();window.PR88BuddyMotion?.wave(dlg);setStatus('Checking availability…');
   const c=new AbortController();checking=c;
   const timer=setTimeout(()=>c.abort(),4000);
   try{
    const r=await fetch(paths.status,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:c.signal});
    const info=r.ok&&r.headers.get('content-type')?.includes('application/json')?await r.json():null;
    if(checking!==c||!dlg.open)return;
    ready=info?.available===true&&info.provider==='google-private-qa';options.hidden=!ready;
    note.textContent=ready?'This owner-only test sends your microphone audio to Google during the call. Google may use free-tier content to improve its products. No bank data, camera, or saved chat is connected. Do not say real financial or personal details.':'No live service is active on this copy. No microphone or audio is sent.';
    setStatus(ready?states.ready:r.status===429?'Test call limit reached. Your microphone is off.':states.off);sync();
   }catch{if(checking===c){note.textContent='No microphone or audio is sent.';setStatus(states.off)}}
   finally{clearTimeout(timer);if(checking===c)checking=null}
  };
  consent.onchange=sync;end.onclick=()=>call?stop():close();
  dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
  dlg.addEventListener('close',()=>{if(call)stop();window.PR88BuddyMotion?.stop(dlg);if(canCall())launch.focus()});
  window.addEventListener('pagehide',close);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
  mute.onclick=()=>{
   if(!call?.connected)return;
   call.muted=!call.muted;call.stream.getAudioTracks().forEach(t=>{t.enabled=!call.muted});
   mute.setAttribute('aria-pressed',String(call.muted));mute.textContent=call.muted?'Unmute':'Mute';
   setStatus(call.muted?'Microphone muted.':'Connected. Talk naturally.');
  };
  play.onclick=()=>{audio.play().then(()=>{play.hidden=true}).catch(()=>setStatus('Speaker unavailable. Check device audio.'))};
  start.onclick=async()=>{
   if(!ready||!consent.checked||call||!canCall()||document.hidden)return;
   if(!isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection){setStatus('This browser can’t start a secure microphone session.');return}
   const c={abort:new AbortController(),muted:false,connected:false,peerReady:false,providerReady:false};
   call=c;sync();end.textContent='End call';setStatus('Allow microphone access to continue.');
   c.connectTimer=setTimeout(()=>{if(call===c)stop('Connection timed out. Your microphone is off.')},24000);
   const connected=()=>{
    if(call!==c||c.connected||!c.peerReady||!c.providerReady||!canCall()||document.hidden)return;
    c.connected=true;clearTimeout(c.connectTimer);dlg.dataset.bcConnected='yes';mute.disabled=false;
    c.stream.getAudioTracks().forEach(t=>{t.enabled=true});
    setStatus('Connected. Talk naturally.');
    const receiver=c.pc.getReceivers?.().find(r=>r.track?.kind==='audio');
    if(receiver?.getStats){
     let last=-Infinity,busy=false,previous=new Map(),smoothed=0;
     c.statsTimer=setInterval(async()=>{
      if(call!==c||busy)return;busy=true;
      try{const stats=await receiver.getStats();if(call!==c)return;
       const {peak,next}=incomingRms(stats.values(),previous);previous=next;
       if(peak===null)return;
       const now=performance.now();
       if(peak>.021)last=now;
       smoothed=peak>smoothed?peak:smoothed*.52+peak*.48;
       const mouth=Number(Math.min(1.05,.25+smoothed*3.7).toFixed(2));
       if(now-last<=168)setSpeaking(true,mouth);
       else setSpeaking(false);
      }catch{}finally{busy=false}
     },80);
    }
   };
   try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
    if(call!==c||document.hidden||!canCall()){stream.getTracks().forEach(t=>t.stop());if(call===c)stop();return}
    c.stream=stream;
    const pc=c.pc=new RTCPeerConnection(), events=c.events=pc.createDataChannel('events');
    for(const track of stream.getAudioTracks()){track.enabled=false;pc.addTrack(track,stream)}
    if(!stream.getAudioTracks().length)throw Error('No audio track');
    events.addEventListener('message',e=>{
     if(call!==c||typeof e.data!=='string'||e.data.length>65536)return;
     let event;try{event=JSON.parse(e.data)}catch{return}
     if(event?.event_type==='interaction.connected'){c.providerReady=true;connected()}
     else if(event?.event_type==='output.audio.start')setSpeaking(true);
     else if(event?.event_type==='output.audio.stop')setSpeaking(false);
     else if(['interaction.completed','interaction.cancelled','interaction.requires_reconnection','error'].includes(event?.event_type))stop('Call disconnected. Your microphone is off.');
    });
    events.addEventListener('close',()=>{if(call===c)stop('Call disconnected. Your microphone is off.')});
    pc.ontrack=({track,streams})=>{if(call!==c||track.kind!=='audio')return;audio.srcObject=streams[0]||new MediaStream([track]);audio.play().catch(()=>{if(call===c)play.hidden=false})};
    pc.onconnectionstatechange=()=>{if(call!==c)return;const v=pc.connectionState;if(v==='connected'){c.peerReady=true;connected()}else if(['failed','closed','disconnected'].includes(v))stop('Call disconnected. Your microphone is off.')};
    await pc.setLocalDescription(await pc.createOffer());
    if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
     function finish(){clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);c.abort.signal.removeEventListener('abort',finish);resolve()}
     function check(){if(pc.iceGatheringState==='complete')finish()}
     const timer=setTimeout(finish,1200);pc.addEventListener('icegatheringstatechange',check);c.abort.signal.addEventListener('abort',finish,{once:true});if(c.abort.signal.aborted)finish();
    });
    if(call!==c)return;
    c.limit=setTimeout(()=>{if(call===c)stop('90-second test ended. Your microphone is off.')},90000);
    const r=await fetch(paths.session,{method:'POST',cache:'no-store',redirect:'error',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Pocket-Voice-Consent':'fictional-data-v1'},body:JSON.stringify({voice:voice.value,offer:pc.localDescription.sdp}),signal:c.abort.signal});
    if(!r.ok)throw Error('Unavailable');
    const {answer}=await r.json();
    if(call!==c)return;
    if(typeof answer!=='string'||answer.length>49152||!/^v=0\r?\n/.test(answer))throw Error('Invalid answer');
    await pc.setRemoteDescription({type:'answer',sdp:answer});
   }catch(e){if(call===c)stop(e?.name==='NotAllowedError'?states.denied:states.failed)}
  };
  return Object.freeze({close});
 }
 if(typeof module==='object'&&module.exports)module.exports={incomingRms};
 else window.LiveBuddyCall=Object.freeze({mount});
})();
