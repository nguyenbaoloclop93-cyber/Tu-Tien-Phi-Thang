import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {stats} from '../dist/game/stats.js';
import {GEAR,GOODS,EQUIP_SLOTS,LEGACY_EQUIP_SLOTS} from '../dist/game/items.js';
import {makeGear,equip,allBonuses,cleanGear,dispose,salvageYield,upgradeInfo} from '../dist/game/equipment.js';
import {OWNER_GEAR,OWNER_UPGRADE_TYPES,OWNER_SLOT_DEFS,PROFESSION_TOOL_DESIGNS} from '../dist/game/site-master/owner-catalog.js';
import {ownerGearCommand,ownerUpgradeQuote,ownerCompatible,ownerAssignment,ownerExtraStats,ownerSetBonuses,validOwnerEquipment} from '../dist/game/site-master/owner-equipment.js';
import {performCompanion,petStats,puppetStats,tickCompanions,companionsBonuses,validCompanions} from '../dist/game/companions.js';
import {performSystem,SECTS} from '../dist/game/systems.js';
import {companionDevelopmentQuote,companionDevelopmentCommand,ownerTriggerQuote,commitOwnerTrigger,nextOwnerBoundary,validOwnerBattleRuntime} from '../dist/game/site-master/companion-development.js';
import {JOBS,learnJob} from '../dist/game/trades/state.js';
import {RECIPES,preview,enqueueJob,stepJob,queueAction} from '../dist/game/trades/production.js';
import {plant,fieldAction,startGather} from '../dist/game/trades/land.js';
import {quote as marketQuote} from '../dist/game/trades/market.js';
import {tickTrades} from '../dist/game/trades/time.js';
import {HERBS,GUILDS} from '../dist/game/trades/catalog.js';
import {previewCultivationPill} from '../dist/game/cultivation-pills.js';
import {CULTIVATION_PILLS} from '../dist/game/cultivation-pill-catalog.js';
import {ownerEquipmentView} from '../dist/ui/owner-equipment-views.js';
const T=1796876400233;
function make(){const c=createCharacter({name:'Owner QA',avatar:'son',gender:'Nam',root:'moc',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'master-owner-qa'},T);c.stage=40;c.realmLevel=60;c.stones='1000000000';for(const id of Object.keys(GOODS))c.inventory[id]=100000;c.journey.mp=stats(c).mana;return c;}
function jobs(c){for(const id of Object.keys(JOBS)){learnJob(c,id);c.trades.jobs[id].xp=6000;c.trades.jobs[id].tool=9;}return c;}
function mods(c,values,owner='character'){c.master={version:2,modifiers:Object.entries(values).map(([statId,value])=>({sourceId:'qa:'+statId,targetId:owner,statId,value,operation:'add',scope:'permanent',origin:'master'}))};}
function apply(c,params,id='operation'){return ownerGearCommand(c,params,id,c.ownerEquipment?.revision||0,T);}
function develop(c,op,id,transaction=op){const q=companionDevelopmentQuote(c,op,id);return companionDevelopmentCommand(c,{op,id,token:q.token},transaction,c.companions.master?.revision||0,T);}
function same(c,fn){const old=structuredClone(c);fn();assert.deepEqual(c,old);}

test('Master item data has 1,257 unique meaningful items, 38 character slots and 24 profession tool designs',()=>{
 assert.equal(Object.keys(GEAR).length+Object.keys(GOODS).length,1257);assert.equal(Object.keys(OWNER_GEAR).length,880);
 assert.equal(Object.keys(EQUIP_SLOTS).length,38);assert.equal(Object.keys(LEGACY_EQUIP_SLOTS).length,30);
 assert.equal(Object.values(PROFESSION_TOOL_DESIGNS).flat().length,24);assert.equal(Object.keys(SECTS).length,10);
 assert.equal(Object.keys(OWNER_UPGRADE_TYPES).length,16);
 for(const [type,slots] of Object.entries(OWNER_SLOT_DEFS))assert.equal(Object.keys(slots).length,['pet','puppet','spirit'].includes(type)?6:4);
 for(const p of Object.values(OWNER_GEAR)){
  const recipe=RECIPES[p.costs.recipeId];assert(recipe&&recipe.output===p.id);assert(recipe.ms>=45000&&recipe.fee>0&&Object.keys(recipe.input).length>=2);
  assert(Object.entries(recipe.input).every(([id,n])=>GOODS[id]&&Number.isInteger(n)&&n>0));assert.equal(p.sourceIds[0],'recipe:'+recipe.id);
  assert(p.desc.length>40);assert(p.realmGate>=1&&p.realmGate<=10);assert(Object.keys(p.base).length||Object.keys(p.extraStats).length);
 }
});

for(const type of Object.keys(OWNER_UPGRADE_TYPES))test('owner upgrade '+type+' debits once and preserves a valid save',()=>{
 const c=make(),g=makeGear(c,'gear_m4_character_innerArmor_1',2,'QA',T),options={};
 if(type==='socket')Object.assign(options,{slotIdx:0,gemId:'ruby'});
 if(type==='gemUpgrade'){g.gems=[{id:'ruby',tier:1}];options.slotIdx=0;}
 if(type==='fuse')options.donors=[makeGear(c,g.base,2,'QA',T).uid,makeGear(c,g.base,2,'QA',T).uid];
 if(type==='inherit'){const donor=makeGear(c,g.base,2,'QA',T);donor.plus=5;donor.refine=2;donor.ownerUpgrades={version:1,levels:{inscribe:3}};options.donor=donor.uid;}
 if(type==='repair')g.condition.left=1;
 const q=ownerUpgradeQuote(c,'character',g.uid,type,options),params={op:'upgrade',owner:'character',uid:g.uid,type,options,token:q.token},before=c.stones;
 const r=apply(c,params,type);assert.equal(r.ok,true);assert.equal(BigInt(before)-BigInt(c.stones),BigInt(q.stones));assert(validOwnerEquipment(c));
 const updated=c.journey.gear.find(x=>x.uid===g.uid);assert(updated);
 if(type==='inherit'){const donor=c.journey.gear.find(x=>x.uid===options.donor);assert.equal(donor.plus,0);assert.equal(donor.refine,0);assert.deepEqual(donor.ownerUpgrades.levels,{});assert.equal(updated.plus,5);}
 const saved=structuredClone(c);assert.equal(ownerGearCommand(c,params,type,0,T).replayed,true);assert.deepEqual(c,saved);assert.deepEqual(readSave(c).ownerEquipment,c.ownerEquipment);
});

test('owner equip enforces owner, slot, realm, unique UID and protects disposal with atomic rejection',()=>{
 const c=jobs(make());performCompanion(c,'petUnlock','bt_01',T);performCompanion(c,'petUnlock','bt_02',T);
 const pet=makeGear(c,'v31.gear.beast.claw.01',0,'QA',T),wrong=makeGear(c,'gear_m4_tool_alchemy_instrument_1',0,'QA',T);
 apply(c,{op:'equip',owner:'pet/bt_01',uid:pet.uid,slot:'claw'},'equip-pet');
 assert.deepEqual(ownerAssignment(c,pet.uid),{owner:'pet/bt_01',slot:'claw'});assert.equal(cleanGear(c,c.journey.gear.find(x=>x.uid===pet.uid)),false);
 same(c,()=>assert.throws(()=>apply(c,{op:'equip',owner:'pet/bt_02',uid:pet.uid,slot:'claw'},'duplicate')));
 same(c,()=>assert.throws(()=>apply(c,{op:'equip',owner:'pet/bt_01',uid:wrong.uid,slot:'claw'},'wrong')));
 same(c,()=>assert.throws(()=>dispose(c,[pet.uid],'salvage',T)));
 const high=makeGear(c,'v31.gear.beast.claw.10',0,'QA',T);assert.equal(ownerCompatible(c,'pet/bt_01',high,'claw'),false);
 const corrupted=structuredClone(c);corrupted.ownerEquipment.loadouts['pet/bt_02']={claw:pet.uid};assert.equal(validOwnerEquipment(corrupted),false);
 assert.deepEqual(readSave(c).ownerEquipment,c.ownerEquipment);
});

test('rejected upgrade cannot create metadata or spend protected resources; receipts detect collisions and stale revisions',()=>{
 const c=make(),g=makeGear(c,'gear_m4_character_armor_1',0,'QA',T),q=ownerUpgradeQuote(c,'character',g.uid,'quench'),p={op:'upgrade',owner:'character',uid:g.uid,type:'quench',token:q.token};
 c.journey.locked.mat01=true;same(c,()=>assert.throws(()=>apply(c,p,'locked')));assert.equal(c.ownerEquipment,undefined);
 delete c.journey.locked.mat01;apply(c,p,'quench');same(c,()=>assert.throws(()=>ownerGearCommand(c,{...p,type:'polish'},'quench',0,T)));
 same(c,()=>assert.throws(()=>ownerGearCommand(c,p,'new-old-revision',0,T)));
});

test('owner gear changes only its owner pipeline, and set bonuses choose one highest tier',()=>{
 const c=make();performCompanion(c,'petUnlock','bt_01',T);performCompanion(c,'petUnlock','bt_02',T);
 const base=petStats(c,'bt_01'),other=petStats(c,'bt_02'),g=makeGear(c,'v31.gear.beast.claw.01',0,'QA',T),heroBefore=allBonuses(c);
 apply(c,{op:'equip',owner:'pet/bt_01',slot:'claw',uid:g.uid});assert(petStats(c,'bt_01').atk>base.atk);assert.deepEqual(petStats(c,'bt_02'),{...other,masterStats:{}});assert.deepEqual(allBonuses(c),heroBefore);
 for(const slot of ['weapon','offhand','flyingSword','relic','soulBanner','spiritBell']){const gear=makeGear(c,'gear_m4_character_'+slot+'_1',0,'QA',T);equip(c,gear.uid,false,slot);}
 const s=ownerSetBonuses(c,{atk:100});assert.equal(s.sets.offense.tier,3);assert.equal(s.values.atk,4.5);
});

test('bloodline, stars, evolution and spirit soul have real costs and bounded progress with reload receipts',()=>{
 const c=make();performCompanion(c,'petUnlock','bt_01',T);c.companions.pets.bt_01.level=10;
 const before=petStats(c,'bt_01').hp;for(const op of ['petBloodline','petStar','petEvolve','petBond'])develop(c,op,'bt_01');assert(petStats(c,'bt_01').hp>before);
 performSystem(c,'spiritUnlock','thanhLong',T);develop(c,'spiritLink','thanhLong');const soul=c.companions.master.spirits.thanhLong;
 const battle={started:T,turns:1,elapsed:0},quote=ownerTriggerQuote(c,battle,'spirit','root-1');assert(quote);assert(commitOwnerTrigger(c,battle,quote));assert(soul.soul<100);
 assert.equal(ownerTriggerQuote(c,battle,'spirit','root-1'),null);battle.elapsed=8000;assert.equal(ownerTriggerQuote(c,battle,'spirit','root-1'),null);assert(ownerTriggerQuote(c,battle,'spirit','root-2'));
 assert(validOwnerBattleRuntime(battle));const bad=structuredClone(battle);bad.ownerRuntime.roots.push('root-1');assert.equal(validOwnerBattleRuntime(bad),false);
 assert(validCompanions(c.companions));assert.deepEqual(readSave(c).companions.master,c.companions.master);
});

test('puppet active energy and durability disable actual casts and repair consumes materials',()=>{
 const c=make();performCompanion(c,'puppetUnlock','pp_01',T);develop(c,'puppetCharge','pp_01');const p=c.companions.master.puppets.pp_01;
 const b={started:T,turns:1,elapsed:0},q=ownerTriggerQuote(c,b,'puppet');assert(q);assert(commitOwnerTrigger(c,b,q));assert.equal(p.durability,990);
 p.durability=0;assert.equal(ownerTriggerQuote(c,{...b,turns:2},'puppet'),null);const mats=c.inventory.mat01;develop(c,'puppetRepair','pp_01');assert(p.durability===0);assert.equal(c.companions.master.puppets.pp_01.durability,1000);assert(c.inventory.mat01<mats);
 c.companions.puppets.pp_01.energy=0;assert.equal(ownerTriggerQuote(c,b,'puppet'),null);assert(puppetStats(c,'pp_01').atk>0);
});

test('new upkeep expires exactly and keeps highest shared aura while legacy supports remain unchanged',()=>{
 const c=make();performCompanion(c,'formUnlock','f_huyenVu',T);performCompanion(c,'artForge','na_coKinh',T);
 const id=c.companions.activeFormation;develop(c,'formFuel',id);const fuel=c.companions.master.formations[id].fuel,before=companionsBonuses(c);
 assert.equal(before.defMul,.14);assert.equal(nextOwnerBoundary(c),fuel);tickCompanions(c,fuel);assert.equal(c.companions.master.formations[id].fuel,0);assert.equal(nextOwnerBoundary(c),Infinity);
 const after=companionsBonuses(c);assert(Object.keys(before).some(k=>before[k]>after[k]));assert.equal(ownerTriggerQuote(c,{started:T,turns:1,elapsed:0},'formation'),null);
});

test('new companion accrual is partition invariant with optional carry and survives reload',()=>{
 const c=make();performCompanion(c,'petUnlock','bt_01',T);performCompanion(c,'puppetUnlock','pp_01',T);performSystem(c,'spiritUnlock','thanhLong',T);develop(c,'petBloodline','bt_01');develop(c,'puppetCharge','pp_01');develop(c,'spiritLink','thanhLong');c.training=true;c.companions.master.spirits.thanhLong.soul=20;
 const split=structuredClone(c);tickCompanions(c,2001);for(const ms of [1,333,999,668])tickCompanions(split,ms);assert.deepEqual(c.companions,split.companions);assert.deepEqual(readSave(c).companions,c.companions);
});

test('profession tool ledger affects the chosen craft, no character combat stats and no other profession',()=>{
 const c=jobs(make()),r=Object.values(RECIPES).find(x=>x.job==='alchemy'&&x.source==='Sư phụ');c.trades.learned[r.id]=true;
 const time=preview(c,r.id).ms,hero=allBonuses(c),tool=makeGear(c,'gear_m4_tool_alchemy_focus_10',0,'QA',T);
 apply(c,{op:'equip',owner:'profession/alchemy',uid:tool.uid,slot:'focus'},'tool');assert(preview(c,r.id).ms<time);assert.deepEqual(allBonuses(c),hero);
 assert.equal(ownerExtraStats(c,'profession/smith').length,0);assert(ownerExtraStats(c,'profession/alchemy').length>0);same(c,()=>assert.throws(()=>apply(c,{op:'equip',owner:'profession/smith',uid:tool.uid,slot:'focus'},'wrong-job')));
});

test('craft success quality material saving and speed freeze at queue creation, no repeated claim',()=>{
 const c=jobs(make()),r=Object.values(RECIPES).find(x=>x.job==='smith'&&x.type==='stack'&&x.source==='Sư phụ');c.trades.learned[r.id]=true;
 const base=preview(c,r.id);mods(c,{forge_success:.3,forge_quality:.3,material_save:.3,craft_speed:.3,xp_gain:.3});const boosted=preview(c,r.id);assert(boosted.ms<base.ms);assert(boosted.quality>0);assert(boosted.chance>=base.chance);
 enqueueJob(c,r.id,2);const z=c.trades.queue.at(-1),snapshot=structuredClone(z);c.master.modifiers=[];assert.deepEqual(z,snapshot);stepJob(c,z.ms);queueAction(c,z.id,'claim');same(c,()=>assert.throws(()=>queueAction(c,z.id,'claim')));assert.deepEqual(readSave(c).trades,c.trades);
});

test('market skills cannot make a zero-time buy sell profit, salvage and upgrade stats change actual quotes',()=>{
 const c=jobs(make()),id=HERBS[0].id;mods(c,{trade:.3,salvage:.3,recycle:.3,upgrade_cost:.3});
 for(const guild of GUILDS)if(c.stage>=guild.stage){const q=marketQuote(c,guild.id,id);assert(Math.floor(q.bid*1.4)<q.cost);}
 const g=makeGear(c,'kiemTruc',5,'QA',T);g.plus=10;const q=upgradeInfo(c,g),yieldBoost=salvageYield(g,c);c.master.modifiers=[];assert(q.stones<upgradeInfo(c,g).stones);assert(yieldBoost>salvageYield(g,c));
});

test('pill power only increases fixed gain within 30% and detox retains minute-boundary parity',()=>{
 const c=make();c.stage=1;c.realmLevel=1;c.qi='0';const pill=CULTIVATION_PILLS.find(x=>x.realm===1&&x.effectType==='fixed_exp');c.trades.qualities[pill.id]={2:100000};const base=previewCultivationPill(c,pill.id,2);mods(c,{pill_power:.3,detox:.3});const buff=previewCultivationPill(c,pill.id,2);assert(BigInt(buff.gain)>=BigInt(base.gain));assert(BigInt(buff.gain)<=BigInt(base.gain)*13n/10n);
 c.trades.poison=50;c.training=true;const split=structuredClone(c);tickTrades(c,600000,false);for(let i=0;i<600;i++)tickTrades(split,1000,false);assert.equal(c.trades.poison,split.trades.poison);assert.equal(c.trades.detoxCarry,split.trades.detoxCarry);assert.equal(c.trades.poison,24);
});

test('owner view is pure, shows both costs and constraints and tolerates empty ownership',()=>{
 const c=make();same(c,()=>{const html=ownerEquipmentView(c,{});assert(html.includes('38 ô'));assert(html.includes('16 cách'));assert(html.includes('owner-select'));});
 assert(ownerEquipmentView(c,{}, {group:'professions'}).includes('học một nghề'));
});

test('explicit skill resource costs are revalidated and the same owner root cannot spend twice',()=>{
 const c=make();performCompanion(c,'puppetUnlock','pp_01',T);develop(c,'puppetCharge','pp_01');const b={started:T,turns:1,elapsed:0};
 const q=ownerTriggerQuote(c,b,'puppet','paid-root',{flat:20,percent:.05});assert.equal(q.cost,70);const energy=c.companions.puppets.pp_01.energy;
 assert.equal(commitOwnerTrigger(c,b,{...q,cost:69}),false);assert.equal(c.companions.puppets.pp_01.energy,energy);
 assert(commitOwnerTrigger(c,b,q));assert.equal(c.companions.puppets.pp_01.energy,energy-70);assert.equal(commitOwnerTrigger(c,b,q),false);assert.equal(c.companions.puppets.pp_01.energy,energy-70);
});

test('progression-only pet and spirit stats improve actual training costs without adding passive combat growth',()=>{
 const c=make();performCompanion(c,'petUnlock','bt_01',T);c.companions.pets.bt_01.level=10;develop(c,'petBloodline','bt_01');
 performSystem(c,'spiritUnlock','thanhLong',T);const petBefore=petStats(c,'bt_01'),cost=companionDevelopmentQuote(c,'petEvolve','bt_01').stones,spiritCost=companionDevelopmentQuote(c,'spiritTrain','thanhLong').stones;
 mods(c,{beast_evolve:.3,spirit_feed:.3});const after=petStats(c,'bt_01');for(const id of ['hp','atk','def','speed'])assert.equal(after[id],petBefore[id]);assert(companionDevelopmentQuote(c,'petEvolve','bt_01').stones<cost);assert(companionDevelopmentQuote(c,'spiritTrain','thanhLong').stones<spiritCost);
});
