(() => {
  const host=document.getElementById('pr84CallMount');
  LiveBuddyCall.mount(host);
  const phone=host.querySelector('.bc-launch');
  phone.setAttribute('aria-label','Call assistant');
  phone.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2c-3-1-6-4-7-7l2-2-2-5Z"/></svg>';
  const voiceChoice=document.createElement('p');voiceChoice.className='bc-voice-choice';
  host.querySelector('dialog').insertBefore(voiceChoice,host.querySelector('.bc-status'));
  phone.addEventListener('click',()=>{poDictReset();poStopSpeech();const id=window.PRCompanion?.neuralVoice();const label={sunny:'Sunny',luna:'Luna',finn:'Finn',milo:'Milo',willow:'Willow',nova:'Nova'}[id];voiceChoice.textContent=label?'Preferred style: '+label+'. Live neural voice is not connected.':'Live neural voice is not connected.';});
})();
