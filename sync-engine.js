/* PocketResolve V75 shared sync protocol. Fictional-data staging only.
   The engine never reads credentials, localStorage, or network itself. */
(function(root){
'use strict';
const kinds=Object.freeze(['recovery','watchlist','billplan','budget','plan']);
const MAX_BYTES=1200000,MAX_RECORDS=5000,PROTOCOL='pr-sync-v1';
function canonical(value){
 if(value===null||typeof value==='boolean'||typeof value==='string')return JSON.stringify(value);
 if(typeof value==='number'&&Number.isFinite(value))return JSON.stringify(value);
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
 throw Error('Unsupported record value');
}
function key(kind,item){
 if(!kinds.includes(kind)||!item||typeof item!=='object'||Array.isArray(item))throw Error('Invalid dataset record');
 const id=kind==='budget'?item.month:item.id;
 if(kind==='budget'){if(typeof id!=='string'||!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(id))throw Error('Invalid budget month');}
 else if(kind==='plan'){if(id!=='plan')throw Error('Invalid plan key');}
 else if(!(typeof id==='string'&&/^[a-zA-Z0-9_.-]{1,120}$/.test(id))&&!(kind==='recovery'&&typeof id==='number'&&Number.isFinite(id)))throw Error('Invalid record ID');
 return String(id);
}
function snapshot(kind,items){
 if(!kinds.includes(kind)||!Array.isArray(items)||items.length>MAX_RECORDS||(kind==='plan'&&items.length>1))throw Error('Unsupported dataset or size');
 const m=new Map();
 for(const item of items){const id=key(kind,item);if(m.has(id))throw Error('Duplicate record ID');m.set(id,item);}
 const raw=JSON.stringify(items);if(new TextEncoder().encode(raw).byteLength>MAX_BYTES)throw Error('Dataset exceeds staging sync size limit; keep a private backup.');
 canonical(items);return {items:JSON.parse(raw),map:m};
}
function equal(a,b){if(a===undefined||b===undefined)return a===b;return canonical(a)===canonical(b);}
function same(kind,a,b){
 const am=snapshot(kind,a).map,bm=snapshot(kind,b).map;
 if(am.size!==bm.size)return false;
 return [...am].every(([k,v])=>bm.has(k)&&equal(v,bm.get(k)));
}
function validateRemote(kind,value){
 if(!value||value.protocol!==PROTOCOL||value.allowed!==true||value.kind!==kind||!Number.isSafeInteger(value.revision)||value.revision<0)throw Error('Sync response could not be verified');
 return {revision:value.revision,items:snapshot(kind,value.items).items};
}
function reconcile(kind,base,local,remote,resolution=null){
 const b=snapshot(kind,base).map,l=snapshot(kind,local).map,r=snapshot(kind,remote).map;
 const keys=new Set([...r.keys(),...l.keys(),...b.keys()]),items=[],conflicts=[];
 for(const id of keys){
  const before=b.get(id),left=l.get(id),right=r.get(id);let selected;
  if(equal(left,right)) selected=left;
  else if(equal(left,before)) selected=right;
  else if(equal(right,before)) selected=left;
  else{
   conflicts.push({id,localDeleted:left===undefined,remoteDeleted:right===undefined});
   if(resolution==='local')selected=left;else if(resolution==='remote')selected=right;else continue;
  }
  if(selected!==undefined)items.push(selected);
 }
 if(conflicts.length&&!['local','remote'].includes(resolution))return {items:null,conflicts};
 return {items:snapshot(kind,items).items,conflicts};
}
function decide(kind,base,local,remote,resolution=null){
 if(!base||!Number.isSafeInteger(base.revision)||base.revision<0)throw Error('Missing verified baseline');
 if(remote.revision<base.revision)throw Error('Server revision moved backward; keep local copies and contact support.');
 if(remote.revision===base.revision&&!same(kind,base.items,remote.items))throw Error('Server baseline changed unexpectedly');
 const m=reconcile(kind,base.items,local,remote.items,resolution);
 if(m.items===null)return {mode:'conflict',conflicts:m.conflicts,revision:remote.revision};
 return {mode:same(kind,m.items,remote.items)?'pull':'push',items:m.items,revision:remote.revision,conflicts:m.conflicts,localChange:!same(kind,m.items,local)};
}
async function mutationId(kind,revision,items,cryptoApi){
 const stable=snapshot(kind,items).items;
 const raw=await cryptoApi.subtle.digest('SHA-256',new TextEncoder().encode(canonical([PROTOCOL,kind,revision,stable])));
 const h=Array.from(new Uint8Array(raw).slice(0,16),x=>x.toString(16).padStart(2,'0')).join('');
 return h.slice(0,8)+'-'+h.slice(8,12)+'-4'+h.slice(13,16)+'-a'+h.slice(17,20)+'-'+h.slice(20,32);
}
const api=Object.freeze({PROTOCOL,kinds,MAX_BYTES,MAX_RECORDS,canonical,key,snapshot,same,validateRemote,reconcile,decide,mutationId});
if(typeof module==='object'&&module.exports)module.exports=api;else root.PRSync=api;
})(typeof globalThis!=='undefined'?globalThis:this);
