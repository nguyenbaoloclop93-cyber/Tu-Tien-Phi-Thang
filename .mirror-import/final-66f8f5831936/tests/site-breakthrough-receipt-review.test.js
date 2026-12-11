import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,advanceInfo,breakthrough,prepareBreakthrough,attemptBreakthrough,stats} from '../dist/game/engine.js';
import {readSave,previewImport,NewerSave} from '../dist/game/storage.js';
import {validBreakthroughReceipts} from '../dist/game/breakthrough-receipts.js';
import {configureAutomation,setAutomationAction} from '../dist/game/optimization/state.js';
import {executeBudgeted} from '../dist/game/optimization/budget.js';
import {runAutomation,previewAutomationAction} from '../dist/game/optimization/automation.js';
import {give} from '../dist/game/trades/state.js';
import {cultivation} from '../dist/ui/cultivate-view.js';
import {settleSlot} from '../dist/game/settle.js';

const T=1796967600000,hooks={advanceInfo,breakthrough,stats};
function make(stage=13,level=1){
 const c=createCharacter({name:'R15 biên nhận',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'receipt-review-r15'},T);
 c.id='receipt-review-r15';c.stage=stage;c.realmLevel=level;c.training=false;c.stones='100000';c.qi=String(advanceInfo(c).need+500n);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.extension={preserved:['receipt-review',15]};return readSave(c);
}
function only(c,minGrade=6,minChance=100){
 for(const x of Object.values(c.optimization.automation.actions))x.enabled=false;
 setAutomationAction(c,'AUTO-02',true,{minGrade,minChance},T);
 configureAutomation(c,{enabled:true,offline:true,strategy:'custom',weights:{cultivation:100,combat:0,equipment:0,companions:0,reserve:0},budget:{periodLimit:'100000',reserveStones:'0',reservePercent:0,protectBreakthrough:false,itemLimit:999}},T);
 return readSave(c);
}
function gate(){const c=make(8,60);c.dao.ascension={completed:[2],active:null,finalComplete:false};return c;}
function memorySlot(initial){let c=readSave(initial),writes=0,failAt=Infinity;return {get c(){return c},failAt:n=>{failAt=n},edit:async(id,change)=>{assert.equal(id,c.id);if(++writes===failAt)throw Error('Synthetic interruption');const draft=readSave(c),value=change(draft);c=readSave(draft);return {c,value,revision:writes}}};}

for(const offline of [false,true])test('reader-valid AUTO minimum selector 6 still runs a pill-free minor gate: '+(offline?'offline':'online'),()=>{
 const c=only(make()),before=structuredClone(c),quote=advanceInfo(c,6),preview=previewAutomationAction(c,'AUTO-02',null,T,hooks);
 assert.equal(quote.id,null);assert(quote.ready&&quote.minor);assert(preview.ready);assert.deepEqual(c,before);
 assert.equal(runAutomation(c,T,offline,hooks).executed,1);assert.equal(c.realmLevel,2);assert.equal(c.qi,'500');
 assert.equal(BigInt(c.stones),BigInt(before.stones)-BigInt(quote.cost));assert.equal(c.rng,before.rng);
 const r=c.dao.breakthroughs.receipts[0];assert.equal(r.minGrade,6);assert.equal(r.preparedRevision,null);assert.equal(r.success,true);assert.deepEqual(r.spent.inputs,[]);
 assert.equal(validBreakthroughReceipts(c.dao.breakthroughs),true);assert.deepEqual(readSave(c),c);
});
test('selector 6 preserves material-only novice gates without creating a quality-six item',()=>{
 const c=make(0,0);c.qi='0';give(c,'herb',1);only(c);const before=structuredClone(c);
 assert(previewAutomationAction(c,'AUTO-02',null,T,hooks).ready);assert.equal(runAutomation(c,T,false,hooks).executed,1);
 const r=c.dao.breakthroughs.receipts[0];assert.equal(r.minGrade,6);assert.equal(c.realmLevel,1);assert.equal(c.qi,'0');assert.equal(c.stones,before.stones);assert.equal(c.rng,before.rng);
 assert.deepEqual(r.spent.inputs,[{id:'herb',count:1,pool:'counted',grade:null,mark:null}]);assert.deepEqual(readSave(c),c);
});
test('selector 6 leaves optional pills untouched and still refuses a required pill gate',()=>{
 const optional=make(4,60);optional.dao.ascension={completed:[1],active:null,finalComplete:false};optional.breakPlan={optionalPill:true};optional.failures=10;
 const id=advanceInfo(optional).id;assert(id);give(optional,id,1,5);only(optional,6,0);const before=structuredClone(optional),q=advanceInfo(optional,6);
 assert.equal(q.required,false);assert.equal(q.grade,0);assert(q.ready);assert.equal(runAutomation(optional,T,false,hooks).executed,1);
 assert.equal(optional.inventory[id],before.inventory[id]);assert.deepEqual(optional.trades.qualities,before.trades.qualities);assert.deepEqual(optional.dao.breakthroughs.receipts[0].spent.inputs,[]);assert.deepEqual(readSave(optional),optional);
 const required=gate();give(required,advanceInfo(required).id,1,5);only(required,6,0);const raw=structuredClone(required);
 assert.equal(advanceInfo(required,6).required,true);assert.equal(previewAutomationAction(required,'AUTO-02',null,T,hooks).ready,false);
 assert.equal(runAutomation(required,T,false,hooks).executed,0);assert.equal(required.dao.breakthroughs,undefined);assert.equal(required.rng,raw.rng);assert.equal(required.qi,raw.qi);assert.equal(required.stones,raw.stones);assert.deepEqual(required.inventory,raw.inventory);assert.deepEqual(readSave(required),required);
});
for(const grade of [3,5])test('the entire prepared quote shows the same chance and input grade as the actual attempt: '+grade,()=>{
 const c=gate(),id=advanceInfo(c).id;give(c,id,1,1);give(c,id,1,grade);
 const p=prepareBreakthrough(c,{expectedRevision:0,minGrade:grade},T),loaded=readSave(JSON.parse(JSON.stringify(c))),before=structuredClone(loaded);
 const cheap=advanceInfo(loaded,1),prepared=advanceInfo(loaded,grade),html=cultivation(loaded);
 assert.notEqual(cheap.chance,prepared.chance);assert(html.includes('data-breakthrough-phase="attempt"'));
 assert.equal(html.match(/<dt>Tỷ lệ thành công<\/dt>\s*<dd>([^<]+)/)?.[1],String(prepared.chance)+'%');assert.deepEqual(loaded,before);
 const r=attemptBreakthrough(loaded,{transactionId:p.id,expectedRevision:p.revision},T);assert.equal(r.minGrade,grade);assert.equal(r.spent.inputs[0].grade,grade);assert.equal(loaded.trades.qualities[id][1],1);assert.deepEqual(readSave(loaded),loaded);
});
test('minimum selector 6 round-trips while actual input grade 6 and future namespaces remain refused',()=>{
 const c=only(make());assert.equal(runAutomation(c,T,false,hooks).executed,1);const raw=JSON.parse(JSON.stringify(c)),envelope={current:raw,backup:structuredClone(raw),revision:4},before=structuredClone(envelope);
 assert.deepEqual(previewImport(envelope).character,c);assert.deepEqual(envelope,before);
 const manual=make(),unchanged=structuredClone(manual);assert.throws(()=>prepareBreakthrough(manual,{expectedRevision:0,minGrade:6},T));assert.deepEqual(manual,unchanged);
 const malformed=structuredClone(c),r=malformed.dao.breakthroughs.receipts[0];r.spent.items={herb:1};r.spent.inputs=[{id:'herb',count:1,pool:'graded',grade:6,mark:null}];
 assert.equal(validBreakthroughReceipts(malformed.dao.breakthroughs),false);assert.throws(()=>readSave(malformed));
 const future=structuredClone(c);future.dao.breakthroughs.version=2;assert.throws(()=>readSave(future),NewerSave);assert.throws(()=>previewImport({current:future,backup:raw}),NewerSave);
});
test('a real canonical receipt in a rejected budget draft cannot leak into the parent state',()=>{
 for(const rejection of ['quote','strict-reader']){
  const c=only(make(),1),before=structuredClone(c),q=advanceInfo(c);let rejectedDraft;
  const result=executeBudgeted(c,'AUTO-02',{stones:String(q.cost),items:{}},draft=>{
   const ok=breakthrough(draft,T);assert.equal(ok,true);assert.equal(draft.dao.breakthroughs.serial,1);
   if(rejection==='quote')draft.stones=String(BigInt(draft.stones)-1n);else draft.hp=-1;
   rejectedDraft=structuredClone(draft);return ok;
  },T,hooks,true);
  assert.equal(result.ok,false,rejection);assert.equal(rejectedDraft.dao.breakthroughs.receipts[0].success,true);assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
 }
});
test('multiple accepted AUTO drafts in one advance have distinct identities and identical uneven-partition state',()=>{
 const initial=only(make(),1);initial.qi=String(advanceInfo(initial).need*100n);initial.phamGioi={version:1};readSave(initial);
 const whole=structuredClone(initial),parts=structuredClone(initial);advance(whole,T+15000,true);
 for(const elapsed of [137,4999,5000,8137,10001,15000]){advance(parts,T+elapsed,true);readSave(parts);}
 // Aggregate offline summaries describe the chosen time windows. The core
 // attempt owner and every other saved field must be partition-invariant.
 const withoutOfflineLogs=c=>{const result=structuredClone(c);result.logs=result.logs.filter(x=>x.type!=='offline');return result;};
 assert.equal(whole.dao.breakthroughs.serial,4);assert.equal(new Set(whole.dao.breakthroughs.receipts.map(r=>r.id)).size,4);
 assert.deepEqual(withoutOfflineLogs(whole),withoutOfflineLogs(parts));assert.deepEqual(readSave(whole),whole);
});
test('offline slice interruption retains committed owner receipts and resume/replay never creates duplicates',async()=>{
 const initial=only(make(),1);initial.qi=String(advanceInfo(initial).need*100n);const first=memorySlot(initial),resumed=memorySlot(initial),end=T+360000;
 resumed.failAt(2);await assert.rejects(()=>settleSlot(resumed.edit,initial.id,end,true),/Synthetic interruption/);
 const retained=structuredClone(resumed.c.dao.breakthroughs),serial=retained.serial;assert(serial>0);assert.equal(resumed.c.lastAt,T+300000);
 resumed.failAt(Infinity);await settleSlot(resumed.edit,initial.id,end,true);await settleSlot(first.edit,initial.id,end,true);
 assert.deepEqual(resumed.c,first.c);assert.equal(resumed.c.dao.breakthroughs.serial,serial);assert.deepEqual(resumed.c.dao.breakthroughs,retained);
 const saved=structuredClone(resumed.c);await settleSlot(resumed.edit,initial.id,end,true);assert.deepEqual(resumed.c,saved);
});
