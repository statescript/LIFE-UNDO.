/* Actual sync-ui.js against a fake authorized staging service and two isolated
   simulated browser origins. No live authentication, Postgres or financial data. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto').webcrypto,S=require('./sync-engine.js');
const ui=fs.readFileSync(path.join(__dirname,'sync-ui.js'),'utf8'),A='11111111-1111-4111-a111-111111111111',B='22222222-2222-4222-a222-222222222222';
const server=new Map(),mutations=new Map(),approved=new Set([A,B]),requests=[];
const ready={protocol:S.PROTOCOL,staging_only:true,enabled:true,regional_version:'NY-preview-2026.12.17-1',regional_sha:'a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc',sync_version:'PR-sync-staging-2026.12.17-1',sync_sha:'0dd88c8147694164cfb5d027ff6cf674990b6e352d8d5f99c48e06868e704035'};
const respond=v=>({ok:true,status:200,headers:{get:()=>null},text:async()=>JSON.stringify(v)});
function emulate(label){
 const nodes=new Map(),store=new Map(),events={},docEvents={};let online=true;
 function $(id){if(!nodes.has(id))nodes.set(id,{hidden:false,value:'',checked:false,textContent:'',checkValidity:()=>true});return nodes.get(id)}
 const ls={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
 const origin='https://'+label+'.test',win={PRSync:S,PR_SYNC_CONFIG:{projectUrl:'https://staging-test.supabase.co',publishableKey:'sb_publishable_fictional',stagingOrigins:[origin]},isSecureContext:true,prCloudAuthenticated:()=>false,addEventListener:(k,f)=>events[k]=f};
 const ctx={window:win,document:{hidden:false,documentElement:{hasAttribute:()=>false},addEventListener:(k,f)=>docEvents[k]=f},location:{origin},localStorage:ls,documentURL:origin,guestKey:'guest',watchKey:'watch',billKey:'bill',budgetKey:'budget',planKey:'plan',weeklyReviewKey:'weekly',consentReceiptKey:'consent',currentScreen:'settings',busy:false,guestStorageError:false,entries:[],legalKey:'legal',prRegionKey:'region',legalAllowed:()=>true,prRegionFeature:()=>true,prRegionGet:()=>({subdivision:'US-NY'}),workspaceState:()=>{},normalizeRecords:x=>structuredClone(x),watchEngine:()=>({normalize:x=>structuredClone(x)}),billEngine:()=>({normalize:x=>structuredClone(x)}),budgetEngine:()=>({normalize:x=>structuredClone(x)}),planEngine:()=>({preferences:x=>structuredClone(x)}),render:()=>{},resetPlanWorkspace:()=>{},confirm:()=>true,URL,crypto,TextEncoder,AbortController,setTimeout,clearTimeout,setInterval:()=>1,atob};
 win.document=ctx.document;ctx.document.getElementById=$;
 ctx.readGuest=()=>{ctx.entries=JSON.parse(ls.getItem(ctx.guestKey)||'[]')};
 ctx.switchWorkspace=()=>ctx.readGuest();
 ctx.fetch=async(url,opt)=>{
  if(!online)throw Error('offline');const endpoint=url.split('/').at(-1),body=JSON.parse(opt.body||'{}'),id=opt.headers.Authorization?.slice(7);requests.push([label,endpoint,id]);
  if(url.includes('/token?grant_type=password')){const uid=body.email==='a@example.test'?A:B;return respond({access_token:uid,refresh_token:'test-refresh',user:{id:uid}});}
  if(endpoint==='pr_sync_ready')return respond(ready);
  if(endpoint==='pr_sync_status'||endpoint==='pr_sync_accept')return respond({protocol:S.PROTOCOL,allowed:approved.has(id),eligible:approved.has(id),accepted:approved.has(id)});
  if(endpoint==='logout')return respond({});
  if(!approved.has(id))return respond({allowed:false});
  const key=id+':'+body.p_kind,w=server.get(key)||{revision:0,items:[]};
  const out={protocol:S.PROTOCOL,allowed:true,kind:body.p_kind,...w};
  if(endpoint==='pr_sync_get')return respond(out);
  if(endpoint==='pr_sync_put'){
   const mkey=key+':'+body.p_mutation_id,old=mutations.get(mkey);if(old)return respond(old);
   if(body.p_expected_revision!==w.revision)return respond({...out,applied:false});
   const next={revision:w.revision+1,items:structuredClone(body.p_items)};server.set(key,next);
   const ack={...out,...next,applied:true};mutations.set(mkey,ack);return respond(ack);
  }
  throw Error('unexpected request '+url);
 };
 store.set('guest',JSON.stringify([{id:'guest-only',name:label}]));ctx.readGuest();
 vm.createContext(ctx);vm.runInContext(ui,ctx);
 const wait=async pred=>{for(let i=0;i<100;i++){if(pred())return;await new Promise(r=>setImmediate(r));}throw Error('timed out: '+$('prSyncStatus').textContent)};
 const connect=async email=>{$('prSyncEmail').value=email;$('prSyncPassword').value='fictional-password';$('prSyncConsent').checked=true;await $('prSyncCheckReady').onclick();$('prSyncForm').onsubmit({preventDefault(){}});await wait(()=>win.prSyncActive());await wait(()=>$('prSyncStatus').textContent.includes('synchronized'));};
 function edit(kind,items){const key=kind==='recovery'?ctx.guestKey:kind==='watchlist'?ctx.watchKey:kind==='billplan'?ctx.billKey:ctx.budgetKey;ls.setItem(key,JSON.stringify(items));if(kind==='recovery')ctx.readGuest();}
 function read(kind){const key=kind==='recovery'?ctx.guestKey:kind==='watchlist'?ctx.watchKey:kind==='billplan'?ctx.billKey:ctx.budgetKey;return JSON.parse(ls.getItem(key)||'[]')}
 return {connect,read,edit,wait,$,win,ls,ctx,go:()=> $('prSyncNow').onclick(),setOnline:v=>online=v};
}
const rec=(id,n)=>({id,name:id,amount:n});
(async()=>{
 const phone=emulate('phone'),web=emulate('web'),foreign=emulate('foreign');
 await phone.connect('a@example.test');await web.connect('a@example.test');await foreign.connect('b@example.test');
 assert.equal(phone.ctx.guestKey,'pocketresolve-sync-v1:'+A+':recovery');assert.deepEqual(phone.read('recovery'),[]);assert.equal(JSON.parse(phone.ls.getItem('guest'))[0].id,'guest-only');
 console.log('PASS same-account staging sign-in scopes device storage; guest records not imported');
 phone.edit('recovery',[rec('case',1)]);await phone.go();await web.go();assert.deepEqual(web.read('recovery'),[rec('case',1)]);assert.deepEqual(foreign.read('recovery'),[]);
 console.log('PASS actual UI transport phone upload, web pull, other account isolation');
 web.edit('budget',[{month:'2026-12',plannedIncome:100}]);await web.go();await phone.go();assert.deepEqual(phone.read('budget'),[{month:'2026-12',plannedIncome:100}]);
 console.log('PASS web budget edit appears in phone account workspace');
 phone.setOnline(false);phone.edit('recovery',[rec('case',1),rec('phone-only',2)]);await phone.go();assert.match(phone.$('prSyncStatus').textContent,/pending/i);
 web.edit('recovery',[rec('case',3)]);await web.go();phone.setOnline(true);await phone.go();await web.go();assert.ok(S.same('recovery',web.read('recovery'),[rec('case',3),rec('phone-only',2)]));assert.ok(S.same('recovery',phone.read('recovery'),web.read('recovery')));
 console.log('PASS offline edits survive and disjoint device changes merge');
 phone.edit('recovery',[rec('case',7),rec('phone-only',2)]);web.edit('recovery',[rec('case',8),rec('phone-only',2)]);await web.go();await phone.go();assert.equal(phone.$('prSyncConflict').hidden,false);assert.equal(phone.read('recovery')[0].amount,7);phone.$('prSyncUseWeb').onclick();await phone.wait(()=>phone.$('prSyncStatus').textContent.includes('synchronized'));assert.equal(phone.read('recovery').find(x=>x.id==='case').amount,8);
 console.log('PASS overlapping edit waits for explicit conflict choice');
 approved.delete(A);await phone.go();assert.equal(phone.win.prSyncActive(),false);assert.equal(phone.ctx.guestKey,'guest');assert.equal(phone.read('recovery')[0].id,'guest-only');
 console.log('PASS revocation disconnects and restores guest workspace without upload');
 console.log('6 simulated sync UI integration checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
