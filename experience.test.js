const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../experience.js'),'utf8');
function setup(seed={},opts={}){
 const state=new Map(Object.entries(seed)),elements={},timers=new Map(),layers=[],radios=[],docEvents={},winEvents={};
 let seq=0,plays=0,pauses=0,clock=1234567,policy=opts.policy||'allow',blobCount=0,revokeCount=0;
 class E{
  constructor(id){this.id=id;this.hidden=false;this.dataset={};this.attrs={};this.events={};this.value='';this.muted=false;this.defaultMuted=false;this.inert=false;this.textContent='';this.isConnected=true;this.label={classList:{toggle:(k,v)=>{this.selected=v}}}}
  addEventListener(k,fn){this.events[k]=fn}
  setAttribute(k,v){this.attrs[k]=v}
  removeAttribute(k){delete this.attrs[k];if(k==='src')this.src=''}
  emit(k,e={}){return this.events[k]?.(e)}
  focus(){doc.activeElement=this}
  play(){plays++;if(policy==='block'){const e=Error('Autoplay blocked');e.name='NotAllowedError';return Promise.reject(e)}if(policy==='missing'&&!String(this.src).startsWith('blob:')){const e=Error('Source missing');e.name='NotSupportedError';return Promise.reject(e)}return Promise.resolve()}
  pause(){pauses++}
  load(){}
  closest(s){return s==='label'?this.label:null}
 }
 for(const id of ['launchOverlay','launchVideo','launchStill','launchStart','launchStatus','launchEmbeddedVideo','themeStatus'])elements[id]=new E(id);
 elements.launchOverlay.hidden=true;elements.launchEmbeddedVideo.textContent='AAECAw==';
 for(const id of ['header','main','nav'])layers.push(new E(id));
 for(const name of ['midnight','aurora','electric']){const e=new E(name);e.value=name;radios.push(e)}
 const home=new E('home'),meta=new E('meta'),root=new E('root'),body=new E('body');
 const doc={body,documentElement:root,activeElement:body,hidden:!!opts.initialHidden,getElementById:k=>elements[k],querySelector:s=>({'header':layers[0],'main':layers[1],'nav':layers[2],'meta[name="theme-color"]':meta,'nav [data-go="home"]':home})[s]||null,querySelectorAll:()=>radios,addEventListener:(n,f)=>docEvents[n]=f};
 const ctx={document:doc,localStorage:{getItem:k=>state.get(k)||null,setItem:(k,v)=>{if(opts.storageBlocked)throw Error('storage blocked');state.set(k,v)}},Date:{now:()=>clock},matchMedia:()=>({matches:!!opts.reduced}),setTimeout:(f,ms)=>{timers.set(++seq,{f,ms});return seq},clearTimeout:k=>timers.delete(k),addEventListener:(n,f)=>winEvents[n]=f,atob:s=>Buffer.from(s,'base64').toString('binary'),Uint8Array,Blob,URL:{createObjectURL:()=>{blobCount++;return 'blob:test'},revokeObjectURL:()=>revokeCount++}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(src,ctx);
 function choose(i){radios.forEach((r,k)=>r.checked=i===k);radios[i].emit('change')}
 function visibility(hidden){doc.hidden=hidden;clock+=1000;docEvents.visibilitychange()}
 return {state,e:elements,layers,radios,doc,meta,root,plays:()=>plays,pauses:()=>pauses,timers,choose,visibility,docEvents,winEvents,setPolicy:p=>policy,blobCount:()=>blobCount,revokeCount:()=>revokeCount,runTimers:()=>{const x=[...timers.values()];timers.clear();x.forEach(t=>t.f())}};
}
const tick=()=>Promise.resolve();
(async()=>{
 // Old "off" setting and "already seen" flags no longer suppress playback.
 const a=setup({'lifeundo-ui-v1':JSON.stringify({theme:'midnight',intro:'off'}),'lifeundo-intro-seen-v19':'1'});
 assert.equal(a.e.launchOverlay.hidden,false);assert.equal(a.e.launchVideo.muted,false);assert.equal(a.plays(),1);
 assert.ok(a.layers.every(x=>x.inert));a.e.launchVideo.emit('playing');assert.equal(a.e.launchStart.hidden,true);a.e.launchVideo.emit('ended');assert.equal(a.e.launchOverlay.hidden,true);assert.ok(a.layers.every(x=>!x.inert));
 a.choose(1);assert.equal(a.root.attrs['data-theme'],'aurora');assert.equal(a.radios[1].checked,true);assert.equal(a.radios[1].selected,true);assert.match(a.e.themeStatus.textContent,/Aurora Violet/);assert.deepEqual(JSON.parse(a.state.get('lifeundo-ui-v1')),{theme:'aurora'});
 const b=setup(Object.fromEntries(a.state));assert.equal(b.root.attrs['data-theme'],'aurora');assert.equal(b.e.launchOverlay.hidden,false);assert.equal(b.plays(),1);
 b.e.launchVideo.emit('playing');b.e.launchVideo.emit('ended');b.choose(2);assert.equal(b.root.attrs['data-theme'],'electric');b.choose(0);assert.equal(b.root.attrs['data-theme'],'midnight');
 // Foreground return always triggers again, but file picker does not.
 b.visibility(true);b.visibility(false);assert.equal(b.plays(),2);b.e.launchVideo.emit('playing');b.e.launchVideo.emit('ended');b.docEvents.click({target:{closest:s=>s==='input[type="file"]'?{}:null}});b.visibility(true);b.visibility(false);assert.equal(b.plays(),2);
 const c=setup({}, {policy:'block'});await tick();await tick();assert.equal(c.e.launchStart.hidden,false);assert.match(c.e.launchStatus.textContent,/Tap to start/);assert.equal(c.e.launchVideo.muted,false);
 c.setPolicy('allow');c.e.launchStart.emit('click');assert.equal(c.plays(),2);assert.equal(c.e.launchVideo.muted,false);c.e.launchVideo.emit('playing');c.e.launchVideo.emit('ended');assert.equal(c.e.launchOverlay.hidden,true);
 const m=setup({}, {policy:'missing'});await tick();await tick();assert.equal(m.blobCount(),1);assert.equal(m.e.launchVideo.src,'blob:test');assert.equal(m.plays(),2);m.e.launchVideo.emit('playing');m.e.launchVideo.emit('ended');assert.equal(m.revokeCount(),1);
 const r=setup({}, {reduced:true});assert.equal(r.plays(),0);assert.equal(r.e.launchStill.hidden,false);r.runTimers();assert.equal(r.e.launchOverlay.hidden,true);
 const d=setup({}, {policy:'block'});await tick();await tick();d.e.launchStart.emit('click');await tick();await tick();assert.equal(d.e.launchVideo.hidden,true);d.runTimers();assert.equal(d.e.launchOverlay.hidden,true);
 const f=setup({}, {storageBlocked:true});f.e.launchVideo.emit('playing');f.e.launchVideo.emit('ended');f.choose(1);assert.equal(f.root.attrs['data-theme'],'aurora');assert.match(f.e.themeStatus.textContent,/this session/);
 const h=setup({}, {initialHidden:true});assert.equal(h.plays(),0);h.visibility(false);assert.equal(h.plays(),1);
 console.log('PASS: old intro preferences ignored; each load & foreground; file-picker bypass; unmuted playback request; iOS-style tap gate; automatic end; embedded MP4 fallback; all 3 native themes and restored storage; reduced motion and failure release');
})().catch(e=>{console.error(e);process.exit(1)});
