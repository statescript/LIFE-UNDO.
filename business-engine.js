/* Separate fictional-data cash budget calculator. No storage, network, tax or accounting rules. */
(function(root){
'use strict';
const FIELDS=Object.freeze(['receipts','inventory','payroll','occupancy','marketing','operations','debt','tax','reserve']);
const PAYMENT=FIELDS.slice(1,-1);
const LIMIT=1000000000; // $10,000,000 in integer cents per input
function cents(value){
 if(typeof value!=='string'||!/^\d{1,8}(?:\.\d{1,2})?$/.test(value.trim()))throw Error('Enter every amount as a nonnegative number with up to two decimal places.');
 const [whole,fraction='']=value.trim().split('.');
 const n=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 if(!Number.isSafeInteger(n)||n<0||n>LIMIT)throw Error('Each input must be $0 to $10,000,000.');
 return n;
}
function validMonth(v){return typeof v==='string'&&/^(?:20\d{2}|2100)-(?:0[1-9]|1[0-2])$/.test(v)}
function exact(o,keys){return o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(o,k))}
function integer(n){if(!Number.isSafeInteger(n)||n<0||n>LIMIT)throw Error('Invalid input cents.');return n}
function checked(row){
 if(!exact(row,FIELDS))throw Error('Scenario categories do not match this version.');
 return Object.fromEntries(FIELDS.map(k=>[k,integer(row[k])]));
}
function validate(doc){
 if(!exact(doc,['format','currency','month','opening','planned','recorded'])||doc.format!=='pocketresolve-business-scenario-v1'||doc.currency!=='USD'||!validMonth(doc.month))throw Error('Invalid scenario format or month.');
 return {format:doc.format,currency:'USD',month:doc.month,opening:integer(doc.opening),planned:checked(doc.planned),recorded:checked(doc.recorded)};
}
function fromInput(month,opening,planned,recorded){
 return validate({format:'pocketresolve-business-scenario-v1',currency:'USD',month,opening:cents(opening),planned:Object.fromEntries(FIELDS.map(k=>[k,cents(planned[k])])),recorded:Object.fromEntries(FIELDS.map(k=>[k,cents(recorded[k])]))});
}
function compare(doc){
 const d=validate(doc);
 function summary(row){
  const payments=PAYMENT.reduce((n,k)=>n+row[k],0);
  const net=row.receipts-payments,ending=d.opening+net;
  return {receipts:row.receipts,payments,net,ending,reserve:row.reserve,available:ending-row.reserve};
 }
 const planned=summary(d.planned),recorded=summary(d.recorded);
 return {planned,recorded,variance:recorded.available-planned.available};
}
function sample(month='2026-12'){
 return fromInput(month,'12000',
 {receipts:'18000',inventory:'2500',payroll:'6200',occupancy:'1800',marketing:'700',operations:'800',debt:'500',tax:'900',reserve:'2500'},
 {receipts:'16500',inventory:'2900',payroll:'6200',occupancy:'1800',marketing:'900',operations:'650',debt:'500',tax:'900',reserve:'2500'});
}
function receipt(input){
 const text=(v,max)=>{if(typeof v!=='string'||!v.trim()||v.length>max||/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(v))throw Error('Use short, single-line receipt labels.');return v.trim()};
 const business=text(input.business,80),reference=text(input.reference,40),description=text(input.description,120),date=input.date;
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<'2000-01-01'||date>'2100-12-31'||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error('Enter a valid payment date.');
 if(input.verified!==true)throw Error('Confirm that the fictional payment was received in full.');
 const subtotal=cents(input.subtotal),tax=cents(input.tax),total=subtotal+tax;
 if(total<=0)throw Error('Enter a positive received payment.');
 if(!['','Cash','Card','Transfer','Other'].includes(input.payment))throw Error('Invalid payment method.');
 const fmt=n=>'$'+(n/100).toFixed(2);
 return ['DEMO RECEIPT — NOT VALID FOR A REAL PAYMENT',business,'Reference: '+reference,'Payment date: '+date,'Goods/services: '+description,'Subtotal (USD): '+fmt(subtotal),'Entered tax (USD): '+fmt(tax),'Total reported paid (USD): '+fmt(total),'Method: '+(input.payment||'Not specified'),'Payment reported by business; not independently verified.','Fictional developer preview — no funds processed.'].join('\n');
}
const api=Object.freeze({FIELDS,cents,validate,fromInput,compare,sample,receipt});
if(typeof module==='object'&&module.exports)module.exports=api;else root.PRBusiness=api;
})(typeof window==='object'?window:globalThis);
