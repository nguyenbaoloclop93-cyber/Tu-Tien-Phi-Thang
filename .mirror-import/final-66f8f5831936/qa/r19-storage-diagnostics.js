// QA-only diagnostics. No database/cache is opened and no storage is written.
// Local-storage keys and values are used only for aggregate length accounting.
export function storageErrorDetail(error){
 const text=value=>String(value??'').slice(0,6000);
 return {name:text(error?.name||typeof error),message:text(error?.message??error),code:Number.isFinite(error?.code)?error.code:null,stack:typeof error?.stack==='string'?text(error.stack):null};
}

export function createStorageDiagnostics(win=globalThis,{estimateTimeoutMs=2000,maxLocalKeys=10000,maxFailures=8}={}){
 const methods=[['IDBObjectStore.add',win.IDBObjectStore?.prototype,'add'],['IDBObjectStore.put',win.IDBObjectStore?.prototype,'put'],['Storage.setItem',win.Storage?.prototype,'setItem'],['Date.now',win.Date||Date,'now']].map(([name,owner,key])=>({name,owner,key,original:owner?.[key]}));
 let failures=[];
 const native=fn=>typeof fn==='function'&&Function.prototype.toString.call(fn).includes('[native code]');
 const prototypeRestoration=()=>methods.map(({name,owner,key,original})=>({name,available:typeof original==='function',sameAsBaseline:owner?.[key]===original,baselineNative:native(original),currentNative:native(owner?.[key])}));
 const localFootprint=()=>{
  try{
   const storage=win.localStorage,entryCount=storage.length;let measuredEntries=0,utf16CodeUnits=0;
   for(let i=0;i<Math.min(entryCount,maxLocalKeys);i++){const key=storage.key(i);if(key===null)continue;const value=storage.getItem(key);utf16CodeUnits+=key.length+(value?.length||0);measuredEntries++;}
   return {status:'READ_ONLY_AGGREGATE',entryCount,measuredEntries,complete:measuredEntries===entryCount,approximateUTF16Bytes:utf16CodeUnits*2,retainedKeys:0,retainedValues:0,limit:maxLocalKeys,note:'String-length estimate, not the browser storage quota accounting.'};
  }catch(error){return {status:'UNAVAILABLE',error:storageErrorDetail(error)};}
 };
 const estimate=async()=>{
  if(typeof win.navigator?.storage?.estimate!=='function')return {status:'UNSUPPORTED'};
  let timer;
  try{
   const value=await Promise.race([win.navigator.storage.estimate(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Storage estimate timed out')),estimateTimeoutMs);})]);
   const finite=n=>Number.isFinite(n)&&n>=0?n:null,usageBytes=finite(value?.usage),quotaBytes=finite(value?.quota),usageDetails={};
   for(const [key,bytes]of Object.entries(value?.usageDetails||{}))if(finite(bytes)!==null)usageDetails[key]=bytes;
   return {status:'ESTIMATED',usageBytes,quotaBytes,availableBytes:usageBytes!==null&&quotaBytes!==null?Math.max(0,quotaBytes-usageBytes):null,usageFraction:usageBytes!==null&&quotaBytes>0?usageBytes/quotaBytes:null,usageDetails,note:'Origin estimate may be padded or rounded; it does not prove which request exhausted a quota.'};
  }catch(error){return {status:'UNAVAILABLE',error:storageErrorDetail(error)};}finally{clearTimeout(timer);}
 };
 return {
  beginCheck(){failures=[];},
  recordFailure(api,error,callSite){
   // Observation must never change the original API's return or rejection.
   try{failures.push({api,error:storageErrorDetail(error),callSite:String(callSite||'').slice(0,6000)});if(failures.length>maxFailures)failures.shift();}catch{}
  },
  failures:()=>failures.map(row=>({...row,error:{...row.error}})),
  prototypeRestoration,
  async sample(label){return {label,at:new Date().toISOString(),origin:win.location?.origin??null,estimate:await estimate(),localStorage:localFootprint(),prototypeRestoration:prototypeRestoration(),readOnly:true,databasesOpened:0,cachesOpened:0,storageWrites:0};}
 };
}

// Only the already verified synthetic QA storage namespace is passed here.
// No global prototype or runtime module is patched. Original promises, errors,
// values and arguments remain unchanged; observers retain API names/stacks only.
export function traceStorageCalls(storage,probe){
 const facade={...storage};
 for(const api of ['addSlot','editSlot','importSlot','acquireWriter','releaseWriter','rawSlot','listSlots','exportSlot','preservedSlots']){
  const original=storage[api];if(typeof original!=='function')continue;
  facade[api]=function(...args){
   const callSite=new Error('QA storage call: '+api).stack;
   try{const result=Reflect.apply(original,storage,args);if(result&&typeof result.then==='function')result.then(undefined,error=>{probe.recordFailure(api,error,callSite);});return result;}
   catch(error){probe.recordFailure(api,error,callSite);throw error;}
  };
 }
 return facade;
}
