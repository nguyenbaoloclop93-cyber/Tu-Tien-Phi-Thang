import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

// Keep the same root override as the catalog contract tests: the immutable
// fixture is shared by maintained source and the emitted client runtime.
const root=path.resolve(process.env.TTPT_CATALOG_TEST_ROOT||fileURLToPath(new URL('../',import.meta.url)));
const load=relative=>import(pathToFileURL(path.join(root,'dist',relative)).href);
const {createCharacter,advance,stats,cultivationCriticalInfo}=await load('game/engine.js');
const {stageForLevel}=await load('game/realm-level.js');
const {difficulty}=await load('game/data.js');
const golden=JSON.parse(readFileSync(new URL('./fixtures/opt-cultivation-boundary-baseline.json',import.meta.url),'utf8'));

assert.equal(golden.sourceSha,'e8d55847901d47d1b8a22caa79dd65c05a338165');
assert.equal(golden.syntheticOnly,true);
assert.equal(golden.rows.length,12);
assert.deepEqual(golden.rows.map(row=>[row.boundarySeconds,row.realm,row.offline]),
 [2**31,2**32].flatMap(boundary=>[0,1,10].flatMap(realm=>[false,true].map(offline=>[boundary,realm,offline]))));

function snapshot(c,report){
 return {qi:c.qi,carry:c.carry,rng:c.rng,worldMs:c.worldMs,lastAt:c.lastAt,
  stage:c.stage,realmLevel:c.realmLevel,hp:c.hp,mp:c.journey.mp,
  healCarry:c.healCarry,mpCarry:c.journey.mpCarry,stones:c.stones,
  training:c.training,autoBreak:c.autoBreak,cultivationMs:c.expansion.cultivationMs,
  critical:cultivationCriticalInfo(c),report};
}

for(const row of golden.rows)test('OPT exact V044 cultivation boundary: '+row.name,()=>{
 const end=row.startAt+row.elapsed,boundary=row.boundarySeconds*1000;
 assert.equal(row.startAt,boundary-300500);
 assert.equal(row.elapsed,600999);
 assert(row.elapsed<8*3600000,'fixture must stay below the normal offline cap');
 assert(row.startAt%1000!==0&&end%1000!==0,'both partial seconds must remain exercised');
 assert(BigInt(golden.initial.qi)>BigInt(Number.MAX_SAFE_INTEGER),'Qi must exercise exact BigInt accumulation');
 assert.equal(golden.initial.carry,99999);

 const c=createCharacter(golden.options,row.startAt);
 c.stage=row.realm?stageForLevel(row.realm,1):0;
 c.realmLevel=row.realm?1:0;
 c.qi=golden.initial.qi;c.carry=golden.initial.carry;c.autoBreak=false;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 const simulatedMs=row.offline?Math.min(row.elapsed,difficulty(c).hours*3600000):row.elapsed;
 const actualStart=end-simulatedMs;
 assert.equal(simulatedMs,row.elapsed,'offline cap must not move the window past the boundary');
 assert(actualStart<boundary&&boundary<end,'actual simulation must straddle the integer boundary');
 assert(Math.ceil(actualStart/1000)<row.boundarySeconds&&row.boundarySeconds<Math.floor(end/1000),
  'full-second rolls must occur on both sides, beyond the partial edges');

 const rng=c.rng,report=advance(c,end,row.offline);
 assert.equal(c.rng,rng,'cultivation rolls must not consume gameplay RNG');
 assert.equal(c.worldMs,row.elapsed,'all fixture milliseconds must be simulated');
 assert.deepEqual(snapshot(c,report),row.expected);
});
