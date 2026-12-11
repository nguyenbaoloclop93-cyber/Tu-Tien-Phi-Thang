// One bounded cleanup of regenerable HTTP assets from a completed synthetic run.
// This module has no IndexedDB/localStorage calls and no CacheStorage.delete.
import {inventoryAssetURLs,inventoryQaCaches,QA_CACHE_ORIGIN} from './r19-cache-inventory.js';

export const R19_CACHE_CLEANUP_SCOPE=Object.freeze({
 origin:QA_CACHE_ORIGIN,
 cacheName:'tu-tien-shell-0.4.27-site-r4-r19',
 prefix:'/site-r4-qa-2264fb771fd7cd2e/',
 entries:633,
 decodedBodyBytes:5306764,
 releaseId:'0.4.27-site-r4-r19',
 serviceWorkerSHA256:'62003d61e5a095a833f24877c2b58e96bcac78d4fd53da2ac8f5668759b61d7f'
});
const fail=message=>{throw Error(message);};
const check=(condition,message)=>{if(!condition)fail(message);};
const hash=async(crypto,bytes)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
const targetIdentity=targets=>JSON.stringify(targets.map(({asset,url,bodyBytes,bodySHA256,contentType})=>({asset,url,bodyBytes,bodySHA256,contentType})).sort((a,b)=>a.url.localeCompare(b.url)));
const policyIdentity=policy=>JSON.stringify(['gitHead','serviceWorkerSHA256','inventoryHarnessSHA256','cleanupHarnessSHA256','releaseId'].map(key=>[key,policy?.[key]]));

function validatePolicy(policy,activePrefix){
 const scope=R19_CACHE_CLEANUP_SCOPE;
 check(policy?.releaseId===scope.releaseId&&policy.serviceWorkerSHA256===scope.serviceWorkerSHA256,'Runtime cache policy changed');
 check(/^[a-f0-9]{40}$/.test(policy.gitHead||'')&&['inventoryHarnessSHA256','cleanupHarnessSHA256'].every(key=>/^[a-f0-9]{64}$/.test(policy[key]||'')),'Missing source-bound cleanup policy');
 check(/^\/site-r4-qa-[a-f0-9]{16}\/$/.test(activePrefix||'')&&activePrefix!==scope.prefix,'Active QA scope must be different and preserved');
}

function validateTargets(targets,assetPaths){
 const scope=R19_CACHE_CLEANUP_SCOPE,allowed=inventoryAssetURLs(assetPaths),seen=new Set();
 check(Array.isArray(targets)&&targets.length===scope.entries,'Exact approved target count changed');
 let total=0;
 for(const target of targets){
  const known=allowed.get(target.url);
  check(known&&known.prefix===scope.prefix&&target.prefix===scope.prefix&&target.asset===known.asset,'Unknown URL or scope in cleanup proof');
  check(target.url===scope.origin+scope.prefix+target.asset&&!seen.has(target.url),'Duplicate or noncanonical cleanup URL');
  check(Number.isSafeInteger(target.bodyBytes)&&target.bodyBytes>=0&&/^[a-f0-9]{64}$/.test(target.bodySHA256||'')&&typeof target.contentType==='string','Missing response body proof');
  seen.add(target.url);total+=target.bodyBytes;
 }
 check(total===scope.decodedBodyBytes,'Approved decoded body total changed');
 return targets.map(target=>({...target})).sort((a,b)=>a.url.localeCompare(b.url));
}

export async function prepareExactQaCleanup(inventory,{sourcePolicy,assetPaths,activePrefix,crypto=globalThis.crypto}={}){
 validatePolicy(sourcePolicy,activePrefix);
 check(inventory?.kind==='R19_EXACT_QA_HTTP_CACHE_INVENTORY'&&inventory.origin===QA_CACHE_ORIGIN&&inventory.status==='COMPLETE_READ_ONLY_INVENTORY'&&!inventory.limited&&!inventory.errors?.length&&inventory.cacheNamesStable===true,'A complete stable read-only inventory is required');
 check(inventory.cleanupPerformed===false&&inventory.deletedEntries===0&&inventory.databasesOpened===0,'Inventory preservation proof changed');
 const rows=inventory.rows.filter(row=>row.cache===R19_CACHE_CLEANUP_SCOPE.cacheName);
 check(rows.length===1&&inventory.eligibleEntries===R19_CACHE_CLEANUP_SCOPE.entries,'Unexpected cache or additional eligible target set');
 const targets=validateTargets(rows[0].targets,assetPaths);
 return {kind:'R19_EXACT_QA_CACHE_CLEANUP_PLAN',sourcePolicy:{...sourcePolicy},activePrefix,scope:R19_CACHE_CLEANUP_SCOPE,targets,targetProofSHA256:await hash(crypto,new TextEncoder().encode(targetIdentity(targets))),status:'PREPARED_NO_MUTATION',cacheEntryDeletes:0,databasesOpened:0,localStorageCalls:0};
}

async function responseProof(response,expected,crypto,deadline){
 check(response&&response.status===200&&response.type!=='opaque'&&!response.redirected,'Target response is no longer successful and readable');
 check((response.headers.get('content-type')||'')===expected.contentType,'Target content type changed');
 const chunks=[];let size=0;
 if(response.body){
  const reader=response.body.getReader();
  try{while(true){
   const remaining=deadline-performance.now();check(remaining>0,'Cleanup verification time budget reached');
   let timer,result;try{result=await Promise.race([reader.read(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Cleanup response read timed out')),remaining);})]);}finally{clearTimeout(timer);}
   if(result.done)break;size+=result.value.byteLength;check(size<=expected.bodyBytes,'Target body length changed');chunks.push(result.value);
  }}catch(error){await reader.cancel().catch(()=>{});throw error;}finally{reader.releaseLock();}
 }
 check(size===expected.bodyBytes,'Target body length changed');
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 check(await hash(crypto,bytes)===expected.bodySHA256,'Target body hash changed');
}

function splitKeys(requests,targets){
 const prefix=R19_CACHE_CLEANUP_SCOPE.origin+R19_CACHE_CLEANUP_SCOPE.prefix,expected=new Set(targets.map(target=>'GET '+target.url)),own=[],other=[];
 for(const request of requests){const key=request.method+' '+request.url;(request.url.startsWith(prefix)?own:other).push(key);}
 check(own.length===expected.size&&new Set(own).size===expected.size&&own.every(key=>expected.has(key)),'Target key set changed or contains an unknown entry');
 return {own:own.sort(),other:other.sort()};
}

export async function executeExactQaCleanup(win,plan,{sourcePolicy,assetPaths,activePrefix}={}){
 const scope=R19_CACHE_CLEANUP_SCOPE,maxMs=30000,started=performance.now(),deadline=started+maxMs;
 const receipt={kind:'R19_EXACT_QA_CACHE_CLEANUP_RECEIPT',sourcePolicy,activePrefix,scope,planProofSHA256:plan?.targetProofSHA256,status:'ABORTED_BEFORE_MUTATION',revalidatedBeforeDeletion:false,cacheEntryDeletesAttempted:0,deletedEntries:0,deletedBodyBytes:0,deletedTargets:[],errors:[],cacheHandlesOpened:0,cacheStorageDeletes:0,databasesOpened:0,localStorageCalls:0,quotaOrSecurityChanges:0,cleanupPerformed:false};
 try{
  check(win.location?.origin===scope.origin,'Cleanup requires the exact approved origin');
  validatePolicy(sourcePolicy,activePrefix);
  check(plan?.kind==='R19_EXACT_QA_CACHE_CLEANUP_PLAN'&&plan.status==='PREPARED_NO_MUTATION'&&plan.activePrefix===activePrefix,'Cleanup plan is missing or stale');
  check(policyIdentity(plan.sourcePolicy)===policyIdentity(sourcePolicy),'Source changed since inventory');
  const targets=validateTargets(plan.targets,assetPaths),proof=await hash(win.crypto||globalThis.crypto,new TextEncoder().encode(targetIdentity(targets)));
  check(proof===plan.targetProofSHA256,'Cleanup plan proof changed');
  const observed=await inventoryQaCaches(win,{assetPaths,maxMs:Math.min(20000,maxMs)}),revalidated=await prepareExactQaCleanup(observed,{sourcePolicy,assetPaths,activePrefix,crypto:win.crypto||globalThis.crypto});
  check(revalidated.targetProofSHA256===proof,'Cached response set changed since inventory');
  check(await win.caches.has(scope.cacheName),'The approved existing cache disappeared');
  // Cache API exposes deletion only through a handle. Recheck every key/body
  // after acquiring this exact existing cache; an empty/replaced cache aborts.
  const cache=await win.caches.open(scope.cacheName);receipt.cacheHandlesOpened=1;
  const before=splitKeys(await cache.keys(),targets);
  for(const target of targets){check(performance.now()<deadline,'Cleanup verification time budget reached');await responseProof(await cache.match(target.url),target,win.crypto||globalThis.crypto,deadline);}
  const atDeletion=splitKeys(await cache.keys(),targets);
  check(JSON.stringify(before.other)===JSON.stringify(atDeletion.other),'Unrelated cache keys changed before deletion');
  check(await win.caches.has(scope.cacheName),'The approved cache disappeared before deletion');
  receipt.revalidatedBeforeDeletion=true;
  for(const target of targets){
   check(performance.now()<deadline,'Cleanup deletion time budget reached');
   receipt.cacheEntryDeletesAttempted++;
   check(await cache.delete(target.url),'A target disappeared during deletion; stopped');
   receipt.deletedEntries++;receipt.deletedBodyBytes+=target.bodyBytes;receipt.deletedTargets.push(target.url);receipt.cleanupPerformed=true;
  }
  const after=await cache.keys(),ownPrefix=scope.origin+scope.prefix,afterOther=new Set(after.filter(request=>!request.url.startsWith(ownPrefix)).map(request=>request.method+' '+request.url));
  receipt.after={targetEntriesRemaining:after.filter(request=>request.url.startsWith(ownPrefix)).length,otherEntriesBefore:before.other.length,otherEntriesAfter:afterOther.size,missingOtherKeyCount:before.other.filter(key=>!afterOther.has(key)).length,cacheNameStillPresent:await win.caches.has(scope.cacheName)};
  check(receipt.after.targetEntriesRemaining===0&&receipt.after.missingOtherKeyCount===0&&receipt.after.cacheNameStillPresent,'Post-cleanup preservation check failed');
  receipt.status='CLEANED_EXACT_APPROVED_HTTP_ASSETS';
 }catch(error){receipt.status=receipt.deletedEntries?'PARTIAL_DELETE_STOPPED':'ABORTED_BEFORE_MUTATION';receipt.errors.push({name:String(error?.name||'Error'),message:String(error?.message||error).slice(0,600)});}
 receipt.elapsedMs=performance.now()-started;
 receipt.limitations=['Cache entry deletion is not a multi-entry transaction; a mid-operation error is retained as PARTIAL_DELETE_STOPPED.','Only the exact approved historical prefix can be removed. The new active QA prefix, other cache keys, all IndexedDB and localStorage are preserved.','This regenerable HTTP artifact cleanup tests a hypothesis; success does not establish the cause of a prior quota exception.'];
 return receipt;
}
