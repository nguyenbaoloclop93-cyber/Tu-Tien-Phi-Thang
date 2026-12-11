import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root='/workspace/scratch/1f6a0ee39d00',candidate=path.join(root,'site-compatible-r18'),fallback=path.join(root,'site-r16-compatible-fallback');
const source='1ac28e46f4c8b240be152f6d707aeabfe72e4a6f',fallbackSource='fbd473bab4a3e9927c597ba8461e2989bf635555';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const cleanGame=()=>assert.equal(execFileSync('git',['diff','--name-only',source,'--','dist/game','dist/app.js','dist/ui'],{cwd:candidate,encoding:'utf8'}).trim(),'');
cleanGame();assert.equal(execFileSync('git',['rev-parse','HEAD'],{cwd:fallback,encoding:'utf8'}).trim(),fallbackSource);
const load=(dir,file)=>import(pathToFileURL(path.join(dir,file)));
const current=await load(candidate,'dist/game/storage.js'),reader=await load(fallback,'dist/game/storage.js');
const identity=JSON.parse(fs.readFileSync(path.join(fallback,'docs/master-v32/evidence/r16-fallback/OWNER_IDENTITY.json'),'utf8'));
const identical=[],expectedPresentationDifferences=[];
for(const row of identity.owners){
 const before=hash(fs.readFileSync(path.join(fallback,row.path))),after=hash(fs.readFileSync(path.join(candidate,row.path)));assert.equal(before,row.sha256);
 if(['dist/app.js','dist/ui/ui-audio.js'].includes(row.path)){assert.notEqual(before,after);expectedPresentationDifferences.push({path:row.path,fallback_sha256:before,current_sha256:after});}
 else{assert.equal(after,before);identical.push({path:row.path,sha256:after});}
}
assert.equal(identical.length,16);assert.equal(expectedPresentationDifferences.length,2);
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++;},ok=x=>{assert(x);checks++;};const cases=[];
for(const region of ['glacier','shadow','sea','battlefield','abyss','altar']){
 const fixture=await load(candidate,'tests/helpers/'+region+'-side-story-fixture.js'),run=fixture['complete'+region[0].toUpperCase()+region.slice(1)+'SideThrough']();
 const c=run.c,before=structuredClone(c),serialized=JSON.parse(JSON.stringify(c)),envelope={id:c.id,current:structuredClone(c),backup:structuredClone(c),revision:1};
 eq(current.readSave(c),c);eq(reader.readSave(c),c);eq(reader.selectCopy(envelope).c,c);eq(reader.previewImport(c).character,c);eq(reader.previewImport(envelope).character,c);eq(reader.previewImport(JSON.stringify(envelope)).character,serialized);eq(c,before);
 const imported=reader.importCopy(JSON.stringify(c));ok(imported.id!==c.id);eq(reader.readSave(imported),imported);eq(imported.missions,serialized.missions);eq(imported.extensionForFuture,serialized.extensionForFuture);eq(imported.journey.lastFight.combatEvents,serialized.journey.lastFight.combatEvents);
 const future=structuredClone(c);future.journey.lastFight.combatEvents.version=2;const futureEnvelope={id:c.id,current:future,backup:structuredClone(c),revision:2},unchanged=JSON.stringify(futureEnvelope);
 for(const read of [()=>reader.readSave(future),()=>reader.selectCopy(futureEnvelope),()=>reader.previewImport(JSON.stringify(futureEnvelope))]){assert.throws(read,reader.NewerSave);checks++;}eq(JSON.stringify(futureEnvelope),unchanged);eq(c,before);
 cases.push({region,claims:run.receipts.length,questStones:run.receipts.reduce((n,r)=>n+r.rewardStones,0),journalRoots:c.journey.lastFight.combatEvents.roots.length,character_sha256:hash(JSON.stringify(c)),entireReaderStatePreserved:true,importPreservesProgressAndHistoricalJournal:true,futureJournalRejectedBeforeBackup:true});
}
cleanGame();
const report={task_id:'R18-COMPATIBLE-FALLBACK-PROGRESS',status:'PASS_SCOPED_PURE_READER',functional_source:source,fallback_source:fallbackSource,checks,cases,identical_owners:identical,expected_presentation_differences:expectedPresentationDifferences,script_sha256:hash(fs.readFileSync(new URL(import.meta.url))),limitations:['Six provisioned canonical 30-claim scenarios; no natural progression or player database was accessed.','Fallback preserves current game state and historical combat journals, but reverts the authored side presentation and omits the new combat audio UI.','Combat audio preferences live in a separate account-local key. No actual browser rollback, preference survival, cache rollout or device audio test is claimed.','Future journal contracts remain fenced before backup selection. Existing full fallback test results retain their original source attribution.'],browser:'NOT_EXECUTED'};
const dir=path.join(candidate,'docs/master-v32/evidence/r18/fallback');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'R18_REGIONAL_PROGRESS_READER_QA.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,checks,cases:cases.length,identicalOwners:identical.length,expectedAudioPresentationDifferences:2}));
