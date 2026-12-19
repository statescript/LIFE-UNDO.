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


 const page=await browser.newPage({viewport:{width:393,height:852},reducedMotion:'reduce',serviceWorkers:'allow'});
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





 const open=async()=>{await page.locator('#pr88ChatTools summary').click();await page.locator('#pr79Customize').click();};
 await open();
 const dialog=page.locator('#prCompDialog'),hero=dialog.locator('#prCompHero');
 const visible=(a,value)=>hero.locator('[data-buddy-'+a+'="'+value+'"]').isVisible();
 const outfit=dialog.locator('#prCompCostume'),hair=dialog.locator('#prCompGlassHair'),acc=dialog.locator('#prCompCharm'),gender=dialog.locator('#prCompGender');
 assert.equal(await gender.inputValue(),'unspecified');
 assert.equal(await outfit.inputValue(),'none');assert.equal(await hair.inputValue(),'none');assert.equal(await acc.inputValue(),'none');
 const original=await hero.locator('img').getAttribute('src');
 assert.equal(original,'pr81-mascot.webp');
 for(const [control,type,options] of [[outfit,'costume',['hoodie','jacket','sweater']],[hair,'hair',['swoop','curls','bun']],[acc,'charm',['glasses','headphones','bow']]]){
  for(const v of options){
   await control.selectOption(v);
   for(const option of options)assert.equal(await visible(type,option),option===v);
  }
 }
 await gender.selectOption('masculine');
 assert(await visible('costume','sweater')&&await visible('hair','bun')&&await visible('charm','bow'));
 await gender.selectOption('unspecified');
 assert(await visible('costume','sweater')&&await visible('hair','bun')&&await visible('charm','bow'));
 const looks=dialog.locator('#prCompLooks');
 assert.equal(await looks.getByRole('button').count(),7);
 const filter=()=>hero.locator('.pr88BuddyFrame').evaluate(e=>getComputedStyle(e).filter);
 const filters=new Set();
 for(const name of ['Aurora','Mint','Rose','Ocean','Sunset','Amethyst','Frost']){
  await looks.getByRole('button',{name,exact:true}).click();filters.add(await filter());
 }
 assert.equal(filters.size,7);
 await looks.getByRole('button',{name:'Aurora',exact:true}).click();
 await outfit.selectOption('hoodie');await hair.selectOption('curls');await acc.selectOption('glasses');
 await hero.locator('img').evaluate(i=>i.decode());
 await hero.screenshot({path:process.env.QA_SCREENSHOT||'/tmp/pr-buddy-style.png'});
 await page.locator('#prCompClose').click();
 for(const [type,val] of [['costume','hoodie'],['hair','curls'],['charm','glasses']])assert(await page.locator('#prChatMascot [data-buddy-'+type+'="'+val+'"]').isVisible());
 await page.reload();await page.locator('#launchOverlay').waitFor({state:'hidden'});
 await page.evaluate(()=>showScreen('pockora'));await open();
 assert.equal(await outfit.inputValue(),'hoodie');assert.equal(await hair.inputValue(),'curls');assert.equal(await acc.inputValue(),'glasses');
 for(const control of [outfit,hair,acc])await control.selectOption('none');
 assert.equal(await hero.locator('img').getAttribute('src'),original);
 assert.equal(await hero.locator('[data-buddy-costume]:visible,[data-buddy-hair]:visible,[data-buddy-charm]:visible').count(),0);
 await page.setViewportSize({width:320,height:650});
 assert(await dialog.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
 assert.deepEqual(errors,[]);
 console.log('PASS 3 outfits, 3 glass hairstyles, 3 accessories, 7 colors, optional independent gender, instant Studio/chat update, persistence, original reset and 320px fit.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
