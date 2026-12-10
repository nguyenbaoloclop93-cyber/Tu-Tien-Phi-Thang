import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {GEAR,EQUIP_SLOTS} from '../dist/game/items.js';
import {makeGear,equip,upgradeInfo} from '../dist/game/equipment.js';
import {configureMasterOps,executeMasterAction,previewMasterAction,runQuickUpgrade,validMasterOps} from '../dist/game/master/actions.js';

// Synthetic upgrade stress fixture. This is separate from the natural-resource economy simulation.
function player(allSlots=false){
 const c=createCharacter({name:'Action review',avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'action-review'},1740000000000);
 c.stage=40;c.realmLevel=60;c.stones='999999999';c.inventory.mat01=1000000;
 for(const [slot,spec] of Object.entries(EQUIP_SLOTS)){
  const base=Object.values(GEAR).filter(g=>g.slot===spec.slot).at(-1),g=makeGear(c,base.id,0,'Synthetic test fixture',c.lastAt);
  equip(c,g.uid,false,slot);if(!allSlots)break;
 }
 configureMasterOps(c,{maxSpend:'100000000',maxSteps:100});return c;
}

test('import rejects forged quick-upgrade reports and resource receipts',()=>{
 const c=player();runQuickUpgrade(c,{transactionId:'validated-report',expectedRevision:c.masterOps.revision,maxSteps:1,group:'equipment'});
 assert(validMasterOps(c));readSave(c);
 for(const corrupt of [
  s=>{s.lastRun.spent='-1'},
  s=>{s.lastRun.attempts=999999},
  s=>{s.runs.push(structuredClone(s.runs[0]))},
  s=>{s.receipts[0].result.cost.items.unknown_material=1},
  s=>{s.receipts[0].revision=s.revision+1}
 ]){
  const bad=structuredClone(c);corrupt(bad.masterOps);
  assert.equal(validMasterOps(bad),false);assert.throws(()=>readSave(bad));
 }
});

test('100-step quick batch remains idempotent after its first child receipts are evicted',()=>{
 const c=player(true),request={transactionId:'hundred-steps',expectedRevision:c.masterOps.revision,maxSteps:100,budget:'100000000',group:'equipment'};
 const result=runQuickUpgrade(c,request);assert.equal(result.attempts,100);assert.equal(c.masterOps.receipts.length,64);
 assert(!c.masterOps.receipts.some(r=>r.id==='hundred-steps/0'),'reproduces the old child receipt eviction condition');
 const before=structuredClone(c),replay=runQuickUpgrade(c,request);assert.equal(replay.replayed,true);assert.equal(replay.spent,result.spent);assert.deepEqual(c,before);
 assert.throws(()=>runQuickUpgrade(c,{...request,budget:'1'}),/cấu hình khác/);assert.deepEqual(c,before);
 for(let n=0;n<65;n++)runQuickUpgrade(c,{transactionId:'cancelled-'+n,expectedRevision:c.masterOps.revision,maxSteps:1,budget:'0',shouldCancel:()=>true});
 assert(!c.masterOps.runs.some(r=>r.id===request.transactionId));const evicted=structuredClone(c);
 assert.throws(()=>runQuickUpgrade(c,request),/Dữ liệu đã thay đổi/);assert.deepEqual(c,evicted);assert(validMasterOps(c));
});

test('single action IDs reject a different target or operation without altering state',()=>{
 const c=player(),targetId=c.journey.gear[0].uid,request={actionId:'gear.enhance',targetId};
 const options={transactionId:'single',expectedRevision:c.masterOps.revision,budget:'100000000'};
 assert(executeMasterAction(c,request,options).ok);const before=structuredClone(c);
 assert.equal(executeMasterAction(c,{actionId:'gear.refine',targetId},options).reason,'TRANSACTION_COLLISION');assert.deepEqual(c,before);
 assert.equal(executeMasterAction(c,request,options).replayed,true);assert.deepEqual(c,before);
});

test('starred stacks, item reserves and stone reserves are enforced before an upgrade commits',()=>{
 const c=player(),g=c.journey.gear[0],r={actionId:'gear.enhance',targetId:g.uid};
 c.journey.bagStars={mat01:true};let before=structuredClone(c);
 assert.equal(previewMasterAction(c,r,{mode:'quick'}).ok,false);assert.deepEqual(c,before);
 c.journey.bagStars={};configureMasterOps(c,{itemReserve:1000000});before=structuredClone(c);
 assert.equal(executeMasterAction(c,r,{transactionId:'reserved-items',expectedRevision:c.masterOps.revision,mode:'quick'}).ok,false);assert.deepEqual(c,before);
 const cost=upgradeInfo(c,g).stones;configureMasterOps(c,{itemReserve:0,stoneReserve:String(BigInt(c.stones)-BigInt(cost)+1n)});before=structuredClone(c);
 assert.equal(executeMasterAction(c,r,{transactionId:'reserved-stones',expectedRevision:c.masterOps.revision,mode:'quick'}).ok,false);assert.deepEqual(c,before);
});

test('quick runner refuses reentry and cancellation spends no resources',()=>{
 const c=player(),money=c.stones,inventory=structuredClone(c.inventory),gear=structuredClone(c.journey.gear);
 let reentry=false;
 const report=runQuickUpgrade(c,{transactionId:'outer',expectedRevision:c.masterOps.revision,shouldCancel:()=>{
  assert.throws(()=>runQuickUpgrade(c,{transactionId:'nested',expectedRevision:c.masterOps.revision}),/đang chạy/);reentry=true;return true;
 }});
 assert(reentry);assert.equal(report.attempts,0);assert.equal(report.spent,'0');assert.equal(c.stones,money);assert.deepEqual(c.inventory,inventory);assert.deepEqual(c.journey.gear,gear);
 const before=structuredClone(c);assert.throws(()=>runQuickUpgrade(c,{transactionId:'missing-revision'}),/Dữ liệu đã thay đổi/);assert.deepEqual(c,before);
});
