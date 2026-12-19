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
 await page.evaluate(()=>showScreen('pockora'));
 const art=page.locator('#prChatMascot img'),subtitle=page.locator('#poStudioSub');
 assert(await art.evaluate(x=>x.complete&&x.naturalWidth===727));
 assert.equal(await subtitle.innerText(),'Stima un acquisto, pianifica un risparmio o controlla il budget.');
 assert(await subtitle.evaluate(e=>e.lang==='it'&&e.scrollWidth<=e.clientWidth));

 const notice=page.locator('#prAuditAssistantNotice'),tools=page.locator('#pr88ChatTools'),log=page.locator('#pockoraChat'),composer=page.locator('#pr88ChatComposerDock');
 const studio=page.locator('#poStudio');
 assert(!(await tools.evaluate(n=>n.open)));
 assert(!(await page.locator('#pr79Customize').isVisible()));
 await tools.locator('summary').click();
 for(const theme of ['midnight','light'])for(const bg of ['mist','bloom','night','app']){
  await page.evaluate(([t,b])=>{document.documentElement.dataset.theme=t;$('poStudio').dataset.poBg=b},[theme,bg]);
  for(const node of [notice,tools.locator('summary'),page.locator('#pr79Customize'),page.locator('#pr88ChatSpeak')]){
   const metric=await node.evaluate(e=>{
    const st=getComputedStyle(e),lum=c=>{
     const channels=c.match(/[\d.]+/g).slice(0,3).map(x=>+x/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
     return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
    };
    const a=lum(st.color),b=lum(st.backgroundColor);
    return {contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),bg:st.backgroundImage,opacity:st.opacity};
   });
   assert(metric.contrast>=7&&metric.bg==='none'&&metric.opacity==='1',JSON.stringify({theme,bg,metric}));
  }
 }
 const btn=page.locator('#pr79Customize');
 assert(await btn.evaluate(e=>e.offsetHeight>=44&&e.offsetHeight<64));
 await page.locator('#pockoraQuestion').fill('Ciao');
 await page.locator('#pockoraQuestion').press('Enter');
 assert.equal(await studio.getAttribute('data-pr88-chat-active'),'yes');
 assert(!(await tools.evaluate(n=>n.open)));
 assert((await art.boundingBox()).height<=85);
 await page.evaluate(()=>{for(let i=0;i<22;i++){pockoraBubble('Fictional chat fixture question '+i,true,false);pockoraBubble('Fictional chat fixture reply '+i+' with enough content to test long conversations.',false,false)}});
 const latest=()=>log.evaluate(n=>n.scrollHeight-n.clientHeight-n.scrollTop);
 assert((await latest())<3);
 await log.evaluate(n=>n.scrollTop=0);
 await page.evaluate(()=>pockoraBubble('Background reply should not interrupt reading.',false,false));
 assert.equal(await log.evaluate(n=>n.scrollTop),0);
 await page.locator('#pockoraQuestion').fill('Grazie');
 await page.locator('#pockoraQuestion').press('Enter');
 assert((await latest())<3);

 const jump=page.locator('#pr88JumpLatest');
 assert(!(await jump.isVisible()));
 await log.evaluate(n=>{n.scrollTop=120});
 await jump.waitFor();
 const reading=await log.evaluate(n=>n.scrollTop);
 await page.evaluate(()=>{pockoraBubble('First late reply',false,false);pockoraBubble('Second late reply',false,false)});
 assert.equal(await log.evaluate(n=>n.scrollTop),reading);
 assert.match(await jump.innerText(),/Nuove risposte: 2/);
 await jump.focus();await page.keyboard.press('Enter');
 assert((await latest())<3);assert(!(await jump.isVisible()));
 assert(await log.evaluate(e=>document.activeElement===e));
 // Over the 60-message cap, an older retained bubble stays in the same position.
 await page.evaluate(()=>{for(let i=0;i<80;i++)pockoraBubble('Numbered fixture '+i+' '+(' sample text '.repeat(5)),true,false)});
 await log.evaluate(n=>n.scrollTop=460);
 const topVisible=()=>log.evaluate(n=>{const top=n.getBoundingClientRect().top,b=[...n.children].find(x=>x.getBoundingClientRect().bottom>top);return {text:b.innerText,dy:b.getBoundingClientRect().top-top}});
 const anchor=await topVisible();
 await page.evaluate(()=>pockoraBubble('New reply with buffer full',false,false));
 const after=await topVisible();assert.equal(after.text,anchor.text);assert(Math.abs(after.dy-anchor.dy)<=1);
 assert.match(await jump.innerText(),/Nuove risposte: 1/);
 await log.evaluate(n=>n.scrollTop=n.scrollHeight);
 await jump.waitFor({state:'hidden'});
 // A fresh reply while at the bottom must not increment the count.
 await page.evaluate(()=>pockoraBubble('One more visible reply',false,false));
 assert((await latest())<3);assert(!(await jump.isVisible()));
 // A fresh question opts back into latest without a separate tap.
 await log.evaluate(n=>n.scrollTop=0);await jump.waitFor();
 await page.locator('#pockoraQuestion').fill('Grazie');await page.locator('#pockoraQuestion').press('Enter');
 assert((await latest())<3);assert(!(await jump.isVisible()));
 const rect=await composer.boundingBox(),content=await page.locator('#screenContent').boundingBox();
 assert(rect.y<content.y+content.height && rect.y+rect.height<=content.y+content.height+10);
 await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
 assert(await subtitle.evaluate(e=>e.scrollWidth<=e.clientWidth));
 // Inspect the chat mascot only; newer builds also mount a call-dialog mascot.
 const rig=page.locator('#prChatMascot .pr88BuddyFrame');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>{$('poStudio').dataset.pr88Wave='yes';document.querySelector('#prChatMascot .pr88BuddyFrame').removeAttribute('data-pr88-wave-ready')});
 assert(await art.isVisible());
 assert(!(await rig.locator('.pr88WaveArt').isVisible()));
 const failed=await browser.newPage({viewport:{width:320,height:650},reducedMotion:'reduce',serviceWorkers:'block'});
 await failed.route('**/*',r=>r.request().url().startsWith(origin+'/')&&!r.request().url().endsWith('/companion-creator.js')?r.continue():r.abort());
 const seeds=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.includes('language')||k.includes('jurisdiction')||k.includes('legal-acceptance'))));
 await failed.addInitScript(values=>{for(const [k,v] of Object.entries(values))localStorage.setItem(k,v)},seeds);
 await failed.goto(origin+'/index.html');
 await failed.locator('#launchOverlay').waitFor({state:'hidden'});
 await failed.evaluate(()=>showScreen('pockora'));
 assert(await failed.locator('#prChatMascot .pr88StaticBuddy').evaluate(x=>x.complete&&x.naturalWidth===727&&x.getBoundingClientRect().width>0));
 console.log('PASS latest-reply control, unread count, keyboard focus, retained 60-row anchor, normal scroll and contrast.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
