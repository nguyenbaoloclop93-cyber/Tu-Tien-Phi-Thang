import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {buy} from '../dist/game/equipment.js';
import {offerList,quote} from '../dist/game/trades/market.js';
import {command} from '../dist/game/trades/commands.js';
import {createNaturalJourneyWriter} from '../qa/natural-journey-writer.mjs';
import {runNaturalMainProgression} from '../qa/natural-main-progression.mjs';

const T=Date.UTC(2026,11,11);
const fresh=seed=>createCharacter({name:'Kiểm tra writer tự nhiên',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed},T);

test('natural QA writer adopts only a validated synchronous transaction and isolates returned state',async()=>{
  const initial=fresh('natural-writer'),w=createNaturalJourneyWriter(initial),before=w.envelope();
  await assert.rejects(()=>w.edit(initial.id,c=>{buy(c,'herb',1,T);throw Error('abort after paid owner');}),/abort after paid owner/);
  assert.deepEqual(w.envelope(),before);assert.equal(w.metrics().writes,0);
  await assert.rejects(()=>w.edit(initial.id,c=>{c.hp=-1;}),/không hợp lệ/);
  await assert.rejects(()=>w.edit(initial.id,c=>{c.id='wrong-synthetic-identity';}),/identity/);
  await assert.rejects(()=>w.edit(initial.id,async c=>{await Promise.resolve();c.stones='999999';}),/synchronous/);
  await Promise.resolve();assert.deepEqual(w.envelope(),before);
  await assert.rejects(()=>w.edit(initial.id,()=>{}, {expectedRevision:1}),/Stale/);
  await assert.rejects(()=>w.edit(initial.id,()=>{}, {operationId:'not-modeled'}),/not modeled/);
  const result=await w.edit(initial.id,c=>{buy(c,'herb',1,T);return {inventory:c.inventory};},{expectedRevision:0});
  const committed=w.envelope();assert.equal(committed.revision,1);assert.deepEqual(committed.backup,before.current);
  result.c.stones='123456';result.value.inventory.herb=999;
  assert.deepEqual(w.envelope(),committed);assert.deepEqual(readSave(committed.current),committed.current);
});

test('natural driver delegates the 15-second clock boundary to the actual settleSlot owner',async()=>{
  for(const [elapsed,offline]of [[15000,false],[15001,true]]){
    const c=fresh('natural-clock-'+elapsed),w=createNaturalJourneyWriter(c);
    const result=await settleSlot(w.edit,c.id,T+elapsed,false);
    assert.equal(Boolean(result.value.harvest),offline);
    if(offline){assert.equal(result.value.harvest.elapsed,elapsed);assert.equal(result.value.harvest.ms,elapsed);}
    assert.equal(w.get().lastAt,T+elapsed);assert.equal(w.metrics().writes,1);
    assert.equal(w.metrics().realIndexedDB,false);assert.deepEqual(readSave(w.get()),w.get());
  }
});

test('natural market uses the real command receipt and revision guard with only fresh-origin funds',async()=>{
  const c=fresh('natural-market-wrapper'),w=createNaturalJourneyWriter(c);
  const good=offerList(c,'thanhVan').find(x=>quote(c,'thanhVan',x.id).cost<=Number(c.stones));
  assert(good,'Fresh origin must afford at least one real offered good');
  const q=quote(c,'thanhVan',good.id),params={id:good.id,arg:'thanhVan',n:1,day:q.day},receipt='qa-natural-test/1';
  const first=await settleSlot(w.edit,c.id,T,false,x=>command(x,'buy',params,receipt,0));
  assert.equal(first.value.result,true);assert.equal(w.get().trades.revision,1);
  assert.equal(BigInt(c.stones)-BigInt(w.get().stones),BigInt(q.cost));assert(w.get().trades.receipts.includes(receipt));
  const paid=w.get();
  const replay=await settleSlot(w.edit,c.id,T,false,x=>command(x,'buy',params,receipt,0));
  assert.equal(replay.value.result,false);assert.deepEqual(w.get(),paid);
  const before=w.envelope();
  await assert.rejects(()=>settleSlot(w.edit,c.id,T,false,x=>command(x,'buy',params,'qa-natural-test/2',0)),/đã thay đổi/);
  assert.deepEqual(w.envelope(),before);
});

test('a fresh first chapter completes through actual three-step cultivation and settlement with no provisioning',async()=>{
  const r=await runNaturalMainProgression({seed:'natural-main-01',chapters:1,maxActions:600,runtimeSourceSha:'HEAD'});
  assert.equal(r.status,'PASS',JSON.stringify(r.stalled));assert.equal(r.claims.length,20);assert.equal(new Set(r.claims.map(x=>x.id)).size,20);
  assert.equal(r.initial.stones,'12');assert.deepEqual(r.initial.inventory,{herb:1,essence:0});
  assert(r.scope.actualCultivationController&&r.scope.actualSettleSlot);
  assert.equal(r.scope.actualTradeCommand,false,'The first chapter does not exercise a guild purchase');
  assert.equal(r.scope.realIndexedDB,false);assert.equal(r.scope.browser,false);assert.equal(r.scope.full220Acceptance,false);
  const commands=r.trace.filter(x=>x.action==='cultivationCommand').map(x=>x.args[0]);
  const prepare=commands.filter(x=>x==='break'),attempt=commands.filter(x=>x.startsWith('breakAttempt:')),stabilize=commands.filter(x=>x.startsWith('breakStabilize:'));
  assert(prepare.length>0);assert.equal(prepare.length,attempt.length);assert.equal(attempt.length,stabilize.length);
  assert(r.trace.some(x=>x.action==='settle'&&x.settlement.reportedOffline));
  assert.equal(r.character.dao.breakthroughs.stabilizedSerial,r.character.dao.breakthroughs.serial);
  assert.equal(r.sourceStable,true);assert.deepEqual(readSave(r.character),r.character);
  assert.equal(r.runtimeSourceSha,execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim());
  assert.equal(r.sourceStart.runtimeTreeSha,execFileSync('git',['rev-parse','HEAD:dist'],{encoding:'utf8'}).trim());
});
