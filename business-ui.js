(function(){
'use strict';
const E=window.PRBusiness,$=id=>document.getElementById(id),form=$('prBizForm'),results=$('prBizResults'),status=$('prBizStatus'),fileStatus=$('prBizFileStatus');
let snapshot=null,epoch=0,receiptText=null;
const active=()=>currentScreen==='business'&&legalAllowed()&&prRegionFeature('localPreview')&&!document.documentElement.hasAttribute('data-pr-pin-pending');
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const fmt=n=>usd.format(n/100);
function invalidate(){snapshot=null;results.hidden=true;$('prBizExport').disabled=true;status.textContent='';epoch++}
function clearScenario(){invalidate();form.reset();$('prBizImport').value='';fileStatus.textContent='';for(const side of ['P','A'])for(const k of ['receipts','payments','net','ending','reserve','available'])$('prBizOut'+side+'_'+k).textContent='—';$('prBizVariance').textContent='—';$('prBizRisk').textContent=''}
function clear(){clearScenario();clearReceipt()}
function writeFields(d){$('prBizMonth').value=d.month;$('prBizOpening').value=(d.opening/100).toFixed(2);for(const k of E.FIELDS){$('prBizP_'+k).value=(d.planned[k]/100).toFixed(2);$('prBizA_'+k).value=(d.recorded[k]/100).toFixed(2)}}
function readFields(){const row=side=>Object.fromEntries(E.FIELDS.map(k=>[k,$('prBiz'+side+'_'+k).value]));return E.fromInput($('prBizMonth').value,$('prBizOpening').value,row('P'),row('A'))}
function render(d){
 const r=E.compare(d);
 for(const [key,side] of [['planned','P'],['recorded','A']])for(const [k,v] of Object.entries(r[key]))$('prBizOut'+side+'_'+k).textContent=fmt(v);
 $('prBizVariance').textContent=(r.variance>0?'+':'')+fmt(r.variance);
 $('prBizRisk').textContent=r.planned.ending<0||r.recorded.ending<0?'One or both cash balances are negative in this scenario. Review payment timing and available cash.':r.planned.available<0||r.recorded.available<0?'One or both additional reserves exceed remaining cash. Review the reserve assumption.':'Positive unreserved cash in both entered scenarios. This is not a guarantee of future cash or profit.';
 snapshot=E.validate(d);results.hidden=false;$('prBizExport').disabled=false;status.textContent='Comparison updated. Download if you want to keep this scenario.';
}
form.addEventListener('input',()=>{invalidate();fileStatus.textContent='';if(!active())return;try{render(readFields())}catch{status.textContent='Enter valid values for every field to update the comparison.'}});
form.addEventListener('submit',e=>{e.preventDefault();if(!active())return;invalidate();try{render(readFields())}catch(err){status.textContent=err.message}});
$('prBizDemo').onclick=()=>{if(!active())return;if(snapshot||$('prBizOpening').value||E.FIELDS.some(k=>$('prBizP_'+k).value||$('prBizA_'+k).value))if(!confirm('Replace the current scenario with fictional sample numbers?'))return;clearScenario();const d=E.sample();writeFields(d);render(d);fileStatus.textContent='Sample business data loaded.'};
$('prBizReset').onclick=()=>{if(active()&&confirm('Clear the current unsaved scenario?'))clearScenario()};
$('prBizExport').onclick=()=>{if(!active()||!snapshot)return;try{const current=readFields();if(JSON.stringify(current)!==JSON.stringify(snapshot)){invalidate();status.textContent='The inputs changed. Recalculate before downloading.';return}if(!confirm('Download this unencrypted fictional scenario file? Store it privately.'))return;download('pocketresolve-business-'+current.month+'.json',JSON.stringify(current,null,2),'application/json');fileStatus.textContent='Download requested. Keep this file privately.'}catch{fileStatus.textContent='Could not prepare a valid scenario file.'}};
$('prBizImport').onchange=async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!active()||!file)return;
 const token=++epoch;fileStatus.textContent='';
 try{
  if(file.size>16000)throw Error('Scenario file exceeds 16 KB.');
  const d=E.validate(JSON.parse(await file.text()));
  if(token!==epoch||!active())return;
  if(!confirm('Replace the current scenario with this saved file?'))return;
  clearScenario();writeFields(d);render(d);fileStatus.textContent='Scenario reopened. No other app records changed.';
 }catch{if(token===epoch&&active())fileStatus.textContent='Could not reopen this file. Your existing scenario was not changed.'}
};
function receiptInput(){return {business:$('prReceiptBusiness').value,reference:$('prReceiptRef').value,date:$('prReceiptDate').value,description:$('prReceiptDesc').value,subtotal:$('prReceiptSubtotal').value,tax:$('prReceiptTax').value,payment:$('prReceiptPayment').value,verified:$('prReceiptVerified').checked}}
function invalidateReceipt(){receiptText=null;$('prReceiptPreview').hidden=true;$('prReceiptText').textContent='';$('prReceiptStatus').textContent=''}
function clearReceipt(){invalidateReceipt();$('prCustomerReceiptForm').reset()}
$('prCustomerReceiptForm').addEventListener('input',invalidateReceipt);
$('prCustomerReceiptForm').addEventListener('submit',e=>{e.preventDefault();if(!active())return;invalidateReceipt();try{receiptText=E.receipt(receiptInput());$('prReceiptText').textContent=receiptText;$('prReceiptPreview').hidden=false;$('prReceiptStatus').textContent='Receipt generated from your entered amounts.'}catch(err){$('prReceiptStatus').textContent=err.message}});
$('prReceiptDownload').onclick=()=>{if(!active()||!receiptText)return;try{if(E.receipt(receiptInput())!==receiptText){invalidateReceipt();return}if(confirm('Download this fictional, unencrypted receipt?'))download('pocketresolve-demo-receipt.txt',receiptText,'text/plain')}catch{invalidateReceipt()}};
$('prReceiptClear').onclick=()=>{if(active())clearReceipt()};
window.addEventListener('pagehide',clear);
window.PRBusinessUI=Object.freeze({clear});
})();
