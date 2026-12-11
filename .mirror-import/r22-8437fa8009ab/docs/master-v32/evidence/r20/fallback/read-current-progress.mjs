import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {gzipSync,gunzipSync} from 'node:zlib';

// Preparation is not execution evidence. Supply the exact frozen R20 SOURCE.
// This program writes only a NEW evidence directory outside both checkouts.
const [candidateArg,source,outArg,fallbackArg]=process.argv.slice(2);
assert(candidateArg&&/^[0-9a-f]{40}$/.test(source||'')&&outArg,
 'Usage: node read-current-progress.mjs <R20 checkout> <frozen SOURCE> <new evidence directory> [d205 fallback checkout]');
const candidate=path.resolve(candidateArg),out=path.resolve(outArg);
const fallback=path.resolve(fallbackArg||path.join(candidate,'../site-r19-compatible-fallback'));
const fallbackSource='d205a904471e769a2a55257e0d0896e0f57f5861';
const priorSource='3e2439111e1a1b553eff0924642a6793af61d1c9';
const priorEvidenceCommit='15ff5b16cb0ed98dada6617830829379fdfa58fd';
for(const dir of [candidate,fallback])assert(out!==dir&&!out.startsWith(dir+path.sep),'Evidence must remain outside source checkouts.');
assert(!fs.existsSync(out),'Never replace prior audit evidence.');
const hash=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
const git=(dir,...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8',maxBuffer:32*1024*1024});
const gitBytes=(dir,...args)=>execFileSync('git',args,{cwd:dir,maxBuffer:32*1024*1024});
const load=(dir,file)=>import(pathToFileURL(path.join(dir,file)).href);
const fixtureSpecs=[
 {component:'village-community14',file:'tests/helpers/village-community-npc-fixture.js',ids:'COMMUNITY_IDS',run:'communityTrace',expected:14,regions:['village']},
 {component:'central72',file:'tests/helpers/r20-central-npc-fixture.js',ids:'CENTRAL_IDS',run:'centralTrace',expected:72,regions:['forest','mountain','valley','ember']},
 {component:'north-sea54',file:'tests/helpers/r20-north-sea-npc-fixture.js',ids:'NORTH_SEA_NPC_IDS',run:'northSeaNpcTrace',expected:54,regions:['glacier','shadow','sea']},
 {component:'late-realms54',file:'tests/helpers/r20-late-realms-npc-fixture.js',ids:'LATE_NPC_IDS',run:'lateNpcTrace',expected:54,regions:['battlefield','abyss','altar']}
];
const fixturePaths=fixtureSpecs.map(x=>x.file);
const startedAt=new Date().toISOString();
const checks={sourceBinding:0,ownerIdentity:0,catalog:0,sampling:0,ordinaryReaders:0,importCopies:0,futurePolicyFences:0,traceEvidence:0};
function eq(group,a,b,message){assert.deepEqual(a,b,message);checks[group]++;}
function ok(group,a,message){assert(a,message);checks[group]++;}
function throws(group,fn,type,message){assert.throws(fn,type,message);checks[group]++;}
function snapshot(dir,sha,extra=[]){
 const head=git(dir,'rev-parse','HEAD').trim();
 execFileSync('git',['merge-base','--is-ancestor',sha,head],{cwd:dir});
 eq('sourceBinding',git(dir,'diff','--name-only',sha,'--','dist',...extra).trim(),'','Runtime and fixture bytes must match the frozen commit.');
 const rows=git(dir,'ls-tree','-r','-z',sha,'--','dist',...extra).split('\0').filter(Boolean).map(entry=>{
  const [meta,file]=entry.split('\t'),[mode,type,oid]=meta.split(' ');assert.equal(type,'blob');assert.equal(mode,'100644');
  const bytes=fs.readFileSync(path.join(dir,file));
  const actualOid=createHash('sha1').update(Buffer.from(`blob ${bytes.length}\0`)).update(bytes).digest('hex');
  eq('sourceBinding',actualOid,oid,'Exact tracked blob '+file);
  return {path:file,bytes:bytes.length,sha256:hash(bytes),gitBlob:oid};
 }).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 for(const file of extra)ok('sourceBinding',rows.some(x=>x.path===file),'Fixture must be tracked at SOURCE: '+file);
 return {head,source:sha,tree:git(dir,'rev-parse',sha+'^{tree}').trim(),files:rows.length,sha256:hash(rows),rows};
}
const before={candidate:snapshot(candidate,source,fixturePaths),fallback:snapshot(fallback,fallbackSource)};
eq('sourceBinding',before.fallback.head,fallbackSource,'Fallback checkout must remain at immutable d205.');
fs.mkdirSync(out,{recursive:true});
const write=(file,value)=>{const bytes=Buffer.from(typeof value==='string'?value:JSON.stringify(value,null,2)+'\n');fs.writeFileSync(path.join(out,file),bytes);return {file,bytes:bytes.length,sha256:hash(bytes)};};
const writeGzip=(file,value)=>{const raw=Buffer.from(JSON.stringify(value)+'\n'),compressed=gzipSync(raw,{level:9});assert.equal(hash(gunzipSync(compressed)),hash(raw));fs.writeFileSync(path.join(out,file),compressed);return {file,bytes:compressed.length,sha256:hash(compressed),uncompressedBytes:raw.length,uncompressedSHA256:hash(raw),encoding:'gzip of UTF-8 JSON, lossless roundtrip verified'};};
write('RUN_STARTED.json',{status:'IN_PROGRESS_NOT_PASS',task:'R20-FALLBACK-CURRENT-PROGRESS-READER',startedAt,candidateSource:source,fallbackSource,scriptSHA256:hash(fs.readFileSync(new URL(import.meta.url))),sourceBindingBefore:{candidate:before.candidate.sha256,fallback:before.fallback.sha256}});

try{
 const current=await load(candidate,'dist/game/storage.js'),reader=await load(fallback,'dist/game/storage.js');
 eq('ownerIdentity',current.DATABASE_VERSION,3);eq('ownerIdentity',reader.DATABASE_VERSION,3);
 const identityPath='docs/master-v32/evidence/r16-fallback/OWNER_IDENTITY.json';
 const identity=JSON.parse(gitBytes(fallback,'show',fallbackSource+':'+identityPath));
 const identicalOwners=[],expectedAudioPresentationDifferences=[],correctedHistoricalOwners=[];
 eq('ownerIdentity',identity.owners.length,18);
 for(const row of identity.owners){
  const left=hash(fs.readFileSync(path.join(fallback,row.path))),right=hash(fs.readFileSync(path.join(candidate,row.path)));
  eq('ownerIdentity',left,hash(gitBytes(fallback,'show',fallbackSource+':'+row.path)));
  eq('ownerIdentity',right,hash(gitBytes(candidate,'show',source+':'+row.path)));
  if(row.path==='dist/game/optimization/automation.js'){
   eq('ownerIdentity',left,'aef93909ec3017b1399871ebe833351fa7704c91a9e682574371e653f4bf4714','Retained canonical AUTO11 rare-stock cap guard.');
   ok('ownerIdentity',left!==row.sha256,'Historical R16 identity predates the R19 AUTO11 correction.');
   correctedHistoricalOwners.push({path:row.path,historicalSHA256:row.sha256,currentAndFallbackSHA256:left});
  }else eq('ownerIdentity',left,row.sha256,'Retained historical owner '+row.path);
  if(['dist/app.js','dist/ui/ui-audio.js'].includes(row.path)){
   ok('ownerIdentity',left!==right,'Expected audio presentation difference '+row.path);
   expectedAudioPresentationDifferences.push({path:row.path,fallbackSHA256:left,currentSHA256:right});
  }else{eq('ownerIdentity',left,right,'Compatible protected owner '+row.path);identicalOwners.push({path:row.path,sha256:right});}
 }
 eq('ownerIdentity',identicalOwners.length,16);eq('ownerIdentity',expectedAudioPresentationDifferences.length,2);eq('ownerIdentity',correctedHistoricalOwners.length,1);

 const currentCatalog=await load(candidate,'dist/game/site-master/campaign-catalog.js');
 const oldCatalog=await load(fallback,'dist/game/site-master/campaign-catalog.js');
 const currentStory=await load(candidate,'dist/game/site-master/story.js');
 const oldStory=await load(fallback,'dist/game/site-master/story.js');
 const currentWorld=await load(candidate,'dist/game/world.js'),oldWorld=await load(fallback,'dist/game/world.js');
 const roleCatalog=await load(candidate,'dist/game/site-master/world-catalog.js');
 const currentQuests=[...currentStory.STORY_QUESTS,...currentCatalog.CAMPAIGN_QUESTS],oldQuests=[...oldStory.STORY_QUESTS,...oldCatalog.CAMPAIGN_QUESTS];
 const questMechanics=({nameVi,desc,...rest})=>rest,npcMetadata=({dialogue,...rest})=>rest;
 eq('catalog',currentStory.STORY_QUESTS.length,44);eq('catalog',currentCatalog.CAMPAIGN_QUESTS.length,506);
 eq('catalog',currentQuests.length,550);eq('catalog',oldQuests.length,550);
 eq('catalog',currentQuests.map(q=>q.id),oldQuests.map(q=>q.id),'All 550 quest IDs and ordering.');
 eq('catalog',currentQuests.map(questMechanics),oldQuests.map(questMechanics),'All quest fields except explicit nameVi/desc presentation.');
 eq('catalog',currentCatalog.NPCS.length,200);eq('catalog',oldCatalog.NPCS.length,200);
 eq('catalog',currentCatalog.NPCS.map(npcMetadata),oldCatalog.NPCS.map(npcMetadata),'All 200 NPC metadata including IDs, requirements, effects, costs and art.');
 eq('catalog',currentCatalog.WORLD_TRIALS,oldCatalog.WORLD_TRIALS,'All 110 full trial records.');
 eq('catalog',currentWorld.AREAS,oldWorld.AREAS,'All 55 full area records.');
 eq('catalog',currentWorld.ENEMIES,oldWorld.ENEMIES,'All 300 full enemy records.');
 eq('catalog',currentCatalog.CAMPAIGN_COUNTS,oldCatalog.CAMPAIGN_COUNTS);
 const catalogEvidence={quests:{count:550,mechanicsSHA256:hash(currentQuests.map(questMechanics)),excludedPresentationFields:['nameVi','desc'],presentationDifferences:currentQuests.filter((q,i)=>hash(q)!==hash(oldQuests[i])).map(q=>q.id)},npcs:{count:200,metadataSHA256:hash(currentCatalog.NPCS.map(npcMetadata)),excludedPresentationFields:['dialogue'],dialogueDifferences:currentCatalog.NPCS.filter((n,i)=>hash(n)!==hash(oldCatalog.NPCS[i])).map(n=>n.id)},areas:{count:Object.keys(currentWorld.AREAS).length,sha256:hash(currentWorld.AREAS)},enemies:{count:Object.keys(currentWorld.ENEMIES).length,sha256:hash(currentWorld.ENEMIES)},trials:{count:currentCatalog.WORLD_TRIALS.length,sha256:hash(currentCatalog.WORLD_TRIALS)}};

 const producers=[];
 for(const spec of fixtureSpecs){const api=await load(candidate,spec.file),ids=api[spec.ids];eq('sampling',ids.length,spec.expected);ok('sampling',typeof api[spec.run]==='function');producers.push({...spec,api,ids:[...ids]});}
 const allIds=producers.flatMap(p=>p.ids);eq('sampling',allIds.length,194);eq('sampling',new Set(allIds).size,194);
 for(const id of allIds)ok('sampling',Object.hasOwn(currentCatalog.NPC_BY_ID,id),'Canonical producer NPC ID '+id);
 const regions=['village','forest','mountain','valley','ember','glacier','shadow','sea','battlefield','abyss','altar'];
 const roles=roleCatalog.NPC_ROLES.map(row=>row[0]);eq('sampling',roles.length,18);
 const selected=regions.flatMap((region,index)=>{
  const producer=producers.find(p=>p.regions.includes(region));ok('sampling',producer,'Producer for '+region);
  const eligible=producer.ids.filter(id=>id.split('.')[2]===region).sort((a,b)=>roles.indexOf(currentCatalog.NPC_BY_ID[a].role)-roles.indexOf(currentCatalog.NPC_BY_ID[b].role));
  eq('sampling',eligible.length,region==='village'?14:18);
  const chosen=Array.from({length:4},(_,j)=>eligible[(4*index+j)%eligible.length]);
  ok('sampling',chosen.length>=Math.ceil(eligible.length/5),'At least 20% in each region.');
  return chosen.map(id=>({id,region,role:currentCatalog.NPC_BY_ID[id].role,producer}));
 });
 eq('sampling',selected.length,44);eq('sampling',new Set(selected.map(x=>x.id)).size,44);
 eq('sampling',[...new Set(selected.map(x=>x.role))].sort(),[...roles].sort(),'All 18 roles represented in the stratified sample.');
 ok('sampling',selected.length>=Math.ceil(allIds.length/5));
 const sampleManifest=selected.map(({id,region,role,producer})=>({npcId:id,region,role,component:producer.component,fixture:producer.file,export:producer.run}));
 write('SAMPLE_MANIFEST.json',{source,eligibleNPCs:194,selectedNPCs:44,policy:'Four deterministic cyclic role-index samples per region; 11 regions and all 18 roles; minimum 20% per region and component.',records:sampleManifest});

 const caseRows=[],traceRows=[],producerArchive=[];
 let readerOperations=0,importOperations=0,negativeReaderOperations=0;
 function envelopeCheck(row,label){
  const original=structuredClone(row),serialized=JSON.stringify(row),c=row.current;
  eq('ordinaryReaders',c.saveVersion,8);eq('ordinaryReaders',row.backup.saveVersion,8);
  ok('ordinaryReaders',Number.isSafeInteger(row.revision)&&row.revision>=1);
  ok('ordinaryReaders',Object.hasOwn(c,'extensionForFuture'),'Producer includes an unknown extension.');
  for(const [name,api] of [['current',current],['fallback',reader]]){
   eq('ordinaryReaders',api.readSave(c),c,name+' current read is lossless');readerOperations++;
   eq('ordinaryReaders',api.readSave(row.backup),row.backup,name+' backup read is lossless');readerOperations++;
   eq('ordinaryReaders',api.selectCopy(row),{c,recovered:false},name+' selects the current state without recovery');readerOperations++;
   const charPreview=api.previewImport(c);readerOperations++;
   eq('ordinaryReaders',charPreview,{character:c,source:'character',recovered:false,migrated:false,fromVersion:8,toVersion:8,bytes:Buffer.byteLength(JSON.stringify(c))});
   const expected={character:c,source:'current',recovered:false,migrated:false,fromVersion:8,toVersion:8,bytes:Buffer.byteLength(serialized)};
   eq('ordinaryReaders',api.previewImport(row),expected,name+' raw envelope preview');readerOperations++;
   eq('ordinaryReaders',api.previewImport(serialized),expected,name+' serialized envelope preview');readerOperations++;
   eq('ordinaryReaders',api.readSave(JSON.parse(JSON.stringify(c))),c,name+' JSON roundtrip');readerOperations++;
  }
  eq('ordinaryReaders',row,original,'Both complete current/backup and revision/unknown extensions remain untouched.');
  eq('ordinaryReaders',JSON.stringify(row),serialized,'Original envelope bytes remain unchanged.');
  caseRows.push({label,characterSHA256:hash(c),backupSHA256:hash(row.backup),envelopeSHA256:hash(serialized),revision:row.revision,characterId:c.id,extensionSHA256:hash(c.extensionForFuture),saveVersion:c.saveVersion,fullStateAndEnvelopePreserved:true});
 }
 function copyCheck(row,label){
  const original=structuredClone(row),serialized=JSON.stringify(row),c=row.current,copyRows=[];
  for(const [name,api] of [['current',current],['fallback',reader]])for(const [form,input] of [['raw-character',c],['serialized-envelope',serialized]]){
   const copied=api.importCopy(input);importOperations++;
   ok('importCopies',typeof copied.id==='string'&&copied.id!==c.id,name+' '+form+' intentionally creates a new identity.');
   eq('importCopies',{...copied,id:c.id},c,'Only character id may change; all progress, UID references, receipts, RNG, clocks and unknown extensions remain exact.');
   eq('importCopies',api.readSave(copied),copied);readerOperations++;
   eq('importCopies',(name==='current'?reader:current).readSave(copied),copied);readerOperations++;
   copyRows.push({reader:name,inputForm:form,onlyCharacterIdChanged:true,restoredOriginalIdSHA256:hash({...copied,id:c.id})});
  }
  eq('importCopies',row,original);eq('importCopies',JSON.stringify(row),serialized);
  return {label,cases:copyRows};
 }
 function futureFence(row,region){
  const original=structuredClone(row),future=structuredClone(row);
  ok('futurePolicyFences',typeof future.current.missions?.clock?.policy==='string','Canonical producer supplies its mission clock.');
  future.current.missions.clock.policy='qa-r20-unsupported-future-clock';
  const serialized=JSON.stringify(future),pristine=structuredClone(future);
  for(const api of [current,reader]){
   for(const fn of [()=>api.readSave(future.current),()=>api.selectCopy(future),()=>api.previewImport(future),()=>api.previewImport(serialized)]){
    throws('futurePolicyFences',fn,api.NewerSave,'Unknown clock policy must refuse before a valid older backup is selected.');negativeReaderOperations++;
   }
  }
  eq('futurePolicyFences',future,pristine);eq('futurePolicyFences',JSON.stringify(future),serialized);eq('futurePolicyFences',row,original);
  return {region,case:'future-mission-clock-with-valid-backup',currentAndBackupPreserved:true,rejectedBeforeBackup:true,envelopeSHA256:hash(serialized)};
 }
 const importCases=[],futureCases=[],fencedRegions=new Set();
 for(const pick of selected){
  const trace=await pick.producer.api[pick.producer.run](pick.id);
  eq('traceEvidence',trace.npcId,pick.id);ok('traceEvidence',Array.isArray(trace.states)&&trace.states.length>=4);
  eq('traceEvidence',trace.dialogs.length,2,'Actual controller renders first and repeated dialogue.');
  ok('traceEvidence',trace.states.some(x=>/repeat-talk/.test(x.label)),'Real repeat-talk state was generated.');
  for(const state of trace.states)envelopeCheck(state.row,pick.id+':'+state.label);
  const finalRow=trace.states.at(-1).row;
  importCases.push(copyCheck(finalRow,pick.id));
  if(!fencedRegions.has(pick.region)){futureCases.push(futureFence(finalRow,pick.region));fencedRegions.add(pick.region);}
  const panels=trace.panels.map(p=>p.html!==undefined?{label:p.label,bytes:Buffer.byteLength(p.html),sha256:hash(p.html)}:p);
  const stored={...trace,panels};producerArchive.push(stored);
  traceRows.push({npcId:pick.id,region:pick.region,role:pick.role,component:pick.producer.component,fixture:pick.producer.file,export:pick.producer.run,states:trace.states.length,dialogs:trace.dialogs.length,questId:trace.questId??null,questReward:trace.questReward??null,writes:trace.writes,traceSHA256:hash(stored)});
  if(selected.filter(x=>x.region===pick.region).at(-1).id===pick.id)process.stdout.write(JSON.stringify({phase:'canonical-producers',region:pick.region,completedNPCs:traceRows.length,total:44,source})+'\n');
 }
 eq('sampling',fencedRegions.size,11);

 // Keep old AUTO11 execution evidence historic. Identity is freshly checked,
 // but neither its old 3 states nor its 237 total assertions are counted here.
 const oldReportPath='docs/master-v32/evidence/r19/fallback/R19_CURRENT_PROGRESS_READER_QA.json';
 const oldReportBytes=gitBytes(candidate,'show',priorEvidenceCommit+':'+oldReportPath),oldReport=JSON.parse(oldReportBytes);
 eq('ownerIdentity',oldReport.candidate_source,priorSource);
 const automationPath='dist/game/optimization/automation.js',autoFixture='tests/helpers/auto11-gather-capacity-fixture.js';
 const autoIdentity={runtime:automationPath,current:hash(fs.readFileSync(path.join(candidate,automationPath))),fallback:hash(fs.readFileSync(path.join(fallback,automationPath))),historical:hash(gitBytes(candidate,'show',priorSource+':'+automationPath)),fixture:autoFixture,currentFixture:hash(fs.readFileSync(path.join(candidate,autoFixture))),historicalFixture:hash(gitBytes(candidate,'show',priorSource+':'+autoFixture))};
 eq('ownerIdentity',autoIdentity.current,autoIdentity.fallback);eq('ownerIdentity',autoIdentity.current,autoIdentity.historical);eq('ownerIdentity',autoIdentity.currentFixture,autoIdentity.historicalFixture);
 const historicalAuto11={status:'HISTORICAL_EXECUTION_RETAINED_NOT_RERUN',source:priorSource,evidenceCommit:priorEvidenceCommit,report:oldReportPath,reportSHA256:hash(oldReportBytes),historicalCases:oldReport.cases.filter(x=>['pending-online','pending-offline','active-gather'].includes(x.label)),currentIdentityProof:autoIdentity,addedToFreshCaseOrCheckCounts:0,scope:'Exact guard and fixture identity, not a new end-to-end AUTO11 execution claim.'};
 eq('ownerIdentity',historicalAuto11.historicalCases.length,3);

 const after={candidate:snapshot(candidate,source,fixturePaths),fallback:snapshot(fallback,fallbackSource)};
 eq('sourceBinding',after,before,'All runtime/fixture bytes and both observed HEADs must remain fixed throughout the audit.');
 const artifacts=[writeGzip('R20_CURRENT_PRODUCER_TRACES.json.gz',{source,generatedAt:startedAt,provisionedPrerequisites:true,naturalProgression:false,fixtureModules:fixtureSpecs.map(({component,file,ids,run})=>({component,file,ids,run,sha256:hash(fs.readFileSync(path.join(candidate,file)))})),traces:producerArchive}),writeGzip('R20_READER_SOURCE_BINDINGS.json.gz',{before,after}),write('R20_READER_CASES.json',{source,fallbackSource,ordinaryEnvelopeCases:caseRows,copyCases:importCases,futureFenceCases:futureCases})];
 const totalChecks=Object.values(checks).reduce((a,b)=>a+b,0);
 const report={taskId:'R20-FALLBACK-CURRENT-PROGRESS-READER',status:'PASS_SCOPED_PURE_READER',startedAt,completedAt:new Date().toISOString(),candidateSource:source,candidateTree:before.candidate.tree,candidateObservedHEAD:before.candidate.head,fallbackSource,fallbackTree:before.fallback.tree,fallbackObservedHEAD:before.fallback.head,scriptSHA256:hash(fs.readFileSync(new URL(import.meta.url))),counts:{eligibleNewNPCs:194,selectedNPCs:traceRows.length,representedRegions:11,representedRoles:18,canonicalProducerTraces:traceRows.length,ordinaryEnvelopeCases:caseRows.length,distinctEnvelopeSHA256s:new Set(caseRows.map(x=>x.envelopeSHA256)).size,distinctCurrentStateSHA256s:new Set(caseRows.map(x=>x.characterSHA256)).size,successfulReaderOperations:readerOperations,importCopyOperations:importOperations,futurePolicyEnvelopeCases:futureCases.length,negativeReaderOperations,assertionChecks:totalChecks,assertionChecksByGroup:checks,nodeTestsExecuted:0},sampling:{policy:'Four deterministic role-index samples per region; all four component APIs; at least 20% of each region and component; all 18 roles.',manifest:'SAMPLE_MANIFEST.json',selected:sampleManifest},identicalOwners,expectedAudioPresentationDifferences,correctedHistoricalOwners,catalog:catalogEvidence,traces:traceRows,historicalAuto11,artifacts,limitations:['Fresh canonical R20 controller/settleSlot traces use provisioned prerequisite counters and a synchronous in-memory writer; no natural progression or real player data is claimed.','Every ordinary reader comparison covers full current and backup character objects plus original envelope/revision bytes, including unknown extension fields.','ImportCopy is checked separately: only its intended top-level character id can change. It does not preserve the original slot revision as an output, because it returns a character; the original input envelope remains untouched.','Fallback changes authored dialogue/side-story presentation and omits the newer combat-audio UI. Quest and NPC mechanical contracts are compared separately and preserved.','Source-binding checks and pure-reader assertions are audit checks, not duplicate Node unit-test counts. The fallback full 1344 Node and 8497 Worker results were not rerun.','No actual IndexedDB, importSlot write, browser, cache/service-worker rollout, preference survival, device audio or production rollback was exercised.'],notPerformed:['native push','GitHub mutation','Preview','publication','Site config change','runtime edit','player data access','actual rollback']};
 const result=write('R20_FALLBACK_PURE_READER_QA.json',report);
 write('ARTIFACTS.json',{status:report.status,source,fallbackSource,files:[result,...artifacts],runStarted:'RUN_STARTED.json',sampleManifest:'SAMPLE_MANIFEST.json'});
 process.stdout.write(JSON.stringify({status:report.status,source,fallbackSource,counts:report.counts,report:result})+'\n');
}catch(error){
 write('R20_FALLBACK_AUDIT_FAILURE.json',{status:'FAILED_NOT_PASS',source,fallbackSource,startedAt,observedAt:new Date().toISOString(),checksSoFar:checks,error:{name:error?.name,message:error?.message,stack:error?.stack},scriptSHA256:hash(fs.readFileSync(new URL(import.meta.url))),limitation:'No successful audit verdict was produced. Preserve this run and use a new output directory after resolving the concrete cause.'});
 throw error;
}
