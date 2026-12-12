import {ELEMENTS} from './dao-config.js';
import {validCombatEvents} from './combat-events.js';
import {MASTER_STATUSES} from './site-master/combat-stats.js';
import {MASTER_SKILL_BY_ID} from './site-master/skill-catalog.js';
import {STAT_BY_ID} from './site-master/stat-catalog.js';
import {validMasterSkillBattle} from './site-master/skill-combat.js';
import {battlePackCap,legacyHeroCap,heroRealm,validBattleProgress} from './site-master/battle-unlocks.js';
import {huntModes} from './hunt.js';
import {roles,priorities} from './encounters.js';
import {ARTS} from './arts.js';
import {GEAR,GOODS,EQUIP_SLOTS} from './items.js';
import {AREAS,ENEMIES} from './world.js';
import {BALANCE,SKILLS,EFFECTS,STRATEGIES,achievements,skillList} from './adventure.js';
import {validProgressBattleEvidence} from './pham-gioi/progress.js';
import {validCombatDifficulty,validEncounterProfile} from './monster-profiles.js';
import {allHeldLoot,MAX_BAG_SPACE,validBagSpace} from './bag-space.js';
import {MAX_EXTRA_DRAWS,PITY_LIMIT} from './encounter-rewards.js';
import {validHuntJournal} from './hunt-journal.js';
import {expandedStorage} from '../scope.js';
import {validBattleCompanionSwitch} from './companions.js';
import {BOSS_MARKS,validBossMark,validMonsterIdentity,validWorldBossDay} from './monster-families.js';
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const num=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isFinite(v)&&v>=lo&&v<=hi;
const int=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&num(v,lo,hi);
const key=(dict,k)=>typeof k==='string'&&Object.hasOwn(dict,k);
const text=(v,n=500)=>typeof v==='string'&&v.length<=n;
const dec=v=>typeof v==='string'&&/^(0|[1-9]\d{0,499})$/.test(v);
const entries=(o,fn)=>obj(o)&&Object.entries(o).every(([k,v])=>fn(k,v));
const bool=v=>typeof v==='boolean';
const actor=a=>obj(a)&&obj(a.s)&&['hp','mana','atk','def','speed','crit','critDamage','accuracy','dodge','pierce','resist','leech','regen','statusResist','elemental'].every(k=>num(a.s[k],0,10000000))&&a.s.hp>0&&int(a.hp,0,a.s.hp)&&int(a.mp,0,a.s.mana)&&key(ELEMENTS,a.element)&&entries(a.cd,(k,v)=>(key(SKILLS,k)||key(ARTS,k)||key(MASTER_SKILL_BY_ID,k))&&int(v,0,150000))&&entries(a.fx,(k,f)=>(key(EFFECTS,k)||key(MASTER_STATUSES,k))&&obj(f)&&int(f.until,0,200000)&&num(f.value,0,1000000)&&int(f.stacks,1,3)&&text(f.source));
const lines=v=>Array.isArray(v)&&v.length<=90&&v.every(l=>obj(l)&&int(l.ms,0,BALANCE.timeout)&&text(l.text));
function validDamageSources(record){
 if(record.damageSources===undefined)return true;
 const sources=record.damageSources,keys=['basic','skills','artifact','synergy','beast','puppet','dot'];
 return obj(sources)&&Object.keys(sources).length===keys.length&&keys.every(k=>int(sources[k]))&&int(record.damageDealt)&&keys.reduce((sum,k)=>sum+sources[k],0)===record.damageDealt;
}
function validCombatObservations(record){
 const keys=['playerAttacks','enemyAttacks','playerDodges','enemyDodges','playerCrits','enemyCrits','playerShieldAbsorbed','enemyShieldAbsorbed'];
 if(record.metrics!==undefined&&(!obj(record.metrics)||!keys.every(k=>int(record.metrics[k]))))return false;
 if(record.consumed!==undefined&&!entries(record.consumed,(id,n)=>key(GOODS,id)&&int(n,0,1000)))return false;
 for(const field of ['pills','turns','hpRemaining','hpMax','endedMana'])if(record[field]!==undefined&&!int(record[field]))return false;
 if(record.hpRemaining!==undefined&&record.hpMax!==undefined&&record.hpRemaining>record.hpMax)return false;
 if(record.loot?.quantities!==undefined&&!entries(record.loot.quantities,(id,n)=>(key(GOODS,id)||['gear','relic','stones','qi'].includes(id))&&int(n)))return false;
 return true;
}
function strategy(s,c){const skills=skillList(c);return obj(s)&&['hp','mp','retreat','guard'].every(k=>int(s[k],0,100))&&int(s.maxPills,0,20)&&Array.isArray(s.priority)&&s.priority.length===skills.length&&new Set(s.priority).size===skills.length&&s.priority.every(k=>skills.includes(k))}
export function validAdventure(c){
 const j=c.journey;if(!validBattleProgress(c)||!obj(j)||!validBagSpace(j)||!key(AREAS,j.area)||!Array.isArray(j.gear)||j.gear.length>(j.bagSpace?MAX_BAG_SPACE:BALANCE.gearLimit+30)||!int(j.serial)||!int(j.mp)||!int(j.mpCarry,0,1249)||!int(j.fights)||!dec(j.earned)||!dec(j.rewardQi)||!int(j.bestRarity,-1,9)||!int(j.bestPlus,0,50)||!text(j.latestRare)||!Array.isArray(j.claimed)||!j.claimed.every(k=>achievements.some(a=>a.id===k))||new Set(j.claimed).size!==j.claimed.length)return false;
 const gemIds=new Set(['ruby','sapphire','jadeGem','amber','amethyst','obsidian']);
 if(j.lastWorldBossDay!==undefined&&(!expandedStorage()||!validWorldBossDay(j.lastWorldBossDay)))return false;
 if(j.bossMarkClaims!==undefined&&(!expandedStorage()||!entries(j.bossMarkClaims,(role,id)=>key(BOSS_MARKS,role)&&text(id,160)&&id.length>0)))return false;
 if(j.lastFight?.monsterIdentity!==undefined&&(!expandedStorage()||!validMonsterIdentity(j.lastFight.monsterIdentity,ENEMIES[j.lastFight.id])))return false;
 if(!validHuntJournal(j.journal,j.fights))return false;
 if(j.combatDifficulty!==undefined&&!validCombatDifficulty(j.combatDifficulty))return false;
 if(j.rareLootMisses!==undefined&&!int(j.rareLootMisses,0,PITY_LIMIT-1))return false;
 if(j.lastFight?.loot?.extraDraws!==undefined&&!int(j.lastFight.loot.extraDraws,1,MAX_EXTRA_DRAWS))return false;
 if(j.lastFight?.loot?.pity!==undefined&&!['guaranteed','rare','progress'].includes(j.lastFight.loot.pity))return false;
 if(j.lastFight?.encounterProfile!==undefined&&!validEncounterProfile(j.lastFight.encounterProfile))return false;
 const affixKeys=new Set(['crit','pierce','accuracy','statusResist','leech','dodge','elemental','critDamage','resist']);
 const heldGear=allHeldLoot(j).filter(row=>row.kind==='gear').map(row=>row.gear);
 const parkedGearIds=new Set(heldGear.map(gear=>gear.uid));
 const ids=new Set(),marks=new Set();for(const g of [...j.gear,...heldGear]){
  if(!obj(g)||typeof g.uid!=='string'||!/^g[1-9]\d{0,14}$/.test(g.uid)||Number(g.uid.slice(1))>j.serial||ids.has(g.uid)||!key(GEAR,g.base)||!int(g.rarity,0,9)||!int(g.level,1,41)||!int(g.plus,0,50)||!bool(g.locked)||!bool(g.protected)||!int(g.at)||!text(g.source)||!entries(g.affix,(k,v)=>affixKeys.has(k)&&num(v,0,.35))||Object.keys(g.affix).length>4)return false;
  if(g.refine!==undefined&&!int(g.refine,0,25))return false;
  if(g.bossMark!==undefined){
   if(!expandedStorage()||!validBossMark(g.bossMark)||j.bossMarkClaims?.[g.bossMark.role]!==g.bossMark.receipt||marks.has(g.bossMark.role))return false;
   marks.add(g.bossMark.role);
  }
  if(g.gems!==undefined&&(!Array.isArray(g.gems)||g.gems.length>3||!g.gems.every(gm=>obj(gm)&&gemIds.has(gm.id)&&int(gm.tier,1,5))))return false;
  ids.add(g.uid)
 }
 for(const flags of [j.bagStars,j.bagPins])if(flags!==undefined&&!entries(flags,(id,v)=>(key(GOODS,id)||/^g[1-9]\d{0,14}$/.test(id))&&bool(v)))return false;
 if(j.packSize!==undefined&&!int(j.packSize,1,Math.max(10,battlePackCap(c)))||j.targetPriority!==undefined&&!key(priorities,j.targetPriority))return false;
 if(!entries(j.equipped,(s,id)=>key(EQUIP_SLOTS,s)&&ids.has(id)&&!parkedGearIds.has(id)&&GEAR[j.gear.find(g=>g.uid===id).base].slot===EQUIP_SLOTS[s].slot)||new Set(Object.values(j.equipped)).size!==Object.keys(j.equipped).length||!entries(j.locked,(k,v)=>key(GOODS,k)&&bool(v))||!entries(j.received,(k,v)=>key(GOODS,k)&&obj(v)&&int(v.at)&&text(v.source))||!entries(j.visits,(k,v)=>key(AREAS,k)&&int(v))||!entries(j.hidden,(k,v)=>key(AREAS,k)&&bool(v))||!entries(j.bosses,(k,v)=>key(ENEMIES,k)&&obj(v)&&int(v.wins,1)&&int(v.next))||!entries(j.pillReady,(k,v)=>key(GOODS,k)&&int(v))||!entries(j.buffs,(k,v)=>['power','guard'].includes(k)&&obj(v)&&int(v.until)&&num(v.value,0,1)))return false;
 if(!key(STRATEGIES,j.tactic)||!strategy(j.strategy,c))return false;
 const f=j.farm;if(!obj(f)||!bool(f.active)||!bool(f.needPills)||!bool(f.rest)||!int(f.max,1,BALANCE.maxHunts)||!int(f.losses,1,10)||!int(f.wait,0,100000000)||!int(f.sell,-1,2)||!int(f.salvage,-1,2))return false;
 const p=f.policy;if(p!==undefined&&(!obj(p)||!key(huntModes,p.mode)||!(p.item===''||key(GOODS,p.item))||!int(p.size,1,Math.max(10,battlePackCap(c)))||!int(p.minHp,0,100)||!int(p.minMp,0,100)||!int(p.minWin,0,100)||!int(p.reserve,0,9999)||!int(p.minutes,0,525600)||!int(p.killGoal,0,100000)||!int(p.stoneGoal,0,999999999)||!int(p.itemGoal,0,99999999)))return false;
 const s=f.session;if(!obj(s)||!['battles','wins','losses','retreats','drops','pills','elapsed','streak'].every(k=>int(s[k]))||!['stones','qi','spent'].every(k=>dec(s[k]))||!text(s.reason))return false;
 if(j.lastFight){const l=j.lastFight;if(!obj(l)||!validDamageSources(l)||!validCombatObservations(l)||!validCombatEvents(l.combatEvents,l)||!key(ENEMIES,l.id)||!['win','loss','retreat'].includes(l.result)||!int(l.elapsed,0,BALANCE.timeout)||!int(l.at)||!lines(l.lines)||!obj(l.loot)||!int(l.loot.stones)||(l.lost!==undefined&&!dec(l.lost))||!dec(l.loot.qi)||!Array.isArray(l.loot.items)||!l.loot.items.every(k=>text(k)))return false}
 return (!j.receipts||(Array.isArray(j.receipts)&&j.receipts.length<=32&&j.receipts.every(x=>text(x,80))))&&entries(c.inventory,(k,v)=>int(v))
}
function validSquad(b,c){
 const cap=b.masterRules?b.capSnapshot:Math.min(10,Math.max(legacyHeroCap(c),2+heroRealm(c)));
 if(b.masterRules&&(!int(b.capSnapshot,1,battlePackCap(c))||!int(b.groupLimit,1,b.capSnapshot)))return false;
 if(b.squad===undefined)return !b.masterRules||b.groupLimit===1;
 if(!Array.isArray(b.squad)||!key(ENEMIES,b.id)||b.squad.length<2||b.squad.length>cap||!int(b.focus,0,b.squad.length-1)||!key(priorities,b.priority))return false;
 if(b.masterRules&&(b.groupLimit!==b.squad.length||b.squad.some((u,i)=>u?.instanceId!=='hostile:'+i)))return false;
 return b.squad.every((u,i)=>obj(u)&&u.slot===i&&key(ENEMIES,u.id)&&ENEMIES[u.id].area===ENEMIES[b.id].area&&key(roles,u.role)&&actor(u.actor)&&int(u.ready,0,BALANCE.timeout+20000)&&bool(u.dormant)&&bool(u.boss)&&int(u.phase,1,2)&&(!u.actor.hp||u.dormant||u.ready>b.elapsed))&&b.squad[0].id===b.id&&b.squad.some(u=>!u.dormant&&u.actor.hp>0)&&b.nextE===Math.min(...b.squad.filter(u=>!u.dormant&&u.actor.hp).map(u=>u.ready))&&b.squad[b.focus].actor.hp===b.e?.hp;
}
export function validBattle(b,c){
 if(b?.monsterIdentity!==undefined&&(!expandedStorage()||!b.encounterProfile||!validMonsterIdentity(b.monsterIdentity,ENEMIES[b.id])))return false;
 if(b&&!validBattleCompanionSwitch(b,c))return false;
 if(b?.manualControl!==undefined&&(!expandedStorage()||b.manualControl!==true||!b.receipt||b.farming))return false;
 if(b?.manualCommand!==undefined){
  if(b.manualControl!==true||typeof b.manualCommand!=='string')return false;
  const [type,id]=b.manualCommand.split('.');
  if(b.manualCommand!=='basic'&&(!id||b.manualCommand!==type+'.'+id||!key({art:ARTS,skill:SKILLS,master:MASTER_SKILL_BY_ID}[type]??{},id)))return false;
 }
 if(b?.rewardPolicy!==undefined&&(!b.encounterProfile||!obj(b.rewardPolicy)||![1,2,3,4].includes(b.rewardPolicy.version)||!bool(b.rewardPolicy.pityEligible)))return false;
 if(b?.peakHit!==undefined&&!int(b.peakHit,0,b.damageDealt))return false;
 if(b?.encounterProfile!==undefined&&(!validEncounterProfile(b.encounterProfile)||!b.receipt||b.encounterProfile.difficulty!==c.journey.combatDifficulty))return false;
 if(b?.paused!==undefined&&(b.model!==2||b.paused!==true||!b.receipt))return false;
 if(!obj(b)||!validMasterSkillBattle(b,c,actor)||!validBattleProgress(c)||(b.masterRules!==undefined&&![1,2].includes(b.masterRules))||!validDamageSources(b)||!validCombatObservations(b)||!validCombatEvents(b.combatEvents,b)||!validProgressBattleEvidence(b.progressEvidence))return false;
 if(b.manualFocus!==undefined&&(!b.squad||!int(b.manualFocus,0,b.squad.length-1)))return false;
 if(b.areaId!==undefined&&(!key(AREAS,b.areaId)||AREAS[b.areaId].parentId!==ENEMIES[b.id]?.area))return false;
 if(b.effectRoot!==undefined&&(!obj(b.effectRoot)||!int(b.effectRoot.count,0,32)||!Array.isArray(b.effectRoot.seen)||b.effectRoot.seen.length!==b.effectRoot.count||!b.effectRoot.seen.every(x=>text(x,500))||new Set(b.effectRoot.seen).size!==b.effectRoot.count))return false;
 if(b.pet!==undefined&&b.pet!==null&&(!obj(b.pet)||!int(b.pet.hp,0,100000000)||!int(b.pet.atk,1,10000000)||!int(b.pet.def,0,10000000)))return false;
 if(b.puppet!==undefined&&b.puppet!==null&&(!obj(b.puppet)||!int(b.puppet.hp,0,100000000)||!int(b.puppet.atk,1,10000000)||!int(b.puppet.def,0,10000000)))return false;
 if(b.formation!==undefined&&b.formation!==null&&(!obj(b.formation)||!int(b.formation.lv,1,10)))return false;
 if(b.artifact!==undefined&&b.artifact!==null&&(!obj(b.artifact)||!int(b.artifact.level,1,30)))return false;
 if(b.synergySkills!==undefined&&(!Array.isArray(b.synergySkills)||b.synergySkills.length>15))return false;
 return !!(obj(b)&&validSquad(b,c)&&b.model===2&&key(ENEMIES,b.id)&&actor(b.p)&&actor(b.e)&&b.p.hp===c.hp&&b.p.mp===c.journey.mp&&b.p.hp>0&&b.e.hp>0&&int(b.elapsed,0,BALANCE.timeout-1)&&['nextP','nextE','nextPulse'].every(k=>int(b[k],b.elapsed+1,BALANCE.timeout+20000))&&int(b.rng,0,4294967295)&&int(b.started)&&int(b.pills,0,1000)&&int(b.phase,1,2)&&int(b.turns,0,300)&&int(b.relicAt,0,110000)&&text(b.last)&&lines(b.lines)&&key(STRATEGIES,b.tactic)&&strategy(b.strategy,c)&&bool(b.farming)&&bool(b.low)&&obj(b.factor)&&num(b.factor.enemy,.5,2)&&num(b.factor.reward,.5,2)&&num(b.factor.loss,.05,.4)&&['minh','kiem','duyen'].includes(b.talent)&&[null,'growth','shield','blade','fortify','stun','ember','frost','mend'].includes(b.relic)&&(b.relics===undefined||(Array.isArray(b.relics)&&b.relics.length<=8&&b.relics.every(x=>['growth','shield','blade','fortify','stun','ember','frost','mend'].includes(x)))))
}

