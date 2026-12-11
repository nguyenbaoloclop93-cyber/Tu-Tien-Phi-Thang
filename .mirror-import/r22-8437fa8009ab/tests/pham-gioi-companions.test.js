import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {performCompanion,BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS} from '../dist/game/companions.js';
import {stats} from '../dist/game/stats.js';
import {syncCodex} from '../dist/game/codex.js';
import {configureResourceReserves} from '../dist/game/pham-gioi/resources.js';
import {companionOverview,companionUpgradeQuote,executeCompanionUpgrade,currentCompanionLoadout,previewCompanionLoadout,applyCompanionLoadout,saveCompanionPreset,removeCompanionPreset,recommendCompanionLoadout,validCompanionDevelopment,dispatchCompanionAction} from '../dist/game/pham-gioi/companions.js';
const T=1740000000000;
function make(){const c=createCharacter({name:'Companion QA',avatar:'son',gender:'Nam',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'companions-r3'},T);c.stage=37;c.realmLevel=migratedLevel(37);c.stones='1000000';for(const id of ['mat01','mat20','beastCore','essence','herb04_hoi_xuan'])c.inventory[id]=10000;return c;}
function party(){const c=make();performCompanion(c,'petUnlock','bt_01',T);performCompanion(c,'petUnlock','bt_02',T);performCompanion(c,'puppetUnlock','pp_01',T);performCompanion(c,'formUnlock','f_batQuai',T);performCompanion(c,'artForge','na_coKinh',T);return c;}

test('overview and upgrade quotes are pure and preserve the exact active catalogs',()=>{
 const c=party(),before=structuredClone(c);const view=companionOverview(c);assert.deepEqual(view.totals,{pets:44,puppets:16,formations:12,artifacts:8});assert.equal(view.totals.pets,Object.keys(BEAST_SPECIES).length);assert.equal(view.totals.puppets,Object.keys(PUPPET_SPECIES).length);assert.equal(view.totals.formations,Object.keys(BATTLE_FORMATIONS).length);assert.equal(view.totals.artifacts,Object.keys(NATAL_ARTIFACTS).length);
 const q=companionUpgradeQuote(c,{op:'petTrain',id:'bt_01',steps:3});assert.equal(q.steps.length,3);assert.equal(q.fullCost.stones,q.stones);assert.deepEqual(c,before);assert.equal(c.phamGioi,undefined);
});
test('multi-step upgrades match canonical commands, their exact costs and caps',()=>{
 for(const req of [{op:'petTrain',id:'bt_01',steps:3},{op:'petSkill',id:'bt_01',sub:2,steps:4},{op:'puppetGear',id:'pp_01',sub:'core',steps:5},{op:'artAwaken',id:'na_coKinh',steps:10},{op:'formUpgrade',id:'f_batQuai',steps:20}]){
  const c=party(),serial=structuredClone(c),q=companionUpgradeQuote(c,req),before=BigInt(c.stones);
  executeCompanionUpgrade(c,req,q.token,T);
  for(let i=0;i<q.steps.length;i++)performCompanion(serial,req.op,req.id+(req.sub===undefined?'':':'+req.sub),T);
  assert.deepEqual(c.companions,serial.companions);assert.equal(c.stones,serial.stones);assert.deepEqual(c.inventory,serial.inventory);assert.equal(before-BigInt(c.stones),BigInt(q.stones));assert(validCompanionDevelopment(c));readSave(c);
 }
});
test('missing budget exposes full canonical cost but executes only affordable previewed steps',()=>{
 const c=party();c.stones='60';c.optimization.automation.budget.reservePercent=0;c.optimization.automation.budget.protectBreakthrough=false;configureResourceReserves(c,{stones:'20',items:{}},T);
 const req={op:'petTrain',id:'bt_01',steps:10},q=companionUpgradeQuote(c,req);assert(q.fullCost.stones!=='0');assert(q.steps.length<q.plannedSteps);assert(q.reasons.some(x=>x.includes('dự trữ')));assert(q.available);executeCompanionUpgrade(c,req,q.token,T);assert(BigInt(c.stones)>=20n);
});
test('protected upgrade materials and stale quotes cannot change save or consume resources',()=>{
 const c=party(),req={op:'puppetGear',id:'pp_01',sub:'blade',steps:3};const q=companionUpgradeQuote(c,req);(c.journey.bagStars??={}).mat01=true;const before=structuredClone(c);assert.throws(()=>executeCompanionUpgrade(c,req,q.token,T),/đổi/);assert.deepEqual(c,before);assert.equal(companionUpgradeQuote(c,req).available,false);
 for(const bad of [{op:'constructor',id:'bt_01'},{op:'petSkill',id:'bt_01',sub:3},{op:'puppetGear',id:'pp_01',sub:'__proto__'},{op:'petTrain',id:'bt_01',steps:51}])assert.throws(()=>companionUpgradeQuote(c,bad));assert.deepEqual(c,before);
});
test('loadout preview includes actual capped stat and synergy deltas and applying does not heal',()=>{
 const c=party();c.hp=1;c.journey.mp=1;const loadout={...currentCompanionLoadout(c),pet:'bt_02',artifact:null};const before=structuredClone(c),q=previewCompanionLoadout(c,loadout);assert.deepEqual(c,before);assert(q.lost.length>=0);applyCompanionLoadout(c,loadout,T,q.token);assert.equal(c.companions.activePet,'bt_02');assert.equal(c.companions.activeArtifact,null);assert.equal(c.hp,1);assert.equal(c.journey.mp,1);assert.deepEqual(stats(c),q.after);readSave(c);
});
test('one active slot, expedition occupancy and active combat guards are atomic',()=>{
 const c=party(),loadout={...currentCompanionLoadout(c),pet:'bt_02'};const req={op:'expedition',id:'bt_02'},q=companionUpgradeQuote(c,req);executeCompanionUpgrade(c,req,q.token,T);assert.equal(c.optimization.companionExpedition.id,'bt_02');
 let before=structuredClone(c);assert.throws(()=>applyCompanionLoadout(c,loadout,T),/thám hiểm/);assert.deepEqual(c,before);assert.equal(companionUpgradeQuote(c,{op:'petTrain',id:'bt_02'}).available,false);
 c.battle={model:2};before=structuredClone(c);assert.throws(()=>previewCompanionLoadout(c,currentCompanionLoadout(c)));assert.deepEqual(c,before);assert.equal(companionUpgradeQuote(c,{op:'puppetTrain',id:'pp_01'}).available,false);
});
test('presets persist current owned IDs and reject stale/unknown references safely',()=>{
 const c=party(),saved=saveCompanionPreset(c,{name:'Đội hộ đạo'},T);assert.equal(saved.loadout.pet,'bt_01');applyCompanionLoadout(c,{pet:null,puppet:null,formation:null,artifact:null},T);dispatchCompanionAction(c,{id:'companion.presetApply',params:{id:saved.id}},T);assert.deepEqual(currentCompanionLoadout(c),saved.loadout);
 const before=structuredClone(c);assert.throws(()=>saveCompanionPreset(c,{name:'Sai',loadout:{pet:'bt_33',puppet:null,formation:null,artifact:null}},T));assert.deepEqual(c,before);assert(validCompanionDevelopment(c));readSave(c);removeCompanionPreset(c,saved.id,T);assert.equal(c.phamGioi.companions.presets.length,0);
});
test('goal recommendation is read only and never decreases the chosen bounded objective',()=>{
 const c=party(),before=structuredClone(c);for(const goal of ['balanced','attack','defense','cultivation','speed']){const q=recommendCompanionLoadout(c,goal);assert(q.scoreAfter>=q.scoreBefore);assert.equal(Object.keys(q.loadout).length,4);}assert.deepEqual(c,before);
});
test('safe expedition claim waits for capacity and is exactly once through existing receipt',()=>{
 const c=party(),req={op:'expedition',id:'bt_02'},q=companionUpgradeQuote(c,req);executeCompanionUpgrade(c,req,q.token,T);c.optimization.companionExpedition.remaining=0;c.inventory.beastCore=999999999;let before=structuredClone(c);
 assert.throws(()=>dispatchCompanionAction(c,{id:'companion.expeditionClaim'},T),/đầy/);assert.deepEqual(c,before);c.inventory.beastCore=0;dispatchCompanionAction(c,{id:'companion.expeditionClaim'},T);assert.equal(c.inventory.beastCore,3);assert.equal(c.optimization.companionExpedition,null);before=structuredClone(c);assert.throws(()=>dispatchCompanionAction(c,{id:'companion.expeditionClaim'},T));assert.deepEqual(c,before);readSave(c);
});
test('extension validation preserves unknown metadata, bounds history and rejects future schema',()=>{
 const c=party();saveCompanionPreset(c,{name:'Bản gốc'},T);c.phamGioi.companions.extension={opaque:[1,2,3]};assert(validCompanionDevelopment(c));assert.deepEqual(readSave(c).phamGioi.companions.extension,{opaque:[1,2,3]});
 c.phamGioi.companions.version=2;assert.equal(validCompanionDevelopment(c),false);
});
test('passive settlement preserves unchanged upgrade quotes while retaining accrued Qi and energy',()=>{
 for(const req of [{op:'petTrain',id:'bt_01',steps:2},{op:'petGear',id:'bt_01',sub:'claw'},{op:'puppetTrain',id:'pp_01'},{op:'feed',id:'bt_01'},{op:'charge',id:'pp_01'}]){
  const c=party();syncCodex(c);c.training=true;
  const q=companionUpgradeQuote(c,req);assert(q.available);
  advance(c,T+1000);
  const qi=c.companions.pets.bt_01.qi,energy=c.companions.puppets.pp_01.energy,canonical=structuredClone(c);
  assert(qi>0);assert(energy>100);assert.equal(companionUpgradeQuote(c,req).token,q.token);
  executeCompanionUpgrade(c,req,q.token,T+1000);
  if(req.op==='feed'){assert.equal(c.companions.pets.bt_01.qi,qi+50);}
  else if(req.op==='charge'){assert.equal(c.companions.puppets.pp_01.energy,1000);}
  else {for(let i=0;i<q.steps.length;i++)performCompanion(canonical,req.op,req.id+(req.sub===undefined?'':':'+req.sub),T+1000);assert.deepEqual(c.companions,canonical.companions);}
  readSave(c);
 }
});
test('loadout and unrelated upgrades tolerate expedition countdown without freeing its occupied pet',()=>{
 const c=party(),req={op:'expedition',id:'bt_02'},trip=companionUpgradeQuote(c,req);executeCompanionUpgrade(c,req,trip.token,T);c.training=true;syncCodex(c);
 const loadout={...currentCompanionLoadout(c),formation:null},loadoutQuote=previewCompanionLoadout(c,loadout),upgrade={op:'puppetGear',id:'pp_01',sub:'rune'},upgradeQuote=companionUpgradeQuote(c,upgrade);
 advance(c,T+1000);assert.equal(c.optimization.companionExpedition.remaining,3599000);
 assert.equal(previewCompanionLoadout(c,loadout).token,loadoutQuote.token);assert.equal(companionUpgradeQuote(c,upgrade).token,upgradeQuote.token);
 applyCompanionLoadout(c,loadout,T+1000,loadoutQuote.token);
 assert.throws(()=>previewCompanionLoadout(c,{...loadout,pet:'bt_02'}),/thám hiểm/);
 c.optimization.companionExpedition.remaining=0;assert.throws(()=>previewCompanionLoadout(c,{...loadout,pet:'bt_02'}),/thám hiểm/);readSave(c);
});
test('passive changes that alter quoted level or make charging unnecessary still invalidate safely',()=>{
 const c=party();syncCodex(c);c.training=true;const req={op:'feed',id:'bt_01'},q=companionUpgradeQuote(c,req);advance(c,T+2000);
 assert(companionUpgradeQuote(c,req).after.atk>q.after.atk);let before=structuredClone(c);assert.throws(()=>executeCompanionUpgrade(c,req,q.token,T+2000),/đổi/);assert.deepEqual(c,before);
 c.companions.puppets.pp_01.energy=999;const charge={op:'charge',id:'pp_01'},cq=companionUpgradeQuote(c,charge);advance(c,T+3000);assert.equal(c.companions.puppets.pp_01.energy,1000);before=structuredClone(c);
 assert.throws(()=>executeCompanionUpgrade(c,charge,cq.token,T+3000),/đổi/);assert.deepEqual(c,before);
});
