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
 await page.addInitScript(()=>{
  const v=(name,lang='en-US',localService=true)=>({name,lang,localService,voiceURI:'voice:'+name});
  const options=[v('Samantha'),v('Tessa','en-ZA'),v('Bubbles'),v('Bad News'),v('Junior'),v('Siri cloud','en-US',false),v('Alice','it-IT'),v('Aria Enhanced')];
  window.mockVoices=options;
  const synth=new EventTarget();synth.getVoices=()=>window.mockVoices;synth.cancel=()=>{};
  synth.speak=message=>{window.playedVoice=message.voice.name};
  Object.defineProperty(window,'speechSynthesis',{value:synth});
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
 });
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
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



 await page.locator('#pr88ChatTools summary').click();
 await page.locator('#pr79Customize').click();
 const dialog=page.locator('#prCompDialog'), stage=dialog.locator('.prCompStage'), hero=dialog.locator('#prCompHero'), rails=dialog.locator('.pr79ControlRail');
 await dialog.waitFor();
 for(const width of [320,393,660,760]){
  await page.setViewportSize({width,height:740});
  const stageBox=await stage.boundingBox(), rail0=await rails.nth(0).boundingBox(), rail1=await rails.nth(1).boundingBox(), heroBox=await hero.boundingBox();
  assert(stageBox.width>126&&heroBox.width>126,JSON.stringify({width,stageBox,heroBox}));
  assert(await hero.locator('img').evaluate(im=>im.complete&&im.naturalWidth===727&&getComputedStyle(im).objectFit==='contain'));
  assert(await stage.locator('figcaption').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.offsetHeight<100));
  if(width<=660)assert(stageBox.y+stageBox.height<=rail0.y&&rail0.y+rail0.height<=rail1.y,JSON.stringify({width,stageBox,rail0,rail1}));
  else assert(rail0.x+rail0.width<=stageBox.x&&stageBox.x+stageBox.width<=rail1.x,JSON.stringify({width,stageBox,rail0,rail1}));
 }
 await page.setViewportSize({width:393,height:740});
 await dialog.locator('[data-pr79-step="2"]').click();
 await dialog.locator('.pr87LocalFallback summary').click();
 const chooser=dialog.locator('#prCompVoice'), later=dialog.locator('.pr87VoiceChoices');
 assert(!(await later.evaluate(e=>e.open)));
 assert(await chooser.isVisible());
 const names=await chooser.locator('option').allTextContents();
 assert.equal(names.length,4,JSON.stringify(names));
 assert.match(names[1],/Aria Enhanced/);
 assert.equal(names.some(n=>/Bubbles|Bad News|Junior|cloud|Alice/.test(n)),false);
 await dialog.getByRole('button',{name:'Preview voice'}).click();
 assert.equal(await page.evaluate(()=>window.playedVoice),'Aria Enhanced');
 await page.evaluate(()=>{window.mockVoices=window.mockVoices.filter(v=>v.name==='Bubbles');speechSynthesis.dispatchEvent(new Event('voiceschanged'));});
 await page.waitForFunction(()=>document.getElementById('prCompTalk').disabled);
 assert.match(await chooser.locator('option').textContent(),/No compatible/);
 assert.deepEqual(errors,[]);
 console.log('PASS portrait and caption visible, controls do not overlap at 320–760px, novelty voices hidden, local voice preview and unavailable state');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
