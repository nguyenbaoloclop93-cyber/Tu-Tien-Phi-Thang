import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {makeGear} from '../dist/game/equipment.js';
import {GEAR,SLOTS} from '../dist/game/items.js';
import {gearSet} from '../dist/game/expansion/gear.js';
import {ARTIFACTS,FORMATIONS,SETS} from '../dist/game/expansion/catalog.js';
import {BEASTS,PUPPETS} from '../dist/game/expansion/companion-catalog.js';
import {acquireArtifact,assignArtifact,acquireFormation,assignFormation} from '../dist/game/expansion/artifacts.js';
import {acquireBeast,identifyCompanionEgg,advanceCompanions,hatchCompanion,craftPuppet,deployCompanion} from '../dist/game/expansion/companions.js';
import {SYNERGIES,synergies,activeSynergies,synergyBonuses,synergyCombatPlan,createCombatExpansion} from '../dist/game/expansion/synergy.js';

const elements=['kim','moc','thuy','hoa','tho'];
const paths={kim:'sword',moc:'beast',thuy:'soul',hoa:'spell',tho:'body'};
function character(){
 const c=createCharacter({name:'Performance parity QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'synergy-parity',difficulty:'normal'},1000);
 c.stage=stageForLevel(10,60);c.realmLevel=60;c.training=false;c.stones='1000000';
 Object.assign(c.inventory,{spiritEssence:10000,formationInk:10000,puppetCore:10000});return c;
}
function gear(c,element,selected=true){
 const set=Object.keys(SETS).find(id=>SETS[id].element===element);
 for(const slot of Object.keys(SLOTS)){
  const spec=Object.values(GEAR).find(g=>g.slot===slot&&gearSet({base:g.id})===set);if(!spec)continue;
  const g=makeGear(c,spec.id,5,'Synthetic parity gear',1000);g.plus=50;g.refine=25;
  if(selected)c.journey.equipped[slot]=g.uid;
 }
}
function artifacts(c,element,selected=true){
 const specs=Object.values(ARTIFACTS).filter(s=>s.element===element);
 for(const [i,role]of ['bound','combat','cultivation','exploration'].entries()){
  const spec=specs[i];acquireArtifact(c,spec.id);c.expansion.artifacts.owned[spec.id].level=10;
  if(selected)assignArtifact(c,role,spec.id);
 }
}
function formations(c,element,selected=true){
 for(const kind of ['combat','cultivation']){
  const spec=Object.values(FORMATIONS).find(s=>s.element===element&&s.kind===kind);
  acquireFormation(c,spec.id);c.expansion.formations.owned[spec.id].core=10;if(selected)assignFormation(c,spec.id);
 }
}
function beast(c,element,selected=true){
 const spec=Object.values(BEASTS).find(s=>s.element===element);
 acquireBeast(c,spec.id);identifyCompanionEgg(c);advanceCompanions(c,160000);hatchCompanion(c);
 if(selected)deployCompanion(c,'beast',spec.id);
}
function puppet(c,element,selected=true){
 const spec=Object.values(PUPPETS).find(s=>s.element===element);craftPuppet(c,spec.id);
 if(selected)deployCompanion(c,'puppet',spec.id);
}
function attune(c,element){c.dao.roots=[...elements];c.dao.foundation=5;c.dao.resolve=100;c.dao.primary=paths[element]}
function expectedBonuses(rows){
 const out={};for(const s of rows)for(const [stat,value]of Object.entries(s.bonuses))out[stat]=Math.min(.12,(out[stat]||0)+value);return out;
}
function assertParity(c,label){
 const before=structuredClone(c),all=synergies(c),expected=all.filter(s=>s.active);
 assert.equal(all.length,Object.keys(SYNERGIES).length,label+' retains every named synergy in the full UI view');
 assert.deepEqual(activeSynergies(c),expected,label+' returns the same active rows, requirements, names and values');
 assert.deepEqual(synergyBonuses(c),expectedBonuses(expected),label+' preserves additive caps');
 assert.deepEqual(synergyCombatPlan(c),expected.filter(s=>s.proc).map(({id,name,proc})=>({id,name,...proc})),label+' preserves proc order and cooldowns');
 const battle=createCombatExpansion(c);
 if(battle)assert.deepEqual(battle.active,expected.map(s=>s.id),label+' preserves battle receipt IDs');else assert.equal(expected.length,0);
 assert.deepEqual(c,before,label+' does not change RNG, state, receipts or inventory');return expected.length;
}

test('OPT performance: active-synergy fast path matches full evaluation across 320 loadout and cultivation combinations',()=>{
 let tested=0,active=0;
 for(const element of elements)for(let mask=0;mask<64;mask++){
  const c=character();if(mask&32)attune(c,element);
  if(mask&1)gear(c,element);if(mask&2)artifacts(c,element);if(mask&4)formations(c,element);
  if(mask&8)beast(c,element);if(mask&16)puppet(c,element);
  if(assertParity(c,element+' / '+mask))active++;tested++;
 }
 assert.equal(tested,320);assert(active>200,'the matrix exercises real bonuses as well as the empty fast path');
});

test('OPT performance: owned objects and actual selected instance IDs remain distinct in all 32 support combinations',()=>{
 let tested=0,empty;
 for(let mask=0;mask<32;mask++){
  const c=character();attune(c,'kim');
  gear(c,'kim',!!(mask&1));artifacts(c,'kim',!!(mask&2));formations(c,'kim',!!(mask&4));beast(c,'kim',!!(mask&8));puppet(c,'kim',!!(mask&16));
  assert(c.journey.gear.length>0,'every case has owned bag equipment');
  assert(Object.keys(c.expansion.artifacts.owned).length>0);assert(Object.keys(c.expansion.formations.owned).length>0);
  assert(Object.keys(c.expansion.companions.beasts).length>0);assert(Object.keys(c.expansion.companions.puppets).length>0);
  const selected=Object.values(c.journey.equipped).filter(Boolean);
  assert.equal(selected.length>0,!!(mask&1));
  for(const id of selected)assert(c.journey.gear.some(g=>g.uid===id),'equipment selection points to owned instance IDs');
  const active=assertParity(c,'owned/selected mask '+mask);if(mask===0){empty=c;assert.equal(active,0)}tested++;
 }
 assert.equal(tested,32);
 const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){for(const child of Object.values(value))freeze(child);Object.freeze(value)}return value};
 freeze(empty);assert.deepEqual(activeSynergies(empty),[]);assert.deepEqual(synergyBonuses(empty),{});
 assertParity(empty,'frozen inactive support');
});

// The display catalog is the independent, unchanged semantic reference. The
// lean validation path must recognize every same key/category without eagerly
// retaining those display descriptors during ordinary play.
import {codexCatalog,codexKeys,codexCategoryKeys,hasCodexKey,CODEX_CATEGORIES} from '../dist/game/expansion/sources.js';
import {codexProgress,validCollections,syncCollections} from '../dist/game/expansion/codex.js';
test('OPT lightweight collection index matches every display key and category',()=>{
 const catalog=codexCatalog(),keys=Object.keys(catalog);
 assert.deepEqual(codexKeys(),keys);assert.equal(Object.isFrozen(codexKeys()),true);
 for(const key of keys)assert.equal(hasCodexKey(key),true,key);
 for(const category of [...Object.keys(CODEX_CATEGORIES),'unrecognized'])
  assert.deepEqual(codexCategoryKeys(category),keys.filter(key=>catalog[key].category===category),category);
 for(const key of [null,undefined,1,{},'','constructor','__proto__','item:__proto__','gear:constructor','realm:-0','realm:01','realm:1.0','realm:999','realm:Infinity',...keys.map(key=>key+':unknown')])
  assert.equal(hasCodexKey(key),typeof key==='string'&&Object.hasOwn(catalog,key),String(key));
});
test('OPT collection counts, research and validation retain the full catalog contract',()=>{
 const c=character();syncCollections(c,c.lastAt);const catalog=codexCatalog(),keys=Object.keys(catalog);
 for(let i=0;i<keys.length;i+=7){c.expansion.codex.seen[keys[i]]=true;c.expansion.codex.research[keys[i]]=1+i%3}
 for(const category of [null,...Object.keys(CODEX_CATEGORIES)]){
  const rows=Object.values(catalog).filter(row=>!category||row.category===category);
  assert.deepEqual(codexProgress(c,category),{total:rows.length,seen:rows.filter(row=>c.expansion.codex.seen[row.key]).length,research:rows.reduce((sum,row)=>sum+(c.expansion.codex.research[row.key]||0),0)});
 }
 assert.equal(validCollections(c.expansion),true);
 const bad=structuredClone(c.expansion);bad.codex.seen['realm:01']=true;assert.equal(validCollections(bad),false);
 const forged=structuredClone(c.expansion);forged.codex.claimed.push('item:missing');assert.equal(validCollections(forged),false);
});
