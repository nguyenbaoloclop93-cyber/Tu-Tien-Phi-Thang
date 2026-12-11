import test from 'node:test';
import assert from 'node:assert/strict';
import {bindAccount} from '../dist/scope.js';
import {advance,createCharacter,stats} from '../dist/game/engine.js';
import {setBattleControl,queueBattleAction,manualBattleOptions,startBattle} from '../dist/game/combat.js';
import {readSave} from '../dist/game/storage.js';
import {combatView} from '../dist/ui/adventure-views.js';
import {BEAST_SPECIES,performCompanion} from '../dist/game/companions.js';
import {migratedLevel} from '../dist/game/realm-level.js';

Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?save=expansion'}});
bindAccount({site:'tu-tien-phi-thang',scope:'e'.repeat(64),legacy:true});
const T=Date.UTC(2026,11,11);
function battle(){
 const c=createCharacter({name:'Trận thật thủ công',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'manual-battle'},T);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 startBattle(c,'wolf',T);
 c.battle.strategy.retreat=0;
 return c;
}

test('waiting for a manual command preserves the real schedule without a fake turn or receipt',()=>{
 const c=battle(),old=structuredClone(c.battle),receipt=old.receipt;
 setBattleControl(c,receipt,true);
 const controlled=structuredClone(c.battle);
 delete controlled.manualControl;
 assert.deepEqual(controlled,old);
 advance(c,T+old.nextP);
 assert.equal(c.battle.turns,0);
 assert.deepEqual(readSave(c),c);
 assert.ok(c.battle.nextP>old.nextP);
 assert.throws(()=>queueBattleAction(c,'wrong','basic'),/trận hiện tại/);
 assert.match(combatView(c,{speed:1}),/Điều khiển thủ công/);
 queueBattleAction(c,receipt,'basic');
 assert.equal(c.battle.manualCommand,'basic');
 const target=T+c.battle.nextP;
 const loaded=readSave(JSON.parse(JSON.stringify(c)));
 advance(c,target);advance(loaded,target);
 assert.deepEqual(loaded,c);
 assert.equal(c.battle.turns,1);
 assert.equal(c.battle.manualCommand,undefined);
 assert.equal(c.battle.receipt,receipt);
 advance(c,T+c.battle.nextP);
 assert.equal(c.battle.turns,1);
 assert.ok(readSave(c));
});

test('one committed skill pays canonical MP and cooldown, and resuming auto preserves the encounter',()=>{
 const c=battle(),b=c.battle,receipt=b.receipt;
 setBattleControl(c,receipt,true);
 const skill=manualBattleOptions(c).find(option=>option.key.startsWith('skill.')&&option.ready&&option.mana>0);
 assert.ok(skill);
 const mana=b.p.mp,when=b.nextP;
 queueBattleAction(c,receipt,skill.key);
 queueBattleAction(c,receipt,skill.key);
 assert.equal(b.p.mp,mana);
 advance(c,T+when);
 assert.equal(b.p.mp,mana-skill.mana);
 assert.ok(b.p.cd[skill.key.slice(6)]>b.elapsed);
 assert.throws(()=>queueBattleAction(c,receipt,skill.key),/hồi chiêu/);
 const progress={receipt:b.receipt,elapsed:b.elapsed,rng:b.rng,next:b.nextP,cd:{...b.p.cd},hp:b.p.hp,mp:b.p.mp};
 setBattleControl(c,receipt,false);
 assert.deepEqual({receipt:b.receipt,elapsed:b.elapsed,rng:b.rng,next:b.nextP,cd:{...b.p.cd},hp:b.p.hp,mp:b.p.mp},progress);
 assert.equal(b.manualControl,undefined);
 assert.deepEqual(readSave(c),c);
});

test('a queued ordinary pet switches only at the next battle event and cannot restore spent pet health',()=>{
 const c=battle();
 c.battle=null;c.stage=9;c.realmLevel=migratedLevel(9);c.stones='100000';
 const [a,z]=Object.values(BEAST_SPECIES).filter(spec=>spec.minStage<=c.stage);
 performCompanion(c,'petUnlock',a.id,T);
 performCompanion(c,'petUnlock',z.id,T);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 startBattle(c,'wolf',T);
 const receipt=c.battle.receipt;
 c.battle.pet.hp=1;
 setBattleControl(c,receipt,true);
 const first=structuredClone(c.battle),next=()=>Math.min(c.battle.nextP,c.battle.nextE,c.battle.nextPulse);
 performCompanion(c,'petDeploy',z.id,T);
 assert.equal(c.companions.activePet,a.id);
 assert.equal(c.battle.pet.id,a.id);
 assert.deepEqual(c.battle.p,first.p);
 advance(c,T+next());
 assert.equal(c.companions.activePet,z.id);
 assert.equal(c.battle.pet.id,z.id);
 assert.equal(c.battle.receipt,receipt);
 performCompanion(c,'petDeploy',a.id,c.lastAt);
 advance(c,T+next());
 assert.equal(c.battle.pet.id,a.id);
 assert.equal(c.battle.pet.hp,1);
 assert.equal(c.battle.receipt,receipt);
 assert.ok(c.battle.elapsed>first.elapsed);
 assert.deepEqual(readSave(c),c);
});
