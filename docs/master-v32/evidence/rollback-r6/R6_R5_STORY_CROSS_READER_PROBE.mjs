import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const roots={r5:'/workspace/scratch/1f6a0ee39d00/site-compatible-r5',r6:'/workspace/scratch/1f6a0ee39d00/site-compatible-r6'};
const out='/workspace/scratch/1f6a0ee39d00/scope-audit/r6-r5-story-cross-reader';
fs.mkdirSync(out,{recursive:true});
const sha=x=>createHash('sha256').update(x).digest('hex');
const jsonSha=x=>sha(JSON.stringify(x));
const snapshot=root=>{
 const manifestPath=path.join(root,'docs/SITES_RUNTIME_MANIFEST.json'),manifest=JSON.parse(fs.readFileSync(manifestPath));
 const rows=manifest.files.map(row=>{const bytes=fs.readFileSync(path.join(root,'dist',row.path));return{path:row.path,bytes:bytes.length,sha256:sha(bytes)};});
 assert.deepEqual(rows,manifest.files,'every actual runtime file must match its prepared manifest');
 const actualRuntimeSha256=jsonSha(rows);assert.equal(actualRuntimeSha256,manifest.runtime_sha256);
 return {head:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),releaseId:manifest.release_id,runtimeSha256:actualRuntimeSha256,manifestSha256:sha(fs.readFileSync(manifestPath)),runtimeFiles:rows.length,modules:rows.filter(r=>r.path.endsWith('.js')),rows};
};
const before=Object.fromEntries(Object.entries(roots).map(([key,root])=>[key,snapshot(root)]));
const r5RuntimeSourceCommit='d0176c822187f9b8792f5393ec5346caf7ef4798';
const r5AnchoredManifest=JSON.parse(execFileSync('git',['show',r5RuntimeSourceCommit+':docs/SITES_RUNTIME_MANIFEST.json'],{cwd:roots.r5,encoding:'utf8'}));
assert.deepEqual(before.r5.rows,r5AnchoredManifest.files,'R5 may add documentation commits but must retain the exact d0176c8 runtime bytes');
assert.equal(before.r6.runtimeSha256,'f46881d67eb991675c165f90118051dbe05b9af31d160d61ed897067250d3bca');
let dbTouches=0;
Object.defineProperty(globalThis,'indexedDB',{configurable:true,get(){dbTouches++;throw Error('Persistent database access is forbidden in this pure probe');}});
const mod=(root,rel)=>import(pathToFileURL(path.join(root,'dist',rel)).href);
const [e6,s6,s5,story6,story5,campaign6,campaign5,combat6,stats6,eq6,items6,world6,catalog5]=await Promise.all([
 mod(roots.r6,'game/engine.js'),mod(roots.r6,'game/storage.js'),mod(roots.r5,'game/storage.js'),mod(roots.r6,'game/site-master/story.js'),mod(roots.r5,'game/site-master/story.js'),mod(roots.r6,'game/site-master/campaign.js'),mod(roots.r5,'game/site-master/campaign.js'),mod(roots.r6,'game/combat.js'),mod(roots.r6,'game/stats.js'),mod(roots.r6,'game/equipment.js'),mod(roots.r6,'game/items.js'),mod(roots.r6,'game/world.js'),mod(roots.r5,'game/site-master/campaign-catalog.js')
]);
const checks=[];
function check(name,fn){fn();checks.push({name,status:'PASS'});}
const T=1796964000000;
const c=e6.createCharacter({name:'QA R6 qua reader R5',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'cross-reader-r6-r5-story'},T);
// Deliberately synthetic high-stage/high-power fixture. Progress and claim
// receipts below are produced by actual event/claim handlers, not a playthrough.
c.stage=40;c.realmLevel=60;
c.master={version:2,modifiers:['atk','hp'].map(statId=>({sourceId:'qa:crossreader:'+statId,targetId:'character',statId,value:1000000,operation:'add',scope:'permanent',origin:'master'}))};
c.hp=stats6.stats(c).hp;c.journey.mp=stats6.stats(c).mana;
const gearBase=Object.values(items6.GEAR).find(g=>(!g.ownerType||g.ownerType==='character')&&g.stage===0);
assert(gearBase);const createdGear=eq6.makeGear(c,gearBase.id,0,'Synthetic cross-reader fixture',T);
check('initial synthetic character is accepted unchanged by both readers',()=>{assert.deepEqual(s6.readSave(c),c);assert.deepEqual(s5.readSave(c),c);});
story6.reconcileStory(c,T);campaign6.ensureCampaign(c);
const claims=[];
let backupBeforeEnding;
function actualEvent(q){
 if(q.event==='areaEntered'){combat6.visit(c,q.targetId,c.lastAt);story6.reconcileStory(c,c.lastAt);}
 else if(q.event==='npcTalked'){const npc=campaign6.NPCS.find(n=>n.id===q.targetId);combat6.visit(c,npc.areaId,c.lastAt);campaign6.talkToNpc(c,npc.id,c.lastAt);}
 else if(q.event==='enemyDefeated'||q.event==='bossDefeated'){
  for(let i=0;i<q.goal;i++){
   c.journey.area=world6.ENEMIES[q.targetId].area;c.journey.visits[c.journey.area]=3;
   c.hp=stats6.stats(c).hp;c.journey.mp=stats6.stats(c).mana;
   combat6.startBattle(c,q.targetId,c.lastAt);e6.advance(c,c.lastAt+90000);assert.equal(c.journey.lastFight.result,'win');story6.reconcileStory(c,c.lastAt);
  }
 }else if(q.event==='trialCompleted'){
  c.hp=stats6.stats(c).hp;c.journey.mp=stats6.stats(c).mana;
  campaign6.startWorldTrial(c,q.targetId,combat6.startBattle,combat6.visit,c.lastAt);e6.advance(c,c.lastAt+90000);campaign6.reconcileCampaign(c,c.lastAt);
  assert.equal(c.missions.campaign.trials[q.targetId].completed,true);
 }else assert.equal(q.event,'storyChoice');
}
const selected=[...story6.STORY_QUESTS.filter(q=>q.realm===0),...campaign6.CAMPAIGN_QUESTS.filter(q=>q.realm===0&&q.kind==='main')];
assert.equal(selected.length,20);
for(const q of selected){
 actualEvent(q);
 if(q.id==='master.quest.00.main.20')backupBeforeEnding=structuredClone(c);
 const beforeStones=BigInt(c.stones),claim=q.kind?campaign6.claimCampaignQuest:story6.claimStoryQuest,result=claim(c,q.id,c.lastAt);
 assert.equal(result.claimed,true);assert.equal(BigInt(c.stones)-beforeStones,BigInt(q.rewardStones));
 const paid=structuredClone(c);assert.equal(claim(c,q.id,c.lastAt).claimed,false);assert.deepEqual(c,paid);
 claims.push({id:q.id,title:q.objective||q.nameVi,expectedReward:q.rewardStones,actualReward:Number(BigInt(c.stones)-beforeStones),duplicateNoOp:true});
}
const current=structuredClone(c),envelope={id:c.id,current:structuredClone(c),backup:backupBeforeEnding,revision:73,qaEnvelope:{synthetic:true,note:'Keep envelope bytes intact during read-only inspection'}};
check('R6 handlers produced twenty canonical once-only claims including the new campaign title and ending',()=>{
 assert.equal(claims.length,20);assert.equal(c.missions.story.completedChapters[0],'master.quest.00.main.20');
 assert.equal(c.missions.campaign.claimed['master.quest.00.main.05'],true);assert.equal(c.missions.campaign.claimed['master.quest.00.main.20'],true);
 assert(c.logs.some(l=>l.text.includes('Lâm An và lối cũ')));assert(c.logs.some(l=>l.text.includes('Khép ký sự Thanh Vân')));
 assert.equal(c.journey.gear.find(g=>g.uid===createdGear.uid).base,gearBase.id);
 assert.equal(typeof c.missions.campaign.lastReceipt,'string');assert(c.missions.campaign.lastReceipt.length>0);
});
const beforeDuplicate=structuredClone(c);
campaign6.reconcileCampaign(c,c.lastAt);campaign6.reconcileCampaign(c,c.lastAt);
check('replayed actual completed battle receipt is a full-state no-op in R6',()=>assert.deepEqual(c,beforeDuplicate));
const fixturePaths={raw:path.join(out,'r6-village-current.json'),envelope:path.join(out,'r6-village-envelope.json'),backup:path.join(out,'r6-village-before-ending.json')};
for(const [kind,obj] of [['raw',current],['envelope',envelope],['backup',backupBeforeEnding]])fs.writeFileSync(fixturePaths[kind],JSON.stringify(obj,null,2)+'\n');
for(const [label,reader,story,campaign] of [['R5',s5,story5,campaign5],['R6',s6,story6,campaign6]]){
 const raw=JSON.parse(fs.readFileSync(fixturePaths.raw)),row=JSON.parse(fs.readFileSync(fixturePaths.envelope)),rawText=JSON.stringify(raw),rowText=JSON.stringify(row);
 check(label+' raw read preserves every field and input bytes',()=>{assert.deepEqual(reader.readSave(raw),current);assert.equal(JSON.stringify(raw),rawText);});
 check(label+' envelope selection preserves current and leaves entire envelope untouched',()=>{assert.deepEqual(reader.selectCopy(row),{c:current,recovered:false});assert.equal(JSON.stringify(row),rowText);});
 check(label+' preserved pre-ending backup is accepted unchanged',()=>assert.deepEqual(reader.readSave(row.backup),backupBeforeEnding));
 check(label+' raw JSON import-preview preserves UID/state without migration',()=>{const p=reader.previewImport(rawText);assert.deepEqual(p.character,current);assert.equal(p.source,'character');assert.equal(p.recovered,false);assert.equal(p.migrated,false);assert.equal(p.fromVersion,8);assert.equal(p.toVersion,8);assert.equal(JSON.stringify(raw),rawText);});
 check(label+' envelope JSON import-preview preserves UID/state and original envelope bytes',()=>{const p=reader.previewImport(rowText);assert.deepEqual(p.character,current);assert.equal(p.source,'current');assert.equal(p.recovered,false);assert.equal(p.migrated,false);assert.equal(JSON.stringify(row),rowText);});
 check(label+' object import-preview is pure for raw and envelope forms',()=>{assert.deepEqual(reader.previewImport(raw).character,current);assert.deepEqual(reader.previewImport(row).character,current);assert.equal(JSON.stringify(raw),rawText);assert.equal(JSON.stringify(row),rowText);});
 const replay=reader.readSave(raw),beforeReplay=structuredClone(replay);
 check(label+' all twenty duplicate claims preserve rewards logs UIDs proofs and every other field',()=>{for(const q of selected){const claim=q.kind?campaign.claimCampaignQuest:story.claimStoryQuest;assert.equal(claim(replay,q.id,replay.lastAt).claimed,false);}assert.deepEqual(replay,beforeReplay);});
 check(label+' duplicate actual battle receipt remains a full-state no-op after reload',()=>{campaign.reconcileCampaign(replay,replay.lastAt);campaign.reconcileCampaign(replay,replay.lastAt);assert.deepEqual(replay,beforeReplay);});
}
const projection=q=>Object.fromEntries(Object.entries(q).filter(([k])=>k!=='nameVi'&&k!=='desc'));
check('all550 quest gameplay fields are identical across R5 and R6',()=>{
 assert.deepEqual([...story6.STORY_QUESTS,...campaign6.CAMPAIGN_QUESTS].map(projection),[...story5.STORY_QUESTS,...catalog5.CAMPAIGN_QUESTS].map(projection));
});
check('no persistent database API was touched',()=>assert.equal(dbTouches,0));
const after=Object.fromEntries(Object.entries(roots).map(([key,root])=>[key,snapshot(root)]));
check('R5 and R6 runtime bytes/module hashes are identical at the start and end',()=>{for(const key of ['r5','r6']){assert.deepEqual(after[key].rows,before[key].rows);assert.deepEqual(after[key].modules,before[key].modules);assert.equal(after[key].manifestSha256,before[key].manifestSha256);}});
const report={taskId:'SITE-R6-R5-STORY-CROSS-READER',status:'VERIFIED',createdAt:new Date().toISOString(),scope:'Bounded pure cross-reader compatibility probe for the twenty existing village main quests; not production rollback certification or natural progression.',roots,before,after,checks,summary:{passed:checks.length,failed:0,actualQuestClaims:claims.length,actualQuestRewards:claims.reduce((n,x)=>n+x.actualReward,0),characterId:current.id,originalGearUid:createdGear.uid,allGearUids:current.journey.gear.map(g=>g.uid),saveVersion:current.saveVersion,databaseVersion:s6.DATABASE_VERSION,storyVersion:current.missions.story.version,campaignVersion:current.missions.campaign.version,optimizationVersion:current.optimization.version,canonicalProof:current.missions.story.completedChapters[0],battleReceipt:current.missions.campaign.lastReceipt,logs:current.logs.length,indexedDBAccesses:dbTouches,currentFullStateSha256:jsonSha(current),envelopeFullStateSha256:jsonSha(envelope)},claims,newTitleLogs:current.logs.filter(l=>l.text.includes('Lâm An và lối cũ')||l.text.includes('Khép ký sự Thanh Vân')),fixtures:Object.entries(fixturePaths).map(([kind,file])=>({kind,path:file,sha256:sha(fs.readFileSync(file)),bytes:fs.statSync(file).size})),limitations:['Synthetic stage40/realm60 plus explicit Master combat modifiers accelerate a finite handler sequence; no claim of acquisition or natural balance progression.','No IndexedDB transactions, PWA/service-worker swap, hosting deployment, concurrent writer, live player or production data exercised.','Import-preview preserves identity; importCopy/importSlot were deliberately not called because copying changes character identity and importing writes storage.','Envelope APIs select the full current character; the source envelope including backup/revision/unknown metadata is proven unchanged, not returned as a newly persisted envelope.','Production rollback still needs the correct deployed target, reader/schema constraints, verified snapshots, cache/writer coordination and post-switch checks.']};
fs.writeFileSync(path.join(out,'REPORT.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,passed:checks.length,failed:0,r5Runtime:before.r5.runtimeSha256,r6Runtime:before.r6.runtimeSha256,r5Modules:before.r5.modules.length,r6Modules:before.r6.modules.length,actualClaims:claims.length,actualQuestRewards:report.summary.actualQuestRewards,fixturePaths,report:path.join(out,'REPORT.json'),sha256:sha(fs.readFileSync(path.join(out,'REPORT.json')))}));
