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

 const page=await browser.newPage({viewport:{width:320,height:650},reducedMotion:'reduce',serviceWorkers:'allow'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await page.goto(origin+'/index.html');
 await page.evaluate(()=>{
  localStorage.setItem('pocketresolve-language-v1','it');
  const jurisdiction={country:'US',subdivision:'US-NY',method:'self-declared',confirmedAt:'2026-12-01T00:00:00.000Z'};
  localStorage.setItem('pocketresolve-jurisdiction-v1',JSON.stringify(jurisdiction));
  localStorage.setItem('pocketresolve-legal-acceptance-v1',JSON.stringify({jurisdiction,termsVersion:'2026.12.17-3',privacyVersion:'2026.12.17-3',acceptedAt:'2026-12-01T00:00:00.000Z',method:'explicit-checkboxes',scope:'device-private-beta',ageScreen:'declared-adult-local',regionalPolicyVersion:'2026.12.17-regional-preview-1',supplementVersion:'NY-preview-2026.12.17-1',supplementSha256:'a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc',legalLanguage:'en'}));
 });
 await page.reload();
 await page.locator('#launchOverlay').waitFor({state:'hidden'});
 const question=page.locator('#pockoraQuestion');
 await page.setViewportSize({width:393,height:852});
 await page.evaluate(()=>showScreen('pockora'));
 const rig=page.locator('#prChatMascot .pr88BuddyFrame'),eyes=rig.locator('.pr88Eyes'),mouth=rig.locator('.pr88Mouth');
 await rig.waitFor();
 await page.emulateMedia({reducedMotion:'no-preference'});

 await page.evaluate(()=>{showScreen('home');showScreen('pockora')});
 const wave=rig.locator('.pr88WaveArt'),wrist=wave.locator('.pr88Wrist');
 await wave.waitFor();
 const sample=()=>wrist.evaluate(e=>getComputedStyle(e).transform);
 const start=await sample();
 await page.waitForFunction(t=>getComputedStyle(document.querySelector('#prChatMascot .pr88Wrist')).transform!==t,start);
 assert.equal(await rig.evaluate(e=>getComputedStyle(e).animationName),'none');
 assert.equal(await wave.locator('.pr88WaveTorso').evaluate(e=>getComputedStyle(e).transform),'none');
 if(process.env.PR88_WAVE_FRAME){
  await wrist.evaluate(e=>{const a=e.getAnimations()[0];a.pause();a.currentTime=179;});
  const clip=await rig.boundingBox();await page.screenshot({clip,path:process.env.PR88_WAVE_FRAME});
  await wrist.evaluate(e=>e.getAnimations()[0]?.play());
 }
 await wave.waitFor({state:'hidden',timeout:2500});
 assert(await rig.locator('img').isVisible());
 await page.evaluate(()=>{showScreen('home');showScreen('pockora')});
 assert(await wave.isVisible());
 await question.fill('typing');
 assert(!(await wave.isVisible()));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(()=>{showScreen('home');showScreen('pockora')});
 assert(!(await wave.isVisible()));
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>{showScreen('home');showScreen('pockora')});
 assert(await wave.isVisible());
 await page.evaluate(()=>showScreen('home'));
 assert.equal(await page.locator('#poStudio').getAttribute('data-pr88-wave'),null);
 await page.evaluate(()=>showScreen('pockora'));
 await question.focus();await question.fill("test");
 assert(await eyes.isVisible());assert(!(await mouth.isVisible()));
 assert.equal(await rig.locator('.pr88Pupil').first().evaluate(e=>getComputedStyle(e).animationName),'pr88Blink');
 assert(await rig.locator('img').evaluate(i=>i.complete&&i.naturalWidth===727&&i.naturalHeight===900));
 await page.locator('#pr88StartPurchase').click();
 assert(await rig.locator('[data-pr88-glyph="purchase"]').isVisible());
 assert(!(await rig.locator('[data-pr88-glyph="saving"]').isVisible()));
 await page.evaluate(()=>{
  // Simulate OS read-aloud callbacks without activating a real voice or microphone.
  const voice={localService:true,voiceURI:'test-only',lang:'it-IT',name:'Test fixture'};
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class {constructor(text){this.text=text}}});
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[voice],speak(x){window.fixtureUtterance=x;x.onstart()},cancel(){}}});
  poSetMode('voice');poSpeakReply();
 });
 assert(await mouth.isVisible());
 assert.equal(await rig.locator('.pr88MouthShape').evaluate(e=>getComputedStyle(e).animationName),'pr88Speak');
 if(process.env.PR88_QA_FRAME){await rig.evaluate(e=>{e.style.animation='none';e.scrollIntoView({block:'center'})});await rig.screenshot({path:process.env.PR88_QA_FRAME,timeout:5000});await rig.evaluate(e=>e.style.animation='');}
 await page.emulateMedia({reducedMotion:'reduce'});
 assert(!(await mouth.isVisible())&&!(await eyes.isVisible()));
 assert.equal(await rig.locator('.pr88HandProp').evaluate(e=>getComputedStyle(e).animationName),'none');
 assert(await rig.locator('[data-pr88-glyph="purchase"]').isVisible());
 await page.emulateMedia({reducedMotion:'no-preference'});

 const studio=page.locator('#poStudio');
 await page.evaluate(()=>{
  poStopSpeech();poSpeakText='Moon easy apple';poSpeakReply();
  window.fixtureUtterance.onboundary({name:'sentence',charIndex:0,charLength:15});
 });
 assert.equal(await studio.getAttribute('data-pr88-speech-cue'),null);
 assert.equal(await rig.locator('.pr88MouthShape').evaluate(e=>getComputedStyle(e).animationName),'pr88Speak');
 await page.evaluate(()=>window.fixtureUtterance.onboundary({name:'word',charIndex:0,charLength:4}));
 assert.equal(await studio.getAttribute('data-pr88-speech-cue'),'closed');
 await page.waitForFunction(()=>document.querySelector('#poStudio').dataset.pr88SpeechCue==='round');
 await page.evaluate(()=>window.fixtureUtterance.onboundary({name:'word',charIndex:5,charLength:4}));
 assert.equal(await studio.getAttribute('data-pr88-speech-cue'),'wide');
 assert.equal(await rig.locator('.pr88MouthShape').evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.waitForFunction(()=>document.querySelector('#poStudio').dataset.pr88SpeechCue==='rest');
 await page.evaluate(()=>window.fixtureUtterance.onpause());
 assert(!(await mouth.isVisible()));
 assert.equal(await studio.getAttribute('data-pr88-speech-cue'),null);
 await page.evaluate(()=>window.fixtureUtterance.onresume());
 assert(await mouth.isVisible());
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(()=>window.fixtureUtterance.onboundary({name:'word',charIndex:10,charLength:5}));
 assert.equal(await studio.getAttribute('data-pr88-speech-cue'),null);
 assert(!(await mouth.isVisible()));
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>{window.oldFixture=window.fixtureUtterance;poStopSpeech();window.oldFixture.onboundary({name:'word',charIndex:10,charLength:5})});
 assert.equal(await studio.getAttribute('data-pr88-speech-cue'),null);
 assert(!(await mouth.isVisible()));
 await page.evaluate(()=>{poSpeakReply();window.fixtureUtterance.onboundary({name:'word',charIndex:5,charLength:4})});
 assert.equal(await studio.getAttribute('data-pr88-speech-cue'),'wide');
 await page.evaluate(()=>window.fixtureUtterance.onend());
 assert(!(await mouth.isVisible()));
 assert.equal(await studio.getAttribute('data-pr88-speech-cue'),null);
 await page.evaluate(()=>{showScreen('home');showScreen('pockora')});
 assert(!(await rig.locator('.pr88HandProp').isVisible()));
 assert(!(await page.locator('#pr79HomeMascot .pr88Face').count()));

 const read=page.locator('#pr88ChatSpeak'),audio=page.locator('#pr88ChatAudio'),audioStatus=page.locator('#pr88ChatAudioStatus');
 const call=page.locator('#pr84CallMount .bc-launch');
 await page.setViewportSize({width:320,height:650});
 await page.evaluate(()=>{
   poSetMode('chat');pockoraBubble('Ciao, prova la lettura.',false,false);
   window.audioCounts={speak:0,cancel:0,mic:0};
   window.testVoices=[{localService:false,voiceURI:'remote-test',lang:'it-IT',name:'Remote'},{localService:true,voiceURI:'another-language',lang:'en-US',name:'English'}];
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>window.testVoices,speak(x){window.audioCounts.speak++;window.fixtureUtterance=x;x.onstart()},cancel(){window.audioCounts.cancel++}}});
   if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value(){window.audioCounts.mic++;throw new Error('No mic')}}); 
 });
 assert(await read.isVisible());
 assert(await audio.evaluate(e=>e.lang==='it'&&e.scrollWidth<=e.clientWidth));
 assert.equal(await read.getAttribute('aria-describedby'),'pr88ChatAudioHint');
 assert(await read.evaluate(e=>e.offsetHeight>=44));
 assert.match(await read.innerText(),/Leggi la risposta/);
 assert(await call.isVisible());
 assert(!(await page.locator('#poVoicePanel').isVisible()));
 assert.equal(await page.evaluate(()=>window.audioCounts.speak),0);
 await read.focus();await page.keyboard.press('Enter');
 assert.match(await audioStatus.innerText(),/Non c’è una voce compatibile/);
 assert.equal(await page.evaluate(()=>window.audioCounts.speak),0);
 await page.evaluate(()=>window.testVoices.push({localService:true,voiceURI:'local-test',lang:'it-IT',name:'Local'}));
 await page.keyboard.press('Enter');
 assert.match(await read.innerText(),/Ferma/);
 assert(await mouth.isVisible());
 assert.equal(await page.evaluate(()=>window.fixtureUtterance.voice.voiceURI),'local-test');
 assert(!(await page.locator('#poVoicePanel').isVisible()));
 await page.keyboard.press('Enter');
 assert(!(await mouth.isVisible()));
 assert.match(await audioStatus.innerText(),/Lettura interrotta/);
 assert.equal(await page.evaluate(()=>window.audioCounts.cancel),1);
 await read.click();
 await page.evaluate(()=>showScreen('home'));
 assert.equal(await page.evaluate(()=>window.audioCounts.cancel),2);
 assert(!(await read.isVisible()));
 assert.equal(await page.evaluate(()=>window.audioCounts.mic),0);
 await page.evaluate(()=>showScreen('pockora'));
 assert.match(await read.innerText(),/Leggi la risposta/);
 assert.equal(await page.evaluate(()=>window.audioCounts.speak),2);
 assert.deepEqual(errors,[]);
 console.log('PASS in-chat local-only read-aloud, keyboard start/stop, text-only fallback, no microphone, navigation cleanup and motion checks.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
