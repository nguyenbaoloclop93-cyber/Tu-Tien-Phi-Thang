import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats,startBattle} from '../dist/game/engine.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {battleSlice,nextBattleEvent,retreat} from '../dist/game/combat.js';
import {actionDelay} from '../dist/game/turns.js';
import {GEAR,SLOTS} from '../dist/game/items.js';
import {makeGear} from '../dist/game/equipment.js';
import {newExpansion} from '../dist/game/expansion/state.js';
import {gearSet} from '../dist/game/expansion/gear.js';
import {acquireBeast,identifyCompanionEgg,advanceCompanions,hatchCompanion,craftPuppet,deployCompanion,refineCompanionSkill,createBattleAllies,nextAllyEvent,tickAllies,validBattleAllies} from '../dist/game/expansion/companions.js';
import {acquireArtifact,assignArtifact,acquireFormation,assignFormation} from '../dist/game/expansion/artifacts.js';
import {SYNERGIES,synergies,synergyBonuses,createCombatExpansion,validCombatExpansion,encounterAfterBattle,claimEncounter} from '../dist/game/expansion/synergy.js';

// Injected materials isolate combat, ownership and conservation contracts.
// Natural progression has its own no-grant QA, separate from these fixtures.
function character(realm=3,level=1){
 const c=createCharacter({name:'Đồng Tâm QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'combat-r2',difficulty:'normal'},1000);
 c.stage=stageForLevel(realm,level);c.realmLevel=level;c.training=false;c.stones='1000000';c.expansion=newExpansion(c);
 Object.assign(c.inventory,{spiritEssence:10000,formationInk:10000,puppetCore:10000});return c;
}
function withTeam(c){
 acquireBeast(c,'beast_exclusive_3');identifyCompanionEgg(c);advanceCompanions(c,160000);hatchCompanion(c);craftPuppet(c,'puppet_3');
 deployCompanion(c,'beast','beast_exclusive_3');deployCompanion(c,'puppet','puppet_3');
 for(const [kind,id] of [['beast','beast_exclusive_3'],['puppet','puppet_3']])for(const skill of ['elemental','support','ultimate'])refineCompanionSkill(c,kind,id,skill);
 acquireArtifact(c,'artifact_bell_1');assignArtifact(c,'bound','artifact_bell_1');acquireArtifact(c,'artifact_sword_2');assignArtifact(c,'combat','artifact_sword_2');
 acquireFormation(c,'formation_combat_3');assignFormation(c,'formation_combat_3');return c;
}
function begin(c,pack=1){c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area='valley';c.journey.visits.valley=5;c.journey.strategy.retreat=0;startBattle(c,'hydra',c.lastAt,false,pack);return c.battle;}

test('EXP002: thirty-seven named synergies expose requirements and cap every stat contribution',()=>{
 const c=withTeam(character());const rows=synergies(c);
 assert.equal(rows.length,37);assert.equal(new Set(rows.map(s=>s.id)).size,37);assert.equal(Object.keys(SYNERGIES).length,37);
 assert(rows.every(s=>s.requirements.length>=2&&s.requirements.every(r=>typeof r.label==='string'&&typeof r.met==='boolean')));
 assert(rows.find(s=>s.id==='fourfold_concord').active);assert(rows.find(s=>s.id==='puppet_formation_thuy').active);
 for(const value of Object.values(synergyBonuses(c)))assert(value<=.12&&value>=0);
 deployCompanion(c,'puppet',null);assert.equal(synergies(c).find(s=>s.id==='fourfold_concord').active,false);
});

test('EXP002: an actual cross-element endgame loadout reaches the twelve-percent synergy ceiling',()=>{
 const c=character(10,60);c.dao.roots=['kim','moc','thuy','hoa','tho'];c.dao.foundation=5;c.dao.resolve=100;c.dao.primary='sword';c.dao.secondary='spell';
 for(const [i,slot] of Object.keys(SLOTS).entries()){
  const candidates=Object.values(GEAR).filter(g=>g.slot===slot),set=i%2?'kimlang':'xichviem';
  const spec=candidates.find(g=>gearSet({base:g.id})===set)||candidates[0];const g=makeGear(c,spec.id,9,'Synthetic endgame QA',c.lastAt);
  g.plus=50;g.refine=25;c.journey.equipped[slot]=g.uid;
 }
 acquireBeast(c,'beast_exclusive_2');identifyCompanionEgg(c);advanceCompanions(c,160000);hatchCompanion(c);deployCompanion(c,'beast','beast_exclusive_2');
 craftPuppet(c,'puppet_1');deployCompanion(c,'puppet','puppet_1');
 for(const [role,id] of [['bound','artifact_sword_2'],['combat','artifact_gourd_1'],['cultivation','artifact_fan_1']]){acquireArtifact(c,id);assignArtifact(c,role,id);}
 const active=synergies(c).filter(s=>s.active),uncapped=active.reduce((n,s)=>n+(s.bonuses.atk||0),0);
 assert(uncapped>.12);assert.equal(synergyBonuses(c).atk,.12);
 assert(active.some(s=>s.id==='wood_feeds_fire'));assert(active.some(s=>s.id==='dao_link_kim'));assert(active.some(s=>s.id==='forge_heart'));
});

test('EXP002: independent actors and combat artifact actually act, take damage and persist one receipt',()=>{
 const c=withTeam(character()),b=begin(c);assert.equal(b.allies.length,2);assert(b.allies[1].s.atk>b.allies[0].s.atk);
 const initialQi=c.expansion.companions.beasts.beast_exclusive_3.qi;
 advance(c,c.lastAt+1000);assert(c.battle);assert(validBattleAllies(c.battle,c));assert(validCombatExpansion(c.battle,c));assert(readSave(c));
 advance(c,c.lastAt+30000);assert.equal(c.battle,null);const last=c.journey.lastFight;
 assert.equal(last.result,'win');assert(last.allyDamage>0);assert(last.allyDamageTaken>0);assert(last.cooperation.damage>0);assert(last.cooperation.procs>0);
 assert(last.allies.every(a=>a.actions>0&&a.hp<=a.maxHp));assert(c.expansion.companions.puppets.puppet_3.energy<100);
 assert(BigInt(c.expansion.companions.beasts.beast_exclusive_3.qi)>BigInt(initialQi));
 const saved=structuredClone(c);advance(c,c.lastAt);assert.deepEqual(c,saved);assert(readSave(c));
});

test('EXP002: combat event schedule and reload preserve allies, cooldowns, RNG and exact loot',()=>{
 const initial=withTeam(character()),b=begin(initial),split=readSave(initial),bulk=readSave(initial);const start=initial.lastAt;
 for(let t=start+100;t<=start+30000;t+=100)advance(split,t,true);
 advance(bulk,start+30000,true);
 for(const key of ['rng','wins','stones','qi','carry','hp','inventory'])assert.deepEqual(split[key],bulk[key],key);
 assert.deepEqual(split.journey.lastFight,bulk.journey.lastFight);
 assert.deepEqual(split.expansion.companions,bulk.expansion.companions);
 assert.deepEqual(split.expansion.encounters,bulk.expansion.encounters);
 assert(readSave(bulk));assert.equal(b.allies.length,2);
});

test('EXP002: squad encounters schedule companion turns and never exceed one shared proc per timestamp',()=>{
 const c=withTeam(character()),b=begin(c,2);assert(b.squad?.length>=2);
 let events=0,lastProcAt=-1;
 while(c.battle){
  const before=b.expansionCombat.synergyCursor,damage=b.expansionCombat.damage,delta=nextBattleEvent(b)-b.elapsed;
  assert(delta>0);battleSlice(c,delta,b.started+b.elapsed);events++;assert(events<2000);
  assert(b.expansionCombat.damage-damage<=Math.max(1,Math.round(b.p.s.atk*.8)));
  if(b.expansionCombat.synergyCursor>before){assert.equal(b.expansionCombat.synergyCursor,before+1);assert.notEqual(lastProcAt,b.elapsed);lastProcAt=b.elapsed;}
  if(c.battle){assert(validBattleAllies(b,c));assert(validCombatExpansion(b,c));assert(readSave(c));}
 }
 assert(c.journey.lastFight.allyDamage>0);assert(c.journey.lastFight.actions>0);
});

test('EXP002: combined companion damage remains below half the nominal hero attack budget over sixty seconds',()=>{
 const c=withTeam(character()),hero=stats(c),b={elapsed:0,p:{s:hero,hp:hero.hp,mp:hero.mana,fx:{}},e:{s:{...hero,hp:1000000,def:0,resist:0,dodge:0},hp:1000000,mp:0,fx:{},element:'tho'},allies:createBattleAllies(c,hero),rng:713,lines:[]};
 for(const a of b.allies)a.skills={strike:5,elemental:5,support:5,ultimate:5};
 while(nextAllyEvent(b)<=60000){b.elapsed=nextAllyEvent(b);tickAllies(c,b);}
 const baseline=hero.atk*60000/actionDelay(hero.speed);
 assert(b.allyDamage>0);assert(b.allyDamage<=baseline*.5,`${b.allyDamage} must fit half of ${baseline}`);
 const puppet=b.allies.find(a=>a.kind==='puppet');assert(puppet.energy<100);
});

test('EXP002: artifact effects use their own cooldown and only the combat formation affects a battle',()=>{
 const c=character();acquireArtifact(c,'artifact_gourd_1');assignArtifact(c,'combat','artifact_gourd_1');
 acquireFormation(c,'formation_cultivation_1');assignFormation(c,'formation_cultivation_1');
 assert.equal(createCombatExpansion(c).formation,null);
 c.hp=stats(c).hp;const b=begin(c);b.p.hp=Math.ceil(b.p.s.hp*.5);c.hp=b.p.hp;
 while(c.battle&&b.elapsed<1700){const delta=nextBattleEvent(b)-b.elapsed;battleSlice(c,delta,b.started+b.elapsed);}
 assert(b.expansionCombat.healing>0);assert.equal(b.expansionCombat.artifact.next,9600);
 const before=b.expansionCombat.healing;battleSlice(c,0,b.started+b.elapsed);assert.equal(b.expansionCombat.healing,before);
 if(c.battle)retreat(c,c.lastAt);assert(readSave(c));
});

test('EXP002: malformed combat procs, artifact power and ally snapshots fail validation',()=>{
 const c=withTeam(character()),b=begin(c);assert(validCombatExpansion(b,c));assert(validBattleAllies(b,c));
 const bad=structuredClone(b);bad.expansionCombat.artifact.power=.55;assert.equal(validCombatExpansion(bad,c),false);
 const duplicate=structuredClone(b);duplicate.expansionCombat.synergies.push(duplicate.expansionCombat.synergies[0]);assert.equal(validCombatExpansion(duplicate,c),false);
 const forged=structuredClone(b);forged.allies[0].s.hp+=1000;assert.equal(validBattleAllies(forged,c),false);
 const changed=structuredClone(b);changed.allies[0].skills.ultimate=5;assert.equal(validBattleAllies(changed,c),false);
});

test('EXP002: discovery pity is bounded, reward claims are once-only and legacy battles do not reroll',()=>{
 const c=withTeam(character()),b={rng:9021,expansionCombat:createCombatExpansion(c)};
 const original={rng:777};assert.equal(encounterAfterBattle(c,original),null);assert.equal(original.rng,777);
 let id=null;for(let i=0;i<20&&!id;i++)id=encounterAfterBattle(c,b);
 assert(id);assert.equal(c.expansion.encounters.found.length,1);const before=BigInt(c.stones),essence=c.inventory.spiritEssence;
 claimEncounter(c,id);assert.equal(BigInt(c.stones)-before,15n);assert.equal(c.inventory.spiritEssence,essence+2);
 const saved=structuredClone(c);assert.throws(()=>claimEncounter(c,id));assert.deepEqual(c,saved);
 const allowed=b.expansionCombat.active.length;
 for(let n=0;n<allowed*20;n++)encounterAfterBattle(c,b);
 assert.equal(c.expansion.encounters.found.length,allowed);assert.equal(new Set(c.expansion.encounters.found).size,allowed);
 const rng=b.rng;assert.equal(encounterAfterBattle(c,b),null);assert.equal(b.rng,rng);
});
