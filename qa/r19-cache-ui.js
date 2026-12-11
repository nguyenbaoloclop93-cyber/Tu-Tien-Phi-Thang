import {inventoryQaCaches} from './r19-cache-inventory.js';
import {prepareExactQaCleanup,executeExactQaCleanup} from './r19-cache-cleanup.js';

export function installCacheArtifactUI(cfg){
 const inventoryButton=document.querySelector('#read-cache-inventory'),prepareButton=document.querySelector('#prepare-cache-cleanup'),executeButton=document.querySelector('#execute-cache-cleanup'),runButton=document.querySelector('#run');
 const inventoryOutput=document.querySelector('#cache-inventory'),summary=document.querySelector('#cache-inventory-summary'),savedOutput=document.querySelector('#cache-inventory-saved'),cleanupStatus=document.querySelector('#cache-cleanup-status');
 let latestInventory,latestPolicy,plan,planSaved=false,busy=false;
 const getPolicy=async()=>{const response=await fetch('/_qa/cache-inventory-policy',{cache:'no-store'});if(!response.ok)throw Error('Cache inventory policy unavailable');return response.json();};
 const save=async(phase,record)=>{
  const rawJSON=JSON.stringify(record,null,2),response=await fetch('/_qa/cache-artifact-result',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phase,sourcePolicy:record.sourcePolicy,rawJSON})}),saved=await response.json();
  if(!response.ok||saved.saved!==true)throw Error('QA cache evidence was not saved: '+(saved.message||response.status));
  savedOutput.textContent=phase+' evidence saved: '+saved.file+' — SHA256 '+saved.sha256;
  return saved;
 };
 const action=async fn=>{
  if(busy||document.querySelector('#status').textContent==='RUNNING')throw Error('Wait for the current QA operation to finish');
  busy=true;const priorRunDisabled=runButton.disabled;runButton.disabled=true;inventoryButton.disabled=true;prepareButton.disabled=true;executeButton.disabled=true;
  try{await fn();}catch(error){cleanupStatus.textContent='Operation stopped: '+String(error?.message||error);}
  finally{busy=false;runButton.disabled=priorRunDisabled;inventoryButton.disabled=false;prepareButton.disabled=false;executeButton.disabled=!planSaved;}
 };
 inventoryButton.onclick=()=>action(async()=>{
  plan=null;planSaved=false;latestInventory=null;
  latestPolicy=await getPolicy();const result=await inventoryQaCaches(window,{assetPaths:latestPolicy.assetPaths}),{assetPaths,...sourcePolicy}=latestPolicy;
  latestInventory={sourcePolicy,...result};inventoryOutput.textContent=JSON.stringify(latestInventory,null,2);
  summary.textContent=result.status+' — '+result.eligibleEntries+' exact QA assets, '+result.measuredBodyBytes+' decoded body bytes; no cleanup performed.';
  await save('inventory',latestInventory);
 });
 prepareButton.onclick=()=>action(async()=>{
  plan=null;planSaved=false;
  if(!latestInventory||!latestPolicy)throw Error('Read and save a complete cache inventory first');
  const current=await getPolicy();if(JSON.stringify(current)!==JSON.stringify(latestPolicy))throw Error('Source policy changed; read a fresh inventory');
  const {assetPaths,...sourcePolicy}=current;
  plan=await prepareExactQaCleanup(latestInventory,{sourcePolicy,assetPaths,activePrefix:cfg.base});
  document.querySelector('#cache-cleanup-plan').textContent=JSON.stringify(plan,null,2);
  await save('plan',plan);planSaved=true;
  cleanupStatus.textContent='PREPARED_NO_MUTATION — review proof '+plan.targetProofSHA256+'; only '+plan.scope.entries+' completed-QA HTTP entries are eligible.';
 });
 executeButton.onclick=()=>action(async()=>{
  if(!planSaved||!plan)throw Error('A saved, reviewed exact cleanup plan is required');
  planSaved=false;const {assetPaths,...sourcePolicy}=await getPolicy();
  const receipt=await executeExactQaCleanup(window,plan,{sourcePolicy,assetPaths,activePrefix:cfg.base});
  document.querySelector('#cache-cleanup-receipt').textContent=JSON.stringify(receipt,null,2);
  cleanupStatus.textContent=receipt.status+' — '+receipt.deletedEntries+' exact HTTP assets removed; '+receipt.deletedBodyBytes+' decoded body bytes.';
  await save('cleanup',receipt);plan=null;
 });
}
