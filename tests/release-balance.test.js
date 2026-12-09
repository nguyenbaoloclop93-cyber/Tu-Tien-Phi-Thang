import test from 'node:test';
import assert from 'node:assert/strict';
import {REALMS,STAGES} from '../dist/game/data.js';
import {stageForLevel,statPosition,referenceRate,cultivationTarget,REALM_HOURS,nextLevel} from '../dist/game/realm-level.js';
test('reference pacing remains finite and covers all 600 levels',()=>{
 let count=0,previous=0;
 for(let realm=1;realm<REALMS.length;realm++){
  let hours=0;
  for(let level=1;level<=60;level++){
   const stage=stageForLevel(realm,level),c={stage,realmLevel:level};
   const rate=Math.max(STAGES[stage].baseRate,referenceRate(statPosition(stage,level)));
   const target=cultivationTarget(c);
   assert.ok(target>0n&&Number.isFinite(rate)&&rate>0);
   hours+=Number(target)/(rate*1100*1.171*3600);
   const next=nextLevel(c);
   if(level<60)assert.equal(next.realmLevel,level+1);
   count++;
  }
  assert.ok(Number.isFinite(hours)&&hours>=REALM_HOURS[realm]*.99);
  assert.ok(hours>previous);
  previous=hours;
  console.log('REFERENCE PACING',REALMS[realm],hours.toFixed(2),'hours; budget',REALM_HOURS[realm]);
 }
 assert.equal(count,600);
});
