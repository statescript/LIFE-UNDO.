(function(root){
'use strict';
const MAX=1000000000,LIMIT=60,LEDGER_LIMIT=500,DAY=86400000;
const fail=()=>{throw Error('Invalid savings plan or amount.')};
const date=s=>typeof s==='string'&&/^20\d{2}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const id=s=>typeof s==='string'&&/^[a-z0-9-]{1,80}$/.test(s);
const amount=(v,zero=false)=>Number.isSafeInteger(v)&&v>=(zero?0:1)&&v<=MAX;
function cents(s,zero=false){if(typeof s!=='string'||!/^\d{1,8}(?:\.\d{1,2})?$/.test(s))fail();const v=Math.round(Number(s)*100);if(!amount(v,zero))fail();return v}
function normalize(data){
 if(!data||data.schema!==1||!Array.isArray(data.goals)||data.goals.length>LIMIT)fail();
 const ids=new Set();
 return {schema:1,goals:data.goals.map(g=>{
  if(!g||!id(g.id)||ids.has(g.id)||typeof g.name!=='string'||!g.name.trim()||g.name.length>60||/[\x00-\x1f]/.test(g.name)||!amount(g.target)||!date(g.due)||!date(g.created)||g.due<g.created||typeof g.remind!=='boolean'||!Array.isArray(g.ledger)||g.ledger.length>LEDGER_LIMIT)fail();
  ids.add(g.id);const li=new Set();let balance=0;
  const ledger=g.ledger.map(x=>{if(!x||!id(x.id)||li.has(x.id)||!date(x.date)||x.date<g.created||!['deposit','withdrawal'].includes(x.kind)||!amount(x.cents))fail();li.add(x.id);balance+=x.kind==='deposit'?x.cents:-x.cents;if(!amount(balance,true))fail();return {id:x.id,date:x.date,kind:x.kind,cents:x.cents}});
  return {id:g.id,name:g.name.trim(),target:g.target,due:g.due,created:g.created,remind:g.remind,ledger};
 })};
}
function summary(g,today){if(!date(today))fail();const saved=g.ledger.reduce((s,x)=>s+(x.kind==='deposit'?x.cents:-x.cents),0),remaining=Math.max(0,g.target-saved),days=Math.ceil((Date.parse(g.due)-Date.parse(today))/DAY),weeks=Math.max(1,Math.ceil(days/7)),fortnights=Math.max(1,Math.ceil(days/14));return {saved,remaining,percent:Math.min(100,Math.floor(100*saved/g.target)),days,weekly:Math.ceil(remaining/weeks),biweekly:Math.ceil(remaining/fortnights)}}
function forecast({cash,income,reserve,extra,through,today,bills,available}){
 if(![cash,income,reserve,extra].every(x=>amount(x,true))||!date(through)||!date(today)||through<today||Date.parse(through)-Date.parse(today)>90*DAY||available!==true||!Array.isArray(bills))fail();
 // Ignore completed entries, optional expenses and entered expected income. User types income once.
 const due=bills.filter(x=>x.type==='bill'&&!x.done&&x.date<=through);
 if(!due.every(x=>amount(x.cents)&&date(x.date)))fail();
 const total=due.reduce((s,x)=>s+x.cents,0),optional=bills.filter(x=>x.type==='optional'&&!x.done&&x.date<=through).reduce((s,x)=>s+x.cents,0);
 if(!Number.isSafeInteger(total)||!Number.isSafeInteger(optional)||optional<0)fail();
 return {total,optional,count:due.length,overdue:due.filter(x=>x.date<today).length,beforePay:cash-total-extra,afterPay:cash-total-extra+income,afterReserve:cash-total-extra+income-reserve};
}
const api=Object.freeze({normalize,summary,forecast,date,cents,LIMIT,LEDGER_LIMIT,MAX});if(typeof module==='object'&&module.exports)module.exports=api;else root.PRGoalEngine=api;
})(typeof globalThis==='undefined'?this:globalThis);
