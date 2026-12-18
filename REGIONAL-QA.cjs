/* Tests the actual regional and legal UI script in a minimal simulated DOM.
   No network, authentication, real records or browser rendering. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path');
const file=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const html=file('index.html'),js=html.match(/<script id="legalUI">([\s\S]*?)<\/script>/)[1];
const store=new Map(),nodes=new Map(),events={},showed=[],downloads=[];
class FakeOption{constructor(label,value){this.label=label;this.value=value}}
class FakeNode{
 constructor(){this.value='';this.hidden=false;this.disabled=false;this.checked=false;this.textContent='';this.open=false;this.options=[];this.attrs={};}
 setAttribute(key,val){this.attrs[key]=val} getAttribute(key){return this.attrs[key]??null}
 removeAttribute(key){delete this.attrs[key]} hasAttribute(key){return Object.hasOwn(this.attrs,key)}
 add(o){this.options.push(o)} replaceChildren(...n){this.options=n;this.value=n[0]?.value||''}
 focus(){} close(){this.open=false} showModal(){this.open=true} click(){this.onclick?.()}
}
function $(id){if(!nodes.has(id))nodes.set(id,new FakeNode());return nodes.get(id)}
const doc={documentElement:$('html'),querySelector:()=>null};
const window={addEventListener:(n,f)=>events[n]=f};
const ctx=vm.createContext({bellClose:()=>{},window,document:doc,$,Option:FakeOption,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},currentScreen:'legal',prSelectedLanguage:'en',prLanguageKey:'pocketresolve-language-v1',prLanguageNames:{en:'English',es:'Español',fr:'Français',de:'Deutsch',pt:'Português',ar:'العربية','zh-Hans':'简体中文',hi:'हिन्दी'},prKnownLanguage:c=>['en','es','fr','de','pt','ar','zh-Hans','hi'].includes(c),prApplyLanguage:()=>{},prSetText:(id,key)=>$(id).textContent=key,prInitLanguage:()=>{},showScreen:n=>{ctx.currentScreen=n;showed.push(n);if(n==='legal')vm.runInContext('drawLegal()',ctx)},guestKey:'existing-records',storageKey:'existing-records',watchKey:'watch',billKey:'bill',budgetKey:'budget',download:(...args)=>downloads.push(args),confirm:()=>true,localDay:()=> '2026-12-17'});
const run=s=>vm.runInContext(s,ctx);
run(file('regional-geography.js'));run(js);
store.set('existing-records','[{"fictional":true}]');
const key='pocketresolve-jurisdiction-v1',legal='pocketresolve-legal-acceptance-v1';
let passed=0;
function test(label,fn){fn();console.log('PASS',label);passed++}
function confirmRegion(c,r=''){
 $('prRegionCountry').value=c;$('prRegionCountry').onchange();$('prRegionSubdivision').value=r;$('prRegionSubdivision').onchange();$('prRegionConfirm').click();
}
function accept(){
 $('welcomeDob').value='1990-01-01';$('welcomeAgeForm').onsubmit({preventDefault(){}});
 $('legalTermsCheck').checked=$('legalPrivacyCheck').checked=$('prRegionCheck').checked=true;
 $('prRegionCheck').onchange();$('legalAccept').click()
}
test('249 country/territory selection entries; US-NY is valid',()=>{assert.equal(Object.keys(window.PR_GEOGRAPHY).length,249);assert.equal(run("prRegionValid('US','US-NY')"),true);assert.equal(run("prRegionValid('US','CA-ON')"),false)});
test('fresh install and V72 record cannot bypass jurisdiction gate',()=>{store.set(legal,JSON.stringify({termsVersion:'2026.12.17-3',privacyVersion:'2026.12.17-3'}));run('initLegal()');assert.equal(ctx.currentScreen,'legal');assert.equal(run('legalAllowed()'),false);assert.equal($('welcomeAccess').hidden,true);assert.equal($('prRegionConfirm').disabled,true)});
test('country without required subdivision cannot confirm',()=>{$('prRegionCountry').value='US';$('prRegionCountry').onchange();assert.equal($('prRegionConfirm').disabled,true);$('prRegionConfirm').click();assert.equal(store.get(key),undefined)});
test('unreviewed market locked; rights and base links retained',()=>{confirmRegion('CA','CA-ON');assert.equal(run('prRegionPolicy(prRegionGet()).marketStatus'),'review-required');assert.equal(run('legalAllowed()'),false);assert.equal($('welcomeAccess').hidden,true);assert.equal($('legalHero').hidden,true);assert.equal($('legalLocalData').hidden,false);assert.match(html,/Base privacy notice \(English draft\)/);assert.equal($('prLogoMenu').disabled,true)});
test('international region cannot create an agreement even with checkbox injection',()=>{assert.throws(()=>run('legalMakeRecord()'));accept();assert.equal(store.has(legal),false);assert.equal(ctx.currentScreen,'legal')});
test('New York unlocks age screen, but not app before 3 checkboxes',()=>{confirmRegion('US','US-NY');assert.equal($('welcomeAccess').hidden,false);assert.equal($('prRegionDocs').hidden,false);assert.equal(run('legalAllowed()'),false);$('welcomeDob').value='1990-01-01';$('welcomeAgeForm').onsubmit({preventDefault(){}});$('legalTermsCheck').checked=$('legalPrivacyCheck').checked=true;$('prRegionCheck').checked=false;$('legalTermsCheck').onchange();assert.equal($('legalAccept').disabled,true);$('legalAccept').click();assert.equal(store.has(legal),false)});
test('under-18 gate blocks test access; reset only through new jurisdiction selection',()=>{run("legalAgeState='pending'");$('welcomeDob').value='2013-01-01';$('welcomeAgeForm').onsubmit({preventDefault(){}});assert.equal(run('legalAgeState'),'blocked');$('legalTermsCheck').checked=$('legalPrivacyCheck').checked=$('prRegionCheck').checked=true;$('legalAccept').click();assert.equal(run('legalAllowed()'),false);confirmRegion('US','US-CA');confirmRegion('US','US-NY')});
test('adult, all checkboxes and confirmed region save versioned receipt',()=>{accept();assert.equal(ctx.currentScreen,'home');assert.equal(run('legalAllowed()'),true);const r=JSON.parse(store.get(legal));assert.equal(r.jurisdiction.subdivision,'US-NY');assert.equal(r.legalLanguage,'en');assert.equal(r.supplementSha256,crypto.createHash('sha256').update(file('regional-us-ny-preview.html')).digest('hex'));assert.ok(r.regionalPolicyVersion);assert.equal($('prLogoMenu').disabled,false)});
test('normal cloud, lending, payments and third-party AI deny by default even in NY',()=>{for(const k of ['cloud','bank','cashAdvance','payments','investment','thirdPartyAI','productionApproved','unknown'])assert.equal(run('prRegionFeature('+JSON.stringify(k)+')'),false);assert.equal(run("prRegionFeature('localPreview')"),true);assert.match(html,/if\(\(!legalAllowed\(\)\|\|!prRegionFeature\('cloud'\)\)&&!\['cloudDownload','deleteAccount','signout','legalRightsSignin','legalSyncDownload'\]/)});
test('language preference is separate from residence',()=>{ctx.prSelectedLanguage='es';assert.equal(run('legalAllowed()'),true);assert.equal(run('prRegionGet().subdivision'),'US-NY');ctx.prSelectedLanguage='en'});
test('old receipt cannot remain valid after jurisdiction changes; data preserved',()=>{ctx.currentScreen='legal';run('drawLegal()');const old=store.get(legal);confirmRegion('US','US-CA');assert.equal(run('legalAllowed()'),false);assert.equal(store.get('existing-records'),'[{"fictional":true}]');store.set(legal,old);assert.equal(run('legalAllowed()'),false);assert.equal($('prLogoMenu').disabled,true);assert.equal($('legalLocalData').hidden,false);confirmRegion('US','US-NY');assert.equal(run('legalAllowed()'),false)});
test('tampered version and missing jurisdiction fail closed',()=>{accept();const raw=store.get(legal);const receipt=JSON.parse(raw);receipt.regionalPolicyVersion='old';store.set(legal,JSON.stringify(receipt));assert.equal(run('legalAllowed()'),false);store.set(legal,raw);store.delete(key);assert.equal(run('legalAllowed()'),false);events.storage({key});assert.equal(ctx.currentScreen,'legal')});
test('base legal hashes unchanged; offline shell includes regional data and notice',()=>{assert.equal(crypto.createHash('sha256').update(file('terms.html')).digest('hex'),'3197a51c9af216a46e47761fe619d84eae6c8353ba0d601d28a0cb801a03151a');assert.equal(crypto.createHash('sha256').update(file('privacy.html')).digest('hex'),'517bc9d2bdd9c3957e7f387cc521caa89558abcfd903959028fbc2a7a6b6474a');assert.match(file('sw.js'),/lifeundo-v81-premium-interface-full-preview/);for(const f of ['regional-geography.js','regional-us-ny-preview.html'])assert.ok(file('sw.js').includes("'./"+f+"'"));assert.match(html,/if\(name==='account'&&!prRegionFeature\('cloud'\)\)/)});
test('country selection switches language and previews currency instantly',()=>{for(const [country,locale,currency] of [['FR','fr','EUR'],['MX','es','MXN'],['DE','de','EUR'],['CN','zh-Hans','CNY'],['IN','hi','INR'],['SA','ar','SAR'],['BR','pt','BRL'],['US','en','USD']]){$('prRegionCountry').value=country;$('prRegionCountry').onchange();assert.equal(ctx.prSelectedLanguage,locale);assert.equal(store.get('pocketresolve-language-v1'),locale);assert.ok($('prRegionCurrency').textContent.startsWith(currency));}});
test('override language leaves country and currency unchanged',()=>{$('prRegionCountry').value='CA';$('prRegionCountry').onchange();$('prRegionSubdivision').value='CA-QC';$('prRegionSubdivision').onchange();$('prRegionLanguage').value='fr';$('prRegionLanguage').onchange();assert.equal($('prRegionCountry').value,'CA');assert.equal($('prRegionSubdivision').value,'CA-QC');assert.equal(ctx.prSelectedLanguage,'fr');assert.ok($('prRegionCurrency').textContent.startsWith('CAD'));});
test('unsupported local language does not erase selection',()=>{$('prRegionCountry').value='JP';$('prRegionCountry').onchange();assert.equal(ctx.prSelectedLanguage,'fr');assert.ok($('prRegionCurrency').textContent.startsWith('JPY'));assert.ok($('prRegionLanguageNote').textContent.includes('Aucune'));});
console.log(passed+' regional QA checks passed.');
