import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,createCharacter,stats} from '../dist/game/engine.js';
import {startBattle} from '../dist/game/combat.js';
import {setCombatDifficulty} from '../dist/game/monster-profiles.js';
import {huntJournal,recordHuntJournal} from '../dist/game/hunt-journal.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {combatView} from '../dist/ui/adventure-views.js';
import {bindAccount} from '../dist/scope.js';

test('the journal preserves real wins, peak damage, loot and local day, week and month boundaries',()=>{
 Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?save=expansion'}});
 assert(bindAccount({site:'tu-tien-phi-thang',scope:'c'.repeat(64),legacy:true}));
 const sunday=Date.UTC(2026,11,13,16),monday=Date.UTC(2026,11,13,17),january=Date.UTC(2026,11,31,17);
 const c=createCharacter({name:'Trảm yêu thử',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'journal'},sunday);
 c.stage=17;c.realmLevel=migratedLevel(17);c.training=false;setCombatDifficulty(c,'novice');
 function win(t){
  c.lastAt=t;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
  startBattle(c,'wolf',t);
  const battle=c.battle;
  advance(c,t+90000);
  assert.equal(c.journey.lastFight.result,'win');
  assert.ok(battle.peakHit>0);
  const original=structuredClone(c.journey.journal);
  recordHuntJournal(c,battle,c.journey.lastFight);
  assert.deepEqual(c.journey.journal,original);
 }
 win(sunday);win(monday);
 const mondayView=huntJournal(c);
 assert.equal(mondayView.day.wins,1);
 assert.equal(mondayView.week.wins,1);
 assert.equal(mondayView.month.wins,2);
 assert.equal(mondayView.all.wins,2);
 assert.equal(mondayView.all.kills,2);
 assert.ok(mondayView.all.peakHit>0);
 assert.ok(mondayView.all.items>0);
 assert.equal(mondayView.all.strongest.id,'wolf');
 win(january);
 const loaded=readSave(JSON.parse(JSON.stringify(c)));
 assert.deepEqual(loaded,c);
 const januaryView=huntJournal(loaded);
 assert.equal(januaryView.month.wins,1);
 assert.equal(januaryView.all.wins,3);
 assert.match(combatView(loaded,{speed:1}),/Trảm Yêu Nhật Ký/);
 assert.match(combatView(loaded,{speed:1}),/Hiệu suất theo giờ giao chiến/);
});
