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





 function ask(text){return page.locator('#pockoraQuestion').fill(text).then(()=>page.locator('#pockoraQuestion').press('Enter'));}
 const log=page.locator('#pockoraChat'),last=()=>log.locator('.pockoraBubble:not(.user)').last();
 await page.locator('#pr88ChatTools summary').click();
 await page.locator('#pr79KeepChat').check();
 await page.locator('#pr88StartSavings').click();
 assert(await page.locator('#pr88CancelSavings').isVisible());
 await ask('I’m freaking out');
 assert.match(await last().innerText(),/That sounds overwhelming/);
 assert.equal(await page.locator('#pr88CancelSavings').isVisible(),false);
 assert.equal(await page.locator('#pockoraBudgetConsent').isVisible(),false);
 assert(!/full conversational model/.test(await last().innerText()));
 assert(!await page.evaluate(()=>Object.values(localStorage).some(s=>s.includes('freaking out')||s.includes('That sounds overwhelming'))));
 await last().getByRole('button',{name:'Get help now'}).click();
 assert.equal(await page.locator('#pr84Support').getAttribute('open'),'');
 await page.locator('#pr84Support summary').first().click();
 await ask('I’m not safe and I’m freaking out');
 assert.match(await last().innerText(),/call your local emergency service now/i);
 assert(!await page.evaluate(()=>Object.values(localStorage).some(s=>s.includes('not safe')||s.includes('immediate danger'))));
 await last().getByRole('button',{name:'Get help now'}).click();
 await page.locator('#pr84Support').getByText('I’m currently in the United States',{exact:true}).click();
 assert(await page.locator('#pr84Support a[href="tel:911"]').isVisible());
 assert(await page.locator('#pr84Support a[href="tel:988"]').isVisible());
 assert(await page.locator('#pr84Support a[href="sms:988"]').isVisible());
 await page.locator('#pr84Support summary').first().click();
 await ask('I’m freaking out, verification code 123456');
 assert.match(await last().innerText(),/That sounds overwhelming/);
 assert(!/123456/.test(await log.innerText()));
 await page.locator('#pr88ChatTools summary').click();
 await page.locator('#pr88StartPurchase').click();
 assert(await page.locator('#pr88CancelSavings').isVisible());
 const samples=await page.evaluate(()=>{
  const c=window.PRBuddySupport.classify;
  return [c('Je panique','fr')?.lang,c('Sto andando nel panico','it')?.lang,c('Estoy entrando en pánico','es')?.lang,c('No puedo respirar','es')?.kind,c('How do I budget for a safety fund?', 'en'),c('I am not freaking out', 'en')];
 });
 assert.deepEqual(samples,['fr','it','es','urgent',null,null]);
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.context().setOffline(true);await page.reload();await page.locator('#launchOverlay').waitFor({state:'hidden'});await page.waitForFunction(()=>!!window.PRBuddySupport);await page.evaluate(()=>showScreen('pockora'));await ask("I'm freaking out");
 assert.match(await last().innerText(),/That sounds overwhelming/);
 await page.evaluate(()=>{poMode='voice';window.qaAutomaticReads=0;window.poSpeakReply=()=>{window.qaAutomaticReads++}});
 await ask('I am really overwhelmed');
 assert.match(await last().innerText(),/That sounds overwhelming/);
 assert.equal(await page.evaluate(()=>window.qaAutomaticReads),0);
 assert.equal(await page.evaluate(()=>window.micRequests),0);
 assert.deepEqual(errors,[]);
 console.log('PASS screenshot phrase, urgent priority, human-help links, no distress history or secret echo, guided flow reset, standard budgeting intact, four languages, offline.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
