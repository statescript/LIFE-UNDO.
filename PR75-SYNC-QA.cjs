const S=require('./sync-engine.js'),assert=require('node:assert/strict'),crypto=require('node:crypto').webcrypto,fs=require('node:fs'),path=require('node:path');
const item=(id,n)=>({id,name:id,amount:n}),base=(revision,items)=>({revision,items});
let pass=0;
function test(n,f){f();pass++;console.log('PASS',n)}
class Server{
 constructor(){this.db=new Map();this.mutations=new Map();this.approved=new Set(['A','B']);}
 get(u,k){if(!this.approved.has(u))return {allowed:false};const b=this.db.get(u+':'+k)||base(0,[]);return {allowed:true,protocol:S.PROTOCOL,kind:k,...structuredClone(b)};}
 put(u,k,rev,id,items){
  if(!this.approved.has(u))return {allowed:false};S.snapshot(k,items);
  const key=u+':'+k+':'+id,old=this.mutations.get(key),current=this.get(u,k);
  if(old){if(old.expected!==rev||S.canonical(old.items)!==S.canonical(items))return {allowed:false};return structuredClone(old.ack);}
  if(rev!==current.revision)return {...current,applied:false};
  const ack={allowed:true,protocol:S.PROTOCOL,kind:k,revision:rev+1,items:structuredClone(items),applied:true};
  this.db.set(u+':'+k,base(ack.revision,ack.items));this.mutations.set(key,{expected:rev,items:structuredClone(items),ack});return structuredClone(ack);
 }
}
test('all five dataset key formats are supported',()=>{
 for(const [kind,rows] of [['recovery',[item(123.5,1)]],['watchlist',[item('w-1',2)]],['billplan',[item('b-1',3)]],['budget',[{month:'2026-12',outflows:[]}]],['plan',[{id:'plan',value:{focus:'All'}}]]])S.snapshot(kind,rows);
 assert.throws(()=>S.snapshot('budget',[{month:'2026-13'}]));assert.throws(()=>S.snapshot('recovery',[item('dup',1),item('dup',2)]));assert.throws(()=>S.snapshot('plan',[{id:'other'}]));
});
test('initial pull and local-only push',()=>{const a=item('a',1),b=item('b',2);assert.equal(S.decide('recovery',base(0,[]),[],base(1,[a])).mode,'pull');const next=S.decide('recovery',base(1,[a]),[a,b],base(1,[a]));assert.equal(next.mode,'push');assert.equal(next.localChange,false)});
test('simultaneous disjoint edits merge without loss',()=>{const b=[item('a',1),item('b',2)],l=[item('a',3),item('b',2)],r=[item('a',1),item('b',4)];const d=S.decide('recovery',base(1,b),l,base(2,r));assert.equal(d.mode,'push');assert.ok(S.same('recovery',d.items,[item('a',3),item('b',4)]));});
test('same record conflict pauses without choosing winner',()=>{const d=S.decide('recovery',base(1,[item('a',1)]),[item('a',3)],base(2,[item('a',4)]));assert.equal(d.mode,'conflict');assert.equal(d.conflicts.length,1);assert.ok(!d.items)});
test('explicit resolution affects only conflicting records',()=>{const b=[item('a',1),item('b',2)],l=[item('a',3),item('b',5)],r=[item('a',4),item('b',2),item('c',9)];const d=S.decide('recovery',base(1,b),l,base(2,r),'remote');assert.ok(S.same('recovery',d.items,[item('a',4),item('b',5),item('c',9)]));});
test('remote deletion propagates; stale local unchanged record is not resurrected',()=>{const a=item('a',1),b=item('b',2);let d=S.decide('recovery',base(1,[a,b]),[a,b],base(2,[b]));assert.equal(d.mode,'pull');assert.ok(S.same('recovery',d.items,[b]));d=S.decide('recovery',base(1,[a,b]),[item('a',3),b],base(2,[b]));assert.equal(d.mode,'conflict');assert.equal(d.conflicts[0].remoteDeleted,true);});
test('wrong dataset, stale revision, invalid snapshot and too large fail closed',()=>{assert.throws(()=>S.validateRemote('billplan',{allowed:true,protocol:S.PROTOCOL,kind:'recovery',revision:1,items:[]}));assert.throws(()=>S.decide('recovery',base(2,[]),[],base(1,[])));assert.throws(()=>S.decide('recovery',base(2,[]),[],base(2,[item('a',1)])));assert.throws(()=>S.snapshot('recovery',[{id:'a',data:'x'.repeat(S.MAX_BYTES)}]));});
test('simulated server: same account sees web and phone updates; different account isolated',()=>{const srv=new Server();srv.put('A','budget',0,'001',[{month:'2026-12',income:10}]);assert.equal(srv.get('A','budget').items[0].income,10);assert.deepEqual(srv.get('B','budget').items,[]);srv.put('A','budget',1,'002',[{month:'2026-12',income:20}]);assert.equal(srv.get('A','budget').items[0].income,20);});
test('simulated server: duplicate mutation retry idempotent; stale write blocked',()=>{const srv=new Server(),a=[item('a',1)],b=[item('b',2)];const first=srv.put('A','recovery',0,'x',a);const retry=srv.put('A','recovery',0,'x',a);assert.equal(first.revision,retry.revision);assert.equal(srv.put('A','recovery',0,'x',b).allowed,false);assert.equal(srv.put('A','recovery',0,'y',b).applied,false);assert.equal(srv.get('A','recovery').revision,1)});
test('simulated server: revoke blocks reads and writes',()=>{const srv=new Server();srv.approved.delete('A');assert.equal(srv.get('A','budget').allowed,false);assert.equal(srv.put('A','budget',0,'x',[]).allowed,false);});
(async()=>{
 const a=[item('a',1)];assert.equal(await S.mutationId('recovery',2,a,crypto),await S.mutationId('recovery',2,a,crypto));assert.notEqual(await S.mutationId('recovery',3,a,crypto),await S.mutationId('recovery',2,a,crypto));console.log('PASS deterministic retry mutation IDs');pass++;
 const sql=fs.readFileSync(path.join(__dirname,'PR75-STAGING-ONLY-sync.sql'),'utf8'),config=fs.readFileSync(path.join(__dirname,'sync-config.js'),'utf8'),ui=fs.readFileSync(path.join(__dirname,'sync-ui.js'),'utf8');
 assert.match(config,/PR_SYNC_CONFIG=null/);assert.match(sql,/enabled boolean not null default false/);assert.match(sql,/pocketresolve_security\.can_use_cloud\(\)/);assert.match(sql,/for update/);assert.match(sql,/references auth.users\(id\) on delete cascade/);assert.match(sql,/revoke all on all tables/);assert.match(sql,/pr_sync_export_one/);assert.match(ui,/setInterval\(\(\)=>\{if\(active\(\)\)void run\(\)\},10000\)/);assert.match(ui,/Saved account cache is missing\. Automatic deletion is blocked/);console.log('PASS staging default, gate, rights endpoint and offline retry wiring (static)');pass++;
 console.log(pass+' sync engine/contract tests passed');
})().catch(e=>{console.error(e);process.exitCode=1});
