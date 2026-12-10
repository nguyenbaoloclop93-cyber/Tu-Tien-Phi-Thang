import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCharacter,advance,stats,startBattle} from '../dist/game/engine.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {withStatsSnapshot} from '../dist/game/stats.js';
import {ENEMIES,AREAS} from '../dist/game/world.js';
const golden=JSON.parse(fs.readFileSync('tests/fixtures/opt-cultivation-baseline.json'));
for(const row of golden.rows)test('OPT exact V044 cultivation oracle: realm '+row.realm+' / '+row.ms+'ms / '+(row.offline?'offline':'online'),()=>{
 const c=createCharacter(row.options,row.now);c.stage=row.realm?stageForLevel(row.realm,1):0;c.realmLevel=row.realm?1:0;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 advance(c,row.now+row.ms,row.offline);
 assert.deepEqual({qi:c.qi,carry:c.carry,rng:c.rng,worldMs:c.worldMs,hp:c.hp,mp:c.journey.mp},row.expected);
 assert.equal(readSave(c).saveVersion,8);
});
const make=()=>createCharacter(golden.rows[0].options,1740000000000);
test('OPT stats snapshots expire after each read-only UI scope and unwind exceptions',()=>{
 const c=make(),a=stats(c);withStatsSnapshot(c,()=>assert.equal(stats(c),stats(c)));
 c.optimization.domicile.levels.meditation=1;assert(stats(c).rate>a.rate);
 assert.throws(()=>withStatsSnapshot(c,()=>{stats(c);throw Error('render-fault')}));
 c.optimization.domicile.levels.meditation=2;assert.equal(stats(c).rate,a.rate*1.01);
});
for(const value of [Infinity,-Infinity,NaN,-1,Number.MAX_SAFE_INTEGER+1])test('OPT invalid engine time is rejected atomically: '+String(value),()=>{
 const c=make(),before=structuredClone(c);assert.throws(()=>advance(c,value));assert.deepEqual(c,before);
});
for(const realm of [0,1,3,5,7,10])test('OPT combat telemetry sums actual applied damage and survives reload: realm '+realm,()=>{
 const c=make();c.stage=realm?stageForLevel(realm,1):0;c.realmLevel=realm?1:0;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 const area=Object.values(AREAS).find(a=>a.realm===Math.max(0,realm-1));c.journey.area=area.id;
 const enemy=area.enemies.find(id=>ENEMIES[id].rank==='normal');startBattle(c,enemy,c.lastAt,false,1);
 const clone=readSave(c);advance(c,c.lastAt+100000,false);advance(clone,clone.lastAt+100000,false);
 assert.deepEqual(c.journey.lastFight,clone.journey.lastFight);
 const b=c.journey.lastFight;assert(b);assert.equal(Object.values(b.damageSources).reduce((a,b)=>a+b,0),b.damageDealt);
 assert(Object.values(b.damageSources).every(n=>Number.isSafeInteger(n)&&n>=0));readSave(c);
 const corrupt=structuredClone(c);corrupt.journey.lastFight.damageSources.basic++;assert.throws(()=>readSave(corrupt));
});
