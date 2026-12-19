(() => {
 'use strict';
 const $=id=>document.getElementById(id),root=$('prMoneyLeft'),form=$('prMoneyLeftForm');
 if(!root||!form)return;
 const cash=$('prMoneyLeftCash'),extra=$('prMoneyLeftExtra'),status=$('prMoneyLeftStatus'),result=$('prMoneyLeftResult');
 const unit=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
 let snapshot=null;
 function clean(input){
  const s=input.value.trim();
  const p=/^(\d{1,8})(?:[.,](\d{1,2}))?$/.exec(s);
  if(!p)return null;
  const cents=Number(p[1])*100+Number((p[2]||'').padEnd(2,'0'));
  return Number.isSafeInteger(cents)&&cents<=1_000_000_000?cents:null;
 }
 function discard(){
  result.hidden=true;$('prMoneyLeftParts').textContent='';$('prMoneyLeftAmount').textContent='';status.textContent='';
  cash.removeAttribute('aria-invalid');extra.removeAttribute('aria-invalid');
 }
 function clear(){form.reset();discard()}
 function update(r){
  discard();
  const total=r&&Math.round(r.billTotal*100);
  snapshot=r&&Number.isSafeInteger(total)&&total>=0?{total,end:r.end,count:r.past.concat(r.upcoming).filter(x=>x.source==='bill'&&x.kind==='bill').length}:null;
  root.hidden=!snapshot;
  $('prMoneyLeftRange').textContent=snapshot?'Through '+snapshot.end+' · '+snapshot.count+' uncompleted Bill Planner bill(s).':'';
 }
 const fmt=cents=>unit.format(cents/100);
 form.addEventListener('input',discard);
 form.addEventListener('submit',e=>{
  e.preventDefault();discard();
  if(!snapshot||root.hidden||currentScreen!=='weekly'||storageKey!==guestKey||!legalAllowed()||guestStorageError||document.documentElement.hasAttribute('data-pr-pin-pending'))return;
  const available=clean(cash),other=clean(extra);
  if(available===null||other===null){
   const fields=[...(available===null?[cash]:[]),...(other===null?[extra]:[])];
   for(const field of fields)field.setAttribute('aria-invalid','true');
   status.textContent='Enter both amounts in dollars and cents. Use 0 only if it applies.';fields[0].focus();return;
  }
  const after=available-snapshot.total-other;
  $('prMoneyLeftParts').textContent=fmt(available)+' cash − '+fmt(snapshot.total)+' listed bills − '+fmt(other)+' other costs and cushion.';
  const summary=after<0?'Estimated shortfall: '+fmt(-after):'Estimated remaining: '+fmt(after);
  $('prMoneyLeftAmount').textContent=summary;result.hidden=false;status.textContent=summary;
 });
 $('prMoneyLeftReset').addEventListener('click',()=>{clear();cash.focus()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 window.addEventListener('pagehide',clear);
 window.PRMoneyLeft=Object.freeze({update,clear});
})();
