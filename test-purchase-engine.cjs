const assert=require('node:assert/strict');
const P=require(process.argv[2]), S=require(process.argv[3]);
for(const lang of ['en','es','fr','pt','de','ar','zh-Hans','hi','it']){
 const start=()=>P.step(lang,P.label(lang),null,null,S);
 const number=n=>new Intl.NumberFormat(lang,{useGrouping:false}).format(n);
 const usd=n=>new Intl.NumberFormat(lang,{style:'currency',currency:'USD',currencyDisplay:'code'}).format(n);
 const run=values=>values.reduce((p,n)=>P.step(lang,number(n),p.state,null,S),start());
 assert.equal(start().state.stage,'price',lang);
 assert(P.step(lang,'-1',start().state,null,S).state.stage==='price',lang);
 assert.equal(P.step(lang,'',start().state,'cancel',S).state,null,lang);
 for(const [input,want] of [[[200,900,400,100],200],[[600,900,400,100],200],[[200,200,400,100],300],[[0,0,0,0],0],[[10.25,12.75,1.5,0],1]]){
  const x=run(input);assert.equal(x.state,null,lang);assert(x.text.includes(usd(want)),lang+x.text);
 }
 assert.equal(P.step(lang,'200',null,null,S),null);
}
const run=(a)=>a.reduce((p,n)=>P.step('en',n,p.state,null,S),P.step('en','','','purchase',S));
assert.match(run(['200','900','400','100']).text,/leaves/);
assert.match(run(['600','900','400','100']).text,/above what is left/);
assert.match(run(['200','200','400','100']).text,/already exceed/);
console.log('PASS nine locales, currency decimals, cancel, purchase fit, price shortfall, and bills shortfall.');
