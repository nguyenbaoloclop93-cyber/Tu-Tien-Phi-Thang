// Playwright 1.56.1 tests a predicate's immediate return value for truthiness.
// An async predicate returns a truthy Promise even when it resolves to false.
// Poll from Node and await each browser evaluation before checking its value.
import {setTimeout as delay} from 'node:timers/promises';

export async function waitForAsync(page,predicate,arg,{timeout=30000,polling=16}={}){
 if(typeof predicate!=='function')throw new TypeError('The browser predicate must be a function.');
 if(!Number.isFinite(timeout)||timeout<0)throw new RangeError('Timeout must be a non-negative number.');
 if(!Number.isFinite(polling)||polling<=0)throw new RangeError('Polling must be a positive number.');
 // Existing callers use Playwright's default 30-second timeout and RAF polling.
 // A 16 ms Node interval keeps that cadence independent of synthetic page clocks.
 let timer;
 const pollingAbort=new AbortController();
 const expired=timeout>0?new Promise((_,reject)=>{
  timer=setTimeout(()=>{const error=new Error('Async browser predicate did not become truthy within '+timeout+' ms.');error.name='TimeoutError';reject(error)},timeout);
 }):null;
 const bounded=operation=>expired?Promise.race([operation,expired]):operation;
 try{
  for(;;){
   const value=await bounded(page.evaluate(predicate,arg));
   if(Boolean(value))return true;
   await bounded(delay(polling,undefined,{signal:pollingAbort.signal,ref:false}));
  }
 }finally{clearTimeout(timer);pollingAbort.abort()}
}
