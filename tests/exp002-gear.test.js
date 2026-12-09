import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {stats,normalizeVitals} from '../dist/game/stats.js';
import {GEAR,GOODS,SLOTS} from '../dist/game/items.js';
import {makeGear,equip,enhance,quickEnhance,dispose,gearValues} from '../dist/game/equipment.js';
import {gearLimits,ARTIFACTS,FORMATIONS} from '../dist/game/expansion/catalog.js';
import {refineGear,previewReroll,acceptReroll,socketGem,fuseGem,fuseGear,transferGear,resonance} from '../dist/game/expansion/gear.js';
import {acquireArtifact,assignArtifact,upgradeArtifact,artifactBonuses,acquireFormation,assignFormation,upgradeFormation,formationBonus} from '../dist/game/expansion/artifacts.js';
const T=1796832000000;
function fixture(realm=10){const c=createCharacter({name:'Injected gear QA',avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'gear-r2'},T);c.stage=realm?1+(realm-1)*4:0;c.realmLevel=realm?1:0;c.stones='10000000';for(const id of Object.keys(GOODS))c.inventory[id]=100000;c.training=false;return c;}
const gear=(c,q=1,base='kiemTruc')=>makeGear(c,base,q,'Synthetic QA',T);
test('R2: 20 distinct slots have actual equipment patterns and all unlock caps reach50/25/5',()=>{
 assert.equal(Object.keys(SLOTS).length,20);assert.equal(new Set(Object.values(SLOTS)).size,20);
 for(const slot of Object.keys(SLOTS))assert(Object.values(GEAR).some(g=>g.slot===slot),slot);
 let prior={slots:0,enhance:0,refine:0,sockets:0};
 for(let r=0;r<=10;r++){const limits=gearLimits(fixture(r));for(const key of Object.keys(prior))assert(limits[key]>=prior[key],key);prior=limits;}
 assert.deepEqual(prior,{slots:20,enhance:50,refine:25,sockets:5});
});
test('R2: enhancement max50 and refinement25 persist, hard limits never consume resources',()=>{
 const c=fixture(),g=gear(c);for(let i=0;i<50;i++){let n=0;while(g.plus===i&&n++<9)enhance(c,g.uid,i,T);assert.equal(g.plus,i+1);}
 for(let i=0;i<25;i++)refineGear(c,g.uid,i);
 const before=structuredClone(c);assert.throws(()=>enhance(c,g.uid,50,T));assert.throws(()=>refineGear(c,g.uid,25));assert.deepEqual(c,before);
 assert.equal(readSave(c).journey.gear[0].plus,50);assert.equal(readSave(c).journey.gear[0].refine,25);
});
test('R2: early gates refuse unavailable slots and upgrades without destroying legacy items',()=>{
 const c=fixture(1),g=gear(c);g.plus=15;
 const before=structuredClone(c);assert.throws(()=>enhance(c,g.uid,15,T));assert.deepEqual(c,before);assert.equal(readSave(c).journey.gear[0].plus,15);
 const shoulder=gear(c,1,'exp_shoulder_thanhvan');assert.throws(()=>equip(c,shoulder.uid));
});
test('R2: quick enhance obeys budget, locks and maximum attempts',()=>{
 const c=fixture(),a=gear(c),b=gear(c,1,'aoVai');equip(c,a.uid);equip(c,b.uid);const money=BigInt(c.stones);
 const result=quickEnhance(c,{target:50,attempts:100,budget:60},T);assert(result.attempts<=100);assert(result.stones<=60);assert.equal(BigInt(c.stones),money-BigInt(result.stones));
 c.journey.locked.mat01=true;const before=structuredClone(c);assert.equal(quickEnhance(c,{target:50,budget:1000},T).attempts,0);assert.deepEqual(c,before);
});
test('R2: reroll keeps original until accepted, locks exact values and rejects replay',()=>{
 const c=fixture(),g=gear(c,6);g.affix={crit:.04,pierce:.05,leech:.02};const original={...g.affix};
 const candidate=previewReroll(c,g.uid,['crit','pierce']);assert.deepEqual(g.affix,original);assert.equal(candidate.affix.crit,.04);assert.equal(candidate.affix.pierce,.05);
 const locked=structuredClone(c);assert.throws(()=>previewReroll(c,g.uid,[]));assert.deepEqual(c,locked);
 acceptReroll(c,g.uid,candidate.revision,false);assert.deepEqual(g.affix,original);assert.throws(()=>acceptReroll(c,g.uid,candidate.revision,true));
 const next=previewReroll(c,g.uid,[]);acceptReroll(c,g.uid,next.revision,true);assert.deepEqual(g.affix,next.affix);readSave(c);
});
test('R2: all five sockets apply stats and replacement/removal conserves gems',()=>{
 const c=fixture(),g=gear(c);const base=gearValues(g),a=c.inventory.gem_ruby_10,b=c.inventory.gem_jade_10;
 for(let i=0;i<5;i++)socketGem(c,g.uid,i,'gem_ruby_10');assert.equal(c.inventory.gem_ruby_10,a-5);assert(gearValues(g).atk>base.atk);
 socketGem(c,g.uid,4,'gem_jade_10');assert.equal(c.inventory.gem_ruby_10,a-4);assert.equal(c.inventory.gem_jade_10,b-1);
 for(let i=0;i<5;i++)socketGem(c,g.uid,i,null);assert.equal(c.inventory.gem_ruby_10,a);assert.equal(c.inventory.gem_jade_10,b);assert.deepEqual(gearValues(g),base);readSave(c);
});
test('R2: gem fusion is exact3→1, max10 and locked stock fails atomically',()=>{
 const c=fixture(),a=c.inventory.gem_ruby_1,b=c.inventory.gem_ruby_2;
 assert.equal(fuseGem(c,'gem_ruby_1'),'gem_ruby_2');assert.equal(c.inventory.gem_ruby_1,a-3);assert.equal(c.inventory.gem_ruby_2,b+1);
 c.journey.locked.gem_ruby_1=true;const before=structuredClone(c);assert.throws(()=>fuseGem(c,'gem_ruby_1'));assert.throws(()=>fuseGem(c,'gem_ruby_10'));assert.deepEqual(c,before);
});
test('R2: fusion uses three same type/quality/realm, inherits maxima and refunds donor gems',()=>{
 const c=fixture(),a=gear(c,2),b=gear(c,2),d=gear(c,2);a.plus=4;b.plus=12;d.refine=7;socketGem(c,b.uid,0,'gem_jade_5');const before=c.inventory.gem_jade_5;
 const result=fuseGear(c,[a.uid,b.uid,d.uid]);assert.equal(result.uid,a.uid);assert.equal(result.rarity,3);assert.equal(result.plus,12);assert.equal(result.refine,7);assert.equal(c.inventory.gem_jade_5,before+1);assert.equal(c.journey.gear.length,1);readSave(c);
});
test('R2: fusion never consumes worn, locked, favorite, wrong type or duplicate gear',()=>{
 const c=fixture(),a=gear(c,1),b=gear(c,1),d=gear(c,1),wrong=gear(c,1,'aoVai');
 for(const ids of [[a.uid,a.uid,b.uid],[a.uid,b.uid,wrong.uid]]){const before=structuredClone(c);assert.throws(()=>fuseGear(c,ids));assert.deepEqual(c,before)}
 for(const flag of ['locked','protected']){d[flag]=true;const before=structuredClone(c);assert.throws(()=>fuseGear(c,[a.uid,b.uid,d.uid]));assert.deepEqual(c,before);d[flag]=false;}
 equip(c,d.uid);const before=structuredClone(c);assert.throws(()=>fuseGear(c,[a.uid,b.uid,d.uid]));assert.deepEqual(c,before);
});
test('R2: inheritance moves upgrades only once and salvage returns socketed gems',()=>{
 const c=fixture(),a=gear(c),b=gear(c);a.plus=10;a.refine=5;socketGem(c,a.uid,0,'gem_ruby_3');transferGear(c,a.uid,b.uid);
 assert.equal(a.plus,0);assert.equal(a.refine,0);assert.equal(b.plus,10);assert.equal(b.refine,5);assert.equal(b.gems[0],'gem_ruby_3');assert.throws(()=>transferGear(c,a.uid,b.uid));
 const count=c.inventory.gem_ruby_3;dispose(c,[b.uid],'salvage',T);assert.equal(c.inventory.gem_ruby_3,count+1);readSave(c);
});
test('R2: full twenty-slot resonance reaches declared sums and remains bounded',()=>{
 const c=fixture();for(const slot of Object.keys(SLOTS)){const base=Object.values(GEAR).find(g=>g.slot===slot);const g=gear(c,9,base.id);g.plus=50;g.refine=25;g.gems=Array(5).fill('gem_ruby_10');equip(c,g.uid);}
 const r=resonance(c);assert.equal(r.totals.enhance,1000);assert.equal(r.totals.refine,500);assert.equal(r.totals.gems,1000);assert.equal(r.totals.quality[9],20);assert(Object.values(r.bonuses).every(n=>n>=0&&n<=.25));normalizeVitals(c);readSave(c);
});
test('R2: dedicated artifact roles enforce uniqueness and upgrade dependencies',()=>{
 assert.equal(Object.keys(ARTIFACTS).length,36);assert.equal(new Set(Object.values(ARTIFACTS).map(x=>x.kind)).size,6);
 const c=fixture(),id=Object.keys(ARTIFACTS)[0];acquireArtifact(c,id);assignArtifact(c,'bound',id);
 const before=structuredClone(c);assert.throws(()=>assignArtifact(c,'combat',id));assert.throws(()=>acquireArtifact(c,id));assert.throws(()=>upgradeArtifact(c,id,'awakening'));assert.deepEqual(c,before);
 for(let i=1;i<10;i++)upgradeArtifact(c,id,'level');upgradeArtifact(c,id,'awakening');upgradeArtifact(c,id,'spirit');assert(artifactBonuses(c).atk>0);readSave(c);
});
test('R2: formations onecombat+oneutility, fivepieces and context-specific effects',()=>{
 assert.equal(Object.keys(FORMATIONS).length,30);const c=fixture(),ids=['formation_combat_1','formation_cultivation_1','formation_craft_1'];for(const id of ids)acquireFormation(c,id);
 assignFormation(c,ids[0]);assignFormation(c,ids[1]);assert(formationBonus(c,'combat')>0);assert(formationBonus(c,'cultivation')>0);assert.equal(formationBonus(c,'craft'),0);
 const old=c.expansion.formations.owned[ids[0]].core;upgradeFormation(c,ids[0],0);assert.equal(c.expansion.formations.owned[ids[0]].core,old+1);
 assignFormation(c,ids[2]);assert.equal(formationBonus(c,'cultivation'),0);assert(formationBonus(c,'craft')>0);assert.equal(c.expansion.formations.combat,ids[0]);readSave(c);
});
test('R2: save8 rejects malformed enhancement sockets and maintains input immutability',()=>{
 const c=fixture(),g=gear(c),original=structuredClone(c);for(const mutate of [x=>x.journey.gear[0].plus=51,x=>x.journey.gear[0].refine=26,x=>x.journey.gear[0].gems=['gem_ruby_11'],x=>x.expansion.artifacts.slots.hacked=null]){const broken=structuredClone(c);mutate(broken);assert.throws(()=>readSave(broken));}assert.deepEqual(c,original);assert.equal(readSave(c).saveVersion,8);
});
