import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,advanceInfo,breakthrough,setTraining,stats} from '../dist/game/engine.js';
import {configureAutomation} from '../dist/game/optimization/state.js';
import {runAutomation} from '../dist/game/optimization/automation.js';
import {makeWorkflow,startWorkflow,workflowFromTemplate,controlWorkflow,validateWorkflows} from '../dist/game/pham-gioi/workflows.js';
import {workflowPolicy,scheduleAllows,observeWorkflowProgress,rankWorkflowSteps,guardWorkflowSamples,quarantineWorkflowSamples} from '../dist/game/pham-gioi/workflow-policy.js';
import {simulateWorkflowPlan,compareWorkflowPlans} from '../dist/game/pham-gioi/workflow-simulation.js';
import {readSave} from '../dist/game/storage.js';
import {retreat} from '../dist/game/combat.js';
import {settleSlot} from '../dist/game/settle.js';
import {performSystem} from '../dist/game/systems.js';
import {configureProductionGoals,saveDaoPlan,controlDaoPlan} from '../dist/game/pham-gioi/resources.js';
const T=Date.UTC(2026,11,7,1,0),hooks={advanceInfo,breakthrough,setTraining,stats};
function make(){const c=createCharacter({name:'Policy QA',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'policy-r3'},T);c.stones='10000';configureAutomation(c,{strategy:'custom',weights:{cultivation:0,combat:100,equipment:0,companions:0,reserve:0},budget:{periodLimit:'10000',reservePercent:0,reserveStones:'0',protectBreakthrough:false,itemLimit:999}},T);return c;}
test('Vietnam schedule honors days, overnight previous-day ownership and end exclusion',()=>{
 const p=workflowPolicy({schedule:{days:[1],start:22*60,end:6*60}});
 assert.equal(scheduleAllows(p,Date.UTC(2026,11,7,15)),true);
 assert.equal(scheduleAllows(p,Date.UTC(2026,11,7,22,59)),true);
 assert.equal(scheduleAllows(p,Date.UTC(2026,11,7,23)),false);
 assert.equal(scheduleAllows(p,Date.UTC(2026,11,8,15)),false);
 assert.throws(()=>workflowPolicy({schedule:{days:[],start:1,end:2}}));
});
test('outside schedule cannot dispatch paid tasks, offline uses same local schedule',()=>{
 const c=make(),p=workflowFromTemplate(c,'supplies',{target:10,offline:true});p.policy=workflowPolicy({schedule:{days:[1],start:9*60,end:10*60}});startWorkflow(c,p,T);
 advance(c,T+30000,true);assert.equal(c.inventory.hpPill||0,0);assert.equal(c.stones,'10000');assert.match(c.phamGioi.workflows.active.reason,/khung giờ/);
});
test('fallback waits blocked boundaries, uses authorized action once and never bypasses budget',()=>{
 const c=make();c.stones='0';c.training=false;
 const p=workflowFromTemplate(c,'supplies',{target:3});p.steps[0].fallback={action:'AUTO-01',options:{mode:c.dao.foundationMode},afterBlocked:2,maxRuns:1};
 startWorkflow(c,p,T);runAutomation(c,T,false,hooks);runAutomation(c,T+5000,false,hooks);assert.equal(c.training,false);
 runAutomation(c,T+10000,false,hooks);assert.equal(c.training,true);assert.equal(c.stones,'0');assert.equal(c.inventory.hpPill||0,0);
 const s=c.phamGioi.workflows.active.steps[0];assert.equal(s.runs,0);assert.equal(s.fallbackRuns,1);assert.equal(c.phamGioi.workflows.active.report.fallbacks,1);
 const loaded=readSave(JSON.parse(JSON.stringify(c)));runAutomation(loaded,T+15000,false,hooks);assert.equal(loaded.phamGioi.workflows.active.steps[0].fallbackRuns,1);
});
test('fallback configuration rejects arbitrary commands, unbounded repeats and invalid options',()=>{
 const c=make(),before=structuredClone(c);for(const f of [{action:'eval',maxRuns:1},{action:'AUTO-24',maxRuns:101},{action:'AUTO-24',options:{allowlist:['missing']}}])assert.throws(()=>startWorkflow(c,{steps:[{action:'AUTO-11',fallback:f}]},T));assert.deepEqual(c,before);
});
test('plan reports real immediate cash cost and resumed observation excludes paused time',()=>{
 const c=make(),p=workflowFromTemplate(c,'supplies',{target:30});startWorkflow(c,p,T);advance(c,T+10000);
 const r=c.phamGioi.workflows.active.report;assert.equal(r.stonesNet,String(BigInt(c.stones)-10000n));assert.equal(r.actions,3);assert.equal(r.observedMs,10000);
 controlWorkflow(c,'pause',T+10000);const old=r.observedMs;controlWorkflow(c,'resume',T+100000);advance(c,T+105000);assert.equal(c.phamGioi.workflows.active.report.observedMs,old+5000);
 assert.equal(validateWorkflows(c),true);assert.deepEqual(readSave(c),c);
});
test('starting a battle does not count as loss; only completed nonwins trip risk stop',()=>{
 const c=make();startWorkflow(c,{steps:[{action:'AUTO-08',until:{kind:'wins',target:100}}],policy:workflowPolicy({performance:{enabled:true,maxLosses:1}})},T);
 runAutomation(c,T,false,hooks);assert.ok(c.battle);observeWorkflowProgress(c,T+1);assert.equal(c.phamGioi.workflows.active.report.losses,0);
});
test('needs priority chooses ready unmet work but respects the dependency graph',()=>{
 const c=make();startWorkflow(c,{policy:workflowPolicy({priority:'needs'}),steps:[{id:'busy',action:'AUTO-10',priority:100},{id:'buy',action:'AUTO-24',options:{stock:1},priority:20},{id:'after',action:'AUTO-24',after:['busy'],priority:100}]},T);
 runAutomation(c,T,false,hooks);assert.equal(c.inventory.hpPill,1);assert.equal(c.phamGioi.workflows.active.steps[2].runs,0);
});
test('performance selection requires measured windows, minimum actions, dwell and explicit margin',()=>{
 const c=make();startWorkflow(c,{policy:workflowPolicy({performance:{enabled:true,minimumMs:30000,dwellMs:60000}}),steps:[{id:'a',action:'AUTO-08',until:{kind:'wins',target:100}},{id:'b',action:'AUTO-08',until:{kind:'wins',target:100}}]},T);
 const p=c.phamGioi.workflows.active;p.report.samples.rows={a:{ms:60000,actions:4,blocked:0,stonesNet:'10',wins:4,losses:0},b:{ms:60000,actions:4,blocked:0,stonesNet:'11',wins:4,losses:0}};p.measure.selected='a';p.measure.switchedAt=T;
 const rank=now=>rankWorkflowSteps(c,p,p.steps,now,()=>({current:0,target:100}),()=>({ready:true}))[0].id;
 assert.equal(rank(T+70000),'a');p.report.samples.rows.b.stonesNet='20';assert.equal(rank(T+30000),'a');assert.equal(rank(T+70000),'b');
});
test('whole-engine simulations are repeatable and never mutate live state or RNG',()=>{
 const c=make(),before=structuredClone(c),p=workflowFromTemplate(c,'supplies',{target:3});
 const a=simulateWorkflowPlan(c,p,{horizonMs:15000,trials:2}),b=simulateWorkflowPlan(c,p,{horizonMs:15000,trials:2});assert.deepEqual(a,b);assert.deepEqual(c,before);assert.equal(a.completed,2);assert.equal(a.rows[0].actions,3);assert.ok(BigInt(a.rows[0].stonesNet)<0n);
});
test('two plans compare same horizon and budget; insufficient funds remains a blocker',()=>{
 const c=make();c.stones='0';const p=workflowFromTemplate(c,'supplies',{target:3}),q=workflowFromTemplate(c,'preparation',{target:60});const result=compareWorkflowPlans(c,[p,q],{horizonMs:15000,trials:1});assert.equal(result.results.length,2);assert.equal(result.results[0].completed,0);assert.equal(result.results[0].rows[0].stonesNet,'0');assert.equal(result.results[1].horizonMs,15000);assert.throws(()=>simulateWorkflowPlan(c,p,{trials:100}));
});
function measuredPlan(c,{actions=['AUTO-08','AUTO-08'],maxRuns=[100,100],untils=[{kind:'wins',target:100},{kind:'wins',target:100}]}={}){
 startWorkflow(c,{offline:true,policy:workflowPolicy({performance:{enabled:true,minimumMs:30000,dwellMs:30000}}),steps:[{id:'a',action:actions[0],priority:100,maxRuns:maxRuns[0],until:untils[0]},{id:'b',action:actions[1],priority:30,maxRuns:maxRuns[1],until:untils[1]}]},T);
 const p=c.phamGioi.workflows.active;p.report.samples.rows={a:{ms:60000,actions:4,blocked:0,stonesNet:'10',wins:4,losses:0},b:{ms:60000,actions:4,blocked:0,stonesNet:'30',wins:4,losses:0}};p.measure.selected='b';p.measure.switchedAt=T-60000;return p;
}
test('lower priority battle B retains receipt ownership when another candidate is blocked',()=>{
 const c=make(),p=measuredPlan(c);runAutomation(c,T,false,hooks);const receipt=c.battle.receipt;
 assert.equal(p.measure.owner.step,'b');assert.equal(p.measure.owner.receipt,receipt);assert.equal(p.measure.step,'b');
 runAutomation(c,T+5000,false,hooks);assert.equal(p.measure.owner.receipt,receipt);assert.equal(p.measure.step,'b');assert.equal(p.steps[0].runs,0);
 retreat(c,T+6000);observeWorkflowProgress(c,T+6000);assert.equal(p.report.steps.b.losses,1);assert.equal(p.report.steps.a?.losses||0,0);assert.equal(p.measure.owner,null);readSave(c);
});
test('real engine assigns the first completed battle result to its selected receipt owner',()=>{
 const c=make();c.hp=stats(c).hp;const p=measuredPlan(c);runAutomation(c,T,false,hooks);const receipt=c.battle.receipt;
 for(let i=1;i<=120&&c.journey.lastFight?.receipt!==receipt;i++)advance(c,T+i*500,false);
 assert.equal(c.journey.lastFight.receipt,receipt);const won=c.journey.lastFight.result==='win';assert.equal(p.report.steps.b.wins,Number(won));assert.equal(p.report.steps.b.losses,Number(!won));assert.equal(p.report.steps.a?.wins||0,0);assert.equal(p.report.steps.a?.losses||0,0);readSave(c);
});
test('a failed higher priority attempt never replaces the actual battle owner',()=>{
 const c=make(),p=measuredPlan(c);runAutomation(c,T,false,hooks);const receipt=c.battle.receipt;
 p.policy.performance.enabled=false;runAutomation(c,T+5000,false,hooks);
 assert.equal(p.report.steps.a.blocked,1);assert.equal(p.measure.step,'b');assert.equal(p.measure.owner.step,'b');assert.equal(p.measure.owner.receipt,receipt);
 retreat(c,T+6000);observeWorkflowProgress(c,T+6000);assert.equal(p.report.steps.b.losses,1);assert.equal(p.report.steps.a.losses,0);readSave(c);
});
test('independent production erases samples permanently while preserving historical step observations',()=>{
 const c=make(),p=measuredPlan(c);p.report.steps=structuredClone(p.report.samples.rows);const history=structuredClone(p.report.steps);
 configureProductionGoals(c,{enabled:true},T);guardWorkflowSamples(c,T);assert.deepEqual(p.report.samples.rows,{});assert.equal(p.report.samples.quarantined,true);assert.deepEqual(p.report.steps,history);
 configureProductionGoals(c,{enabled:false},T);observeWorkflowProgress(c,T+1000);assert.equal(p.report.samples.quarantined,false);assert.deepEqual(p.report.samples.rows,{});
 const ranked=rankWorkflowSteps(c,p,p.steps,T+40000,()=>({current:0,target:100}),()=>({ready:true}));assert.equal(ranked[0].id,'a');assert.deepEqual(p.report.steps,history);readSave(c);
});
test('Dao planner, sweeps and independent farms each quarantine old efficiency windows',()=>{
 for(const type of ['dao','sweep','farm']){
  const c=make(),p=measuredPlan(c);
  if(type==='dao')saveDaoPlan(c,{steps:[{op:'sectJoin',arg:'thanhVan',runs:1}],periodLimit:'0'},T);
  if(type==='sweep'){c.phamGioi.challenges={sweep:{phase:'waiting'}};}
  if(type==='farm')c.journey.farm.active=true;
  assert.ok(guardWorkflowSamples(c,T));assert.equal(p.report.samples.quarantined,true);assert.deepEqual(p.report.samples.rows,{});
  if(type==='dao')controlDaoPlan(c,'pause',T);
  if(type==='sweep')delete c.phamGioi.challenges;
  if(type==='farm')c.journey.farm.active=false;
  observeWorkflowProgress(c,T+1000);assert.deepEqual(p.report.samples.rows,{});assert.equal(p.report.samples.quarantined,false);readSave(c);
 }
});
test('manual income stays in global report and cannot be attributed to an efficiency sample',async()=>{
 const c=make();performSystem(c,'sectJoin','thanhVan',T);const p=measuredPlan(c);p.measure.step='b';p.report.steps.b={ms:0,actions:0,blocked:0,stonesNet:'0',wins:0,losses:0};let stored=c;
 const edit=async(id,fn)=>{const next=structuredClone(stored),value=fn(next);stored=readSave(next);return {value};};
 await settleSlot(edit,c.id,T,false,(v,t)=>performSystem(v,'sectTask','',t));const actual=stored.phamGioi.workflows.active;
 assert.equal(actual.report.stonesNet,'16');assert.equal(actual.report.steps.b.stonesNet,'0');assert.deepEqual(actual.report.samples.rows,{});assert.ok(actual.report.samples.epoch>=1);
});
test('parallel Dao income stays outside historical purchase costs and efficiency samples',()=>{
 const c=make();performSystem(c,'sectJoin','thanhVan',T);
 startWorkflow(c,{policy:workflowPolicy({performance:{enabled:true}}),steps:[{id:'buy',action:'AUTO-24',options:{stock:10},until:{kind:'actions',target:10}}]},T);
 saveDaoPlan(c,{steps:[{op:'sectTask',runs:1}],periodLimit:'0'},T);advance(c,T+5000,false);
 const p=c.phamGioi.workflows.active;
 assert.equal(p.report.steps.buy.stonesNet,'-20');assert.equal(p.report.stonesNet,'-4');assert.equal(c.stones,'9996');assert.ok(p.report.samples.epoch>=1);assert.equal(p.report.samples.rows.buy.stonesNet,'-10');assert.equal(p.report.samples.rows.buy.actions,1);readSave(c);
});
test('an interrupted battle tail is not reused as a fresh sample after the producer stops',()=>{
 const c=make(),p=measuredPlan(c);runAutomation(c,T,false,hooks);const receipt=c.battle.receipt;
 configureProductionGoals(c,{enabled:true},T);guardWorkflowSamples(c,T);assert.equal(p.measure.owner.sampleEligible,false);configureProductionGoals(c,{enabled:false},T);observeWorkflowProgress(c,T+1000);assert.equal(p.report.samples.quarantined,false);
 retreat(c,T+2000);observeWorkflowProgress(c,T+2000);assert.equal(c.journey.lastFight.receipt,receipt);assert.equal(p.report.steps.b.losses,1);assert.equal(p.report.samples.rows.b?.losses||0,0);assert.equal(p.report.samples.rows.b?.stonesNet||'0','0');readSave(c);
});
test('single-run training cannot starve a runnable sibling waiting for three sample actions',()=>{
 const c=make();c.training=false;
 startWorkflow(c,{policy:workflowPolicy({performance:{enabled:true,minimumMs:30000,minimumActions:3,dwellMs:30000}}),steps:[{id:'a',action:'AUTO-01',options:{mode:c.dao.foundationMode},maxRuns:1,priority:100,until:{kind:'qi',target:'999999999999999999999999'}},{id:'b',action:'AUTO-24',priority:30,options:{stock:10},until:{kind:'actions',target:10}}]},T);
 runAutomation(c,T,false,hooks);assert.equal(c.phamGioi.workflows.active.steps[0].runs,1);advance(c,T+5000,false);assert.ok(c.phamGioi.workflows.active.steps[1].runs>=1);assert.equal(c.phamGioi.workflows.active.steps[0].runs,1);readSave(c);
 const p=c.phamGioi.workflows.active,ranked=rankWorkflowSteps(c,p,p.steps,T+60000,()=>({current:0,target:100}),()=>({ready:true}));assert.equal(ranked[0].id,'b');
});
test('large signed sample rates compare through BigInt and retain dwell and margin',()=>{
 const c=make(),p=measuredPlan(c);p.measure.selected='a';p.measure.switchedAt=T;p.report.samples.rows.a.stonesNet='1'+'0'.repeat(200);p.report.samples.rows.b.stonesNet='2'+'0'.repeat(200);
 const ranked=now=>rankWorkflowSteps(c,p,p.steps,now,()=>({current:'0',target:'9'.repeat(400)}),()=>({ready:true}))[0].id;
 assert.equal(ranked(T+1000),'a');assert.equal(ranked(T+40000),'b');readSave(c);
});
test('offline opt-out clears samples and does not include skipped offline time in reporting',()=>{
 const c=make(),p=measuredPlan(c);p.offline=false;advance(c,T+60000,true);assert.equal(p.report.observedMs,0);assert.equal(p.report.samples.quarantined,true);assert.deepEqual(p.report.samples.rows,{});assert.equal(p.steps[0].runs+p.steps[1].runs,0);readSave(c);
});
test('sliced settlement excludes the uncredited offline cap gap exactly as direct advance does',async()=>{
 const c=make();c.difficulty='custom';c.custom.hours=1;
 startWorkflow(c,{offline:true,durationMs:86400000,policy:workflowPolicy({schedule:{days:[0,1,2,3,4,5,6],start:0,end:1}}),steps:[{action:'AUTO-24',options:{stock:10},until:{kind:'actions',target:10}}]},T);
 const direct=structuredClone(c);advance(direct,T+7200000,true);let stored=c;
 const edit=async(id,fn)=>{const next=structuredClone(stored),value=fn(next);stored=readSave(next);return {value};};
 await settleSlot(edit,c.id,T+7200000,true);
 assert.equal(stored.phamGioi.workflows.active.report.observedMs,3600000);assert.equal(direct.phamGioi.workflows.active.report.observedMs,3600000);assert.equal(stored.worldMs,direct.worldMs);assert.equal(stored.lastAt,direct.lastAt);assert.equal(stored.phamGioi.workflows.active.report.actions,0);
});
test('finished workflow reports are immutable when an unrelated producer later advances',()=>{
 const c=make();startWorkflow(c,workflowFromTemplate(c,'supplies',{target:1}),T);runAutomation(c,T,false,hooks);
 assert.equal(c.phamGioi.workflows.active.status,'done');const report=structuredClone(c.phamGioi.workflows.active.report),measure=structuredClone(c.phamGioi.workflows.active.measure);
 configureProductionGoals(c,{enabled:true},T);advance(c,T+5000,false);
 assert.deepEqual(c.phamGioi.workflows.active.report,report);assert.deepEqual(c.phamGioi.workflows.active.measure,measure);readSave(c);
});
test('future sample schemas reject import while historical reports remain readable without samples',()=>{
 const c=make(),p=measuredPlan(c);const legacy=structuredClone(c);delete legacy.phamGioi.workflows.active.report.samples;delete legacy.phamGioi.workflows.active.measure.owner;assert.deepEqual(readSave(legacy),legacy);observeWorkflowProgress(legacy,T);assert.deepEqual(legacy.phamGioi.workflows.active.report.samples.rows,{});
 p.report.samples.version=2;assert.equal(validateWorkflows(c),false);assert.throws(()=>readSave(c));
});
test('simulator declares the RNG it varies and preserves character seed and pending receipts',()=>{
 const c=make(),before=structuredClone(c),p=workflowFromTemplate(c,'supplies',{target:1}),q=simulateWorkflowPlan(c,p,{horizonMs:5000,trials:2});assert.deepEqual(q.randomness,{varied:'c.rng',preserved:['c.seed','existing receipts']});assert.match(q.note,/hạt giống nhân vật/);assert.deepEqual(c,before);
});
