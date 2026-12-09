import test from 'node:test';
import assert from 'node:assert/strict';
import {autoPermitted} from '../dist/game/breakthrough-rules.js';
test('minor automatic breakthrough preserves stone reserve',()=>{
 const c={stage:1,realmLevel:1,stones:'10',threshold:0,breakPlan:{stoneReserve:8}};
 assert.equal(autoPermitted(c,{minor:true,ready:true,chance:100,cost:3}),false);
 assert.equal(autoPermitted(c,{minor:true,ready:true,chance:100,cost:2}),true);
 assert.equal(autoPermitted(c,{minor:true,ready:false,chance:100,cost:2}),false);
});
