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
 



 const cut=await page.evaluate(()=>{
  const today=localDay(), day=n=>settlementEngine().datePlus(today,n);
  const bill=(n,name,type,cents,offset,done=false)=>({id:'bill-'+n,name,type,cents,date:day(offset),done});
  localStorage.setItem(billKey,JSON.stringify([bill('old','Past bill','bill',1800,-1),bill('on','On cutoff','bill',2300,3),bill('after','Future bill','bill',5500,4),bill('paid','Already done','bill',9200,1,true),bill('income','Expected pay','income',100000,3)]));
  const sub=(n,name,cost,offset)=>watchEngine().fromInput({name,cost,kind:'Subscription',date:day(offset),cycle:'monthly'},'watch-'+n);
  const stopped=watchEngine().transition(sub('stopped','Stopped sub','88.99',2),'stopped',today,day(9),true);
  localStorage.setItem(watchKey,JSON.stringify([sub('in','Renewal on cutoff','9.99',3),sub('out','Future renewal','16.99',4),stopped]));
  entries.push({id:900005,name:'Refund follow-up',amount:20,actual:5,date:'',follow:day(3),type:'Refund',status:'Open'});
  showScreen('weekly');
  return {date:day(3),today,past:day(-1),outside:day(30)};
 });

 const card=page.locator('#prMoneyLeft'), cash=page.locator('#prMoneyLeftCash'), other=page.locator('#prMoneyLeftExtra'), result=page.locator('#prMoneyLeftResult'), amount=page.locator('#prMoneyLeftAmount');
 const range=page.locator('#weeklyRange'), date=page.locator('#weeklyCutoff');
 const submit=()=>card.getByRole('button',{name:'Estimate what’s left'}).click();
 await range.selectOption('custom');assert(!(await card.isVisible()));
 await date.fill(cut.date);assert(await card.isVisible());
 assert.equal(await page.locator('#weeklyBillAmount').textContent(),'$41.00');
 assert.equal(await page.locator('#weeklyIncome').textContent(),'$1,000.00');
 assert.equal(await page.locator('#weeklyEstimate').textContent(),'$15.00');
 const saved=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
 const initial=await saved();
 await cash.fill('100.25');await submit();assert(!(await result.isVisible()));
 assert.equal(await other.getAttribute('aria-invalid'),'true');
 await other.fill('9,99');await submit();
 assert.equal(await amount.textContent(),'Estimated remaining: $49.26');
 assert.match(await page.locator('#prMoneyLeftParts').textContent(),/[$]100[.]25.*[$]41[.]00.*[$]9[.]99/);
 assert.match(await page.locator('#prMoneyLeftRange').textContent(),/2 uncompleted/);
 await cash.fill('35');assert(!(await result.isVisible()));await submit();
 assert.equal(await amount.textContent(),'Estimated shortfall: $15.99');
 await cash.fill('1,000');await submit();assert(!(await result.isVisible()));assert.equal(await cash.getAttribute('aria-invalid'),'true');
 await cash.fill('40.99');await other.fill('0');await submit();assert.equal(await amount.textContent(),'Estimated shortfall: $0.01');
 await range.selectOption('7');assert(!(await result.isVisible()));
 await page.evaluate(()=>{showScreen('home');showScreen('weekly')});
 assert.equal(await cash.inputValue(),'');assert.equal(await other.inputValue(),'');
 assert.deepEqual(await saved(),initial);
 assert(await card.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await page.evaluate(()=>{localStorage.setItem(billKey,'{invalid');drawWeekly()});assert(!(await card.isVisible()));
 assert.deepEqual(errors,[]);
 console.log('PASS same cutoff, existing overdue bills, no estimated income/refunds, manual renewals counted once, positive/shortfall/one cent, invalid input handling, no save, clear on exit, mobile fit, fail closed on damaged data.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
