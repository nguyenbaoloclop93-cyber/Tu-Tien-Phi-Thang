import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,advanceInfo,breakthrough,setTraining,stats} from '../dist/game/engine.js';
import {readSave,selectCopy,NewerSave} from '../dist/game/storage.js';
import {ensureOptimization,configureAutomation,setAutomationAction} from '../dist/game/optimization/state.js';
import {observeAutomation,runAutomation} from '../dist/game/optimization/automation.js';
import {makeWorkflow,workflowFromTemplate,startWorkflow,controlWorkflow,validateWorkflows,workflowView,configureStockRule,saveWorkflowTemplate,selectWorkflowStep} from '../dist/game/pham-gioi/workflows.js';
import {snapshotBreakthrough,recordBreakthroughResult} from '../dist/game/pham-gioi/cultivation-records.js';
import {ensurePhamGioi} from '../dist/game/pham-gioi/state.js';
import {OPT_VERSION} from '../dist/game/optimization/catalog.js';
import {configureResourceReserves,saveResourceGoal} from '../dist/game/pham-gioi/resources.js';

const T=1740000000000;
const make=()=>createCharacter({name:'Workflow QA',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'r3-workflow'},T);
const hooks={advanceInfo,breakthrough,setTraining,stats};
function funded(){const c=make();c.stones='10000';configureAutomation(c,{strategy:'custom',weights:{cultivation:0,combat:100,equipment:0,companions:0,reserve:0},budget:{periodLimit:'10000',reservePercent:0,reserveStones:'0',protectBreakthrough:false,itemLimit:999}},T);return c;}

test('workflow dependency validation rejects loops and input mutation',()=>{
 const c=make(),before=structuredClone(c);
 const invalid={name:'Cycle',steps:[{id:'a',action:'AUTO-11',after:['b']},{id:'b',action:'AUTO-11',after:['a']}]};
 assert.throws(()=>startWorkflow(c,invalid,T),/phụ thuộc/);assert.deepEqual(c,before);
 assert.throws(()=>makeWorkflow(c,{steps:[{action:'AUTO-24',options:{allowlist:['unknown']}}]}));
 assert.deepEqual(c,before);
});
test('automation observation never modifies live RNG, metadata, wallets or time',()=>{
 const c=make(),before=structuredClone(c),rows=observeAutomation(c,T,hooks);
 assert.equal(rows.length,24);assert.deepEqual(c,before);
 assert.ok(rows.every(x=>typeof x.ready==='boolean'&&typeof x.stones==='string'));
});
test('stock workflow executes one action per boundary and survives reload without duplicate purchase',()=>{
 const c=funded(),original=structuredClone(c.optimization.automation.actions['AUTO-24']);
 startWorkflow(c,workflowFromTemplate(c,'supplies',{item:'hpPill',target:3,offline:true}),T);
 advance(c,T+10000,false);
 assert.equal(c.inventory.hpPill,3);assert.equal(c.phamGioi.workflows.active.status,'done');
 assert.equal(c.optimization.automation.enabled,false);
 assert.deepEqual(c.optimization.automation.actions['AUTO-24'].options,original.options);
 assert.equal(c.optimization.automation.actions['AUTO-24'].enabled,original.enabled);
 assert.equal(c.phamGioi.workflows.active.steps[0].runs,3);
 const loaded=readSave(JSON.parse(JSON.stringify(c))),stones=loaded.stones;
 advance(loaded,T+10000,false);advance(loaded,T+20000,false);
 assert.equal(loaded.inventory.hpPill,3);assert.equal(loaded.stones,stones);assert.equal(validateWorkflows(loaded),true);
});
test('offline workflow opt-out waits without running other enabled spenders',()=>{
 const c=funded();setAutomationAction(c,'AUTO-24',true,{stock:99},T);
 startWorkflow(c,workflowFromTemplate(c,'supplies',{item:'hpPill',target:3,offline:false}),T);
 const stones=c.stones;advance(c,T+60000,true);
 assert.equal(c.inventory.hpPill||0,0);assert.equal(c.stones,stones);
 assert.equal(c.phamGioi.workflows.active.status,'running');
});
test('named funds and item reserves block automated spending and cannot double allocate',()=>{
 const c=funded();configureResourceReserves(c,{stones:'9999',items:{}},T);
 saveResourceGoal(c,{name:'Other goal',stones:'1000',items:{herb:1}},T);
 startWorkflow(c,workflowFromTemplate(c,'supplies',{target:3,offline:true}),T);
 advance(c,T+20000,false);
 assert.equal(c.stones,'10000');assert.equal(c.inventory.hpPill||0,0);
 assert.match(c.phamGioi.workflows.active.reason,/dự phòng/);
});
test('deadline pauses at the exact boundary without starting another purchase',()=>{
 const c=funded();startWorkflow(c,workflowFromTemplate(c,'supplies',{target:10,durationMs:5000,offline:true}),T);
 advance(c,T+5000,false);assert.equal(c.inventory.hpPill,1);
 assert.equal(c.phamGioi.workflows.active.status,'paused');assert.equal(c.optimization.automation.enabled,false);
 assert.throws(()=>controlWorkflow(c,'resume',T+5000),/thời hạn/);
});
test('step dependencies complete once and next paid action waits for next boundary',()=>{
 const c=funded();startWorkflow(c,{name:'Two purchases',offline:true,steps:[{id:'first',action:'AUTO-24',options:{allowlist:['hpPill'],stock:1,limit:10}},{id:'second',action:'AUTO-24',after:['first'],options:{allowlist:['mpPill'],stock:1,limit:10}}]},T);
 runAutomation(c,T,false,hooks);assert.equal(c.inventory.hpPill,1);assert.equal(c.inventory.mpPill||0,0);
 runAutomation(c,T,false,hooks);assert.equal(c.inventory.mpPill||0,0);
 runAutomation(c,T+5000,false,hooks);assert.equal(c.inventory.mpPill,1);assert.equal(c.phamGioi.workflows.active.status,'done');
 assert.deepEqual(readSave(c),c);
});
test('stock hysteresis waits above low threshold and refills to high after activation',()=>{
 const c=funded();c.inventory.hpPill=3;configureStockRule(c,{item:'hpPill',low:1,high:5,enabled:true});
 setAutomationAction(c,'AUTO-24',true,{allowlist:['hpPill'],stock:5,limit:20},T);configureAutomation(c,{enabled:true},T);
 runAutomation(c,T,false,hooks);assert.equal(c.inventory.hpPill,3);
 c.inventory.hpPill=1;
 for(let i=1;i<=4;i++)runAutomation(c,T+i*5000,false,hooks);
 assert.equal(c.inventory.hpPill,5);runAutomation(c,T+25000,false,hooks);assert.equal(c.inventory.hpPill,5);
 assert.equal(c.phamGioi.workflows.stockRules[0].active,false);
});
test('policy2 legacy read is exact, current policy upgrade preserves all unknown data',()=>{
 const c=make();c.optimization.version=2;c.extension={keep:['original']};
 const before=structuredClone(c),read=readSave(c);assert.deepEqual(read,before);assert.deepEqual(c,before);
 ensureOptimization(read);assert.equal(read.optimization.version,OPT_VERSION);assert.deepEqual(read.extension,c.extension);
 const again=structuredClone(read);ensureOptimization(read);assert.deepEqual(read,again);
});
test('future Pham Gioi schema blocks fallback to older backup',()=>{
 const backup=make(),current=structuredClone(backup);current.phamGioi={version:2,extra:'preserve'};
 const original=structuredClone(current);assert.throws(()=>readSave(current),NewerSave);
 assert.throws(()=>selectCopy({id:current.id,current,backup}),NewerSave);assert.deepEqual(current,original);
});
test('bounded personal library and readonly workflow views survive JSON roundtrip',()=>{
 const c=make();ensurePhamGioi(c);for(let i=0;i<8;i++)saveWorkflowTemplate(c,{name:'Plan '+i,steps:[{action:'AUTO-11'}]});
 assert.throws(()=>saveWorkflowTemplate(c,{name:'Ninth',steps:[{action:'AUTO-11'}]}),/8/);
 const before=structuredClone(c);workflowView(c,hooks);assert.deepEqual(c,before);
 assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
});

test('workflow failure budget uses cumulative observed failures even after pity counter resets',()=>{
 const c=make();c.failures=9;startWorkflow(c,{name:'Bounded breakthrough',maxFailures:3,steps:[{action:'AUTO-02',until:{kind:'realmRank',target:600}}]},T);
 assert.equal(c.phamGioi.workflows.active.failureStart,0);
 const event=success=>{const before=snapshotBreakthrough(c);c.failures=success?0:c.failures+1;recordBreakthroughResult(c,before,{success,now:T});};
 event(false);event(true);event(false);
 assert.equal(selectWorkflowStep(c,T,false,hooks).managed,true);assert.equal(c.phamGioi.workflows.active.status,'running');
 event(false);selectWorkflowStep(c,T,false,hooks);
 assert.equal(c.failures,2);assert.equal(c.phamGioi.cultivation.failures,3);assert.equal(c.phamGioi.workflows.active.status,'paused');assert.equal(c.optimization.automation.enabled,false);
 const copy=readSave(JSON.parse(JSON.stringify(c)));controlWorkflow(copy,'resume',T+1);selectWorkflowStep(copy,T+1,false,hooks);assert.equal(copy.phamGioi.workflows.active.status,'paused');
});
test('cultivation target stops training on the first scheduler boundary that meets the goal',()=>{
 const c=make();startWorkflow(c,workflowFromTemplate(c,'cultivation',{target:'1000',offline:true}),T);
 advance(c,T+15000);assert(BigInt(c.qi)>=1000n);assert.equal(c.training,false);assert.equal(c.phamGioi.workflows.active.status,'done');
 const before=c.qi;advance(c,T+60000);assert.equal(c.qi,before);
});
