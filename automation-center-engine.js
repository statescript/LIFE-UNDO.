(function(root){
'use strict';
const states=new Set(['active','review','requested']);
const nameKey=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
function matches(a,b){return a.date===b.date&&(nameKey(a.name)===nameKey(b.name)||(a.cents!==null&&b.cents!==null&&a.cents===b.cents))}
function review({today,end,bills,watch,budget}) {
 const open=bills.filter(x=>x.type==='bill'&&!x.done&&x.date<=end).sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name));
 const known=watch.filter(x=>x.kind==='Subscription'&&states.has(x.action.state)&&x.date&&x.date>=today&&x.date<=end).sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name));
 const renewals=known.map(x=>({...x,draft:x.cents>0&&!bills.some(y=>y.type==='bill'&&matches(x,y))&&!known.some(y=>y.id!==x.id&&matches(x,y))}));
 const over=(budget?.rows||[]).filter(x=>x.key!=='savings'&&x.target!==null&&x.remaining<0).map(x=>({label:x.label,cents:-x.remaining})).sort((a,b)=>b.cents-a.cents);
 return {open,renewals,over,overdue:open.filter(x=>x.date<today).length};
}
const api=Object.freeze({review}); if(typeof module==='object'&&module.exports)module.exports=api; else root.PRAutomation=api;
})(typeof globalThis!=='undefined'?globalThis:this);
