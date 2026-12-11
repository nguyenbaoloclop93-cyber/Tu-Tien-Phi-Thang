import {createCharacter} from '../engine.js';
import {stats,power} from '../stats.js';
import {startBattle,battleSlice,nextBattleEvent} from '../combat.js';
import {AREAS} from '../world.js';
import {stageForLevel} from '../realm-level.js';
import {masterNow,statIsCombat} from './stat-runtime.js';
import {heroRealm,registerBattlePowerProvider} from './battle-unlocks.js';

export const POWER_BALANCE_VERSION='site-master-power-2';
export const POWER_FIXTURE_SEED=0x61e2a379;
const T=1740000000000,WINDOW=60000;
const baselineByRealm=new Map(),calibrationByRealm=new Map();
function baseline(realm){
 if(!baselineByRealm.has(realm)){
  const c=createCharacter({name:'Tham chiếu',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'master-power-v1'},T);
  c.id='master-power-reference';c.stage=stageForLevel(realm,1);c.realmLevel=realm?1:0;c.quality='trung';
  baselineByRealm.set(realm,c);
 }
 return structuredClone(baselineByRealm.get(realm));
}
export function activePowerOwners(c){
 const comp=c.companions||{},out=['character'];
 for(const [type,active,bank]of [['pet','activePet','pets'],['puppet','activePuppet','puppets'],['artifact','activeArtifact','artifacts'],['formation','activeFormation','formations']]){const id=comp[active];if(id&&comp[bank]?.[id])out.push(type+'/'+id);}
 const spirit=c.systems?.spirit?.active;if(spirit&&c.systems.spirit.unlocked?.[spirit])out.push('spirit/'+spirit);
 return out;
}
export function activePowerGearIds(c){
 const ids=new Set(Object.values(c.journey?.equipped||{}));
 for(const owner of activePowerOwners(c))if(owner!=='character')for(const uid of Object.values(c.ownerEquipment?.loadouts?.[owner]||{}))ids.add(uid);
 return ids;
}
function prepare(source,temporary){
 const c=structuredClone(source),sourceTime=masterNow(source);c.id='master-power-sample';c.lastAt=T;c.difficulty='normal';c.battle=null;c.training=false;c.rng=POWER_FIXTURE_SEED;
 c.journey.farm.active=false;c.journey.strategy.maxPills=0;c.journey.strategy.retreat=0;c.journey.pillReady={};c.inventory={};
 const combatGear=activePowerGearIds(c);c.journey.gear=c.journey.gear.filter(g=>combatGear.has(g.uid));
 c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};
 c.journey.buffs=Object.fromEntries(Object.entries(c.journey.buffs).filter(([,v])=>v.until>sourceTime).map(([id,v])=>[id,{...v,until:T+v.until-sourceTime}]));
 if(c.master?.modifiers)c.master.modifiers=c.master.modifiers.filter(x=>statIsCombat(x.statId)).filter(x=>x.expiry===undefined||x.expiry>sourceTime).map(x=>x.expiry===undefined?x:{...x,expiry:T+x.expiry-sourceTime});
 if(!temporary){c.journey.buffs={};if(c.trades)c.trades.boosts={};if(c.master?.modifiers)c.master.modifiers=c.master.modifiers.filter(x=>x.scope==='permanent');}
 const s=stats(c);c.hp=s.hp;c.journey.mp=s.mana;return c;
}
function run(source,mode,kind,temporary){
 const realm=heroRealm(source),c=prepare(source,temporary),ref=stats(baseline(realm));
 const area=Object.values(AREAS).find(a=>a.realm===realm)||AREAS.village;
 c.journey.area=area.id;c.journey.visits[area.id]=Math.max(3,c.journey.visits[area.id]||0);c.journey.bosses={};
 const id=kind==='boss'?area.boss:area.enemies[0],count=kind==='group'?4:1;
 startBattle(c,id,T,false,count);const b=c.battle;b.masterRules=2;b.simulation=true;const actors=b.squad?.map(u=>u.actor)||[b.e];
 for(const actor of actors){actor.s.hp=1e12;actor.hp=actor.s.hp;actor.s.atk=mode==='ehp'?Math.max(10,ref.hp/4):0;actor.s.def=ref.def;actor.s.resist=kind==='resistant'?.5:.02;actor.s.speed=ref.speed;}
 let steps=0;
 while(c.battle&&b.elapsed<WINDOW&&steps++<2400){const dt=Math.min(WINDOW-b.elapsed,Math.max(1,nextBattleEvent(b)-b.elapsed));battleSlice(c,dt,T+b.elapsed);}
 const elapsed=Math.max(1,b.elapsed),dead=b.p.hp<=0;
 return {kind,mode,elapsedMs:elapsed,steps,damage:b.damageDealt||0,rawDamageTaken:b.rawDamageTaken||0,dead,censored:mode==='ehp'&&!dead,stopped:dead?'hero_defeated':elapsed<WINDOW?'battle_action_limit':steps>=2400?'step_limit':null};
}
function measure(c,temporary){
 const scenarios=['single','group','boss','resistant'].map(kind=>run(c,'dps',kind,temporary));
 const survival=run(c,'ehp','single',temporary);
 const dps=scenarios.reduce((sum,x)=>sum+x.damage/(x.elapsedMs/1000),0)/scenarios.length;
 const ehp=survival.rawDamageTaken;
 return {dps,ehp,censored:survival.censored,scenarios,survival};
}
export function powerReference(realm){return power(stats(baseline(realm)));}
export function powerCalibration(realm){
 if(!Number.isSafeInteger(realm)||realm<0||realm>10)throw Error('Cảnh giới tham chiếu không hợp lệ.');
 if(!calibrationByRealm.has(realm)){
  const c=baseline(realm),m=measure(c,false),legacy=power(stats(c)),denominator=Math.sqrt(m.dps*m.ehp);
  calibrationByRealm.set(realm,Object.freeze({balanceVersion:POWER_BALANCE_VERSION,realm,seed:POWER_FIXTURE_SEED,windowMs:WINDOW,legacyReference:legacy,k:denominator>0?legacy/denominator:null,censored:m.censored}));
 }
 return calibrationByRealm.get(realm);
}
// Deliberately on demand: UI must not run this 60-second reference suite on every
// render. It mutates only synthetic copies, never the player's save or resources.
export function shadowPower(c,{includeTemporary=false}={}){
 const calibration=powerCalibration(heroRealm(c)),m=measure(c,includeTemporary),score=calibration.k===null?null:Math.round(calibration.k*Math.sqrt(m.dps*m.ehp));
 return {status:'calibrated',balanceVersion:POWER_BALANCE_VERSION,legacy:power(stats(c)),score,lowerBound:m.censored||calibration.censored,includeTemporary,calibration,...m};
}
export function powerDelta(before,after,options){
 const a=powerReport(before,options),b=powerReport(after,options);
 return {before:a,after:b,delta:a.score===null||b.score===null?null:b.score-a.score};
}

const cache=new Map();
function canonical(value){
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]));
 return value;
}
function combatProgress(value,key=''){
 if(['xp','qi','qiCarry','feedCarry','clock','incomeCarry','carry','lastAt','lastTick','receipts','revision','spent','serial','cooldowns'].includes(key)||key.endsWith('Carry'))return undefined;
 if(key==='mastery'&&typeof value==='number')return [0,100,500,2000,6000,15000,40000,100000].filter(n=>value>=n).length;
 if(Array.isArray(value))return value.map(x=>combatProgress(x));
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).flatMap(([k,v])=>{const entry=combatProgress(v,k);return entry===undefined?[]:[[k,entry]];}));
 return value;
}
export function combatFingerprint(c,{includeTemporary=false}={}){
 const dao=c.dao||{},journey=c.journey||{},comp=c.companions||{},s=stats(c,masterNow(c),{includeTemporary});
 const activeOwners=new Set(activePowerOwners(c)),activeGear=activePowerGearIds(c),snapshot=Object.fromEntries(Object.entries(s).filter(([id])=>!['rate','masterStats'].includes(id)));
 snapshot.masterStats=Object.fromEntries(Object.entries(s.masterStats||{}).filter(([id,n])=>n&&statIsCombat(id)));
 const companions={};for(const [active,bank]of [['activePet','pets'],['activePuppet','puppets'],['activeArtifact','artifacts'],['activeFormation','formations']]){const id=comp[active];if(id){companions[active]=id;companions[bank]={[id]:combatProgress(comp[bank]?.[id])};companions['master'+bank]=combatProgress(comp.master?.[bank]?.[id]);}}
 const spiritId=c.systems?.spirit?.active;
 const value={balance:POWER_BALANCE_VERSION,stage:c.stage,realmLevel:c.realmLevel,snapshot,root:c.root,body:c.body,talent:c.talent,
  gear:journey.gear?.filter(row=>activeGear.has(row.uid)),equipped:journey.equipped,tactic:journey.tactic,strategy:journey.strategy,
  dao:combatProgress(Object.fromEntries(['primary','secondary','slots','arts','rules','artLevels','library','masterSkills','masterTraits','auto'].map(key=>[key,dao[key]]))),
  timed:(c.master?.modifiers||[]).filter(row=>row.expiry!==undefined&&row.expiry>masterNow(c)&&activeOwners.has(row.targetId)&&statIsCombat(row.statId)&&(includeTemporary||row.scope==='permanent')).map(row=>({...row,expiry:Math.min(60000,row.expiry-masterNow(c))})),
  ownerEquipment:Object.fromEntries(Object.entries(c.ownerEquipment?.loadouts||{}).filter(([id])=>activeOwners.has(id))),companions,spirit:spiritId?{id:spiritId,level:c.systems.spirit.levels?.[spiritId],unlocked:c.systems.spirit.unlocked?.[spiritId],master:combatProgress(comp.master?.spirits?.[spiritId])}:null,
  synergy:combatProgress(c.synergy),temporary:includeTemporary?{buffs:Object.fromEntries(Object.entries(journey.buffs||{}).filter(([,b])=>b.until>masterNow(c)).map(([id,b])=>[id,{...b,until:Math.min(60000,b.until-masterNow(c))}])),boosts:c.trades?.boosts}:null};
 return JSON.stringify(canonical(value));
}
export function powerReport(c,options={}){
 const key=combatFingerprint(c,options);if(cache.has(key))return structuredClone(cache.get(key));
 const report={...shadowPower(c,options),status:'measured',fingerprint:key};
 cache.set(key,structuredClone(report));if(cache.size>32)cache.delete(cache.keys().next().value);return report;
}
export function combatPower(c,options){return powerReport(c,options).score;}
export function clearPowerCache(){cache.clear();}
export function statPowerDelta(c,statId,amount,options){
 const after=structuredClone(c);after.master??={version:2,modifiers:[],revision:0};after.master.version=2;after.master.modifiers.push({origin:'master',sourceId:'power-probe:'+statId,targetId:'character',statId,operation:'add',value:amount,scope:'permanent'});
 return powerDelta(c,after,options);
}

registerBattlePowerProvider({measure:combatPower,reference:powerReference});
