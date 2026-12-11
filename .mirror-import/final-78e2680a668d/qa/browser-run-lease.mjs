// QA server coordination only. A server process owns one fresh synthetic scope;
// completing a run does not make that scope fresh or release it for another run.
export class BrowserRunLeaseError extends Error {
 constructor(status,code,message){super(message);this.name='BrowserRunLeaseError';this.status=status;this.code=code;}
}
const fail=(status,code,message)=>{throw new BrowserRunLeaseError(status,code,message);};
const nonceValid=value=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);

export function createBrowserRunLease({runId,runtimePrefix}){
 if(typeof runId!=='string'||!runId||typeof runtimePrefix!=='string'||!runtimePrefix)throw new TypeError('A QA run needs its exact server scope.');
 let ownerNonce=null,finished=false;
 const request=value=>{
  if(!record(value)||value.runId!==runId)fail(403,'WRONG_RUN','This request belongs to a different QA server run.');
  if(!nonceValid(value.ownerNonce))fail(400,'INVALID_OWNER','A dashboard UUID is required.');
 };
 const owner=value=>{
  request(value);
  if(ownerNonce===null)fail(409,'RUN_NOT_CLAIMED','Claim the fresh QA scope before accessing it.');
  if(value.ownerNonce!==ownerNonce)fail(403,'WRONG_OWNER','This dashboard does not own the claimed QA run.');
  if(finished)fail(409,'RUN_FINISHED','This QA scope has finished. Start a new server for a fresh scope.');
 };
 return {
  claim(value){
   request(value);
   if(ownerNonce!==null)fail(409,'RUN_ALREADY_CLAIMED','This QA scope was already claimed. Start a new server; do not reuse or clear its database.');
   ownerNonce=value.ownerNonce;return {claimed:true,runId};
  },
  assertRunningOwner(value){owner(value);return {owned:true,runId};},
  acceptResult(value){
   owner(value);
   const report=value.report;
   if(!record(report)||report.runtimePrefix!==runtimePrefix||report.runLease?.runId!==runId||report.runLease?.claimed!==true||!Array.isArray(report.checks)||!Array.isArray(report.errors)||!['PASS','FAIL','STALE_SOURCE_RETRY_REQUIRED'].includes(report.status))
    fail(400,'INVALID_REPORT','The final report must belong to this claimed QA scope.');
   // Reserve the one final submission synchronously, before any async file IO.
   const accepted=structuredClone(report);finished=true;return accepted;
  },
  snapshot(){return {runId,state:finished?'FINISHED':ownerNonce===null?'UNCLAIMED':'RUNNING'};}
 };
}
