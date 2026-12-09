import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,stats} from '../dist/game/engine.js';
import {startBattle,battleSlice,actionLimit} from '../dist/game/combat.js';
import {AREAS} from '../dist/game/world.js';
function fight(n=10){const a=AREAS.altar,c=createCharacter({name:'QA',avatar:'son',gender:'Nam',origin:'san',root:'hoa',body:'duong',talent:'kiem',difficulty:'normal',seed:'g6-verification'},1740000000000);c.stage=a.stage;c.realmLevel=1;c.journey.area=a.id;c.journey.visits[a.id]=5;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;startBattle(c,a.enemies[0],c.lastAt,false,n);return c;}
test('G6: stunned/frozen healer and support never heal an ally',()=>{
 for(const effect of ['stun','freeze'])for(const role of ['healer','support']){
  const c=fight(),b=c.battle,u=b.squad[0],ally=b.squad[1];
  u.role=role;u.ready=600;ally.actor.hp=Math.max(1,ally.actor.s.hp-30);
  for(const other of b.squad.slice(1))other.ready=20000;
  b.nextE=600;b.nextP=20000;b.nextPulse=20000;
  u.actor.fx[effect]={until:10000,value:1,stacks:1,source:'test'};
  const priorHp=ally.actor.hp,priorMp=u.actor.mp;
  battleSlice(c,600,c.lastAt);
  assert.equal(ally.actor.hp,priorHp,role+'/'+effect);
  assert.equal(u.actor.mp,priorMp,role+'/'+effect);
 }
});
test('G6: group action limit grows with roster while remaining bounded',()=>{
 for(const n of [1,2,5,10]){const b=fight(n).battle;assert(actionLimit(b)>=300);assert(actionLimit(b)<=1200);if(n===10)assert(actionLimit(b)>300);}
 const c=fight(),b=c.battle;b.actionCount=299;b.nextP=20000;b.nextPulse=20000;
 b.squad[0].ready=600;for(const u of b.squad.slice(1))u.ready=20000;b.nextE=600;
 battleSlice(c,600,c.lastAt);
 assert(c.battle,'10 enemies must not retreat at 300 aggregate actions');
});
