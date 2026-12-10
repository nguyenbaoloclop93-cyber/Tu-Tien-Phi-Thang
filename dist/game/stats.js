import {codexBonuses} from './expansion/codex.js';
import {resonance} from './expansion/gear.js';
import {artifactBonuses,formationBonus} from './expansion/artifacts.js';
import {synergyBonuses} from './expansion/synergy.js';
import {statPosition,referenceRate} from './realm-level.js';
import {effects} from './trades/effects.js';
import {combined} from './dao-rules.js';
import {STAGES,ROOTS,TALENTS,ORIGINS,QUALITIES,RULES,difficulty} from './data.js';
import {allBonuses,relicEffect} from './equipment.js';
import {clip} from './adventure.js';
import {domicileBonuses} from './optimization/domicile.js';
// Cache only inside an explicitly read-only synchronous render. Never retain
// snapshots across game actions, saved transactions or simulation boundaries.
let renderSnapshots=null;
export function withStatsSnapshot(c,render){
 const previous=renderSnapshots;renderSnapshots=new WeakMap();
 try{return render()}finally{renderSnapshots=previous}
}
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

export function stats(c){
 if(renderSnapshots?.has(c))return renderSnapshots.get(c);
 const s=innate(c),bonus=allBonuses(c);
 const v={accuracy:.96,dodge:.04,pierce:.015,resist:.02,leech:0,regen:0,statusResist:.06,elemental:.055,critDamage:1.6,...s};
 for(const [k,n] of Object.entries(bonus)){if(k==='rate')v.rate*=1+n;else if(k in v)v[k]+=n}

 const extra=combined(c);
 for(const [k,n] of Object.entries(extra)){
  if(['hp','atk','def','mana','speed','rate'].includes(k))v[k]*=1+n;
  else if(k in v)v[k]+=n;
 }
 effects(c,v);
 const sources=[codexBonuses(c),resonance(c).bonuses,artifactBonuses(c),synergyBonuses(c),{rate:formationBonus(c,'cultivation')},domicileBonuses(c)];
 const expansionBonus={};for(const source of sources)for(const [key,value] of Object.entries(source))expansionBonus[key]=(expansionBonus[key]||0)+value;
 for(const [key,value] of Object.entries(expansionBonus))if(key in v)v[key]*=1+Math.min(.45,Math.max(0,value));
 if(c.stage>0){const reference=referenceRate(Math.max(c.legacyStatFloor || 0,statPosition(c.stage,c.realmLevel)));v.rate=clip(v.rate,reference*.4,reference*2.25)}
 for(const k of ['hp','mana','atk','def','speed'])v[k]=Math.max(1,Math.round(v[k]));
 for(const [k,lo,hi] of [['accuracy',.55,1.3],['dodge',0,.5],['crit',0,.65],['critDamage',1.1,2.8],['pierce',0,.7],['resist',0,.65],['leech',0,.25],['statusResist',0,.75],['elemental',0,.6]])v[k]=clip(v[k],lo,hi);
 if(renderSnapshots)renderSnapshots.set(c,v);
 return v;
}
export function normalizeVitals(c){const s=stats(c);c.hp=Math.min(c.hp,s.hp);c.journey.mp=Math.min(c.journey.mp,s.mana)}
export function power(s){return Math.round(s.atk*5+s.def*2+s.hp*.28+s.speed*2+s.mana*.1+(s.crit+s.pierce+s.resist)*55)}
