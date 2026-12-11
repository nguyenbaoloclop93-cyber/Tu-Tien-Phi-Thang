import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave,previewImport} from '../dist/game/storage.js';
import {makeGear} from '../dist/game/equipment.js';
import {stats} from '../dist/game/stats.js';
import {ownerGearCommand,ownerUpgradeQuote} from '../dist/game/site-master/owner-equipment.js';
import {ownerEquipmentControls} from '../dist/ui/owner-equipment-views.js';
import {startBattle} from '../dist/game/combat.js';

const T=1796956800000;
function fixture(slot='armor'){
 const c=createCharacter({name:'Trang bị giữ sinh lực',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'owner-equipment-vitals'},T);
 c.stage=40;c.realmLevel=60;c.stones='100000';c.inventory.mat01=100;
 const base='gear_m4_character_'+slot+'_1',high=makeGear(c,base,3,'QA high capacity',T),low=makeGear(c,base,0,'QA lower capacity',T);
 ownerGearCommand(c,{op:'equip',owner:'character',uid:high.uid,slot},'initial-equipment',0,T);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;assert.deepEqual(readSave(c),c);return {c,high,low,slot};
}
function unrelatedPreserved(c,before){const actual=structuredClone(c);actual.hp=before.hp;actual.journey.mp=before.journey.mp;actual.journey.equipped=structuredClone(before.journey.equipped);actual.ownerEquipment=structuredClone(before.ownerEquipment);actual.logs=structuredClone(before.logs);assert.deepEqual(actual,before);}
function apply(c,params,tx='change'){return ownerGearCommand(c,params,tx,c.ownerEquipment.revision,T);}

for(const [slot,field] of [['armor','hp'],['spiritBead','mana']])for(const operation of ['unequip','replace'])test('owner '+operation+' '+slot+' at full '+field+' clamps only to the actual new capacity and stays readable',()=>{
 const {c,low}=fixture(slot),before=structuredClone(c),prior=stats(c),params=operation==='unequip'?{op:'unequip',owner:'character',slot}:{op:'equip',owner:'character',uid:low.uid,slot};
 assert.equal(apply(c,params).ok,true);const after=stats(c);assert(after[field]<prior[field]);assert.equal(field==='hp'?c.hp:c.journey.mp,after[field]);assert.deepEqual(readSave(c),c);unrelatedPreserved(c,before);
 assert.deepEqual(c.journey.gear,before.journey.gear);assert.equal(c.ownerEquipment.receipts.length,before.ownerEquipment.receipts.length+1);assert.equal(c.ownerEquipment.revision,before.ownerEquipment.revision+1);
});

test('lower current HP and MP remain unchanged when equipment is removed',()=>{
 const {c}=fixture('armor');c.hp=100;c.journey.mp=100;assert.deepEqual(readSave(c),c);const before=structuredClone(c);
 apply(c,{op:'unequip',owner:'character',slot:'armor'});assert.equal(c.hp,100);assert.equal(c.journey.mp,100);assert.deepEqual(readSave(c),c);unrelatedPreserved(c,before);
});

test('equipping a higher-capacity item never heals the character or refills mana',()=>{
 const {c,high,low,slot}=fixture('spiritBead');apply(c,{op:'equip',owner:'character',uid:low.uid,slot},'lower-first');
 c.hp=100;c.journey.mp=100;assert.deepEqual(readSave(c),c);const before=structuredClone(c),oldMax=stats(c).mana;
 apply(c,{op:'equip',owner:'character',uid:high.uid,slot},'higher-next');assert(stats(c).mana>oldMax);assert.equal(c.hp,before.hp);assert.equal(c.journey.mp,before.journey.mp);assert.deepEqual(readSave(c),c);unrelatedPreserved(c,before);
});

test('a paid capacity upgrade retains its exact quote and does not heal to the new maximum',()=>{
 const {c,high}=fixture('armor'),before=structuredClone(c),quote=ownerUpgradeQuote(c,'character',high.uid,'enhance'),prior=stats(c).hp;
 assert.equal(quote.available,true);assert.equal(quote.chance,1);apply(c,{op:'upgrade',owner:'character',uid:high.uid,type:'enhance',token:quote.token});
 assert(stats(c).hp>prior);assert.equal(c.hp,before.hp);assert.equal(c.journey.mp,before.journey.mp);assert.equal(BigInt(before.stones)-BigInt(c.stones),BigInt(quote.stones));for(const [id,n] of Object.entries(quote.cost))assert.equal(before.inventory[id]-c.inventory[id],n);assert.deepEqual(readSave(c),c);
});

test('replay, stale revision, transaction collision and battle refusal keep whole state unchanged',()=>{
 const {c}=fixture('armor'),request={op:'unequip',owner:'character',slot:'armor'},rev=c.ownerEquipment.revision;apply(c,request,'once');c.hp=100;c.journey.mp=100;assert.deepEqual(readSave(c),c);let before=structuredClone(c);
 assert.equal(ownerGearCommand(c,request,'once',rev,T).replayed,true);assert.deepEqual(c,before);
 assert.throws(()=>ownerGearCommand(c,{...request,slot:'spiritBead'},'once',rev,T),/Mã giao dịch/);assert.deepEqual(c,before);
 assert.throws(()=>ownerGearCommand(c,request,'stale',rev,T),/vừa thay đổi/);assert.deepEqual(c,before);
 const b=fixture('armor').c;startBattle(b,'wolf',T);assert.deepEqual(readSave(b),b);before=structuredClone(b);assert.throws(()=>apply(b,request,'battle'),/ngoài trận/);assert.deepEqual(b,before);
});

test('failed equipment preflight cannot clamp vitals, debit resources or add a receipt',()=>{
 for(const mode of ['locked','missing','wrong-slot']){const {c,low}=fixture('armor');if(mode==='locked')c.journey.gear.find(g=>g.uid===low.uid).locked=true;assert.deepEqual(readSave(c),c);const before=structuredClone(c);
  assert.throws(()=>apply(c,{op:'equip',owner:'character',uid:mode==='missing'?'g999':low.uid,slot:mode==='wrong-slot'?'spiritBead':'armor'}));assert.deepEqual(c,before);
 }
});

// Actual owner UI dispatch with a strict transaction double, not a real IndexedDB browser.
function writer(c){const store={current:readSave(c),backup:readSave(c),revision:1,writes:0};return {store,get:()=>store.current,mutate:async fn=>{const draft=readSave(store.current),result=fn(draft,T);assert(!result?.then);const next=readSave(draft);store.backup=store.current;store.current=next;store.revision++;store.writes++;return result;}};}
function controls(w){const notices=[],ctx={},noop=()=>{};return {notices,ctx,ui:ownerEquipmentControls({ctx,get:w.get,mutate:w.mutate,refresh:noop,notify:x=>notices.push(x)})};}
function submitEquip(ui,values){const original=globalThis.FormData;globalThis.FormData=class {get(k){return values[k]??null;}};try{return ui.submit({id:'owner-equip'});}finally{globalThis.FormData=original;}}

test('actual owner unequip UI commits a reader-valid character at full HP and preserves the exact backup',async()=>{
 const {c}=fixture('armor'),w=writer(c),{ui,notices}=controls(w),before=structuredClone(w.store.current);
 assert.equal(await ui.handle('ownerUnequip:character:armor:'+c.ownerEquipment.revision),true);assert.equal(w.store.writes,1);assert.equal(w.store.current.hp,stats(w.store.current).hp);assert(w.store.current.hp<before.hp);assert.deepEqual(w.store.backup,before);assert.deepEqual(readSave(w.store.current),w.store.current);assert.equal(notices.length,1);unrelatedPreserved(w.store.current,before);
});

test('actual owner equip form can replace a mana item at full MP without losing the save',async()=>{
 const {c,low}=fixture('spiritBead'),w=writer(c),{ui,notices}=controls(w),before=structuredClone(w.store.current),run=submitEquip(ui,{owner:'character',slot:'spiritBead',uid:low.uid,revision:c.ownerEquipment.revision});
 assert.equal(typeof run,'function');await run();assert.equal(w.store.writes,1);assert.equal(w.store.current.journey.equipped.spiritBead,low.uid);assert.equal(w.store.current.journey.mp,stats(w.store.current).mana);assert(w.store.current.journey.mp<before.journey.mp);assert.deepEqual(w.store.backup,before);assert.deepEqual(readSave(w.store.current),w.store.current);assert.equal(notices.length,1);unrelatedPreserved(w.store.current,before);
});

test('raw and envelope previews remain pure after the normalized gear transaction',()=>{
 const {c}=fixture('armor');apply(c,{op:'unequip',owner:'character',slot:'armor'});const envelope={id:c.id,current:structuredClone(c),backup:structuredClone(c),opaque:{kept:true}},before=structuredClone(envelope);
 assert.deepEqual(previewImport(envelope).character,c);assert.deepEqual(envelope,before);assert.equal(c.saveVersion,8);
});
