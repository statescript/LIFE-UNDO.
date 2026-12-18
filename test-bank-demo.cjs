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
 await page.evaluate(()=>showScreen('money'));


 const demo=page.locator('#prBankDemo'), form=page.locator('#prBankDemoForm'), status=page.locator('#prBankDemoStatus'), rows=page.locator('#prBankDemoRows'), connected=page.locator('#prBankDemoResult');
 const requests=[];page.on('request',r=>requests.push(r.url()));
 const records=()=>page.evaluate(()=>Object.entries(localStorage).sort());
 const before=await records();
 assert(!(await demo.evaluate(x=>x.open)));
 assert(await page.locator('#screen-money').getByText('Real connections aren’t available', {exact:false}).isVisible());
 await demo.locator('summary').click();
 await form.getByRole('button',{name:'Connect selected samples'}).click();
 assert.match(await status.textContent(),/Choose at least/);
 await form.getByLabel('Sample checking').check();
 await form.getByRole('button',{name:'Connect selected samples'}).click();
 assert.match(await status.textContent(),/Confirm/);
 assert(!(await connected.isVisible()));
 await form.getByLabel('Show activity').check();
 await form.getByRole('button',{name:'Connect selected samples'}).click();
 assert.equal(await rows.locator('li').count(),1);
 assert.match(await rows.innerText(),/32.84 posted/);
 assert.doesNotMatch(await rows.innerText(),/12.99/);
 const clear=connected.getByRole('button',{name:'Disconnect and clear samples'});
 assert(await clear.evaluate(e=>e===document.activeElement));
 await clear.click();
 assert(!(await connected.isVisible()));
 assert.equal(await rows.locator('li').count(),0);
 assert.deepEqual(await records(),before);
 await form.getByLabel('Sample credit card').check();
 await form.getByLabel('Show activity').check();
 await form.getByRole('button',{name:'Connect selected samples'}).click();
 assert.match(await rows.innerText(),/12.99 posted/);
 assert(await demo.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 assert.equal(requests.length,0,JSON.stringify(requests));
 await page.evaluate(()=>showScreen('home'));
 await page.evaluate(()=>showScreen('money'));
 assert(!(await demo.evaluate(x=>x.open)));
 assert.equal(await rows.locator('li').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS optional sample linking, consent, selected-only transactions, disconnect, no requests or storage, responsive and screen isolation');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
