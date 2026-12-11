import {SECT_VERSION,SECTS,SECT_RANKS,TASKS,SHOP,BUILDINGS,ROLES,ASSIGNMENTS,LIMITS,DAY_MS,DAY_OFFSET} from './catalog.js';
export {SECT_VERSION};
export const dict=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export const own=(o,k)=>typeof k==='string'&&!!o&&Object.hasOwn(o,k);
export const validTime=t=>integer(t,0,8640000000000000);
const forbidden=k=>['__proto__','prototype','constructor'].includes(k);
export const text=(v,min=0,max=100)=>typeof v==='string'&&v.length>=min&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v);
export const dayAt=t=>{if(!validTime(t))throw Error('Mốc thời gian tông môn không hợp lệ.');return Math.floor((t+DAY_OFFSET)/DAY_MS)};
export function newDaily(period){return {period,tasksClaimed:[],donationPoints:0,purchases:{},stipendClaimed:false}}
export function newSect(c,now=c.lastAt){if(!validTime(now)||!validTime(c.lastAt))throw Error('Mốc thời gian tông môn không hợp lệ.');const clock=Math.max(now,c.lastAt);return {version:SECT_VERSION,revision:0,clock,activeId:null,memberships:{},daily:newDaily(dayAt(clock)),activeTask:null,switchReadyAt:0,founded:null,receipts:[]}}
const map=(v,max,check)=>dict(v)&&Object.keys(v).length<=max&&Object.entries(v).every(([k,z])=>!forbidden(k)&&check(k,z));
const list=(v,max,check)=>Array.isArray(v)&&v.length<=max&&v.every(check)&&new Set(v).size===v.length;
function safeExtensions(value,depth=0){
 if(depth>20)return false;
 if(!value||typeof value!=='object')return true;
 return Object.keys(value).every(k=>!forbidden(k)&&safeExtensions(value[k],depth+1));
}
export function validSect(c){
 try{
  const s=c.sect;if(s===undefined)return true;
  if(!dict(s)||s.version!==SECT_VERSION||!integer(s.revision)||!validTime(s.clock)||!validTime(s.switchReadyAt)||!safeExtensions(s))return false;
  if(!map(s.memberships,4,(id,m)=>(own(SECTS,id)||id==='founded')&&dict(m)&&integer(m.rank,0,9)&&integer(m.contribution,0,LIMITS.points)&&integer(m.merit,m.contribution,LIMITS.points)&&validTime(m.joinedAt)&&m.joinedAt<=s.clock&&integer(m.taskClaims)&&integer(m.donations)&&
    (id==='founded'?m.rank>=8:m.rank<=7)))return false;
  if(s.activeId!==null&&!own(s.memberships,s.activeId))return false;
  const d=s.daily;
  if(!dict(d)||!integer(d.period)||d.period!==dayAt(s.clock)||!list(d.tasksClaimed,LIMITS.dailyTasks,id=>own(TASKS,id))||!integer(d.donationPoints,0,LIMITS.dailyDonationPoints)||typeof d.stipendClaimed!=='boolean'||!map(d.purchases,Object.keys(SHOP).length,(id,n)=>own(SHOP,id)&&integer(n,0,SHOP[id].stock)))return false;
  const a=s.activeTask;
  if(a!==null&&(!dict(a)||!own(TASKS,a.id)||!integer(a.baseline)||(a.baselineMs!==undefined&&(!integer(a.baselineMs)||a.id!=='cultivate'))||!validTime(a.startedAt)||a.startedAt>s.clock||!own(s.memberships,a.affiliationId)||a.affiliationId!==s.activeId))return false;
  if(!list(s.receipts,LIMITS.receipts,x=>text(x,1,100)))return false;
  const f=s.founded;
  if(f===null)return !own(s.memberships,'founded');
  if(!dict(f)||!text(f.name,2,32)||f.name.trim()!==f.name||!validTime(f.foundedAt)||f.foundedAt>s.clock||!integer(f.serial,0,LIMITS.maxDisciples)||!integer(f.completedAssignments)||!own(s.memberships,'founded'))return false;
  if(!dict(f.buildings)||!Object.keys(BUILDINGS).every(k=>integer(f.buildings[k],0,LIMITS.buildingsMax)))return false;
  if(!Array.isArray(f.disciples)||f.disciples.length>Math.min(LIMITS.maxDisciples,3+f.buildings.hall*2)||f.disciples.length!==f.serial||new Set(f.disciples.map(z=>z?.id)).size!==f.disciples.length)return false;
  for(const z of f.disciples){
   if(!dict(z)||!/^disciple[1-9]$/.test(z.id)||Number(z.id.slice(8))>f.serial||!text(z.name,2,40)||!own(ROLES,z.roleId)||!validTime(z.joinedAt)||z.joinedAt>s.clock||!integer(z.completed))return false;
   if(z.assignment===null)continue;
   const job=z.assignment,t=ASSIGNMENTS[job?.id];
   if(!dict(job)||!t||t.roleId!==z.roleId||!validTime(job.startedAt)||job.startedAt>s.clock||!validTime(job.readyAt)||job.readyAt-job.startedAt!==t.durationMs||!integer(job.quantity,1,3))return false;
  }
  return true;
 }catch{return false}
}
export function snapshotSect(c,now=c.lastAt){
 if(!validTime(now)||!validTime(c.lastAt))throw Error('Mốc thời gian tông môn không hợp lệ.');
 if(!validSect(c))throw Error(c.sect?.version>SECT_VERSION?'Dữ liệu tông môn thuộc phiên bản mới hơn.':'Dữ liệu tông môn không hợp lệ.');
 const s=c.sect?structuredClone(c.sect):newSect(c,now);
 s.clock=Math.max(now,c.lastAt,s.clock);const period=dayAt(s.clock);
 if(period>s.daily.period)s.daily={...s.daily,...newDaily(period)};
 return s;
}
