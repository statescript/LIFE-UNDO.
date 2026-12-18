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
 await page.evaluate(()=>startAudit());




 const frame=page.frameLocator('#auditFrame'), checks=['#consentAuthority','#consentAnalysis'];
 for(const id of checks)await frame.locator(id).check();
 await frame.locator('#consentAccept').click();
 await frame.locator('#csvText').fill([
  'Date,Description,Amount,Status',
  '2026-09-07,APPLE.COM/BILL,-8.99,Posted','2026-10-07,APPLE.COM/BILL,-8.99,Posted','2026-11-07,APPLE.COM/BILL,-28.99,Posted',
  '2026-11-07,iTunes.com/bill,-5.00,Posted','2026-11-07,iTunes.com/bill,-5.00,Posted',
  '2026-09-10,Example Music,-11.99,Posted','2026-10-10,Example Music,-11.99,Posted','2026-11-10,Example Music,-11.99,Posted',
  '2026-11-19,Apple Store Example,-7.00,Posted','2026-11-10,APPLE.COM/BILL,-99.99,Pending'
 ].join('\n'));
 await frame.locator('#importMode').selectOption('negative');
 await frame.locator('#analyze').click();
 const findings=frame.locator('#findingList'), apple=findings.locator('article').filter({hasText:'Apple charges to verify'});
 await apple.waitFor();
 assert.equal(await apple.locator('li').count(),5);
 assert.doesNotMatch(await apple.innerText(),/99.99/);
 assert.equal(await apple.getByRole('button').count(),0);
 assert.equal(await frame.locator('#monthlyCost').textContent(),'$11.99');
 assert.equal(await frame.locator('#recurringCount').textContent(),'1');
 assert.equal(await frame.locator('#reviewCount').textContent(),'0');
 assert.equal(await findings.getByRole('button',{name:'Prepare renewal watchlist entry'}).count(),1);
 await frame.locator('#findingFilter').selectOption('apple-review');
 assert.equal(await findings.locator('article').count(),1);
 assert.equal(await page.evaluate(()=>localStorage.getItem('pocketresolve-watch-v1')),null);
 await frame.locator('#consentRevoke').click();
 assert(!(await apple.isVisible()));
 assert.deepEqual(errors,[]);
 console.log('PASS grouped Apple descriptors only, pending excluded, normal subscriptions counted, no Apple claim/draft or save, consent clear');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
