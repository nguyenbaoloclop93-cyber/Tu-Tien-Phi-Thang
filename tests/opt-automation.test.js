import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advanceInfo,breakthrough,setTraining,stats,advance} from '../dist/game/engine.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {makeGear,equip} from '../dist/game/equipment.js';
import {acquireArtifact,acquireFormation} from '../dist/game/expansion/artifacts.js';
import {acquireBeast,identifyCompanionEgg,advanceCompanions,hatchCompanion,craftPuppet,companionQiNeed} from '../dist/game/expansion/companions.js';
import {PUPPETS} from '../dist/game/expansion/companion-catalog.js';
import {syncQuests} from '../dist/game/expansion/quests.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {plant} from '../dist/game/trades/land.js';
import {AREAS} from '../dist/game/world.js';
import {manageBuild} from '../dist/game/dao-play.js';
import {readSave} from '../dist/game/storage.js';
import * as opt from '../dist/game/optimization/index.js';
const NOW=1733000000000,hooks={advanceInfo,breakthrough,setTraining,stats};
function character(realm=3,level=10){
 const c=createCharacter({name:'QA tự động mô phỏng',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'opt-synthetic',difficulty:'normal'},NOW);
 c.id='opt-synthetic';c.stage=realm?stageForLevel(realm,level):0;c.realmLevel=realm?level:0;c.stones='1000000';c.training=false;
 Object.assign(c.inventory,{spiritEssence:1000,puppetCore:1000,fusionSeal:1000,refineDust:1000,formationInk:1000,mat01:1000,herb04_hoi_xuan:1000,hpPill:10,mpPill:10,essence:10});
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.bagStars??={};opt.ensureOptimization(c);c.optimization.automation.ledger=opt.newLedger(c,NOW);for(const a of Object.values(c.optimization.automation.actions))a.enabled=false;
 opt.configureAutomation(c,{enabled:true,strategy:'custom',weights:{cultivation:25,combat:25,equipment:25,companions:25,reserve:0},budget:{periodLimit:'1000000',reservePercent:0,reserveStones:'0',protectBreakthrough:false,itemLimit:999}});return c;
}
function activate(c,id,options={}){opt.setAutomationAction(c,id,true,options,NOW);return c}
function run(c,time=NOW,offline=false){return opt.runAutomation(c,time,offline,hooks)}
function beast(c){acquireBeast(c,'beast_exclusive_1');identifyCompanionEgg(c);advanceCompanions(c,160000);return hatchCompanion(c)}
function puppet(c){const id=Object.keys(PUPPETS).find(id=>PUPPETS[id].realm===3);craftPuppet(c,id);return c.expansion.companions.puppets[id]}
const cases=[
 ['AUTO-01',c=>{activate(c,'AUTO-01',{mode:'quick'})},c=>{assert.equal(c.training,true);assert.equal(c.dao.foundationMode,'quick')}],
 ['AUTO-02',c=>{c.realmLevel=1;c.stage=stageForLevel(3,1);c.qi=String(advanceInfo(c).need);activate(c,'AUTO-02')},c=>assert.equal(c.realmLevel,2)],
 ['AUTO-03',c=>{c.dao.resolve=0;c.dao.mind=0;activate(c,'AUTO-03')},c=>assert.equal(c.dao.study.type,'calm')],
 ['AUTO-04',c=>{c.dao.foundation=1;c.dao.resolve=0;c.dao.mind=0;activate(c,'AUTO-04')},c=>assert.equal(c.dao.study.type,'calm')],
 ['AUTO-05',c=>{c.training=true;activate(c,'AUTO-05')},c=>{assert.equal(c.inventory.essence,9);assert(BigInt(c.qi)>0n)}],
 ['AUTO-06',c=>{c.hp=1;activate(c,'AUTO-06')},c=>{assert(c.hp>1);assert.equal(c.inventory.hpPill,9)}],
 ['AUTO-07',c=>{c.journey.mp=0;activate(c,'AUTO-07')},c=>{assert(c.journey.mp>0);assert.equal(c.inventory.mpPill,9)}],
 ['AUTO-08',c=>{activate(c,'AUTO-08',{area:'village'})},c=>{assert(c.battle);assert.equal(c.optimization.automation.ledger.farmBattles,1)}],
 ['AUTO-09',c=>{c.journey.visits.village=3;activate(c,'AUTO-09',{enemy:AREAS.village.boss})},c=>assert.equal(c.battle.id,AREAS.village.boss)],
 ['AUTO-10',c=>{beast(c);activate(c,'AUTO-10')},c=>assert.equal(c.expansion.companions.expedition.id,'beast_exclusive_1')],
 ['AUTO-11',c=>{learnJob(c,'garden');plant(c,0,'herb04_hoi_xuan');c.trades.field[0].age=c.trades.field[0].ms;activate(c,'AUTO-11')},c=>assert.equal(c.trades.field[0],null)],
 ['AUTO-12',c=>{syncQuests(c,NOW);c.expansion.counters.cultivate+=5;activate(c,'AUTO-12')},c=>assert(c.expansion.quests.daily.claimed.includes('cultivation'))],
 ['AUTO-13',c=>{c.wins=100;activate(c,'AUTO-13')},c=>assert(c.journey.claimed.length+c.expansion.quests.achievements.length>0)],
 ['AUTO-14',c=>{activate(c,'AUTO-14')},c=>assert(c.expansion.codex.claimed.length>0)],
 ['AUTO-15',c=>{const g=makeGear(c,'kiemTruc',0,'Synthetic QA',NOW);equip(c,g.uid);activate(c,'AUTO-15',{target:1})},c=>assert.equal(c.journey.gear[0].plus,1)],
 ['AUTO-16',c=>{const g=makeGear(c,'kiemTruc',0,'Synthetic QA',NOW);equip(c,g.uid);activate(c,'AUTO-16',{target:1})},c=>assert.equal(c.journey.gear[0].refine,1)],
 ['AUTO-17',c=>{makeGear(c,'kiemTruc',0,'Synthetic QA',NOW);activate(c,'AUTO-17')},c=>assert.equal(c.journey.gear.length,0)],
 ['AUTO-18',c=>{acquireArtifact(c,'artifact_sword_1');activate(c,'AUTO-18',{artifact:'artifact_sword_1',target:2})},c=>assert.equal(c.expansion.artifacts.owned.artifact_sword_1.level,2)],
 ['AUTO-19',c=>{beast(c);activate(c,'AUTO-19')},c=>assert.equal(c.expansion.companions.beasts.beast_exclusive_1.bond,6)],
 ['AUTO-20',c=>{beast(c);activate(c,'AUTO-20')},c=>assert.equal(c.expansion.companions.beasts.beast_exclusive_1.skills.strike,2)],
 ['AUTO-21',c=>{puppet(c).energy=0;activate(c,'AUTO-21')},c=>assert.equal(Object.values(c.expansion.companions.puppets)[0].energy,100)],
 ['AUTO-22',c=>{const p=puppet(c);p.qi=String(companionQiNeed(p));activate(c,'AUTO-22',{target:130})},c=>assert.equal(Object.values(c.expansion.companions.puppets)[0].level,122)],
 ['AUTO-23',c=>{acquireFormation(c,'formation_combat_1');activate(c,'AUTO-23',{target:2})},c=>assert.equal(c.expansion.formations.owned.formation_combat_1.core,2)],
 ['AUTO-24',c=>{c.inventory.hpPill=0;activate(c,'AUTO-24',{allowlist:['hpPill'],stock:2})},c=>assert.equal(c.inventory.hpPill,1)]
];
for(const [id,prepare,check] of cases)test('OPT automation executes original gameplay transaction '+id,()=>{
 const c=character();prepare(c);const result=run(c);assert.equal(result.executed,1,c.optimization.automation.actions[id].reason);check(c);assert.equal(c.optimization.automation.actions[id].count,1);assert(opt.validOptimization(c));
 const after=structuredClone(c);assert.equal(run(c).ran,false);assert.deepEqual(c,after,'Replayed same timestamp must be a no-op');
});

function optionalGate(realm,level,grade=1){
 const c=character(realm,level);c.breakPlan={optionalPill:true};c.failures=10;c.dao.resolve=100;c.dao.mind=100;
 if(level===60)c.dao.ascension={completed:[realm],active:null,finalComplete:false};
 c.qi=String(advanceInfo(c).need);const id=advanceInfo(c).id;assert(id);give(c,id,1,grade===1?null:grade);
 activate(c,'AUTO-02',{minGrade:grade});assert(readSave(c));return c;
}
const optionalGates=[['major',1,60],['phase',5,40]];
for(const [kind,realm,level] of optionalGates)for(const grade of [1,3])test('OPT AUTO02 optional '+kind+' pill grade'+grade+' matches manual costs and advances exactly once',()=>{
 const c=optionalGate(realm,level,grade),info=advanceInfo(c,grade),manual=structuredClone(c),before=BigInt(c.stones);
 assert(info.ready);assert.equal(info.required,false);assert.equal(info.grade,grade);assert.equal(info.chance,100);
 assert.equal(breakthrough(manual,NOW,grade),true);const result=run(c);
 assert.equal(result.executed,1,c.optimization.automation.actions['AUTO-02'].reason);
 for(const key of ['stage','realmLevel','stones','qi','rng','inventory','failures'])assert.deepEqual(c[key],manual[key],key);
 assert.deepEqual(c.trades.qualities,manual.trades.qualities);assert.equal(c.inventory[info.id],0);
 assert.equal(c.optimization.automation.ledger.spent,String(before-BigInt(manual.stones)));
 assert.equal(c.optimization.automation.ledger.items[info.id],1);assert.equal(c.optimization.automation.ledger.counts['AUTO-02'],1);
 assert(readSave(c));const saved=structuredClone(c);assert.equal(run(c).ran,false);assert.deepEqual(c,saved);
});
for(const [kind,realm,level] of optionalGates)for(const mode of ['disabled','missing','below_minimum'])test('OPT AUTO02 '+kind+' does not quote or spend an optional pill when '+mode,()=>{
 const c=optionalGate(realm,level),id=advanceInfo(c).id;
 if(mode==='disabled')c.breakPlan.optionalPill=false;
 if(mode==='missing')c.inventory[id]=0;
 if(mode==='below_minimum')activate(c,'AUTO-02',{minGrade:2});
 const minGrade=c.optimization.automation.actions['AUTO-02'].options.minGrade,info=advanceInfo(c,minGrade),stock=c.inventory[id];
 assert.equal(info.grade,0);assert.equal(info.required,false);assert(info.ready);
 // A zero daily item cap must still allow a legal breakthrough that consumes no pill.
 opt.configureAutomation(c,{budget:{itemLimit:0}});assert.equal(run(c).executed,1,c.optimization.automation.actions['AUTO-02'].reason);
 assert.equal(c.inventory[id],stock);assert.equal(c.optimization.automation.ledger.items[id],undefined);assert.equal(c.realmLevel,kind==='major'?1:41);assert(readSave(c));
});
for(const [kind,realm,level] of optionalGates)for(const guard of ['reserve','daily_limit','favorite'])test('OPT AUTO02 optional '+kind+' pill '+guard+' rejects before any charge or RNG change',()=>{
 const c=optionalGate(realm,level),info=advanceInfo(c),id=info.id;
 if(guard==='reserve')opt.configureAutomation(c,{budget:{itemReserve:{[id]:1}}});
 if(guard==='daily_limit')opt.configureAutomation(c,{budget:{itemLimit:0}});
 if(guard==='favorite')c.trades.favorite[id]=true;
 const before=structuredClone(c);let calls=0;
 const result=opt.runAutomation(c,NOW,false,{...hooks,breakthrough:(...args)=>{calls++;return breakthrough(...args)}});
 assert.equal(result.executed,0);assert.equal(calls,0);
 for(const key of ['stage','realmLevel','stones','qi','inventory','rng','failures','dao','trades'])assert.deepEqual(c[key],before[key],key);
 assert.equal(c.optimization.automation.ledger.spent,'0');assert.deepEqual(c.optimization.automation.ledger.items,{});assert.equal(c.optimization.automation.actions['AUTO-02'].count,0);
 assert.match(c.optimization.automation.actions['AUTO-02'].reason,guard==='reserve'?/nguyên liệu dự phòng/:guard==='daily_limit'?/giới hạn vật liệu/:/bảo vệ/);assert(readSave(c));
});
for(const [kind,realm,level] of optionalGates)test('OPT reserve protects the actually selected optional '+kind+' pill from competing actions',()=>{
 const c=optionalGate(realm,level),id=advanceInfo(c).id;opt.configureAutomation(c,{budget:{protectBreakthrough:true}});
 assert.equal(opt.budgetCheck(c,'AUTO-15',{stones:0,items:{[id]:1}},NOW,hooks),'Giữ nguyên liệu dự phòng');
 assert.equal(opt.budgetCheck(c,'AUTO-02',{stones:advanceInfo(c).cost,items:{[id]:1}},NOW,hooks,true),null);
 // The optional grade1 pill will not be consumed under the configured grade2 minimum.
 activate(c,'AUTO-02',{minGrade:2});assert.equal(advanceInfo(c,2).grade,0);
 assert.equal(opt.budgetCheck(c,'AUTO-15',{stones:0,items:{[id]:1}},NOW,hooks),null);
});
test('OPT AUTO02 optional pill transaction rolls back a command exception after a real deduction',()=>{
 const c=optionalGate(1,60),before=structuredClone(c);let calls=0;
 const result=opt.runAutomation(c,NOW,false,{...hooks,breakthrough:(z,...args)=>{calls++;breakthrough(z,...args);throw Error('optional-pill injected failure')}});
 assert.equal(calls,1);assert.equal(result.executed,0);
 for(const key of ['stage','realmLevel','stones','qi','inventory','rng','failures','dao','trades'])assert.deepEqual(c[key],before[key],key);
 assert.equal(c.optimization.automation.ledger.spent,'0');assert.deepEqual(c.optimization.automation.ledger.items,{});assert.equal(c.optimization.automation.actions['AUTO-02'].count,0);assert(readSave(c));
});
test('OPT AUTO02 optional pill retains normal charged costs for a genuine failed breakthrough roll',()=>{
 const c=optionalGate(5,40),id=advanceInfo(c).id;c.failures=0;c.rng=1960;activate(c,'AUTO-02',{minChance:0});
 const info=advanceInfo(c),manual=structuredClone(c);assert(info.chance<100);assert.equal(breakthrough(manual,NOW),false);
 assert.equal(run(c).executed,1,c.optimization.automation.actions['AUTO-02'].reason);
 for(const key of ['stage','realmLevel','stones','qi','inventory','rng','failures'])assert.deepEqual(c[key],manual[key],key);
 assert.equal(c.optimization.automation.ledger.spent,String(info.cost));assert.equal(c.optimization.automation.ledger.items[id],1);assert.equal(c.failures,1);assert(readSave(c));
});

test('OPT automation: master and offline toggles prevent actions without consuming budget',()=>{
 const c=character();activate(c,'AUTO-24',{allowlist:['hpPill'],stock:20});opt.configureAutomation(c,{enabled:false});const money=c.stones;
 assert.equal(run(c).ran,false);assert.equal(opt.nextAutomationAt(c,NOW),Infinity);assert.equal(c.stones,money);
 opt.configureAutomation(c,{enabled:true,offline:false});assert.equal(run(c,NOW,true).ran,false);assert.equal(opt.nextAutomationAt(c,NOW,true),Infinity);assert.equal(c.stones,money);assert(run(c).ran);
});
test('OPT automation: six strategies change spending weights without altering stats, gear or wallet',()=>{
 for(const id of Object.keys(opt.STRATEGIES)){const c=character(),before={s:stats(c),stones:c.stones,gear:structuredClone(c.journey.gear)};opt.selectAutomationStrategy(c,id);assert.deepEqual(stats(c),before.s);assert.equal(c.stones,before.stones);assert.deepEqual(c.journey.gear,before.gear);assert.deepEqual(c.optimization.automation.weights,opt.STRATEGIES[id].weights);assert(opt.validOptimization(c))}
});
test('OPT automation: one shared period budget prevents cross-action double allocation',()=>{
 const c=character();c.stones='100';opt.configureAutomation(c,{strategy:'custom',weights:{cultivation:0,combat:50,equipment:50,companions:0,reserve:0},budget:{periodLimit:'20',reservePercent:0}});c.optimization.automation.ledger=opt.newLedger(c,NOW);
 let applied=0;const cost={stones:10,items:{}};const spend=z=>{z.stones=String(BigInt(z.stones)-10n);applied++};
 assert(opt.executeBudgeted(c,'AUTO-24',cost,spend,NOW).ok);assert(opt.executeBudgeted(c,'AUTO-15',cost,spend,NOW).ok);
 assert.equal(opt.executeBudgeted(c,'AUTO-15',cost,spend,NOW).ok,false);assert.equal(applied,2);assert.equal(c.stones,'80');assert.equal(c.optimization.automation.ledger.spent,'20');
});
test('OPT automation: percent reserve uses period opening balance instead of shrinking after spending',()=>{
 const c=character();c.stones='100';c.optimization.automation.ledger=opt.newLedger(c,NOW);opt.configureAutomation(c,{budget:{reservePercent:50}});
 assert(opt.executeBudgeted(c,'AUTO-24',{stones:50,items:{}},z=>{z.stones='50'},NOW).ok);
 assert.match(opt.budgetCheck(c,'AUTO-24',{stones:1,items:{}},NOW),/dự phòng/);assert.equal(c.stones,'50');
});
test('OPT automation: exact BigInt balances and 500-digit reserves survive configuration and roundtrip',()=>{
 const c=character(),big='9'.repeat(500);c.stones=big;c.optimization=opt.newOptimization(c,NOW);opt.configureAutomation(c,{budget:{reserveStones:big,periodLimit:big}});
 assert(opt.validOptimization(JSON.parse(JSON.stringify(c))));assert.equal(opt.budgetCheck(c,'AUTO-24',{stones:1,items:{}},NOW),'Giữ linh thạch dự phòng');assert.equal(c.stones,big);
});
test('OPT automation: 501-digit accounted opening preserves valid500-digit wallet plus prior spend',()=>{
 const c=character();c.stones='9'.repeat(500);c.optimization.automation.ledger=opt.newLedger(c,NOW);
 c.optimization.automation.ledger.spent='1';c.optimization.automation.ledger.byCategory.combat='1';opt.syncAutomationLedger(c,NOW);
 assert.equal(c.optimization.automation.ledger.opening,'1'+'0'.repeat(500));assert.equal(c.stones,'9'.repeat(500));assert(opt.validOptimization(c));
 const copy=JSON.parse(JSON.stringify(c));assert.equal(copy.optimization.automation.ledger.opening,c.optimization.automation.ledger.opening);assert(opt.validOptimization(copy));
});
test('OPT automation: next breakthrough stones and materials remain protected while other upgrades run',()=>{
 const c=character();c.stones='100';c.inventory.mat01=5;c.optimization.automation.ledger=opt.newLedger(c,NOW);opt.configureAutomation(c,{budget:{protectBreakthrough:true}});
 const h={advanceInfo:()=>({cost:95,materials:[{id:'mat01',count:5}],required:false,final:false})};
 assert.match(opt.budgetCheck(c,'AUTO-15',{stones:6,items:{}},NOW,h),/linh thạch/);assert.match(opt.budgetCheck(c,'AUTO-15',{stones:0,items:{mat01:1}},NOW,h),/nguyên liệu/);
 assert.equal(opt.budgetCheck(c,'AUTO-02',{stones:95,items:{mat01:5}},NOW,h,true),null);
});
for(const flag of ['locked','bagStars','favorite'])test('OPT automation: material protection '+flag+' blocks all spending before mutation',()=>{
 const c=character();if(flag==='favorite')c.trades.favorite.mat01=true;else c.journey[flag].mat01=true;
 const before=structuredClone(c);assert.match(opt.budgetCheck(c,'AUTO-15',{stones:1,items:{mat01:1}},NOW),/bảo vệ/);assert.deepEqual(c,before);
});
test('OPT automation: inventory reserve and total daily material cap are shared across modules',()=>{
 const c=character();c.inventory.mat01=10;opt.configureAutomation(c,{budget:{itemReserve:{mat01:8},itemLimit:1}});
 assert.equal(opt.budgetCheck(c,'AUTO-15',{stones:0,items:{mat01:2}},NOW),'Đạt giới hạn vật liệu trong ngày');
 assert.equal(opt.budgetCheck(c,'AUTO-15',{stones:0,items:{mat01:3}},NOW),'Giữ nguyên liệu dự phòng');
 assert(opt.executeBudgeted(c,'AUTO-15',{stones:0,items:{mat01:1}},z=>{z.inventory.mat01--},NOW).ok);
 assert.match(opt.budgetCheck(c,'AUTO-16',{stones:0,items:{mat01:1}},NOW),/giới hạn/);
});
test('OPT automation: unsuccessful operation cannot partially spend, reseed or mutate inventory',()=>{
 const c=character(),before=structuredClone(c);
 const r=opt.executeBudgeted(c,'AUTO-15',{stones:1,items:{mat01:1}},z=>{z.inventory.mat01--;z.stones='0';z.rng=3;throw Error('injected failure')},NOW);
 assert.equal(r.ok,false);assert.deepEqual(c,before);
});
test('OPT automation: a changed quote aborts an otherwise successful operation atomically',()=>{
 const c=character(),before=structuredClone(c);
 const r=opt.executeBudgeted(c,'AUTO-24',{stones:1,items:{}},z=>{z.stones=String(BigInt(z.stones)-2n);z.inventory.hpPill++},NOW);
 assert.equal(r.ok,false);assert.deepEqual(c,before);
});
test('OPT automation: material cost outside the quote aborts without spending or granting',()=>{
 const c=character(),before=structuredClone(c);
 const r=opt.executeBudgeted(c,'AUTO-19',{stones:0,items:{}},z=>{z.inventory.herb04_hoi_xuan--;z.stones=String(BigInt(z.stones)+2n)},NOW);
 assert.equal(r.ok,false);assert.deepEqual(c,before);
});
test('OPT automation: a new UTC+7 day resets quotas once, clock rollback cannot reopen a day',()=>{
 const c=character();c.optimization.automation.ledger.counts['AUTO-24']=3;const oldDay=c.optimization.automation.ledger.day,next=(oldDay+1)*opt.DAY_MS-opt.DAY_OFFSET;
 run(c,next);assert.equal(c.optimization.automation.ledger.day,oldDay+1);assert.equal(c.optimization.automation.ledger.counts['AUTO-24'],undefined);
 const saved=structuredClone(c);assert.equal(run(c,next-1).ran,false);assert.deepEqual(c,saved);
});
test('OPT automation: stopped or expired schedules never batch fictitious historical actions',()=>{
 const c=character();activate(c,'AUTO-24',{allowlist:['hpPill'],stock:99,limit:999});c.inventory.hpPill=0;
 const r=run(c,NOW+3600000);assert.equal(r.executed,1);assert.equal(c.inventory.hpPill,1);assert.equal(c.optimization.automation.nextAt,NOW+3600000+opt.AUTOMATION_INTERVAL);
});
test('OPT automation: declared per-day operation count holds across consecutive cycles',()=>{
 const c=character();c.inventory.hpPill=0;activate(c,'AUTO-24',{allowlist:['hpPill'],stock:99,limit:2});for(let i=0;i<8;i++)run(c,NOW+i*5000);
 assert.equal(c.inventory.hpPill,2);assert.equal(c.optimization.automation.actions['AUTO-24'].count,2);assert.match(c.optimization.automation.actions['AUTO-24'].reason,/số lần/);
});
test('OPT automation: safe filters preserve equipped, starred, preset, crafted and upgraded items',()=>{
 const c=character(),items=Array.from({length:9},()=>makeGear(c,'kiemTruc',0,'Synthetic QA',NOW));
 equip(c,items[4].uid);manageBuild(c,'create','','Bộ dự phòng QA');equip(c,items[0].uid);items[1].locked=true;items[2].protected=true;c.journey.bagStars[items[3].uid]=true;items[5].crafted=true;items[6].plus=1;items[7].refine=1;items[8].gems=['gem_ruby_1'];
 for(const g of items)assert.equal(opt.autoSalvageEligible(c,g,2),false,g.uid);
 const spare=makeGear(c,'kiemTruc',0,'Synthetic QA',NOW);activate(c,'AUTO-17');run(c);assert.equal(c.journey.gear.length,9);assert(!c.journey.gear.some(x=>x.uid===spare.uid));
});
test('OPT automation: active jobs block purchases and enhancements, claims do not fabricate progress',()=>{
 const c=character();c.dao.study={type:'calm',target:'calm',left:30000};c.inventory.hpPill=0;activate(c,'AUTO-24',{allowlist:['hpPill']});activate(c,'AUTO-12');const money=c.stones;
 run(c);assert.equal(c.inventory.hpPill,0);assert.equal(c.stones,money);assert.equal(c.optimization.automation.actions['AUTO-12'].count,0);
});
test('OPT automation: unchosen Boss option never attacks a default or random Boss',()=>{
 const c=character();activate(c,'AUTO-09');run(c);assert.equal(c.battle,null);assert.equal(c.optimization.automation.actions['AUTO-09'].count,0);assert.match(c.optimization.automation.actions['AUTO-09'].reason,/chọn rõ/);
});
test('OPT automation: action commit preserves references held by the simulation event loop',()=>{
 const c=character(),journey=c.journey,expansion=c.expansion,automation=c.optimization.automation;activate(c,'AUTO-24',{allowlist:['hpPill'],stock:20});run(c);
 assert.equal(c.journey,journey);assert.equal(c.expansion,expansion);assert.equal(c.optimization.automation.automation,undefined);assert.equal(c.optimization.automation,automation);
});

const invalidOptions=[
 ['AUTO-01',{mode:'invalid'}],['AUTO-02',{minChance:101}],['AUTO-02',{minGrade:0}],['AUTO-03',{target:-1}],['AUTO-04',{target:6}],['AUTO-05',{item:'hpPill'}],
 ['AUTO-06',{threshold:0}],['AUTO-07',{limit:1000}],['AUTO-08',{maxBattles:0}],['AUTO-09',{enemy:'x'.repeat(81)}],['AUTO-10',{beast:null}],['AUTO-11',{extra:true}],
 ['AUTO-12',{extra:true}],['AUTO-13',{extra:true}],['AUTO-14',{extra:true}],['AUTO-15',{target:51}],['AUTO-16',{target:26}],['AUTO-17',{maxRarity:3}],
 ['AUTO-18',{kind:'awakening',target:6}],['AUTO-19',{limit:0}],['AUTO-20',{skill:'unknown'}],['AUTO-21',{threshold:100}],['AUTO-22',{target:601}],['AUTO-23',{index:5}],
 ['AUTO-24',{allowlist:['artifact_sword_1']}],['AUTO-24',{allowlist:['hpPill','hpPill']}],['AUTO-24',{allowlist:[]}]
];
for(const [id,options] of invalidOptions)test('OPT configuration rejects malformed '+id+' '+JSON.stringify(options),()=>{
 const c=character(),before=structuredClone(c);assert.throws(()=>opt.setAutomationAction(c,id,true,options,NOW));assert.deepEqual(c,before);
});

function comparable(c){const copy=structuredClone(c);delete copy.logs;return copy}
for(const offline of [false,true])for(const scenario of ['cultivation','combat'])test('OPT integrated scheduler: '+scenario+' is partition-invariant with offline='+offline,()=>{
 const c=character(scenario==='combat'?3:0);c.training=true;
 if(scenario==='cultivation'){activate(c,'AUTO-01',{mode:'quick'});activate(c,'AUTO-05',{limit:3});activate(c,'AUTO-12');activate(c,'AUTO-14')}
 else {activate(c,'AUTO-08',{area:'village',maxBattles:3});activate(c,'AUTO-06');activate(c,'AUTO-07');activate(c,'AUTO-14')}
 const one=structuredClone(c),many=structuredClone(c),end=NOW+180000;
 advance(one,end,offline,true);for(let now=NOW+1000;now<=end;now+=1000)advance(many,now,offline,true);
 assert.deepEqual(comparable(one),comparable(many));assert(opt.validOptimization(one));
});
test('OPT integrated scheduler: offline retains the explicit80percent economy rule',()=>{
 const c=character(0);c.training=true;const one=structuredClone(c),off=structuredClone(c);
 advance(one,NOW+60000,false,true);advance(off,NOW+60000,true,true);
 const onlineRate=BigInt(Math.round(stats(c).rate*1000)),offlineRate=BigInt(Math.round(stats(c).rate*.8*1000));
 assert.equal((BigInt(off.qi)*100000n+BigInt(off.carry))*onlineRate,(BigInt(one.qi)*100000n+BigInt(one.carry))*offlineRate);assert.equal(off.trades.clock*5,one.trades.clock*4);
});
test('OPT integrated scheduler: offline opt-out preserves automation quota and inventory',()=>{
 const c=character();activate(c,'AUTO-24',{allowlist:['hpPill'],stock:99});opt.configureAutomation(c,{offline:false});const count=c.inventory.hpPill;
 advance(c,NOW+3600000,true,true);assert.equal(c.inventory.hpPill,count);assert.equal(c.optimization.automation.actions['AUTO-24'].count,0);assert.equal(c.optimization.automation.ledger.spent,'0');
});
test('OPT postcondition: overflowing500-digit wallet leaves automatic codex reward unclaimed',()=>{
 const c=character();c.stones='9'.repeat(500);activate(c,'AUTO-14');assert(readSave(c));const before=c.stones;
 run(c);assert.equal(c.stones,before);assert.equal(c.expansion.codex.claimed.length,0);assert.equal(c.optimization.automation.actions['AUTO-14'].count,0);assert.match(c.optimization.automation.actions['AUTO-14'].reason,/Giữ nguyên dữ liệu/);assert(readSave(c));
});
test('OPT postcondition: saturated fight counter cannot poison the save through automatic battle start',()=>{
 const c=character();c.journey.fights=Number.MAX_SAFE_INTEGER;activate(c,'AUTO-08',{area:'village'});assert(readSave(c));
 run(c);assert.equal(c.journey.fights,Number.MAX_SAFE_INTEGER);assert.equal(c.battle,null);assert.equal(c.optimization.automation.actions['AUTO-08'].count,0);assert(readSave(c));
});
test('OPT postcondition: generated equipment beyond the persisted UID width is rejected atomically',()=>{
 const c=character();c.journey.serial=999999999999999;assert(readSave(c));const before=structuredClone(c);
 const r=opt.executeBudgeted(c,'AUTO-11',{stones:0,items:{}},z=>makeGear(z,'kiemTruc',0,'Synthetic QA',NOW),NOW);
 assert.equal(r.ok,false);assert.deepEqual(c,before);assert(readSave(c));
});
test('OPT postcondition: an unsafe material count is rejected without touching its prior stack',()=>{
 const c=character();c.inventory.mat01=Number.MAX_SAFE_INTEGER;assert(readSave(c));const before=structuredClone(c);
 const r=opt.executeBudgeted(c,'AUTO-17',{stones:0,items:{}},z=>{z.inventory.mat01++},NOW);assert.equal(r.ok,false);assert.deepEqual(c,before);
});
test('OPT postcondition: legacy capped herb and essence stacks retain their original valid amounts',()=>{
 for(const item of ['herb','essence']){const c=character();c.inventory[item]=999999999;assert(readSave(c));const before=structuredClone(c);
  const r=opt.executeBudgeted(c,'AUTO-11',{stones:0,items:{}},z=>{z.inventory[item]++},NOW);assert.equal(r.ok,false);assert.deepEqual(c,before)}
});
test('OPT postcondition: a valid material stack beyond1billion is preserved and can be spent',()=>{
 const c=character();c.inventory.mat01=1000000001;assert(readSave(c));
 assert(opt.executeBudgeted(c,'AUTO-15',{stones:0,items:{mat01:1}},z=>{z.inventory.mat01--},NOW).ok);assert.equal(c.inventory.mat01,1000000000);assert(readSave(c));
});
test('OPT postcondition: a failed journal append cannot leak successful command rewards',()=>{
 const c=character();c.optimization.journal.serial=Number.MAX_SAFE_INTEGER;assert(readSave(c));const before=structuredClone(c);
 const r=opt.executeBudgeted(c,'AUTO-14',{stones:0,items:{}},z=>{z.stones=String(BigInt(z.stones)+2n)},NOW);assert.equal(r.ok,false);assert.deepEqual(c,before);
});
