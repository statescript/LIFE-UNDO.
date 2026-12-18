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
  localStorage.setItem('pocketresolve-language-v1','en');
  const jurisdiction={country:'US',subdivision:'US-NY',method:'self-declared',confirmedAt:'2026-12-01T00:00:00.000Z'};
  localStorage.setItem('pocketresolve-jurisdiction-v1',JSON.stringify(jurisdiction));
  localStorage.setItem('pocketresolve-legal-acceptance-v1',JSON.stringify({jurisdiction,termsVersion:'2026.12.17-3',privacyVersion:'2026.12.17-3',acceptedAt:'2026-12-01T00:00:00.000Z',method:'explicit-checkboxes',scope:'device-private-beta',ageScreen:'declared-adult-local',regionalPolicyVersion:'2026.12.17-regional-preview-1',supplementVersion:'NY-preview-2026.12.17-1',supplementSha256:'a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc',legalLanguage:'en'}));
 });
 await page.reload();
 await page.locator('#launchOverlay').waitFor({state:'hidden'});
 await page.evaluate(()=>showScreen('money'));



 const guide=page.locator('#prAppleSubs'), watch=page.locator('#screen-watch'), name=page.locator('#watchName');
 await guide.locator('summary').click();
 assert.equal(await guide.locator('a').getAttribute('href'),'https://account.apple.com/account/manage/section/subscriptions');
 assert.equal(await guide.locator('a').getAttribute('rel'),'noopener noreferrer');
 const start=guide.getByRole('button',{name:'Add to my watchlist'}), back=page.locator('#watchBack');
 const key='pocketresolve-watch-v1';
 await start.click();await watch.waitFor();
 assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),null);
 assert(await name.evaluate(x=>x===document.activeElement));
 await name.fill('Fictional Apple streaming');await page.locator('#watchCost').fill('12.99');
 await back.click();await start.click();
 assert.equal(await name.inputValue(),'Fictional Apple streaming');
 assert.match(await page.locator('#watchStatus').textContent(),/draft is still here/);
 assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),null);
 await page.locator('#watchDate').fill('2027-01-03');await page.locator('#watchSubmit').click();
 const list=page.locator('#watchList');
 assert.match(await list.innerText(),/Fictional Apple streaming/);
 assert.match(await list.innerText(),/12.99/);
 assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).length,key),1);
 await back.click();await start.click();
 assert.equal(await name.inputValue(),'');
 assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).length,key),1);
 assert.deepEqual(errors,[]);
 console.log('PASS Apple guide, safe link, no import, preserve watchlist draft, explicit save and one stored item');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
