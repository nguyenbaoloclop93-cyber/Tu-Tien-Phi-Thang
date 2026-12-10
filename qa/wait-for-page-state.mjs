// Playwright's waitForFunction tests the predicate's return value before
// awaiting it. Promise<false> is truthy, so asynchronous state checks must be
// polled here, where page.evaluate's resolved value is actually inspected.
import {setTimeout as delay} from 'node:timers/promises';
import {performance} from 'node:perf_hooks';

export class PageStateTimeout extends Error {
 constructor(label,timeout,attempts){
  super('Timed out after '+timeout+'ms waiting for '+label+' ('+attempts+' evaluated attempts).');
  this.name='PageStateTimeout';this.code='QA_STATE_TIMEOUT';
 }
}
const navigationError=error=>/Execution context was destroyed|Cannot find context with specified id/i.test(error?.message||'');

export async function waitForPageState(page,predicate,arg,{timeout=30000,polling=50,label='page state',allowNavigation=false}={}){
 if(typeof predicate!=='function'||!Number.isFinite(timeout)||timeout<=0||!Number.isFinite(polling)||polling<0)throw new TypeError('Invalid page-state wait parameters.');
 const deadline=performance.now()+timeout;let attempts=0;
 for(;;){
  const remaining=deadline-performance.now();
  if(remaining<=0)throw new PageStateTimeout(label,timeout,attempts);
  let timer,value;
  try{
   attempts++;
   value=await Promise.race([
    page.evaluate(predicate,arg),
    new Promise((_,reject)=>{timer=setTimeout(()=>reject(new PageStateTimeout(label,timeout,attempts)),remaining)})
   ]);
  }catch(error){
   // Authentication, IndexedDB, closed-page and unexpected application errors
   // remain failures. Only an explicitly expected navigation can be retried.
   if(!allowNavigation||!navigationError(error))throw error;
  }finally{clearTimeout(timer)}
  if(value)return value;
  const left=deadline-performance.now();
  if(left<=0)throw new PageStateTimeout(label,timeout,attempts);
  await delay(Math.min(polling,left));
 }
}
