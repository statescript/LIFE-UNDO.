const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const [base,qa]=process.argv.slice(2).map(x=>path.resolve(x));
let upgraded=false;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const m=pathname.match(/^\/(stage|sibling)\/([\w.-]*)$/);
 if(!m){res.writeHead(404);return res.end();}
 const f=path.join(upgraded&&m[1]==='stage'?qa:base,m[2]||'index.html');
 if(!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Cache-Control':'no-store','Content-Type':types[path.extname(f)]||'application/octet-stream'});
 fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const host='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'allow',reducedMotion:'reduce'});
 await ctx.route('**/*',r=>r.request().url().startsWith(host+'/')?r.continue():r.abort());
 const page=await ctx.newPage(),sibling=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(9000);
 page.on('pageerror',e=>errors.push(e.message));
 await sibling.goto(host+'/sibling/index.html');
 await sibling.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.goto(host+'/stage/index.html');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const seeded=await page.evaluate(()=>{
  const d=localDay(),r={country:'US',subdivision:'US-NY',method:'self-declared',confirmedAt:'2026-12-01T00:00:00.000Z'};
  const inputs={
   [prLanguageKey]:'fr',
   'pocketresolve-jurisdiction-v1':JSON.stringify(r),
   'pocketresolve-legal-acceptance-v1':JSON.stringify({jurisdiction:r,termsVersion:'2026.12.17-3',privacyVersion:'2026.12.17-3',acceptedAt:'2026-12-01T00:00:00.000Z',method:'explicit-checkboxes',scope:'device-private-beta',ageScreen:'declared-adult-local',regionalPolicyVersion:'2026.12.17-regional-preview-1',supplementVersion:'NY-preview-2026.12.17-1',supplementSha256:'a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc',legalLanguage:'en'}),
   [budgetKey]:JSON.stringify([{...budgetEngine().empty(d.slice(0,7)),receivedIncome:50000,targets:{groceries:10000},outflows:[{id:'budget-qa',date:d,category:'groceries',cents:12345,label:'Fictional grocery run'}]}]),
   [guestKey]:JSON.stringify([{id:'qa-refund-1',name:'Fictional kettle refund',type:'Refund',amount:34.25,date:d,notes:'QA only',status:'Open',actual:0,stage:'Evidence ready'}])
  };
  // Validate schema before making the fictional upgrade fixture.
  normalizeRecords(JSON.parse(inputs[guestKey]));
  budgetEngine().normalize(JSON.parse(inputs[budgetKey]));
  for(const [key,value] of Object.entries(inputs))localStorage.setItem(key,value);
  return inputs;
 });
 await page.reload();
 await page.locator('#launchOverlay').waitFor({state:'hidden'});
 assert(await page.evaluate(()=>legalAllowed()));
 assert.equal(await page.locator('#prReleaseCard').getAttribute('data-build-sequence'),'2026121825');
 await page.evaluate(()=>showScreen('settings'));
 upgraded=true;
 await page.locator('#prReleaseCheck').click();
 await page.waitForFunction(()=>document.getElementById('prReleaseStatus').textContent.includes('Newer build listed on this host: V88 Private QA Preview 17'));
 assert.equal(await page.locator('#prReleaseCard').getAttribute('data-build-sequence'),'2026121825');
 await page.evaluate(async()=>{window.qaOldController=navigator.serviceWorker.controller;const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
 const cacheKey='lifeundo-v88-private-qa-2026121826:'+encodeURIComponent('/stage/');
 await page.evaluate(async k=>{
  const deadline=performance.now()+12000;
  while(performance.now()<deadline){
   const worker=navigator.serviceWorker.controller;
   if(worker&&worker!==window.qaOldController&&worker.state==='activated'&&await caches.has(k)&&await (await caches.open(k)).match(location.href))return;
   await new Promise(r=>setTimeout(r,80));
  }
  throw Error('The updated offline worker was not ready.');
 },cacheKey);
 // Wait for the newly installed worker to replace the old shell.
 await page.reload();
 await page.waitForFunction(()=>document.getElementById('prReleaseCard').dataset.buildSequence==='2026121826');
 await page.locator('#launchOverlay').waitFor({state:'hidden'});
 const readback=()=>page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(seeded));
 assert.deepEqual(await readback(),seeded);
 assert.equal(await page.locator('html').getAttribute('lang'),'fr');
 await page.evaluate(()=>showScreen('settings'));
 await page.locator('#prReleaseCheck').click();
 await page.waitForFunction(()=>document.getElementById('prReleaseStatus').textContent==='The open app matches the build listed on this host.');
 await page.evaluate(()=>showScreen('tracker'));
 assert(await page.getByText('Fictional kettle refund',{exact:true}).first().isVisible());
 await page.evaluate(()=>showScreen('pockora'));
 assert(await page.locator('#pr88ChatSpeak').isVisible());
 await ctx.setOffline(true);await page.reload();
 await page.waitForFunction(()=>document.getElementById('prReleaseCard').dataset.buildSequence==='2026121826');
 assert.deepEqual(await readback(),seeded);
 assert(await page.evaluate(()=>legalAllowed()));
 await sibling.reload();
 assert.equal(await sibling.locator('#prReleaseCard').getAttribute('data-build-sequence'),'2026121825');
 const checks=await page.evaluate(async k=>({new:!!await (await caches.open(k)).match('/stage/index.html'),old:await caches.has('lifeundo-v88-private-qa-2026121825:%2Fstage%2F')}),cacheKey);
 assert.deepEqual(checks,{new:true,old:true});
 assert.deepEqual(errors,[]);
 console.log('PASS Preview 16 announces Preview 17 without replacing it, same-path upgrade, records unchanged byte-for-byte, matching release, offline reload and neighboring Preview 16 cache untouched.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
