import {resolveCharacterStats,masterNow} from './site-master/stat-runtime.js';
import {domicileBonuses} from './optimization/domicile.js';
import {statPosition,referenceRate} from './realm-level.js';
import {effects} from './trades/effects.js';
import {combined} from './dao-rules.js';
import {STAGES,ROOTS,TALENTS,ORIGINS,QUALITIES,RULES,difficulty} from './data.js';
import {allBonuses,relicEffect} from './equipment.js';
import {systemsBonuses} from './systems.js';
import {companionsBonuses} from './companions.js';
import {synergyBonuses} from './synergy.js';
import {codexBonuses} from './codex.js';
import {clip} from './adventure.js';
export function innate(c) {
  const stage = STAGES[c.stage], root = ROOTS[c.root], talent = TALENTS[c.talent], origin = ORIGINS[c.origin];
  const position = Math.max(c.legacyStatFloor || 0, statPosition(c.stage, c.realmLevel));
  const power = Math.pow(1.12, position), age = 16 + Math.floor(c.worldMs / RULES.dayMs / RULES.daysPerYear), weak = age >= stage.life+(c.trades?.merit.life||0)?.8: 1;
  return {
    hp: Math.round(100 * power * (root.hp || 1)),
    atk: Math.round(13 * power * (root.atk || 1) * (talent.atk || 1) * origin.atk * weak),
    def: Math.round(5 * power * (root.def || 1)),
    speed: 10 + Math.floor(position / 2),
    mana: Math.round(35 * power),
    stamina: 60 + Math.floor(position * 3),
    spirit: 8 + Math.floor(position * 2),
    crit: .1 + (root.crit || 0),
    rate: Math.max(.1, referenceRate(position) * QUALITIES[c.quality].rate * origin.rate * (root.rate || 1) * (talent.rate || 1) * difficulty(c).rate * weak),
    age,
    life: stage.life
  };
}

let renderSnapshot=null;
// A cache lives only for one synchronous render; time/actions never reuse it.
export function withStatsSnapshot(c,render){const previous=renderSnapshot;renderSnapshot=new WeakMap();try{return render();}finally{renderSnapshot=previous;}}
export function stats(c,now=masterNow(c),options={}){
 const key=now+'|'+(options.includeTemporary??!!c.battle);
 if(renderSnapshot?.get(c)?.has(key))return renderSnapshot.get(c).get(key);
 const value=calculateStats(c,now,options);if(renderSnapshot){if(!renderSnapshot.has(c))renderSnapshot.set(c,new Map());renderSnapshot.get(c).set(key,value);}return value;
}
function calculateStats(c,now,options){
 const s=innate(c),bonus=allBonuses(c);
 const v={accuracy:.96,dodge:.04,pierce:.015,resist:.02,leech:0,regen:0,statusResist:.06,elemental:.055,critDamage:1.6,...s};
 for(const [k,n] of Object.entries(bonus)){if(k==='rate')v.rate*=1+n;else if(k in v)v[k]+=n}

 const extra=combined(c);
 for(const [k,n] of Object.entries(extra)){
  if(['hp','atk','def','mana','speed','rate'].includes(k))v[k]*=1+n;
  else if(k in v)v[k]+=n;
 }
 effects(c,v);
 const sys=systemsBonuses(c);
 const comp=companionsBonuses(c);
 const syn=synergyBonuses(c).bonuses;
 const cod=codexBonuses(c);
 v.hp+=comp.hpFlat;v.atk+=comp.atkFlat;v.def+=comp.defFlat;
 const mul=(k)=>(sys[k]||0)+(comp[k]||0)+(syn[k]||0)+(cod[k]||0);
 v.hp*=1+mul('hpMul');v.atk*=1+mul('atkMul');v.def*=1+mul('defMul');v.mana*=1+mul('manaMul');v.speed*=1+mul('speedMul');
 v.crit+=mul('crit');v.critDamage+=mul('critDamage');v.pierce+=mul('pierce');v.resist+=mul('resist');v.statusResist+=mul('statusResist');v.dodge+=mul('dodge');v.accuracy+=mul('accuracy');v.regen+=mul('regen');v.elemental+=mul('elemental');v.leech+=mul('leech');
 const home=domicileBonuses(c);
 v.hp*=1+home.hp;v.def*=1+home.def;v.mana*=1+home.mana;
 // Beta cultivation combines the asset-rate bucket additively, capped at
 // +45%, then caps the full rate at 0.4..2.25 of the realm reference.
 // Adapt Site-owned systems/companions/codex instead of activating the
 // unrelated legacy expansion catalog or changing any combat attribute.
 const totalRateBonus=mul('rateMul')+home.rate;
 v.rate*=1+Math.min(.45,Math.max(0,totalRateBonus));
 if(c.stage>0){const reference=referenceRate(Math.max(c.legacyStatFloor || 0,statPosition(c.stage,c.realmLevel)));v.rate=clip(v.rate,reference*.4,reference*2.25)}
 Object.assign(v,resolveCharacterStats(c,v,{now,...options}));
 if(c.stage>0){const reference=referenceRate(Math.max(c.legacyStatFloor||0,statPosition(c.stage,c.realmLevel)));v.rate=clip(v.rate,reference*.4,reference*2.25)}
 // Explicit ledger values obey the existing durable combat-stat domain.
 const ledgerCap=c.master?.version>=1?10000000:Infinity;
 if(c.master?.version>=1)v.regen=clip(v.regen,0,ledgerCap);
 for(const k of ['hp','mana','atk','def','speed'])v[k]=Math.min(ledgerCap,Math.max(1,Math.round(v[k])));
 for(const [k,lo,hi] of [['accuracy',.55,1.35],['dodge',0,.55],['crit',0,.75],['critDamage',1.1,3.5],['pierce',0,.75],['resist',0,.7],['leech',0,.25],['statusResist',0,.8],['elemental',0,.65]])v[k]=clip(v[k],lo,hi);
 return v;
}
export function normalizeVitals(c,now=masterNow(c)){const s=stats(c,now);c.hp=Math.min(c.hp,s.hp);c.journey.mp=Math.min(c.journey.mp,s.mana)}
export function hasLiveBattle(c){return c.battle?.model===2&&!c.battle.simulation}
export function refreshBattlePlayer(c,now=masterNow(c)){
 if(!hasLiveBattle(c))return;
 const player=c.battle.p,next=stats(c,now,{includeTemporary:true});
 // An increased maximum does not heal. A smaller maximum caps the current
 // value, and putting the previous item back cannot return the lost amount.
 player.s={...player.s,...next};
 if(!Object.hasOwn(next,'masterStats'))delete player.s.masterStats;
 c.hp=player.hp=Math.min(player.hp,next.hp);
 c.journey.mp=player.mp=Math.min(player.mp,next.mana);
}
export function power(s){return Math.round(s.atk*5+s.def*2+s.hp*.28+s.speed*2+s.mana*.1+(s.crit+s.pierce+s.resist)*55)}
