// Deliberately INJECTED fixtures: this suite measures upper power limits and
// deterministic combat behaviour, never affordability or natural progression.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createCharacter} from '../dist/game/engine.js';
import {stats,innate} from '../dist/game/stats.js';
import {combined} from '../dist/game/dao-rules.js';
import {effects} from '../dist/game/trades/effects.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {actionDelay} from '../dist/game/turns.js';
import {GEAR,SLOTS} from '../dist/game/items.js';
import {AREAS} from '../dist/game/world.js';
import {makeGear,allBonuses} from '../dist/game/equipment.js';
import {startBattle,battleSlice,nextBattleEvent} from '../dist/game/combat.js';
import {newExpansion} from '../dist/game/expansion/state.js';
import {ELEMENTS,ARTIFACTS,FORMATIONS,gearLimits,slotOpen,realmOf} from '../dist/game/expansion/catalog.js';
import {BEASTS,PUPPETS,BEAST_SLOTS,PUPPET_SLOTS,COMPANION_STRATEGIES} from '../dist/game/expansion/companion-catalog.js';
import {gearSet,resonance} from '../dist/game/expansion/gear.js';
import {acquireArtifact,assignArtifact,artifactBonuses,acquireFormation,assignFormation,formationBonus} from '../dist/game/expansion/artifacts.js';
import {synergies,synergyBonuses} from '../dist/game/expansion/synergy.js';
import {codexCatalog} from '../dist/game/expansion/sources.js';
import {codexBonuses} from '../dist/game/expansion/codex.js';
import {acquireBeast,identifyCompanionEgg,advanceCompanions,hatchCompanion,craftPuppet,deployCompanion,companionLevelCap,createBattleAllies,nextAllyEvent,tickAllies,validCompanions,validBattleAllies,absorbAllyDamage} from '../dist/game/expansion/companions.js';

function fixture(realm=10,mode='normal'){
 const c=createCharacter({name:'Synthetic EXP002',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:mode,seed:'synthetic-exp002/'+realm+'/'+mode},1740000000000);
 c.stage=stageForLevel(realm,60);c.realmLevel=60;c.stones='1000000000';c.training=false;c.expansion=newExpansion(c);
 Object.assign(c.inventory,{spiritEssence:1000000,formationInk:1000000,puppetCore:1000000});
 c.dao.roots=[...ELEMENTS];c.dao.foundation=5;c.dao.resolve=100;c.dao.primary='sword';c.dao.secondary='spell';return c;
}
function gearFor(c,slots,maximal=true){
 const equipped={},counts={kimlang:0,xichviem:0},limit=gearLimits(c);
 for(const slot of slots){
  const candidates=Object.values(GEAR).filter(g=>g.slot===slot&&g.stage<=c.stage).sort((a,b)=>b.stage-a.stage);
  const set=Object.keys(counts).sort((a,b)=>counts[a]-counts[b]).find(set=>candidates.some(g=>gearSet({base:g.id})===set));
  const spec=candidates.find(g=>gearSet({base:g.id})===set)||candidates[0];if(!spec)continue;
  const g=makeGear(c,spec.id,maximal?Math.min(9,realmOf(c)+2):2,'INJECTED QA fixture',c.lastAt);
  g.plus=maximal?limit.enhance:Math.min(5,limit.enhance);g.refine=maximal?limit.refine:Math.min(2,limit.refine);
  g.gems=Array.from({length:maximal?limit.sockets:1},(_,i)=>'gem_'+['ruby','jade','sapphire','topaz','diamond'][i]+'_'+(maximal?10:1));
  if(set)counts[set]++;equipped[slot]=g.uid;
 }
 return equipped;
}
function ownBeast(c,id,maximal=true){acquireBeast(c,id);identifyCompanionEgg(c);advanceCompanions(c,160000);const p=hatchCompanion(c);grow(c,p,maximal);return p;}
function ownPuppet(c,id,maximal=true){const p=craftPuppet(c,id);grow(c,p,maximal);return p;}
function grow(c,p,maximal){p.level=companionLevelCap(c);p.quality=maximal?5:2;p.evolution=maximal?4:1;p.bond=100;for(const key of Object.keys(p.skills))p.skills[key]=p.level>={strike:1,elemental:10,support:20,ultimate:40}[key]?(maximal?5:1):0;}
function systems(c,maximal=true){
 const r=realmOf(c);
 const beast=Object.values(BEASTS).find(x=>x.element==='moc'&&x.realm<=r);if(beast){ownBeast(c,beast.id,maximal);deployCompanion(c,'beast',beast.id);}
 const puppet=Object.values(PUPPETS).find(x=>x.element==='kim'&&x.realm<=r);if(puppet){ownPuppet(c,puppet.id,maximal);deployCompanion(c,'puppet',puppet.id);}
 for(const [role,wanted] of [['bound','artifact_sword_2'],['combat','artifact_gourd_1'],['cultivation','artifact_fan_1'],['exploration','artifact_seal_1']]){
  const spec=ARTIFACTS[wanted].realm<=r?ARTIFACTS[wanted]:Object.values(ARTIFACTS).find(x=>x.realm<=r&&!c.expansion.artifacts.owned[x.id]);if(!spec)continue;
  acquireArtifact(c,spec.id);assignArtifact(c,role,spec.id);
  if(maximal){const level=Math.min(50,r*5),awakening=Math.floor(level/10);Object.assign(c.expansion.artifacts.owned[spec.id],{level,refine:Math.min(25,level),awakening,spirit:Math.min(10,awakening*2)});}
 }
 if(r>=2)for(const id of ['formation_combat_1','formation_cultivation_1']){acquireFormation(c,id);assignFormation(c,id);if(maximal){const level=Math.min(25,r*3);Object.assign(c.expansion.formations.owned[id],{core:level,flags:[level,level,level,level]});}}
 if(maximal)for(const entry of Object.values(codexCatalog()).filter(e=>e.stage<=c.stage).slice(0,100)){c.expansion.codex.seen[entry.key]=true;c.expansion.codex.research[entry.key]=3;}
}
// The pre-expansion reference is assembled from the established innate,
// equipment, Dao and trade subsystems. It isolates the additive expansion
// budget while keeping the same twenty items and their actual flat stats.
function preExpansion(c){
 const base=innate(c),flat=allBonuses(c),dao=combined(c),out={...base,regen:0,resist:.02};
 for(const key of ['hp','atk','def','mana','speed','rate'])out[key]=(key==='rate'?base[key]*(1+(flat[key]||0)):base[key]+(flat[key]||0))*(1+(dao[key]||0));
 effects(c,out);return out;
}
export function checkExpansionCaps(){
 const c=fixture();c.journey.equipped=gearFor(c,Object.keys(SLOTS));systems(c);
 const sources={resonance:resonance(c).bonuses,artifacts:artifactBonuses(c),codex:codexBonuses(c),synergy:synergyBonuses(c),formation:{rate:formationBonus(c,'cultivation')}},raw={};
 for(const source of Object.values(sources))for(const [key,value] of Object.entries(source))raw[key]=(raw[key]||0)+value;
 assert(Object.values(sources.resonance).every(v=>v<=.25));assert(Object.values(sources.synergy).every(v=>v<=.12));
 assert.equal(sources.resonance.atk,.25,'Fixture must actually saturate gear resonance');assert(raw.atk>.45,'Fixture must actually exceed aggregate budget before clipping');
 const before=preExpansion(c),after=stats(c),factors={};
 for(const key of ['hp','atk','def','mana','speed']){factors[key]=after[key]/before[key];assert(after[key]<=Math.round(before[key]*1.45),key+' exceeds aggregate expansion cap');}
 assert.equal(after.atk,Math.round(before.atk*1.45));assert(validCompanions(c));
 return {kind:'INJECTED_POWER_FIXTURE',sources,uncapped:raw,preExpansion:before,actual:after,factors,gear:resonance(c).totals,activeSynergies:synergies(c).filter(s=>s.active).map(s=>s.id)};
}
export function checkCompanionMatrix(){
 const c=fixture();c.journey.equipped=gearFor(c,Object.keys(SLOTS));
 for(const id of Object.keys(BEASTS))ownBeast(c,id);
 for(const id of Object.keys(PUPPETS))ownPuppet(c,id);
 const beastGear=gearFor(c,Object.keys(BEAST_SLOTS)),puppetGear=gearFor(c,Object.keys(PUPPET_SLOTS));
 const rows=[],bs=Object.keys(BEASTS),ps=Object.keys(PUPPETS);let oldBeast=null,oldPuppet=null;
 for(const [bi,beast] of bs.entries()){
  if(oldBeast)c.expansion.companions.beasts[oldBeast].equipped={};c.expansion.companions.beasts[beast].equipped=beastGear;oldBeast=beast;
  deployCompanion(c,'beast',beast);
  for(const [pi,puppet] of ps.entries()){
   if(oldPuppet)c.expansion.companions.puppets[oldPuppet].equipped={};c.expansion.companions.puppets[puppet].equipped=puppetGear;oldPuppet=puppet;
   deployCompanion(c,'puppet',puppet);assert(validCompanions(c));
   for(const strategy of Object.keys(COMPANION_STRATEGIES)){
    for(const p of [c.expansion.companions.beasts[beast],c.expansion.companions.puppets[puppet]])p.strategy=strategy;
    const hero=stats(c),element=ELEMENTS[(bi+pi)%5],b={elapsed:0,p:{s:hero,hp:hero.hp,mp:hero.mana,fx:{}},e:{s:{...hero,hp:1000000000,def:0,resist:0,dodge:0},hp:1000000000,mp:0,fx:{},element},allies:createBattleAllies(c,hero),rng:7919+bi*103+pi*17,lines:[]};
    assert.equal(b.allies.length,2);assert(b.allies[0].s.atk<=Math.max(1,Math.floor(hero.atk*.16)));assert(b.allies[1].s.atk<=Math.max(1,Math.floor(hero.atk*.24)));
    while(nextAllyEvent(b)<=60000){b.elapsed=nextAllyEvent(b);for(const [key,fx] of Object.entries(b.p.fx))if(fx.until<=b.elapsed)delete b.p.fx[key];tickAllies(c,b);}
    assert(validBattleAllies(b,c));const nominal=hero.atk*60000/actionDelay(hero.speed),share=(b.allyDamage||0)/nominal;
    assert(share<=.5,beast+'/'+puppet+'/'+strategy+' exceeds half nominal hero DPS: '+share);
    const before=b.allies.reduce((n,a)=>n+a.hp,0),incoming=Math.max(1,Math.floor(hero.hp*.1)),remaining=absorbAllyDamage(null,b,incoming),absorbed=before-b.allies.reduce((n,a)=>n+a.hp,0);
    assert.equal(remaining+absorbed,incoming);assert(absorbed<=Math.floor(incoming*.4));
    rows.push({beast,puppet,strategy,targetElement:element,damage:b.allyDamage||0,dps:(b.allyDamage||0)/60,nominalHeroDps:nominal/60,share,puppetEnergy:b.allies[1].energy,absorbedShare:absorbed/incoming});
   }
  }
 }
 const sorted=[...rows].sort((a,b)=>a.share-b.share);
 return {kind:'INJECTED_POWER_FIXTURE',cases:rows.length,beasts:bs.length,puppets:ps.length,strategies:3,durationPerCaseMs:60000,medianShare:sorted[Math.floor(sorted.length*.5)].share,p95Share:sorted[Math.floor(sorted.length*.95)].share,max:sorted.at(-1),rows};
}
function duel(realm,mode,team){
 const c=fixture(realm,mode);c.journey.equipped=gearFor(c,Object.keys(SLOTS).filter(slot=>slotOpen(c,slot)),false);if(team)systems(c,false);
 const area=Object.values(AREAS).find(a=>a.realm===realm);c.journey.area=area.id;c.journey.visits[area.id]=5;c.journey.strategy.retreat=0;c.journey.strategy.maxPills=0;
 const s=stats(c);c.hp=s.hp;c.journey.mp=s.mana;startBattle(c,area.boss,c.lastAt,false,1);let events=0;
 while(c.battle){const b=c.battle,delta=nextBattleEvent(b)-b.elapsed;assert(delta>0);battleSlice(c,delta,b.started+b.elapsed);if(++events>3000)throw Error('Combat event schedule stalled');}
 const f=c.journey.lastFight;assert(f.elapsed>0&&f.elapsed<=90000);assert(['win','loss','retreat'].includes(f.result));
 return {kind:'INJECTED_COMBAT_FIXTURE',realm,difficulty:mode,team,enemy:area.boss,result:f.result,durationMs:f.elapsed,damage:f.damageDealt,damageTaken:f.damageTaken,dps:f.damageDealt/(f.elapsed/1000),allyDamage:f.allyDamage||0,cooperation:f.cooperation||null,events};
}
export async function runBalanceMatrix({output='qa/results/exp002-balance.json'}={}){
 const start=Date.now(),caps=checkExpansionCaps(),companions=checkCompanionMatrix(),combat=[];
 for(const mode of ['easy','normal','inverse'])for(const realm of [1,3,5,8,10])for(const team of [false,true])combat.push(duel(realm,mode,team));
 const summary={kind:'INJECTED_FIXTURES_NOT_NATURAL_PROGRESS',passed:true,durationMs:Date.now()-start,companionCases:companions.cases,combatCases:combat.length,maxCompanionShare:companions.max.share,resonanceCap:.25,aggregateExpansionCap:.45,limitations:'Resources, levels and top gear are deliberately injected. DPS is measured against a zero-defence target and nominal hero basic-attack budget; it is not a player-versus-player win guarantee or an economy timeline.'};
 await mkdir(output.slice(0,output.lastIndexOf('/')),{recursive:true});await writeFile(output,JSON.stringify({summary,caps,companions,combat},null,2));console.log(JSON.stringify(summary));return {summary,caps,companions,combat};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await runBalanceMatrix();
