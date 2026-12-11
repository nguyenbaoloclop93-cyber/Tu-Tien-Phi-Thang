import {traitSourceRows} from './trait-sources.js';
import {STAT_CATALOG,STAT_BY_ID,STAT_ALIASES} from './stat-catalog.js';
import * as equipment from '../equipment.js';
import {MASTER_SKILL_BY_ID} from './skill-catalog.js';

export const STAT_BALANCE_VERSION='master-stats-2';
export const LEGACY_STAT_IDS=Object.freeze(STAT_CATALOG.filter(row=>row.consumer).map(row=>row.id));
const legacy=new Set(LEGACY_STAT_IDS),bad=new Set(['__proto__','constructor','prototype']);
const field=id=>id==='crit_damage'?'critDamage':id;
const finite=n=>Number.isFinite(n)&&Math.abs(n)<=Number.MAX_SAFE_INTEGER;
const clocks=new WeakMap();
export const masterNow=c=>clocks.get(c)??c.lastAt??0;
export function setMasterClock(c,at){if(!Number.isSafeInteger(at)||at<0)throw Error('Mốc thời gian thuộc tính không hợp lệ.');clocks.set(c,at);}
export const clearMasterClock=c=>clocks.delete(c);
export function withMasterClock(c,at,fn){const prior=clocks.get(c);setMasterClock(c,at);try{return fn();}finally{if(prior===undefined)clocks.delete(c);else clocks.set(c,prior);}}
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const safeId=s=>typeof s==='string'&&s.length>0&&s.length<=180&&!bad.has(s);
export const canonicalStat=id=>STAT_ALIASES[id]||id;
export const statIsCombat=id=>!['rate','insight','root_affinity','luck','absorb','qi_crit','qi_crit_mult','break_chance','break_cost','heart_resist','tribulation_resist','comprehension','offline_eff','pill_power','detox','beast_evolve','beast_feed','spirit_feed','spirit_awaken','blood_awaken','bond_awaken','purity','world_qi','world_absorb'].includes(id)&&!(STAT_BY_ID[id]?.ordinal>=133&&STAT_BY_ID[id]?.ordinal<=156);
export function statCap(id){
 const row=STAT_BY_ID[canonicalStat(id)];if(!row)throw Error('Thuộc tính không tồn tại.');
 if(row.id==='rate')return Number.MAX_SAFE_INTEGER;
 if(row.unit==='điểm'||row.id==='regen')return 10000000;
 if(row.id==='crit_damage')return 3.5;if(row.id==='qi_crit_mult')return 2.5;
 if(row.id==='accuracy')return 1.35;if(row.id==='crit')return .75;if(row.id==='dodge')return .55;if(row.id==='resist')return .7;
 if(row.id==='block')return .6;
 if(row.proposedLimit.includes('75%'))return .75;if(row.proposedLimit.includes('100%'))return 1;
 if(row.proposedLimit.includes('40%'))return .4;if(row.proposedLimit.includes('25%'))return .25;
 if(row.proposedLimit.includes('10%'))return .1;if(row.proposedLimit.includes('30'))return .3;
 return .5;
}
export const STAT_RUNTIME_CATALOG=Object.freeze(STAT_CATALOG.map(row=>Object.freeze({...row,consumer:row.id,legacyConsumer:row.consumer,status:'runtime',cap:statCap(row.id),domain:statIsCombat(row.id)?'combat':'progression'})));
export function validateModifierRows(rows,{allowTemporary=false}={}){
 if(!Array.isArray(rows)||rows.length>4096)return false;
 return rows.every(row=>object(row)&&safeId(row.sourceId)&&safeId(row.targetId)&&safeId(row.statId)&&Object.hasOwn(STAT_BY_ID,canonicalStat(row.statId))&&['add','multiplyBps','finalBps'].includes(row.operation)&&finite(row.value)&&row.origin==='master'&&['permanent','combat'].includes(row.scope)&&(allowTemporary||row.scope==='permanent')&&(row.expiry===undefined||Number.isSafeInteger(row.expiry)&&row.expiry>=0)&&!(row.scope==='combat'&&!statIsCombat(canonicalStat(row.statId)))&&(!row.operation.endsWith('Bps')||Number.isSafeInteger(row.value)&&row.value>=-10000&&row.value<=1000000));
}
export function skillStatSources(c,ownerId='character'){
 const owner=c.dao?.masterSkills?.owners?.[ownerId];if(!owner)return [];
 const rows=[];
 for(const category of ['passive','talent'])for(const id of owner.loadout?.[category]||[]){
  const skill=MASTER_SKILL_BY_ID[id],state=owner.learned?.[id];if(!skill||!state)continue;
  for(const effect of skill.effects)if(effect.type==='stat')rows.push({sourceId:'skill:'+ownerId+':'+id+':'+effect.statId,targetId:ownerId,statId:effect.statId,operation:'add',value:effect.value*(1+.025*(state.level-1)),scope:'permanent',origin:'master'});
 }
 return rows;
}
export function masterSourceRows(c,ownerId='character'){
 const rows=(c.master?.modifiers||[]).filter(row=>row.targetId===ownerId&&(c.master.version>=2||legacy.has(canonicalStat(row.statId))));
 const gear=typeof equipment.equipmentExtraStats==='function'?equipment.equipmentExtraStats(c,ownerId):[];
 return [...rows,...gear,...skillStatSources(c,ownerId),...(ownerId==='character'?traitSourceRows(c):[])];
}
export function aggregateStatRows(base,rows,{ownerId='character',includeTemporary=false,cap=true,now=0,sparse=false}={}){
 if(!validateModifierRows(rows,{allowTemporary:true}))throw Error('Nguồn thuộc tính không hợp lệ.');
 const selected=sparse?[...new Set([...Object.keys(base).map(canonicalStat),...rows.map(row=>canonicalStat(row.statId))])].filter(id=>STAT_BY_ID[id]):STAT_CATALOG.map(row=>row.id);
 const values=Object.fromEntries(selected.map(id=>[id,Number(base[id]??base[field(id)]??0)]));
 const seen=new Map(),sums=new Map();
 for(const row of rows){
  if(row.targetId!==ownerId||row.scope==='combat'&&!includeTemporary||row.expiry!==undefined&&row.expiry<=now)continue;
  const id=canonicalStat(row.statId),key=JSON.stringify([row.sourceId,ownerId,id,row.operation]),signature=JSON.stringify([row.value,row.scope,row.expiry??null]);
  if(seen.has(key)){if(seen.get(key)!==signature)throw Error('Nguồn thuộc tính trùng nhưng khác giá trị.');continue;}
  seen.set(key,signature);const bucket=sums.get(id)||{add:0,multiplyBps:0,finalBps:0};bucket[row.operation]+=row.value;if(!finite(bucket[row.operation]))throw Error('Tổng thuộc tính vượt miền an toàn.');sums.set(id,bucket);
 }
 for(const [id,row] of sums){const result=(values[id]+row.add)*Math.max(0,1+row.multiplyBps/10000)*Math.max(0,1+row.finalBps/10000);if(!finite(result))throw Error('Thuộc tính vượt miền an toàn.');values[id]=result;}
 if(cap)for(const id of Object.keys(values))values[id]=Math.max(0,Math.min(statCap(id),values[id]));
 return {values,applied:seen.size,sources:[...seen.keys()]};
}
export function masterBonuses(c,ownerId='character',{now=masterNow(c),includeTemporary=!!c.battle}={}){
 const rows=masterSourceRows(c,ownerId);if(!rows.length)return {};
 return aggregateStatRows({},rows,{ownerId,now,includeTemporary,sparse:true}).values;
}
export function masterBonus(c,id,ownerId='character',options){
 const key=canonicalStat(id);if(!Object.hasOwn(STAT_BY_ID,key))throw Error('Thuộc tính không tồn tại: '+id);
 return masterBonuses(c,ownerId,options)[key]||0;
}
export function statBucket(values,ids,cap=.5){return Math.max(0,Math.min(cap,ids.reduce((sum,id)=>sum+(values[id]||0),0)));}
export const STAT_DERIVATIONS=Object.freeze([
 {id:'hp',depends:['physique','body_blood'],cap:.5},
 {id:'def',depends:['constitution','body_flesh'],cap:.5},
 {id:'accuracy',depends:['perception'],cap:.5},
 {id:'speed',depends:['agility'],cap:.5}
]);
export function validateDerivedGraph(nodes=STAT_DERIVATIONS){
 const graph=new Map(nodes.map(node=>[node.id,node.depends])),visiting=new Set(),done=new Set();
 const visit=id=>{if(visiting.has(id))return false;if(done.has(id))return true;visiting.add(id);for(const dep of graph.get(id)||[])if(graph.has(dep)&&!visit(dep))return false;visiting.delete(id);done.add(id);return true;};
 return nodes.every(node=>Object.hasOwn(STAT_BY_ID,node.id)&&node.depends.every(id=>Object.hasOwn(STAT_BY_ID,id))&&visit(node.id));
}
export function resolveCharacterStats(c,base,{now=masterNow(c),includeTemporary=!!c.battle}={}){
 const rows=masterSourceRows(c);if(!rows.length)return base;
 // A legacy v1 ledger retains its original numeric adapter and does not enable
 // future effect IDs that may have been stored for later use.
 const active=aggregateStatRows(base,rows,{cap:false,now,includeTemporary}).values;
 const result={...base};for(const id of LEGACY_STAT_IDS)result[field(id)]=active[id];
 const extras=aggregateStatRows({},rows,{now,includeTemporary,sparse:true}).values;
 for(const node of STAT_DERIVATIONS)result[node.id]*=1+statBucket(extras,node.depends,node.cap);
 if(c.master?.version>=2||rows.some(row=>!legacy.has(canonicalStat(row.statId))))result.masterStats=extras;
 return result;
}
export function applyOwnerStats(c,ownerId,base,extra={}){
 const prefix=ownerId.startsWith('pet/')?'beast':ownerId.startsWith('puppet/')?'puppet':ownerId.startsWith('spirit/')?'spirit':null;
 const result={...base};for(const [id,value] of Object.entries(extra))if(finite(value))result[id]=(result[id]||0)+value;
 const values=masterBonuses(c,ownerId);if(prefix){
  for(const key of ['hp','atk','def','speed'])result[key]=Math.max(key==='def'?0:1,Math.min(10000000,(result[key]||0)+(values[prefix+'_'+key]||0)));
  if(prefix==='puppet'){result.energy=Math.max(1,Math.min(10000000,(base.energy||1000)+(values.puppet_energy||0)));}
  if(prefix==='spirit')result.energy=Math.max(1,Math.min(10000000,(base.energy||100)+(values.spirit_energy||0)));
 }
 result.masterStats=values;return result;
}
export function validMasterV2(state){
 if(!object(state)||state.version!==2||!validateModifierRows(state.modifiers,{allowTemporary:true}))return false;
 if(state.revision!==undefined&&(!Number.isSafeInteger(state.revision)||state.revision<0))return false;
 try{const owners=new Set(state.modifiers.map(row=>row.targetId));for(const ownerId of owners)aggregateStatRows(Object.fromEntries(LEGACY_STAT_IDS.map(id=>[id,10000000])),state.modifiers,{ownerId,cap:false,includeTemporary:true});return true;}catch{return false;}
}

export function nextMasterModifierBoundary(c,at=masterNow(c)){
 let next=Infinity;for(const row of c.master?.modifiers||[])if(Number.isSafeInteger(row.expiry)&&row.expiry>at)next=Math.min(next,row.expiry-at);return next;
}
