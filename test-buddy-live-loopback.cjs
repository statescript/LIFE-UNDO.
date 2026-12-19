const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),http=require('node:http'),fs=require('node:fs');
const app=path.dirname(path.resolve(process.argv[2]));
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync(path.join(app,name))){res.writeHead(404);return res.end()}
 const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
 res.writeHead(200,{'Content-Type':type[path.extname(name)]||'application/octet-stream'});
 fs.createReadStream(path.join(app,name)).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;try{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--disable-features=WebRtcHideLocalIpsWithMdns']});

 const page=await browser.newPage({viewport:{width:320,height:650},reducedMotion:'no-preference',serviceWorkers:'allow'});
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async opts=>{
   if(opts.video!==false)throw Error('Camera was requested');
   const ctx=new AudioContext();
   const fakeMic=ctx.createMediaStreamDestination(), source=ctx.createOscillator();
   source.frequency.value=170;source.connect(fakeMic);source.start();
   window.qaInput={track:fakeMic.stream.getAudioTracks()[0],ctx,source};
   await ctx.resume();
   return fakeMic.stream;
  }}});
  window.qaAnswer=async offer=>{
   const remote=new RTCPeerConnection(), ctx=new AudioContext(), source=ctx.createOscillator(), gain=ctx.createGain(), dest=ctx.createMediaStreamDestination();
   gain.gain.value=0;source.frequency.value=340;source.connect(gain).connect(dest);source.start();
   await ctx.resume();
   window.qaRemote={remote,ctx,source,gain,connected:false,complete:false,track:null};
   remote.ontrack=({track})=>{window.qaRemote.track=track};
   remote.ondatachannel=({channel})=>{
    if(channel.label!=='events')throw Error('Invalid channel');
    channel.onopen=()=>{window.qaRemote.connected=true;channel.send(JSON.stringify({event_type:'interaction.connected'}))};
    channel.onmessage=e=>{
     if(JSON.parse(e.data).event_type==='interaction.complete'){
      window.qaRemote.complete=true;
      channel.send(JSON.stringify({event_type:'interaction.completed'}));
     }
    };
   };
   await remote.setRemoteDescription({type:'offer',sdp:offer});
   remote.addTrack(dest.stream.getAudioTracks()[0],dest.stream);
   await remote.setLocalDescription(await remote.createAnswer());
   if(remote.iceGatheringState!=='complete')await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(Error('Loopback ICE did not finish')),3500);
     const done=()=>{if(remote.iceGatheringState==='complete'){clearTimeout(timer);resolve()}};
     remote.addEventListener('icegatheringstatechange',done);done();
   });
   return remote.localDescription.sdp;
  };
 });
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async r=>{
  const url=r.request().url();if(!url.startsWith(origin+'/'))return r.abort();
  if(url.endsWith('/api/buddy-voice/status'))return r.fulfill({json:{available:true,provider:'google-private-qa'}});
  if(url.endsWith('/api/buddy-voice/session')){
   const offer=r.request().postDataJSON().offer;
   try{return await r.fulfill({json:{answer:await page.evaluate(offer=>window.qaAnswer(offer),offer)}})}
   catch(e){console.error('Loopback answer failed',e.message);return r.fulfill({status:500,json:{}})}
  }
  return r.continue();
 });
 await page.goto(origin+'/index.html');
 await page.evaluate(()=>{
  localStorage.setItem('pocketresolve-language-v1','en');
  const jurisdiction={country:'US',subdivision:'US-NY',method:'self-declared',confirmedAt:'2026-12-01T00:00:00.000Z'};
  localStorage.setItem('pocketresolve-jurisdiction-v1',JSON.stringify(jurisdiction));
  localStorage.setItem('pocketresolve-legal-acceptance-v1',JSON.stringify({jurisdiction,termsVersion:'2026.12.17-3',privacyVersion:'2026.12.17-3',acceptedAt:'2026-12-01T00:00:00.000Z',method:'explicit-checkboxes',scope:'device-private-beta',ageScreen:'declared-adult-local',regionalPolicyVersion:'2026.12.17-regional-preview-1',supplementVersion:'NY-preview-2026.12.17-1',supplementSha256:'a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc',legalLanguage:'en'}));
 });
 await page.reload();
 await page.locator('#launchOverlay').waitFor({state:'hidden'});
 await page.evaluate(()=>showScreen('pockora'));



 const dialog=page.locator('#prBuddyCall');
 await page.locator('.bc-launch').click();
 await dialog.getByText('Ready to test. Your microphone is off.').waitFor({timeout:5000});
 await dialog.locator('.bc-consent').check();
 await dialog.locator('.bc-start').click();
 await dialog.getByText('Connected. Talk naturally.').waitFor({timeout:18000});
 assert.equal(await page.evaluate(()=>window.qaInput.track.enabled),true);
 await page.waitForFunction(async()=>{
  if(!window.qaRemote?.track)return false;
  const receiver=window.qaRemote.remote.getReceivers().find(r=>r.track===window.qaRemote.track);
  return [...(await receiver.getStats()).values()].some(row=>row.type==='inbound-rtp'&&row.bytesReceived>0);
 },{},{timeout:4000});
 assert.equal(await dialog.getAttribute('data-po-speaking'),null);
 const measure=async (amp)=>{
  await page.evaluate(amp=>{window.qaRemote.gain.gain.value=amp},amp);
  await page.waitForFunction(()=>Boolean(document.getElementById('prBuddyCall').style.getPropertyValue('--bc-mouth')),{},{timeout:4000});
  // Wait until the gain change has crossed the transport and stabilized.
  await page.waitForTimeout(460);
  return Number(await dialog.evaluate(el=>el.style.getPropertyValue('--bc-mouth')));
 };
 const soft=await measure(.07),loud=await measure(.45);
 assert.ok(soft>.25&&loud>soft+.22,JSON.stringify({soft,loud}));
 await page.evaluate(()=>window.qaRemote.gain.gain.value=0);
 await page.waitForFunction(()=>!document.getElementById('prBuddyCall').hasAttribute('data-po-speaking'),{},{timeout:4000});
 await dialog.getByRole('button',{name:'Mute',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.qaInput.track.enabled),false);
 await dialog.getByRole('button',{name:'End call',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.qaInput.track.readyState),'ended');
 await page.waitForFunction(()=>window.qaRemote.complete,{},{timeout:2500});
 assert.deepEqual(errors,[]);
 console.log('PASS real local WebRTC audio both directions, simulated mic mute and teardown, mouth tracks audio intensity and returns to rest:',{soft,loud});
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
