(() => {
 'use strict';
 const byId = id => document.getElementById(id);
 const panel=byId('prBankDemo'), screen=byId('screen-money'), form=byId('prBankDemoForm');
 const consent=byId('prBankDemoConsent'), rows=byId('prBankDemoRows'), result=byId('prBankDemoResult');
 const status=byId('prBankDemoStatus'), disconnect=byId('prBankDemoDisconnect');
 if([panel,screen,form,consent,rows,result,status,disconnect].some(x=>!x))return;
 // Fixtures only. No network, provider, credentials, storage, or sync dependencies.
 const fixtures=new Map([
  ['checking',['Sample checking','Example grocery purchase · $32.84 posted']],
  ['card',['Sample credit card','Example subscription · $12.99 posted']],
 ]);
 function clear(message=''){
  form.reset();form.hidden=false;rows.replaceChildren();result.hidden=true;status.textContent=message;
 }
 form.addEventListener('submit',e=>{
  e.preventDefault();
  if(screen.hidden||!panel.open||form.hidden)return;
  const choices=[...new FormData(form).getAll('sample')].filter(k=>fixtures.has(k));
  if(!choices.length){status.textContent='Choose at least one sample account first.';form.querySelector('input').focus();return;}
  if(!consent.checked){status.textContent='Confirm what activity you want to see first.';consent.focus();return;}
  rows.replaceChildren();
  for(const k of new Set(choices)){
   const [name,detail]=fixtures.get(k), line=document.createElement('li');
   const label=document.createElement('strong'), caption=document.createElement('p');
   label.textContent=name;caption.textContent=detail;line.append(label,caption);rows.append(line);
  }
  form.hidden=true;result.hidden=false;status.textContent='Sample activity only. No real account was connected.';
  disconnect.focus({preventScroll:true});
 });
 disconnect.addEventListener('click',()=>{clear('Samples disconnected and cleared.');form.querySelector('input').focus({preventScroll:true});});
 panel.addEventListener('toggle',()=>{if(!panel.open)clear();});
 new MutationObserver(()=>{if(screen.hidden){panel.open=false;clear();}}).observe(screen,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('pagehide',()=>clear());
})();
