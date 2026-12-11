import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,startBattle,advance,stats} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {GEAR,EQUIP_SLOTS} from '../dist/game/items.js';
import {BEAST_SPECIES,PET_SLOTS,PUPPET_SLOTS,performCompanion,tickCompanions,spendPuppetEnergy,companionsBonuses,validCompanions} from '../dist/game/companions.js';
import {performSystem,tickSystems,spendSpiritSoul,spiritSoul,SECTS,validSystems} from '../dist/game/systems.js';
import {makeGear,quickEquip,cleanGear,enhancementTransferInfo,transferEnhancement} from '../dist/game/equipment.js';
import {MERIDIANS,PRIMARY_MERIDIAN_IDS,EXTRAORDINARY_MERIDIAN_IDS} from '../dist/game/traits.js';
import {offer,perform} from '../dist/game/dao-play.js';
import {sources} from '../dist/game/dao-rules.js';
import {STORY_QUESTS,STORY_REWARD_BUDGET,reconcileStory,storyProgress,claimStoryQuest,storyChapterComplete,validStory,talkStoryNpc,deliverStoryQuest} from '../dist/game/master/story.js';
import {progressionCandidates} from '../dist/game/master/progression.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
const T=1760000000000;
const make=()=>createCharacter({name:'Kiểm chứng Vạn Tượng',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'master-progression'},T);
function ready(stage=9){
 const c=make();c.stage=stage;c.realmLevel=migratedLevel(stage);c.stones='100000';
 Object.assign(c.inventory,{mat01:1000,mat20:100,beastCore:100,essence:100,soulCrystal:10,channelEssence:1000,channelPill:1000});
 return c;
}
function companions(){
 const c=ready();performCompanion(c,'petUnlock','bt_01',T);performCompanion(c,'puppetUnlock','pp_01',T);
 return c;
}

test('companion training partitions exactly, with no minimum energy grant per invocation',()=>{
 const a=companions(),b=structuredClone(a);
 a.companions.puppets.pp_01.energy=b.companions.puppets.pp_01.energy=0;
 tickCompanions(a,1001);
 for(let i=0;i<1001;i++)tickCompanions(b,1);
 assert.deepEqual(a.companions,b.companions);
 assert.equal(a.companions.puppets.pp_01.energy,2);
 assert.equal(a.companions.puppets.pp_01.energyCarry,2);
 assert.equal(a.companions.pets.bt_01.qi,17);
 const before=structuredClone(a);a.training=false;
 tickCompanions(a,500);assert.deepEqual(a.companions,before.companions);
 for(const ms of [-1,NaN,Infinity,0.5])tickCompanions(a,ms);
 assert.deepEqual(a.companions,before.companions);
});

test('puppet energy and durability bound active effects while retaining passive support',()=>{
 const c=companions(),pp=c.companions.puppets.pp_01;
 const passive=companionsBonuses(c);
 pp.energy=4;const before=structuredClone(pp);
 assert.equal(spendPuppetEnergy(c,5),false);assert.deepEqual(pp,before);
 pp.energy=5;assert.equal(spendPuppetEnergy(c,5),true);
 assert.equal(pp.energy,0);assert.equal(pp.durability,999);
 assert.deepEqual(companionsBonuses(c),passive);
 pp.energy=100;pp.durability=0;assert.equal(spendPuppetEnergy(c,5),false);assert.equal(pp.energy,100);
 for(const n of [-1,0,NaN,Infinity,1.5])assert.equal(spendPuppetEnergy(c,n),false);
 assert.equal(validCompanions(c.companions),true);
});

test('repair and recharge consume their actual resources once and reject no-op spending',()=>{
 const c=companions(),pp=c.companions.puppets.pp_01;
 pp.energy=910;pp.durability=899;
 const stones=BigInt(c.stones),mats=c.inventory.mat01;
 performCompanion(c,'puppetRecharge','pp_01',T);
 assert.equal(pp.energy,1000);assert.equal(BigInt(c.stones),stones-20n);assert.equal(c.inventory.mat01,mats-1);
 const snapshot=structuredClone(c);assert.throws(()=>performCompanion(c,'puppetRecharge','pp_01',T));assert.deepEqual(c,snapshot);
 performCompanion(c,'puppetRepair','pp_01',T);
 assert.equal(pp.durability,1000);assert.equal(BigInt(c.stones),stones-40n);assert.equal(c.inventory.mat01,mats-3);
});

test('companion material locks and combat loadout restrictions reject without expense',()=>{
 const c=companions();c.journey.locked.mat01=true;
 const snapshot=structuredClone(c);
 assert.throws(()=>performCompanion(c,'petGear','bt_01:claw',T));assert.deepEqual(c,snapshot);
 assert.throws(()=>performCompanion(c,'puppetTrain','pp_01',T));assert.deepEqual(c,snapshot);
 c.journey.locked.mat01=false;c.battle={model:2};
 const active=c.companions.activePet;
 assert.throws(()=>performCompanion(c,'petDeploy','bt_01',T));assert.equal(c.companions.activePet,active);
 assert.equal(Object.keys(BEAST_SPECIES).length,44);
 assert.deepEqual(Object.keys(PET_SLOTS),['claw','fang','collar','armor']);
 assert.deepEqual(Object.keys(PUPPET_SLOTS),['core','blade','frame','rune']);
});

test('spirit soul is an owned resource, survives swaps, and regenerates by elapsed time',()=>{
 const a=ready();performSystem(a,'spiritUnlock','thanhLong',T);
 assert.equal(spiritSoul(a),100);assert.equal(spendSpiritSoul(a,10),true);assert.equal(spiritSoul(a),90);
 const b=structuredClone(a);tickSystems(a,1501,T+1501);
 for(let i=1;i<=1501;i++)tickSystems(b,1,T+i);
 assert.deepEqual(a.systems,b.systems);assert.equal(spiritSoul(a),91);assert.equal(a.systems.spirit.soulCarry,501);
 performSystem(a,'spiritUnlock','chuTuoc',T);assert.equal(spiritSoul(a),91);
 a.systems.spirit.soul=0;assert.equal(spendSpiritSoul(a,10),false);
 const n=a.inventory.soulCrystal;performSystem(a,'spiritReplenish','',T);
 assert.equal(spiritSoul(a),50);assert.equal(a.inventory.soulCrystal,n-1);
 a.systems.spirit.soul=-1;assert.equal(validSystems(a.systems),false);
});

test('twenty meridians retain eight legacy routes and a reachable twelve-node primary DAG',()=>{
 const c=ready(40);
 assert.equal(Object.keys(MERIDIANS).length,20);assert.equal(PRIMARY_MERIDIAN_IDS.length,12);assert.equal(EXTRAORDINARY_MERIDIAN_IDS.length,8);
 assert(offer(c,'channel','main_liver').condition);
 const old=structuredClone(c);assert.throws(()=>perform(c,'channel','main_liver'));assert.deepEqual(c,old);
 const prices=[];
 for(const id of PRIMARY_MERIDIAN_IDS){const o=offer(c,'channel',id);assert.equal(o.condition,'',id);prices.push(o.stones);perform(c,'channel',id);}
 assert(PRIMARY_MERIDIAN_IDS.every(id=>c.dao.channels[id]===1));
 assert(prices.every((n,i)=>i===0||n>prices[i-1]));
 const low=ready(1);perform(low,'channel','main_lung');perform(low,'channel','main_largeIntestine');
 assert(offer(low,'channel','main_stomach').condition.includes('Cần'));
});

test('opening a ninth channel cannot remove the eight legacy meridians completion bonus',()=>{
 const c=ready(40);
 for(const id of EXTRAORDINARY_MERIDIAN_IDS)c.dao.channels[id]=3;
 const before=sources(c).filter(x=>x.label==='Chu Thiên Viên Mãn');assert.equal(before.length,1);
 c.dao.channels.main_lung=3;
 assert.deepEqual(sources(c).filter(x=>x.label==='Chu Thiên Viên Mãn'),before);
});

test('enhancement transfer moves plus levels, charges once, and preserves both item identities',()=>{
 const c=ready();const tpl=Object.values(GEAR).find(x=>x.stage===0&&x.slot==='weapon');
 const a=makeGear(c,tpl.id,1,'fixture',T),b=makeGear(c,tpl.id,2,'fixture',T);a.plus=20;b.plus=3;
 const preview=enhancementTransferInfo(c,a.uid,b.uid);const snapshot=structuredClone(c);
 assert.equal(preview.condition,'');assert.deepEqual(c,snapshot);
 transferEnhancement(c,a.uid,b.uid,preview,T);
 assert.equal(a.plus,0);assert.equal(b.plus,20);assert.equal(c.journey.gear.length,snapshot.journey.gear.length);
 assert.equal(BigInt(c.stones),BigInt(snapshot.stones)-200n);
 assert.equal(c.inventory.mat01,snapshot.inventory.mat01-4);
 const done=structuredClone(c);assert.throws(()=>transferEnhancement(c,a.uid,b.uid,preview,T));assert.deepEqual(c,done);
});

test('enhancement transfer validates source protection, owner slot, and stale preview before mutation',()=>{
 const c=ready();const weapon=Object.values(GEAR).find(x=>x.stage===0&&x.slot==='weapon'),armor=Object.values(GEAR).find(x=>x.stage===0&&x.slot==='armor');
 const a=makeGear(c,weapon.id,1,'fixture',T),b=makeGear(c,weapon.id,2,'fixture',T),d=makeGear(c,armor.id,2,'fixture',T);a.plus=5;
 assert(enhancementTransferInfo(c,a.uid,d.uid).condition);
 const preview=enhancementTransferInfo(c,a.uid,b.uid);b.plus=1;
 const snapshot=structuredClone(c);assert.throws(()=>transferEnhancement(c,a.uid,b.uid,preview,T));assert.deepEqual(c,snapshot);
 c.dao.builds[0].gear.weapon=a.uid;assert.equal(cleanGear(c,a),false);assert(enhancementTransferInfo(c,a.uid,b.uid).condition);
});

test('quick equip preserves locked or preset equipment and chooses deterministic alternatives',()=>{
 const c=ready();const tpl=Object.values(GEAR).find(x=>x.stage===0&&x.slot==='weapon');
 const a=makeGear(c,tpl.id,0,'fixture',T),b=makeGear(c,tpl.id,3,'fixture',T);
 c.journey.equipped.weapon=a.uid;a.locked=true;quickEquip(c,0,'weapon');assert.equal(c.journey.equipped.weapon,a.uid);
 a.locked=false;c.dao.builds[0].gear.weapon=a.uid;quickEquip(c,0,'weapon');assert.equal(c.journey.equipped.weapon,a.uid);
 c.dao.builds[0].gear={};quickEquip(c,0,'weapon');assert.equal(c.journey.equipped.weapon,b.uid);
 assert.equal(Object.keys(EQUIP_SLOTS).length,30);
});

test('story catalog references real areas and enemies and UI reads do not mutate state',()=>{
 const c=make(),snapshot=structuredClone(c);storyProgress(c);assert.deepEqual(c,snapshot);
 const ids=new Set(STORY_QUESTS.map(q=>q.id));
 assert.equal(ids.size,220);assert.equal(STORY_QUESTS.reduce((n,q)=>n+q.rewardStones,0),STORY_REWARD_BUDGET);
 for(const q of STORY_QUESTS){assert(AREAS[q.areaId]);assert(!q.prerequisite||ids.has(q.prerequisite));if(q.event.includes('Defeated'))assert(ENEMIES[q.targetId]);}
});

test('story reward receipt is idempotent and independent of existing mq claims',()=>{
 const c=make();c.missions.main.claimed.mq_1=true;reconcileStory(c,T);
 const stones=BigInt(c.stones),r=claimStoryQuest(c,'v31.quest.00.01',T);
 assert(r.claimed);assert.equal(BigInt(c.stones),stones+10n);assert.equal(c.missions.main.claimed.mq_1,true);
 const once=structuredClone(c);assert.equal(claimStoryQuest(c,r.id,T).rewardStones,0);assert.deepEqual(c,once);
 assert.throws(()=>claimStoryQuest(c,'v31.quest.00.04',T));assert.deepEqual(c,once);
});

test('story credit requires a victorious defeated target and consumes each fight serial once',()=>{
 const c=make();reconcileStory(c,T);claimStoryQuest(c,'v31.quest.00.01',T);
 c.journey.fights=1;c.journey.lastFight={receipt:'q1',id:'wolf',result:'loss',enemies:[{id:'wolf',defeated:true}],at:T};reconcileStory(c,T);
 assert.equal(c.missions.story.progress['v31.quest.00.02'],undefined);
 c.journey.lastFight.result='win';reconcileStory(c,T);assert.equal(c.missions.story.progress['v31.quest.00.02'],undefined);
 c.journey.fights=2;c.journey.lastFight.receipt='q2';c.journey.lastFight.enemies[0].defeated=false;reconcileStory(c,T);
 assert.equal(c.missions.story.progress['v31.quest.00.02'],undefined);
 c.journey.fights=3;c.journey.lastFight.receipt='q3';c.journey.lastFight.enemies[0].defeated=true;reconcileStory(c,T);
 assert.equal(c.missions.story.progress['v31.quest.00.02'],1);const once=structuredClone(c.missions.story);reconcileStory(c,T);assert.deepEqual(c.missions.story,once);
});

test('all eleven chapters are reachable, grant at most the authored budget, and retain optional extensions',()=>{
 const c=make();const initial=BigInt(c.stones);
 for(const q of STORY_QUESTS){
  c.stage=q.legacyMinStage;c.realmLevel=migratedLevel(c.stage);c.journey.area=q.areaId;reconcileStory(c,T);
  if(q.event==='npcTalked')talkStoryNpc(c,q.targetId,T);
  if(q.event==='itemDelivered'){c.inventory[q.targetId]=(c.inventory[q.targetId]||0)+q.goal;deliverStoryQuest(c,q.id,T);}
  if(q.event.includes('Defeated'))for(let i=0;i<q.goal;i++){
   c.journey.fights++;c.journey.lastFight={receipt:'story/'+c.journey.fights,id:q.targetId,result:'win',enemies:[{id:q.targetId,defeated:true}],at:T};reconcileStory(c,T);
  }
  assert(storyProgress(c).find(x=>x.id===q.id).ready,q.id);claimStoryQuest(c,q.id,T);
 }
 assert.equal(BigInt(c.stones)-initial,BigInt(STORY_REWARD_BUDGET));
 for(let i=0;i<=10;i++)assert(storyChapterComplete(c,i));
 c.missions.story.extension={futureNote:'preserved'};assert(validStory(c.missions.story));
 const saved=JSON.parse(JSON.stringify(c.missions.story));assert.deepEqual(saved,c.missions.story);
 saved.claimed['v31.quest.00.01']=false;assert.equal(validStory(saved),false);
});

test('ten sect choices retain existing early access while gating five new specializations',()=>{
 const c=make();assert.equal(Object.keys(SECTS).length,10);
 performSystem(c,'sectJoin','thanhVan',T);assert.equal(c.systems.sect.id,'thanhVan');
 const snapshot=structuredClone(c);assert.throws(()=>performSystem(c,'sectJoin','master_frost',T));assert.deepEqual(c,snapshot);
 c.stage=5;c.realmLevel=migratedLevel(5);c.stones='100';performSystem(c,'sectJoin','master_frost',T);assert.equal(c.systems.sect.id,'master_frost');
});

test('progression suggestion discovery is pure, stable, bounded, and excludes destructive actions',()=>{
 const c=companions();performSystem(c,'spiritUnlock','thanhLong',T);
 const before=structuredClone(c),a=progressionCandidates(c),b=progressionCandidates(c);
 assert.deepEqual(a,b);assert.deepEqual(c,before);assert(a.length>10&&a.length<100);
 assert(a.every(x=>!/(Rarity|Tier|Break|Fuse|transfer|Recharge|Repair)/i.test(x.op)));
 assert(a.some(x=>x.op==='channel'&&x.targetId==='main_lung'));assert(!a.some(x=>x.targetId==='main_liver'));
});

test('new companion and spirit state roundtrips through the v8 reader',()=>{
 const c=companions();spendPuppetEnergy(c);tickCompanions(c,333);
 performSystem(c,'spiritUnlock','thanhLong',T);spendSpiritSoul(c);tickSystems(c,333,T);
 reconcileStory(c,T);claimStoryQuest(c,'v31.quest.00.01',T);
 const saved=readSave(c);
 assert.equal(saved.saveVersion,8);assert.deepEqual(saved.companions,c.companions);assert.deepEqual(saved.missions.story,c.missions.story);
 const bad=structuredClone(c);bad.companions.puppets.pp_01.energyCarry=1000;assert.throws(()=>readSave(bad));
});

test('companion and meridian spending preserve quality lots instead of leaving phantom pills',()=>{
 const c=ready(13);performCompanion(c,'artForge','na_coKinh',T);
 c.inventory.essence=1;c.trades.qualities.essence={2:1};c.trades.marks.essence={2:{3:1}};
 performCompanion(c,'artAwaken','na_coKinh',T);
 assert.equal(c.inventory.essence,0);assert.deepEqual(c.trades.qualities.essence,{});assert.equal(c.trades.marks.essence,undefined);
 c.inventory.channelPill=1;c.trades.qualities.channelPill={1:1};c.trades.marks.channelPill={1:{2:1}};
 perform(c,'channel','main_lung');assert.equal(c.inventory.channelPill,0);assert.deepEqual(c.trades.qualities.channelPill,{});assert.equal(c.trades.marks.channelPill,undefined);
 const snapshot=structuredClone(c);c.journey.locked.essence=true;c.inventory.essence=1;
 const locked=structuredClone(c);assert.throws(()=>performSystem(c,'rootRefine','',T));assert.deepEqual(c,locked);
 assert.equal(snapshot.companions.artifacts.na_coKinh.awaken,2);
});

test('legacy boss victories satisfy story objectives only after their prerequisite and never replay payouts',()=>{
 const c=make();c.journey.bosses.rootboar=T;reconcileStory(c,T);
 assert.equal(c.missions.story.progress['v31.quest.00.03'],undefined);
 claimStoryQuest(c,'v31.quest.00.01',T);
 c.journey.fights=1;c.journey.lastFight={receipt:'legacy-new-1',id:'rootboar',result:'win',enemies:[{id:'rootboar',defeated:false},{id:'wolf',defeated:true}],at:T};
 reconcileStory(c,T);claimStoryQuest(c,'v31.quest.00.02',T);
 assert(storyProgress(c).find(x=>x.id==='v31.quest.00.03').ready);
 claimStoryQuest(c,'v31.quest.00.03',T);const stones=c.stones;
 for(let i=0;i<10;i++)reconcileStory(c,T);
 assert.equal(c.stones,stones);assert.equal(c.journey.bosses.rootboar,T);
 for(const id of ['__proto__','constructor','toString'])assert.throws(()=>claimStoryQuest(c,id,T),/không tồn tại/);
});

test('a real battle finish feeds the chapter objective through the existing mission hook',()=>{
 const c=ready();c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 reconcileStory(c,T);claimStoryQuest(c,'v31.quest.00.01',T);
 startBattle(c,'wolf',T);advance(c,T+20000);
 assert.equal(c.journey.lastFight?.result,'win');
 assert(storyProgress(c).find(x=>x.id==='v31.quest.00.02').ready);
 const once=structuredClone(c.missions.story);advance(c,T+20000);assert.deepEqual(c.missions.story,once);
});
