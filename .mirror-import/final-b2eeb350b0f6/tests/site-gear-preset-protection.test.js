import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {GEAR} from '../dist/game/items.js';
import {makeGear,equip,unequipAll,findGear,cleanGear,dispose,saleValue,salvageYield,fuseGear,fuseInfo,quickFuseAll,enhance} from '../dist/game/equipment.js';
import {manageBuild} from '../dist/game/dao-play.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {learnJob} from '../dist/game/trades/state.js';
import {outfit} from '../dist/game/trades/artisan.js';
import {disposalQuote} from '../dist/game/pham-gioi/equipment.js';
import {ownerUpgradeQuote,ownerGearCommand} from '../dist/game/site-master/owner-equipment.js';
import {adventureControls} from '../dist/ui/adventure-actions.js';
import {forgeControls,forgeView} from '../dist/ui/forge-views.js';

const T=1796956800000;
function fixture(count=4){
 const c=createCharacter({name:'QA preset guard',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'preset-guard'},T);
 c.training=false;c.stones='100000';c.inventory.mat01=100;c.inventory.mat20=100;
 const ids=Array.from({length:count},()=>makeGear(c,'kiemTruc',0,'QA',T).uid);
 reserve(c,ids[1]);return {c:readSave(c),ids};
}
function reserve(c,uid,build='build5'){
 equip(c,uid,false,'weapon');manageBuild(c,'save',build);unequipAll(c);assert.deepEqual(readSave(c),c);
}
function unchanged(c,fn){const before=structuredClone(c);fn();assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);}
function rejected(c,fn){unchanged(c,()=>assert.throws(fn));}
// A strict transaction double exercises the real UI handler and readSave gates.
// It does not claim to be IndexedDB; integrated browser QA covers that layer.
function writer(input){
 const store={current:readSave(input),backup:readSave(input),revision:1,writes:0};
 return {store,get:()=>store.current,mutate:async fn=>{const draft=readSave(store.current),value=fn(draft,T);assert(!value?.then);const checked=readSave(draft);store.backup=store.current;store.current=checked;store.revision++;store.writes++;return value;}};
}
function bagUI(w,selected=[]){
 const shows=[],ctx={selected:new Set(selected)},noop=()=>{};
 const ui=adventureControls({ctx,get:w.get,mutate:w.mutate,show:(html,name)=>shows.push({html,name}),close:noop,render:noop,refresh:noop,go:noop,notify:noop,download:noop});
 return {ui,shows,ctx};
}

test('inactive preset union blocks disposal eligibility without changing saved rows',()=>{
 const {c,ids}=fixture();reserve(c,ids[1],'build1');assert.equal(Object.keys(c.journey.equipped).length,0);
 unchanged(c,()=>{assert.equal(cleanGear(c,findGear(c,ids[1])),false);assert.throws(()=>disposalQuote(c,[ids[1]]));});
 manageBuild(c,'delete','build5');assert.equal(cleanGear(c,findGear(c,ids[1])),false,'Other preset still retains the UID');
 manageBuild(c,'delete','build1');assert.equal(cleanGear(c,findGear(c,ids[1])),true);assert.deepEqual(readSave(c),c);
});

for(const mode of ['sell','salvage'])test('legacy '+mode+' rejects a mixed batch containing inactive preset gear atomically',()=>{
 const {c,ids}=fixture();rejected(c,()=>dispose(c,[ids[0],ids[1]],mode,T));
 const before={stones:BigInt(c.stones),mat:c.inventory.mat01},g=findGear(c,ids[0]),expected=mode==='sell'?saleValue(g):salvageYield(g,c);
 assert.equal(dispose(c,[ids[0]],mode,T),expected);assert(findGear(c,ids[1]));assert(!findGear(c,ids[0]));
 assert.equal(BigInt(c.stones)-before.stones,mode==='sell'?BigInt(expected):0n);assert.equal(c.inventory.mat01-before.mat,mode==='salvage'?expected:0);assert.deepEqual(readSave(c),c);
});

test('manual fusion refuses an inactive preset donor before spending or changing the target',()=>{
 const {c,ids}=fixture();rejected(c,()=>fuseGear(c,ids[0],[ids[1],ids[2]],T));
 const quote=fuseInfo(c,findGear(c,ids[0])),before=c.stones;fuseGear(c,ids[0],[ids[2],ids[3]],T);
 assert.equal(findGear(c,ids[0]).rarity,1);assert(findGear(c,ids[1]));assert.equal(BigInt(before)-BigInt(c.stones),BigInt(quote.stones));assert.deepEqual(readSave(c),c);
});

test('quick fusion refuses a group with only two unreserved gears without changing any state',()=>{
 const {c}=fixture(3);rejected(c,()=>quickFuseAll(c,1,T));
});

test('quick fusion skips saved preset UIDs while retaining ordinary free-gear economics',()=>{
 const {c,ids}=fixture(4),reserved=structuredClone(findGear(c,ids[1])),before={stones:BigInt(c.stones),mat:c.inventory.mat01},quote=fuseInfo(c,findGear(c,ids[0]));
 assert.equal(quickFuseAll(c,1,T),1);assert.deepEqual(findGear(c,ids[1]),reserved);assert.equal(c.journey.gear.length,2);
 assert.equal(before.stones-BigInt(c.stones),BigInt(quote.stones));assert.equal(before.mat-c.inventory.mat01,quote.cost.mat01);assert.deepEqual(readSave(c),c);
});

test('legacy forge UI cannot commit a reserved donor and its selector excludes that donor',async()=>{
 const {c,ids}=fixture(),w=writer(c),ctx={forgeTab:'fuse',forgeGear:ids[0],fuseSac:[ids[1],ids[2]]};
 const ui=forgeControls({ctx,get:w.get,mutate:w.mutate,refresh:()=>{},notify:()=>{}}),before=structuredClone(w.store);
 await assert.rejects(()=>ui.handle('forge:fuse:'+ids[0]));assert.deepEqual(w.store,before);
 const html=forgeView(w.get(),ctx);assert(!html.includes('data-act="forgeSac:'+ids[1]+'"'));assert(html.includes('data-act="forgeSac:'+ids[2]+'"'));assert.deepEqual(w.store,before);
});

test('legacy bag UI refuses reserved single items and excludes them from mixed batch previews',async()=>{
 for(const action of ['sellOne','salvageOne']){const {c,ids}=fixture(),w=writer(c),{ui,shows}=bagUI(w),before=structuredClone(w.store);await assert.rejects(()=>ui.handle(action,ids[1]));assert.equal(shows.length,0);assert.deepEqual(w.store,before);}
 const {c,ids}=fixture(),free=makeGear(c,'aoVai',0,'QA',T),w=writer(c),{ui,shows}=bagUI(w,[ids[1],free.uid]),before=structuredClone(w.store);
 assert.equal(await ui.handle('batchSell'),true);assert.equal(shows.length,1);assert(!shows[0].html.includes(GEAR.kiemTruc.name));assert(shows[0].html.includes(GEAR.aoVai.name));assert.deepEqual(w.store,before);
});

test('owner fusion quote refuses inactive preset donors without creating metadata',()=>{
 const {c,ids}=fixture();rejected(c,()=>ownerUpgradeQuote(c,'character',ids[0],'fuse',{donors:[ids[1],ids[2]]}));assert.equal(c.ownerEquipment,undefined);
});

test('owner inheritance cannot erase an inactive preset donor upgrade or commit its receipt',()=>{
 const {c,ids}=fixture();findGear(c,ids[1]).plus=5;assert.deepEqual(readSave(c),c);
 rejected(c,()=>ownerUpgradeQuote(c,'character',ids[0],'inherit',{donor:ids[1]}));assert.equal(c.ownerEquipment,undefined);
});

test('legacy artisan inheritance protects an inactive preset donor and permits an explicitly freed donor',()=>{
 const {c,ids}=fixture();c.stage=5;c.realmLevel=migratedLevel(5);learnJob(c,'smith');findGear(c,ids[1]).plus=5;assert.deepEqual(readSave(c),c);
 rejected(c,()=>outfit(c,'inherit',ids[0],ids[1]));manageBuild(c,'delete','build5');const before=BigInt(c.stones),xp=c.trades.jobs.smith.xp;
 outfit(c,'inherit',ids[0],ids[1]);assert.equal(findGear(c,ids[1]).plus,0);assert.equal(findGear(c,ids[0]).plus,5);assert.equal(before-BigInt(c.stones),20n);assert.equal(c.trades.jobs.smith.xp-xp,3);assert.deepEqual(readSave(c),c);
});

for(const type of ['fuse','inherit'])test('owner '+type+' rechecks preset membership after a previously valid quote',()=>{
 const {c,ids}=fixture();manageBuild(c,'save','build5');if(type==='inherit')findGear(c,ids[1]).plus=5;
 const options=type==='fuse'?{donors:[ids[1],ids[2]]}:{donor:ids[1]},q=ownerUpgradeQuote(c,'character',ids[0],type,options);assert(q.available);reserve(c,ids[1]);
 const params={op:'upgrade',owner:'character',uid:ids[0],type,options,token:q.token};rejected(c,()=>ownerGearCommand(c,params,'preset-stale-'+type,0,T));assert.equal(c.ownerEquipment,undefined);
});

test('preset protection permits upgrading a retained main gear and applying its build afterwards',()=>{
 const {c,ids}=fixture();enhance(c,ids[1],0,T);assert.equal(findGear(c,ids[1]).plus,1);
 fuseGear(c,ids[1],[ids[0],ids[2]],T);assert.equal(findGear(c,ids[1]).rarity,1);assert.deepEqual(manageBuild(c,'apply','build5'),[]);assert.equal(c.journey.equipped.weapon,ids[1]);assert.deepEqual(readSave(c),c);
});

test('explicitly removing all preset references permits inheritance under its unchanged contract',()=>{
 const {c,ids}=fixture();findGear(c,ids[1]).plus=5;manageBuild(c,'delete','build5');
 const options={donor:ids[1]},q=ownerUpgradeQuote(c,'character',ids[0],'inherit',options),params={op:'upgrade',owner:'character',uid:ids[0],type:'inherit',options,token:q.token},before=BigInt(c.stones);
 assert(ownerGearCommand(c,params,'free-inherit',0,T).ok);assert.equal(findGear(c,ids[1]).plus,0);assert.equal(findGear(c,ids[0]).plus,5);assert.equal(before-BigInt(c.stones),BigInt(q.stones));assert.deepEqual(readSave(c),c);
 const saved=structuredClone(c);assert(ownerGearCommand(c,params,'free-inherit',0,T).replayed);assert.deepEqual(c,saved);
});
