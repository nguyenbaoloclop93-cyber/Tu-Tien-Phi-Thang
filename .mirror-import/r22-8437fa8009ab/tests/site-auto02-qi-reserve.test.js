import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advanceInfo,breakthrough,setTraining,stats} from '../dist/game/engine.js';
import {autoPermitted} from '../dist/game/breakthrough-rules.js';
import {readSave,previewImport} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {configureAutomation,setAutomationAction} from '../dist/game/optimization/state.js';
import {runAutomation,previewAutomationAction} from '../dist/game/optimization/automation.js';
import {give} from '../dist/game/trades/state.js';

const T=1796967600000,hooks={advanceInfo,breakthrough,setTraining,stats};
const reserveReason='Giữ tu vi dự phòng';
function make({reserve=600,surplus=500n,stage=13,level=1,offline=true}={}){
 const c=createCharacter({name:'QA dự trữ tu vi',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'core-reserve-r15'},T);
 c.id='auto02-qi-reserve-fixture';c.stage=stage;c.realmLevel=level;c.training=false;c.stones='100000';c.threshold=20;
 if(reserve!==null)c.breakPlan={qiReserve:reserve};
 c.qi=String(advanceInfo(c).need+surplus);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 for(const action of Object.values(c.optimization.automation.actions))action.enabled=false;
 setAutomationAction(c,'AUTO-02',true,{minChance:100,minGrade:1},T);
 configureAutomation(c,{enabled:true,offline,strategy:'custom',weights:{cultivation:100,combat:0,equipment:0,companions:0,reserve:0},budget:{periodLimit:'100000',reserveStones:'0',reservePercent:0,protectBreakthrough:false,itemLimit:999}},T);
 c.extension={preserved:['qi-reserve',15]};
 return readSave(c);
}
function schedulerComparable(c){
 const out=structuredClone(c),action=out.optimization.automation.actions['AUTO-02'];
 // Only the requested action's enabled flag and explanatory status differ
 // from an idle control. Every other saved field remains part of equality.
 action.enabled=false;action.reason='same idle comparison';return out;
}
function blockedLikeIdle(c,offline=false){
 const before=structuredClone(c),idle=structuredClone(c);idle.optimization.automation.actions['AUTO-02'].enabled=false;
 const result=runAutomation(c,T,offline,hooks);runAutomation(idle,T,offline,hooks);
 assert.equal(result.executed,0);assert.equal(c.optimization.automation.actions['AUTO-02'].reason,reserveReason);
 assert.deepEqual(schedulerComparable(c),schedulerComparable(idle));
 for(const key of ['qi','stones','inventory','rng','stage','realmLevel','failures','logs'])assert.deepEqual(c[key],before[key],key);
 assert.deepEqual(readSave(c),c);return c;
}
function memorySlot(initial){
 let c=readSave(initial),writes=0,failAt=Infinity;
 return {get c(){return c},get writes(){return writes},failAt:n=>{failAt=n},
  edit:async(id,change)=>{assert.equal(id,c.id);if(++writes===failAt)throw Error('Synthetic writer interruption');const draft=readSave(c),value=change(draft);c=readSave(draft);return {c,value,revision:writes}},
  reload:()=>{const raw=JSON.parse(JSON.stringify(c));c=previewImport({current:raw,backup:raw,revision:writes}).character;return c}};
}

test('AUTO-02 preview honours the existing milli-Qi reserve and is pure',()=>{
 const c=make(),before=structuredClone(c),info=advanceInfo(c);
 assert.equal(info.need,85732405n);assert.equal(BigInt(c.qi)-info.need,500n);assert.equal(c.breakPlan.qiReserve,600);
 assert.equal(autoPermitted(c,info),false);
 const view=previewAutomationAction(c,'AUTO-02',null,T,hooks);
 assert.equal(view.ready,false);assert.equal(view.reason,reserveReason);assert.deepEqual(c,before);
});
for(const offline of [false,true])test('canonical AUTO-02 refuses below-reserve spending with the full idle state intact: '+(offline?'offline':'online'),()=>{
 blockedLikeIdle(make(),offline);
});
for(const [label,reserve,surplus] of [['exact boundary',600,600n],['explicit zero',0,0n],['absent legacy field',null,0n]])test('AUTO-02 preserves gate costs and accepts '+label,()=>{
 const c=make({reserve,surplus}),before=structuredClone(c),info=advanceInfo(c),preview=previewAutomationAction(c,'AUTO-02',null,T,hooks);
 assert.equal(preview.ready,true);assert.deepEqual(c,before);
 assert.equal(runAutomation(c,T,false,hooks).executed,1);
 assert.equal(c.realmLevel,before.realmLevel+1);assert.equal(c.qi,String(surplus));
 assert.equal(BigInt(c.stones),BigInt(before.stones)-BigInt(info.cost));assert.equal(c.rng,before.rng);
 assert.equal(c.optimization.automation.actions['AUTO-02'].count,1);assert.equal(c.optimization.automation.ledger.counts['AUTO-02'],1);
 assert.deepEqual(readSave(c),c);
});
test('large valid reserve is compared as BigInt without rounding the boundary',()=>{
 const reserve=Number.MAX_SAFE_INTEGER;
 blockedLikeIdle(make({reserve,surplus:BigInt(reserve)-1n}));
 const c=make({reserve,surplus:BigInt(reserve)});
 assert.equal(previewAutomationAction(c,'AUTO-02',null,T,hooks).ready,true);
 assert.equal(runAutomation(c,T,false,hooks).executed,1);assert.equal(c.qi,String(reserve));assert.deepEqual(readSave(c),c);
});
for(const [stage,level] of [[0,0],[1,1]])test('material-only novice gate keeps its existing no-Qi exemption: '+stage+'/'+level,()=>{
 const c=make({stage,level,reserve:Number.MAX_SAFE_INTEGER});c.qi='0';
 // Legacy novice herb/mat01 stock is ungraded in the actual catalog.
 for(const {id,count} of advanceInfo(c).materials)give(c,id,count);
 readSave(c);const before=structuredClone(c),info=advanceInfo(c);assert.equal(info.novice,true);assert.equal(info.ready,true);
 assert.equal(autoPermitted(c,info),true);assert.equal(previewAutomationAction(c,'AUTO-02',null,T,hooks).ready,true);
 assert.equal(runAutomation(c,T,false,hooks).executed,1);assert.equal(c.qi,'0');assert.equal(c.stones,before.stones);assert.equal(c.rng,before.rng);
 for(const {id,count} of info.materials)assert.equal(c.inventory[id],before.inventory[id]-count);
 assert.equal(c.realmLevel,level+1);assert.deepEqual(readSave(c),c);
});
test('a major gate cannot roll or debit its selected pill while the full-gate Qi reserve is short',()=>{
 const c=make({stage:8,level:60});c.dao.ascension={completed:[2],active:null,finalComplete:false};
 c.rng=1960;const info=advanceInfo(c);give(c,info.id,1,3);c.optimization.automation.actions['AUTO-02'].options={minChance:0,minGrade:3};
 readSave(c);assert.equal(advanceInfo(c,3).ready,true);assert(advanceInfo(c,3).chance<100);
 blockedLikeIdle(c);
});
test('manual breakthrough still spends the canonical quote regardless of the AUTO reserve',()=>{
 const c=make(),before=structuredClone(c),info=advanceInfo(c);
 assert.equal(breakthrough(c,T),true);assert.equal(c.realmLevel,before.realmLevel+1);assert.equal(c.qi,'500');
 assert.equal(BigInt(c.stones),BigInt(before.stones)-BigInt(info.cost));assert.equal(c.rng,before.rng);assert.deepEqual(readSave(c),c);
});
test('AUTO-02 keeps its own chance/grade options and the existing offline opt-in',()=>{
 const c=make({stage:8,level:60,surplus:600n});c.dao.ascension={completed:[2],active:null,finalComplete:false};
 give(c,advanceInfo(c).id,1,3);c.optimization.automation.actions['AUTO-02'].options={minChance:100,minGrade:3};readSave(c);
 assert.equal(previewAutomationAction(c,'AUTO-02',null,T,hooks).reason,'Chưa đạt cơ hội đã chọn');
 c.optimization.automation.actions['AUTO-02'].options={minChance:0,minGrade:4};
 assert.equal(previewAutomationAction(c,'AUTO-02',null,T,hooks).reason,'Chưa đủ điều kiện đột phá');
 const optedOut=make({surplus:600n,offline:false}),before=structuredClone(optedOut);
 assert.deepEqual(runAutomation(optedOut,T,true,hooks),{ran:false,executed:0});assert.deepEqual(optedOut,before);
});
test('blocked AUTO resumes after surplus arrives, survives pure import/reload, and the same scheduler instant is a no-op',()=>{
 let c=blockedLikeIdle(make());const raw=JSON.parse(JSON.stringify(c)),envelope={current:raw,backup:raw,revision:7},copy=structuredClone(envelope);
 c=previewImport(envelope).character;assert.deepEqual(envelope,copy);assert.deepEqual(c,raw);
 c.qi=String(BigInt(c.qi)+100n);readSave(c);assert.equal(runAutomation(c,T+5000,false,hooks).executed,1);assert.equal(c.qi,'600');
 const after=structuredClone(c);assert.deepEqual(runAutomation(c,T+5000,false,hooks),{ran:false,executed:0});assert.deepEqual(c,after);
 assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
});
test('actual multi-slice settlement keeps the reserve across interrupted resume, reload and replay',async()=>{
 const initial=make(),control=memorySlot(initial),resumed=memorySlot(initial),end=T+360000;
 resumed.failAt(2);await assert.rejects(()=>settleSlot(resumed.edit,initial.id,end,true),/Synthetic writer interruption/);
 assert.equal(resumed.c.lastAt,T+300000);assert.equal(resumed.c.qi,initial.qi);assert.equal(resumed.c.realmLevel,initial.realmLevel);
 resumed.reload();resumed.failAt(Infinity);await settleSlot(resumed.edit,initial.id,end,true);await settleSlot(control.edit,initial.id,end,true);
 assert.deepEqual(resumed.c,control.c);assert.equal(resumed.c.qi,initial.qi);assert.equal(resumed.c.stones,initial.stones);assert.equal(resumed.c.rng,initial.rng);
 assert.equal(resumed.c.optimization.automation.actions['AUTO-02'].count,0);
 const before=structuredClone(resumed.c);await settleSlot(resumed.edit,initial.id,end,true);assert.deepEqual(resumed.c,before);
});
