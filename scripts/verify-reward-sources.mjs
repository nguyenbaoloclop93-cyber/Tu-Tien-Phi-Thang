import assert from 'node:assert/strict';
import {bindAccount} from '../dist/scope.js';
import {createCharacter,stats,advance} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {GEAR,GOODS} from '../dist/game/items.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {startBattle} from '../dist/game/combat.js';
import {bagCapacity,bagOccupancy,claimPendingLoot,deferredLoot,initializeNewExpandedBag,parkLoot,pendingLoot,PENDING_LOOT_LIMIT,stackLimit,stackLotCount} from '../dist/game/bag-space.js';
import {rewardFrame,settleRewardOverflow} from '../dist/game/reward-settlement.js';
import {buy,makeGear,dispose} from '../dist/game/equipment.js';
import {give,learnJob,JOBS} from '../dist/game/trades/state.js';
import {RECIPES,enqueueJob,queueAction,stepJob} from '../dist/game/trades/production.js';
import {GUILDS,HERBS,ORES,WILD,FORMATIONS,REFINED,PETS,TREASURES,catalog} from '../dist/game/trades/catalog.js';
import {antique,deposits,startGather,finishGather,formation,plant,fieldAction} from '../dist/game/trades/land.js';
import {outfit} from '../dist/game/trades/artisan.js';
import {trade,offerList,listAuction,settleAuctions,claimAuction} from '../dist/game/trades/market.js';
import {claimCodexMilestone} from '../dist/game/codex.js';
import {claimMainQuest} from '../dist/game/missions.js';
import {performSystem} from '../dist/game/systems.js';
import {perform,grantBook} from '../dist/game/dao-play.js';
import {performCompanion} from '../dist/game/companions.js';
import {startCompanionExpedition,claimCompanionExpedition} from '../dist/game/optimization/adapter.js';
import {dailyEncounterView,chooseDailyEncounter} from '../dist/game/optimization/events.js';
import {harvestDomicile} from '../dist/game/optimization/domicile.js';
import {startTowerChallenge} from '../dist/game/optimization/tower.js';
import {credit as optCredit} from '../dist/game/optimization/resources.js';
import {credit as legacyCredit} from '../dist/game/expansion/state.js';
import {resolveItemSources} from '../dist/game/sources.js';

Object.defineProperty(globalThis,'location',{value:{search:'?save=expansion'}});
bindAccount({site:'tu-tien-phi-thang',scope:'d'.repeat(64),legacy:false});
const T=Date.UTC(2026,11,12,1);
const base=initializeNewExpandedBag(createCharacter({name:'Kiểm nguồn',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'ct11'},T));
base.stage=40;base.realmLevel=60;base.stones='100000000';base.training=false;
base.hp=stats(base).hp;base.journey.mp=stats(base).mana;
for(const job of Object.keys(JOBS)){learnJob(base,job);Object.assign(base.trades.jobs[job],{xp:6000,tool:9});}
const fresh=()=>structuredClone(base);
const hits=new Set(),counts={};
const roundtrip=c=>readSave(JSON.parse(JSON.stringify(c)));
function full(c,wait){
 // Use one stack as ballast. No test item may borrow a partial slot.
 for(const id of Object.keys(c.inventory))if(c.inventory[id])c.inventory[id]=Math.ceil(c.inventory[id]/stackLimit(id))*stackLimit(id);
 c.inventory.herb+=(bagCapacity(c)-bagOccupancy(c))*stackLimit('herb');
 assert.equal(bagCapacity(c),bagOccupancy(c));
 if(wait)for(let i=0;i<PENDING_LOOT_LIMIT;i++)parkLoot(c,{kind:'stack',id:'mat01',count:1,source:'QA',at:T});
}
function verify(source,c,id,action,wait=false){
 try{
  full(c,wait);
  const before=rewardFrame(c);
  action(c);
  settleRewardOverflow(c,before);
  assert.equal(bagOccupancy(c),bagCapacity(c));
  const loaded=roundtrip(c),held=wait?deferredLoot(loaded):pendingLoot(loaded);
  const hit=held.find(row=>(row.gear?.base??row.id)===id);
  assert.ok(hit,source+' '+id+' absent from '+JSON.stringify(held));
  const {serial,grade=null,mark=null,kind}=hit;
  const previous=stackLotCount(loaded,id,grade,mark);
  loaded.journey.bagSpace.extra+=10;
  const received=claimPendingLoot(loaded,serial,wait);
  assert.equal(received.serial,serial);
  if(kind==='gear')assert.deepEqual(loaded.journey.gear.find(g=>g.uid===hit.gear.uid),hit.gear);
  else assert.equal(stackLotCount(loaded,id,grade,mark),previous+hit.count);
  assert.throws(()=>claimPendingLoot(loaded,serial,wait),/đã được nhận/);
  assert.deepEqual(roundtrip(loaded),loaded);
  hits.add(id);counts[source]=(counts[source]??0)+1;
 }catch(err){throw Error(source+' '+id,{cause:err});}
}

// Enqueue real recipes with QA supplies and select a deterministic winning
// job for each output. Tool and furnace rewards live outside the player bag.
for(const recipe of Object.values(RECIPES)){
 if(!['gear','stack'].includes(recipe.type))continue;
 const c=fresh();c.trades.learned[recipe.id]=true;
 for(const [id,n] of Object.entries(recipe.input))give(c,id,n);
 for(let serial=0;serial<100;serial++){
  const draft=structuredClone(c);draft.trades.serial=serial;
  enqueueJob(draft,recipe.id,1);
  const job=draft.trades.queue[0];
  if(!job.outcomes[0].ok)continue;
  stepJob(draft,job.ms);
  const claim=x=>queueAction(x,job.id,'claim');
  verify('recipe-'+recipe.type,draft,recipe.output,claim,serial%2===1);
  assert.throws(()=>claim(draft),/đã nhận/);
  break;
 }
}
assert.equal(counts['recipe-gear'],992);
assert.equal(counts['recipe-stack'],149);
for(const [id,item] of [...Object.entries(GEAR),...Object.entries(GOODS)]){
 assert.ok(resolveItemSources(base,id).length,id);
 if(item.buy===null||item.slot==='relic')continue;
 verify('merchant',fresh(),id,x=>buy(x,id,1,T));
 const c=fresh();full(c,true);const before=structuredClone(c);
 assert.throws(()=>buy(c,id,1,T),/chưa bị trừ/);
 assert.deepEqual(c,before);
}
for(const item of [...HERBS,...ORES,...WILD]){
 const c=fresh(),id=item.id;
 c.journey.area=Object.keys(AREAS).find(area=>{c.journey.area=area;return deposits(c).some(d=>d.id===id);});
 assert.ok(c.journey.area,id);
 startGather(c,id);c.trades.mine.left=0;
 verify('gather',c,id,finishGather,true);
 assert.equal(c.trades.mine,null);
}
for(const [kind,pool] of [['egg',PETS],['stack',[...TREASURES,...REFINED]]]){
 for(const {id} of pool){
  const c=fresh();c.trades.sealed={kind,id,quality:2,at:0};
  verify('appraise-'+kind,c,kind==='egg'?'egg_'+id:id,x=>antique(x,'reveal'),true);
 }
}
const offers=new Set();
// Rare offers outside the specialty of this guild are sparse at late stages.
const rareWindows=[[29,4586],[33,8948],[33,784],[37,1486]];
for(const [level,day] of [...rareWindows,...Array.from({length:4000},(_,day)=>[day%41,day])]){
 const c=fresh();c.trades.clock=day*600000;c.trades.market.rep=25;
 c.stage=level;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 for(const {id:guild,stage} of GUILDS)if(stage<=c.stage)
 for(const {id} of offerList(c,guild)){
  if(offers.has(id))continue;
  offers.add(id);verify('guild',structuredClone(c),id,x=>trade(x,guild,id,1));
 }
}
assert.deepEqual(Object.keys(catalog).filter(id=>catalog[id].category!=='array'&&!offers.has(id)),[]);
for(const area of Object.values(AREAS)){
 const c=fresh();c.journey.area=area.id;c.journey.visits[area.id]=4;
 if(area.parentId||!area.hidden||!ENEMIES[area.hidden]?.loot.some(row=>row.id==='bossJade'))continue;
 c.journey.hidden[area.id]=true;
 verify('hidden-boss',c,'bossJade',x=>{startBattle(x,area.hidden,T);x.battle.e.hp=1;advance(x,T+10000);});
}
assert.equal(counts['hidden-boss'],11);
const actions={
 'mission-main':['mat01',c=>{c.wins=1;},c=>claimMainQuest(c,'mq_1',T)],
 'codex':['mat01',c=>{for(const id of Object.keys(GOODS).slice(0,12))give(c,id,1);},c=>claimCodexMilestone(c,'goods',10,T)],
 'tower':['essence',c=>{c.systems.tower.floor=c.systems.tower.best=4;},c=>performSystem(c,'towerChallenge','',T)],
 'tower-sweep':['mat01',c=>{c.systems.tower.floor=c.systems.tower.best=4;},c=>performSystem(c,'towerSweep','',T)],
 'domicile':['herb',c=>{c.optimization.domicile.levels.field=1;},c=>harvestDomicile(c,T)],
 'companion':['beastCore',c=>{performCompanion(c,'petUnlock','bt_ex_0',T);performCompanion(c,'petDeploy','bt_ex_0',T);startCompanionExpedition(c,'bt_ex_0',T).remaining=0;},c=>claimCompanionExpedition(c,T)],
 'dao-quest':['insightStone',c=>{perform(c,'learn','sword1');c.journey.visits.village=3;},c=>perform(c,'quest','scribe')],
 'dao-award':['scrollPage',c=>perform(c,'learn','sword1'),c=>perform(c,'award','firstBook')],
 'dao-convert':['scrollPage',c=>{perform(c,'learn','sword1');grantBook(c,'sword1');},c=>perform(c,'convert','sword1','page')],
 'garden':[HERBS[0].id,c=>{give(c,HERBS[0].id,1);plant(c,0,HERBS[0].id);c.trades.field[0].age=c.trades.field[0].ms;},c=>fieldAction(c,0,'harvest')],
 'formation':[FORMATIONS[0].id,c=>{give(c,FORMATIONS[0].id,1);formation(c,FORMATIONS[0].id,'place');},c=>formation(c,FORMATIONS[0].id,'remove')],
 'cancel-craft':['herb04_hoi_xuan',c=>{c.trades.learned.brew_essence=true;give(c,'herb04_hoi_xuan',2);give(c,'ore04_thach_anh',1);enqueueJob(c,'brew_essence',1);},c=>queueAction(c,'job1','cancel')],
 'auction-return':['essence',c=>{give(c,'essence',1,2,5);listAuction(c,'essence',1,100000);c.trades.clock=120000;settleAuctions(c);},c=>claimAuction(c,'sale1')],
 'unsocket':[REFINED[0].id,c=>{const g=makeGear(c,'kiemTruc',0,'QA',T);give(c,REFINED[0].id,1);outfit(c,'socket',g.uid,REFINED[0].id);},c=>outfit(c,'unsocket',c.journey.gear[0].uid)],
 'opt-credit':['mat01',()=>{},c=>optCredit(c,'mat01',1)]
};
for(const [name,[id,setup,execute]] of Object.entries(actions)){
 for(const wait of [false,true]){const c=fresh();setup(c);verify(name,c,id,execute,wait);}
}
for(const wait of [false,true]){
 const c=fresh(),offer=dailyEncounterView(c,T).offers.find(r=>Object.keys(r.reward.items).length);
 verify('encounter',c,Object.keys(offer.reward.items)[0],x=>chooseDailyEncounter(x,offer.id,'accept',T),wait);
 assert.ok(chooseDailyEncounter(c,offer.id,'accept',T).duplicate);
}
{
 const c=fresh();full(c,false);startTowerChallenge(c,T);c.battle.e.hp=1;
 const before=rewardFrame(c);advance(c,T+20000);settleRewardOverflow(c,before);
 assert.equal(roundtrip(c).optimization.tower.cleared,1);assert.ok(pendingLoot(c).length);counts['opt-tower']=1;
}
{
 const c=fresh(),g=makeGear(c,'kiemTruc',0,'QA',T);full(c,true);
 const before=rewardFrame(c);const reward=dispose(c,[g.uid],'salvage',T);settleRewardOverflow(c,before);
 assert.equal(roundtrip(c).inventory.mat01,reward);assert.equal(bagOccupancy(c),100);counts.salvage=1;
}
// EXP-002's legacy-only materials have no active reward command. Existing
// values must round-trip. A draft must abort rather than park an unknown ID.
{
 const c=fresh();legacyCredit(c,'spiritEssence',1);
 assert.equal(roundtrip(c).inventory.spiritEssence,1);
 full(c,true);
 const draft=structuredClone(c);legacyCredit(draft,'spiritEssence',1);
 assert.throws(()=>settleRewardOverflow(draft,c),/chưa được quyết toán/);
 assert.equal(roundtrip(c).inventory.spiritEssence,stackLimit('spiritEssence'));
 counts.legacyPreserved=1;
}
assert.deepEqual([...Object.keys(GOODS),...Object.keys(GEAR)].filter(id=>!hits.has(id)),[]);
console.log(JSON.stringify({covered:hits.size,counts}));
