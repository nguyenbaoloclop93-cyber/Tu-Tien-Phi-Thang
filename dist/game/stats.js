import {statPosition,referenceRate} from './realm-level.js';
import {applyCharacterModifiers} from './master/modifiers.js';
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

export function stats(c,at=c.lastAt){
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
 v.hp*=1+mul('hpMul');v.atk*=1+mul('atkMul');v.def*=1+mul('defMul');v.mana*=1+mul('manaMul');v.speed*=1+mul('speedMul');v.rate*=1+mul('rateMul');
 v.crit+=mul('crit');v.critDamage+=mul('critDamage');v.pierce+=mul('pierce');v.resist+=mul('resist');v.statusResist+=mul('statusResist');v.dodge+=mul('dodge');v.accuracy+=mul('accuracy');v.regen+=mul('regen');v.elemental+=mul('elemental');v.leech+=mul('leech');
 // R4 foundation attributes: only explicit master sources, no duplicated legacy contributions.
 Object.assign(v,{physique:0,constitution:0,perception:0,agility:0,crit_resist:0,crit_reduction:0,pierce_resist:0,mana_regen:0,cooldown_reduction:0,mana_cost:0});
 Object.assign(v,applyCharacterModifiers(c,v,{now:at}));
 for(const [source,target] of [['physique','hp'],['constitution','def'],['perception','accuracy'],['agility','speed']]){
  v[source]=clip(v[source],0,.5);
  if(v[source]){
   const next=v[target]*(1+v[source]);
   if(!Number.isFinite(next)||Math.abs(next)>Number.MAX_SAFE_INTEGER)throw Error('Thuộc tính nền vượt miền số an toàn.');
   v[target]=next;
  }
 }
 for(const id of ['crit_resist','crit_reduction','pierce_resist'])v[id]=clip(v[id],0,.3);
 for(const [id,cap] of [['mana_regen',.1],['cooldown_reduction',.4],['mana_cost',.3]])v[id]=clip(v[id],0,cap);
 const totalRateBonus=mul('rateMul');
 if(c.stage>0){const reference=referenceRate(Math.max(c.legacyStatFloor || 0,statPosition(c.stage,c.realmLevel)));v.rate=clip(v.rate,reference*.4,reference*(2.25+Math.min(6,totalRateBonus)))}
 for(const k of ['hp','mana','atk','def','speed'])v[k]=Math.max(1,Math.round(v[k]));
 for(const [k,lo,hi] of [['accuracy',.55,1.35],['dodge',0,.55],['crit',0,.75],['critDamage',1.1,3.5],['pierce',0,.75],['resist',0,.7],['leech',0,.25],['statusResist',0,.8],['elemental',0,.65]])v[k]=clip(v[k],lo,hi);
 return v;
}
export function normalizeVitals(c,at=c.lastAt){const s=stats(c,at);c.hp=Math.min(c.hp,s.hp);c.journey.mp=Math.min(c.journey.mp,s.mana)}
export function power(s){return Math.round(s.atk*5+s.def*2+s.hp*.28+s.speed*2+s.mana*.1+(s.crit+s.pierce+s.resist)*55)}
