import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,stats,advance} from '../dist/game/engine.js';
import {readSave,importCopy} from '../dist/game/storage.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {battleSlice,nextBattleEvent} from '../dist/game/combat.js';
import {ENEMIES,AREAS} from '../dist/game/world.js';
import * as opt from '../dist/game/optimization/index.js';
const NOW=1733000000000;
function character(realm=3,level=10){
 const c=createCharacter({name:'QA hệ thống mô phỏng',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'opt-gameplay-synthetic',difficulty:'normal'},NOW);
 c.id='opt-gameplay-synthetic';c.stage=realm?stageForLevel(realm,level):0;c.realmLevel=realm?level:0;c.stones='1000000';c.training=false;
 Object.assign(c.inventory,{mat01:10000,refineDust:10000,herb:10,spiritEssence:1000});c.hp=stats(c).hp;c.journey.mp=stats(c).mana;opt.ensureOptimization(c);return c;
}
function finishBattle(c){let used=0;while(c.battle&&used<100000){const part=Math.max(0,nextBattleEvent(c.battle)-c.battle.elapsed);used+=part;battleSlice(c,part,NOW+used-part)}assert.equal(c.battle,null);return c.journey.lastFight}
function offerFor(c,kind){let now=NOW;for(let i=0;i<30;i++,now+=opt.DAY_MS){const offer=opt.dailyEncounterView(c,now).offers.find(x=>x.kind===kind);if(offer)return {offer,now}}throw Error('Fixture cannot find '+kind)}
test('OPT save: pre-extension save8 remains valid and pure views never change any field',()=>{
 const c=character();delete c.optimization;const before=structuredClone(c);
 assert(opt.validOptimization(c));const v=opt.optimizationView(c);assert.equal(v.automation.enabled,false);assert.equal(v.encounters.offers.length,3);assert.deepEqual(c,before);
 opt.ensureOptimization(c);const after={...c};delete after.optimization;assert.deepEqual(after,before);assert.equal(c.saveVersion,8);assert.equal(opt.validOptimization(c),true);
});
test('OPT save: every new subsystem round-trips without reducing existing 500-digit wealth',()=>{
 const c=character();c.stones='8'.repeat(500);c.optimization=opt.newOptimization(c,NOW);opt.upgradeDomicile(c,'meditation',0,NOW);
 const offer=opt.dailyEncounterView(c,NOW).offers[0];opt.chooseDailyEncounter(c,offer.id,'decline',NOW);
 opt.recordProgress(c,{qiNet:'9'.repeat(200),stonesNet:'-30',wins:1,battles:1,elapsed:1000},NOW+1000);
 const raw=JSON.stringify(c),restored=readSave(JSON.parse(raw));assert.equal(restored.stones,c.stones);assert.equal(restored.saveVersion,8);assert.deepEqual(restored.optimization,c.optimization);assert.equal(opt.validOptimization(restored),true);
});
test('OPT save: new feature snapshots expose copies that callers cannot mutate into the save',()=>{
 const c=character();opt.appendJournal(c,'test','Bản ghi','Nội dung',NOW);const before=structuredClone(c),v=opt.optimizationView(c);
 v.automation.budget.periodLimit='0';v.automation.actions[0].options.mode='bad';v.journal.entries[0].detail='changed';v.encounters.offers[0].claimed=true;assert.deepEqual(c,before);
});
const malformed=[
 ['future schema',o=>{o.version=2}],['automation omitted',o=>{delete o.automation}],['master nonboolean',o=>{o.automation.enabled=1}],['offline nonboolean',o=>{o.automation.offline='true'}],
 ['unknown strategy',o=>{o.automation.strategy='super'}],['schedule NaN',o=>{o.automation.nextAt=NaN}],['negative clock',o=>{o.automation.clock=-1}],['unsafe interval',o=>{o.automation.intervalMs=0}],
 ['missing action',o=>{delete o.automation.actions['AUTO-01']}],['unknown action',o=>{o.automation.actions['AUTO-99']={}}],['negative action count',o=>{o.automation.actions['AUTO-15'].count=-1}],['action argument injection',o=>{o.automation.actions['AUTO-17'].options.maxRarity=9}],
 ['decimal exponent budget',o=>{o.automation.budget.periodLimit='1e100'}],['negative reserve',o=>{o.automation.budget.reserveStones='-1'}],['reserve over100',o=>{o.automation.budget.reservePercent=101}],['fraction material cap',o=>{o.automation.budget.itemLimit=.5}],
 ['category sum mismatch',o=>{o.automation.ledger.spent='1'}],['negative material usage',o=>{o.automation.ledger.items.herb=-1}],['unknown action usage',o=>{o.automation.ledger.counts.any=1}],['wrong preset weights',o=>{o.automation.weights.cultivation=99}],
 ['building above10',o=>{o.domicile.levels.forge=11}],['missing building',o=>{delete o.domicile.levels.array}],['invalid harvest clock',o=>{o.domicile.harvestDay=-2}],['invalid encounter array',o=>{o.encounters.offers=[{}]}],
 ['tower beyond100',o=>{o.tower.cleared=101}],['tower skip floor',o=>{o.tower.active={floor:2,enemy:'wolf',receipt:'fake',started:NOW}}],['journal unbounded title',o=>{o.journal.serial=1;o.journal.entries=[{id:1,at:NOW,type:'a',title:'x'.repeat(101),detail:''}]}],
 ['duplicate journal ID',o=>{o.journal.serial=1;const e={id:1,at:NOW,type:'a',title:'a',detail:''};o.journal.entries=[e,{...e}]}],['invalid daily totals',o=>{o.journal.daily=[{day:1,elapsed:1,qiNet:'NaN',stonesNet:'0',wins:0,battles:0}]}]
];
for(const [label,change] of malformed)test('OPT save rejects '+label+' before use',()=>{const c=character();change(c.optimization);assert.equal(opt.validOptimization(c),false)});

for(const id of Object.keys(opt.DOMICILE_BUILDINGS))test('OPT domicile: '+id+' uses quoted resources and stale upgrade clicks do not spend twice',()=>{
 const c=character(),info=opt.domicileUpgradeInfo(c,id),stones=BigInt(c.stones),mat=c.inventory.mat01;
 assert.equal(opt.upgradeDomicile(c,id,0,NOW),1);assert.equal(c.stones,String(stones-BigInt(info.cost.stones)));assert.equal(c.inventory.mat01,mat-info.cost.materials.mat01);
 const saved=structuredClone(c);assert.throws(()=>opt.upgradeDomicile(c,id,0,NOW));assert.deepEqual(c,saved);assert(opt.validOptimization(c));
});
test('OPT domicile: novice realm cannot buy upgrades above its realm cap',()=>{
 const c=character(0);opt.upgradeDomicile(c,'meditation',0,NOW);assert.equal(opt.domicileUpgradeInfo(c,'meditation').realmCap,1);const before=structuredClone(c);assert.throws(()=>opt.upgradeDomicile(c,'meditation',1,NOW));assert.deepEqual(c,before);
});
test('OPT domicile: all four buildings stop at ten with bounded bonuses and finite costs',()=>{
 const c=character(10,60),before=BigInt(c.stones);for(const id of Object.keys(opt.DOMICILE_BUILDINGS))for(let n=0;n<10;n++)opt.upgradeDomicile(c,id,n,NOW);
 assert.equal(before-BigInt(c.stones),30800n);assert.deepEqual(opt.domicileBonuses(c),{rate:.05,hp:.03,def:.03,mana:.05});assert(opt.validOptimization(c));
 const saved=structuredClone(c);for(const id of Object.keys(opt.DOMICILE_BUILDINGS))assert.throws(()=>opt.upgradeDomicile(c,id,10,NOW));assert.deepEqual(c,saved);
});
for(const reason of ['stones','materials','locked','battle'])test('OPT domicile: '+reason+' obstruction leaves every resource intact',()=>{
 const c=character();if(reason==='stones')c.stones='0';if(reason==='materials')c.inventory.mat01=0;if(reason==='locked')c.journey.locked.mat01=true;if(reason==='battle')c.battle={};
 const before=structuredClone(c);assert.throws(()=>opt.upgradeDomicile(c,'forge',0,NOW));assert.deepEqual(c,before);
});
test('OPT domicile: daily harvest has a persistent high-water mark and no offline multiplier',()=>{
 const c=character();opt.upgradeDomicile(c,'field',0,NOW);const before=c.inventory.herb,h=opt.harvestDomicile(c,NOW);assert.equal(c.inventory.herb,before+h.quantity);
 assert.throws(()=>opt.harvestDomicile(c,NOW));assert.throws(()=>opt.harvestDomicile(c,NOW-opt.DAY_MS));
 const later=NOW+30*opt.DAY_MS;opt.harvestDomicile(c,later);assert.equal(c.inventory.herb,before+2*h.quantity);assert.throws(()=>opt.harvestDomicile(c,NOW+opt.DAY_MS));
});
test('OPT domicile: full inventory keeps the unclaimed harvest available',()=>{
 const c=character();opt.upgradeDomicile(c,'field',0,NOW);c.inventory.herb=999999999;const before=structuredClone(c);assert.throws(()=>opt.harvestDomicile(c,NOW));assert.deepEqual(c,before);assert(opt.domicileHarvestInfo(c,NOW).ready);
});

test('OPT encounters: rendering, reloads and combat RNG cannot reroll the deterministic daily set',()=>{
 const c=character(),before=structuredClone(c),one=opt.dailyEncounterView(c,NOW);assert.deepEqual(c,before);
 const other=structuredClone(c);other.rng=42;assert.deepEqual(opt.dailyEncounterView(other,NOW),one);assert.equal(new Set(one.offers.map(x=>x.kind)).size,3);
 opt.syncDailyEncounters(c,NOW);const saved=JSON.parse(JSON.stringify(c));assert.deepEqual(opt.dailyEncounterView(saved,NOW).offers,one.offers);assert(opt.validOptimization(saved));
});
test('OPT encounters: importing a new slot UUID preserves the exact offers and claim receipts',()=>{
 const c=character(),offer=opt.dailyEncounterView(c,NOW).offers[0];opt.chooseDailyEncounter(c,offer.id,'accept',NOW);
 const copy=importCopy(c);assert.notEqual(copy.id,c.id);assert.deepEqual(copy.optimization,c.optimization);assert(opt.validOptimization(copy));assert(readSave(copy));
 const before=structuredClone(copy);assert.equal(opt.chooseDailyEncounter(copy,offer.id,'accept',NOW).duplicate,true);assert.deepEqual(copy,before);
});
for(const kind of Object.keys(opt.ENCOUNTER_KINDS))test('OPT encounter '+kind+' grants only its bounded declared reward once',()=>{
 const c=character(),{offer,now}=offerFor(c,kind),before={stones:BigInt(c.stones),qi:BigInt(c.qi),inventory:{...c.inventory},mind:c.dao.mind};
 const result=opt.chooseDailyEncounter(c,offer.id,'accept',now),r=result.reward;assert.equal(c.stones,String(before.stones+BigInt(r.stones)));assert.equal(c.qi,String(before.qi+BigInt(r.qi)));assert.equal(c.dao.mind,Math.min(100,before.mind+r.mind));
 for(const [id,n] of Object.entries(r.items))assert.equal(c.inventory[id],(before.inventory[id]||0)+n);
 const after=structuredClone(c);assert.equal(opt.chooseDailyEncounter(c,offer.id,'accept',now).duplicate,true);assert.deepEqual(c,after);assert(opt.validOptimization(c));
});
test('OPT encounters: accepting all three consumes the daily cap even after reload',()=>{
 const c=character(),offers=opt.dailyEncounterView(c,NOW).offers;for(const offer of offers)opt.chooseDailyEncounter(c,offer.id,'accept',NOW);
 assert.equal(opt.dailyEncounterView(c,NOW).remaining,0);const saved=JSON.parse(JSON.stringify(c));assert.equal(opt.dailyEncounterView(saved,NOW).remaining,0);const before=structuredClone(saved);assert.throws(()=>opt.chooseDailyEncounter(saved,opt.dayAt(NOW)+':3','accept',NOW));assert.deepEqual(saved,before);
});
test('OPT encounters: declining cannot later be converted into a reward',()=>{
 const c=character(),offer=opt.dailyEncounterView(c,NOW).offers[0],money=c.stones;opt.chooseDailyEncounter(c,offer.id,'decline',NOW);const saved=structuredClone(c);
 const r=opt.chooseDailyEncounter(c,offer.id,'accept',NOW);assert(r.duplicate);assert.equal(r.choice,'decline');assert.equal(c.stones,money);assert.deepEqual(c,saved);
});
test('OPT encounters: stale day and missing expected-day numeric commands are rejected atomically',()=>{
 const c=character(),offer=opt.dailyEncounterView(c,NOW).offers[0],before=structuredClone(c);assert.throws(()=>opt.chooseDailyEncounter(c,offer.id,'accept',NOW+opt.DAY_MS));assert.throws(()=>opt.chooseDailyEncounter(c,0,'accept',NOW));assert.deepEqual(c,before);
});
test('OPT encounters: jumping forward yields only three current offers and rollback keeps them fixed',()=>{
 const c=character(),later=NOW+200*opt.DAY_MS;opt.syncDailyEncounters(c,later);const saved=structuredClone(c.optimization.encounters);opt.syncDailyEncounters(c,NOW);assert.deepEqual(c.optimization.encounters,saved);assert.equal(opt.dailyEncounterView(c,NOW).remaining,3);
});
test('OPT encounters: merchant insufficient funds and full herb inventory do not consume a receipt',()=>{
 for(const kind of ['merchant','herb']){const c=character(),{offer,now}=offerFor(c,kind);if(kind==='merchant')c.stones='3';else c.inventory.herb=999999999;
  const before=structuredClone(c);assert.throws(()=>opt.chooseDailyEncounter(c,offer.id,'accept',now));assert.deepEqual(c,before);assert.equal(opt.dailyEncounterView(c,now).offers.find(x=>x.id===offer.id).claimed,false)}
});
test('OPT encounters: six kinds appear without granting rewards for every missed day',()=>{
 const c=character(),kinds=new Set(),before=structuredClone(c);for(let i=0;i<30;i++)for(const offer of opt.dailyEncounterView(c,NOW+i*opt.DAY_MS).offers)kinds.add(offer.kind);
 assert.equal(kinds.size,6);assert.deepEqual(c,before);
});

test('OPT tower: all hundred floors use existing foes, with real regional Bosses each tenth floor',()=>{
 const c=character(10,60);for(let floor=1;floor<=100;floor++){const row=opt.towerFloorInfo(c,floor,NOW);assert(ENEMIES[row.enemy]);assert.equal(row.boss,floor%10===0);assert.equal(AREAS[row.area].realm,Math.floor((floor-1)/10));if(row.boss)assert.equal(ENEMIES[row.enemy].rank,'boss')}
 assert.equal(opt.towerFloorInfo(c,101,NOW),null);assert.equal(opt.towerFloorInfo(c,0,NOW),null);
});
test('OPT tower: first clear is an actual engine victory with exact extra reward and permanent receipt',()=>{
 const c=character(10,60),money=BigInt(c.stones),active=opt.startTowerChallenge(c,NOW);assert(c.battle?.model===2);assert.equal(c.battle.receipt,active.receipt);assert.equal(c.battle.squad,undefined);
 const fight=finishBattle(c);assert.equal(fight.result,'win');assert.equal(opt.settleTower(c,NOW+fight.elapsed),true);assert.equal(c.optimization.tower.cleared,1);assert.equal(c.stones,String(money+BigInt(fight.loot.stones)+10n));
 const after=structuredClone(c);assert.equal(opt.settleTower(c,NOW+fight.elapsed),false);assert.deepEqual(c,after);assert(opt.validOptimization(c));assert(readSave(c));
});
test('OPT tower: failed start never relocates the character, spends RNG or opens an active record',()=>{
 const c=character();c.hp=0;const before=structuredClone(c);assert.throws(()=>opt.startTowerChallenge(c,NOW));assert.deepEqual(c,before);
});
test('OPT tower: abandonment uses real combat retreat and leaves first-clear rewards untouched',()=>{
 const c=character(),money=c.stones;opt.startTowerChallenge(c,NOW);assert(opt.abandonTowerChallenge(c,NOW+100));assert.equal(c.journey.lastFight.result,'retreat');assert.equal(c.optimization.tower.cleared,0);assert.equal(c.optimization.tower.lastResult.result,'retreat');assert.equal(c.stones,money);assert.equal(c.battle,null);
});
test('OPT tower: an unrelated old victory cannot satisfy an active floor receipt',()=>{
 const c=character();opt.startTowerChallenge(c,NOW);c.journey.lastFight={receipt:'unrelated',id:c.optimization.tower.active.enemy,result:'win',at:NOW+100};c.battle=null;const money=c.stones;
 assert.equal(opt.settleTower(c,NOW+100),false);assert.equal(c.optimization.tower.cleared,0);assert.equal(c.stones,money);assert.equal(c.optimization.tower.lastResult.result,'interrupted');
});
test('OPT tower: capacity-blocked first reward remains claimable exactly once after room is freed',()=>{
 const c=character(10,60);opt.startTowerChallenge(c,NOW);const f=finishBattle(c);assert.equal(f.result,'win');c.inventory.mat01=999999999;const money=c.stones;
 assert.equal(opt.settleTower(c,NOW+f.elapsed),false);assert(c.optimization.tower.active);assert.equal(c.stones,money);c.inventory.mat01--;
 assert.equal(opt.settleTower(c,NOW+f.elapsed),true);assert.equal(c.inventory.mat01,999999999);assert.equal(c.optimization.tower.cleared,1);assert.equal(opt.settleTower(c,NOW+f.elapsed),false);
});
test('OPT tower: a proven capacity-blocked victory survives an unrelated subsequent battle record',()=>{
 const c=character(10,60);opt.startTowerChallenge(c,NOW);const f=finishBattle(c);c.inventory.mat01=999999999;
 assert.equal(opt.settleTower(c,NOW+f.elapsed),false);assert.equal(c.optimization.tower.active.wonAt,f.at);assert(opt.validOptimization(c));
 c.journey.lastFight={...f,receipt:'different-battle',result:'loss',at:f.at+1000};c.inventory.mat01--;const before=BigInt(c.stones);
 assert.equal(opt.settleTower(c,f.at+1000),true);assert.equal(c.optimization.tower.cleared,1);assert.equal(BigInt(c.stones),before+10n);assert.equal(opt.settleTower(c,f.at+1000),false);
});
test('OPT tower: first-clear reward waits at500-digit wallet capacity instead of corrupting save',()=>{
 const c=character(10,60);opt.startTowerChallenge(c,NOW);const f=finishBattle(c);c.stones='9'.repeat(500);const before=c.stones;
 assert.equal(opt.settleTower(c,NOW+f.elapsed),false);assert.equal(c.stones,before);assert.equal(c.optimization.tower.cleared,0);assert.equal(c.optimization.tower.active.wonAt,f.at);assert(readSave(c));
});
test('OPT tower: saturated fight counter fails before a new battle can replace saved state',()=>{
 const c=character();c.journey.fights=Number.MAX_SAFE_INTEGER;assert(readSave(c));const before=structuredClone(c);assert.throws(()=>opt.startTowerChallenge(c,NOW));assert.deepEqual(c,before);
});
test('OPT save: altered daily encounter order is rejected before any reward can be consumed',()=>{
 const c=character();opt.syncDailyEncounters(c,NOW);const e=c.optimization.encounters;[e.offers[0].kind,e.offers[1].kind]=[e.offers[1].kind,e.offers[0].kind];assert.equal(opt.validOptimization(c),false);
});
test('OPT save: an existing but wrong tower opponent cannot authenticate another floor',()=>{
 const c=character();opt.startTowerChallenge(c,NOW);c.optimization.tower.active.enemy=AREAS.village.boss;assert.equal(opt.validOptimization(c),false);
});
test('OPT save: importing future-realm buildings or cleared tower levels is rejected',()=>{
 const c=character(0);c.optimization.domicile.levels.meditation=2;assert.equal(opt.validOptimization(c),false);c.optimization.domicile.levels.meditation=0;c.optimization.tower.cleared=11;assert.equal(opt.validOptimization(c),false);
});
test('OPT tower: completion of floor100 cannot open a floor101 or replay a paid first clear',()=>{
 const c=character(10,60);c.optimization.tower.cleared=100;const before=structuredClone(c);assert(opt.towerView(c).complete);assert.throws(()=>opt.startTowerChallenge(c,NOW));assert.deepEqual(c,before);
});
test('OPT tower: early characters cannot bypass realm and regional Boss prerequisites',()=>{
 const c=character(0);c.optimization.tower.cleared=10;assert.equal(opt.towerFloorInfo(c).available,false);assert.throws(()=>opt.startTowerChallenge(c,NOW));
 c.optimization.tower.cleared=9;assert.match(opt.towerFloorInfo(c).reason,/3 chiến thắng/);assert.throws(()=>opt.startTowerChallenge(c,NOW));
});

test('OPT journal: event history rolls at120 without modifying gameplay balances or recent order',()=>{
 const c=character(),money=c.stones;for(let i=0;i<130;i++)opt.appendJournal(c,'test','Mốc '+i,'Dữ liệu mô phỏng',NOW+i);
 assert.equal(c.optimization.journal.entries.length,120);assert.equal(c.optimization.journal.entries[0].title,'Mốc 129');assert.equal(c.optimization.journal.entries.at(-1).title,'Mốc 10');assert.equal(c.stones,money);assert(opt.validOptimization(c));
});
test('OPT journal: daily, weekly and monthly totals aggregate signed arbitrary-precision net values',()=>{
 const c=character(),big='9'.repeat(200);opt.recordProgress(c,{qiNet:big,stonesNet:'-12',wins:2,battles:3,elapsed:1000},NOW+1000);
 opt.recordProgress(c,{qiNet:'-1',stonesNet:'5',wins:1,battles:1,elapsed:0},NOW+1000);const v=opt.journalView(c,NOW+1000);
 assert.equal(v.periods.daily.qiNet,String(BigInt(big)-1n));assert.equal(v.periods.daily.stonesNet,'-7');assert.equal(v.periods.daily.wins,3);assert.equal(v.periods.weekly.battles,4);assert.equal(v.periods.monthly.elapsed,1000);assert.equal(v.entries.length,0);assert(opt.validOptimization(c));
});
test('OPT journal: midnight slice accrues to prior day and endpoint action belongs to new day',()=>{
 const c=character(),day=opt.dayAt(NOW),midnight=(day+1)*opt.DAY_MS-opt.DAY_OFFSET;
 opt.recordProgress(c,{qiNet:'10',elapsed:1},midnight);opt.recordProgress(c,{qiNet:'2',elapsed:0},midnight);
 assert.deepEqual(c.optimization.journal.daily.map(x=>[x.day,x.qiNet]),[[day,'10'],[day+1,'2']]);assert.equal(opt.journalView(c,midnight).periods.daily.qiNet,'2');
});
test('OPT journal: ninety daily buckets retain recent data without growing across offline gaps',()=>{
 const c=character();for(let i=0;i<100;i++)opt.recordProgress(c,{qiNet:String(i),elapsed:1000},NOW+i*opt.DAY_MS+1000);
 assert.equal(c.optimization.journal.daily.length,90);assert.equal(c.optimization.journal.daily[0].day,opt.dayAt(NOW)+10);assert.equal(c.optimization.journal.daily.at(-1).qiNet,'99');assert(opt.validOptimization(c));
});
test('OPT journal: malformed deltas and clock rollback cannot corrupt previously aggregated days',()=>{
 const c=character();opt.recordProgress(c,{qiNet:'10',elapsed:1000},NOW+1000);const before=structuredClone(c);
 assert.equal(opt.recordProgress(c,{qiNet:'NaN'},NOW+2000),false);assert.equal(opt.recordProgress(c,{qiNet:'1'},NOW),false);assert.deepEqual(c,before);
});
for(const hours of [1,24])test('OPT custom difficulty: offline cap '+hours+'hours stays effective with additive state',()=>{
 const c=createCharacter({name:'Custom cap QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'custom-cap',difficulty:'custom',custom:{hours}},NOW);
 const report=advance(c,NOW+10*opt.DAY_MS,true,true);assert.equal(report.ms,hours*3600000);assert.equal(c.worldMs,hours*3600000);assert.equal(c.lastAt,NOW+10*opt.DAY_MS);assert(opt.validOptimization(c));assert(readSave(c));
});
