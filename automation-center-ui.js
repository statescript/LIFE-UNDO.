(function(){
'use strict';
const E=window.PRAutomation,$=id=>document.getElementById(id),ui=$('prAutoCenter'),toggle=$('prAutoPause'),list=$('prAutoResults'),status=$('prAutoStatus');
let rendered=null,draft=null;
const fmt=c=>money(c/100);
const eligible=()=>storageKey===guestKey&&legalAllowed()&&prRegionFeature('localPreview')&&!document.documentElement.hasAttribute('data-pr-pin-pending');
const active=()=>eligible()&&currentScreen==='money'&&!document.hidden;
const scope=()=>JSON.stringify([workspaceEpoch,guestKey,billKey,watchKey,budgetKey]);
const pref=()=>guestKey+':automation-center-paused-v1';
function paused(){try{return localStorage.getItem(pref())==='1'}catch{return true}}
function source(key,engine,errors,label){try{const raw=localStorage.getItem(key);return engine.normalize(raw===null?[]:JSON.parse(raw))}catch{errors.push(label);return []}}
function read(){
 const today=localDay(),errors=[],end=billEngine().shift(today,6);
 const bills=source(billKey,billEngine(),errors,'Bill Planner'),watch=source(watchKey,watchEngine(),errors,'Subscription Watchlist');
 const current=source(budgetKey,budgetEngine(),errors,'Monthly Budget').find(x=>x.month===today.slice(0,7));
 const data=E.review({today,end,bills,watch,budget:current?budgetEngine().summary(current):null});
 return {...data,today,end,errors,hasBudget:!!current};
}
function text(parent,tag,value){const x=document.createElement(tag);x.textContent=value;parent.append(x);return x}
function reset(){rendered=null;list.replaceChildren();status.textContent='';clearDraft();}
function clearDraft(){if(!draft)return;draft=null;clearBillForm();}
function refresh(force=false){
 if(!active()){if(!eligible())ui.hidden=true;if(rendered!==null){rendered=null;list.replaceChildren();status.textContent=''}return}
 ui.hidden=false;
 const p=paused();toggle.setAttribute('aria-pressed',String(p));toggle.textContent=p?'Resume daily checks':'Pause daily checks';
 if(p){rendered=null;list.replaceChildren();status.textContent='Daily checks are paused for this workspace on this device.';return}
 let s;try{s=read()}catch{rendered=null;list.replaceChildren();status.textContent='Daily checks are unavailable. No records changed.';return}
 const scopeAtRender=scope(),key=JSON.stringify([scopeAtRender,s]);if(!force&&rendered===key)return;
 rendered=key;list.replaceChildren();
 status.textContent='Through '+s.end+' · '+s.overdue+' past due · '+s.over.length+' budget '+(s.over.length===1?'category':'categories')+' over target.'+(s.errors.length?' Could not read: '+s.errors.join(', ')+'. Their results may be missing.':'');
 const group=(title,rows,empty,draw)=>{text(list,'h3',title);if(!rows.length){text(list,'p',empty);return}for(const row of rows.slice(0,10))draw(text(list,'p',''),row);if(rows.length>10)text(list,'small','Showing the first 10 of '+rows.length+'. Open the original tool to see all.')};
 group('Bills to review',s.open,'No open bills due in this period.',(p,x)=>{p.textContent=x.name+' · '+x.date+' · '+fmt(x.cents)+(x.date<s.today?' · Past due':'')});
 group('Subscription renewals',s.renewals,'No upcoming renewals with saved dates.',(p,x)=>{
  p.textContent=x.name+' · '+x.date+' · '+(x.cents===null?'Amount not entered':fmt(x.cents));
  if(x.draft&&!s.errors.includes('Bill Planner')){
   const button=text(p,'button','Review bill draft');button.type='button';button.className='secondary';button.onclick=()=>prepare(x,scopeAtRender);button.setAttribute('aria-label','Review bill draft for '+x.name);
  }else if(x.cents>0)p.append(document.createTextNode(' · Review in Watchlist or Bill Planner'));
 });
 group('Over budget this month',s.over,s.hasBudget?'No recorded spending exceeds a saved target.':'No budget is saved for this month.',(p,x)=>{p.textContent=x.label+' · '+fmt(x.cents)+' over target'});
}
function getDraft(id){const s=read();if(s.errors.includes('Bill Planner')||s.errors.includes('Subscription Watchlist'))return null;return s.renewals.find(x=>x.id===id&&x.draft)||null}
function same(a,b){return a&&b&&a.id===b.id&&a.name===b.name&&a.date===b.date&&a.cents===b.cents}
function prepare(x,expected){
 if(!active()||paused()||scope()!==expected)return;
 try{
  const fresh=getDraft(x.id);if(!same(fresh,x)){refresh(true);status.textContent='The renewal or planner changed. Review the current list first.';return}
  launchBill();if(currentScreen!=='billplan'||billBlocked)return;
  draft={item:x,scope:expected};$('billName').value=x.name;$('billType').value='bill';$('billDate').value=x.date;$('billAmount').value=(x.cents/100).toFixed(2);
  $('billFormTitle').textContent='Review a renewal draft';$('billStatus').textContent='Draft only. Verify the name, date and amount before saving the planned bill.';$('billName').focus();
 }catch{status.textContent='Could not prepare this draft. Nothing was saved.'}
}
$('billForm').addEventListener('submit',e=>{
 if(!draft)return;
 try{if(!eligible()||paused()||scope()!==draft.scope||!same(getDraft(draft.item.id),draft.item))throw Error()}catch{
  e.preventDefault();e.stopImmediatePropagation();clearDraft();$('billStatus').textContent='The renewal, planner, or workspace changed. Nothing was saved. Open Daily Money Check to review it again.';
 }
},true);
$('billCancelEdit').addEventListener('click',clearDraft);
toggle.onclick=()=>{if(!active())return;try{localStorage.setItem(pref(),paused()?'0':'1');refresh(true)}catch{status.textContent='Could not change the pause setting on this device.'}};
$('prAutoRefresh').onclick=()=>refresh(true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearDraft();rendered=null;list.replaceChildren()}else refresh()});
window.addEventListener('pagehide',reset);
window.addEventListener('focus',()=>refresh());
window.addEventListener('storage',e=>{if(e.key===null||[billKey,watchKey,budgetKey,pref()].includes(e.key))refresh()});
window.setInterval(refresh,60000);
window.PRAutomationUI=Object.freeze({refresh,reset,clearDraft,forgetDraft:()=>{draft=null}});
refresh();
})();
