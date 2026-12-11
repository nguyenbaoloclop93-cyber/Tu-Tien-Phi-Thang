import {advance} from './engine.js';
import {difficulty} from './data.js';
import {log} from './adventure.js';
import {ensureMissions} from './missions.js';
import {economicFrame,recordEconomicTransition} from './pham-gioi/economy-observations.js';
import {observeWorkflowProgress,quarantineWorkflowSamples,rebaseWorkflowObservation} from './pham-gioi/workflow-policy.js';
import {rewardFrame,settleRewardOverflow} from './reward-settlement.js';
import {syncGrades} from './trades/effects.js';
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
// Persist each slice's aggregate with the timestamp in a per-slot transaction.
// Interrupted sessions resume from lastAt without replaying already credited time.
export async function settleSlot(edit,id,now,forceOffline,action){
 let done=false,last;
 const apply=(c,t)=>{
  if(!action)return undefined;
  const before=c.phamGioi?.resources?.economy?economicFrame(c):null,plan=c.phamGioi?.workflows?.active;
  if(plan?.status==='running'){observeWorkflowProgress(c,t);quarantineWorkflowSamples(c,'Thao tác thủ công xen vào kế hoạch',t);}
  const result=action(c,t);
  if(before)recordEconomicTransition(c,before,{source:'manual',now:t});
  if(plan?.id===c.phamGioi?.workflows?.active?.id){
   observeWorkflowProgress(c,t,{external:true});
   // Studies have no immutable canonical receipt. A manual stop/restart of the
   // same type and target must not inherit ownership from the previous study.
   if(plan?.measure?.owner?.kind==='study'){plan.measure.owner=null;plan.measure.step='';}
  }
  return result;
 };
 while(!done){
  last=await edit(id,c=>{
   // Preserve the legacy UTC adoption anchor before capped replay moves lastAt.
   ensureMissions(c,c.lastAt);
   const prior=c.offlineRun?.version===1?c.offlineRun:null;
   const elapsed=now-c.lastAt,offline=forceOffline||!!prior||elapsed>15000;
   if(elapsed<0){advance(c,now,offline);done=true;return {harvest:null,result:apply(c,c.lastAt)}}
   let end=now,skipped=0;
   if(offline&&(c.journey.farm.active||c.masterOps?.auto.enabled||c.optimization?.automation.enabled||c.phamGioi?.resources?.production?.enabled||c.phamGioi?.resources?.daoPlanner?.enabled||['waiting','battle'].includes(c.phamGioi?.challenges?.sweep?.phase))&&elapsed>sliceMs){
    const credit=Math.min(elapsed,difficulty(c).hours*3600000);
    skipped=elapsed-credit;
    c.lastAt=now-credit;if(skipped)rebaseWorkflowObservation(c,c.lastAt,'Khoảng vượt trần ngoại tuyến không được quan sát');end=Math.min(now,c.lastAt+sliceMs);
   }
   const beforeRewards=rewardFrame(c);
   const harvest=advance(c,end,offline,offline);
   if(beforeRewards){syncGrades(c);settleRewardOverflow(c,beforeRewards);}
   if(harvest){
    const aggregate=merge(prior?.report||null,harvest);
    aggregate.elapsed+=skipped;
    c.offlineRun={version:1,report:aggregate};
   }
   done=end>=now;
   if(done){
    const aggregate=c.offlineRun?.version===1?c.offlineRun.report:null;
    if(aggregate){
     const elapsedText=aggregate.elapsed<60000?Math.floor(aggregate.elapsed/1000)+' giây':Math.floor(aggregate.elapsed/60000)+' phút';
     const qi=String(BigInt(aggregate.gain)/1000n);
     log(c,'offline','Trở về sau '+elapsedText+' · +'+qi+' tu vi.',end);
     delete c.offlineRun;
    }
    return {harvest:aggregate,result:apply(c,end)};
   }
   return {harvest:null,result:undefined};
  });
  if(!done)await new Promise(resolve=>setTimeout(resolve,0));
 }
 return last;
}
