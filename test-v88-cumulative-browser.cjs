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
 await page.locator('#launchOverlay').waitFor({state:'hidden'});
 const it=page.getByRole('button',{name:'Italiano',exact:true});
 await it.focus();await page.keyboard.press('Enter');
 assert.equal(await it.getAttribute('aria-pressed'),'true');
 assert.equal(await it.evaluate(e=>e.getBoundingClientRect().height>=44),true);
 assert.equal(await it.evaluate(e=>e.matches(':focus-visible')&&getComputedStyle(e).outlineWidth==='2px'),true);
 await page.getByRole('button',{name:'Continua',exact:true}).click();
 assert.equal(await page.locator('html').getAttribute('lang'),'it');
 assert.equal(await page.locator('#prRegionLanguage').inputValue(),'it');
 await page.locator('#prRegionCountry').selectOption('IT');
 assert.match(await page.locator('#prRegionCurrency').innerText(),/^EUR/);
 await page.locator('#prRegionCountry').selectOption('US');
 assert.match(await page.locator('#prRegionCurrency').innerText(),/^USD/);
 await page.locator('#prRegionLanguage').selectOption('fr');
 assert.match(await page.locator('#prRegionCurrency').innerText(),/^USD/);
 await page.locator('#prRegionLanguage').selectOption('it');
 assert.equal(await page.locator('#prRegionLanguage').inputValue(),'it');
 await page.evaluate(()=>{
  const jurisdiction={country:'US',subdivision:'US-NY',method:'self-declared',confirmedAt:'2026-12-01T00:00:00.000Z'};
  localStorage.setItem('pocketresolve-jurisdiction-v1',JSON.stringify(jurisdiction));
  localStorage.setItem('pocketresolve-legal-acceptance-v1',JSON.stringify({jurisdiction,termsVersion:'2026.12.17-3',privacyVersion:'2026.12.17-3',acceptedAt:'2026-12-01T00:00:00.000Z',method:'explicit-checkboxes',scope:'device-private-beta',ageScreen:'declared-adult-local',regionalPolicyVersion:'2026.12.17-regional-preview-1',supplementVersion:'NY-preview-2026.12.17-1',supplementSha256:'a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc',legalLanguage:'en'}));
 });
 await page.reload();
 assert.equal(await page.locator('html').getAttribute('lang'),'it');
 await page.locator('#launchOverlay').waitFor({state:'hidden'});
 await page.evaluate(()=>showScreen('pockora'));
 const log=page.getByRole('log',{name:'Conversazione con l’assistente'});
 await log.waitFor();
 const question=page.locator('#pockoraQuestion');
 const ask=async t=>{await question.fill(t);await question.press('Enter');};
 await ask('Ciaoo!');
 assert.match(await log.innerText(),/Come va oggi/);
 await ask('Tutto bene');
 assert.match(await log.innerText(),/Vuoi controllare il budget/);
 await ask('Posso permettermi un acquisto?');
 assert(await page.locator('#pockoraScenario').isVisible());
 const ans=await page.evaluate(()=>PocketResolvePockora.planText(PocketResolvePockora.plan({cash:'1000',reserve:'300',cushion:'200',days:'1',purchase:'200'}),'it'));
 assert.match(ans,/300,00\s+USD/);
 await ask('Il codice di verifica è 123456');
 assert.match(await log.innerText(),/Non inserire dati riservati/);
 assert(!/123456/.test(await log.innerText()));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert(await page.evaluate(async()=>(await caches.keys()).includes('lifeundo-v88-private-qa-2026121821:%2F')));
 await page.context().setOffline(true);await page.reload();
 await page.evaluate(()=>showScreen('pockora'));
 await log.waitFor();await ask('Ciao');
 assert.match(await log.innerText(),/Come va oggi/);

 const localeList=['en','es','fr','pt','de','ar','zh-Hans','hi','it'];
 for(const locale of localeList){
  await page.evaluate(l=>{showScreen('home');prRegionApplyLanguage(l);showScreen('pockora');},locale);
  const start=page.locator('#pr88StartSavings'),stop=page.locator('#pr88CancelSavings');
  assert.equal(await start.getAttribute('lang'),locale);
  await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await start.click();assert(await stop.isVisible(),locale);
  const fmt=n=>new Intl.NumberFormat(locale,{useGrouping:false}).format(n);
  await ask(fmt(77777.5));await ask(fmt(17777.5));await ask(fmt(7500));
  assert(!(await stop.isVisible()),locale);
  const last=page.locator('#pockoraChat .pockoraBubble').last(),revise=page.locator('#pr88ReviseSavings');
  assert((await last.innerText()).includes(fmt(8)),locale);
  await revise.click();assert(await question.evaluate(e=>document.activeElement===e));assert(await stop.isVisible(),locale);
  await ask(fmt(10000));assert((await last.innerText()).includes(fmt(6)),locale);
  assert(await revise.isVisible(),locale);
  await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await page.locator('#pockoraBudgetPrompt').click();assert(!(await revise.isVisible()),locale);
 }
 await page.evaluate(()=>document.getElementById('pr88ChatTools').open=true);
 await page.locator('#pr79KeepChat').check();
 await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await page.locator('#pr88StartSavings').click();await ask('77777,5');
 await page.locator('#pr88CancelSavings').click();
 assert(!(await page.locator('#pr88CancelSavings').isVisible()));
 assert(!await page.evaluate(()=>JSON.stringify({...localStorage}).includes('77777')));
 await ask('Voglio risparmiare');assert(await page.locator('#pr88CancelSavings').isVisible());
 await ask('Il codice di verifica è 123456');assert(!(await page.locator('#pr88CancelSavings').isVisible()));
 assert(!await page.locator('#pockoraChat').innerText().then(t=>t.includes('123456')));
 await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await page.locator('#pr88StartSavings').click();assert(await page.locator('#pr88CancelSavings').isVisible());
 await page.evaluate(()=>showScreen('home'));await page.evaluate(()=>showScreen('pockora'));
 assert(!(await page.locator('#pr88CancelSavings').isVisible()));

 await ask('Vorrei risparmiare per una bici');
 assert(await page.locator('#pr88CancelSavings').isVisible());
 await ask('500');await ask('100');await ask('50');
 await ask('E se risparmio di più?');assert(await page.locator('#pr88CancelSavings').isVisible());
 await ask('75');assert.match(await page.locator('#pockoraChat .pockoraBubble').last().innerText(),/6/);
 assert(await page.locator('#pr88ReviseSavings').isVisible());
 await page.evaluate(()=>{showScreen('home');showScreen('pockora')});
 assert(!(await page.locator('#pr88ReviseSavings').isVisible()));

 const purchase=page.locator('#pr88StartPurchase');
 for(const l of localeList){
  await page.evaluate(x=>{showScreen('home');prRegionApplyLanguage(x);showScreen('pockora')},l);
  assert.equal(await purchase.getAttribute('lang'),l);
  await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await purchase.click();assert(await question.evaluate(e=>document.activeElement===e));
  const fmt=n=>new Intl.NumberFormat(l,{useGrouping:false}).format(n);
  const money=n=>new Intl.NumberFormat(l,{style:'currency',currency:'USD',currencyDisplay:'code'}).format(n);
  await ask('-12');assert(await page.locator('#pr88CancelSavings').isVisible());
  for(const n of [200.5,900.5,400,100])await ask(fmt(n));
  const actual=await page.locator('#pockoraChat .pockoraBubble').last().innerText();
  assert(actual.includes(money(200)),l+' '+actual);
  assert(!(await page.locator('#pr88CancelSavings').isVisible()),l);
 }
 await page.evaluate(()=>document.getElementById('pr88ChatTools').open=true);
 await page.locator('#pr79KeepChat').check();
 await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await purchase.click();await ask('77777,5');
 await page.locator('#pr88CancelSavings').click();
 assert(await question.evaluate(e=>document.activeElement===e));
 assert(!await page.evaluate(()=>JSON.stringify({...localStorage}).includes('77777')));
 await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await purchase.click();
 await ask('Il codice di verifica è 123456');
 assert(!(await page.locator('#pr88CancelSavings').isVisible()));
 assert(!await page.locator('#pockoraChat').innerText().then(t=>t.includes('123456')));
 await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await purchase.click();
 await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await page.locator('#pockoraSpendPrompt').click();
 assert(await page.locator('#pockoraScenario').isVisible());
 assert(!(await page.locator('#pr88CancelSavings').isVisible()));
 const notifications=[
 ['en','Notifications','No notifications.'],['es','Notificaciones','No hay notificaciones.'],
 ['fr','Notifications','Aucune notification.'],['pt','Notificações','Nenhuma notificação.'],
 ['de','Benachrichtigungen','Keine Benachrichtigungen.'],['ar','الإشعارات','لا توجد إشعارات.'],
 ['zh-Hans','通知','没有通知。'],['hi','सूचनाएँ','कोई सूचना नहीं है।'],['it','Notifiche','Nessuna notifica.']];
 const trigger=page.locator('#notificationBell'), panel=page.locator('#prBellPanel'), close=page.locator('#prBellClose'), clear=page.locator('#prBellClear');
 for(const [locale,title,empty] of notifications){
  await page.evaluate(l=>{prRegionApplyLanguage(l);document.documentElement.style.fontSize='200%';},locale);
  await trigger.focus();await page.keyboard.press('Enter');
  assert.equal(await panel.getAttribute('lang'),locale);
  assert.equal(await panel.getAttribute('dir'),locale==='ar'?'rtl':'ltr');
  assert.equal(await panel.getByRole('heading',{name:title,exact:true}).innerText(),title);
  assert.equal(await page.locator('#prBellStatus').innerText(),empty);
  assert(await close.evaluate(e=>document.activeElement===e));
  assert(await close.evaluate(e=>e.clientWidth>=42&&e.clientHeight>=42));
  const dimensions=await panel.evaluate(e=>({w:e.clientWidth,s:e.scrollWidth,children:[...e.querySelectorAll('*')].map(n=>[n.id||n.className,n.clientWidth,n.scrollWidth]).filter(n=>n[2]>n[1]+1)}));
  assert(dimensions.s<=dimensions.w,JSON.stringify({locale,dimensions}));
  assert(await clear.isDisabled());
  await page.keyboard.press('Escape');
  assert(!(await panel.isVisible()));
  assert.equal(await trigger.getAttribute('aria-expanded'),'false');
  assert(await trigger.evaluate(e=>document.activeElement===e));
 }
 const raw=await page.evaluate(()=>{
  const d=localDay(),record={...budgetEngine().empty(d.slice(0,7)),targets:{groceries:100},outflows:[{id:'budget-bell-qa',date:d,category:'groceries',cents:500,label:'Sample apples'}]};
  const normalized=JSON.stringify(budgetEngine().normalize([record]));localStorage.setItem(budgetKey,normalized);refreshNoticeBadge();return normalized;
 });
 assert.match(await trigger.getAttribute('aria-label'),/Non lette: 1/);
 await trigger.click();
 assert.match(await page.locator('#prBellStatus').innerText(),/Totale: 1/);
 assert.equal(await panel.locator('#prBellList li').count(),1);
 await clear.click();
 assert.match(await page.locator('#prBellStatus').innerText(),/Notifiche cancellate.*Nessuna notifica/);
 assert.equal(await page.evaluate(()=>localStorage.getItem(budgetKey)),raw);
 await close.click();
 await page.reload();await page.locator('#launchOverlay').waitFor({state:'hidden'});await trigger.click();
 assert.equal(await page.locator('#prBellStatus').innerText(),'Nessuna notifica.');
 assert.equal(await page.evaluate(()=>localStorage.getItem(budgetKey)),raw);

 await close.click();
 const read=page.locator('#pockoraReview'),over=page.locator('#pr88OverTarget'),consent=page.locator('#pockoraBudgetAllow');
 const protectedResult=page.locator('[data-pr88-budget-result]');
 for(const [locale] of notifications){
  await page.evaluate(l=>{showScreen('home');prRegionApplyLanguage(l);showScreen('pockora')},locale);
 await page.evaluate(()=>document.getElementById('pr88ChatTools').open=true);
  await page.locator('#pr79KeepChat').check();
  await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await page.locator('#pockoraBudgetPrompt').click();
  assert.equal(await over.getAttribute('lang'),locale);
  assert(await over.isDisabled());
  const before=await page.evaluate(()=>JSON.stringify(PR79.read('chat',[])));
  const noRead=await page.evaluate(()=>{
   const original=Storage.prototype.getItem;let reads=0;
   Storage.prototype.getItem=function(k){if(k===budgetKey)reads++;return original.call(this,k)};
   try{document.getElementById('pockoraReview').click();return reads}finally{Storage.prototype.getItem=original}
  });
  assert.equal(noRead,0,locale);
  assert.equal(await protectedResult.count(),0);
  await consent.check();
  assert.equal(await protectedResult.count(),0);
  await read.click();
  assert.equal(await protectedResult.count(),1);
  assert.equal(await protectedResult.getAttribute('lang'),locale);
  await over.click();
  assert.equal(await protectedResult.count(),1);
  const difference=await page.evaluate(l=>new Intl.NumberFormat(l,{style:'currency',currency:'USD',...(l==='en-US'?{}:{currencyDisplay:'code'})}).format(4),locale==='en'?'en-US':locale);
  // English formatting is the legacy dollar symbol; non-English explicitly labels USD.
  const actual=await protectedResult.innerText();
  assert(actual.includes(locale==='en'?'$4.00':difference),locale+' '+actual);
  await consent.uncheck();
  assert.equal(await protectedResult.count(),0);
  assert(await over.isDisabled());
  assert(!(await page.locator('#pockoraSharePanel').isVisible()));
  assert.equal(await page.evaluate(()=>JSON.stringify(PR79.read('chat',[]))),before);
  assert.equal(await page.evaluate(()=>localStorage.getItem(budgetKey)),raw);
 }
 await consent.check();await over.click();
 assert(await protectedResult.isVisible());
 await ask('Ciao');
 assert.equal(await protectedResult.count(),0);
 assert(!(await consent.isChecked()));
 assert(!(await page.locator('#pockoraSharePanel').isVisible()));

 await page.setViewportSize({width:393,height:852});
 await page.evaluate(()=>showScreen('pockora'));
 const rig=page.locator('#prChatMascot .pr88BuddyFrame'),eyes=rig.locator('.pr88Eyes'),mouth=rig.locator('.pr88Mouth');
 await rig.waitFor();
 await page.emulateMedia({reducedMotion:'no-preference'});
 await question.focus();await question.fill("test");
 assert(await eyes.isVisible());assert(!(await mouth.isVisible()));
 assert.equal(await rig.locator('.pr88Pupil').first().evaluate(e=>getComputedStyle(e).animationName),'pr88Blink');
 assert(await rig.locator('img').evaluate(i=>i.complete&&i.naturalWidth===727&&i.naturalHeight===900));
 await page.locator('#pr88ChatTools').evaluate(d=>d.open=true);await page.locator('#pr88StartPurchase').click();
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
 await page.evaluate(()=>window.fixtureUtterance.onend());
 assert(!(await mouth.isVisible()));
 await page.evaluate(()=>{showScreen('home');showScreen('pockora')});
 assert(!(await rig.locator('.pr88HandProp').isVisible()));
 assert(!(await page.locator('#pr79HomeMascot .pr88Face').count()));
 assert.deepEqual(errors,[]);
 console.log('PASS separate eye/mouth animation, contextual hand-side prop, simulated local voice lifecycle, reduced motion, and cumulative browser checks.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
