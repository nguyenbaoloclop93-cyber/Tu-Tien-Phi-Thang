import {asR22} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {autoItemFixture,autoItemCases,AUTO_ITEM_TIME as T} from './helpers/combat-auto-item-fixture.js';
import {readSave,previewImport} from '../dist/game/storage.js';
import {advance} from '../dist/game/engine.js';
import {consume,retreat} from '../dist/game/combat.js';
import {previewAutomationAction} from '../dist/game/optimization/automation.js';
import {executeBudgeted} from '../dist/game/optimization/budget.js';
import {stats} from '../dist/game/stats.js';
import {settleSlot} from '../dist/game/settle.js';
import {validCombatEvents} from '../dist/game/combat-events.js';

const baseline=JSON.parse(fs.readFileSync(new URL('./fixtures/combat-auto-item-r16-baseline.json',import.meta.url)));
const hash=c=>createHash('sha256').update(JSON.stringify(c)).digest('hex');
function oldFields(c){const copy=structuredClone(c);delete copy.battle?.combatEvents;delete copy.journey.lastFight?.combatEvents;return copy;}
function input(row){const c=row.create(),golden=baseline.rows.find(x=>x.id===row.id);assert(golden);assert.equal(hash(asR22(c)),golden.beforeSha256,'Immutable baseline input changed');assert.deepEqual(readSave(c),c);return {c,golden};}
function goldenState(c,golden,includeJournal=false){
 if(!includeJournal){
  const record=c.battle||c.journey.lastFight,journal=record.combatEvents,first=journal.roots[0],previous=golden.afterJournal;
  // Verify every old root before projecting metadata out of the immutable
  // whole-state oracle. The new standalone item precedes scheduled roots.
  assert.deepEqual(journal,previous?{...previous,serial:previous.serial+1,roots:[first,...previous.roots.map(row=>({...row,serial:row.serial+1}))]}:{version:1,battleId:record.receipt,serial:1,sourcePills:1,roots:[first]});
 }
 assert.equal(hash(asR22(includeJournal?c:oldFields(c))),includeJournal?golden.afterSha256:golden.legacyAfterSha256,'Every pre-existing state field remains in the baseline comparison');
 assert.equal(JSON.stringify(includeJournal?c:oldFields(c)).length,includeJournal?golden.afterBytes:golden.legacyAfterBytes);
 assert.deepEqual(readSave(c),c);assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
}
function itemRoot(c){
 const b=c.battle||c.journey.lastFight,j=b.combatEvents;assert(j,'A successful external combat item must produce an observation');assert(validCombatEvents(j,b));
 const rows=j.roots.filter(r=>r.kind==='item');assert.equal(rows.length,1);const row=rows[0];
 assert.deepEqual(row,{id:JSON.stringify([c.id,b.receipt,'item',1]),characterId:c.id,serial:1,kind:'item',ordinal:1,actor:'character',at:0,cues:['item'],casts:[]});assert.equal(j.sourcePills,1);return row;
}

for(const scenario of autoItemCases().filter(x=>x.owner==='scheduler'))test('external '+scenario.id+' commits one root with exact pre-change state',()=>{
 const {c,golden}=input(scenario),before=structuredClone(c),item=scenario.action==='AUTO-06'?'hpPill':'mpPill';
 const preview=previewAutomationAction(c,scenario.action,null,T,{stats});assert(preview.ready);assert.deepEqual(c,before);
 const result=scenario.run(c);assert.equal(result.executed,1);itemRoot(c);assert.equal(c.inventory[item],before.inventory[item]-1);assert.equal(c.battle.pills,1);
 assert.equal(c.rng,before.rng);assert.equal(c.battle.rng,before.battle.rng);assert.equal(c.lastAt,T);assert.equal(c.stones,before.stones);assert.equal(c.qi,before.qi);
 if(item==='hpPill')assert(c.hp>before.hp);else assert(c.journey.mp>before.journey.mp);
 goldenState(c,golden);const paid=structuredClone(c);assert.equal(scenario.run(c).executed,0);assert.deepEqual(c,paid);
 const envelope={id:c.id,current:c,backup:structuredClone(c),revision:2},raw=JSON.stringify(envelope);assert.deepEqual(previewImport(raw).character,c);assert.equal(JSON.stringify(envelope),raw);
});

for(const scenario of autoItemCases().filter(x=>x.owner==='engine'))test('actual '+scenario.id+' observes the external item before scheduled action roots',()=>{
 const {c,golden}=input(scenario);scenario.run(c);itemRoot(c);assert.equal(c.battle.combatEvents.roots[0].kind,'item');assert(c.battle.combatEvents.roots.some(r=>r.kind==='action'));assert(c.battle.combatEvents.roots.some(r=>r.kind==='pulse'));
 goldenState(c,golden);const paid=structuredClone(c);advance(c,T+1000,scenario.offline);assert.deepEqual(c,paid);
});

test('an automatic pill inside decide remains in one action root and preserves the complete previous journal',()=>{
 const row=autoItemCases().find(x=>x.id==='nested-decision'),{c,golden}=input(row);row.run(c);
 assert.equal(c.battle.pills,1);assert.equal(c.battle.combatEvents.roots.length,1);assert.equal(c.battle.combatEvents.roots[0].kind,'action');assert(c.battle.combatEvents.roots[0].cues.includes('item'));assert.equal(c.battle.combatEvents.roots.filter(r=>r.kind==='item').length,0);
 goldenState(c,golden,true);
});

test('manual in-battle use keeps its exact existing root and state',()=>{
 const row=autoItemCases().find(x=>x.id==='manual-item'),{c,golden}=input(row);row.run(c);itemRoot(c);goldenState(c,golden,true);
 const paid=structuredClone(c);assert.throws(()=>consume(c,'hpPill',T));assert.deepEqual(c,paid);
});

test('automatic use outside a battle has no combat journal and keeps the complete previous state',()=>{
 const row=autoItemCases().find(x=>x.id==='outside-battle'),{c,golden}=input(row);assert.equal(row.run(c).executed,1);assert.equal(c.battle,null);assert.equal(c.journey.lastFight,null);goldenState(c,golden,true);
});

test('a rejected real budget draft leaks no external item root and a correctly quoted retry commits one',()=>{
 const c=autoItemFixture('AUTO-06','budget-reject'),before=structuredClone(c);let draftRoot;
 const rejected=executeBudgeted(c,'AUTO-06',{stones:'0',items:{}},draft=>{consume(draft,'hpPill',T,true);draftRoot=structuredClone(draft.battle.combatEvents);},T,{stats});
 assert.equal(rejected.ok,false);assert.equal(rejected.reason,'Chi phí thực tế khác báo giá');assert.deepEqual(c,before);assert(draftRoot?.roots.some(r=>r.kind==='item'),'The producer must have run before actual-debit rejection');
 const paid=executeBudgeted(c,'AUTO-06',{stones:'0',items:{hpPill:1}},draft=>consume(draft,'hpPill',T,true),T,{stats});assert(paid.ok);assert.equal(c.inventory.hpPill,1);assert.equal(c.battle.combatEvents.serial,1);itemRoot(c);assert.deepEqual(readSave(c),c);
 assert.equal(c.battle.combatEvents.roots[0].id,draftRoot.roots[0].id,'Discarded and committed alternatives share the same source ordinal; only the committed history survives');
});

test('settleSlot rollback/retry and repeated timestamp preserve one committed external item event',async()=>{
 let c=autoItemFixture('AUTO-06','settle-abort');const before=structuredClone(c);let draftItems=0;
 const fail=async(id,change)=>{const draft=readSave(c);change(draft);draftItems=draft.battle.combatEvents?.roots.filter(r=>r.kind==='item').length||0;throw Error('Injected late writer abort');};
 await assert.rejects(()=>settleSlot(fail,c.id,T+1000,true),/late writer abort/);assert.deepEqual(c,before);assert.equal(draftItems,1);
 const edit=async(id,change)=>{const draft=readSave(c),value=change(draft);c=readSave(draft);return {c,value,revision:1};};
 await settleSlot(edit,c.id,T+1000,true);itemRoot(c);const paid=structuredClone(c);await settleSlot(edit,c.id,T+1000,true);assert.deepEqual(c,paid);assert.equal(c.inventory.hpPill,1);
});

test('existing lock, cooldown, pill-limit and full-vital rejections append no root or gameplay change',()=>{
 for(const guard of ['locked','cooldown','limit','full']){
  const c=autoItemFixture('AUTO-06','guard-'+guard);
  if(guard==='locked')c.journey.locked.hpPill=true;
  if(guard==='cooldown')c.journey.pillReady.hpPill=T+1000;
  if(guard==='limit')c.battle.strategy.maxPills=0;
  if(guard==='full')c.hp=c.battle.p.hp=c.battle.p.s.hp;
  assert.deepEqual(readSave(c),c);const before=structuredClone(c);assert.throws(()=>consume(c,'hpPill',T,true));assert.deepEqual(c,before);assert.equal(c.battle.combatEvents,undefined);
 }
});

test('external automatic item receipts survive legacy Master1 completion without adding legacy pill fields',()=>{
 const c=autoItemFixture('AUTO-06','legacy-finish');delete c.phamGioi;c.battle.masterRules=1;delete c.battle.masterRuntime;assert.deepEqual(readSave(c),c);
 consume(c,'hpPill',T,true);itemRoot(c);retreat(c,T);assert.equal(c.battle,null);assert.equal(Object.hasOwn(c.journey.lastFight,'pills'),false);itemRoot(c);assert.deepEqual(readSave(c),c);
});
