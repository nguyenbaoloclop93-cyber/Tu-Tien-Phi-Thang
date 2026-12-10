import {createCharacter} from '../engine.js';
import {stats,power} from '../stats.js';
import {startBattle,battleSlice,nextBattleEvent} from '../combat.js';
import {AREAS} from '../world.js';
import {stageForLevel} from '../realm-level.js';
import {heroRealm} from './battle-unlocks.js';

export const POWER_BALANCE_VERSION='master-shadow-1';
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
function prepare(source,temporary){
 const c=structuredClone(source),sourceTime=c.lastAt;c.id='master-power-sample';c.lastAt=T;c.difficulty='normal';c.battle=null;c.training=false;c.rng=POWER_FIXTURE_SEED;
 c.journey.farm.active=false;c.journey.strategy.maxPills=0;c.journey.strategy.retreat=0;c.journey.pillReady={};c.inventory={};
 c.journey.gear=c.journey.gear.filter(g=>Object.values(c.journey.equipped).includes(g.uid));
 c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};
 c.journey.buffs=Object.fromEntries(Object.entries(c.journey.buffs).filter(([,v])=>v.until>sourceTime).map(([id,v])=>[id,{...v,until:T+v.until-sourceTime}]));
 if(c.master?.modifiers)c.master.modifiers=c.master.modifiers.filter(x=>x.expiry===undefined||x.expiry>sourceTime).map(x=>x.expiry===undefined?x:{...x,expiry:T+x.expiry-sourceTime});
 if(!temporary){c.journey.buffs={};if(c.trades)c.trades.boosts={};if(c.master?.modifiers)c.master.modifiers=c.master.modifiers.filter(x=>x.scope==='permanent');}
 const s=stats(c);c.hp=s.hp;c.journey.mp=s.mana;return c;
}
function run(source,mode,kind,temporary){
 const realm=heroRealm(source),c=prepare(source,temporary),ref=stats(baseline(realm));
 const area=Object.values(AREAS).find(a=>a.realm===realm)||AREAS.village;
 c.journey.area=area.id;c.journey.visits[area.id]=Math.max(3,c.journey.visits[area.id]||0);c.journey.bosses={};
 const id=kind==='boss'?area.boss:area.enemies[0],count=kind==='group'?4:1;
 startBattle(c,id,T,false,count);const b=c.battle,actors=b.squad?.map(u=>u.actor)||[b.e];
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
 return {status:'shadow',balanceVersion:POWER_BALANCE_VERSION,legacy:power(stats(c)),score,lowerBound:m.censored||calibration.censored,includeTemporary,calibration,...m};
}
export function powerDelta(before,after,options){
 const a=shadowPower(before,options),b=shadowPower(after,options);
 return {before:a,after:b,delta:a.score===null||b.score===null?null:b.score-a.score};
}
