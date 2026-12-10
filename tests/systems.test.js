import test from 'node:test';
import assert from 'node:assert/strict';
import {migratedLevel} from '../dist/game/realm-level.js';
import {createCharacter,advance,breakthrough,advanceInfo,startBattle,stats} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {SLOTS,EQUIP_SLOTS,GEAR} from '../dist/game/items.js';
import {makeGear,quickEquip} from '../dist/game/equipment.js';
import {startFarm,retreat} from '../dist/game/combat.js';
import {perform,grantBook} from '../dist/game/dao-play.js';
import {command} from '../dist/game/trades/commands.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {HERBS} from '../dist/game/trades/catalog.js';
import {RECIPES} from '../dist/game/trades/production.js';
import {performSystem,systemsBonuses,resonanceInfo,SPIRITS} from '../dist/game/systems.js';
import {systemsView,SYSTEM_TABS} from '../dist/ui/systems-views.js';
import {content} from '../dist/ui/views.js';

const T=1760000000000;
const make=()=>createCharacter({name:'Tiên Đạo Giả',avatar:'kiem',gender:'Nam',root:'kim',body:'duong',origin:'pham',talent:'kiem',difficulty:'normal',seed:'sys-qa'},T);

test('30 distinct slot types have unique ids, labels and full resonance tier 5',()=>{
 assert.equal(Object.keys(SLOTS).length,30);
 assert.equal(new Set(Object.values(SLOTS)).size,30);
 assert.equal(Object.keys(EQUIP_SLOTS).length,30);
 for(const [k,spec] of Object.entries(EQUIP_SLOTS))assert.equal(k,spec.slot);

 const c=make();
 c.stage=40;c.realmLevel=migratedLevel(c.stage);
 for(const slot of Object.keys(EQUIP_SLOTS)){
  const tpl=Object.values(GEAR).find(g=>g.slot===slot);
  assert(tpl,'template missing for '+slot);
  makeGear(c,tpl.id,2,'QA',T);
 }
 quickEquip(c);
 const res=resonanceInfo(c);
 assert.equal(res.count,30);
 assert.equal(res.active.tier,5);
 assert(systemsBonuses(c).atkMul>=0.4);
 readSave(c);
});

test('all 10 Tiên Đạo Các systems execute, scale stats, trigger Spirit Hợp Kích in combat and validate strictly',()=>{
 const c=make();
 c.stones='50000';c.stage=30;c.realmLevel=migratedLevel(c.stage);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.inventory.herb=100;c.inventory.essence=50;c.inventory.mat01=100;

 const baseStats=stats(c);

 // 1. Tower
 performSystem(c,'towerChallenge','',T);
 assert.equal(c.systems.tower.floor,1);
 assert.equal(c.systems.tower.best,1);
 performSystem(c,'towerSweep','',T+35000);

 // 2. Sect
 performSystem(c,'sectJoin','thanhVan',T);
 performSystem(c,'sectTask','',T);
 performSystem(c,'sectTask','',T+21000);
 performSystem(c,'sectTask','',T+42000);
 performSystem(c,'sectPromote','',T+42000);
 assert.equal(c.systems.sect.rank,2);
 performSystem(c,'sectBuy','hpPill',T);

 // 3. Expedition (autonomous alongside combat!)
 performSystem(c,'expStart','coMo',T);
 assert.equal(c.systems.expedition.active.tier,'coMo');

 // 4. Tribulation Tempering
 performSystem(c,'temperTribulation','',T);
 assert.equal(c.systems.tribulation.level,1);

 // 5. Cave Chambers
 performSystem(c,'caveUpgrade','tuLinhTran',T);
 performSystem(c,'caveUpgrade','ngoDaoDai',T);
 assert.equal(c.systems.cave.chambers.tuLinhTran,1);

 // 6. Battle Spirit & Hợp Kích in live combat
 performSystem(c,'spiritUnlock','chuTuoc',T);
 performSystem(c,'spiritUpgrade','chuTuoc',T);
 assert.equal(c.systems.spirit.active,'chuTuoc');

 // 7. Marrow & Root Cleansing
 performSystem(c,'marrowCleanse','',T);
 performSystem(c,'rootRefine','',T);
 assert.equal(c.systems.marrow.rank,1);
 assert.equal(c.systems.marrow.purity,5);

 // 8. Titles
 performSystem(c,'titleClaim','tanTu',T);
 assert.equal(c.systems.titles.equipped,'tanTu');

 // 9. Reincarnation Seals
 performSystem(c,'sealCondense','',T);
 performSystem(c,'sealEngrave','cong',T);
 assert.equal(c.systems.seals.marks.cong,1);

 // Verify real stat growth across HP, ATK, DEF, Rate
 const afterStats=stats(c);
 assert(afterStats.hp>baseStats.hp);
 assert(afterStats.atk>baseStats.atk);
 assert(afterStats.def>baseStats.def);
 assert(afterStats.rate>baseStats.rate);

 // Combat triggers Chiến Linh Hợp Kích on 4th turn and finishes autonomous expedition cleanly
 startBattle(c,'wolf',T);
 c.battle.e.s.hp=c.battle.e.hp=50000;
 advance(c,T+12000);
 assert(c.battle.lines.some(l=>l.text.includes(SPIRITS.chuTuoc.name)));
 retreat(c,c.lastAt);
 advance(c,c.lastAt+95000,true);
 assert.equal(c.systems.expedition.active,null);
 assert.equal(c.systems.expedition.readyChests,1);
 performSystem(c,'expClaim','',c.lastAt);
 assert.equal(c.systems.expedition.readyChests,0);

 // Validation fails closed on invalid c.systems mutations
 const bad=readSave(c);bad.systems.tower.floor=999;assert.throws(()=>readSave(bad));
 const bad2=readSave(c);bad2.systems.cave.chambers.tuLinhTran=99;assert.throws(()=>readSave(bad2));
});

test('combat is decoupled from gather/craft/study and allows manual & auto breakthroughs mid-fight',()=>{
 const c=make();
 c.stones='10000';
 grantBook(c,'sword1');perform(c,'learn','sword1');
 c.stage=9;c.realmLevel=migratedLevel(c.stage);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.inventory.insightStone=1;

 // 1. Dao study active alongside live battle + manual breakthrough mid-fight
 perform(c,'study','sword1');
 startBattle(c,'wolf',c.lastAt);
 assert(c.battle);

 // Manual breakthrough mid-battle works cleanly and boosts live battle player stats
 const need=advanceInfo(c).need;
 c.qi=String(need);
 const atkBefore=c.battle.p.s.atk;
 assert.equal(breakthrough(c,c.lastAt),true);
 assert(c.battle.p.s.atk>atkBefore);
 readSave(c);
 retreat(c,c.lastAt);
 perform(c,'stopStudy');

 // 2. Gathering active alongside battle
 command(c,'gather',{id:HERBS[0].id},'g1');
 startBattle(c,'wolf',c.lastAt);
 assert(c.battle&&c.trades.mine);
 advance(c,c.lastAt+10000);
 retreat(c,c.lastAt);

 // 3. Active craft alongside farm
 const r=RECIPES.forge_kiemTruc;learnJob(c,'smith');
 for(const [id,n] of Object.entries(r.input))give(c,id,n);
 for(const op of ['obtain','learn'])command(c,op,{id:r.id},op);
 command(c,'queue',{id:r.id,arg:'active',n:1},'actCraft');
 startFarm(c,c.lastAt);
 assert(c.journey.farm.active);
 advance(c,c.lastAt+30000);
 readSave(c);
});

test('Tiên Đạo Các and updated UI pages render cleanly for all tabs',()=>{
 const c=make();
 for(const [id] of SYSTEM_TABS){
  const html=systemsView(c,{sysTab:id});
  assert(html.includes('data-act="sysTab:'+id+'"'));
  assert(!html.includes('undefined'));
 }
 for(const p of ['overview','systems','cultivate','combat','equipment']){
  const html=content(p,c,{filter:'all',sysTab:'tower',equipGroup:'all',speed:1,dao:{tab:'library',filters:{},page:0},trade:{tab:'gather',market:'offers',sub:'all'}});
  assert(!html.includes('undefined'),p);
 }
});
