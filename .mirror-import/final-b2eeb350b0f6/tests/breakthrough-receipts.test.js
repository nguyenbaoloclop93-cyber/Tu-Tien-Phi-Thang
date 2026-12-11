import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,advanceInfo,breakthrough,prepareBreakthrough,attemptBreakthrough,stabilizeBreakthrough,stats} from '../dist/game/engine.js';
import {breakthroughReceiptState,breakthroughPhase,validBreakthroughReceipts,BREAKTHROUGH_RECEIPT_LIMIT} from '../dist/game/breakthrough-receipts.js';
import {autoDefaults} from '../dist/game/breakthrough-rules.js';
import {readSave,selectCopy,previewImport,importCopy,NewerSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {OPT_VERSION} from '../dist/game/optimization/catalog.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {GOODS} from '../dist/game/items.js';
import {give,take} from '../dist/game/trades/state.js';
import {cultivationControls} from '../dist/ui/cultivation-actions.js';
import {cultivation} from '../dist/ui/cultivate-view.js';
import {settleSlot} from '../dist/game/settle.js';
import {runAutomation} from '../dist/game/optimization/automation.js';
import {createPersonalGoal} from '../dist/game/pham-gioi/progress.js';
import {goalActionPlan,executeGoalAction} from '../dist/game/pham-gioi/progress-plans.js';

const T=Date.UTC(2026,11,11,8);
function make(level=0){
 const c=createCharacter({name:'Biên nhận đột phá',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'canonical-breakthrough'},T);
 c.id='qa-canonical-breakthrough';c.training=false;c.stage=level?stageForLevel(1,level):0;c.realmLevel=level;c.inventory.herb=100;c.inventory.mat01=100;c.stones='100000000';
 c.qi=String(advanceInfo(c).need+123456789n);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.extensionForFuture={keep:['receipt',8,3,6]};
 return readSave(c);
}
const core=c=>{const copy=structuredClone(c);delete copy.dao.breakthroughs;return copy;};
function prepare(c,minGrade=1){return prepareBreakthrough(c,{expectedRevision:breakthroughReceiptState(c).revision,minGrade},T);}
const request=p=>({transactionId:p.id,expectedRevision:p.revision});
function gate(){const c=make();c.stage=8;c.realmLevel=60;c.dao.ascension={completed:[2],active:null,finalComplete:false};c.qi=String(advanceInfo(c).need+123456789n);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;const id=advanceInfo(c).id;give(c,id,3,3);return readSave(c);}

test('prepare/attempt/stabilize uses the original debit once, preserves remainder and duplicate tx has no second effect',()=>{
 const c=make(11),before=core(c),quote=advanceInfo(c);assert.equal(breakthroughPhase(c,quote).phase,'prepare');
 const p=prepare(c);assert.equal(breakthroughPhase(c,quote).phase,'attempt');assert.deepEqual(core(c),before);
 const r=attemptBreakthrough(c,request(p),T);assert(r.success);assert.equal(r.from.level,11);assert.equal(r.to.level,12);assert.equal(c.qi,String(BigInt(before.qi)-quote.need));assert.equal(r.spent.qi,String(quote.need));
 const committed=structuredClone(c),replayed=attemptBreakthrough(c,request(p),T);assert(replayed.replayed);assert.deepEqual(c,committed);assert.deepEqual(readSave(c),c);
 assert.equal(breakthroughPhase(c,advanceInfo(c)).phase,'stabilize');
 const ack={transactionId:r.id,expectedRevision:c.dao.breakthroughs.revision},paid=core(c);stabilizeBreakthrough(c,ack);assert.deepEqual(core(c),paid);
 const stable=structuredClone(c);assert(stabilizeBreakthrough(c,ack).replayed);assert(attemptBreakthrough(c,request(p),T).replayed);assert.deepEqual(c,stable);
 assert.equal(breakthroughPhase(c,advanceInfo(c)).phase,'prepare');
});

test('legacy boolean calls and several attempts at the same timestamp each produce a distinct canonical receipt',()=>{
 const c=make(),times=[];for(let i=0;i<3;i++){assert.equal(breakthrough(c,T),true);times.push(c.dao.breakthroughs.receipts[0]);}
 assert.equal(c.realmLevel,3);assert.equal(new Set(times.map(x=>x.id)).size,3);assert(times.every(x=>x.at===T));
 assert.deepEqual(times.map(x=>x.serial),[1,2,3]);assert.deepEqual(times.map(x=>x.spent.items),[{herb:1},{herb:1},{herb:1}]);assert.deepEqual(readSave(c),c);
});

test('failed real gate consumes the original grade/pity/Qi once, and replay neither rolls RNG nor retries',()=>{
 const c=gate(),id=advanceInfo(c,3).id;c.rng=1960;const legacy=structuredClone(c),p=prepare(c,3),q=advanceInfo(c,3);
 const r=attemptBreakthrough(c,request(p),T);assert.equal(r.success,false);assert.equal(breakthrough(legacy,T,3),false);
 assert.deepEqual(core(c),core(legacy));assert.equal(r.spent.items[id],1);assert.equal(r.spent.qi,String(q.need*500n/10000n));
 assert.deepEqual(r.spent.inputs,[{id,count:1,pool:'graded',grade:3,mark:null}]);
 const after=structuredClone(c);assert(attemptBreakthrough(c,request(p),T).replayed);assert.deepEqual(c,after);assert.equal(c.failures,1);assert.deepEqual(readSave(c),c);
});

test('canonical receipts identify exact loose, marked and unmarked pill inputs without changing their existing consumption order',()=>{
 for(const pool of ['loose','unmarked','marked']){
  const c=gate(),id=advanceInfo(c,3).id;take(c,id,3,3);
  if(pool==='loose')give(c,id,2);
  else if(pool==='unmarked'){give(c,id,1,3);give(c,id,1,3,4);}
  else {give(c,id,1,3,4);give(c,id,1,3,5);}
  c.rng=1960;const grade=pool==='loose'?1:3,p=prepare(c,grade),r=attemptBreakthrough(c,request(p),T);
  assert.deepEqual(r.spent.inputs,[{id,count:1,pool:pool==='loose'?'loose':'graded',grade:pool==='loose'?null:3,mark:pool==='marked'?4:null}]);
  const html=cultivation(c);assert(html.includes(GOODS[id].name+' ×1'));assert(html.includes(pool==='loose'?'Chưa phân phẩm':'Thượng phẩm'));if(pool==='marked')assert(html.includes('Đan văn 4'));
  if(pool==='unmarked')assert.deepEqual(c.trades.marks[id][3],{4:1});
  if(pool==='marked')assert.deepEqual(c.trades.marks[id][3],{5:1});
  assert.deepEqual(readSave(c),c);
 }
});

test('phase and displayed attempt quote use the prepared minGrade after reload even with a cheaper eligible lot present',()=>{
 for(const grade of [3,5]){
  let c=gate();const id=advanceInfo(c,3).id;give(c,id,2,1);give(c,id,2,5);prepare(c,grade);c=readSave(JSON.parse(JSON.stringify(c)));
  const fallback=advanceInfo(c,1),quote=advanceInfo(c,grade);assert.equal(fallback.grade,1);assert.equal(fallback.chance,85);assert.equal(quote.grade,grade);assert.equal(quote.chance,95);
  const before=structuredClone(c),html=cultivation(c);assert.equal(breakthroughPhase(c,quote).phase,'attempt');assert.match(html,/data-breakthrough-phase="attempt"/);
  assert(html.includes('<dt>Tỷ lệ thành công</dt><dd>95%</dd>'),'Displayed chance must match the prepared lot, not the eligible lower-grade lot');
  assert(html.includes('<dt>Cơ sở / bồi dưỡng / đan</dt><dd>80 / 0 / '+(grade*5)+'</dd>'),'Displayed pill contribution must match the prepared lot');
  assert(!html.includes('<dt>Tỷ lệ thành công</dt><dd>85%</dd>'));assert.deepEqual(c,before);
 }
});

test('the actual legacy attempt chain grants no items and its observation agrees with exact receipt debits on every branch',()=>{
 for(const branch of ['novice','minor','gateSuccess','gateFailure']){
  const c=branch.startsWith('gate')?gate():make(branch==='minor'?11:0);
  createPersonalGoal(c,{name:'Theo dõi cảnh giới',kind:'realm',target:10},T);
  c.missions.daily.progress.breakthrough=999;const claimed=structuredClone(c.missions.daily.claimed);
  if(branch==='gateSuccess')c.failures=10;if(branch==='gateFailure')c.rng=1960;
  const before=structuredClone(c.inventory),p=prepare(c,branch.startsWith('gate')?3:1),r=attemptBreakthrough(c,request(p),T);
  assert.equal(r.success,branch!=='gateFailure',branch);
  assert(Object.entries(c.inventory).every(([id,n])=>n<=(before[id]||0)),branch+' unexpectedly granted an item');
  const debit=Object.fromEntries(Object.entries(before).map(([id,n])=>[id,n-(c.inventory[id]||0)]).filter(([,n])=>n>0));
  assert.deepEqual(r.spent.items,debit,branch);assert.deepEqual(c.phamGioi.cultivation.history[0].itemsSpent,debit,branch);assert.deepEqual(c.missions.daily.claimed,claimed,branch);assert.deepEqual(readSave(c),c);
 }
});

test('changed quote, grade, mark, character, revision or superseded stage rejects without additional debit or RNG',()=>{
 for(const change of ['mode','grade','mark','lock','character','revision','stage']){
  const c=gate(),id=advanceInfo(c,3).id;
  if(change==='mark'){take(c,id,3,3);give(c,id,1,3,4);}
  const p=prepare(c,3),req=request(p);
  if(change==='mode')c.dao.foundationMode='steady';
  if(change==='grade'){take(c,id,3,3);give(c,id,3,4);}
  if(change==='mark'){take(c,id,1,3);give(c,id,1,3,5);}
  if(change==='lock')c.journey.locked[id]=true;
  if(change==='character')c.id='imported-character';
  if(change==='revision')req.expectedRevision++;
  if(change==='stage'){c.failures=10;breakthrough(c,T,3);}
  const before=structuredClone(c);assert.throws(()=>attemptBreakthrough(c,req,T),undefined,change);assert.deepEqual(c,before,change);assert.deepEqual(readSave(c),c,change);
 }
});

test('growing balances do not invalidate a quote while missing funds or invalid preparation are non-mutating',()=>{
 const c=make(11),p=prepare(c);c.qi=String(BigInt(c.qi)+500n);c.stones=String(BigInt(c.stones)+30n);assert(attemptBreakthrough(c,request(p),T).success);
 const blocked=make(11);blocked.qi='0';const before=structuredClone(blocked);assert.throws(()=>prepare(blocked));assert.deepEqual(blocked,before);
 const d=make(11),prepared=prepare(d);d.stones='0';const unpaid=structuredClone(d);assert.throws(()=>attemptBreakthrough(d,request(prepared),T));assert.deepEqual(d,unpaid);
 const invalid=make();assert.throws(()=>prepareBreakthrough(invalid,{expectedRevision:0,minGrade:0},T));assert.equal(invalid.dao.breakthroughs,undefined);
});

test('prepared metadata never blocks existing engine automation and automatic partitions keep exact receipts',()=>{
 const c=make();c.inventory.herb=3;c.inventory.mat01=0;c.autoBreak=true;c.training=true;
 const p=prepare(c),split=structuredClone(c);advance(c,T+1000);for(const ms of [1,137,500,1000])advance(split,T+ms);
 assert.equal(c.dao.breakthroughs.serial,3);assert(c.dao.breakthroughs.receipts.every(x=>x.at===T));assert.deepEqual(c,split);assert.equal(c.dao.breakthroughs.prepared,null);
 const saved=structuredClone(c);assert.throws(()=>attemptBreakthrough(c,request(p),T+1000));assert.deepEqual(c,saved);assert.deepEqual(readSave(c),c);
});

test('AUTO-02 calls the canonical engine owner through the existing budget transaction',()=>{
 const c=make(),a=c.optimization.automation;a.enabled=true;a.offline=true;a.nextAt=T;
 for(const x of Object.values(a.actions))x.enabled=false;a.actions['AUTO-02'].enabled=true;a.actions['AUTO-02'].options.minChance=0;
 const p=prepare(c);runAutomation(c,T,false,{advanceInfo,breakthrough,stats});
 assert.equal(c.dao.breakthroughs.serial,1);assert.equal(c.dao.breakthroughs.receipts[0].success,true);assert.notEqual(c.dao.breakthroughs.receipts[0].id,p.id);assert.deepEqual(readSave(c),c);
});

test('an existing preparation never bypasses automatic Qi, stone or pill reserves',()=>{
 for(const reserve of ['qi','stone','pill']){
  const c=reserve==='pill'?gate():make(11),grade=reserve==='pill'?3:1;
  c.threshold=50;c.autoBreak=true;c.training=true;c.breakPlan={...autoDefaults,minGrade:grade};
  if(reserve==='qi')c.breakPlan.qiReserve=Number(c.qi);
  if(reserve==='stone')c.breakPlan.stoneReserve=Number(c.stones);
  if(reserve==='pill')c.breakPlan.pillReserve=3;
  prepare(c,grade);const ledger=structuredClone(c.dao.breakthroughs),rng=c.rng,from={stage:c.stage,level:c.realmLevel};advance(c,T+1);
  assert.deepEqual(c.dao.breakthroughs,ledger,reserve);assert.equal(c.rng,rng,reserve);assert.deepEqual({stage:c.stage,level:c.realmLevel},from,reserve);assert.deepEqual(readSave(c),c);
 }
});

test('reviewed personal-goal breakthrough uses the same receipt owner and its preview never commits a receipt',()=>{
 const c=make(),goal=createPersonalGoal(c,{name:'Đạt cấp kế tiếp',kind:'realm',target:10},T),before=structuredClone(c),q=goalActionPlan(c,goal.id);
 assert.equal(q.action.type,'breakthrough');assert(q.available);assert.deepEqual(c,before);
 const result=executeGoalAction(c,goal.id,q.token,T);assert.equal(result.result,true);assert.equal(c.dao.breakthroughs.serial,1);assert.equal(c.dao.breakthroughs.receipts[0].success,true);assert.equal(c.dao.breakthroughs.receipts[0].spent.items.herb,1);
 const paid=structuredClone(c);assert.throws(()=>executeGoalAction(c,goal.id,q.token,T));assert.deepEqual(c,paid);assert.deepEqual(readSave(c),c);
});

test('a previous unacknowledged receipt cannot invalidate a newer preparation, including after reload',()=>{
 let c=make(11);const p=prepare(c),r=attemptBreakthrough(c,request(p),T);prepare(c);c=readSave(JSON.parse(JSON.stringify(c)));
 const before=structuredClone(c);assert.throws(()=>stabilizeBreakthrough(c,{transactionId:r.id,expectedRevision:c.dao.breakthroughs.revision}));assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
 const latest=c.dao.breakthroughs.prepared,next=attemptBreakthrough(c,request(latest),T);assert.equal(next.from.level,12);assert.equal(next.to.level,13);assert.equal(c.dao.breakthroughs.serial,2);
});

test('bounded monotonic receipt identities cannot be reused after eviction with an old request',()=>{
 const c=make(11);c.qi='9'.repeat(100);c.dao.ascension={completed:[1,2,3,4,5,6,7,8,9,10],active:null,finalComplete:true};
 for(const id of ['bodyPill','condenseGatePill','foundationGatePill','goldCorePill','nascentSoulPill','soulGatePill','voidGatePill','unityGatePill','greatVehiclePill','thunderGatePill'])give(c,id,100,5);
 const first=prepare(c);attemptBreakthrough(c,request(first),T);
 for(let i=0;i<65;i++)breakthrough(c,T,1);
 assert.equal(c.dao.breakthroughs.receipts.length,BREAKTHROUGH_RECEIPT_LIMIT);assert.equal(c.dao.breakthroughs.serial,66);assert(!c.dao.breakthroughs.receipts.some(x=>x.id===first.id));
 const latest=prepare(c),before=structuredClone(c);assert.notEqual(latest.id,first.id);assert.throws(()=>attemptBreakthrough(c,request(first),T));assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
});

test('serialization/import preview preserve receipts and extension fields; importing never replays or grants a historical attempt',()=>{
 const c=make(11),p=prepare(c);c.dao.breakthroughs.extension={keep:['ledger']};c.dao.breakthroughs.prepared.extension={keep:['prepared']};
 const r=attemptBreakthrough(c,request(p),T);c.dao.breakthroughs.receipts[0].extension={keep:['receipt']};
 assert.deepEqual(c.dao.breakthroughs.receipts[0].preparation.extension,{keep:['prepared']});
 const envelope={id:c.id,current:c,backup:structuredClone(c),revision:3,envelopeExtension:{keep:true}},text=JSON.stringify(envelope),before=structuredClone(envelope);
 const preview=previewImport(text),copy=importCopy(text);assert.deepEqual(preview.character,c);assert.deepEqual(envelope,before);assert.notEqual(copy.id,c.id);
 assert.deepEqual(copy.dao.breakthroughs,c.dao.breakthroughs);assert.deepEqual(copy.extensionForFuture,c.extensionForFuture);assert.deepEqual(core({...copy,id:c.id}),core(c));
 assert.equal(breakthroughPhase(copy,advanceInfo(copy)).phase,'prepare');const untouched=structuredClone(copy);assert.throws(()=>attemptBreakthrough(copy,request(p),T));assert.deepEqual(copy,untouched);
 assert.equal(r.ownerId,c.id);assert.equal(copy.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.equal(OPT_VERSION,6);
});

test('future receipt policy in primary refuses read/import and never falls back to a valid older backup',()=>{
 const c=make(),backup=structuredClone(c);prepare(c);c.dao.breakthroughs.version=2;
 const before=structuredClone(c),envelope={id:c.id,current:c,backup,revision:2};
 assert.throws(()=>readSave(c),NewerSave);assert.throws(()=>selectCopy(envelope),NewerSave);assert.throws(()=>previewImport(envelope),NewerSave);assert.throws(()=>importCopy(envelope),NewerSave);assert.deepEqual(c,before);
 const valid=make();prepare(valid);for(const mutate of [s=>s.serial=-1,s=>s.prepared.revision++,s=>s.receipts.push({}),s=>s.revision=Number.MAX_SAFE_INTEGER+1]){const bad=structuredClone(valid);mutate(bad.dao.breakthroughs);assert.equal(validBreakthroughReceipts(bad.dao.breakthroughs),false);assert.throws(()=>readSave(bad));}
});

test('strict reader rejects duplicate or out-of-order preparation/receipt identities and inconsistent input lots',()=>{
 const c=make();breakthrough(c,T);const prepared=prepare(c),valid=structuredClone(c);
 for(const mutate of [
  s=>{s.revision=s.receipts[0].revision;s.prepared={...prepared,id:s.receipts[0].id,revision:s.revision};},
  s=>{s.receipts[0].spent.inputs[0].count++;},
  s=>{s.receipts[0].spent.inputs[0].pool='unknown';}
 ]){const bad=structuredClone(valid);mutate(bad.dao.breakthroughs);assert.equal(validBreakthroughReceipts(bad.dao.breakthroughs),false);assert.throws(()=>readSave(bad));}
 attemptBreakthrough(c,request(prepared),T);const bad=structuredClone(c);bad.dao.breakthroughs.receipts[0].id='break/1';bad.dao.breakthroughs.receipts[0].preparedRevision=1;
 assert.equal(validBreakthroughReceipts(bad.dao.breakthroughs),false);assert.throws(()=>readSave(bad));assert.deepEqual(readSave(c),c);
});

test('real cultivation controller traverses three inline steps without popups; stale character actions fail before engine execution',async()=>{
 let c=make(11),writes=0,notices=0;const ctx={},routes=[];
 const controls=cultivationControls({ctx,get:()=>c,mutate:async fn=>{writes++;const draft=readSave(c),value=fn(draft,T);c=readSave(draft);return value;},refresh(){},go(route){routes.push(route);},notify(){notices++;},showSource(){}});
 const before=structuredClone(c);assert.match(cultivation(c,ctx),/data-breakthrough-phase="prepare"/);assert.deepEqual(c,before);
 assert(await controls.handle('break'));assert.equal(writes,1);assert.deepEqual(core(c),core(before));assert.deepEqual(routes,['cultivate']);assert.match(cultivation(c,ctx),/data-breakthrough-phase="attempt"/);
 const p=c.dao.breakthroughs.prepared,command='breakAttempt:'+p.id+':'+p.revision;assert(await controls.handle(command));assert.match(cultivation(c,ctx),/data-breakthrough-phase="stabilize"/);
 const receipt=c.dao.breakthroughs.receipts[0],paid=core(c);await controls.handle('breakStabilize:'+receipt.id+':'+c.dao.breakthroughs.revision);assert.deepEqual(core(c),paid);assert.equal(notices,0);
 const next=make(),other=make();other.id='another-character';
 const stale=cultivationControls({ctx,get:()=>next,mutate:async fn=>fn(other,T),refresh(){},go(){},notify(){},showSource(){}});const untouched=structuredClone(other);await assert.rejects(()=>stale.handle('break'),/Nhân vật/);assert.deepEqual(other,untouched);
});

test('settlement retry of the same attempt returns receipt without duplicate-loop or another cost',async()=>{
 let c=make(11),calls=0;const p=prepare(c),req=request(p);
 const edit=async(id,change)=>{calls++;assert(calls<5,'Unexpected settlement loop');const draft=readSave(c),value=change(draft);c=readSave(draft);return {c,value,revision:calls};};
 const first=await settleSlot(edit,c.id,T,false,(v,t)=>attemptBreakthrough(v,req,t)),before=structuredClone(c);
 const second=await settleSlot(edit,c.id,T,false,(v,t)=>attemptBreakthrough(v,req,t));
 assert(first.value.result.success);assert(second.value.result.replayed);assert.equal(calls,2);assert.deepEqual(c,before);
});
