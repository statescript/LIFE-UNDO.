(function(){
'use strict';
const $=id=>document.getElementById(id),dialog=$('prCalcDialog'),input=$('prCalcInput'),res=$('prCalcResult'),status=$('prCalcStatus'),copy=$('prCalcCopy');
let committed=null,justSolved=false,invoker=null,epoch=0;
const active=()=>dialog.open&&legalAllowed()&&prRegionFeature('localPreview')&&!document.documentElement.hasAttribute('data-pr-pin-pending')&&!document.hidden;
function invalidate(){epoch++;committed=null;justSolved=false;copy.disabled=true;status.textContent='';res.textContent='0'}
function clear(){input.value='';invalidate()}
function close(){if(dialog.open){dialog.close();clear()}}
function open(e){
 if(!legalAllowed()||!prRegionFeature('localPreview')||document.documentElement.hasAttribute('data-pr-pin-pending')||typeof dialog.showModal!=='function')return;
 clear();invoker=e.currentTarget;closeNavDrawer();dialog.showModal();input.focus();
}
for(const button of document.querySelectorAll('[data-calculator-open]'))button.onclick=open;
$('prCalcClose').onclick=close;
dialog.addEventListener('close',()=>{clear();if(invoker&&!invoker.closest('[hidden]'))invoker.focus();invoker=null});
input.addEventListener('input',invalidate);
$('prCalcKeys').addEventListener('click',e=>{
 const k=e.target.closest('[data-calc]')?.dataset.calc;if(!k||!active())return;
 if(k==='clear'){clear();return}
 let start=input.selectionStart??input.value.length,end=input.selectionEnd??start;
 if(justSolved&&k!=='erase'){
  if(/^[0-9.(]$/.test(k)){input.value='';start=end=0}
  else{input.value=committed;start=end=input.value.length}
 }
 if(k==='erase'){input.setRangeText('',start===end?Math.max(start-1,0):start,end,'end')}
 else if(input.value.length-end+start+k.length<=96){input.setRangeText(k,start,end,'end')}
 invalidate();
});
$('prCalcForm').addEventListener('submit',e=>{e.preventDefault();if(!active())return;invalidate();try{
 const r=window.PRCalcEngine.calculate(input.value);res.textContent=r.value;committed=r.value;justSolved=true;copy.disabled=false;status.textContent=r.rounded?'Rounded to 10 decimal places.':'';
 }catch(err){res.textContent='—';status.textContent=err.message}});
copy.onclick=async()=>{
 if(!active()||committed===null)return;const token=epoch;
 try{await navigator.clipboard.writeText(committed);if(active()&&token===epoch)status.textContent='Result copied.'}
 catch{if(active()&&token===epoch)status.textContent='Copy isn’t available. Select the result to copy it manually.'}
};
window.addEventListener('pagehide',close);document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
window.PRCalc=Object.freeze({close});
})();
