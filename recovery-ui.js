/* LifeUndo v18 interface controllers. Uses the existing app workspace. */
let activeCaseId=null,radarCandidate=null;
const recoveryEngine=()=>window.LifeUndoRecovery;
function resetRadar(){
 radarCandidate=null;
 $('radarForm').reset();
 $('radarResult').hidden=true;
 $('radarStatus').textContent='';
 configureRadar();
}
function configureRadar(){
 const key=$('radarSituation').value,s=recoveryEngine().scenarios[key];
 $('radarFirstLabel').textContent=s.a;
 $('radarSecondLabel').textContent=s.b||'';
 $('radarSecondWrap').hidden=!s.b;
 $('radarSecond').required=!!s.b;
 $('radarSecond').disabled=!s.b;
 if(!s.b)$('radarSecond').value='';
 radarCandidate=null;$('radarResult').hidden=true;$('radarStatus').textContent='';
}
function launchRadar(merchant=''){
 resetRadar();if(merchant)$('radarMerchant').value=merchant.slice(0,120);
 showScreen('radar');
}
function reviewRadar(){
 const key=$('radarSituation').value,merchant=$('radarMerchant').value.trim(),date=$('radarDeadline').value;
 if(!merchant||merchant.length>120)throw Error('Enter the company, seller or purchase.');
 if(date&&!validDate(date))throw Error('Check the confirmed deadline.');
 const result=recoveryEngine().analyze(key,$('radarFirst').value,$('radarSecond').value);
 radarCandidate={...result,name:merchant,date};
 $('radarAmount').textContent=money(result.amount);
 $('radarExplanation').textContent=result.explanation+'. This is based only on your entries; it is not a verified refund offer.';
 $('radarNext').textContent=result.amount>0?result.next:'No positive difference was found. Recheck the numbers or contact the provider if something still seems wrong.';
 const list=$('radarEvidence');list.replaceChildren();
 for(const t of recoveryEngine().scenarios[key].evidence)el('li',t,list);
 $('radarAdd').disabled=result.amount<=0;
 $('radarResult').hidden=false;$('radarResult').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function saveRadar(){
 if(!radarCandidate||radarCandidate.amount<=0)return;
 const c=radarCandidate;
 if(entries.length>=5000){$('radarStatus').textContent='Workspace limit reached. Export or remove an old record first.';return}
 const same=entries.some(x=>x.status==='Open'&&x.name.toLowerCase().trim()===c.name.toLowerCase().trim()&&x.type===c.type);
 if(same&&!confirm('A similar open case exists. Only add this if it is a separate opportunity; avoid counting the same money twice.'))return;
 const notes=c.explanation+': '+money(c.a)+(recoveryEngine().scenarios[c.key].b?' minus '+money(c.b):'')+'. User-entered amounts; verify eligibility and avoid duplicate claims.';
 const x={id:Date.now()+Math.random(),name:c.name,type:c.type,amount:c.amount,date:c.date,notes:notes.slice(0,500),status:'Open',actual:0,stage:'Not started',follow:'',reference:'',scenario:c.key,evidence:[],history:[]};
 recoveryEngine().recordEvent(x,'Opportunity created with Recovery Radar');
 entries.unshift(x);save();resetRadar();openCase(x.id);
}
function renderRecoveryHome(){
 const engine=recoveryEngine(),root=$('insightItems');root.replaceChildren();
 const queue=engine.queue(entries,localDay());
 for(const item of queue.slice(0,3)){
  const a=el('div','',root);a.className='actionTile';
  const heading=el('strong',item.x.name+' · '+money(item.x.amount),a);
  el('p',item.label,a);
  btn(a,'Open case file',()=>openCase(item.x.id));
 }
 if(!queue.length)el('p','Start a Recovery Radar check or add an opportunity to see your next steps here.',root);
 const confirmed=entries.filter(x=>x.status==='Recovered'),actual=confirmed.reduce((sum,x)=>sum+x.actual,0);
 $('impactCount').textContent=confirmed.length+' recorded '+(confirmed.length===1?'recovery':'recoveries');
 $('impactTotal').textContent=money(actual);
 $('impactAverage').textContent=confirmed.length?money(actual/confirmed.length)+' average recorded recovery':'Your confirmed recoveries will appear here.';
}
function openCase(id){
 activeCaseId=id;
 if(!renderCase()){showScreen('tracker');return}
 showScreen('case');$('screenContent').scrollTop=0;
}
function renderCase(preserveDraft=false){
 const x=entries.find(r=>r.id===activeCaseId);
 if(!x){activeCaseId=null;return false}
 const draft=preserveDraft?$('caseDraft').value:null;const engine=recoveryEngine(),m=engine.metadata(x),s=engine.scenarios[m.scenario],r=engine.readiness(x);
 $('caseName').textContent=x.name;
 $('caseType').textContent=s.title+' · '+x.status;
 $('caseAmount').textContent=money(x.amount);
 $('caseRecovered').textContent=money(x.actual);
 $('caseNext').textContent=engine.nextAction(x,localDay()).label;
 $('caseReadiness').textContent=r.count+' of '+r.total+' items marked ready';
 $('caseProgress').max=r.total;$('caseProgress').value=r.count;
 const evidence=$('caseEvidence');evidence.replaceChildren();
 s.evidence.forEach((t,i)=>{
  const label=el('label','',evidence);label.className='checkline';
  const cb=el('input','',label);cb.type='checkbox';cb.checked=m.evidence.includes(i);
  el('span',t,label);
  cb.onchange=()=>{const ids=new Set(engine.metadata(x).evidence);if(cb.checked)ids.add(i);else ids.delete(i);x.evidence=[...ids].sort((a,b)=>a-b);engine.recordEvent(x,cb.checked?'Evidence item marked ready':'Evidence item marked not ready');save();renderCase(true)};
 });
 $('caseStage').value=x.stage||'Not started';$('caseFollow').value=x.follow||'';$('caseReference').value=x.reference||'';
 $('caseStage').disabled=$('caseFollow').disabled=$('caseReference').disabled=$('caseProgressSave').disabled=x.status!=='Open';
 $('caseStageForm').hidden=x.status!=='Open';$('caseRecordRecovery').hidden=x.status!=='Open';
 $('caseStageSummary').textContent=(x.stage||'Not started')+(x.follow?' · Follow-up '+x.follow:'')+(x.date?' · Deadline '+x.date:'');
 $('caseCalendar').hidden=!validDate(x.follow);
 const h=$('caseHistory');h.replaceChildren();
 if(!m.history.length)el('p','Activity logging begins with your next case update.',h);
 for(const event of m.history.slice().reverse()){
  const row=el('div','',h);row.className='historyRow';el('strong',event.label,row);el('small',new Date(event.at).toLocaleString(),row);
 }
 $('caseDraft').value=draft===null?engine.requestDraft(x):draft;
 $('caseCopyStatus').textContent='';
 return true;
}
function clearWorkflow(){
 activeCaseId=null;resetRadar();
 $('caseName').textContent='';$('caseType').textContent='';$('caseDraft').value='';$('caseReference').value='';$('caseFollow').value='';$('caseStage').value='Not started';$('caseHistory').replaceChildren();$('caseEvidence').replaceChildren();
 if(['case','radar'].includes(currentScreen))showScreen('home');
}
function initRecoveryUI(){
 $('startRadar').onclick=()=>launchRadar();
 $('receiptToRadar').onclick=()=>launchRadar($('reviewMerchant').value.trim());
 $('radarBack').onclick=()=>showScreen('home');
 $('radarSituation').onchange=configureRadar;
 for(const id of ['radarMerchant','radarFirst','radarSecond','radarDeadline'])$(id).oninput=()=>{radarCandidate=null;$('radarResult').hidden=true;$('radarStatus').textContent=''};
 $('radarForm').onsubmit=e=>{e.preventDefault();try{reviewRadar()}catch(err){radarCandidate=null;$('radarResult').hidden=true;$('radarStatus').textContent=err.message}};
 $('radarAdd').onclick=saveRadar;
 $('caseBack').onclick=()=>{activeCaseId=null;showTrackerList();showScreen('tracker')};
 $('caseStageForm').onsubmit=e=>{
  e.preventDefault();const x=entries.find(r=>r.id===activeCaseId&&r.status==='Open');if(!x)return;
  const stage=$('caseStage').value,follow=$('caseFollow').value,reference=$('caseReference').value.trim();
  if(!stages.includes(stage)||(follow&&!validDate(follow))||reference.length>120)return;
  if(stage!==x.stage)recoveryEngine().recordEvent(x,'Stage changed to '+stage);
  if(follow!==(x.follow||''))recoveryEngine().recordEvent(x,follow?'Follow-up scheduled for '+follow:'Follow-up removed');
  if(reference!==(x.reference||''))recoveryEngine().recordEvent(x,'Case reference updated');
  Object.assign(x,{stage,follow,reference});save();renderCase(true);
 };
 $('caseRecordRecovery').onclick=()=>{const x=entries.find(r=>r.id===activeCaseId&&r.status==='Open');if(x){activeCaseId=null;showTrackerList();showScreen('tracker');openRecovery(x)}};
 $('caseCalendar').onclick=()=>{const x=entries.find(r=>r.id===activeCaseId);if(x&&validDate(x.follow))calendar({...x,date:x.follow,name:'Follow-up: '+x.name,id:x.id+'-follow'})};
 $('caseRefreshDraft').onclick=()=>{const x=entries.find(r=>r.id===activeCaseId);if(x){$('caseDraft').value=recoveryEngine().requestDraft(x);$('caseCopyStatus').textContent='Fresh draft generated.'}};
 $('caseCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('caseDraft').value);$('caseCopyStatus').textContent='Draft copied.'}catch{$('caseDraft').select();$('caseCopyStatus').textContent='Select and copy the draft manually.'}};
 $('caseExport').onclick=()=>{const x=entries.find(r=>r.id===activeCaseId);if(x&&confirm('Export a plain-text case file containing your notes, reference and recovery amounts? Share only with a verified recipient.'))download('lifeundo-case-file.txt',recoveryEngine().casePacket(x),'text/plain;charset=utf-8')};
 configureRadar();
}
