import {asR22} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {performCompanion} from '../dist/game/companions.js';
import {readSave,previewImport,DATABASE_VERSION} from '../dist/game/storage.js';
import {companionsControls} from '../dist/ui/companions-views.js';
import {configureAutomation,setAutomationAction} from '../dist/game/optimization/state.js';
import {runAutomation} from '../dist/game/optimization/automation.js';
import {MATERIAL_CASES,materialFixture,craftedEssenceFixture,T} from './helpers/companion-material-recovery-fixture.js';

const golden=JSON.parse(readFileSync(new URL('./fixtures/companion-material-recovery-golden.json',import.meta.url)));
for(const [op,arg,item] of MATERIAL_CASES){
 test(`recovered ${op}: plain input preserves every baseline gameplay field`,()=>{
  const c=materialFixture();assert.deepEqual(asR22(c),golden.cases[op].before);performCompanion(c,op,arg,T);
  assert.deepEqual(asR22(c),golden.cases[op].after);assert.deepEqual(readSave(c),c);
 });
 if(item==='essence')test(`recovered ${op}: grade lots and inventory debit together with the original cost`,()=>{
  const c=materialFixture(),qty=c.inventory[item];c.trades.qualities[item]={2:qty};if(item==='essence')c.trades.marks[item]={2:{5:qty}};
  assert.deepEqual(readSave(c),c);const before=structuredClone(c);performCompanion(c,op,arg,T);
  const n=golden.cases[op].quantity;assert.equal(c.inventory[item],qty-n);assert.equal(c.trades.qualities[item][2],qty-n);
  if(item==='essence')assert.deepEqual(c.trades.marks[item],{2:{5:qty-n}});
  assert.equal(BigInt(before.stones)-BigInt(c.stones),BigInt(golden.cases[op].stones));assert.equal(c.rng,before.rng);
  const raw=JSON.parse(JSON.stringify(c));assert.deepEqual(readSave(raw),c);assert.deepEqual(previewImport(raw).character,c);assert.deepEqual(raw,c);
 });
 test(`recovered ${op}: locked, starred and favorite input reject before any mutation`,()=>{
  for(const protectedBy of (item==='essence'?['locked','starred','favorite']:['locked','starred'])){
   const c=materialFixture();if(protectedBy==='locked')c.journey.locked[item]=true;
   else if(protectedBy==='starred'){c.journey.bagStars??={};c.journey.bagStars[item]=true;}
   else c.trades.favorite[item]=true;
   assert.deepEqual(readSave(c),c);const before=structuredClone(c);
   assert.throws(()=>performCompanion(c,op,arg,T),/bảo vệ/);assert.deepEqual(c,before,protectedBy);assert.deepEqual(readSave(c),c);
  }
 });
}

test('recovered direct input shortages leave coins, progression, investment and RNG unchanged',()=>{
 for(const [op,arg,item] of MATERIAL_CASES)for(const absent of ['coins','materials']){
  const c=materialFixture();if(absent==='coins')c.stones='0';else c.inventory[item]=0;assert.deepEqual(readSave(c),c);
  const before=structuredClone(c);assert.throws(()=>performCompanion(c,op,arg,T));assert.deepEqual(c,before,op+'/'+absent);
 }
});

test('recovered actual brew_essence product is consumed through UI and remains readable',async()=>{
 let stored=craftedEssenceFixture(),commits=0;
 assert.equal(stored.inventory.essence,2);assert.deepEqual(stored.trades.qualities.essence,{2:2});assert.deepEqual(stored.trades.marks.essence,{2:{5:1,8:1}});
 const before=structuredClone(stored),ui=companionsControls({ctx:{compTab:'artifacts'},refresh(){},notify(){},mutate:async fn=>{
  const draft=readSave(stored),result=fn(draft,T);stored=readSave(draft);commits++;return result;
 }});
 assert.equal(await ui.handle('comp:artAwaken:na_coKinh'),true);assert.equal(commits,1);
 assert.equal(stored.inventory.essence,1);assert.deepEqual(stored.trades.qualities.essence,{2:1});assert.deepEqual(stored.trades.marks.essence,{2:{8:1}});
 assert.equal(BigInt(before.stones)-BigInt(stored.stones),180n);assert.equal(stored.companions.artifacts.na_coKinh.awaken,2);assert.equal(stored.rng,before.rng);
 const profile=stored.phamGioi.companions.operations.artifacts.na_coKinh;assert.equal(profile.spent,'180');assert.equal(profile.items.essence,1);
 assert.deepEqual(stored.extensionForFuture,before.extensionForFuture);assert.deepEqual(readSave(JSON.parse(JSON.stringify(stored))),stored);assert.equal(stored.saveVersion,8);assert.equal(DATABASE_VERSION,3);
});

test('recovered protected crafted pills reject before the UI draft or saved record changes',async()=>{
 let stored=craftedEssenceFixture();stored.trades.favorite.essence=true;const before=structuredClone(stored);let commits=0,attempted;
 const ui=companionsControls({ctx:{compTab:'artifacts'},refresh(){},notify(){},mutate:async fn=>{
  attempted=readSave(stored);const result=fn(attempted,T);stored=readSave(attempted);commits++;return result;
 }});
 await assert.rejects(()=>ui.handle('comp:artAwaken:na_coKinh'),/bảo vệ/);assert.equal(commits,0);assert.deepEqual(stored,before);assert.deepEqual(attempted,before);
});

test('recovered explicit manual material consumption still accepts grade4 and grade5',()=>{
 for(const grade of [4,5]){const c=materialFixture();c.inventory.essence=1;c.trades.qualities.essence={[grade]:1};c.trades.marks.essence={[grade]:{8:1}};readSave(c);
  performCompanion(c,'artAwaken','na_coKinh',T);assert.equal(c.inventory.essence,0);assert.equal(c.companions.artifacts.na_coKinh.awaken,2);assert.deepEqual(readSave(c),c);
 }
});

test('recovered AUTO18 uses the crafted lot owner and repeats no awakening at the same time',()=>{
 const c=craftedEssenceFixture();for(const a of Object.values(c.optimization.automation.actions))a.enabled=false;
 setAutomationAction(c,'AUTO-18',true,{artifact:'na_coKinh',kind:'awakening',target:2},T);
 configureAutomation(c,{enabled:true,offline:true,strategy:'custom',weights:{cultivation:0,combat:0,equipment:100,companions:0,reserve:0},budget:{periodLimit:'100000',reserveStones:'0',reservePercent:0,protectBreakthrough:false,itemLimit:999}},T);
 const before=structuredClone(c),result=runAutomation(c,T,true);assert.equal(result.executed,1,c.optimization.automation.actions['AUTO-18'].reason);
 assert.equal(c.companions.artifacts.na_coKinh.awaken,2);assert.equal(c.inventory.essence,1);assert.deepEqual(c.trades.marks.essence,{2:{8:1}});assert.equal(BigInt(before.stones)-BigInt(c.stones),180n);assert.deepEqual(readSave(c),c);
 const once=structuredClone(c);assert.equal(runAutomation(c,T,true).ran,false);assert.deepEqual(c,once);
});
