/* LifeUndo original rule-based recovery workflow. No network calls. */
(function(root){
'use strict';
const scenarios={
 'wrong-charge':{title:'I was charged more than expected',type:'Billing dispute',a:'Actual settled charge (USD)',b:'Expected total, including fees and taxes (USD)',summary:'Difference between the settled charge and your expected total',evidence:['Itemized bill or order confirmation','Settled payment record with sensitive details redacted','Explanation of the discrepancy','Merchant contact or applicable policy'],next:'Compare the two totals and ask the merchant to explain the difference.'},
 'missing-refund':{title:'My refund is missing or incomplete',type:'Refund',a:'Refund amount confirmed by seller (USD)',b:'Refund amount actually received (USD)',summary:'Confirmed amount minus amount received',evidence:['Seller refund confirmation','Return or delivery confirmation, if applicable','Payment record showing refund received or missing','Promised refund timing or merchant contact'],next:'Verify the promised refund timing and ask the seller for a status update.'},
 'price-drop':{title:'The same item is now cheaper',type:'Price adjustment',a:'Original comparable purchase price (USD)',b:'Current comparable price (USD)',summary:'Original price minus current price',evidence:['Original receipt','Current dated offer for identical item and terms','Price-adjustment policy and exclusions','Retailer contact'],next:'Check that the item, seller, conditions and price-adjustment policy qualify.'},
 'cancelled-billed':{title:'I was billed after cancelling',type:'Subscription',a:'Settled charge after cancellation (USD)',b:'Amount you believe was still owed under terms (USD)',summary:'Charge minus amount you believe was owed',evidence:['Cancellation confirmation and date','Subscription terms and billing cycle','Settled post-cancellation charge','Billing provider contact'],next:'Check when cancellation took effect and whether the charge was already due.'},
 'return':{title:'I want to return a purchase',type:'Refund',a:'Amount you believe can be requested (USD)',summary:'Your requested amount, after checking the terms',evidence:['Purchase receipt','Applicable return policy and confirmed deadline','Item condition and return instructions','Seller contact or order reference'],next:'Verify the return policy, fees and condition requirements before submitting.'},
 'warranty':{title:'Something broke or stopped working',type:'Warranty',a:'Estimated reimbursement you intend to request (USD)',summary:'Your estimated request, not the item’s full value',evidence:['Purchase receipt or proof of ownership','Warranty terms and coverage period','Description of problem or repair estimate','Warranty provider contact'],next:'Check coverage and exclusions; ask the provider about repair, replacement or reimbursement.'}
};
Object.values(scenarios).forEach(s=>{Object.freeze(s.evidence);Object.freeze(s)});Object.freeze(scenarios);
const fallback={
 'Refund':'return','Billing dispute':'wrong-charge','Warranty':'warranty','Subscription':'cancelled-billed','Price adjustment':'price-drop'
};
const scenarioFor=x=>Object.hasOwn(scenarios,x?.scenario)&&scenarios[x.scenario].type===x.type?x.scenario:fallback[x?.type]||'return';
function cents(v){
 if(typeof v==='number')v=String(v);
 if(typeof v!=='string'||!/^\d{1,8}(?:\.\d{1,2})?$/.test(v.trim()))return null;
 const [a,b='']=v.trim().split('.');
 const n=Number(a)*100+Number(b.padEnd(2,'0'));
 return Number.isSafeInteger(n)&&n<=1000000000?n:null;
}
function analyze(key,a,b){
 if(!Object.hasOwn(scenarios,key))throw Error('Choose a recovery situation.');
 const s=scenarios[key],expected=cents(a),offset=s.b?cents(b):0;
 if(expected===null||offset===null)throw Error('Enter each amount in USD using up to two decimal places.');
 return {key,type:s.type,amount:Math.max(0,expected-offset)/100,a:expected/100,b:offset/100,explanation:s.summary,next:s.next};
}
function metadata(x){
 const scenario=scenarioFor(x),max=scenarios[scenario].evidence.length;
 const evidence=Array.isArray(x.evidence)?[...new Set(x.evidence.filter(n=>Number.isInteger(n)&&n>=0&&n<max))].sort((a,b)=>a-b):[];
 const history=Array.isArray(x.history)?x.history.filter(h=>h&&typeof h.at==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(h.at)&&Number.isFinite(Date.parse(h.at))&&typeof h.label==='string'&&h.label.trim()&&h.label.length<=120).slice(-20).map(h=>({at:h.at,label:h.label})):[];
 return {scenario,evidence,history};
}
function recordEvent(x,label,at=new Date().toISOString()){
 const h=metadata(x).history;h.push({at,label:String(label).slice(0,120)});x.history=h.slice(-20);
}
function readiness(x){const m=metadata(x);return {count:m.evidence.length,total:scenarios[m.scenario].evidence.length,missing:scenarios[m.scenario].evidence.filter((e,i)=>!m.evidence.includes(i))}}
function nextAction(x,today){
 const s=scenarios[scenarioFor(x)],r=readiness(x);
 if(x.status==='Recovered')return {priority:99,label:'Recovery recorded'};
 if(x.status==='Closed')return {priority:99,label:'Case closed'};
 if(x.date&&x.date<today)return {priority:0,label:'Deadline passed — confirm whether the provider allows exceptions.'};
 if(x.follow&&x.follow<=today)return {priority:1,label:'Follow-up due — verify status and contact the provider if appropriate.'};
 if(['Request sent','Awaiting response'].includes(x.stage))return {priority:3,label:x.follow?'Wait until your follow-up date, unless the provider responds sooner.':'Set a follow-up date based on the provider’s promised timing.'};
 if(x.stage==='Response received')return {priority:2,label:'Review the response. Record an actual recovery only when received, or decide next steps.'};
 if(r.missing.length)return {priority:2,label:'Collect or confirm: '+r.missing[0]+'.'};
 return {priority:2,label:s.next+' Review the request before sending.'};
}
function queue(records,today){return records.filter(x=>x.status==='Open').map(x=>({x,...nextAction(x,today)})).sort((a,b)=>a.priority-b.priority||(a.x.date||'9999').localeCompare(b.x.date||'9999')||b.x.amount-a.x.amount)}
function usd(n){return Number(n).toLocaleString('en-US',{style:'currency',currency:'USD'})}
function casePacket(x){
 const m=metadata(x),s=scenarios[m.scenario];
 const evidence=s.evidence.map((t,i)=>(m.evidence.includes(i)?'[Marked ready] ':'[To verify] ')+t).join('\n');
 return ['LIFEUNDO | PERSONAL CASE FILE','Created for your review — not evidence verification or a legal claim.','','Case: '+x.name,'Situation: '+s.title,'Status: '+x.status,'Stage: '+(x.stage||'Not started'),'Potential amount: '+usd(x.amount)+' (user-entered, not guaranteed)','Confirmed recovered: '+usd(x.actual)+' (user-reported)','Deadline: '+(x.date||'Not set'),'Follow-up: '+(x.follow||'Not set'),'Reference: '+(x.reference||'Not entered'),'Notes: '+(x.notes||'None'),'','EVIDENCE CHECKLIST (self-reported)',evidence,'','RECENT ACTIVITY',...m.history.map(h=>h.at+' — '+h.label),'','NEXT STEP',nextAction(x,new Date().toISOString().slice(0,10)).label,'','DRAFT REQUEST',requestDraft(x),'','Review all facts. Attach only necessary, redacted evidence. Share only with the verified merchant or provider.'].join('\n')
}
function requestDraft(x){
 const s=scenarios[scenarioFor(x)];
 const specific={'wrong-charge':'Could you explain the difference between the amount charged and the expected total?', 'missing-refund':'Could you confirm the current refund status and expected completion date?', 'price-drop':'Could you check whether a price adjustment is available under your policy?', 'cancelled-billed':'Could you review the charge and confirm when my cancellation took effect?', 'return':'Could you check whether this purchase qualifies for a return and explain the next steps?', 'warranty':'Could you confirm available warranty options and the required documentation?'}[scenarioFor(x)];
 return ['Subject: Request for review — '+x.name,'','Hello,','','I would like to request a review relating to '+x.name+'.',specific,'My estimated amount for review is '+usd(x.amount)+', subject to your applicable terms and the facts.','Please confirm the relevant policy, required documentation and next steps.','','Thank you,','[Your name]'].join('\n');
}
const api={scenarios,scenarioFor,analyze,metadata,recordEvent,readiness,nextAction,queue,casePacket,requestDraft};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LifeUndoRecovery=api;
})(typeof globalThis!=='undefined'?globalThis:this);
