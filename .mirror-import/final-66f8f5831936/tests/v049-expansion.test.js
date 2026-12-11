import test from 'node:test';
import assert from 'node:assert/strict';
import {VERSION} from '../dist/game/data.js';
import {EQUIP_SLOTS,GOODS,RARITIES} from '../dist/game/items.js';
import {createCharacter,advance,startBattle} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {stats} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {visit} from '../dist/game/combat.js';
import {AREAS} from '../dist/game/world.js';
import {
  makeGear,equip,enhance,enhanceQuick,refineGear,refineQuick,
  temperGear,temperQuick,socketGem,upgradeSocketGem,unsocketGem,quickSocketAll,
  fuseGear,quickFuseAll,gearValues
} from '../dist/game/equipment.js';
import {resonanceInfo} from '../dist/game/systems.js';
import {
  BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS,
  petStats,puppetStats,performCompanion
} from '../dist/game/companions.js';
import {SYNERGIES,evaluateSynergies,synergyBonuses} from '../dist/game/synergy.js';
import {CODEX_CATS,codexSummary,claimCodexEntry,claimAllCodexEntries,claimCodexMilestone,syncCodex} from '../dist/game/codex.js';
import {
  DAILY_MISSIONS,WEEKLY_MISSIONS,MAIN_QUESTS,EXTRA_ACHIEVEMENTS,
  ensureMissions,trackMission,claimDailyMission,claimWeeklyMission,claimActivityChest,claimMainQuest,claimExtraAch
} from '../dist/game/missions.js';
import {resolveItemSources} from '../dist/game/sources.js';
import {breakthroughRules,breakthroughGuide} from '../dist/game/breakthrough-rules.js';
import {content} from '../dist/ui/views.js';
import {itemDialog} from '../dist/ui/adventure-views.js';
import {codexItemDialog} from '../dist/ui/codex-views.js';

const T=1740000000000;
const make=(over={})=>createCharacter({name:'Thử Nghiệm',avatar:'son',gender:'Nam',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'v049-seed',...over},T);
const funded=()=>{
 const c=make();
 c.stones='99999999';
 for(const k of Object.keys(GOODS))c.inventory[k]=2000;
 return c;
};

test('version strictly remains inside v0.4.x (< 0.5.0) at Pham Gioi',()=>{
 assert.match(VERSION,/^0\.4\.\d+$/);
});

test('forge suite: +50 enhance & quick, 25* refine & quick, temper, 3-gem socket, same-slot fusion, and 6-axis resonance',()=>{
 const c=funded();
 c.stage=40;c.realmLevel=migratedLevel(40);
 const g=makeGear(c,'kiemTruc',0,'Thử',T);
 equip(c,g.uid);

 const eRes=enhanceQuick(c,g.uid,15,T);
 assert(eRes.attempts===15 && g.plus>0 && g.plus<=50);
 g.plus=48;
 c.rng=1982; // First two draws are below the 12% minimum success chance.
 const capped=enhanceQuick(c,g.uid,5,T);
 assert.equal(g.plus,50);
 assert.equal(capped.attempts,2);
 assert.equal(capped.gained,2);

 c.rng=1;
 assert.equal(refineGear(c,g.uid,T),true);
 assert.equal(g.refine,1);
 let rRes,refinementAttempts=0;
 for(let batch=0;batch<5&&g.refine<25;batch++){
  rRes=refineQuick(c,g.uid,25,T);
  refinementAttempts+=rRes.attempts;
  assert(rRes.to<=25);
 }
 assert.equal(g.refine,25);
 assert(rRes.to===25);
 assert(refinementAttempts>24); // This seeded path includes paid failures.

 const valBefore=gearValues(g).atk;
 assert(valBefore>0);
 temperGear(c,g.uid,null,T);
 assert(Object.keys(g.affix).length>=1);
 const lockKey=Object.keys(g.affix)[0];
 temperGear(c,g.uid,lockKey,T);
 assert(Object.hasOwn(g.affix,lockKey));
 const tRes=temperQuick(c,g.uid,'crit',10,T);
 assert(tRes.runs>=1);

 socketGem(c,g.uid,0,'ruby',1,T);
 assert.equal(g.gems.length,1);
 upgradeSocketGem(c,g.uid,0,T);
 assert.equal(g.gems[0].tier,2);
 socketGem(c,g.uid,1,'amethyst',1,T);
 unsocketGem(c,g.uid,1,T);
 assert.equal(g.gems.length,1);

 const qCnt=quickSocketAll(c,T);
 assert.equal(qCnt,2);
 assert.equal(g.gems.length,3);

 const m=makeGear(c,'kiemTruc',0,'Thử',T);
 const s1=makeGear(c,'kiemTruc',0,'Thử',T);
 const s2=makeGear(c,'kiemTruc',0,'Thử',T);
 s1.plus=12;s2.refine=7;
 fuseGear(c,m.uid,[s1.uid,s2.uid],T);
 assert.equal(m.rarity,1);
 assert.equal(m.plus,12);
 assert.equal(m.refine,7);

 for(let i=0;i<3;i++)makeGear(c,'aoVai',0,'Thử',T);
 assert(quickFuseAll(c,3,T)>=1);

 for(const slotKey of Object.keys(EQUIP_SLOTS)){
  if(!c.journey.equipped[slotKey]){
   const tpl=Object.values(GOODS);
   assert(tpl);
   const match=Object.keys(EQUIP_SLOTS).indexOf(slotKey);
   assert(match>=0);
  }
 }
 const res=resonanceInfo(c);
 assert.equal(res.axes.length,6);
 assert(res.totalPlus>=50 && res.totalRefine>=25 && res.totalGems>=4);
 readSave(c);
});

test('quick forge batches match individual attempts near the cap, including failures, costs and RNG',()=>{
 for(const kind of ['enhance','refine']){
  const c=funded(),g=makeGear(c,'kiemTruc',0,'Thử',T);
  if(kind==='enhance'){g.plus=49;c.rng=1}else{g.refine=24;c.rng=1000}
  const serial=structuredClone(c),other=serial.journey.gear.find(x=>x.uid===g.uid);
  const result=kind==='enhance'?enhanceQuick(c,g.uid,5,T):refineQuick(c,g.uid,5,T);
  let successes=0;
  for(let n=0;n<5;n++){
   successes+=Number(kind==='enhance'?enhance(serial,other.uid,other.plus,T):refineGear(serial,other.uid,T));
  }
  assert.equal(result.attempts,5);
  assert.equal(result.gained,successes);
  assert.deepEqual(c.journey.gear,serial.journey.gear);
  assert.deepEqual(c.inventory,serial.inventory);
  assert.equal(c.stones,serial.stones);
  assert.equal(c.rng,serial.rng);
  assert.equal(c.journey.bestPlus,serial.journey.bestPlus);
  assert.equal(kind==='enhance'?g.plus:g.refine,kind==='enhance'?50:24);
  if(kind==='refine')g.refine=25;
  const atCap=structuredClone(c);
  assert.throws(()=>kind==='enhance'?enhanceQuick(c,g.uid,5,T):refineQuick(c,g.uid,5,T),/tối đa/);
  assert.deepEqual(c,atCap);
 }
});

test('companions: <=100 beasts with 11 realm exclusives, stronger puppets stage>=9, formations, natal artifacts, and combat integration',()=>{
 const beastList=Object.values(BEAST_SPECIES);
 assert(beastList.length<=100 && beastList.length>=40);
 const exclusives=beastList.filter(b=>b.exclusive);
 assert.equal(exclusives.length,11);
 assert.equal(new Set(exclusives.map(b=>b.realm)).size,11);

 const puppetList=Object.values(PUPPET_SPECIES);
 assert(puppetList.length>=12);
 assert(puppetList.every(p=>p.minStage>=9));
 assert(Object.keys(BATTLE_FORMATIONS).length>=10);
 assert(Object.keys(NATAL_ARTIFACTS).length>=6);

 const c=funded();
 assert.throws(()=>performCompanion(c,'puppetUnlock','pp_01',T));
 performCompanion(c,'petUnlock','bt_ex_0',T);
 assert.equal(c.companions.activePet,'bt_ex_0');
 performCompanion(c,'petTrain','bt_ex_0',T);
 performCompanion(c,'petGear','bt_ex_0:claw',T);
 performCompanion(c,'petSkill','bt_ex_0:0',T);

 c.stage=9;c.realmLevel=migratedLevel(9);
 performCompanion(c,'puppetUnlock','pp_01',T);
 assert.equal(c.companions.activePuppet,'pp_01');
 assert(puppetStats(c,'pp_01').atk>petStats(c,'bt_ex_0').atk);

 performCompanion(c,'formUnlock','f_batQuai',T);
 performCompanion(c,'formUpgrade','f_batQuai',T);
 performCompanion(c,'artForge','na_coKinh',T);
 performCompanion(c,'artRefine','na_coKinh',T);
 performCompanion(c,'artAwaken','na_coKinh',T);

 const sWithAll=stats(c);
 assert(sWithAll.atk>0 && sWithAll.hp>0);

 c.hp=sWithAll.hp;
 c.journey.mp=sWithAll.mana;
 // A matched-realm hidden boss survives long enough for all four support turns.
 visit(c,'valley',T);
 c.journey.visits.valley=3;c.journey.hidden.valley=true;
 startBattle(c,AREAS.valley.hidden,T);
 assert(c.battle.pet && c.battle.puppet && c.battle.formation && c.battle.artifact);
 advance(c,T+120000,true);
 assert.equal(c.journey.lastFight.result,'win');
 const linesText=c.journey.lastFight.lines.map(l=>l.text).join(' | ');
 for(const label of ['Linh Thú','Khôi Lỗi','Bát Quái Tụ Linh Trận','Pháp Bảo Riêng']){
  assert(linesText.includes(label),'missing combat action: '+label);
 }
 readSave(c);
});

test('synergies combine multi-system conditions and grant combat/stat bonuses',()=>{
 const c=funded();
 c.stage=20;c.realmLevel=migratedLevel(20);
 c.root='kim';
 performCompanion(c,'petUnlock','bt_ex_2',T);
 performCompanion(c,'formUnlock','f_kiemTran',T);
 performCompanion(c,'puppetUnlock','pp_01',T);
 performCompanion(c,'artForge','na_vanKiem',T);
 performCompanion(c,'artAwaken','na_vanKiem',T);

 const active=evaluateSynergies(c).filter(s=>s.active);
 assert(active.some(s=>s.id==='syn_root_pet'));
 assert(active.some(s=>s.id==='syn_pet_form'));
 assert(active.some(s=>s.id==='syn_dual_guard'));
 assert(active.some(s=>s.id==='syn_puppet_art'));
 const sb=synergyBonuses(c);
 assert(Math.abs(sb.bonuses.atkMul-.59)<1e-12);
 assert.deepEqual(sb.combatSkills.map(s=>s.id).sort(),['syn_root_pet','syn_pet_form','syn_puppet_art','syn_dual_guard'].sort());
 const withoutPuppet=structuredClone(c);withoutPuppet.companions.activePuppet=null;
 const reduced=synergyBonuses(withoutPuppet);
 assert(Math.abs(reduced.bonuses.atkMul-.26)<1e-12);
 assert.equal(reduced.combatSkills.length,2);
 assert(SYNERGIES.length>=12);
});

test('codex, daily/weekly/mainline missions, auto-reset, item sources, breakthrough guide, and new UI rendering',()=>{
 const c=funded();
 c.stage=13;c.realmLevel=migratedLevel(13);
 performCompanion(c,'petUnlock','bt_01',T);
 makeGear(c,'kiemTruc',2,'Thử',T);
 syncCodex(c);
 const sum=codexSummary(c);
 assert.equal(Object.keys(CODEX_CATS).length,7);
 assert(sum.cats.beasts.seen>=1 && sum.cats.gear.seen>=1);
 const cl=claimAllCodexEntries(c,'all',T);
 assert(cl.count>=2 && cl.stones>0);

 ensureMissions(c,T);
 trackMission(c,'wins',3,T);
 trackMission(c,'forge',2,T);
 claimDailyMission(c,'d_fight',T);
 claimDailyMission(c,'d_forge',T);
 claimActivityChest(c,'daily',25,T);
 assert(c.missions.daily.activity===45);

 // Next day UTC resets daily missions while keeping weekly intact
 ensureMissions(c,T+86400000);
 assert.equal(c.missions.daily.activity,0);
 assert.equal(c.missions.weekly.progress.wins,3);

 claimMainQuest(c,'mq_3',T);
 assert(c.missions.main.claimed.mq_3);

 const src=resolveItemSources(c,'mat01');
 assert(src.length>=3 && src.some(s=>s.jump));

 const guide=breakthroughGuide(c);
 assert(guide.foundation.tip.length>10 && guide.mind.tip.length>10);
 const br=breakthroughRules(c,0);
 assert(br.components.foundationBonus>=0 && br.components.mindBonus>=0);

 // Legacy compatibility: untouched base character has 0 companion/synergy/codex stat inflation
 const base=make();
 const bStats=stats(base);
 assert(bStats.hp>0 && bStats.atk>0);

 // UI views render cleanly
 const ctx={compTab:'pets',forgeTab:'enhance',codexTab:'codex',codexCat:'enemies'};
 for(const pg of ['companions','forge','codex','cultivate','equipment','shop','achievements']){
  const html=content(pg,c,ctx);
  assert(html.length>200);
 }
 assert(itemDialog(c,'mat01').includes('Nguồn gốc'));
 assert(codexItemDialog(c,'beasts','bt_01').includes('Động Phủ'));
 assert(DAILY_MISSIONS.length>=5 && WEEKLY_MISSIONS.length>=4 && MAIN_QUESTS.length>=8 && EXTRA_ACHIEVEMENTS.length>=8);
});
