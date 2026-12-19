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

 const panel=page.locator('#prBuddyVoiceSamples'), menu=page.locator('#prBuddySampleChoice'), audio=page.locator('#prBuddySampleAudio');
 const select=async l=>{await page.evaluate(l=>prRegionApplyLanguage(l),l);await page.waitForFunction(l=>document.getElementById('prBuddyVoiceSamples').lang===l,l);};
 assert.equal(await menu.inputValue(),'signature');
 assert.match(await menu.innerText(),/US English/);assert.match(await menu.innerText(),/UK English/);
 await menu.selectOption('starlight');
 await audio.evaluate(a=>a.play());
 await select('it');assert(await audio.evaluate(a=>a.paused));
 for(const [lang,file] of [['es','es-es'],['fr','fr-fr'],['it','it-it'],['pt','pt-br'],['hi','hi-in'],['zh-Hans','zh-cn']]){
   await select(lang);assert.equal(await menu.inputValue(),file);
   assert.match(await audio.getAttribute('src'),new RegExp(file+'[.]mp3$'));
   assert(await audio.evaluate(a=>a.paused));await audio.evaluate(a=>a.play());
   assert(await audio.evaluate(a=>a.duration>3));
 }
 for(const lang of ['de','ar']){
   await select(lang);assert.equal(await audio.isVisible(),false);assert.equal(await audio.getAttribute('src'),null);
   assert.equal(await panel.getAttribute('dir'),lang==='ar'?'rtl':'ltr');
 }
 await select('es');await menu.selectOption('es-419');assert.match(await audio.getAttribute('src'),/es-419[.]mp3$/);
 await select('en');assert.equal(await menu.inputValue(),'starlight');
 await select('es');assert.equal(await menu.inputValue(),'es-419');
 const pairs=await page.evaluate(()=>{const c=document.getElementById('prRegionCountry');return [['US','it'],['IT','en'],['GB','es'],['IN','fr']].map(([country,language])=>{c.value=country;prRegionApplyLanguage(language);prRegionLocalize();return document.getElementById('prRegionCurrency').textContent.split(' · ')[0]});});
 assert.deepEqual(pairs.map(x=>x.trim().slice(0,3)),['USD','EUR','GBP','INR']);
 await select('it');await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await page.context().setOffline(true);
 await audio.evaluate(a=>a.play());assert(await audio.evaluate(a=>!a.paused));
 assert.equal(await page.evaluate(()=>window.micRequests),0);assert.deepEqual(errors,[]);
 console.log('PASS selected language controls sample and pauses old; seven recorded languages, two device-only; English and Spanish accent choices; region currency independent, offline playback.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
