import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {startBattle} from '../dist/game/combat.js';
import {packCap,chooseTarget} from '../dist/game/encounters.js';
import {normalizeVitals} from '../dist/game/stats.js';
function setup(a){const c=createCharacter({name:'Thử trận',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'squad'},1740000000000);c.stage=a.stage;c.realmLevel=c.stage?1:0;c.journey.area=a.id;c.journey.visits[a.id]=5;normalizeVitals(c);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c;}
test('regional limits, instances, save/reload and identical outcomes across frame sizes',()=>{
 for(const n of [1,2,3,4,5,6,7,8,9,10]){
  const a=Object.values(AREAS).find(x=>packCap(x.realm)>=n),c=setup(a);startBattle(c,a.enemies[0],c.lastAt,false,n);
  if(n>1){assert.equal(c.battle.squad.length,n);assert.equal(new Set(c.battle.squad.map(x=>x.slot)).size,n);}
  const end=c.lastAt+90000;advance(c,c.lastAt+1173);let resumed=readSave(JSON.parse(JSON.stringify(c)));advance(c,end);
  for(let at=resumed.lastAt+875;at<end;at+=875)advance(resumed,at);advance(resumed,end);
  assert.deepEqual(resumed.journey.lastFight,c.journey.lastFight);assert.deepEqual(resumed.inventory,c.inventory);assert.equal(resumed.stones,c.stones);assert.ok(c.journey.lastFight.receipt);
 }
});
test('boss reinforcement is reserved inside regional cap; roles target living opponents',()=>{
 const a=AREAS.altar,c=setup(a);startBattle(c,a.boss,c.lastAt,false,999);
 assert.equal(c.battle.squad.length,10);assert.equal(c.battle.squad.filter(x=>x.dormant).length,1);assert.equal(chooseTarget(c.battle.squad,'boss','hoa').slot,0);
 assert.ok(c.battle.squad[0].actor.hp/c.battle.squad.reduce((s,u)=>s+u.actor.hp,0)>.69);
 const roster=Object.values(ENEMIES);assert.equal(roster.length,300);assert.equal(roster.filter(e=>e.source==='master-v32').length,59);const kinds=Object.groupBy(roster.filter(e=>e.source!=='master-v32'),e=>e.rank);assert.equal(kinds.normal.length,150);assert.equal(kinds.elite.length,50);assert.equal(kinds.leader.length+kinds.boss.length,30);assert.equal(kinds.hidden.length,11);
});
