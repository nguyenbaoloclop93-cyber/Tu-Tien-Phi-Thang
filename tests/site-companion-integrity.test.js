import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {performCompanion,tickCompanions} from '../dist/game/companions.js';
import {startBattle} from '../dist/game/combat.js';
import {stats} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {seedCompanionDevelopment} from '../dist/game/site-master/companion-development.js';
import {readSave,previewImport,importCopy,DATABASE_VERSION} from '../dist/game/storage.js';
import {OPT_VERSION} from '../dist/game/optimization/catalog.js';
import {settleSlot} from '../dist/game/settle.js';
import {companionsControls} from '../dist/ui/companions-views.js';

const T=1796954400000;
const CAP=999999999;
function make(stage=1){
 const c=createCharacter({name:'Đồng hành liên tục',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'site-companion-integrity'},T);
 c.stage=stage;c.realmLevel=migratedLevel(stage);c.stones='100000';c.inventory.mat01=100;
 performCompanion(c,'petUnlock','bt_01',T);c.training=true;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 return readSave(c);
}
const pet=c=>c.companions.pets.bt_01;
const resources=c=>structuredClone({rng:c.rng,stones:c.stones,inventory:c.inventory,marks:c.trades.marks,qualities:c.trades.qualities,level:pet(c).level,realm:pet(c).realm});

for(const offline of [false,true])test(`legacy pet practice follows elapsed time across real ${offline?'offline':'online'} advance frames`,()=>{
 for(const [stage,qi,carry] of [[1,5,500000],[37,59,500000]]){
  const initial=make(stage),whole=structuredClone(initial),split=structuredClone(initial),halves=structuredClone(initial);
  advance(whole,T+1000,offline);for(let i=1;i<=10;i++)advance(split,T+i*100,offline);advance(halves,T+500,offline);advance(halves,T+1000,offline);
  assert.equal(pet(whole).qi,qi);assert.equal(pet(whole).qiCarry,carry);
  assert.deepEqual(split.companions,whole.companions);assert.deepEqual(halves.companions,whole.companions);
  assert.deepEqual(resources(split),resources(initial));assert.deepEqual(resources(whole),resources(initial));
  assert.equal(split.qi,whole.qi,'Player cultivation is unchanged');assert.equal(split.carry,whole.carry);
  assert.deepEqual(readSave(split),split);
 }
});

test('uneven offline frames retain the exact pet fraction through save and import preview',()=>{
 const initial=make(),whole=structuredClone(initial);let split=structuredClone(initial);
 advance(whole,T+1000,true);
 for(const ms of [17,143,333,499,777,1000]){
  advance(split,T+ms,true);
  const envelope={id:split.id,current:JSON.parse(JSON.stringify(split)),backup:structuredClone(initial),opaque:{keep:'raw'}};
  const before=structuredClone(envelope),preview=previewImport(envelope);assert.deepEqual(envelope,before);
  split=preview.character;
 }
 assert.deepEqual(split.companions,whole.companions);assert.equal(pet(split).qi,5);assert.equal(pet(split).qiCarry,500000);
 const saved=structuredClone(split);advance(split,T+1000,true);assert.deepEqual(split,saved,'A repeated timestamp has no second award');
 assert.deepEqual(resources(split),resources(initial));
});

test('legacy optional carry is not created by reading and existing fractions survive copied imports',()=>{
 const c=make();pet(c).unknownMetadata={note:'keep',receipt:73};const before=structuredClone(c);
 assert.equal(pet(c).qiCarry,undefined);assert.deepEqual(readSave(c),before);assert.deepEqual(previewImport(c).character,before);assert.deepEqual(c,before);
 advance(c,T+100);assert.equal(pet(c).qi,0);assert.equal(pet(c).qiCarry,550000);
 const raw=structuredClone(c),copied=importCopy(raw);assert.deepEqual(raw,c);assert.notEqual(copied.id,c.id);assert.deepEqual(copied.companions,c.companions);
 advance(copied,T+200);assert.equal(pet(copied).qi,1);assert.equal(pet(copied).qiCarry,100000);
 assert.deepEqual(pet(copied).unknownMetadata,{note:'keep',receipt:73});assert.equal(copied.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.equal(OPT_VERSION,6);
});

test('adding Master development neither loses nor double counts an existing legacy fraction',()=>{
 const c=make(),control=structuredClone(c);seedCompanionDevelopment(control,'pet','bt_01');
 tickCompanions(c,100);assert.equal(pet(c).qiCarry,550000);seedCompanionDevelopment(c,'pet','bt_01');tickCompanions(c,900);tickCompanions(control,1000);
 assert.deepEqual(c.companions,control.companions);assert.equal(pet(c).qi,5);assert.equal(pet(c).qiCarry,500000);
 assert.deepEqual(resources(c),resources(control));assert.deepEqual(readSave(c),c);
});

test('pet Qi cap discards excess elapsed time and fractional Qi instead of banking it',()=>{
 const c=make();pet(c).qi=CAP-1;pet(c).qiCarry=900000;tickCompanions(c,20);
 assert.equal(pet(c).qi,CAP);assert.equal(pet(c).qiCarry,0);
 tickCompanions(c,10000);assert.equal(pet(c).qi,CAP);assert.equal(pet(c).qiCarry,0);
 pet(c).qi=CAP-1;tickCompanions(c,1);assert.equal(pet(c).qi,CAP-1);assert.equal(pet(c).qiCarry,5500);
 tickCompanions(c,181);assert.equal(pet(c).qi,CAP);assert.equal(pet(c).qiCarry,0);assert.deepEqual(readSave(c),c);
});

test('paused, inactive, maximum-level and nonpositive-duration practice do not change pet progress',()=>{
 const c=make(),initial=structuredClone(c);tickCompanions(c,0);tickCompanions(c,-100);assert.deepEqual(c,initial);
 c.training=false;let before=structuredClone(c);tickCompanions(c,1000);assert.deepEqual(c,before);
 c.training=true;c.companions.activePet=null;before=structuredClone(c);tickCompanions(c,1000);assert.deepEqual(c,before);
 c.companions.activePet='bt_01';pet(c).level=60;pet(c).qiCarry=12345;before=structuredClone(c);tickCompanions(c,1000);assert.deepEqual(c,before);readSave(c);
});

test('the existing optional pet carry reader rejects malformed fractions without changing raw input',()=>{
 const c=make();for(const carry of [-1,1000000,0.5,NaN,Infinity]){
  const raw=structuredClone(c);pet(raw).qiCarry=carry;const before=structuredClone(raw);assert.throws(()=>readSave(raw));assert.deepEqual(raw,before);
 }
 const raw=structuredClone(c);pet(raw).qiCarry=999999;assert.deepEqual(readSave(raw),raw);
});

function inBattle(){
 const c=make(37);c.training=false;
 performCompanion(c,'petUnlock','bt_02',T);performCompanion(c,'puppetUnlock','pp_01',T);performCompanion(c,'puppetUnlock','pp_02',T);
 for(const id of ['f_batQuai','f_tuLinh'])performCompanion(c,'formUnlock',id,T);
 for(const id of ['na_coKinh','na_vanKiem'])performCompanion(c,'artForge',id,T);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;startBattle(c,'wolf',T);return readSave(c);
}
function writer(initial){
 let stored=structuredClone(initial),commits=0;
 return {get stored(){return stored},get commits(){return commits},async edit(id,change){
  assert.equal(id,stored.id);const draft=readSave(stored),value=change(draft);const checked=readSave(draft);stored=checked;commits++;
  return {c:structuredClone(stored),value,revision:commits};
 }};
}

const deployCases=[
 ['petDeploy','pet','activePet','bt_01','bt_02'],
 ['puppetDeploy','puppet','activePuppet','pp_01','pp_02'],
 ['formDeploy','formation','activeFormation','f_batQuai','f_tuLinh'],
 ['artDeploy','artifact','activeArtifact','na_coKinh','na_vanKiem']
];
for(const [op,kind,activeKey,first,second] of deployCases){
 test(`direct ${op} denies both switching and recall during an actual battle without state changes`,()=>{
  const c=inBattle();for(const id of [first,second]){
   const before=structuredClone(c);assert.throws(()=>performCompanion(c,op,id,T),/giao chiến|đồng hành/);assert.deepEqual(c,before);
  }
  assert.equal(c.battle[kind].id,first);assert.equal(c.companions[activeKey],first);assert.deepEqual(readSave(c),c);
 });
 test(`the legacy ${op} UI route rejects before a settlement commit and preserves the raw battle`,async()=>{
  for(const id of [first,second]){
   const c=inBattle(),w=writer(c),messages=[];
   const controls=companionsControls({ctx:{},mutate:async fn=>(await settleSlot(w.edit,c.id,T,false,fn)).value.result,refresh(){},notify:m=>messages.push(m)});
   await assert.rejects(controls.handle('comp:'+op+':'+id),/giao chiến|đồng hành/);
   assert.equal(w.commits,0);assert.deepEqual(w.stored,c);assert.deepEqual(messages,[]);assert.equal(w.stored.battle[kind].id,first);
  }
 });
}

test('outside battle all four existing deploy UI routes keep one active owner and do not refill resources',async()=>{
 const c=make(37);performCompanion(c,'petUnlock','bt_02',T);performCompanion(c,'puppetUnlock','pp_01',T);performCompanion(c,'puppetUnlock','pp_02',T);
 for(const id of ['f_batQuai','f_tuLinh'])performCompanion(c,'formUnlock',id,T);
 for(const id of ['na_coKinh','na_vanKiem'])performCompanion(c,'artForge',id,T);
 c.companions.puppets.pp_02.energy=17;c.companions.puppets.pp_02.energyCarry=200000;
 const owned=x=>structuredClone({pets:x.companions.pets,puppets:x.companions.puppets,formations:x.companions.formations,artifacts:x.companions.artifacts});
 const money=c.stones,inventory=structuredClone(c.inventory),owners=owned(c),w=writer(c);
 const controls=companionsControls({ctx:{},mutate:async fn=>(await settleSlot(w.edit,c.id,T,false,fn)).value.result,refresh(){},notify(){}});
 for(const [op,,key,,id] of deployCases){
  await controls.handle('comp:'+op+':'+id);assert.equal(w.stored.companions[key],id);
  await controls.handle('comp:'+op+':'+id);assert.equal(w.stored.companions[key],null);
  await controls.handle('comp:'+op+':'+id);assert.equal(w.stored.companions[key],id);
 }
 assert.equal(w.commits,12);assert.equal(w.stored.stones,money);assert.deepEqual(w.stored.inventory,inventory);assert.deepEqual(owned(w.stored),owners);readSave(w.stored);
});
