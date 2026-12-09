// Exercise the real offline entry point with one absence per fresh character.
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {DIFFICULTIES,STAGES} from '../dist/game/data.js';
const start=1700000000000;
const rows=[];
for (const difficulty of Object.keys(DIFFICULTIES)) {
  for (const build of ['normal','optimized']) {
    for (const hours of [1/6,1,24,168,720,2160,4320,8760]) {
      const c=createCharacter({name:'QA',root:build==='normal'?'moc':'thuy',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'sim',difficulty},start);
      if(build==='optimized'){c.dao.foundation=5;c.dao.awake=2;c.quality='thuong'}
      c.threshold=20;c.autoBreak=true;c.stones='100000';
      const end=start+hours*3600000;
      const result=advance(c,end,true);
      const copy=readSave(c);
      assert.equal(advance(copy,end,true),null);
      assert.deepEqual(copy,c);
      assert(c.stage<40);
      rows.push({difficulty,build,hours,creditedHours:result.ms/3600000,realm:STAGES[c.stage].name,level:c.realmLevel,qi:c.qi,stonesSpent:100000-Number(c.stones),failuresAtGate:c.failures});
    }
  }
}
console.log(JSON.stringify(rows,null,2));
