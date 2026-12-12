import {asR22} from './helpers/r22-version.js';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {gunzipSync} from 'node:zlib';
import {advance} from '../dist/game/engine.js';import {readSave,previewImport} from '../dist/game/storage.js';
import {finishGather} from '../dist/game/trades/land.js';import {give,take} from '../dist/game/trades/state.js';
import {runAutomation,previewAutomationAction} from '../dist/game/optimization/automation.js';
import {startWorkflow} from '../dist/game/pham-gioi/workflows.js';
import {AUTO11_STACK_CAP,auto11GatherFixture,auto11Gameplay,auto11IdleComparable,AUTO11_NORMAL_CASES,auto11NormalFixture} from './helpers/auto11-gather-capacity-fixture.js';
const normalBefore=JSON.parse(gunzipSync(fs.readFileSync(new URL('./fixtures/auto11-gather-normal-before.json.gz',import.meta.url))));

test('AUTO11 pure quote refuses a real completed gather whose rare output cannot fit',()=>{
 const {c,item,rareItem,started}=auto11GatherFixture(),before=structuredClone(c),manual=structuredClone(c);
 assert.equal(c.trades.mine.left,0);assert(c.trades.mine.rare&&rareItem);assert.equal(c.inventory[rareItem],AUTO11_STACK_CAP);assert((c.inventory[item]||0)+started.quantity<=AUTO11_STACK_CAP);
 finishGather(manual);assert.deepEqual(manual,before,'Canonical finishGather holds both outputs atomically.');
 const quote=previewAutomationAction(c,'AUTO-11',{},c.lastAt);assert.equal(quote.ready,false);assert.equal(quote.reason,'Túi vật phẩm đã đầy');assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
});
for(const offline of [false,true])test('blocked rare capacity does not execute, charge or journal and retains whole idle-equivalent state '+offline,()=>{
 const {c}=auto11GatherFixture({offline}),idle=structuredClone(c),before=structuredClone(c),now=c.lastAt;idle.optimization.automation.actions['AUTO-11'].enabled=false;
 const result=runAutomation(c,now,offline),idleResult=runAutomation(idle,now,offline);assert.equal(result.executed,0);assert.equal(idleResult.executed,0);
 assert.equal(c.optimization.automation.actions['AUTO-11'].reason,'Túi vật phẩm đã đầy');assert.equal(c.optimization.automation.actions['AUTO-11'].count,0);assert.equal(c.optimization.automation.actions['AUTO-11'].lastAt,0);
 assert.deepEqual(c.optimization.automation.ledger.counts,{});assert.deepEqual(c.optimization.journal,before.optimization.journal);assert.deepEqual(c.optimization.automation.budget,before.optimization.automation.budget);
 assert.deepEqual(auto11IdleComparable(c),auto11IdleComparable(idle),'Only explicit action enable/reason are normalized; clocks, all counters, RNG, timers, resource reserves and the entire character remain compared.');
 const saved=readSave(JSON.parse(JSON.stringify(c))),once=structuredClone(saved);assert.equal(runAutomation(saved,now,offline).ran,false);assert.equal(runAutomation(saved,now-1,offline).ran,false);assert.deepEqual(saved,once);
});
for(const offline of [false,true])test('freeing one rare slot retries the same pending gather once with canonical output and preserved reserves '+offline,()=>{
 const {c,item,rareItem}=auto11GatherFixture({offline}),pending=structuredClone(c.trades.mine),start=c.lastAt;
 assert.equal(runAutomation(c,start,offline).executed,0);const availableAt=c.optimization.automation.nextAt;take(c,rareItem,1);const freed=readSave(JSON.parse(JSON.stringify(c)));assert.deepEqual(freed.trades.mine,pending);
 // This directly invokes the canonical scheduler boundary. It is not a claim
 // that engine elapsed settlement waits for AUTO instead of finishGather.
 freed.lastAt=availableAt;const manual=structuredClone(freed),before=structuredClone(freed);finishGather(manual);
 assert.equal(previewAutomationAction(freed,'AUTO-11',{},availableAt).ready,true);assert.equal(runAutomation(freed,availableAt,offline).executed,1);
 assert.deepEqual(auto11Gameplay(freed),auto11Gameplay(manual));assert.equal(freed.trades.mine,null);assert.equal(freed.inventory[rareItem],AUTO11_STACK_CAP);assert.equal((freed.inventory[item]||0)-(before.inventory[item]||0),pending.quantity);
 assert.equal(freed.optimization.automation.actions['AUTO-11'].count,1);assert.equal(freed.optimization.automation.ledger.counts['AUTO-11'],1);assert.equal(freed.optimization.automation.ledger.spent,'0');assert.deepEqual(freed.optimization.automation.ledger.items,{});assert.deepEqual(freed.optimization.automation.budget,before.optimization.automation.budget);
 assert.equal(freed.optimization.journal.serial,before.optimization.journal.serial+1);assert.equal(freed.rng,before.rng);assert.equal(freed.trades.serial,before.trades.serial);assert.deepEqual(freed.trades.nodes,before.trades.nodes);assert.deepEqual(readSave(freed),freed);assert.deepEqual(previewImport(JSON.stringify(freed)).character,freed);
 const once=structuredClone(freed);assert.equal(runAutomation(freed,availableAt,offline).ran,false);assert.deepEqual(freed,once);
});
for(const untilKind of ['actions','inventory'])test('a blocked harvest cannot finish or exhaust a real one-action workflow: '+untilKind,()=>{
 for(const offline of [false,true]){
  const {c,item,rareItem}=auto11GatherFixture({offline}),pending=structuredClone(c.trades.mine),now=c.lastAt;
  const until=untilKind==='actions'?{kind:'actions',target:1}:{kind:'inventory',item,target:(c.inventory[item]||0)+pending.quantity};
  startWorkflow(c,{name:'Nhận mẻ thu thập',offline:true,finish:'pause',steps:[{id:'harvest',action:'AUTO-11',until,maxRuns:1}]},now);assert.deepEqual(readSave(c),c);
  assert.equal(runAutomation(c,now,offline).executed,0);const plan=c.phamGioi.workflows.active;assert.equal(plan.status,'running');assert.equal(plan.steps[0].runs,0);assert.equal(plan.steps[0].blockedCount,1);assert.equal(c.optimization.automation.enabled,true);assert.equal(c.phamGioi.workflows.history.length,0);assert.deepEqual(c.trades.mine,pending);
  const next=c.optimization.automation.nextAt;take(c,rareItem,1);c.lastAt=next;assert.deepEqual(readSave(c),c);assert.equal(runAutomation(c,next,offline).executed,1);
  const finished=c.phamGioi.workflows.active;assert.equal(finished.status,'done');assert.equal(finished.steps[0].runs,1);assert.equal(c.optimization.automation.enabled,false);assert.equal(c.trades.mine,null);assert.equal(c.inventory[rareItem],AUTO11_STACK_CAP);assert.equal(c.phamGioi.workflows.history.length,1);assert.deepEqual(readSave(c),c);
  const once=structuredClone(c);assert.equal(runAutomation(c,next+5000,offline).ran,false);assert.deepEqual(c,once);
 }
});
for(const kind of AUTO11_NORMAL_CASES)test('whole existing canonical scheduler control remains byte-equivalent: '+kind,()=>{
 assert.equal(normalBefore.sourceSha,'935d38f8d66cffc48350d21699ec318f304dde7d');const prior=normalBefore.cases.find(x=>x.kind===kind),{c,item,rareItem}=auto11NormalFixture(kind);assert.equal(item,prior.item);assert.equal(rareItem,prior.rareItem);assert.deepEqual(asR22(c),prior.before);
 assert.deepEqual(previewAutomationAction(c,'AUTO-11',{},c.lastAt),prior.preview);assert.deepEqual(runAutomation(c,c.lastAt,false),prior.result);assert.deepEqual(asR22(c),prior.after);assert.deepEqual(readSave(c),c);
});
test('actual elapsed online/offline engine holds the completed rare output without phantom scheduler activity',()=>{
 for(const offline of [false,true]){
  const {c,item,rareItem}=auto11GatherFixture({offline}),idle=structuredClone(c),pending=structuredClone(c.trades.mine),now=c.lastAt;idle.optimization.automation.actions['AUTO-11'].enabled=false;
  advance(c,now+10000,offline);advance(idle,now+10000,offline);assert.deepEqual(readSave(c),c);assert.deepEqual(c.trades.mine,pending);assert.equal(c.optimization.automation.actions['AUTO-11'].count,0);assert.deepEqual(c.optimization.automation.ledger.counts,{});assert.deepEqual(auto11IdleComparable(c),auto11IdleComparable(idle));
  take(c,rareItem,1);take(idle,rareItem,1);advance(c,now+11000,offline);advance(idle,now+11000,offline);assert.equal(c.trades.mine,null);assert.equal(c.inventory[rareItem],AUTO11_STACK_CAP);assert.equal(c.inventory[item],pending.quantity);assert.equal(c.trades.counts.gather,1);assert.equal(c.trades.counts.treasure,1);assert.equal(c.optimization.automation.actions['AUTO-11'].count,0);assert.deepEqual(auto11IdleComparable(c),auto11IdleComparable(idle));assert.deepEqual(readSave(c),c);
 }
});
test('incomplete gather remains blocked by existing activity rules and preview never advances its timer',()=>{
 const {c}=auto11GatherFixture({advanceToEnd:false}),before=structuredClone(c);assert(c.trades.mine.left>0);const preview=previewAutomationAction(c,'AUTO-11',{},c.lastAt);assert.equal(preview.ready,false);assert.equal(preview.reason,'Chờ kết thúc hoạt động chính');assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
});
test('capacity uses total stock across every legal quality and preserves protected lots and pill marks',()=>{
 for(const grade of [0,1,2,3,4,5]){
  const {c,item,rareItem}=auto11GatherFixture();take(c,rareItem,AUTO11_STACK_CAP);give(c,rareItem,AUTO11_STACK_CAP,grade);give(c,item,2,5);give(c,'hpPill',2,4,8);c.journey.locked.hpPill=true;c.trades.favorite.hpPill=true;
  assert.deepEqual(readSave(c),c);const blocked=structuredClone(c);assert.equal(runAutomation(c,c.lastAt,false).executed,0);assert.deepEqual(auto11Gameplay(c),auto11Gameplay(blocked));
  take(c,rareItem,1);const next=c.optimization.automation.nextAt;c.lastAt=next;const expected=structuredClone(c);finishGather(expected);assert.equal(runAutomation(c,next,false).executed,1);
  assert.deepEqual(auto11Gameplay(c),auto11Gameplay(expected));assert.equal(c.inventory[rareItem],AUTO11_STACK_CAP);assert.deepEqual(c.trades.qualities[rareItem],{[grade]:AUTO11_STACK_CAP-1});assert.deepEqual(c.trades.qualities[item],{5:2});assert.deepEqual(c.trades.marks.hpPill,{4:{8:2}});assert.equal(c.journey.locked.hpPill,true);assert.equal(c.trades.favorite.hpPill,true);assert.deepEqual(readSave(c),c);
 }
});
test('existing save boundaries retain accepted legacy stock and reject invalid mine outputs, nonfinite stock and qualities without rewriting input',()=>{
 const {c,rareItem}=auto11GatherFixture();
 // The save reader accepts this pre-existing stock even though canonical give
 // cannot add to it. The selector must hold it, not clamp or migrate the save.
 const legacy=structuredClone(c);legacy.inventory[rareItem]=AUTO11_STACK_CAP+1;assert.deepEqual(readSave(legacy),legacy);assert.deepEqual(previewImport(JSON.stringify(legacy)).character,legacy);const retained=structuredClone(legacy);assert.equal(runAutomation(legacy,legacy.lastAt,false).executed,0);assert.deepEqual(auto11Gameplay(legacy),auto11Gameplay(retained));
 for(const damage of [v=>v.trades.mine.rareItem='missing_treasure',v=>v.trades.mine.rareItem=v.trades.mine.id,v=>v.trades.mine.quantity=0,v=>v.trades.mine.quantity=6,v=>v.trades.mine.rare='true',v=>v.inventory[rareItem]=NaN,v=>v.trades.qualities[rareItem]={6:1},v=>v.trades.qualities[rareItem]={4:AUTO11_STACK_CAP,5:1}]){
  const bad=structuredClone(c);damage(bad);const before=structuredClone(bad);assert.throws(()=>readSave(bad));assert.deepEqual(bad,before);assert.throws(()=>previewImport(JSON.stringify(bad)));assert.deepEqual(bad,before);
 }
});
