import {asR22} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {readSave} from '../dist/game/storage.js';
import {COMBAT_CUES,validCombatEvents} from '../dist/game/combat-events.js';
import {visit,startBattle} from '../dist/game/combat.js';
import {ENEMIES} from '../dist/game/world.js';
import {beforeR18RegionalCombatJournal} from './helpers/r18-regional-combat-journal-contract.js';
import {completeGlacierSideThrough,GLACIER_SIDE_ROWS} from './helpers/glacier-side-story-fixture.js';
import {completeShadowSideThrough,SHADOW_SIDE_ROWS} from './helpers/shadow-side-story-fixture.js';
import {completeSeaSideThrough,SEA_SIDE_ROWS} from './helpers/sea-side-story-fixture.js';
import {completeBattlefieldSideThrough,BATTLEFIELD_SIDE_ROWS} from './helpers/battlefield-side-story-fixture.js';

const cases=[
 {region:'glacier',material:'mat11',run:completeGlacierSideThrough,rows:GLACIER_SIDE_ROWS,textHash:'21d900e801c8a0ffedbf7991daab8e6ddeba32b7b6fa830170cde3ee1192ba78'},
 {region:'shadow',material:'mat13',run:completeShadowSideThrough,rows:SHADOW_SIDE_ROWS,textHash:'f1c702b0ddb38408d9d74afc91bf042bcd5651b52d2585d589b648249104269f'},
 {region:'sea',material:'mat15',run:completeSeaSideThrough,rows:SEA_SIDE_ROWS,textHash:'51795b382a14bfdb47bf2c47b1fef4d9d9b6ae04fdb119a9a843f3dd18b5ad16'},
 {region:'battlefield',material:'mat17',run:completeBattlefieldSideThrough,rows:BATTLEFIELD_SIDE_ROWS,textHash:'847ee26b44d3b7c1c8ac272b8dee836c66265e4352d75048ec28de5494286854'}
];
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
function differences(a,b,path='',out=[]){
 if(Object.is(a,b))return out;
 if(a&&b&&typeof a==='object'&&typeof b==='object')for(const key of new Set([...Object.keys(a),...Object.keys(b)]))differences(a[key],b[key],path?path+'.'+key:key,out);
 else out.push({path,before:a,after:b});
 return out;
}
function restoreExactTitles(c,entry){
 assert.equal(digest(Object.fromEntries(entry.rows.map(q=>[q.id,{nameVi:q.nameVi,desc:q.desc}]))),entry.textHash,'only frozen reviewed regional prose');
 const out=structuredClone(c),seen=new Set();
 for(const log of out.logs){
  const q=entry.rows.find(q=>log.text===q.nameVi+' · +'+q.rewardStones+' linh thạch.');if(!q)continue;
  assert.equal(out.missions.campaign.claimed[q.id],true);assert(!seen.has(q.id));seen.add(q.id);
  const old=entry.oldRows.find(row=>row.id===q.id);assert.equal(q.rewardStones,old.rewardStones);log.text=old.nameVi+' · +'+old.rewardStones+' linh thạch.';
 }
 assert.equal(seen.size,30,'exactly thirty canonical claim titles');return out;
}
for(const entry of cases){
 const region=entry.region;
 entry.before=JSON.parse(fs.readFileSync(new URL('./fixtures/site-'+region+'-side-canonical-before.json',import.meta.url),'utf8'));
 entry.oldRows=JSON.parse(fs.readFileSync(new URL('./fixtures/site-'+region+'-side-baseline.json',import.meta.url),'utf8')).before;
 entry.journal=JSON.parse(fs.readFileSync(new URL('./fixtures/r18-'+region+'-side-combat-journal.json',import.meta.url),'utf8'));
 let completed;entry.current=()=>completed??=entry.run();

 test('R18 '+region+' actual canonical full-state delta is exactly30 reviewed claim titles and the pinned completed journal',()=>{
  const raw=entry.current(),current={...raw,c:asR22(raw.c)},before=structuredClone(current),delta=differences(entry.before,current);
  assert.equal(delta.length,31);const titles=delta.filter(d=>/^c\.logs\.\d+\.text$/.test(d.path)),journals=delta.filter(d=>d.path==='c.journey.lastFight.combatEvents');
  assert.equal(titles.length,30);assert.equal(journals.length,1);assert.equal(journals[0].before,undefined);assert.deepEqual(journals[0].after,entry.journal.expectedJournal);
  const seen=new Set();for(const d of titles){const q=entry.rows.find(q=>d.after===q.nameVi+' · +'+q.rewardStones+' linh thạch.');assert(q);assert(!seen.has(q.id));seen.add(q.id);const old=entry.oldRows.find(row=>row.id===q.id);assert.equal(d.before,old.nameVi+' · +'+old.rewardStones+' linh thạch.');}
  const expected=structuredClone(current.c);delete expected.journey.lastFight.combatEvents;
  const projected=beforeR18RegionalCombatJournal(current.c,region);assert.notEqual(projected,current.c);assert.deepEqual(projected,expected);
  assert.deepEqual({c:restoreExactTitles(projected,entry),receipts:current.receipts,events:current.events},entry.before);
  assert.deepEqual(current,before);assert.deepEqual(readSave(current.c),current.c);
 });

 test('R18 '+region+' rejects absent and reader-valid changed or unknown journals instead of erasing them',()=>{
  const mutations=[
   c=>{delete c.journey.lastFight.combatEvents;},
   c=>{const row=c.journey.lastFight.combatEvents.roots[0],extra=COMBAT_CUES.find(cue=>!row.cues.includes(cue));assert(extra);row.cues.push(extra);},
   c=>{c.journey.lastFight.combatEvents.unreviewed={keep:true};},
   c=>{c.journey.lastFight.combatEvents.roots[0].unreviewed={keep:true};}
  ];
  for(const mutate of mutations){const c=structuredClone(entry.current().c);mutate(c);const before=structuredClone(c);assert.deepEqual(readSave(c),c);assert(validCombatEvents(c.journey.lastFight.combatEvents,c.journey.lastFight));assert.throws(()=>beforeR18RegionalCombatJournal(c,region));assert.deepEqual(c,before);}
 });

 test('R18 '+region+' refuses foreign character roots, another completed receipt and another fixed region',()=>{
  const mutations=[
   c=>{c.id='unreviewed-fixture-owner';},
   c=>{const j=c.journey.lastFight.combatEvents;for(const row of j.roots){row.characterId='foreign-root-owner';row.id=JSON.stringify([row.characterId,j.battleId,row.kind,row.ordinal]);}},
   c=>{const record=c.journey.lastFight,j=record.combatEvents;record.receipt=record.receipt.replace('/29/','/30/');j.battleId=record.receipt;for(const row of j.roots)row.id=JSON.stringify([row.characterId,j.battleId,row.kind,row.ordinal]);}
  ];
  for(const mutate of mutations){const c=structuredClone(entry.current().c);mutate(c);const before=structuredClone(c);assert(validCombatEvents(c.journey.lastFight.combatEvents,c.journey.lastFight));assert.deepEqual(readSave(c),c);assert.throws(()=>beforeR18RegionalCombatJournal(c,region));assert.deepEqual(c,before);}
  assert.throws(()=>beforeR18RegionalCombatJournal(entry.current().c,region==='glacier'?'shadow':'glacier'));
 });

 test('R18 '+region+' does not project a previous journal while a new valid canonical battle is active',()=>{
  const c=structuredClone(entry.current().c),enemyId=c.journey.lastFight.id;visit(c,ENEMIES[enemyId].area,c.lastAt);startBattle(c,enemyId,c.lastAt);assert(c.battle);assert.deepEqual(readSave(c),c);
  const before=structuredClone(c);assert.throws(()=>beforeR18RegionalCombatJournal(c,region));assert.deepEqual(c,before);
 });

 test('R18 '+region+' leaves unrelated valid money, RNG, inventory and unknown extension changes visible to the old whole-state oracle',()=>{
  for(const mutate of [c=>{c.stones=String(BigInt(c.stones)+1n);},c=>{c.rng=(c.rng+1)>>>0;},c=>{c.inventory[entry.material]++;},c=>{c.extensionForFuture.unreviewed='must remain visible';}]){
   const c=structuredClone(entry.current().c);mutate(c);assert.deepEqual(readSave(c),c);const before=structuredClone(c),expected=structuredClone(c);delete expected.journey.lastFight.combatEvents;
   const projected=beforeR18RegionalCombatJournal(c,region);assert.deepEqual(projected,expected);assert.deepEqual(c,before);
   assert.notDeepEqual(restoreExactTitles(projected,entry),entry.before.c,'unrelated changes must still fail the immutable gameplay oracle');
  }
 });
}

test('R18 journal projection rejects unknown region keys before selecting any fixed fixture',()=>{
 const c=cases[0].current().c,before=structuredClone(c);
 for(const region of ['unknown','mountain','__proto__','constructor','',null,undefined])assert.throws(()=>beforeR18RegionalCombatJournal(c,region),/unknown fixed R18 regional fixture/);
 assert.deepEqual(c,before);
});
