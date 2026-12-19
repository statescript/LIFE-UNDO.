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
 const period=page.locator('#weeklyPeriod'), date=page.locator('#weeklyCutoff'), range=page.locator('#weeklyRange'), list=page.locator('#weeklyUpcoming');
 const dollars=id=>page.locator('#'+id).textContent();
 assert.match(await list.innerText(),/Future bill/);
 await range.selectOption('custom');
 assert(await date.isVisible());
 assert(await page.locator('#weeklyExport').isDisabled());
 await date.fill(cut.date);
 assert.match(await period.textContent(),new RegExp(cut.date));
 assert.match(await list.innerText(),/On cutoff[\s\S]*Refund follow-up|Refund follow-up[\s\S]*On cutoff/);
 assert.match(await list.innerText(),/Renewal on cutoff/);
 assert.doesNotMatch(await list.innerText(),/Future bill|Future renewal|Already done|Stopped sub/);
 assert.equal(await dollars('weeklyBillAmount'),'$41.00');
 assert.equal(await dollars('weeklyBillPast'),'$18.00');
 assert.equal(await dollars('weeklyRenewal'),'$9.99');
 assert.equal(await dollars('weeklyIncome'),'$1,000.00');
 assert.equal(await dollars('weeklyEstimate'),'$15.00');
 assert(await page.evaluate(()=>weeklySnapshot().calendar.every(x=>x.date<=$('weeklyCutoff').value&&x.date>=localDay())));
 assert.equal(await page.evaluate(value=>Object.entries(localStorage).filter(([k,v])=>!['pocketresolve-billplan-v1','pocketresolve-watch-v1'].includes(k)&&v.includes(value)).length,cut.date),0);
 for(const invalid of [cut.past,cut.outside]){
  await date.fill(invalid);assert.match(await page.locator('#weeklyStatus').textContent(),/Choose a last date/);assert(await page.locator('#weeklyExport').isDisabled());
 }
 await date.fill(cut.today);
 assert.match(await period.textContent(),new RegExp(cut.today));
 assert.equal(await dollars('weeklyBillAmount'),'$18.00');
 await range.selectOption('7');
 assert(!(await date.isVisible()));
 assert.match(await list.innerText(),/Future bill/);
 assert.deepEqual(errors,[]);
 console.log('PASS inclusive cutoff, separate overdue/expected values, planned and completed items, renewal & refund scope, export guard and no date saved');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
