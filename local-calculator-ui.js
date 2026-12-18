(function(){
'use strict';
const $=id=>document.getElementById(id),dialog=$('prCalcDialog'),input=$('prCalcInput'),res=$('prCalcResult'),status=$('prCalcStatus'),copy=$('prCalcCopy');
let committed=null,justSolved=false,invoker=null,epoch=0;
const active=()=>dialog.open&&legalAllowed()&&prRegionFeature('localPreview')&&!document.documentElement.hasAttribute('data-pr-pin-pending')&&!document.hidden;
const persist=()=>{if(window.PR79?.scope()&&active())window.PR79.write('calc-draft',input.value.slice(0,96))};
function invalidate(){epoch++;committed=null;justSolved=false;copy.disabled=true;status.textContent='';res.textContent='0'}
function clear(){input.value='';invalidate();persist()}
function refreshHistory(){const host=$('pr79HistoryList');host.replaceChildren();const rows=window.PR79?.readCalc()||[];if(!rows.length){const p=document.createElement('p');p.textContent=window.PR79?.t('noHistory')||'No saved calculations.';host.append(p)}
 for(const row of rows){const b=document.createElement('button');b.type='button';b.className='secondary';const expression=document.createElement('small'),out=document.createElement('strong');expression.textContent=row.expression;out.textContent=row.result;b.append(expression,out);b.onclick=()=>{if(!active())return;input.value=row.expression;invalidate();res.textContent=row.result;committed=row.result;copy.disabled=false;justSolved=true;persist()};host.append(b)}
 $('pr79CalcEraseHistory').disabled=!rows.length;
}
function close(){if(dialog.open){persist();dialog.close();input.value='';invalidate()}}
function open(e){
 if(!legalAllowed()||!prRegionFeature('localPreview')||document.documentElement.hasAttribute('data-pr-pin-pending')||typeof dialog.showModal!=='function')return;
 input.value='';invalidate();const saved=window.PR79?.read('calc-draft','');if(typeof saved==='string'&&saved.length<=96)input.value=saved;
 invoker=e.currentTarget;closeNavDrawer();dialog.showModal();refreshHistory();input.focus();
}
for(const button of document.querySelectorAll('[data-calculator-open]'))button.onclick=open;
$('prCalcClose').onclick=close;
dialog.addEventListener('close',()=>{input.value='';invalidate();if(invoker&&!invoker.closest('[hidden]'))invoker.focus();invoker=null});
input.addEventListener('input',()=>{invalidate();persist()});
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
 invalidate();persist();
});
function solve(){if(!active())return;invalidate();try{
 const r=window.PRCalcEngine.calculate(input.value);res.textContent=r.value;committed=r.value;justSolved=true;copy.disabled=false;const saved=window.PR79?.saveCalc(input.value,r.value);persist();refreshHistory();
 status.textContent=(r.rounded?'Rounded to 10 decimal places. ':'')+(saved?'Saved to history on this device.':'Result not saved.');
 }catch(err){res.textContent='—';status.textContent=err.message}}
$('prCalcForm').addEventListener('submit',e=>{e.preventDefault();solve()});
copy.onclick=async()=>{if(!active()||committed===null)return;const token=epoch;try{await navigator.clipboard.writeText(committed);if(active()&&token===epoch)status.textContent='Result copied.'}catch{if(active()&&token===epoch)status.textContent='Copy isn’t available. Select the result to copy it manually.'}};
$('pr79CalcEraseHistory').onclick=()=>{if(active()&&confirm('Clear all local calculator history?')){window.PR79?.clear('calc');refreshHistory()}};
const template=$('pr79CalcTemplate');template.onchange=()=>{const k=template.value;$('pr79CalcFields').hidden=!k;$('pr79CalcBWrap').hidden=k==='annual';$('pr79CalcALabel').textContent=k==='annual'?'Monthly cost':k==='saving'?'Amount saved':'Base amount';$('pr79CalcBLabel').textContent=k==='saving'?'Savings goal':'Percentage';$('pr79CalcA').value=$('pr79CalcB').value=''};
$('pr79CalcApply').onclick=()=>{if(!active())return;try{input.value=window.PR79Engine.calculateTemplate(template.value,$('pr79CalcA').value,$('pr79CalcB').value);solve()}catch(e){status.textContent=e.message}};
window.addEventListener('pagehide',close);document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
window.PRCalc=Object.freeze({close,refreshHistory});
})();
