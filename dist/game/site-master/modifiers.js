import {validMasterV2,nextMasterModifierBoundary} from './stat-runtime.js';
import {statDefinition,STAT_CATALOG} from './stat-catalog.js';

// Legacy contributions are already present in base. Only explicit master-ledger
// entries are applied here; this adapter never re-enumerates equipment/companions.
const badKeys=new Set(['__proto__','prototype','constructor']);
const identifier=x=>typeof x==='string'&&x.length>0&&x.length<=160&&!badKeys.has(x);
export function aggregateModifiers(base,entries=[],{targetId='character',now=0,includeTemporary=true}={}){
 if(!Array.isArray(entries)||entries.length>2048)throw Error('Danh sách thuộc tính không hợp lệ.');
 if(!Number.isFinite(now)||now<0)throw Error('Mốc thời gian thuộc tính không hợp lệ.');
 const sums=new Map(),seen=new Map(),deferred=[];
 for(const row of entries){
  if(!row||!identifier(row.sourceId)||!identifier(row.targetId)||!identifier(row.statId)||!['add','multiplyBps'].includes(row.operation)||!Number.isFinite(row.value)||Math.abs(row.value)>Number.MAX_SAFE_INTEGER)throw Error('Nguồn thuộc tính không hợp lệ.');
  if(row.origin!=='master')throw Error('Nguồn legacy không được cộng lần hai.');
  if(!['permanent','combat'].includes(row.scope)||row.expiry!==undefined&&(!Number.isSafeInteger(row.expiry)||row.expiry<0))throw Error('Phạm vi thuộc tính không hợp lệ.');
  if(row.operation==='multiplyBps'&&(!Number.isSafeInteger(row.value)||row.value < -10000||row.value>1000000))throw Error('Hệ số thuộc tính không hợp lệ.');
  if(row.targetId!==targetId||(!includeTemporary&&row.scope==='combat')||(row.expiry!==undefined&&row.expiry<=now))continue;
  const def=statDefinition(row.statId);
  if(!def?.consumer){deferred.push({sourceId:row.sourceId,statId:row.statId,reason:'consumer_unavailable'});continue;}
  const key=JSON.stringify([row.sourceId,row.targetId,def.consumer,row.operation]);
  const signature=JSON.stringify([row.value,row.scope,row.expiry??null]);
  if(seen.has(key)){if(seen.get(key)!==signature)throw Error('Nguồn thuộc tính trùng nhưng khác giá trị.');continue;}
  seen.set(key,signature);
  const sum=sums.get(def.consumer)||{add:0,multiplyBps:0};
  sum[row.operation]+=row.value;
  if(!Number.isFinite(sum[row.operation])||Math.abs(sum[row.operation])>Number.MAX_SAFE_INTEGER)throw Error('Tổng thuộc tính vượt miền số an toàn.');
  sums.set(def.consumer,sum);
 }
 const values={...base};
 for(const [key,sum] of sums){
  if(!Number.isFinite(values[key]))throw Error('Thiếu đích thuộc tính đang hoạt động.');
  const value=(values[key]+sum.add)*Math.max(0,1+sum.multiplyBps/10000);
  if(!Number.isFinite(value)||Math.abs(value)>Number.MAX_SAFE_INTEGER)throw Error('Thuộc tính vượt miền số an toàn.');
  values[key]=value;
 }
 return {values,applied:seen.size,deferred};
}
export function applyCharacterModifiers(c,base,{includeTemporary=false,now=c.lastAt||0}={}){
 if(c.master?.version!==1||!c.master.modifiers?.length)return base;
 return aggregateModifiers(base,c.master.modifiers,{targetId:'character',now,includeTemporary}).values;
}
export function nextModifierBoundary(c,at=c.lastAt||0){
 if(c.master?.version===2)return nextMasterModifierBoundary(c,at);
 if(c.master?.version!==1||!Array.isArray(c.master.modifiers))return Infinity;
 let boundary=Infinity;
 for(const row of c.master.modifiers){
  if(row.targetId!=='character'||!statDefinition(row.statId)?.consumer||!Number.isSafeInteger(row.expiry)||row.expiry<=at)continue;
  boundary=Math.min(boundary,row.expiry-at);
 }
 return boundary;
}
export function statDetails(values){
 return STAT_CATALOG.map(row=>({...row,value:row.consumer&&Number.isFinite(values[row.consumer])?values[row.consumer]:null}));
}

// Site keeps the existing deterministic offline clock. Only permanent ledger
// entries are supported in durable saves until timed modifiers have a shared
// scheduler contract. Unsupported timed data is rejected, never discarded.
export function validMasterState(state){
 if(state===undefined)return true;
 if(state?.version===2)return validMasterV2(state);
 if(!state||typeof state!=='object'||Array.isArray(state)||state.version!==1||!Array.isArray(state.modifiers))return false;
 if(state.modifiers.some(row=>!row||row.scope!=='permanent'||row.expiry!==undefined))return false;
 const base=Object.fromEntries(STAT_CATALOG.filter(row=>row.consumer).map(row=>[row.consumer,10000000]));
 try {aggregateModifiers(base,state.modifiers,{includeTemporary:false});return true;} catch {return false;}
}
