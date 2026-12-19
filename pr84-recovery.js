(() => {
  const host=document.getElementById('pr84CallMount');
  window.PR84Call=LiveBuddyCall.mount(host,{canCall:pockoraActive});
  const phone=host.querySelector('.bc-launch');
  phone.setAttribute('aria-label','Call assistant');
  phone.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2c-3-1-6-4-7-7l2-2-2-5Z"/></svg>';
  phone.addEventListener('click',()=>{poDictReset();poStopSpeech();});
})();
