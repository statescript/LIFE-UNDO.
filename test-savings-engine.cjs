const assert=require('node:assert/strict');
const E=require(process.argv[2]);
const locales=['en','es','fr','pt','de','ar','zh-Hans','hi','it'];
for(const l of locales){
 const fmt=n=>new Intl.NumberFormat(l,{useGrouping:false}).format(n);
 let t=E.step(l,E.label(l),null);
 assert.equal(t.state.stage,'target',l);
 for(const bad of ['-20','0','1e6','USD 50','5 000','1.000,00','10000001'])assert.equal(E.step(l,bad,t.state).state.stage,'target',l+bad);
 t=E.step(l,fmt(500.50),t.state);
 assert.equal(t.state.target,50050,l);
 t=E.step(l,fmt(100.50),t.state);
 assert.equal(t.state.remaining,40000,l);
 assert.equal(E.step(l,'0',t.state).state.stage,'monthly',l);
 assert.equal(E.step(l,fmt(50),t.state).state,null,l);
 const estimate=E.step(l,fmt(50),t.state);
 assert(estimate.text.includes(fmt(8)),l);assert.equal(estimate.last.stage,'complete');
 assert.equal(E.step(l,'just a number 50',estimate.last),null,l);
 const retry=E.step(l,'',estimate.last,'revise');assert.equal(retry.state.stage,'monthly',l);
 assert(E.step(l,fmt(75),retry.state).text.includes(fmt(6)),l);
 assert.equal(E.step(l,'',null,'revise'),null,l);
 assert.equal(E.step(l,'',t.state,'cancel').state,null,l);
 let over=E.step(l,fmt(3),E.step(l,'',null,'start').state);
 assert.equal(E.step(l,fmt(4),over.state).state,null,l);
}
assert.equal(E.cents('५०.२५','hi'),5025);assert.equal(E.cents('٥٠٫٢٥','ar'),5025);assert.equal(E.cents('５０.２５','zh-Hans'),5025);
for(const [lang,q] of [['es','Quiero ahorrar!'],['fr','Je veux économiser'],['pt','Quero economizar'],['de','Ich möchte sparen'],['ar','أريد الادخار'],['zh-Hans','我想攒钱！'],['hi','मुझे पैसे बचाने हैं।'],['it','Voglio risparmiare']])assert(E.step(lang,q,null),lang);
assert.equal(E.step('en','unrelated',null),null);
console.log('PASS 9 languages: complete estimate, cancel, zero handling, invalid input, localized and native digits, and savings already reached.');

for(const [lang,text] of [['es','Quiero ahorrar para una bici'],['fr','Je voudrais économiser pour un vélo'],['pt','Quero economizar pra uma viagem'],['de','Ich möchte für ein Fahrrad sparen'],['ar','أريد الادخار لدراجة'],['zh-Hans','我想攒钱买自行车'],['hi','मुझे साइकिल के लिए पैसे बचाने हैं'],['it','Vorrei risparmiare per una bici']])assert.equal(E.step(lang,text,null).state.stage,'target',lang);
console.log('PASS spoken-style savings phrases and monthly follow-up.');
