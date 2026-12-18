(function(root){
'use strict';
const allowedKinds=['drafts','chat','reminders','calc'];
const safeText=(x,max=200)=>typeof x==='string'?x.slice(0,max):'';
const isoDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const amount=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1e12;
const sensitive=x=>/\b(?:password|passcode|pin number|one.?time code|verification code|ssn|social security number|routing number|secret key|credit card number|account number|otp)\b/i.test(String(x))||/\b(?:\d[ -]?){12,19}\b/.test(String(x));
function validateHistory(list){return Array.isArray(list)?list.filter(x=>x&&typeof x.expression==='string'&&x.expression.length<=96&&/^[0-9٠-٩۰-۹०-९.٫+×✕*÷/−%()\s-]{1,96}$/u.test(x.expression)&&typeof x.result==='string'&&/^-?\d{1,15}(?:\.\d{1,10})?$/.test(x.result)&&Number.isSafeInteger(x.at)).slice(0,200):[]}
function validateChat(list){return Array.isArray(list)?list.filter(x=>x&&typeof x.text==='string'&&x.text.length<=2500&&!sensitive(x.text)&&typeof x.user==='boolean').slice(-60).map(x=>({text:x.text,user:x.user})):[]}
function validateReminders(list){return Array.isArray(list)?list.filter(x=>x&&/^[\w-]{1,80}$/.test(x.id)&&typeof x.label==='string'&&x.label.trim()&&x.label.length<=120&&!sensitive(x.label)&&isoDate(x.date)&&typeof x.done==='boolean').slice(0,200).map(({id,label,date,done})=>({id,label,date,done})):[]}
function calculateTemplate(kind,a,b){
 if(a===''||a===null||a===undefined||kind!=='annual'&&(b===''||b===null||b===undefined))throw Error('Enter the requested amounts.');
 a=Number(a);b=Number(b);if(!amount(a)||kind!=='annual'&&!amount(b))throw Error('Enter non-negative amounts up to one trillion.');
 const text=x=>{const out=x.toFixed(8).replace(/\.?0+$/,'');return out||'0'};
 if(kind==='tip')return text(a)+' × '+text(b)+'%';
 if(kind==='discount'){if(b>100)throw Error('Discount cannot exceed 100%.');return text(a)+' × (1 − '+text(b)+'%)'}
 if(kind==='markup')return text(a)+' × (1 + '+text(b)+'%)';
 if(kind==='annual')return text(a)+' × 12';
 if(kind==='saving'){if(b<=0)throw Error('Enter a positive goal.');return text(a)+' ÷ '+text(b)+' × 100'}
 throw Error('Choose a calculation.');
}
function candidates(saved,known,query='',limit=8){
 const q=String(query).trim().toLocaleLowerCase(),seen=new Set();return [...saved,...known].filter(v=>typeof v==='string'&&v.trim()&&v.length<=120&&!sensitive(v)).map(v=>v.trim()).filter(v=>{const k=v.toLocaleLowerCase();if(seen.has(k)||q&&!k.includes(q))return false;seen.add(k);return true}).slice(0,limit)
}
function reminderRequest(q,today){
 if(!isoDate(today)||typeof q!=='string'||sensitive(q))return null;
 const m=q.trim().match(/^remind me(?: to| about)?\s+(.+)$/i);if(!m)return null;
 let label=m[1],date=today;const d=label.match(/\s+(?:on\s+)?(\d{4}-\d{2}-\d{2})$/);
 if(d&&isoDate(d[1])){date=d[1];label=label.slice(0,d.index)}
 else if(/\s+tomorrow[.?!]*$/i.test(label)){const next=new Date(today+'T00:00:00Z');next.setUTCDate(next.getUTCDate()+1);date=next.toISOString().slice(0,10);label=label.replace(/\s+tomorrow[.?!]*$/i,'')}
 else label=label.replace(/\s+today[.?!]*$/i,'');
 label=label.trim().replace(/[.!?]+$/,'').slice(0,120);
 return label?{label,date}:null
}
function homeEstimate(value){
 const numeric=(key,{min=0,max=100000000,required=true}={})=>{const raw=value[key];if(raw===''||raw===undefined||raw===null){if(required)throw Error('Complete each required field.');return 0}const n=Number(raw);if(!Number.isFinite(n)||n<min||n>max)throw Error('Check the entered amounts.');return n};
 const price=numeric('price',{min:1,max:100000000}),down=numeric('down',{max:price}),rate=numeric('rate',{max:30}),years=numeric('years',{min:1,max:50}),tax=numeric('tax',{max:1000000,required:false}),insurance=numeric('insurance',{max:1000000,required:false}),hoa=numeric('hoa',{max:100000,required:false}),closing=numeric('closing',{max:price,required:false});
 if(!Number.isInteger(years))throw Error('Use whole years.');
 const loan=price-down,n=years*12,r=rate/1200,payment=loan===0?0:r===0?loan/n:loan*r/(-Math.expm1(-n*Math.log1p(r)));
 const round=x=>Math.round((x+Number.EPSILON)*100)/100;
 return {loan:round(loan),principalInterest:round(payment),propertyTaxMonthly:round(tax/12),insuranceMonthly:round(insurance/12),hoaMonthly:round(hoa),totalMonthly:round(payment+tax/12+insurance/12+hoa),upfront:round(down+closing),totalInterest:round(Math.max(0,payment*n-loan))};
}
const api={safeText,isoDate,sensitive,validateHistory,validateChat,validateReminders,calculateTemplate,candidates,reminderRequest,homeEstimate,allowedKinds};
if(typeof module==='object'&&module.exports)module.exports=api;else root.PR79Engine=Object.freeze(api);
})(typeof globalThis==='object'?globalThis:this);
