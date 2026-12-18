/* Pocket Resolve Call assistant. No credentials or provider calls in this client. */
(() => {
  'use strict';
  function mount(root, {sessionPath = '', demo = false} = {}) {
    const endpoint = sessionPath ? new URL(sessionPath, location.href) : null;
    if (endpoint && (endpoint.origin !== location.origin || !/^https?:$/.test(endpoint.protocol) || endpoint.username || endpoint.password || endpoint.search || endpoint.hash)) throw Error('Use a same-origin session route');
    root.insertAdjacentHTML('beforeend', `<button type="button" class="bc-launch">Call assistant</button>
      <dialog class="bc-dialog" aria-label="Call assistant"><h2>Call assistant</h2>
      <p class="bc-note"></p><p class="bc-status" role="status" aria-live="polite"></p>
      <button type="button" class="bc-start">Start call</button> <button type="button" class="bc-mute" aria-pressed="false" disabled>Mute</button>
      <button type="button" class="bc-end">Close</button>
      <button type="button" class="bc-audio-button" hidden>Turn on speaker</button><audio autoplay playsinline></audio></dialog>`);
    const q = s => root.querySelector(s);
    const modal = q('dialog'), start = q('.bc-start'), mute = q('.bc-mute'), end = q('.bc-end'), play = q('.bc-audio-button'), audio = q('audio');
    const status = value => { q('.bc-status').textContent = value; };
    let call = null;
    q('.bc-note').textContent = demo ? 'Demo only. No mic, AI service or financial data is used.' : endpoint ?
      'Your microphone audio is sent to the voice service during the call. Don’t share account numbers or other sensitive details.' :
      'Live calls are not enabled in this build. No microphone or voice service is used.';
    function stop(message = 'Call ended.') {
      const old = call;
      call = null;
      if (old) {
        clearTimeout(old.timer); clearTimeout(old.limit); clearTimeout(old.example);
        old.abort.abort();
        old.stream?.getTracks().forEach(track => track.stop());
        old.pc?.close();
      }
      audio.pause(); audio.srcObject = null; play.hidden = true;
      start.disabled = (!endpoint && !demo); mute.disabled = true;
      mute.setAttribute('aria-pressed','false'); mute.textContent = 'Mute'; end.textContent = 'Close';
      status(message);
    }
    q('.bc-launch').onclick = () => {
      if (modal.open) return;
      start.disabled = (!endpoint && !demo);
      status(demo ? 'Ready to try the call controls.' : endpoint ? 'Microphone is off.' : 'Voice service is off.');
      modal.showModal();
    };
    end.onclick = () => {
      if (call) stop(); else modal.close();
    };
    modal.addEventListener('cancel', () => stop());
    modal.addEventListener('close', () => { if (call) stop(); });
    window.addEventListener('pagehide', () => stop());
    mute.onclick = () => {
      if (!call) return;
      const muted = mute.getAttribute('aria-pressed') !== 'true';
      call.stream?.getAudioTracks().forEach(track => { track.enabled = !muted; });
      mute.setAttribute('aria-pressed', String(muted)); mute.textContent = muted ? 'Unmute' : 'Mute';
      status(muted ? (demo ? 'Demo: mic muted' : 'Connected · mic muted') : (demo ? 'Demo call connected' : 'Connected'));
    };
    play.onclick = async () => {
      try { await audio.play(); play.hidden = true; } catch { status('Speaker unavailable. Check your device audio.'); }
    };
    start.onclick = async () => {
      if (call || (!demo && !endpoint)) return;
      if (!demo && (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection)) {
        status('Live calls require a supported browser on a secure connection.'); return;
      }
      const current = {abort: new AbortController()};
      call = current; start.disabled = true; end.textContent = 'End call';
      status(demo ? 'Simulating a call…' : 'Connecting… Allow mic access to continue.');
      if (demo) {
        current.example = setTimeout(() => { if (call !== current) return; mute.disabled = false; status('Demo call connected'); }, 350);
        return;
      }
      current.timer = setTimeout(() => { if (call === current) stop('Call timed out. Try again.'); }, 25000);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
        if (call !== current) { stream.getTracks().forEach(t => t.stop()); return; }
        current.stream = stream;
        const pc = current.pc = new RTCPeerConnection();
        stream.getTracks().forEach(track => pc.addTrack(track,stream));
        pc.createDataChannel('oai-events');
        pc.ontrack = ({track,streams}) => {
          if (call !== current) return;
          audio.srcObject = streams[0] || new MediaStream([track]);
          audio.play().catch(() => { if (call === current) play.hidden = false; });
        };
        pc.onconnectionstatechange = () => {
          if (call !== current) return;
          if (pc.connectionState === 'connected') {
            clearTimeout(current.timer); mute.disabled = false;
            status(mute.getAttribute('aria-pressed') === 'true' ? 'Connected · mic muted' : 'Connected · speak naturally');
            current.limit ??= setTimeout(() => { if (call === current) stop('Call ended at the preview time limit.'); }, 3 * 60 * 1000);
          } else if (['failed','closed','disconnected'].includes(pc.connectionState)) stop('Connection lost. Start a new call to reconnect.');
        };
        const offer = await pc.createOffer();
        if (call !== current) return;
        await pc.setLocalDescription(offer);
        if (pc.iceGatheringState !== 'complete') await new Promise(resolve => {
          const finish = () => {
            clearTimeout(wait);
            pc.removeEventListener('icegatheringstatechange', check);
            current.abort.signal.removeEventListener('abort', finish);
            resolve();
          };
          const check = () => { if (pc.iceGatheringState === 'complete') finish(); };
          const wait = setTimeout(finish, 1500);
          pc.addEventListener('icegatheringstatechange', check);
          current.abort.signal.addEventListener('abort', finish, {once:true});
          if (current.abort.signal.aborted) finish(); else check();
        });
        if (call !== current) return;
        const answer = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/sdp','Accept':'application/sdp'}, body:pc.localDescription.sdp, credentials:'same-origin', redirect:'error', cache:'no-store',signal:current.abort.signal});
        if (!answer.ok || !/^application\/sdp\b/i.test(answer.headers.get('content-type') || '')) throw Error('Unavailable');
        const sdp = await answer.text();
        if (call !== current) return;
        await pc.setRemoteDescription({type:'answer',sdp});
      } catch (e) {
        if (call !== current) return;
        stop(e.name === 'NotAllowedError' ? 'Microphone access was blocked. Check your browser permissions and retry.' : 'Couldn’t connect to the assistant. Try again later.');
      }
    };
  }
  window.LiveBuddyCall = Object.freeze({mount});
})();
