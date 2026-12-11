import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {strikeDefense,startBattle,refreshMasterBattleStats} from '../dist/game/combat.js';
import {validBattle} from '../dist/game/validate-adventure.js';
import {readSave} from '../dist/game/storage.js';
const T=1760000000000;
const make=()=>createCharacter({name:'Kiểm tra hộ thể',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r4-defense-qa'},T);
const row=(id,value,source=id,extra={})=>({origin:'master',sourceId:'r4-qa:'+source,targetId:'character',statId:id,operation:'add',value,scope:'permanent',...extra});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,`${a} != ${b}`);
test('defense channels reduce incoming crit chance, crit bonus and penetration independently; legacy untouched',()=>{
 const atk={crit:.5,critDamage:2,pierce:.6},def={crit_resist:.2,crit_reduction:.3,pierce_resist:.25};
 const v=strikeDefense(atk,def,1);near(v.critChance,.3);near(v.critMultiplier,1.7);near(v.pierce,.45);
 assert.deepEqual(strikeDefense(atk,def,0),{critChance:.5,critMultiplier:2,pierce:.6});
 assert.deepEqual(strikeDefense(atk,{},1),strikeDefense(atk,def,0));
 assert.equal(strikeDefense({crit:.1,critDamage:2,pierce:0},def,1).critChance,0);
 near(strikeDefense(atk,{crit_resist:999,crit_reduction:999,pierce_resist:999},1).pierce,.42);
});
test('defense ledger caps, expires and is validated in actual battle saves',()=>{
 const c=make();c.master={version:1,modifiers:[row('crit_resist',.25),row('crit_resist',.25,'second'),row('crit_reduction',.2,'timed',{scope:'combat',expiry:T+5000}),row('pierce_resist',.18)]};
 const s=stats(c,T);assert.equal(s.crit_resist,.3);assert.equal(s.crit_reduction,.2);assert.equal(s.pierce_resist,.18);
 const copy=readSave(JSON.parse(JSON.stringify(c)));assert.equal(copy.saveVersion,8);
 startBattle(copy,'wolf',T);assert.equal(copy.battle.p.s.crit_reduction,.2);assert.equal(validBattle(copy.battle,copy),true);
 const malformed=structuredClone(copy);malformed.battle.p.s.crit_resist=.31;assert.equal(validBattle(malformed.battle,malformed),false);
 refreshMasterBattleStats(copy,T+5000);assert.equal(copy.battle.p.s.crit_reduction,0);assert.equal(copy.battle.p.s.pierce_resist,.18);
 const previous=structuredClone(copy);for(const k of ['crit_resist','crit_reduction','pierce_resist'])delete previous.battle.p.s[k];assert.equal(validBattle(previous.battle,previous),true);
});
