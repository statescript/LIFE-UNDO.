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
 let browser;try{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});

 const page=await browser.newPage({viewport:{width:320,height:650},reducedMotion:'no-preference',serviceWorkers:'allow'});
 await page.addInitScript(()=>{
  window.qaMic=0;window.qaSent=[];window.qaRemoteLevel=null;
  window.qaTrack={kind:'audio',enabled:true,stopped:false,stop(){this.stopped=true}};
  Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:opts=>{
   if(opts.video!==false)throw Error('Requested camera');
   window.qaMic++;return Promise.resolve({getTracks:()=>[qaTrack],getAudioTracks:()=>[qaTrack]})
  }}});
  class Channel extends EventTarget{readyState='open';send(data){qaSent.push(JSON.parse(data))}}
  class Peer extends EventTarget{
   iceGatheringState='complete';connectionState='new';
   createDataChannel(name){if(name!=='events')throw Error('Wrong channel');this.dc=new Channel();window.qaEvent=event_type=>this.dc.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({event_type})}));return this.dc}
   addTrack(track){if(track.enabled)throw Error('Track must be muted before connection')}
   createOffer(){return {sdp:'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n',type:'offer'}}
   setLocalDescription(x){this.localDescription=x}
   setRemoteDescription(){this.connectionState='connected';this.onconnectionstatechange();window.qaEvent('interaction.connected')}
   getReceivers(){return [{track:{kind:'audio'},getStats:async()=>new Map([['rx',{id:'rx',type:'inbound-rtp',kind:'audio',audioLevel:window.qaRemoteLevel}]])}]}
   close(){this.connectionState='closed';this.onconnectionstatechange?.()}
  }
  window.RTCPeerConnection=Peer;
 });
 let allow=false,offers=[];
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{
  const url=r.request().url();if(!url.startsWith(origin+'/'))return r.abort();
  if(url.endsWith('/api/buddy-voice/status'))return r.fulfill({json:allow?{available:true,provider:'google-private-qa'}:{available:false},status:allow?200:404});
  if(url.endsWith('/api/buddy-voice/session')){offers.push(r.request().postDataJSON());return r.fulfill({json:{answer:'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n'}})}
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



 const dialog=page.locator('#prBuddyCall'), mic=()=>page.evaluate(()=>window.qaMic);
 await page.locator('#pr84CallMount .bc-launch').click();
 await dialog.getByText('No live service is active on this copy.',{exact:false}).waitFor();
 assert.equal(await mic(),0);assert(await dialog.locator('.bc-start').isDisabled());
 await dialog.getByRole('button',{name:'Close'}).click();
 allow=true;
 await page.locator('#pr84CallMount .bc-launch').click();
 await dialog.getByText('Ready to test. Your microphone is off.').waitFor();
 assert(await dialog.locator('.bc-start').isDisabled());assert.equal(await mic(),0);
 await dialog.locator('.bc-choice').selectOption('bright');
 await dialog.locator('.bc-consent').check();
 await dialog.locator('.bc-start').click();
 await dialog.getByText('Connected. Talk naturally.').waitFor();
 assert.equal(await mic(),1);
 assert.equal(offers.length,1);assert.deepEqual(Object.keys(offers[0]).sort(),['offer','voice']);assert.equal(offers[0].voice,'bright');
 await page.evaluate(()=>window.qaEvent('output.audio.start'));
 assert.equal(await dialog.getAttribute('data-po-speaking'),'active');
 await page.evaluate(()=>window.qaEvent('output.audio.stop'));
 assert.equal(await dialog.getAttribute('data-po-speaking'),null);
 await page.evaluate(()=>window.qaRemoteLevel=.044);
 await page.waitForFunction(()=>{const m=document.getElementById('prBuddyCall').style.getPropertyValue('--bc-mouth');return Number(m)>.35&&Number(m)<.5;});
 const soft=await dialog.evaluate(el=>Number(el.style.getPropertyValue('--bc-mouth')));
 await page.evaluate(()=>window.qaRemoteLevel=.32);
 await page.waitForFunction(()=>Number(document.getElementById('prBuddyCall').style.getPropertyValue('--bc-mouth'))>1);
 assert.ok(soft<.5);
 await page.evaluate(()=>window.qaRemoteLevel=0);
 await page.waitForFunction(()=>!document.getElementById('prBuddyCall').hasAttribute('data-po-speaking'));
 assert.equal(await dialog.evaluate(el=>el.style.getPropertyValue('--bc-mouth')),'');

 await dialog.getByRole('button',{name:'Mute',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.qaTrack.enabled),false);
 await dialog.getByRole('button',{name:'Unmute',exact:true}).click();
 assert.equal(await page.evaluate(()=>window.qaTrack.enabled),true);
 await page.evaluate(()=>showScreen('home'));
 assert.equal(await page.evaluate(()=>window.qaTrack.stopped),true);
 assert.equal(await page.evaluate(()=>window.qaSent[0]?.event_type),'interaction.complete');
 assert.equal(await dialog.isVisible(),false);
 assert.deepEqual(errors,[]);
 console.log('PASS phone icon, unavailable guard, explicit consent and mic, selected preset, simulated two-way call, level-driven mouth and silence, mute, hangup on navigation');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
