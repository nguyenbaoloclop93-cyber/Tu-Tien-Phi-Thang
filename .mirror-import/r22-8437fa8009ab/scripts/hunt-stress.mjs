// Measures real farm selection, combat, rewards and serialization. Strong fixed
// characters isolate engine throughput from natural progression and restocking.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {createCharacter,stats} from '../dist/game/engine.js';
import {startFarm,farmEncounter,nextBattleEvent,battleSlice} from '../dist/game/combat.js';
import {readSave} from '../dist/game/storage.js';
import {huntModes,huntDefaults} from '../dist/game/hunt.js';
import {AREAS} from '../dist/game/world.js';
const mode=process.argv[2]||'normal',limit=Number(process.argv[3]||10000);
assert.ok(Object.hasOwn(huntModes,mode));assert.ok(Number.isSafeInteger(limit)&&limit>0&&limit<=10000);
let c=createCharacter({name:'Kiểm thử',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'stress-'+mode},1740000000000);
c.stage=37;c.realmLevel=1;c.training=false;c.journey.farm.max=10000;c.journey.farm.sell=2;c.journey.farm.salvage=2;c.journey.visits.village=5;c.journey.farm.policy={...huntDefaults,mode,item:'mat01',size:2};
const hero=stats(c),start=performance.now(),receipts=new Set();let wins=0,elapsed=0,coins=0;const samples=[];
for(let i=1;i<=limit;i++){
 c.hp=hero.hp;c.journey.mp=hero.mana;
 // Test setup removes only synthetic drops between runs and waits out boss cooldown.
 c.journey.gear=[];if(mode==='boss')c.lastAt=Math.max(c.lastAt,c.journey.bosses[AREAS.village.boss]?.next||0);
 if(!c.journey.farm.active)startFarm(c,c.lastAt);farmEncounter(c,c.lastAt);assert.ok(c.battle,'encounter '+i);
 while(c.battle){const dt=nextBattleEvent(c.battle)-c.battle.elapsed;assert.ok(dt>=0);battleSlice(c,dt,c.lastAt);c.lastAt+=dt}
 const r=c.journey.lastFight;assert.ok(r.receipt&&!receipts.has(r.receipt));receipts.add(r.receipt);
 assert.equal(r.loot.shares?.reduce((n,x)=>n+x.stones,0)||0,r.loot.stones);
 wins+=Number(r.result==='win');elapsed+=r.elapsed;coins+=r.loot.stones;
 if(i%100===0)c=readSave(JSON.parse(JSON.stringify(c)));
 if([100,1000,10000,limit].includes(i))samples.push({battles:i,wins,gameplayMs:elapsed,stones:coins,elapsedMs:Math.round(performance.now()-start)});
}
console.log(JSON.stringify({mode,fixture:'strong synthetic; full HP/MP and cleared unequipped drops per fight',samples}));
