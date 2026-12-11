import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave,selectCopy,previewImport,importCopy,NewerSave} from '../dist/game/storage.js';
import {ensureResourceDevelopment,configureProductionGoals} from '../dist/game/pham-gioi/resources.js';
import {ensureWorkflows} from '../dist/game/pham-gioi/workflows.js';
import {ensureCompanionDevelopment} from '../dist/game/pham-gioi/companions.js';
import {newBattleRecords} from '../dist/game/pham-gioi/battle-records.js';
import {dailyEncounterView} from '../dist/game/optimization/events.js';
import {chooseEncounterApproach,settleEncounterBranches,refundEncounterTrail,validateChallenges} from '../dist/game/pham-gioi/challenges.js';

const T=Date.UTC(2026,11,10,3);
function make(){
 const c=createCharacter({name:'R3 save boundary',avatar:'son',gender:'Không xác định',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r3-save-boundaries'},T);
 c.stage=13;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.stones='10000';c.training=false;return c;
}
function versioned(){
 const c=make();ensureResourceDevelopment(c);configureProductionGoals(c,{enabled:false},T);ensureWorkflows(c);ensureCompanionDevelopment(c);c.phamGioi.combat=newBattleRecords();return readSave(c);
}
const cases=[
 ['resources',c=>c.phamGioi.resources],
 ['production',c=>c.phamGioi.resources.production],
 ['workflows',c=>c.phamGioi.workflows],
 ['combat',c=>c.phamGioi.combat],
 ['companions',c=>c.phamGioi.companions]
];
function offer(c,kind,from=T){for(let day=0;day<20;day++){const now=from+day*86400000,x=dailyEncounterView(c,now).offers.find(x=>x.kind===kind);if(x)return {now,value:x};}throw Error('No fixture offer');}

for(const [name,section] of cases)test('future '+name+' schema is fenced before primary validation, backup fallback or import',()=>{
 const current=versioned(),backup=structuredClone(current);backup.stones='1';
 section(current).version=2;section(current).opaqueFuture={receipt:'must-keep',held:'999'};
 const row={id:current.id,current,backup,revision:7},before=structuredClone(row);
 assert.throws(()=>readSave(current),NewerSave,name+' must not be treated as ordinary corruption');
 assert.throws(()=>selectCopy(row),NewerSave,name+' must not silently select the older backup');
 assert.throws(()=>previewImport(JSON.stringify(row)),NewerSave,name+' import must preserve the newer source');
 assert.deepEqual(row,before,'Failed reads must leave both original copies untouched');
 // Preflight must still win if the future format removed a field required by v1.
 if(name==='production')delete section(current).goals;
 else if(name==='combat')delete section(current).totals;
 else delete section(current).history;
 assert.throws(()=>readSave(current),NewerSave);
});

test('future offline receipt version is fenced instead of rolling back already credited time',()=>{
 const current=versioned(),backup=structuredClone(current);backup.lastAt=T-1;backup.stones='1';
 current.offlineRun={version:2,opaqueReport:{creditedUntil:T,receipt:'future-offline'}};
 const row={id:current.id,current,backup,revision:8},before=structuredClone(row);
 assert.throws(()=>readSave(current),NewerSave);assert.throws(()=>selectCopy(row),NewerSave);assert.throws(()=>previewImport(JSON.stringify(row)),NewerSave);assert.deepEqual(row,before);
});

test('version preflight is scoped to known formats and keeps opaque extension keys unchanged',()=>{
 const c=versioned();c.extension={version:900,opaque:['retain',17]};c.phamGioi.futureIndependentAddon={version:99,bytes:'retain'};
 c.phamGioi.resources.extension={version:40,escrow:['a','b']};c.phamGioi.resources.production.extension={unknownReceipt:true};c.phamGioi.workflows.extension={tag:'keep'};c.phamGioi.combat.extension={tag:'keep'};c.phamGioi.companions.extension={tag:'keep'};
 const before=structuredClone(c),loaded=readSave(c);assert.deepEqual(loaded,before);assert.deepEqual(c,before);
 const imported=importCopy(JSON.stringify(c));assert.notEqual(imported.id,c.id);imported.id=c.id;assert.deepEqual(imported,before);
});

test('ordinary corrupt current-version data can still recover from an explicit valid backup',()=>{
 const current=versioned(),backup=structuredClone(current);current.phamGioi.resources.reserveStones='invalid';backup.stones='77';
 const row={id:current.id,current,backup},before=structuredClone(row),selected=selectCopy(row);
 assert.equal(selected.recovered,true);assert.equal(selected.c.stones,'77');assert.deepEqual(row,before);
});

test('deferred encounter escrow survives copy import with a new character ID and refunds only once',()=>{
 const original=make(),found=offer(original,'herb');chooseEncounterApproach(original,found.value.id,'follow',found.now);
 original.phamGioi.extension={opaque:'preserved'};const before=structuredClone(original),copy=importCopy(JSON.stringify(original));
 assert.notEqual(copy.id,original.id);assert.deepEqual(copy.phamGioi.challenges.trail,original.phamGioi.challenges.trail);
 const held=copy.inventory.herb||0;refundEncounterTrail(copy,found.now+8*86400000);assert.equal(copy.inventory.herb,held+2);assert.equal(refundEncounterTrail(copy,found.now+8*86400000).duplicate,true);assert.equal(copy.inventory.herb,held+2);
 assert.deepEqual(copy.phamGioi.extension,{opaque:'preserved'});assert.deepEqual(original,before);assert(validateChallenges(copy));readSave(copy);
});

test('proved encounter reward receipt survives serialization, new slot ID and replacement lastFight at full capacity',()=>{
 const original=make(),found=offer(original,'herb');original.lastAt=found.now;chooseEncounterApproach(original,found.value.id,'battle',found.now);
 const pending=structuredClone(original.phamGioi.challenges.pendingEncounter);
 // Run the real fight without releasing the encounter reward. Reconstruct the
 // legitimate won-but-full receipt as an isolated persistence fixture.
 original.phamGioi.challenges.pendingEncounter=null;advance(original,found.now+90000);
 assert.equal(original.journey.lastFight.result,'win');assert.equal(original.journey.lastFight.receipt,pending.receipt);
 pending.phase='reward';pending.wonAt=original.journey.lastFight.at;pending.reason='Túi vật phẩm đầy; phần thưởng đã được giữ lại.';
 original.phamGioi.challenges.pendingEncounter=pending;original.inventory.herb=999999999;const before=structuredClone(original),copy=importCopy(JSON.stringify(original));
 assert.notEqual(copy.id,original.id);assert.equal(copy.phamGioi.challenges.pendingEncounter.receipt,pending.receipt);
 settleEncounterBranches(copy,copy.lastAt);assert(copy.phamGioi.challenges.pendingEncounter);assert.equal(copy.inventory.herb,999999999);
 copy.inventory.herb=0;copy.journey.lastFight=null;settleEncounterBranches(copy,copy.lastAt+1);assert.equal(copy.inventory.herb,2);assert.equal(copy.phamGioi.challenges.pendingEncounter,null);
 settleEncounterBranches(copy,copy.lastAt+2);assert.equal(copy.inventory.herb,2);assert.deepEqual(original,before);readSave(copy);
});
