const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try {
  const p=await b.newPage({viewport:{width:Number(process.env.QA_WIDTH||320),height:640},reducedMotion:'reduce',serviceWorkers:'block'});
  await p.route('**/*',route=>route.request().url().startsWith('file:') ? route.continue() : route.abort());
  await p.addInitScript(()=>{
   const jurisdiction={country:'US',subdivision:'US-NY',method:'self-declared',confirmedAt:'2026-12-01T00:00:00.000Z'};
   localStorage.setItem('pocketresolve-language-v1','en');
   localStorage.setItem('pocketresolve-jurisdiction-v1',JSON.stringify(jurisdiction));
   localStorage.setItem('pocketresolve-legal-acceptance-v1',JSON.stringify({jurisdiction,termsVersion:'2026.12.17-3',privacyVersion:'2026.12.17-3',acceptedAt:'2026-12-01T00:00:00.000Z',method:'explicit-checkboxes',scope:'device-private-beta',ageScreen:'declared-adult-local',regionalPolicyVersion:'2026.12.17-regional-preview-1',supplementVersion:'NY-preview-2026.12.17-1',supplementSha256:'a6a6b70047dce17901aa8eca21ebc2a1b71134fb1f0600947c2322e3991a00dc',legalLanguage:'en'}));
  });
  await p.goto('file://'+path.resolve(process.argv[2]));
  await p.locator('#launchOverlay').waitFor({state:'hidden'});
  await p.locator('#screen-home').waitFor();
  const paste=async()=>{
    await p.evaluate(()=>showScreen('receipt'));
    await p.locator('#receiptText').fill('Juniper Market\n2026-12-05\nShoes 79.90\nTOTAL USD 79.90');
    await p.locator('#extract').click();
    await p.locator('#receiptReviewCard').waitFor();
  };
  await paste();
  const go=p.locator('#prReceiptToMissing');
  await p.locator('#reviewMerchant').fill('');
  await go.click();
  assert.match(await p.locator('#prReceiptToMissingStatus').textContent(),/Review the store name/);
  await p.locator('#reviewMerchant').fill('Juniper Market Reviewed');
  await p.locator('#reviewTotal').fill('79.90');
  await p.locator('#reviewCurrency').fill('EUR');
  await p.locator('#reviewDate').fill('2026-12-05');
  await p.evaluate(()=>{document.getElementById('prMissingName').value='Unsaved case';document.getElementById('prMissingAmount').value='30'});
  p.once('dialog',d=>d.dismiss());await go.click();
  assert(await p.locator('#screen-receipt').isVisible());
  assert.equal(await p.locator('#prMissingAmount').inputValue(),'30');
  p.once('dialog',d=>d.accept());await go.click();
  assert(await p.locator('#screen-tracker').isVisible());
  assert.equal(await p.locator('#prMissingName').inputValue(),'Juniper Market Reviewed');
  assert.equal(await p.locator('#prMissingAmount').inputValue(),'');
  assert.equal(await p.locator('#prMissingDate').inputValue(),'');
  assert.match(await p.locator('#prMissingStatus').textContent(),/does not convert currency/);
  assert.equal(await p.evaluate(()=>entries.length),0);
  await p.locator('#prMissingAmount').fill('42.8');
  await p.locator('#prMissingDate').fill('2026-12-09');
  await p.getByRole('button',{name:'Save case and prepare follow-up'}).click();
  assert.equal(await p.locator('#caseAmount').textContent(),'$42.80');
  assert.equal(await p.locator('#caseRecovered').textContent(),'$0.00');
  assert.match(await p.locator('#caseDraft').inputValue(),/2026-12-09/);
  assert.doesNotMatch(await p.locator('#caseDraft').inputValue(),/79\.90|2026-12-05/);
  assert.equal(await p.evaluate(()=>entries.length),1);
  await p.evaluate(()=>{document.getElementById('prMissingName').value='Not for another workspace';document.getElementById('prMissingRefund').open=true;switchWorkspace(true,[]);});
  assert.equal(await p.locator('#prMissingName').inputValue(),'');
  await p.evaluate(()=>switchWorkspace(false));
  assert.equal(await p.evaluate(()=>entries.length),1);
  const enterSame=async(reference='')=>{
   await paste();await go.click();
   await p.locator('#prMissingName').fill('Juniper Market Reviewed');
   await p.locator('#prMissingAmount').fill('42.80');
   await p.locator('#prMissingDate').fill('2026-12-09');
   if(reference)await p.locator('#prMissingReference').fill(reference);
  };
  await enterSame();
  const submit=p.getByRole('button',{name:'Save case and prepare follow-up',exact:true}), open=p.locator('#prMissingExisting'), separate=p.locator('#prMissingDifferent');
  for(let i=0;i<3;i++){await submit.click();assert(await separate.isVisible());assert.equal(await p.evaluate(()=>entries.length),1);}
  assert(await open.evaluate(x=>x===document.activeElement));
  await p.locator('#prMissingReference').fill('Fictional edit');
  assert(!(await separate.isVisible()));
  await p.locator('#prMissingAmount').press('Enter');
  assert(await separate.isVisible());
  assert.equal(await p.evaluate(()=>entries.length),1);
  await open.click();
  assert.equal(await p.locator('#caseRecovered').textContent(),'$0.00');
  for(const [payment,outstanding,recovered] of [['42.79','$0.01','$42.79'],['0.01','$0.00','$42.80']]){
   await p.locator('#caseRecordRecovery').click();
   await p.locator('#actualAmount').fill(payment);
   await p.getByRole('button',{name:'Record payment',exact:true}).click();
   assert(await p.locator('#recoveryForm').isVisible());
   await p.locator('#prMissingPaymentCheck').check();
   await p.getByRole('button',{name:'Record payment',exact:true}).click();
   assert.equal(await p.locator('#caseAmount').textContent(),outstanding);
   assert.equal(await p.locator('#caseRecovered').textContent(),recovered);
   const win=p.locator('#prRefundWin');
   assert(await win.isVisible());
   assert.equal(await win.getAttribute('data-complete'),payment==='0.01'?'true':null);
   assert.match(await p.locator('#prRefundWinLive').textContent(),payment==='0.01'?/Refund fully recorded/:/Partial refund recorded.*[$]0[.]01 still expected/);
   assert.equal(await p.locator('#casePaymentProgress').getAttribute('max'),'100');
   assert.equal(await p.locator('#casePaymentProgress').evaluate(e=>e.value),payment==='0.01'?100:99);
   assert.equal(await win.locator('.prRefundWinIcon').evaluate(e=>getComputedStyle(e).animationName),'none');
   if(payment==='0.01'){
    await p.emulateMedia({reducedMotion:'no-preference'});
    assert.equal(await win.locator('.prRefundWinIcon').evaluate(e=>getComputedStyle(e).animationName),'prRefundWinNudge');
    await p.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await win.locator('.prRefundWinIcon').evaluate(e=>getComputedStyle(e).animationName),'none');
   }

  }
  await p.locator('#prRefundWinDismiss').click();
  assert(!(await p.locator('#prRefundWin').isVisible()));
  assert(await p.locator('#caseRecordRecovery').evaluate(e=>document.activeElement===e));
  await p.reload();
  await p.locator('#launchOverlay').waitFor({state:'hidden'});
  assert.deepEqual(await p.evaluate(()=>entries.map(x=>[x.actual,x.payments.length])),[[42.8,2]]);
  await p.evaluate(()=>openCase(entries[0].id,'tracker'));
  assert(!(await p.locator('#prRefundWin').isVisible()));
  assert.equal(await p.locator('#casePaymentProgress').evaluate(e=>e.value),100);

  await enterSame('OPEN-B');
  await submit.click(); // Prior refund is closed; this is the first open match.
  assert.equal(await p.evaluate(()=>entries.length),2);
  await enterSame('OPEN-C');await submit.click();
  assert.equal(await p.evaluate(()=>entries.length),2);
  await separate.click();
  assert.equal(await p.evaluate(()=>entries.length),3);
  assert.equal(await p.evaluate(()=>entries.find(x=>x.reference==='OPEN-C').actual),0);
  assert.equal(await p.evaluate(()=>entries.filter(x=>x.actual>0).length),1);
  console.log('PASS posted-only partial versus full milestone, one cent not 100%, calm motion, reduced motion, dismiss focus, no replay on reopen, and refund records preserved.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
