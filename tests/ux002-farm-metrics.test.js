import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {startFarm} from '../dist/game/combat.js';
import {readSave} from '../dist/game/storage.js';

const T=1740000000000;
test('UX002: default hunt summaries equal actual receipts online, offline and after reload',()=>{
 const c=createCharacter({name:'Săn mặc định',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'default-hunt-metrics'},T);
 c.stage=17;c.realmLevel=1;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.training=false;
 c.journey.packSize=2;c.journey.farm.max=2;
 assert.equal(c.journey.farm.policy,undefined,'new players have no configured hunt policy');
 startFarm(c,T);
 const offline=structuredClone(c),receipts=new Map();
 for(let now=T+100;now<=T+60000&&c.journey.farm.active;now+=100){
  advance(c,now,false);
  const fight=c.journey.lastFight;
  if(fight)receipts.set(fight.receipt,structuredClone(fight));
 }
 assert.equal(c.journey.farm.active,false);assert.equal(c.battle,null);
 assert.equal(receipts.size,2);assert([...receipts.values()].every(f=>f.result==='win'));
 const totals=[...receipts.values()].reduce((s,f)=>({kills:s.kills+f.kills,actions:s.actions+f.actions,damage:s.damage+f.damageDealt}),{kills:0,actions:0,damage:0});
 assert.equal(totals.kills,4);assert(totals.actions>0&&totals.damage>0);
 const session=c.journey.farm.session;
 for(const key of ['kills','actions','damage'])assert.equal(session[key],totals[key],key);
 assert.equal(session.bosses,0);assert.equal(session.bestStreak,2);assert.equal(session.winStreak,2);assert.equal(session.collected,0);
 assert.equal(session.battles,2);assert.equal(session.wins,2);
 advance(offline,c.lastAt,true);
 assert.deepEqual(offline.journey.farm.session,session);
 assert.equal(offline.qi,c.qi);assert.equal(offline.stones,c.stones);assert.deepEqual(offline.inventory,c.inventory);
 const saved=readSave(c),before=structuredClone(saved.journey.farm.session);
 advance(saved,saved.lastAt,false);
 assert.deepEqual(saved.journey.farm.session,before,'reload at an already settled time does not duplicate summary counts');
});
