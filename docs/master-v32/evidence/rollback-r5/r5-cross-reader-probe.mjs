import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';

// Synthetic in-memory data only. No IndexedDB, localStorage, importSlot,
// account session, browser, checkout edits or production operation is used.
const workspace='/workspace/scratch/1f6a0ee39d00';
const output=path.join(workspace,'release-audit/r5-cross-reader');
fs.mkdirSync(output,{recursive:true});
const roots={R4:path.join(workspace,'site-compatible-r4'),R5:path.join(workspace,'site-compatible-r5')};
const digest=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
const json=x=>JSON.stringify(x,null,2)+'\n';
let storageAccess=0;
for(const key of ['indexedDB','localStorage','sessionStorage'])Object.defineProperty(globalThis,key,{configurable:true,get(){storageAccess++;throw Error('Forbidden persistent storage access: '+key);}});
const load=(v,file)=>import(pathToFileURL(path.join(roots[v],'dist/game',file)).href);
const [s4,s5,engine,equipment,items,dao,owners,mission,statsModule,combat,cultivationRecords]=await Promise.all([
 load('R4','storage.js'),load('R5','storage.js'),load('R5','engine.js'),load('R5','equipment.js'),
 load('R5','items.js'),load('R5','dao-play.js'),load('R5','site-master/owner-equipment.js'),
 load('R5','missions.js'),load('R5','stats.js'),load('R5','combat.js'),load('R5','pham-gioi/cultivation-records.js')
]);
const T=1796956800000;
const make=(id,at=T)=>engine.createCharacter({name:'R5 cross-reader QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'cross-reader-'+id},at);
const clone=structuredClone;
const readers={R4:s4,R5:s5};
const checks=[],cases=[];
function check(id,fn){try{const details=fn();checks.push({id,status:'PASS',...(details===undefined?{}:{details})});return true;}catch(error){checks.push({id,status:'FAILED',error:{name:error.name,message:error.message}});return false;}}
function fixture(id,build){try{const value=build();value.character.crossReaderProbe={synthetic:true,id,opaque:{retained:['future-extension',42,null]}};value.backup.crossReaderProbe={synthetic:true,id,opaque:{retained:['future-extension',42,null]}};cases.push({id,...value});}catch(error){const failure={id:id+':fixture',status:'FAILED',error:{name:error.name,message:error.message}};checks.push(failure);console.error(JSON.stringify(failure));}}
function facts(c){return {saveVersion:c.saveVersion,gearUIDs:c.journey.gear.map(g=>g.uid),gearHash:digest(c.journey.gear),equipped:c.journey.equipped,
 presetRefs:c.dao.builds.map(b=>({id:b.id,gear:b.gear,opaque:b.opaque})),ownerRevision:c.ownerEquipment?.revision,ownerReceipts:c.ownerEquipment?.receipts,
 daoReceipts:c.dao.receipts,mission:{day:c.missions.day,week:c.missions.week,clock:c.missions.clock,daily:c.missions.daily,weekly:c.missions.weekly},
 cultivation:c.phamGioi?.cultivation,qi:c.qi,carry:c.carry,rng:c.rng,stones:c.stones,inventoryHash:digest(c.inventory)};}

for(const slot of ['armor','spiritBead'])for(const op of ['unequip','replace'])fixture('owner-'+op+'-'+slot,()=>{
 const c=make(op+'-'+slot);c.stage=40;c.realmLevel=60;c.stones='100000';c.inventory.mat01=100;
 const base='gear_m4_character_'+slot+'_1',high=equipment.makeGear(c,base,3,'synthetic high',T),low=equipment.makeGear(c,base,0,'synthetic lower',T);
 owners.ownerGearCommand(c,{op:'equip',owner:'character',uid:high.uid,slot},'cross-init-'+slot,0,T);
 c.hp=statsModule.stats(c).hp;c.journey.mp=statsModule.stats(c).mana;
 const backup=clone(c),before=statsModule.stats(c),params=op==='unequip'?{op:'unequip',owner:'character',slot}:{op:'equip',owner:'character',uid:low.uid,slot};
 const result=owners.ownerGearCommand(c,params,'cross-change-'+slot,c.ownerEquipment.revision,T);
 const after=statsModule.stats(c),field=slot==='armor'?'hp':'mana',actual=slot==='armor'?c.hp:c.journey.mp;
 assert(result.ok);assert(after[field]<before[field]);assert.equal(actual,after[field]);assert.equal(c.ownerEquipment.receipts.length,backup.ownerEquipment.receipts.length+1);
 const beforeReplay=clone(c),replay=owners.ownerGearCommand(c,params,'cross-change-'+slot,backup.ownerEquipment.revision,T);assert(replay.replayed);assert.deepEqual(c,beforeReplay);
 return {character:c,backup,producer:'ownerGearCommand: equip high at full HP/MP, then '+op+' '+slot,
  expected:{oldCapacity:before[field],newCapacity:after[field],current:actual,ownerReceiptAdded:1,replayWrites:0}};
});

fixture('preset-all-38-slots',()=>{
 const c=make('preset38');c.stage=40;c.realmLevel=60;
 for(const slot of Object.keys(items.EQUIP_SLOTS)){
  const pattern=Object.values(items.GEAR).find(p=>(!p.ownerType||p.ownerType==='character')&&p.slot===slot&&p.stage<=c.stage);assert(pattern);
  equipment.equip(c,equipment.makeGear(c,pattern.id,0,'synthetic 38-slot loadout',T).uid,false,slot);
 }
 const build=c.dao.builds.find(b=>b.id==='build5');build.opaque={checkpoint:'keep',count:9};dao.manageBuild(c,'save','build5');
 const refs=clone(build.gear);assert.equal(Object.keys(refs).length,38);
 for(const slot of Object.keys(items.EQUIP_SLOTS))equipment.unequipSlot(c,slot);
 const backup=clone(c);assert.deepEqual(c.journey.equipped,{});assert.deepEqual(dao.manageBuild(c,'apply','build5'),[]);assert.deepEqual(c.journey.equipped,refs);
 return {character:c,backup,producer:'makeGear + equip all38 → manageBuild(save) → unequipSlot all38 → manageBuild(apply)',expected:{equippedSlots:38,presetRefs:38,allUIDsRetained:true}};
});

for(const [label,at,ms,expectedDay,expectedWeek,dailyCarry,weeklyCarry] of [
 ['midnight-carries',Date.UTC(2026,11,10,16,59,59,250),1950,'2026-12-11','2026-W50',200,950],
 ['monday-carries',Date.UTC(2026,11,13,16,59,59,250),2123,'2026-12-14','2026-W51',373,373]
])fixture(label,()=>{
 const c=make(label,at),backup=clone(c);engine.advance(c,at+ms,true);
 assert.equal(c.missions.day,expectedDay);assert.equal(c.missions.week,expectedWeek);assert.equal(c.missions.clock.dailyCarryMs,dailyCarry);assert.equal(c.missions.clock.weeklyCarryMs,weeklyCarry);
 mission.trackMission(c,'wins',25,c.lastAt);mission.trackMission(c,'forge',15,c.lastAt);
 const d=mission.claimDailyMission(c,'d_fight',c.lastAt),w=mission.claimWeeklyMission(c,'w_wins',c.lastAt),f=mission.claimWeeklyMission(c,'w_forge',c.lastAt);
 mission.claimActivityChest(c,'daily',25,c.lastAt);mission.claimActivityChest(c,'weekly',60,c.lastAt);
 const beforeReplay=clone(c);assert.throws(()=>mission.claimDailyMission(c,'d_fight',c.lastAt));assert.throws(()=>mission.claimWeeklyMission(c,'w_wins',c.lastAt));
 assert.throws(()=>mission.claimWeeklyMission(c,'w_forge',c.lastAt));
 assert.throws(()=>mission.claimActivityChest(c,'daily',25,c.lastAt));assert.throws(()=>mission.claimActivityChest(c,'weekly',60,c.lastAt));assert.deepEqual(c,beforeReplay);
 return {character:c,backup,producer:'advance offline across UTC+7 boundary; trackMission synthetic wins/forge events; daily + two weekly mission and chest handlers',expected:{day:expectedDay,week:expectedWeek,dailyCarryMs:dailyCarry,weeklyCarryMs:weeklyCarry,dailyClaim:!!c.missions.daily.claimed.d_fight,weeklyClaims:['w_wins','w_forge'].filter(id=>c.missions.weekly.claimed[id]),replayWrites:0,dailyReceipt:d,weeklyReceipt:w,forgeReceipt:f}};
});

fixture('master-critical-observation',()=>{
 const c=make('master-critical',Date.UTC(2026,11,10,3));
 c.master={version:2,revision:0,modifiers:[['qi_crit',.2],['qi_crit_mult',.2]].map(([statId,value])=>({sourceId:'qa:'+statId,targetId:'character',statId,value,operation:'add',scope:'permanent',origin:'master'}))};
 c.phamGioi={version:1};const backup=clone(c),info=engine.cultivationCriticalInfo(c);engine.advance(c,c.lastAt+2123,true);
 assert.equal(c.phamGioi.cultivation.detail.lastRoll.effectKey,info.effectKey);assert.equal(info.effectKey,'master:25:70');assert(cultivationRecords.validCultivationRecords(c.phamGioi.cultivation));
 assert.equal(cultivationRecords.cultivationCriticalStatistics(c).rolls,3);
 return {character:c,backup,producer:'existing site-master-cultivation-records fixture modifiers + advance 2123ms offline',expected:{effectKey:info.effectKey,observedRolls:3}};
});

const {migratedLevel}=await load('R5','realm-level.js');
fixture('active-dao-battle-snapshot',()=>{
 const c=make('dao-battle');c.stage=13;c.realmLevel=migratedLevel(13);c.stones='100000';
 for(const id of ['sword1','sword2','sword4'])if(!c.dao.library[id]?.learned){dao.grantBook(c,id);dao.perform(c,'learn',id);}
 dao.perform(c,'slot','sword1','heart');dao.perform(c,'slot','sword2','art1');dao.perform(c,'art','swordArt1');dao.perform(c,'art','swordArt2');
 c.hp=Math.floor(statsModule.stats(c).hp/2);c.journey.mp=Math.floor(statsModule.stats(c).mana/2);const backup=clone(c);
 combat.startBattle(c,'wolf',T);const before=clone(c);assert.throws(()=>dao.perform(c,'unslot','art1'),/kết thúc trận/i);assert.deepEqual(c,before);
 return {character:c,backup,producer:'grantBook/perform outside battle → startBattle → actual in-battle Dao edit refusal',expected:{battle:'wolf',skillSnapshot:c.battle.daoCombat.skills.map(x=>x.id),refusedEditWrites:0}};
});

const caseReports=[];
for(const item of cases){
 const {id,character:c,backup}=item,raw=clone(c),envelope={id:c.id,current:clone(c),backup:clone(backup),revision:17,opaqueEnvelope:{synthetic:true,keep:['history',42]},updatedAt:c.lastAt};
 const rawText=JSON.stringify(raw),envelopeText=JSON.stringify(envelope),beforeEnvelope=clone(envelope),rawHash=digest(rawText),envelopeHash=digest(envelopeText),expectedFacts=facts(c);
 fs.writeFileSync(path.join(output,id+'.raw.json'),json(raw));fs.writeFileSync(path.join(output,id+'.envelope.json'),json(envelope));
 for(const [label,reader] of Object.entries(readers)){
  check(id+':'+label+':save8-db3',()=>{assert.equal(c.saveVersion,8);assert.equal(reader.DATABASE_VERSION,3);});
  check(id+':'+label+':raw-read-pure',()=>{const loaded=reader.readSave(raw);assert.deepEqual(loaded,c);assert.deepEqual(facts(loaded),expectedFacts);assert.equal(JSON.stringify(raw),rawText);});
  check(id+':'+label+':raw-json-preview',()=>{const p=reader.previewImport(rawText);assert.deepEqual(p.character,c);assert.equal(p.source,'character');assert.equal(p.migrated,false);assert.equal(p.recovered,false);});
  check(id+':'+label+':envelope-selection',()=>{const p=reader.selectCopy(envelope);assert.equal(p.recovered,false);assert.deepEqual(p.c,c);assert.deepEqual(envelope,beforeEnvelope);});
  check(id+':'+label+':envelope-preview-pure',()=>{const p=reader.previewImport(envelope);assert.deepEqual(p.character,c);assert.equal(p.source,'current');assert.equal(p.migrated,false);assert.deepEqual(envelope,beforeEnvelope);});
  check(id+':'+label+':envelope-json-preview',()=>{const p=reader.previewImport(envelopeText);assert.deepEqual(p.character,c);assert.equal(p.recovered,false);assert.equal(p.migrated,false);});
  check(id+':'+label+':backup-read-pure',()=>{const prior=clone(envelope.backup);assert.deepEqual(reader.readSave(envelope.backup),prior);assert.deepEqual(envelope.backup,prior);});
  check(id+':'+label+':copied-import-only-new-id',()=>{const copy=reader.importCopy(envelope);assert.notEqual(copy.id,c.id);assert.equal(typeof copy.id,'string');const normalized=clone(copy);normalized.id=c.id;assert.deepEqual(normalized,c);assert.deepEqual(facts(copy),expectedFacts);assert.deepEqual(s4.readSave(copy),copy);assert.deepEqual(s5.readSave(copy),copy);assert.deepEqual(envelope,beforeEnvelope);});
 }
 check(id+':R5-R4-R5-json-roundtrip',()=>{const a=s5.readSave(JSON.parse(rawText)),b=s4.readSave(JSON.parse(JSON.stringify(a))),d=s5.readSave(JSON.parse(JSON.stringify(b)));assert.deepEqual(d,c);assert.equal(digest(JSON.stringify(d)),rawHash);});
 check(id+':all-sources-unchanged',()=>{assert.equal(digest(JSON.stringify(raw)),rawHash);assert.equal(digest(JSON.stringify(envelope)),envelopeHash);assert.deepEqual(raw,c);assert.deepEqual(envelope,beforeEnvelope);});
 caseReports.push({id,producer:item.producer,expected:item.expected,raw_sha256:rawHash,envelope_sha256:envelopeHash,preserved_facts:expectedFacts,files:[id+'.raw.json',id+'.envelope.json']});
}
const example=cases.find(x=>x.id==='midnight-carries')?.character??cases[0]?.character;
for(const [label,reader] of Object.entries(readers))check(label+':future-calendar-refusal-without-backup-fallback',()=>{
 const future=clone(example);future.missions.clock.policy='utc+7/future';const envelope={id:future.id,current:future,backup:clone(example),opaque:{keep:true}},before=clone(envelope);
 assert.throws(()=>reader.readSave(future),reader.NewerSave);assert.throws(()=>reader.selectCopy(envelope),reader.NewerSave);assert.throws(()=>reader.previewImport(envelope),reader.NewerSave);assert.deepEqual(envelope,before);
});
check('persistent-storage-access',()=>assert.equal(storageAccess,0));

const runtimeBefore=JSON.parse(fs.readFileSync(path.join(workspace,'release-audit/R5_CROSS_READER_RUNTIME_BEFORE.json')));
const runtimeAfter={created_at_utc:new Date().toISOString(),snapshots:{}};
for(const [label,root] of Object.entries(roots)){
 const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim();
 const files=git('ls-files','-z','dist').split('\0').filter(Boolean).sort();
 const rows=files.map(file=>{const b=fs.readFileSync(path.join(root,file));return {path:file,bytes:b.length,sha256:digest(b)};});
 const before=runtimeBefore.snapshots[label],release=JSON.parse(fs.readFileSync(path.join(root,'dist/release.json')));
 runtimeAfter.snapshots[label]={path:root,head:git('rev-parse','HEAD'),source_tree:git('rev-parse','HEAD:dist'),files:rows,runtime_inventory_sha256:digest(rows),release_id:release.release_id,declared_runtime_sha256:release.runtime_sha256};
 check(label+':runtime-bytes-unchanged-during-probe',()=>assert.deepEqual(rows,before.files));
}
const beforeR4=runtimeBefore.snapshots.R4;
check('R4-immutable-runtime-tree-matches82b8',()=>assert.equal(beforeR4.source_tree,execFileSync('git',['-C',roots.R4,'rev-parse','82b8fcff64d3471c345629e52e1b2ed14b33722a:dist'],{encoding:'utf8'}).trim()));
fs.writeFileSync(path.join(workspace,'release-audit/R5_CROSS_READER_RUNTIME_AFTER.json'),json(runtimeAfter));
const modulePaths=['dist/game/storage.js','dist/game/validate-dao.js','dist/game/missions.js','dist/game/engine.js','dist/game/pham-gioi/cultivation-records.js','dist/game/site-master/owner-equipment.js','dist/game/dao-play.js'];
const failures=checks.filter(x=>x.status!=='PASS');
const report={schema_version:1,task_id:'SITE-R5-CROSS-READER-01',checked_at_utc:new Date().toISOString(),status:failures.length?'FAILED':'VERIFIED',
 scope:'Synthetic R5 handler-produced Save8 characters read by immutable R4 and prepared R5 readers. No production rollback, deployment, persistent import, player data access or storage write was performed.',
 boundaries:{save_version:8,database_version:3,schema_change:false,reader_source_mutations:false,production_data:false,persistent_storage_accesses:storageAccess,full_suite_rerun:false,import_copy_allowed_difference:['character.id'],envelope_input_fields_preserved:true},
 runtimes:Object.fromEntries(Object.entries(runtimeAfter.snapshots).map(([label,r])=>[label,{head_before:runtimeBefore.snapshots[label].head,head_after:r.head,committed_dist_tree_before:runtimeBefore.snapshots[label].source_tree,committed_dist_tree_after:r.source_tree,runtime_inventory_sha256:r.runtime_inventory_sha256,declared_runtime_sha256:r.declared_runtime_sha256,release_id:r.release_id}])),
 modules:modulePaths.map(file=>({path:file,R4_sha256:digest(fs.readFileSync(path.join(roots.R4,file))),R5_sha256:digest(fs.readFileSync(path.join(roots.R5,file)))})),
 summary:{synthetic_cases:cases.length,checks:checks.length,passed:checks.length-failures.length,failed:failures.length},cases:caseReports,checks,
 interpretation:{candidate_rollback_reader:failures.length?'NOT_ESTABLISHED':'R4 can read the tested R5 saves without migration or field loss.',limitations:['This does not validate all possible player saves.','Actual browser storage, writer leases, service-worker rollback, authentication and Site publication were not exercised.','R4 retains behavior defects fixed by R5 even when its reader accepts the same save format.','Protected main/live Site/STABLE targets were not changed.'],recommendation:'Retain a forward-fix option. A source rollback remains a separate authorized deployment operation with browser and target checks.'},
 evidence:{probe:'release-audit/r5-cross-reader-probe.mjs',runtime_before:'release-audit/R5_CROSS_READER_RUNTIME_BEFORE.json',runtime_after:'release-audit/R5_CROSS_READER_RUNTIME_AFTER.json',synthetic_files:'release-audit/r5-cross-reader/',fixture_correction:{prior_attempt:'release-audit/SITE_R5_CROSS_READER_FIXTURE_ATTEMPT_01.json',reason:'The initial fixture tried to claim a60-point weekly chest after only the30-point w_wins mission. The real handler correctly refused. Added the existing w_forge event/claim to earn the required60 points; no runtime or acceptance rule was changed.'}}};
const reportPath=path.join(workspace,'release-audit/SITE_R5_CROSS_READER_QA.json');fs.writeFileSync(reportPath,json(report));
console.log(JSON.stringify({report:reportPath,sha256:digest(fs.readFileSync(reportPath)),status:report.status,summary:report.summary,failures},null,2));
process.exitCode=failures.length?1:0;
