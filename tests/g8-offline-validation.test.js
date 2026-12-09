import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave,selectCopy,NewerSave} from '../dist/game/storage.js';
const T=1740000000000;
const initial=()=>createCharacter({name:'G8 QA',avatar:'son',gender:'Không xác định',root:'hoa',body:'pham',origin:'san',talent:'kiem',difficulty:'normal',seed:'g8-invalid-receipt'},T);
function report(){const c=initial(),r=advance(c,T+60000,true,true);assert(r);return r}
test('G8-R01: malformed stored receipt rejected before later offline settlement',()=>{
 const c=initial();c.offlineRun={version:1,report:{...report(),gain:'NaN'}};
 assert.throws(()=>readSave(c),/Dữ liệu nhân vật không hợp lệ/);
 const c2=initial();c2.offlineRun={version:1,report:{...report(),loot:'wrong'}};
 assert.throws(()=>readSave(c2),/Dữ liệu nhân vật không hợp lệ/);
});
test('G8-R01: invalid primary receipt restores backup without changing ID/resources',()=>{
 const c=initial(),bad=structuredClone(c);bad.offlineRun={version:1,report:{...report(),gain:'NaN'}};
 const x=selectCopy({current:bad,backup:c});
 assert.equal(x.recovered,true);assert.equal(x.c.id,c.id);assert.equal(x.c.stones,c.stones);assert.equal(x.c.offlineRun,undefined);
});
test('G8-R01: legitimate partial offline receipt survives JSON serialization',()=>{
 const c=initial();const r=report();r.stones='-3';c.offlineRun={version:1,report:r};
 assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))).offlineRun,c.offlineRun);
});
test('G8-R01: reject arbitrary offline report DAO values and unknown versions',()=>{
 const c=initial();c.offlineRun={version:1,report:{...report(),dao:{...report().dao,insight:1e99}}};
 assert.throws(()=>readSave(c));delete c.offlineRun;c.saveVersion=999;assert.throws(()=>readSave(c),NewerSave);
});
