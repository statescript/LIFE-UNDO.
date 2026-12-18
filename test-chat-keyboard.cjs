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
 await page.addInitScript(()=>{const viewport=new EventTarget();Object.assign(viewport,{height:650,scale:1,offsetTop:0});Object.defineProperty(window,'visualViewport',{value:viewport});window.simulateViewport=(height,scale=1,offsetTop=0)=>{Object.assign(viewport,{height,scale,offsetTop});viewport.dispatchEvent(new Event('resize'));};});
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
 await page.evaluate(()=>showScreen('pockora'));

 const input=page.locator('#pockoraQuestion'), content=page.locator('#screenContent'), nav=page.locator('#pr79Dock'), shell=page.locator('body');
 const mode=()=>page.evaluate(()=>document.documentElement.hasAttribute('data-pr88-chat-keyboard'));
 const set=(h,s=1,t=0)=>page.evaluate(async([h,s,t])=>{window.simulateViewport(h,s,t);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));},[h,s,t]);
 await input.focus();
 await set(585);
 assert.equal(await mode(),false,'browser bars alone must not hide navigation');
 await set(383,1.4);
 assert.equal(await mode(),false,'pinch zoom must not hide navigation');
 await set(367,1,24);
 assert.equal(await mode(),true);
 assert(!(await nav.isVisible()));
 assert.equal(Math.round((await shell.boundingBox()).height),367);
 assert.equal(Math.round((await shell.boundingBox()).y),24);
 let composer=await page.locator('#pockoraAsk').boundingBox(), bounds=await content.boundingBox();
 assert(composer.y>=bounds.y&&composer.y+composer.height<=bounds.y+bounds.height,JSON.stringify({composer,bounds}));
 await input.fill('hello');await input.press('Enter');
 await page.waitForFunction(()=>document.querySelectorAll('#pockoraChat .pockoraBubble').length>=3);
 assert.equal(await mode(),true);
 composer=await page.locator('#pockoraAsk').boundingBox();bounds=await content.boundingBox();
 assert(composer.y>=bounds.y&&composer.y+composer.height<=bounds.y+bounds.height,JSON.stringify({composer,bounds}));
 assert.equal(await input.inputValue(),'');
 await set(650);
 assert.equal(await mode(),false);
 assert(await nav.isVisible());
 await input.focus();await set(405);
 assert.equal(await mode(),true);
 await page.evaluate(()=>showScreen('home'));
 await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-pr88-chat-keyboard'));
 assert(await nav.isVisible());
 await page.evaluate(()=>showScreen('pockora'));
 await set(650);
 assert.equal(await mode(),false);
 assert.deepEqual(errors,[]);
 console.log('PASS simulated visual viewport: toolbar vs. keyboard and pinch zoom; composer within shortened shell before and after send; navigation restored on close and screen changes.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
