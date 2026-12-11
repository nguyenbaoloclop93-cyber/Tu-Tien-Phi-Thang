import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {readSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {syncCollections} from '../dist/game/expansion/codex.js';
import {debit} from '../dist/game/expansion/state.js';
import {acquireBeast,feedCompanion} from '../dist/game/expansion/companions.js';
import {give} from '../dist/game/trades/state.js';
import {advanceInfo,breakthrough} from '../dist/game/engine.js';
import {noviceCanPay,spendNoviceMaterials} from '../dist/game/novice-progression.js';
import {T,food,beast,egg,make,fedCharacter,act} from './helpers/remaining-material-fixture.js';

const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
async function transaction(c,fn){let stored=readSave(c),writes=0,error=null;
 const edit=async(id,change)=>{assert.equal(id,c.id);const draft=readSave(structuredClone(stored));syncCollections(draft,draft.lastAt);const value=change(draft);syncCollections(draft,draft.lastAt);stored=readSave(draft);return {c:structuredClone(stored),value,revision:++writes};};
 try{await settleSlot(edit,c.id,T,false,fn);}catch(e){error=e;}return {stored,writes,error};
}

for(const grade of [0,2,4,5])test('expanded beast feeding keeps valid graded food totals at quality '+grade,async()=>{
 const c=fedCharacter(grade),before=structuredClone(c),result=await transaction(c,x=>feedCompanion(x,'beast',beast));
 assert.equal(result.error,null);assert.equal(result.writes,1);assert.equal(result.stored.inventory[food],0);assert.deepEqual(result.stored.trades.qualities[food]??{},{});
 assert.equal(BigInt(before.stones)-BigInt(result.stored.stones),2n);assert.equal(result.stored.expansion.companions.beasts[beast].bond,before.expansion.companions.beasts[beast].bond+5);assert.equal(BigInt(result.stored.expansion.companions.beasts[beast].qi)-BigInt(before.expansion.companions.beasts[beast].qi),50n);assert.equal(result.stored.rng,before.rng);assert.deepEqual(result.stored.extensionForFuture,before.extensionForFuture);assert.deepEqual(readSave(result.stored),result.stored);
});

test('expanded debit consumes ungraded then low grades while manual favorites remain allowed',()=>{
 const c=fedCharacter(null,1);give(c,food,1,1);give(c,food,1,3);give(c,food,2,5);c.trades.favorite[food]=true;readSave(c);const rng=c.rng;
 feedCompanion(c,'beast',beast);assert.equal(c.inventory[food],3);assert.deepEqual(c.trades.qualities[food],{3:1,5:2});assert.equal(c.rng,rng);assert.deepEqual(readSave(c),c);
});

test('expanded legacy egg acquisition consumes a valid graded egg without stale quality entries',async()=>{
 const c=make(10);give(c,egg,1,2);readSave(c);const stones=c.stones,rng=c.rng;const result=await transaction(c,x=>acquireBeast(x,beast));assert.equal(result.error,null);assert.equal(result.writes,1);assert.equal(result.stored.inventory[egg],0);assert.deepEqual(result.stored.trades.qualities[egg]??{},{});assert.equal(result.stored.expansion.companions.egg.id,beast);assert.equal(result.stored.stones,stones);assert.equal(result.stored.rng,rng);readSave(result.stored);
});

test('expanded debit preflights every material and currency before any mutation',async()=>{
 for(const failure of ['locked','star','missing','stones']){
  const c=fedCharacter(2);if(failure==='locked')c.journey.locked[food]=true;if(failure==='star')(c.journey.bagStars??={})[food]=true;if(failure==='missing')c.inventory.mat01=0;if(failure==='stones')c.stones='0';readSave(c);const before=structuredClone(c),materials=failure==='missing'?{[food]:1,mat01:1}:{[food]:2};assert.throws(()=>debit(c,2,materials));assert.deepEqual(c,before);const result=await transaction(c,x=>debit(x,2,materials));assert(result.error);assert.equal(result.writes,0);assert.deepEqual(result.stored,before);
 }
});

for(const [stage,level,locked] of [[0,0,'herb'],[1,4,'mat01'],[1,8,'herb'],[1,8,'mat01']])test('novice gate refuses locked '+locked+' at level '+level+' with actionable guidance and unchanged save',async()=>{
 const c=make(stage,level);c.inventory.herb=10;c.inventory.mat01=10;c.journey.locked[locked]=true;readSave(c);const before=structuredClone(c),info=advanceInfo(c);assert.equal(noviceCanPay(c),false);assert.equal(info.ready,false);const row=info.blockers.find(x=>x.id===locked);assert(row&&!row.met);assert.equal(row.source.tab,'bag');assert.match(row.source.label,/Mở khóa/);assert.throws(()=>spendNoviceMaterials(c));assert.deepEqual(c,before);const result=await transaction(c,x=>breakthrough(x,T));assert(result.error);assert.equal(result.writes,0);assert.deepEqual(result.stored,before);
});

test('novice manual stars and unrelated locks do not introduce a new prohibition',()=>{
 const c=make();c.inventory.herb=1;c.journey.bagStars={herb:true};c.journey.locked.mat01=true;readSave(c);assert(noviceCanPay(c));assert(advanceInfo(c).ready);assert(breakthrough(c,T));assert.equal(c.stage,1);assert.equal(c.inventory.herb,0);readSave(c);
});

test('positive full-state outcomes preserve exact R8 mechanics and add only the verified breakthrough receipt',()=>{
 const fixture=JSON.parse(fs.readFileSync(new URL('./fixtures/remaining-material-positive.json',import.meta.url),'utf8'));assert.equal(fixture.source_sha,'c9015d03bc3fc14dd35ce61784fc988395070a06');assert.equal(fixture.rows.length,4);
 for(const row of fixture.rows){
  const c=readSave(row.before);assert.equal(digest(c),row.before_sha256);act(c,row.op);const compatible=structuredClone(c);
  if(row.op==='breakthrough'){
   assert.equal(row.before.dao.breakthroughs,undefined);const ledger=c.dao.breakthroughs;assert.equal(ledger.version,1);assert.equal(ledger.serial,1);assert.equal(ledger.revision,1);assert.equal(ledger.stabilizedSerial,0);assert.equal(ledger.prepared,null);assert.equal(ledger.receipts.length,1);
   const receipt=ledger.receipts[0],spent=Object.fromEntries(Object.entries(row.before.inventory).map(([id,n])=>[id,n-(c.inventory[id]||0)]).filter(([,n])=>n>0));
   assert.equal(receipt.id,'break/1');assert.equal(receipt.ownerId,c.id);assert.equal(receipt.at,T);assert.equal(receipt.success,true);assert.equal(receipt.preparedRevision,null);assert.deepEqual(receipt.from,{stage:row.before.stage,level:row.before.realmLevel});assert.deepEqual(receipt.to,{stage:c.stage,level:c.realmLevel});assert.deepEqual({...receipt.spent,inputs:[...receipt.spent.inputs].sort((a,b)=>a.id.localeCompare(b.id))},{qi:'0',stones:'0',items:spent,inputs:Object.entries(spent).map(([id,count])=>({id,count,pool:'counted',grade:null,mark:null})).sort((a,b)=>a.id.localeCompare(b.id))});
   // Keep the original R8 hash immutable. Only the separately checked optional
   // R14 receipt namespace is projected out; every gameplay field is compared.
   delete compatible.dao.breakthroughs;
  }
  assert.equal(digest(compatible),row.after_sha256,row.name);assert.deepEqual(readSave(c),c);assert.equal(c.saveVersion,8);assert.equal(DATABASE_VERSION,3);
 }
});
