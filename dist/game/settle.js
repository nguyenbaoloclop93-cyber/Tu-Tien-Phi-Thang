import {advance} from './engine.js';
import {difficulty} from './data.js';
const sliceMs=5*60000;
function merge(a,b){
 if(!b)return a;if(!a)return structuredClone(b);
 for(const key of ['elapsed','ms','wins','battles','pills','drops'])a[key]+=b[key];
 for(const key of ['gain','stones','earned','spent'])a[key]=String(BigInt(a[key])+BigInt(b[key]));
 for(const [k,v] of Object.entries(b.dao||{}))a.dao[k]=(a.dao[k]||0)+v;
 const items=new Map();for(const s of [...a.loot,...b.loot]){const m=/^\+(\d+) (.+)$/.exec(s);if(m)items.set(m[2],(items.get(m[2])||0)+Number(m[1]))}
 a.loot=[...items].map(([k,n])=>'+'+n+' '+k);a.reason=b.reason||a.reason;return a;
}
// Every slice and its credited timestamp are committed in the existing per-slot
// transaction. A second tab starts at the saved timestamp, including after a crash.
export async function settleSlot(edit,id,now,forceOffline,action){
 let report=null,done=false,last,skipped=0;
 while(!done){
  last=await edit(id,c=>{
   const elapsed=now-c.lastAt,offline=forceOffline||report!==null||elapsed>15000;
   if(elapsed<0){advance(c,now,offline);done=true;return {harvest:null,result:action?.(c,c.lastAt)}}
   let end=now;
   if(offline&&c.journey.farm.active&&elapsed>sliceMs){
    const credit=Math.min(elapsed,difficulty(c).hours*3600000);skipped+=elapsed-credit;
    c.lastAt=now-credit;end=Math.min(now,c.lastAt+sliceMs);
   }
   const harvest=advance(c,end,offline,report!==null);done=end>=now;
   return {harvest,result:done?action?.(c,end):undefined};
  });
  report=merge(report,last.value.harvest);
  if(!done)await new Promise(resolve=>setTimeout(resolve,0));
 }
 if(report)report.elapsed+=skipped;
 last.value.harvest=report;return last;
}
