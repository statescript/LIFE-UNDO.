(function(){
'use strict';
const $=id=>document.getElementById(id),d=$('prCreditDialog'),form=$('prCreditForm'),out=$('prCreditOutput');
function allowed(){return legalAllowed()&&prRegionFeature('localPreview')&&prRegionGet()?.country==='US'&&!document.documentElement.hasAttribute('data-pr-pin-pending')}
function clear(){form.reset();out.textContent='';}
function close(){if(d.open)d.close();clear()}
$('prCreditOpen').onclick=()=>{if(currentScreen!=='money')return;if(!allowed()){$('prCreditNotice').textContent='This US education preview is unavailable for your selected region or session.';return;}clear();d.showModal();};
$('prCreditClose').onclick=close;d.addEventListener('close',clear);
form.onsubmit=e=>{e.preventDefault();if(!d.open||!allowed())return close();const a=$('prCreditBalance').value.trim(),b=$('prCreditLimit').value.trim();
 const valid=x=>/^\d{1,8}(?:\.\d{1,2})?$/.test(x);
 if(!valid(a)||!valid(b)||Number(b)<=0){out.textContent='Enter a nonnegative balance and positive credit limit, both with up to two decimals.';return;}
 const percent=Number(a)/Number(b)*100;
 out.textContent='Entered utilization: '+new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(percent)+'%. This is simple arithmetic based on your entries, not a credit score or a prediction.';
};
$('prCreditReset').onclick=clear;
window.addEventListener('pagehide',close);document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
window.PRCredit=Object.freeze({close});
})();
