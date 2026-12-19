const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),http=require('node:http'),fs=require('node:fs');
const app=path.dirname(path.resolve(process.argv[2]));
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync(path.join(app,name))){res.writeHead(404);return res.end()}
 const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg'};
 res.writeHead(200,{'Content-Type':type[path.extname(name)]||'application/octet-stream'});
 fs.createReadStream(path.join(app,name)).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;try{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});


 const page=await browser.newPage({viewport:{width:320,height:650},reducedMotion:'reduce',serviceWorkers:'allow'});
 await page.addInitScript(()=>{window.micRequests=0; if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=async()=>{window.micRequests++;throw Error('No mic expected')};});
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




 const open=async()=>{await page.locator('#pr88ChatTools summary').click();await page.locator('#pr79Customize').click();await page.locator('#prCompDialog [data-pr79-step="2"]').click();};
 await open();
 const panel=page.locator('#prBuddyVoiceSamples'),select=page.locator('#prBuddySampleChoice'),player=page.locator('#prBuddySampleAudio');
 const playing=()=>player.evaluate(a=>!a.paused);
 assert(await panel.isVisible());
 assert.equal(await select.inputValue(),'signature');
 assert.equal(await select.locator('optgroup[label="Optional voices"] option').count(),4);
 assert.equal(await playing(),false);
 assert.equal(await page.locator('.pr87LocalFallback').getAttribute('open'),null);
 assert.match(await panel.innerText(),/don’t change read-aloud voices or live calls/);
 await player.evaluate(a=>a.play());
 assert(await playing());
 assert(await player.evaluate(a=>a.duration>2));
 for(const name of ['starlight','warm','sunny','calm']){
   await select.selectOption(name);
   assert.equal(await playing(),false);
   assert((await player.getAttribute('src')).endsWith(name+'.mp3'));
   await player.evaluate(a=>a.play());
   assert(await player.evaluate(a=>Number.isFinite(a.duration)&&a.duration>2));
 }
 await select.selectOption('signature');assert.equal(await playing(),false);
 await player.evaluate(a=>a.play());
 await select.selectOption('warm');
 assert.equal(await playing(),false);
 assert.match(await player.getAttribute('src'),/warm[.]mp3$/);
 await player.evaluate(a=>a.play());assert(await playing());
 await page.locator('#prCompClose').click();
 await page.waitForFunction(()=>document.querySelector('#prBuddySampleAudio').paused);
 await page.reload();await page.locator('#launchOverlay').waitFor({state:'hidden'});
 await page.evaluate(()=>showScreen('pockora'));await open();
 assert.equal(await select.inputValue(),'warm');
 await select.selectOption('signature');assert.equal(await playing(),false);
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.context().setOffline(true);
 await player.evaluate(a=>a.play());assert(await playing());
 await page.locator('#prCompDialog [data-pr79-step="1"]').click();
 await page.waitForFunction(()=>document.querySelector('#prBuddySampleAudio').paused);
 assert.equal(await page.evaluate(()=>window.micRequests),0);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
 console.log('PASS Buddy default, four optional samples, no autoplay, real MP3 decode, local preference, offline play, stop on close and tab change, no microphone.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
