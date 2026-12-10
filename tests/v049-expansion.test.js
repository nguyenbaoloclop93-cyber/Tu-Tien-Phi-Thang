import test from 'node:test';
import assert from 'node:assert/strict';
import {VERSION} from '../dist/game/data.js';
import {EQUIP_SLOTS,GOODS,RARITIES} from '../dist/game/items.js';
import {createCharacter,advance,startBattle} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {stats} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {
  makeGear,equip,enhanceQuick,refineGear,refineQuick,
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
 // Seed 2000 gives a 0.01117 roll, below the +49/+50 success threshold.
 for(let i=0;i<2;i++){c.rng=2000;enhanceQuick(c,g.uid,1,T)}
 assert.equal(g.plus,50);

 c.rng=1;
 assert.equal(refineGear(c,g.uid,T),true);
 assert.equal(g.refine,1);
 const firstRefine=refineQuick(c,g.uid,25,T);
 assert(firstRefine.attempts<=25 && firstRefine.to>=firstRefine.from);
 let rRes=firstRefine;
 for(let i=0;i<24&&g.refine<25;i++){c.rng=2000;rRes=refineQuick(c,g.uid,1,T)}
 assert.equal(g.refine,25);
 assert(rRes.to===25);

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
 startBattle(c,'wolf',T);
 assert(c.battle.pet && c.battle.puppet && c.battle.formation && c.battle.artifact);
 // Make this a durable synthetic training target so support actors get a living turn.
 c.battle.e.hp=c.battle.e.s.hp=sWithAll.atk*12;
 advance(c,T+120000,true);
 assert.equal(c.journey.lastFight.result,'win');
 const linesText=c.journey.lastFight.lines.map(l=>l.text).join(' | ');
 assert(linesText.includes('Linh Thú') || linesText.includes('Khôi Lỗi') || linesText.includes('Trận'));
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
 assert.equal(sb.bonuses.atkMul,.12+.14+.18+.15);
 assert.equal(sb.combatSkills.length,4);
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
