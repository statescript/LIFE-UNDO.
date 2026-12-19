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

 await page.locator('#launchOverlay').waitFor({state:'hidden'});
 await page.locator('[data-pr-language="en"]').click();
 await page.locator('#languageContinue').click();
 const entry=page.locator('#prFreeDemoOpen0'),dialog=page.locator('#prFreeDemo'),next=page.locator('#prFreeDemoNext');
 await entry.waitFor();
 assert(await page.evaluate(()=>!legalAllowed()));
 const state=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
 const initial=await state();
 const requests=[];page.on('request',r=>requests.push(r.url()));
 await entry.click();assert(await dialog.isVisible());
 assert.match(await dialog.innerText(),/No account, card, subscription/);
 assert.match(await dialog.innerText(),/Receipt total: [$]96[.]00/);
 assert.equal(await dialog.locator('input').count(),0);
 for(const wanted of [/Still owed: [$]80[.]00/,/Still owed: [$]50[.]00/,/No message was sent/]){await next.click();assert.match(await dialog.innerText(),wanted);}
 assert(await dialog.locator('#prFreeDemoUpgrade summary').isVisible());
 await dialog.locator('#prFreeDemoUpgrade summary').click();
 assert.match(await dialog.innerText(),/not available in this preview/);
 assert.equal(await dialog.locator('a').count(),0);
 await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
 assert(await entry.evaluate(el=>document.activeElement===el));
 assert(await page.evaluate(()=>!legalAllowed()));
 assert.deepEqual(await state(),initial);
 assert.deepEqual(requests,[]);
 await entry.click();assert.match(await dialog.innerText(),/Step 1 of 4/);
 assert(await dialog.evaluate(el=>el.getBoundingClientRect().width<=innerWidth&&el.getBoundingClientRect().height<=innerHeight));
 assert(await dialog.locator('#prFreeDemoClose').isVisible());
 assert.equal(await page.evaluate(()=>window.micRequests),0);
 assert.deepEqual(errors,[]);
 console.log('PASS free, no-card demo before legal acceptance; fake refund, partial credit, follow-up preview; no data, network, payments, or messages; mobile fit and reset.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
