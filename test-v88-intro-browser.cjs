const {chromium}=require('playwright'), assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const path=require('node:path');
(async()=>{
const port=18433, server=spawn('python3',['-m','http.server',port,'--bind','127.0.0.1'],{cwd:path.resolve(process.argv[2]),stdio:'ignore'});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
try{
await new Promise(r=>setTimeout(r,350));
const base='http://127.0.0.1:'+port;
const page=await browser.newPage({viewport:{width:393,height:852}});
await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
await page.goto(base);await page.waitForSelector('#launchOverlay:not([hidden])');
let poses=await page.evaluate(()=>{
const o=document.querySelector('#launchOverlay');const as=o.getAnimations({subtree:true});const wave=as.find(x=>x.animationName==='pr82WristWave');const base=as.find(x=>x.animationName==='pr82WristBase');
const fly=as.find(x=>x.animationName==='pr82Fly');const shield=as.find(x=>x.animationName==='pr82Shield');
if (!wave||!base||!fly||!shield) return null;
for(const x of as)if(x.animationName){x.pause();x.currentTime=2670;}
const motion=getComputedStyle(document.querySelector('.pr82LandPose'),'::after').transform;
const body=getComputedStyle(document.querySelector('#pr82LandMascot')).transform;
return {motion,body,fly:fly.effect.getKeyframes().length,shield:shield.effect.getKeyframes().length,art:document.querySelector('#pr82LandMascot').naturalWidth}
}); assert(poses);assert.notEqual(poses.motion,'none');assert.equal(poses.body,'none');assert.equal(poses.fly,9);assert.equal(poses.shield,6);assert.equal(poses.art,727);
await page.locator('#launchOverlay').press('Escape');await page.locator('#launchOverlay').waitFor({state:'hidden'});assert(await page.locator('#openingAudioTrack').evaluate(x=>x.paused));await page.close();
for(const reducedMotion of ['reduce','no-preference']){
 const x=await browser.newPage({viewport:{width:320,height:650},reducedMotion});
 await x.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await x.goto(base);const overlay=x.locator('#launchOverlay');assert.equal(await overlay.getAttribute('data-motion'),reducedMotion==='reduce'?'off':'on');
 if(reducedMotion==='reduce'){assert.equal(await x.locator('.pr82LandPose').evaluate(e=>getComputedStyle(e,'::after').animationName),'none');}
 await overlay.waitFor({state:'hidden',timeout:6000});
 assert(await x.locator('#openingAudioTrack').evaluate(n=>n.paused)); await x.close();
}
console.log('Intro Chromium: interpolated keyframe counts and independent wrist; 393px Escape, audio stop; 320px normal completion and reduced motion.');
}finally{await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
