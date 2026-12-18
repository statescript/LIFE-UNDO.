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

 const page=await browser.newPage({viewport:{width:393,height:740},reducedMotion:'reduce',serviceWorkers:'allow'});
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



 const input=page.locator('#pockoraQuestion'), support=page.locator('#pr84Support'), tools=page.locator('#pr88ChatTools'), shell=page.locator('#screenContent');
 const check=async(width,height)=>{
  await page.setViewportSize({width,height});
  const b=await input.boundingBox(), c=await shell.boundingBox(), stages=[await tools.boundingBox(),await support.boundingBox()];
  assert(b.y+b.height<=c.y+c.height,JSON.stringify({width,height,composer:b,shell:c}));
  assert(Math.abs(stages[0].y-stages[1].y)<2,JSON.stringify({stages,css:await page.locator(".pr88ChatUtility").evaluate(x=>[getComputedStyle(x).display,...Array.from(x.children).map(z=>[z.id,z.open,getComputedStyle(z).gridColumn,getComputedStyle(z).marginBlockStart])])}));
  assert(!(await page.locator('#pr79KeepChat').isVisible()));
 };
 await check(393,740);await check(320,650);
 await tools.locator('summary').click();
 assert(await page.locator('#pr79KeepChat').isVisible());
 await tools.locator('summary').click();
 await input.fill('Hello');await input.press('Enter');
 const log=page.locator('#pockoraChat'), out=log.locator('.pockoraBubble.user').last(), incoming=log.locator('.pockoraBubble:not(.user)').last();
 await out.waitFor();await incoming.waitFor();
 const rect=await log.boundingBox(), a=await out.boundingBox(), b=await incoming.boundingBox();
 assert(Math.abs(a.x+a.width-(rect.x+rect.width))<10 && Math.abs(b.x-rect.x)<10);
 assert(Math.abs((await log.evaluate(e=>e.scrollHeight-e.clientHeight-e.scrollTop)))<4);
 assert.deepEqual(errors,[]);
 console.log('PASS composer visible on first visit at 320/393px, tools and help easy to reach, message alignment and latest reply');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
