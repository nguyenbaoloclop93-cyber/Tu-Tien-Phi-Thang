import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {startBattle,battleSlice,nextBattleEvent} from '../dist/game/combat.js';
import {validBattle} from '../dist/game/validate-adventure.js';
import {readSave} from '../dist/game/storage.js';
import {performCompanion} from '../dist/game/companions.js';
import {MASTER_SKILLS,MASTER_SKILL_BY_ID} from '../dist/game/site-master/skill-catalog.js';
import {STAT_BY_ID} from '../dist/game/site-master/stat-catalog.js';
import {ELEMENTS} from '../dist/game/dao-config.js';
import {skillQuote,performSkill,skillXpNext,validMasterSkills} from '../dist/game/site-master/skill-state.js';
import {ENEMIES,AREAS} from '../dist/game/world.js';
import {masterSkillView,masterCombatGrid,masterEnemyDetail,masterSkillControls} from '../dist/ui/master-skill-views.js';
const T=1796876400233;
function make(){const c=createCharacter({name:'Kiểm chứng kỹ năng',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'master-skills'},T);c.stage=37;c.realmLevel=migratedLevel(c.stage);c.stones='100000000';c.inventory.scrollPage=10000;c.inventory.essence=10000;c.dao.insight=10000;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c;}
function learn(c,id,owner='character',equip=true){assert.equal(skillQuote(c,owner,id,'learn').condition,'');performSkill(c,owner,id,'learn','',T);if(equip)performSkill(c,owner,id,'equip','',T);}
function fight(c){c.hp=stats(c).hp;c.journey.mp=stats(c).mana;startBattle(c,'wolf',T);c.battle.e.s.hp=1000000;c.battle.e.hp=1000000;c.battle.e.s.atk=1;return c.battle;}
function steps(c,ms){const b=c.battle;while(c.battle&&b.elapsed<ms){const step=Math.min(ms-b.elapsed,Math.max(1,nextBattleEvent(b)-b.elapsed));battleSlice(c,step,T+b.elapsed);}return b;}

test('600 distinct source contracts cover exact owner allocation, all mechanics and valid dependencies',()=>{
 assert.equal(MASTER_SKILLS.length,600);assert.equal(new Set(MASTER_SKILLS.map(x=>x.id)).size,600);
 assert.deepEqual(Object.fromEntries(['character','pet','spirit','puppet','artifact','formation','summon','enemy','link'].map(k=>[k,MASTER_SKILLS.filter(x=>x.family===k).length])),{character:120,pet:100,spirit:80,puppet:40,artifact:60,formation:40,summon:30,enemy:100,link:30});
 assert.deepEqual(new Set(MASTER_SKILLS.map(x=>x.category)),new Set(['active','passive','trigger','sustain','talent','ultimate','link','domain']));
 for(const s of MASTER_SKILLS){assert(ELEMENTS[s.element],s.id);assert(s.effects.length,s.id);assert(s.source.kind);assert(s.ownerTypes.length);for(const e of s.effects)if(e.statId)assert(STAT_BY_ID[e.statId],s.id);}
 const rows=MASTER_SKILLS.filter(s=>!s.legacy),contracts=rows.map(s=>JSON.stringify([s.ownerTypes,s.category,s.element,s.effects,s.source.kind]));assert.equal(new Set(contracts).size,rows.length,'No grade/rename-only duplicate contracts');
 assert.equal(skillXpNext({quality:0},1),100);assert.equal(skillXpNext({quality:8},1),600);
});
test('skill purchase/review/grades preserve resources on rejection, quality lots, ownership and receipts',()=>{
 const c=make(),id='v31.skill.character.01';const old=structuredClone(c);skillQuote(c,'character',id,'learn');masterSkillView(c);assert.deepEqual(c,old);
 c.journey.locked.scrollPage=true;assert.throws(()=>performSkill(c,'character',id,'learn'));assert.equal(c.stones,old.stones);delete c.journey.locked.scrollPage;
 performSkill(c,'character',id,'learn','',T,{transactionId:'skill:learn:1'});const paid=structuredClone(c);assert.equal(c.inventory.scrollPage,9999);assert.equal(performSkill(c,'character',id,'learn','',T,{transactionId:'skill:learn:1'}).applied,false);assert.deepEqual(c,paid);
 performSkill(c,'character',id,'train','',T);performSkill(c,'character',id,'train','',T);performSkill(c,'character',id,'variant','focus',T);for(let i=0;i<3;i++)performSkill(c,'character',id,'refine','power',T);assert.throws(()=>performSkill(c,'character',id,'refine','power',T));
 assert(validMasterSkills(c));assert.deepEqual(readSave(c).dao.masterSkills,c.dao.masterSkills);const broken=structuredClone(c);broken.dao.masterSkills.owners['pet/not-owned']=structuredClone(broken.dao.masterSkills.owners.character);assert.equal(validMasterSkills(broken),false);
});
test('real common active cast spends mana, records cooldown/XP and survives a running-save roundtrip',()=>{
 const c=make();learn(c,'v31.skill.character.01');const b=fight(c),mana=b.p.mp;steps(c,700);assert.equal(b.masterRuntime.casts['v31.skill.character.01'],1);assert(b.p.mp<mana);assert(b.p.cd['v31.skill.character.01']>b.elapsed);assert(c.dao.masterSkills.owners.character.learned['v31.skill.character.01'].xp>0);assert(validBattle(b,c));assert.deepEqual(readSave(c).battle,b);
});
test('passive/talent stats apply from selected slots once, ultimate requires and consumes charge',()=>{
 const c=make();learn(c,'master.skill.character.005');learn(c,'master.skill.character.006');assert.equal(stats(c).masterStats.element_metal_amp,.035);assert.equal(stats(c).masterStats.revive_hp,.025);
 learn(c,'master.skill.character.007');const b=fight(c);steps(c,700);assert(!b.masterRuntime.casts['master.skill.character.007']);b.masterRuntime.charge=100;steps(c,2500);assert.equal(b.masterRuntime.casts['master.skill.character.007'],1);assert(b.masterRuntime.charge<100);
});
test('trigger, sustain and domain execute their own events and expire without leaking into character stats',()=>{
 for(const [id,kind] of [['master.skill.character.004','trigger'],['master.skill.character.003','sustain'],['master.skill.character.008','domain']]){
  const c=make();learn(c,id);const before=stats(c),b=fight(c);b.p.hp=c.hp=Math.floor(b.p.s.hp*.7);steps(c,5000);assert(b.masterRuntime.casts[id]>0,id);if(kind==='sustain')assert(b.masterRuntime.pulses.some(x=>x.kind==='sustain'));if(kind==='domain')assert(b.masterRuntime.auras.length);assert.deepEqual(stats(c),before);assert(validBattle(b,c),id);
 }
});
test('summon has its own actor, skill and lifetime while friendly/entity budget stays bounded',()=>{
 const c=make();learn(c,'master.skill.character.009');const b=fight(c);steps(c,4500);assert(b.masterRuntime.summons.length>0);assert(b.masterRuntime.summons[0].actor.ownerId.startsWith('summon/'));assert(b.damageSources.synergy>0);assert(validBattle(b,c));assert.deepEqual(readSave(c).battle,b);
});
test('owner loadout uses owner stats/resources without duplicate legacy pet activation',()=>{
 const c=make();performCompanion(c,'petUnlock','bt_ex_0',T);learn(c,'v31.skill.beast.01','pet/bt_ex_0');const b=fight(c);steps(c,700);assert(b.masterRuntime.owners.pet);assert.equal(b.masterRuntime.casts['v31.skill.beast.01'],1);assert(b.damageSources.beast>0);assert(validBattle(b,c));
});
test('59 Master enemies are reachable through new routes, preserve old arrays and use real common skills',()=>{
 const additions=Object.values(ENEMIES).filter(e=>e.source==='master-v32');assert.equal(additions.length,59);assert.equal(Object.keys(ENEMIES).length,300);
 const exposed=new Set(Object.values(AREAS).filter(a=>a.parentId).flatMap(a=>a.enemies));for(const e of additions){assert(exposed.has(e.id),e.id);assert(e.masterSkillIds.every(id=>MASTER_SKILL_BY_ID[id]));assert(!AREAS[e.area].enemies.includes(e.id));}
 const c=make(),e=additions.find(e=>e.area==='forest'),area=Object.values(AREAS).find(a=>a.parentId==='forest'&&a.enemies.includes(e.id));c.journey.area=area.id;c.missions.story={version:1,claimed:{[area.requiresQuest]:true},progress:{},startedAt:T};startBattle(c,e.id,T);const b=c.battle;b.p.s.hp=b.p.hp=c.hp=1000000;b.e.s.hp=b.e.hp=1000000;steps(c,2500);assert(Object.keys(b.masterRuntime.casts).some(id=>id.startsWith('master.skill.enemy.')));assert(validBattle(b,c));
});
test('new combat loadout/save produces equal receipts across frame sizes and reload',()=>{
 const c=make();learn(c,'v31.skill.character.01');startBattle(c,'wolf',T);const other=readSave(c);advance(c,T+30000);for(let at=T+250;at<=T+30000;at+=250)advance(other,at);assert.deepEqual(c.journey.lastFight,other.journey.lastFight);assert.deepEqual(c.dao.masterSkills,other.dao.masterSkills);assert.equal(c.stones,other.stones);
});

test('enemy grid uses native detail buttons; opening a dialog is pure and focus is an explicit command',async()=>{
 const c=make();c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};startBattle(c,'wolf',T,false,20);const before=structuredClone(c);
 const html=masterCombatGrid(c);assert.equal((html.match(/data-act="masterEnemyDetail:/g)||[]).length,20);assert.match(masterEnemyDetail(c,0),/Sinh mệnh/);assert.deepEqual(c,before);
 let shown='',mutations=0;const controller=masterSkillControls({ctx:{},get:()=>c,show:html=>shown=html,mutate:async fn=>{mutations++;fn(c,T);},refresh:()=>{},notify:()=>{}});
 assert(await controller.handle('masterEnemyDetail:0'));assert.match(shown,/Ưu tiên đối thủ này/);assert.equal(mutations,0);assert.deepEqual(c,before);
 assert(await controller.handle('masterFocus:1'));assert.equal(mutations,1);assert.equal(c.battle.manualFocus,1);assert.equal(c.battle.focus,1);
});
test('real fusion preserves its two trained components and link executes with the shared eight-second cooldown',()=>{
 const c=make();for(const id of ['master.skill.character.001','master.skill.character.002']){learn(c,id,'character',false);performSkill(c,'character',id,'train','',T);performSkill(c,'character',id,'train','',T);}
 const id='master.skill.link.001',q=skillQuote(c,'character',id,'fuse');assert.equal(q.condition,'');assert.equal(q.components.length,2);performSkill(c,'character',id,'fuse','',T);performSkill(c,'character',id,'equip','',T);
 for(const key of q.components)assert.equal(c.dao.masterSkills.owners.character.learned[key].level,3);
 performCompanion(c,'petUnlock','bt_ex_0',T);learn(c,'v31.skill.beast.01','pet/bt_ex_0');const b=fight(c);steps(c,700);assert.equal(b.masterRuntime.casts[id],1);assert(b.masterRuntime.linkReady>=8000);steps(c,5000);assert.equal(b.masterRuntime.casts[id],1);assert(validBattle(b,c));
});
