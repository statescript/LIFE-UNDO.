(() => {
 'use strict';
 const $=x=>document.getElementById(x),dialog=$('prFreeDemo');
 const h=$('prFreeDemoStepTitle'),body=$('prFreeDemoBody'),next=$('prFreeDemoNext'),progress=$('prFreeDemoProgress'),upgrade=$('prFreeDemoUpgrade');
 const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
 const promised=80,posted=30;
 let stage=0,source=null;
 function add(name,value,parent=body){const el=document.createElement(name);el.textContent=value;parent.append(el);return el}
 const previews=[
  ['Review a sample receipt','Review promised refund',()=>{
   add('p','Maple Thread Shop · fictional merchant');
   add('p','Receipt total: '+money.format(96)+'. The shop promised a refund of '+money.format(promised)+'. The receipt total is not the amount owed.');
  }],
  ['Track the promised refund','Record a sample partial refund',()=>{
   add('p','Promised: '+money.format(promised)+' · Received: '+money.format(0)+' · Still owed: '+money.format(promised));
   add('p','In this example, '+money.format(posted)+' just appeared on your statement.');
  }],
  ['See what’s still missing','Show a follow-up draft',()=>{
   add('p','Received: '+money.format(posted)+' · Still owed: '+money.format(promised-posted));
   add('p','A partial refund isn’t a full refund. This demo keeps them separate.');
  }],
  ['Review before sending','Try again',()=>{
   add('p','Hello, I received '+money.format(posted)+' of the '+money.format(promised)+' refund you confirmed. Could you tell me when the remaining '+money.format(promised-posted)+' will be posted?');
   add('p','This is a sample draft. No message was sent and no case or payment was saved.');
  }]
 ];
 function draw(focus){
  const [title,button,fill]=previews[stage];
  progress.textContent='Step '+(stage+1)+' of '+previews.length;
  h.textContent=title;body.replaceChildren();fill();next.textContent=button;
  upgrade.hidden=stage<3;if(stage<3)upgrade.open=false;
  if(focus)h.focus();
 }
 for(const id of ['prFreeDemoOpen0','prFreeDemoOpen1']){
  $(id).addEventListener('click',e=>{source=e.currentTarget;stage=0;draw(false);dialog.showModal();h.focus()});
 }
 next.addEventListener('click',()=>{stage=(stage+1)%previews.length;draw(true)});
 $('prFreeDemoClose').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{stage=0;draw(false);source?.focus();source=null;});
})();
