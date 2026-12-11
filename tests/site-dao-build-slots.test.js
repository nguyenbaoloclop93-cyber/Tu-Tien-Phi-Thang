import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {GEAR,EQUIP_SLOTS,LEGACY_EQUIP_SLOTS} from '../dist/game/items.js';
import {makeGear,equip} from '../dist/game/equipment.js';
import {manageBuild} from '../dist/game/dao-play.js';
import {readSave,previewImport,importCopy,DATABASE_VERSION} from '../dist/game/storage.js';
import {OPT_VERSION} from '../dist/game/optimization/catalog.js';

const T=1796956800000;
function fixture(slots=Object.keys(EQUIP_SLOTS)){
 const c=createCharacter({name:'QA 38 ô cấu hình',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'dao-catalog-slots'},T);
 c.stage=40;c.realmLevel=60;
 for(const slot of slots){
  const pattern=Object.values(GEAR).find(p=>(!p.ownerType||p.ownerType==='character')&&p.slot===slot&&p.stage<=c.stage);
  assert(pattern,'real pattern for '+slot);equip(c,makeGear(c,pattern.id,0,'QA catalog slots',T).uid,false,slot);
 }
 c.dao.builds.find(b=>b.id==='build5').opaque={checkpoint:'retained',count:9};
 assert.deepEqual(readSave(c),c);return c;
}
function save(c){manageBuild(c,'save','build5');return c.dao.builds.find(b=>b.id==='build5');}
function preservedExceptBuild(c,before,id){const allowed=structuredClone(c);allowed.dao.builds[allowed.dao.builds.findIndex(b=>b.id===id)]=structuredClone(before.dao.builds.find(b=>b.id===id));assert.deepEqual(allowed,before);}
function refusesRead(c){const before=structuredClone(c);assert.throws(()=>readSave(c),/Dữ liệu|cấu hình|hợp lệ|giới hạn/);assert.deepEqual(c,before);}

for(const count of [31,38])test('saving an actual '+count+'-slot loadout remains readable without dropping existing slot IDs',()=>{
 const slots=Object.keys(EQUIP_SLOTS).slice(0,count),c=fixture(slots),before=structuredClone(c),b=save(c);
 assert.equal(slots.length,count);assert.deepEqual(b.gear,before.journey.equipped);assert.deepEqual(b.opaque,{checkpoint:'retained',count:9});preservedExceptBuild(c,before,b.id);
 const raw=structuredClone(c);assert.deepEqual(readSave(c),raw);assert.deepEqual(c,raw);assert.equal(Object.keys(b.gear).length,count);
});

test('all 38 saved refs apply through the real action and survive a save/load round trip',()=>{
 const c=fixture(),b=save(c),stored=readSave(c);assert.deepEqual(stored.dao.builds.find(x=>x.id===b.id).gear,c.journey.equipped);
 stored.journey.equipped={};assert.deepEqual(readSave(stored),stored);const before=structuredClone(stored),expected=structuredClone(stored);expected.journey.equipped=structuredClone(b.gear);
 assert.deepEqual(manageBuild(stored,'apply',b.id),[]);assert.deepEqual(stored,expected);assert.deepEqual(readSave(stored),expected);assert.equal(Object.keys(stored.journey.equipped).length,38);
 assert.deepEqual(stored.journey.gear,before.journey.gear);assert.notEqual(stored.journey.equipped,stored.dao.builds.find(x=>x.id===b.id).gear);
});

test('create and copy retain 38 refs with the existing preset count and serial rules',()=>{
 const c=fixture(),before=structuredClone(c);manageBuild(c,'create','','Đủ 38 ô');const first=c.dao.builds.at(-1);
 assert.deepEqual(first.gear,before.journey.equipped);assert.deepEqual(readSave(c),c);assert.equal(c.dao.buildSerial,before.dao.buildSerial+1);
 manageBuild(c,'copy',first.id,'Bản sao đủ ô');const copied=c.dao.builds.at(-1);assert.deepEqual(copied.gear,first.gear);assert.notEqual(copied.gear,first.gear);assert.deepEqual(readSave(c),c);
 while(c.dao.builds.length<12)manageBuild(c,'copy',first.id,'Cấu hình '+c.dao.builds.length);
 assert.deepEqual(readSave(c),c);const full=structuredClone(c);assert.throws(()=>manageBuild(c,'copy',first.id,'Thừa'),/12 cấu hình/);assert.deepEqual(c,full);
});

test('a 38-ref preset and unknown metadata survive raw/envelope preview and copied import without granting items',()=>{
 const c=fixture();save(c);const raw=structuredClone(c),envelope={id:c.id,current:structuredClone(c),backup:structuredClone(c),opaque:{retained:true}},before=structuredClone(envelope);
 assert.deepEqual(readSave(c),raw);assert.deepEqual(previewImport(envelope).character,raw);assert.deepEqual(envelope,before);assert.deepEqual(c,raw);
 const copied=importCopy(envelope);assert.notEqual(copied.id,c.id);assert.deepEqual(copied.dao.builds,raw.dao.builds);assert.deepEqual(copied.journey.gear,raw.journey.gear);assert.deepEqual(copied.journey.equipped,raw.journey.equipped);assert.deepEqual(copied.inventory,raw.inventory);assert.equal(copied.stones,raw.stones);assert.equal(copied.rng,raw.rng);assert.deepEqual(readSave(copied),copied);assert.deepEqual(envelope,before);
 assert.equal(copied.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.equal(OPT_VERSION,6);
});

test('existing 30-slot presets and optional legacy fields retain their exact round-trip behavior',()=>{
 const c=fixture(Object.keys(LEGACY_EQUIP_SLOTS)),b=save(c);delete b.autoArts;
 assert.equal(Object.keys(b.gear).length,30);const raw=structuredClone(c);assert.deepEqual(readSave(c),raw);assert.deepEqual(c,raw);
 c.journey.equipped={};assert.deepEqual(manageBuild(c,'apply',b.id),[]);assert.deepEqual(c.journey.equipped,b.gear);assert.deepEqual(readSave(c),c);assert.deepEqual(b.opaque,{checkpoint:'retained',count:9});
});

test('a known-slot map at the new bound does not authorize an unknown slot name',()=>{
 const c=fixture(Object.keys(LEGACY_EQUIP_SLOTS)),b=save(c);b.gear.unknownSlot=b.gear.weapon;assert.equal(Object.keys(b.gear).length,31);refusesRead(c);
});

test('a 39th ref remains invalid and reader rejection cannot remove or repair the invalid source',()=>{
 const c=fixture(),b=save(c);b.gear.futureSlot=b.gear.weapon;assert.equal(Object.keys(b.gear).length,39);refusesRead(c);
});

test('gear ref type and UID constraints remain strict at the existing slot names',()=>{
 const c=fixture(Object.keys(LEGACY_EQUIP_SLOTS));save(c);
 for(const invalid of ['g0','g1000000000000000',1,null,'missing']){const raw=structuredClone(c);raw.dao.builds.find(b=>b.id==='build5').gear.weapon=invalid;refusesRead(raw);}
 for(const invalid of [[],null,42]){const raw=structuredClone(c);raw.dao.builds.find(b=>b.id==='build5').gear=invalid;refusesRead(raw);}
});

test('a readable 38-ref historical preset with a missing UID still refuses atomic apply without changing the old loadout',()=>{
 const c=fixture(),b=save(c),missing=b.gear.fateSeal;c.journey.equipped={};c.journey.gear=c.journey.gear.filter(g=>g.uid!==missing);
 const before=structuredClone(c);assert.deepEqual(readSave(c),before);assert.throws(()=>manageBuild(c,'apply',b.id),/Cấu hình có trang bị/);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});
