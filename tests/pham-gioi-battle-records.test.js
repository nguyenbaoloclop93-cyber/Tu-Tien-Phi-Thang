import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,startBattle} from '../dist/game/engine.js';
import {retreat,consume} from '../dist/game/combat.js';
import {stats} from '../dist/game/stats.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {GOODS} from '../dist/game/items.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {newBattleRecords,validBattleRecords,recordBattleResult,battleStatistics,battleReplay,BATTLE_HISTORY_LIMIT} from '../dist/game/pham-gioi/battle-records.js';
import {simulateCombat} from '../dist/game/pham-gioi/tactics.js';

const T=1740000000000;
const make=()=>{const c=createCharacter({name:'Battle R3',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'battle-r3'},T);c.phamGioi={version:1};return c;};
function fight(c,id='wolf',size=1){c.hp=stats(c).hp;c.journey.mp=stats(c).mana;startBattle(c,id,c.lastAt,false,size);advance(c,c.lastAt+120000);return c.journey.lastFight;}
const unchanged=(c,fn)=>{const before=structuredClone(c),out=fn();assert.deepEqual(c,before);return out;};

test('R3 fight recorder captures a real completed fight exactly once across views and reload',()=>{
 const c=make();const f=fight(c);assert.equal(f.result,'win');assert(validBattleRecords(c.phamGioi.combat));
 assert.equal(c.phamGioi.combat.totals.battles,1);assert.equal(c.phamGioi.combat.totals.wins,1);
 const row=c.phamGioi.combat.history[0];assert.equal(row.receipt,f.receipt);assert.equal(row.damageDealt,f.damageDealt);
 unchanged(c,()=>recordBattleResult(c));unchanged(c,()=>battleStatistics(c));unchanged(c,()=>battleReplay(c,f.receipt));
 const loaded=readSave(JSON.parse(JSON.stringify(c)));unchanged(loaded,()=>recordBattleResult(loaded));assert.equal(loaded.phamGioi.combat.totals.battles,1);
});

test('R3 recorder never enables itself for a legacy character',()=>{
 const c=make();delete c.phamGioi;fight(c);assert.equal(c.phamGioi,undefined);assert.equal(c.journey.lastFight.metrics,undefined);
 unchanged(c,()=>recordBattleResult(c));assert.equal(battleStatistics(c).summary.battles,0);
});

test('R3 enabling observation changes no RNG, combat damage, live rewards or win result',()=>{
 const a=make(),b=structuredClone(a);delete b.phamGioi;const fa=fight(a),fb=fight(b);
 for(const key of ['result','elapsed','damageDealt','damageTaken','damageSources','lost','lines'])assert.deepEqual(fa[key],fb[key]);
 for(const key of ['rng','stones','inventory','hp','wins','qi','carry'])assert.deepEqual(a[key],b[key]);
 assert.deepEqual(a.journey.gear,b.journey.gear);assert.deepEqual(a.journey.bosses,b.journey.bosses);
 assert(fa.metrics.playerAttacks>0);assert(fa.metrics.enemyAttacks>0);
});

test('R3 loss and retreat record no victory loot denominators',()=>{
 const c=make();startBattle(c,'wolf',T);retreat(c,T+1);const state=c.phamGioi.combat;
 assert.equal(state.totals.retreats,1);assert.deepEqual(state.enemies.wolf.loot,{});
 c.hp=stats(c).hp;startBattle(c,'wolf',T+2);c.battle.e.s.atk=100000;c.battle.e.s.hp=c.battle.e.hp=100000;
 advance(c,T+100000);assert.equal(c.journey.lastFight.result,'loss');assert.equal(c.phamGioi.combat.totals.losses,1);
 assert.deepEqual(c.phamGioi.combat.enemies.wolf.loot,{});assert(validBattleRecords(c.phamGioi.combat));
});

test('R3 rare drop denominator counts each eligible win once, including zero-drop outcomes',()=>{
 const c=make();for(let i=0;i<8;i++)fight(c);
 const row=c.phamGioi.combat.enemies.wolf;assert.equal(row.wins,8);
 const eligibleIds=new Set(ENEMIES.wolf.loot.filter(x=>!x.condition||x.condition==='win'||x.condition===ENEMIES.wolf.rank).map(x=>x.id).filter(id=>Object.hasOwn(GOODS,id)||['gear','relic'].includes(id)));
 for(const id of eligibleIds){assert.equal(row.loot[id].eligibleWins,8);assert(row.loot[id].positiveAwards<=8);assert(row.loot[id].quantity>=row.loot[id].positiveAwards);}
 const v=battleStatistics(c,{enemyId:'wolf'});assert.equal(v.summary.battles,8);assert(v.enemies[0].loot.every(x=>x.currentExpectedAwardPercent>=0&&x.currentExpectedAwardPercent<=100));
 assert(v.enemies[0].loot.every(x=>x.sampleWarning));
});

test('R3 squad win contributes one main-enemy loot trial rather than one per defeated member',()=>{
 const c=make();c.stage=9;c.realmLevel=migratedLevel(c.stage);c.stones='999999';
 const last=fight(c,'wolf',3);assert.equal(last.result,'win');assert.equal(last.enemies.length,3);
 const data=c.phamGioi.combat.enemies.wolf;assert.equal(data.wins,1);assert(Object.values(data.loot).every(x=>x.eligibleWins===1));
 assert.equal(Object.keys(c.phamGioi.combat.enemies).length,1);
});

test('R3 actual consumed items and NPC reference costs remain distinct from cash expense',()=>{
 const c=make();c.inventory.hpPill=5;c.journey.strategy.hp=100;c.journey.strategy.maxPills=1;c.hp=45;
 startBattle(c,'wolf',T);advance(c,T+120000);
 const row=c.phamGioi.combat.history[0],s=battleStatistics(c).summary;
 assert.equal(row.consumed.hpPill,1);assert.equal(row.pills,1);assert.equal(row.consumableReferenceValue,String(GOODS.hpPill.buy));
 assert.equal(s.cashNet,String(BigInt(row.loot.stones)-BigInt(row.lost)));
 assert.equal(s.netAfterConsumableReference,String(BigInt(s.cashNet)-BigInt(GOODS.hpPill.buy)));
 assert.equal(s.consumptionObservedBattles,1);
});

test('R3 defense metrics use observed attacks, misses and shield absorption, with no invented heal count',()=>{
 const c=make();c.journey.tactic='defense';c.journey.visits.village=3;c.inventory.hpPill=10;c.inventory.mpPill=10;
 startBattle(c,AREAS.village.boss,T);advance(c,T+120000);
 const m=c.phamGioi.combat.history[0].metrics;
 assert(m.playerAttacks>=m.enemyDodges);assert(m.enemyAttacks>=m.playerDodges);
 assert(m.playerCrits<=m.playerAttacks-m.enemyDodges);assert(m.enemyCrits<=m.enemyAttacks-m.playerDodges);
 assert(m.playerShieldAbsorbed>=0);assert.equal(Object.hasOwn(m,'healed'),false);
 const s=battleStatistics(c).summary;assert.equal(s.metricsCoveragePercent,100);
});

test('R3 history stays bounded while lifetime totals and duplicate guard survive eviction',()=>{
 const c=make();let oldest;
 for(let i=0;i<65;i++){const last=fight(c);if(!i)oldest=structuredClone(last);}
 const state=c.phamGioi.combat;assert.equal(state.history.length,BATTLE_HISTORY_LIMIT);assert.equal(state.totals.battles,65);assert.equal(state.enemies.wolf.wins,65);
 unchanged(c,()=>recordBattleResult(c,oldest));assert.throws(()=>battleReplay(c,oldest.receipt));assert(validBattleRecords(state));
 c.hp=stats(c).hp;startBattle(c,'wolf',c.lastAt);unchanged(c,()=>recordBattleResult(c,oldest));assert.equal(c.phamGioi.combat.totals.battles,65);
});

test('R3 practice never inserts simulated fights into persistent summaries',()=>{
 const c=make();fight(c);const before=structuredClone(c.phamGioi.combat);
 unchanged(c,()=>simulateCombat(c,'wolf',{trials:3}));assert.deepEqual(c.phamGioi.combat,before);
});

test('R3 aggregate validators refuse unsafe counters and source IDs without erasing extra metadata',()=>{
 const c=make();fight(c);c.phamGioi.combat.extension={keep:'yes'};
 fight(c);assert.deepEqual(c.phamGioi.combat.extension,{keep:'yes'});assert(validBattleRecords(c.phamGioi.combat));
 const bad=structuredClone(c.phamGioi.combat);bad.totals.metrics.playerAttacks=-1;assert.equal(validBattleRecords(bad),false);
 const source=newBattleRecords();source.enemies.nonexistent={};assert.equal(validBattleRecords(source),false);
 assert.throws(()=>battleStatistics(c,{enemyId:'__proto__'}));
});
