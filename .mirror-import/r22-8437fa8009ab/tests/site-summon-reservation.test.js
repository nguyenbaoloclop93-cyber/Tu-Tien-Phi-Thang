import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {startBattle,battleSlice} from '../dist/game/combat.js';
import {readSave} from '../dist/game/storage.js';
import {ENEMIES,AREAS} from '../dist/game/world.js';
import {performSkill,trainedMasterSkill} from '../dist/game/site-master/skill-state.js';
import {tryMasterAction} from '../dist/game/site-master/skill-combat.js';
import {beginEffectRoot} from '../dist/game/site-master/skill-contract.js';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';

const T=Date.UTC(2026,11,10,3),SUMMON='master.skill.character.009';
function player(id=SUMMON){
 const c=createCharacter({name:'QA summon slots',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'summon-reservation'},T);
 c.stage=37;c.realmLevel=migratedLevel(37);c.stones='100000000';c.inventory.scrollPage=10000;c.inventory.essence=10000;c.dao.insight=10000;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 performSkill(c,'character',id,'learn','',T);performSkill(c,'character',id,'equip','',T);startBattle(c,'wolf',T);return c;
}
function hooks(counter={effects:0,records:0}){return {strike:()=>{counter.effects++;return true;},applyFx:()=>{counter.effects++;return true;},record:()=>counter.records++};}
function invoke(c,actor=c.battle.p,def=null,h=hooks()){const result=tryMasterAction(c,c.battle,actor,actor===c.battle.p?c.battle.e:c.battle.p,def,h);c.journey.mp=c.battle.p.mp;return result;}
function seedSummons(c,n,{friendly=true}={}){
 const b=c.battle;beginEffectRoot(b);assert(invoke(c),'a real catalog summon produces the template');
 const template=structuredClone(b.masterRuntime.summons[0]);
 b.masterRuntime.summons=Array.from({length:n},(_,i)=>{const row=structuredClone(template);row.id='summon/'+(i+1);row.actor.ownerId=row.id;row.friendly=friendly;row.ownerId=friendly?'character':b.e.ownerId;return row;});
 b.masterRuntime.serial=n;b.p.mp=b.p.s.mana;c.journey.mp=b.p.mp;b.p.cd={};beginEffectRoot(b);readSave(c);return c;
}
function enemyBattle({cap=20,count=19}={}){
 const c=player(),enemy=ENEMIES['master.enemy.forest.bloom'],route=Object.values(AREAS).find(a=>a.parentId==='forest'&&a.enemies.includes(enemy.id));
 c.battle=null;c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};c.journey.area=route.id;
 c.missions.story={version:1,claimed:{},progress:{},lastReceipt:null,lastFightNumber:-1};
 for(let id=route.requiresQuest;id;){const q=STORY_QUESTS.find(q=>q.id===id);assert(q);c.missions.story.claimed[id]=true;c.missions.story.progress[id]=q.goal;id=q.prerequisite;}
 startBattle(c,enemy.id,T,false,count);c.battle.capSnapshot=cap;c.battle.e.charge=100;readSave(c);return {c,enemy};
}

test('all four learned mixed summon/shield skills refuse full global slots without any cast mutation',()=>{
 for(const id of [SUMMON,'master.skill.character.019','master.skill.character.029','master.skill.character.039']){
  const c=seedSummons(player(id),8),before=structuredClone(c),counter={effects:0,records:0};
  assert.equal(invoke(c,c.battle.p,null,hooks(counter)),null,id);assert.deepEqual(c,before);assert.deepEqual(counter,{effects:0,records:0});assert.deepEqual(readSave(c),c);
 }
});

test('the eighth slot pays the exact existing quote once and the next attempt preserves MP, secondary resources and XP',()=>{
 const id='master.skill.character.019',c=seedSummons(player(id),7),b=c.battle,s=trainedMasterSkill(c,'character',id),mp=b.p.mp,stamina=b.p.resources.stamina,xp=c.dao.masterSkills.owners.character.learned[id].xp;
 assert(invoke(c));assert.equal(b.masterRuntime.summons.length,8);assert.equal(b.p.mp,mp-s.resourceCost.flat);assert.equal(b.p.resources.stamina,stamina-s.resourceCost.secondary.flat);assert.equal(b.p.cd[id],b.elapsed+s.cooldownMs);assert.equal(c.dao.masterSkills.owners.character.learned[id].xp,xp+2);
 b.p.cd[id]=0;beginEffectRoot(b);const before=structuredClone(c);assert.equal(invoke(c),null);assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
});

test('a blocked summon is skipped in favor of an available ordinary active skill',()=>{
 const c=player();c.battle=null;performSkill(c,'character','v31.skill.character.01','learn','',T);performSkill(c,'character','v31.skill.character.01','equip','',T);startBattle(c,'wolf',T);seedSummons(c,8);
 const b=c.battle,old=b.masterRuntime.casts[SUMMON],xp=c.dao.masterSkills.owners.character.learned[SUMMON].xp;
 const out=invoke(c);assert.equal(out.id,'v31.skill.character.01');assert.equal(b.masterRuntime.casts[SUMMON],old);assert.equal(b.p.cd[SUMMON],undefined);assert.equal(c.dao.masterSkills.owners.character.learned[SUMMON].xp,xp);assert.deepEqual(readSave(c),c);
});

test('nineteen live hostiles plus one summon reserve all twenty hostile slots',()=>{
 const {c,enemy}=enemyBattle(),b=c.battle;assert(invoke(c,b.e,enemy));assert.equal(b.masterRuntime.summons.length,1);b.e.cd={};beginEffectRoot(b);
 const before=structuredClone(c);assert.equal(invoke(c,b.e,enemy),null);assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
});

test('hostile summons respect the frozen lower cap while older over-cap states remain readable',()=>{
 const {c,enemy}=enemyBattle({cap:2,count:1}),b=c.battle;assert(invoke(c,b.e,enemy));assert.equal(b.masterRuntime.summons.length,1);b.e.cd={};beginEffectRoot(b);
 const before=structuredClone(c);assert.equal(invoke(c,b.e,enemy),null);assert.deepEqual(c,before);
 const legacy=structuredClone(c),extra=structuredClone(legacy.battle.masterRuntime.summons[0]);extra.id='summon/2';extra.actor.ownerId=extra.id;legacy.battle.masterRuntime.summons.push(extra);legacy.battle.masterRuntime.serial=2;
 assert.deepEqual(readSave(legacy),legacy,'do not retroactively reject old saves produced by the previous runtime');
 const old=structuredClone(legacy);assert.equal(invoke(legacy,legacy.battle.e,enemy),null);assert.deepEqual(legacy,old);
});

test('dead native hostiles free capacity but dormant living hostiles still occupy it',()=>{
 const {c,enemy}=enemyBattle({cap:20,count:20}),b=c.battle;
 const dead=b.squad.find(u=>u.actor!==b.e);dead.actor.hp=0;readSave(c);assert(invoke(c,b.e,enemy));assert.equal(b.masterRuntime.summons.length,1);assert.deepEqual(readSave(c),c);
 const x=enemyBattle({cap:20,count:20}),unit=x.c.battle.squad.find(u=>u.actor!==x.c.battle.e);unit.dormant=true;readSave(x.c);const before=structuredClone(x.c);assert.equal(invoke(x.c,x.c.battle.e,x.enemy),null);assert.deepEqual(x.c,before);
});

test('a cast denied by the effect-root budget releases its reserved summon slot',()=>{
 const c=seedSummons(player(),7),b=c.battle;b.effectRoot={count:32,seen:Array.from({length:32},(_,i)=>'qa/'+i)};const before=structuredClone(c);
 assert.equal(invoke(c),false);assert.deepEqual(c,before);beginEffectRoot(b);assert(invoke(c));assert.equal(b.masterRuntime.summons.length,8);assert.deepEqual(readSave(c),c);
});

test('actual combat scheduler falls back without charging a blocked summon or awarding its skill XP',()=>{
 const blocked=seedSummons(player(),8),plain=structuredClone(blocked),b=blocked.battle;plain.dao.masterSkills.owners.character.loadout.active=[];
 for(const c of [blocked,plain]){c.battle.nextP=100;c.battle.nextE=10000;c.battle.nextPulse=10000;c.battle.e.s.hp=c.battle.e.hp=1000000;c.battle.e.s.atk=1;readSave(c);}
 const casts=b.masterRuntime.casts[SUMMON],xp=blocked.dao.masterSkills.owners.character.learned[SUMMON].xp;
 battleSlice(blocked,100,T);battleSlice(plain,100,T);
 assert.equal(b.masterRuntime.casts[SUMMON],casts);assert.equal(blocked.dao.masterSkills.owners.character.learned[SUMMON].xp,xp);assert.equal(b.p.cd[SUMMON],undefined);assert.equal(b.p.mp,plain.battle.p.mp);assert.equal(b.e.hp,plain.battle.e.hp);assert.equal(b.rng,plain.battle.rng);assert.deepEqual(readSave(blocked),blocked);
});
