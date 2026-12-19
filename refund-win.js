(() => {
 'use strict';
 const $=id=>document.getElementById(id),box=$('prRefundWin'),title=$('prRefundWinTitle'),detail=$('prRefundWinDetail'),live=$('prRefundWinLive');
 if(!box||!title||!detail||!live)return;
 const fmt=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
 function clear(){box.hidden=true;delete box.dataset.complete;title.textContent=detail.textContent=live.textContent=''}
 function recorded(amount,remaining,complete){
  clear();
  if(!Number.isFinite(amount)||amount<=0||!Number.isFinite(remaining)||remaining<0)return;
  const done=complete===true&&remaining===0;
  title.textContent=done?'Refund fully recorded':'Partial refund recorded';
  detail.textContent=done?fmt.format(amount)+' added to your received payments. The recorded refund has reached the expected amount.':fmt.format(amount)+' recorded as received. '+fmt.format(remaining)+' still expected.';
  if(done)box.dataset.complete='true';box.hidden=false;
  live.textContent=title.textContent+'. '+detail.textContent;
 }
 $('prRefundWinDismiss').onclick=()=>{clear();$('caseRecordRecovery').focus({preventScroll:true})};
 window.addEventListener('pagehide',clear);
 window.PRRefundWin=Object.freeze({recorded,clear});
})();
