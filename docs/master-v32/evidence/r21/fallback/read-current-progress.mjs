import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {gzipSync,gunzipSync} from 'node:zlib';

// Preparation is not an audit result. Run only after root supplies the frozen
// integrated R21 SOURCE, including all four reviewed village portraits.
const [candidateArg,source,outArg,fallbackArg]=process.argv.slice(2);
assert(candidateArg&&/^[0-9a-f]{40}$/.test(source||'')&&outArg,
 'Usage: node read-current-progress.mjs <R21 checkout> <frozen SOURCE> <new evidence directory> [d205 fallback checkout]');
const candidate=path.resolve(candidateArg),out=path.resolve(outArg);
const fallback=path.resolve(fallbackArg||path.join(candidate,'../site-r19-compatible-fallback'));
const fallbackSource='d205a904471e769a2a55257e0d0896e0f57f5861';
const r20Source='6ce98f096e007f14751ab1fb2f6693817710ad0b';
const r20EvidenceCommit='97004699e4bcba1704c2f5ee59d73380964aac42';
const component='90d7d347ccbfd78b3b84ebe9817ca8a44fd2e381';
const fixturePaths=['tests/helpers/inventory-value-fixture.js','tests/helpers/village-npc-dialogue-fixture.js'];
const portraitSpecs=[
 {id:'master.npc.village.guide',path:'./assets/npc/village-guide-lam-an-v1.webp',glyph:'compass'},
 {id:'master.npc.village.herbalist',path:'./assets/npc/village-herbalist-lam-lan-v1.webp',glyph:'leaf'},
 {id:'master.npc.village.smith',path:'./assets/npc/village-smith-lam-khoi-v1.webp',glyph:'hammer'},
 {id:'master.npc.village.keeper',path:'./assets/npc/village-keeper-lam-an-v1.webp',glyph:'book'}
];
for(const dir of [candidate,fallback])assert(out!==dir&&!out.startsWith(dir+path.sep),'Evidence must remain outside both source checkouts.');
assert(!fs.existsSync(out),'Never overwrite a prior audit run.');
const hash=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
const git=(dir,...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8',maxBuffer:32*1024*1024});
const gitBytes=(dir,...args)=>execFileSync('git',args,{cwd:dir,maxBuffer:32*1024*1024});
const load=(dir,file)=>import(pathToFileURL(path.join(dir,file)).href);
const checks={sourceBinding:0,ownerIdentity:0,tradeCompatibility:0,presentationPurity:0,portraitProducers:0,ordinaryReaders:0,importCopies:0,futurePolicyFences:0};
function eq(group,a,b,message){assert.deepEqual(a,b,message);checks[group]++;}
function ok(group,value,message){assert(value,message);checks[group]++;}
function rejects(group,fn,type,message){assert.throws(fn,type,message);checks[group]++;}
function frozen(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.freeze(value);for(const x of Object.values(value))frozen(x);}return value;}
function snapshot(dir,sha,extra=[]){
 const head=git(dir,'rev-parse','HEAD').trim();eq('sourceBinding',head,sha,'The checkout must be exactly at the frozen SOURCE.');
 eq('sourceBinding',git(dir,'diff','--name-only',sha,'--','dist',...extra).trim(),'','Runtime and imported fixtures must match SOURCE.');
 eq('sourceBinding',git(dir,'ls-files','--others','--exclude-standard','--','dist').trim(),'','No untracked runtime file may be present at either source boundary.');
 const rows=git(dir,'ls-tree','-r','-z',sha,'--','dist',...extra).split('\0').filter(Boolean).map(entry=>{
  const [meta,file]=entry.split('\t'),[mode,type,oid]=meta.split(' ');assert.equal(type,'blob');assert.equal(mode,'100644');
  const bytes=fs.readFileSync(path.join(dir,file)),actual=createHash('sha1').update(Buffer.from(`blob ${bytes.length}\0`)).update(bytes).digest('hex');
  eq('sourceBinding',actual,oid,'Exact tracked blob '+file);return {path:file,bytes:bytes.length,sha256:hash(bytes),gitBlob:oid};
 }).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 for(const file of extra)ok('sourceBinding',rows.some(x=>x.path===file),'Required tracked fixture '+file);
 return {head,source:sha,tree:git(dir,'rev-parse',sha+'^{tree}').trim(),files:rows.length,sha256:hash(rows),rows};
}
const startedAt=new Date().toISOString(),before={candidate:snapshot(candidate,source,fixturePaths),fallback:snapshot(fallback,fallbackSource)};
fs.mkdirSync(out,{recursive:true});
const write=(file,value)=>{const bytes=Buffer.from(JSON.stringify(value,null,2)+'\n');fs.writeFileSync(path.join(out,file),bytes);return {file,bytes:bytes.length,sha256:hash(bytes)};};
const writeGzip=(file,value)=>{const raw=Buffer.from(JSON.stringify(value)+'\n'),bytes=gzipSync(raw,{level:9});eq('sourceBinding',hash(gunzipSync(bytes)),hash(raw));fs.writeFileSync(path.join(out,file),bytes);return {file,bytes:bytes.length,sha256:hash(bytes),uncompressedBytes:raw.length,uncompressedSHA256:hash(raw)};};
write('RUN_STARTED.json',{status:'IN_PROGRESS_NOT_PASS',taskId:'R21-FALLBACK-CURRENT-PROGRESS-READER',startedAt,candidateSource:source,fallbackSource,scriptSHA256:hash(fs.readFileSync(new URL(import.meta.url))),sourceBindingBefore:{candidate:before.candidate.sha256,fallback:before.fallback.sha256}});

try{
 const current=await load(candidate,'dist/game/storage.js'),old=await load(fallback,'dist/game/storage.js');
 eq('ownerIdentity',current.DATABASE_VERSION,3);eq('ownerIdentity',old.DATABASE_VERSION,3);
 const identity=JSON.parse(gitBytes(fallback,'show',fallbackSource+':docs/master-v32/evidence/r16-fallback/OWNER_IDENTITY.json'));
 eq('ownerIdentity',identity.owners.length,18);const identicalOwners=[],historicalPresentationDifferences=[],historicalCorrections=[];
 for(const row of identity.owners){
  const left=hash(fs.readFileSync(path.join(fallback,row.path))),right=hash(fs.readFileSync(path.join(candidate,row.path)));
  if(row.path==='dist/game/optimization/automation.js'){
   eq('ownerIdentity',left,'aef93909ec3017b1399871ebe833351fa7704c91a9e682574371e653f4bf4714');
   historicalCorrections.push({path:row.path,r16SHA256:row.sha256,retainedR19SHA256:left});
  }else eq('ownerIdentity',left,row.sha256,'Retained fallback protected owner '+row.path);
  if(['dist/app.js','dist/ui/ui-audio.js'].includes(row.path)){
   eq('ownerIdentity',right,hash(gitBytes(candidate,'show',r20Source+':'+row.path)),'No further audio/app change in R21.');
   ok('ownerIdentity',left!==right);historicalPresentationDifferences.push({path:row.path,fallbackSHA256:left,currentSHA256:right,scope:'Retained R20 combat-audio presentation difference, not re-executed.'});
  }else{eq('ownerIdentity',left,right,'Compatible protected owner '+row.path);identicalOwners.push({path:row.path,sha256:right});}
 }
 eq('ownerIdentity',identicalOwners.length,16);eq('ownerIdentity',historicalPresentationDifferences.length,2);

 // The R21 market owner has exactly the reviewed shared-price extraction.
 // Do not exempt this whole economic file from comparison with the fallback.
 const marketPath='dist/game/trades/market.js',marketCurrent=fs.readFileSync(path.join(candidate,marketPath),'utf8'),marketOld=fs.readFileSync(path.join(fallback,marketPath),'utf8');
 eq('ownerIdentity',hash(marketCurrent),'f863896fee0a3ccc895c0a918037b885d7a4231764ef9e0de655637dbf62b8cf');
 eq('ownerIdentity',hash(marketOld),'23e484a1500b0b2fd9ca919882aef39694bc48fb7865dcb248636de697b2fc5e');
 const helperLine='export const saleUnitPrice=(bid,grade=null)=>grade===null?bid:Math.max(1,Math.floor(bid*(1+.08*grade)));\n';
 eq('ownerIdentity',marketCurrent.split(helperLine).length,2);eq('ownerIdentity',marketCurrent.split('qty*saleUnitPrice(bid,q)').length,2);
 eq('ownerIdentity',marketCurrent.replace(helperLine,'').replace('qty*saleUnitPrice(bid,q)','qty*Math.max(1,Math.floor(bid*(1+.08*q)))'),marketOld,'Only exact approved extraction differs.');
 const pricePins={
  'dist/game/pham-gioi/inventory-value.js':'441f3cc92524a2436a35b164b12592656e61d5a5393cfd0a9a7e2f5c3f56ee55',
  'dist/ui/trade-views.js':'35494c99271583dba791861ee911d7f83579d42af4c108452059133f3ba58ee7'
 };
 for(const [file,pin] of Object.entries(pricePins))eq('ownerIdentity',hash(fs.readFileSync(path.join(candidate,file))),pin,'Reviewed R21 owner '+file);
 const gameChanges=git(candidate,'diff','--name-only',r20Source,source,'--','dist/game').trim().split('\n').filter(Boolean).sort();
 eq('ownerIdentity',gameChanges,['dist/game/pham-gioi/inventory-value.js','dist/game/trades/market.js'],'No additional game/catalog/schema change since the frozen R20 source.');
 const keptPriceOwners=['dist/game/bag.js','dist/game/pham-gioi/resources.js','dist/game/pham-gioi/economy-observations.js','dist/game/trades/state.js','dist/game/trades/commands.js','dist/game/trades/validate.js','dist/game/trades/catalog.js'];
 for(const file of keptPriceOwners)eq('ownerIdentity',fs.readFileSync(path.join(candidate,file),'utf8'),fs.readFileSync(path.join(fallback,file),'utf8'),'Retained pricing/protection/reader dependency '+file);

 const [fixture,values,market,oldMarket,resources,oldResources,trades,oldTrades,tradeUi,oldTradeUi,catalog,state,automation,npcs,oldNpcs,art,oldArt,npcFixture]=await Promise.all([
  load(candidate,fixturePaths[0]),load(candidate,'dist/game/pham-gioi/inventory-value.js'),load(candidate,marketPath),load(fallback,marketPath),
  load(candidate,'dist/game/pham-gioi/resources.js'),load(fallback,'dist/game/pham-gioi/resources.js'),load(candidate,'dist/game/trades/commands.js'),load(fallback,'dist/game/trades/commands.js'),
  load(candidate,'dist/ui/trade-views.js'),load(fallback,'dist/ui/trade-views.js'),load(candidate,'dist/game/trades/catalog.js'),load(candidate,'dist/game/trades/state.js'),
  load(candidate,'dist/game/optimization/state.js'),load(candidate,'dist/game/site-master/campaign-catalog.js'),load(fallback,'dist/game/site-master/campaign-catalog.js'),
  load(candidate,'dist/ui/master-art.js'),load(fallback,'dist/ui/master-art.js'),load(candidate,fixturePaths[1])
 ]);
 const ordinaryCases=[],copyCases=[],futureCases=[],producerArchive=[],presentation=[],economicParity=[];
 let readerOperations=0,importOperations=0,negativeReaderOperations=0;
 function envelope(c,backup=structuredClone(c),revision=1){return {current:structuredClone(c),backup:structuredClone(backup),revision,extensionForEnvelope:{task:'r21-fallback',retained:['slot',8,3]}};}
 function readEnvelope(row,label){
  const original=structuredClone(row),serialized=JSON.stringify(row),c=row.current;
  eq('ordinaryReaders',c.saveVersion,8);eq('ordinaryReaders',row.backup.saveVersion,8);ok('ordinaryReaders',Number.isSafeInteger(row.revision)&&row.revision>0);
  ok('ordinaryReaders',Object.hasOwn(c,'extensionForFuture'));ok('ordinaryReaders',Object.hasOwn(row,'extensionForEnvelope'));
  for(const [name,api] of [['current',current],['fallback',old]]){
   eq('ordinaryReaders',api.readSave(c),c,name+' full current');readerOperations++;
   eq('ordinaryReaders',api.readSave(row.backup),row.backup,name+' full backup');readerOperations++;
   eq('ordinaryReaders',api.selectCopy(row),{c,recovered:false},name+' current selected without recovery');readerOperations++;
   eq('ordinaryReaders',api.previewImport(c),{character:c,source:'character',recovered:false,migrated:false,fromVersion:8,toVersion:8,bytes:Buffer.byteLength(JSON.stringify(c))});readerOperations++;
   const expected={character:c,source:'current',recovered:false,migrated:false,fromVersion:8,toVersion:8,bytes:Buffer.byteLength(serialized)};
   eq('ordinaryReaders',api.previewImport(row),expected,name+' raw envelope');readerOperations++;
   eq('ordinaryReaders',api.previewImport(serialized),expected,name+' serialized envelope');readerOperations++;
   eq('ordinaryReaders',api.readSave(JSON.parse(JSON.stringify(c))),c,name+' JSON roundtrip');readerOperations++;
  }
  eq('ordinaryReaders',row,original);eq('ordinaryReaders',JSON.stringify(row),serialized);
  ordinaryCases.push({label,characterSHA256:hash(c),backupSHA256:hash(row.backup),envelopeSHA256:hash(serialized),revision:row.revision,characterId:c.id,fullStateAndEnvelopePreserved:true});
 }
 function copyEnvelope(row,label){
  const original=structuredClone(row),serialized=JSON.stringify(row),c=row.current,results=[];
  for(const [name,api] of [['current',current],['fallback',old]])for(const [form,input] of [['raw-character',c],['serialized-envelope',serialized]]){
   const copied=api.importCopy(input);importOperations++;ok('importCopies',typeof copied.id==='string'&&copied.id!==c.id);
   eq('importCopies',{...copied,id:c.id},c,'ImportCopy may change only its documented top-level identity.');
   eq('importCopies',api.readSave(copied),copied);readerOperations++;eq('importCopies',(name==='current'?old:current).readSave(copied),copied);readerOperations++;
   results.push({reader:name,inputForm:form,onlyCharacterIdChanged:true,restoredIdentitySHA256:hash({...copied,id:c.id})});
  }
  eq('importCopies',row,original);eq('importCopies',JSON.stringify(row),serialized);copyCases.push({label,results});
 }
 function futureFence(row,label){
  const original=structuredClone(row),future=structuredClone(row);future.current.missions.clock.policy='qa-r21-unsupported-future-clock';const pristine=structuredClone(future),serialized=JSON.stringify(future);
  for(const api of [current,old])for(const fn of [()=>api.readSave(future.current),()=>api.selectCopy(future),()=>api.previewImport(future),()=>api.previewImport(serialized)]){
   rejects('futurePolicyFences',fn,api.NewerSave,'Reject future policy before valid-backup recovery.');negativeReaderOperations++;
  }
  eq('futurePolicyFences',future,pristine);eq('futurePolicyFences',JSON.stringify(future),serialized);eq('futurePolicyFences',row,original);
  futureCases.push({label,envelopeSHA256:hash(serialized),rejectedBeforeBackup:true});
 }
 function unknown(c,label){c.extensionForFuture={task:'R21',case:label,keep:['unknown extension',8,3]};c.inventory.futureR21Unknown=7;return c;}
 function mixed(label){const c=unknown(fixture.inventoryValueCharacter(),label);state.give(c,'rootPill',3);state.give(c,'rootPill',1,0,0);state.give(c,'rootPill',3,2,4);state.give(c,'rootPill',4,5,9);return c;}
 const tradeCases=[];
 const add=(label,c,backup,revision=1)=>{eq('tradeCompatibility',current.readSave(c),c);tradeCases.push({label,row:envelope(c,backup||c,revision)});};
 add('unknown-only-empty-known-inventory',unknown(fixture.inventoryValueCharacter(),'unknown-only'));
 add('mixed-ungraded-q0-q2-q5',mixed('mixed'));
 const reserved=mixed('reserved');resources.configureResourceReserves(reserved,{stones:reserved.stones,items:{rootPill:2}},reserved.lastAt);automation.configureAutomation(reserved,{budget:{protectBreakthrough:false,itemReserve:{rootPill:4},reservePercent:100}},reserved.lastAt);resources.saveResourceGoal(reserved,{name:'Giữ một viên',items:{rootPill:1}},reserved.lastAt);
 add('shared-opt-named-reserve-before-sale',reserved);const request={guild:'tuHai',id:'rootPill',target:0,side:'sell'},currentQuote=resources.cappedTradeQuote(reserved,request),oldQuote=oldResources.cappedTradeQuote(reserved,request);
 eq('tradeCompatibility',currentQuote,oldQuote);eq('tradeCompatibility',currentQuote.n,6);const reservedAfter=structuredClone(reserved),oldReservedAfter=structuredClone(reserved);
 resources.executeCappedTrade(reservedAfter,request,currentQuote.token,reservedAfter.lastAt);oldResources.executeCappedTrade(oldReservedAfter,request,oldQuote.token,oldReservedAfter.lastAt);eq('tradeCompatibility',reservedAfter,oldReservedAfter,'Exact full canonical capped transaction parity.');
 add('shared-opt-named-reserve-after-sale',reservedAfter,reserved,2);
 const protectedC=unknown(fixture.inventoryValueCharacter(5),'protected');for(const id of ['hpPill','mpPill','essence','rootPill'])state.give(protectedC,id,3,2,4);state.give(protectedC,'herb',4);
 protectedC.journey.locked.hpPill=true;protectedC.trades.favorite.mpPill=true;(protectedC.journey.bagStars??={}).essence=true;resources.configureResourceReserves(protectedC,{stones:'0',items:{hpPill:3}},protectedC.lastAt);add('protection-overlap-known-unavailable',protectedC);
 const huge=unknown(fixture.inventoryValueCharacter(),'large-stock');huge.inventory.wild04_daiVan=Number.MAX_SAFE_INTEGER;huge.inventory.wild04_loiMoc=1000000000;add('maximum-safe-plus-legacy-billion',huge);
 const rollover=mixed('rollover');rollover.trades.clock=market.PERIOD-1;add('quote-period-last-millisecond',rollover);const next=structuredClone(rollover);next.trades.clock=market.PERIOD;
 const expectedNext=structuredClone(next),params={arg:'thienCo',id:'rootPill',n:2,day:1},receipt='qa-r21-fallback-manual-sale';
 eq('tradeCompatibility',trades.command(next,'sell',params,receipt),true);eq('tradeCompatibility',oldTrades.command(expectedNext,'sell',params,receipt),true);eq('tradeCompatibility',next,expectedNext,'Full command/revision/receipt/history parity.');
 const once=structuredClone(next);eq('tradeCompatibility',trades.command(next,'sell',params,receipt),false);eq('tradeCompatibility',next,once);add('next-period-manual-sale-and-replay',next,rollover,2);
 eq('tradeCompatibility',tradeCases.length,8);
 for(const entry of tradeCases){
  const {label,row}=entry,c=row.current,saved=structuredClone(c),selected=catalog.GUILDS.filter(g=>g.stage<=c.stage);
  for(const guild of selected){
   const estimate=values.inventorySaleEstimate(frozen(c),guild.id),context=frozen({trade:{...tradeUi.tradeScreen(),guild:guild.id}}),oldContext=frozen({trade:{...oldTradeUi.tradeScreen(),guild:guild.id}});
   const currentHtml=tradeUi.tradeView(c,context,true),fallbackHtml=oldTradeUi.tradeView(c,oldContext,true);
   ok('presentationPurity',currentHtml.includes('Ước giá bán phần dư'));ok('presentationPurity',fallbackHtml.includes('Ước giá bán tồn kho'));
   ok('presentationPurity',currentHtml.includes('data-inventory-sale-estimate data-guild="'+guild.id+'"'));eq('presentationPurity',c,saved,'Pure price/render inspection must preserve full state.');
   presentation.push({kind:'inventory',label,guild:guild.id,period:estimate.period,estimate,expectedOldReferencePricePresentation:true,currentHTML:{bytes:Buffer.byteLength(currentHtml),sha256:hash(currentHtml)},fallbackHTML:{bytes:Buffer.byteLength(fallbackHtml),sha256:hash(fallbackHtml)},fullStatePreserved:true});
   const item=Object.values(catalog.catalog).find(x=>x.stage<=c.stage&&c.inventory[x.id]>0);if(!item)continue;
   const q=market.quote(c,guild.id,item.id),qOld=oldMarket.quote(c,guild.id,item.id);eq('tradeCompatibility',q,qOld);
   const req={guild:guild.id,id:item.id,target:0,side:'sell'},a=resources.cappedTradeQuote(c,req),b=oldResources.cappedTradeQuote(c,req);eq('tradeCompatibility',a,b);
   if(a.available){const ca=structuredClone(c),cb=structuredClone(c);resources.executeCappedTrade(ca,req,a.token,ca.lastAt);oldResources.executeCappedTrade(cb,req,b.token,cb.lastAt);eq('tradeCompatibility',ca,cb);eq('tradeCompatibility',current.readSave(ca),ca);eq('tradeCompatibility',old.readSave(ca),ca);economicParity.push({label,guild:guild.id,item:item.id,quantity:a.n,payout:a.total,fullAfterSHA256:hash(ca),wholeStateEqual:true});}
  }
  readEnvelope(row,label);copyEnvelope(row,label);producerArchive.push({kind:'trade',label,row,scope:'Provisioned synthetic character, actual pure quote/render and disposable canonical economic handlers; no real storage write.'});
 }
 futureFence(tradeCases[3].row,'trade-current-with-valid-backup');

 // Four fresh current-source controller traces exercise the added portrait
 // cards. Their 24 state rows are distinct from the historical R20 44 traces.
 eq('portraitProducers',npcFixture.VILLAGE_NPC_IDS,portraitSpecs.map(x=>x.id));const portraitRows=[];
 for(const spec of portraitSpecs){
  const descriptor=art.artForMaster('npc',spec.id),oldDescriptor=oldArt.artForMaster('npc',spec.id);
  eq('portraitProducers',descriptor.preferredImage.path,spec.path);eq('portraitProducers',descriptor.preferredImage.width,256);eq('portraitProducers',descriptor.preferredImage.height,256);eq('portraitProducers',oldDescriptor.preferredImage,undefined,'Fallback has no exact new portrait mapping.');
  const bytes=fs.readFileSync(path.join(candidate,'dist',spec.path));ok('portraitProducers',bytes.length>0);
  const metadata=({dialogue,...rest})=>rest;eq('portraitProducers',metadata(npcs.NPC_BY_ID[spec.id]),metadata(oldNpcs.NPC_BY_ID[spec.id]),'Portrait must not alter NPC mechanical metadata.');
  const trace=await npcFixture.villageNpcTrace(spec.id);eq('portraitProducers',trace.npcId,spec.id);eq('portraitProducers',trace.states.length,6);eq('portraitProducers',trace.dialogs.length,2);
  const panelRows=[];
  for(const entry of trace.states){
   const row={...entry.row,extensionForEnvelope:{task:'r21-fallback',npc:spec.id,keep:8}},saved=structuredClone(row.current);
   readEnvelope(row,spec.id+':'+entry.label);
   const ctx=frozen({masterRealm:0,questPinStore:{ids:()=>[]}}),currentViews=await load(candidate,'dist/ui/campaign-views.js'),oldViews=await load(fallback,'dist/ui/campaign-views.js');
   const currentHtml=currentViews.campaignPanel(frozen(row.current),ctx),fallbackHtml=oldViews.campaignPanel(row.current,ctx);eq('presentationPurity',row.current,saved);
   if(entry.label!=='before-visit'){ok('presentationPurity',currentHtml.includes('data-npc-art="'+spec.id+'"'));ok('presentationPurity',currentHtml.includes(spec.path));ok('presentationPurity',!fallbackHtml.includes(spec.path));}
   panelRows.push({label:entry.label,currentHTML:{bytes:Buffer.byteLength(currentHtml),sha256:hash(currentHtml)},fallbackHTML:{bytes:Buffer.byteLength(fallbackHtml),sha256:hash(fallbackHtml)},expectedPresentationDifference:'new exact portrait/current authored dialogue vs retained fallback art/text',fullStatePreserved:true});
  }
  const finalRow={...trace.states.at(-1).row,extensionForEnvelope:{task:'r21-fallback',npc:spec.id,keep:8}};copyEnvelope(finalRow,spec.id);if(spec.id===portraitSpecs[0].id)futureFence(finalRow,'npc-progress-with-valid-backup');
  const archived={...trace,panels:panelRows};producerArchive.push({kind:'portrait-npc',...archived});portraitRows.push({id:spec.id,path:spec.path,assetBytes:bytes.length,assetSHA256:hash(bytes),widthMetadata:256,heightMetadata:256,states:trace.states.length,questId:trace.questId,reward:trace.questReward,traceSHA256:hash(archived),naturalImageDecode:'NOT_EXECUTED_BY_THIS_READER_AUDIT'});
 }
 eq('portraitProducers',portraitRows.length,4);eq('ordinaryReaders',ordinaryCases.length,32);eq('importCopies',copyCases.length,12);eq('futurePolicyFences',futureCases.length,2);

 const historyPath='docs/master-v32/evidence/r20/fallback/R20_FALLBACK_PURE_READER_QA.json',historyBytes=gitBytes(candidate,'show',r20EvidenceCommit+':'+historyPath),history=JSON.parse(historyBytes);
 eq('ownerIdentity',history.candidateSource,r20Source);eq('ownerIdentity',history.fallbackSource,fallbackSource);eq('ownerIdentity',history.counts.canonicalProducerTraces,44);
 const historical={status:'HISTORICAL_EXECUTION_RETAINED_NOT_RERUN',source:r20Source,evidenceCommit:r20EvidenceCommit,report:historyPath,reportSHA256:hash(historyBytes),originalCounts:history.counts,addedToFreshCaseOrCheckCounts:0,scope:'R20 44 NPC traces and prior AUTO11 proof remain historical. Current game/catalog source differs only in the two explicitly checked R21 pricing owners.'};
 const after={candidate:snapshot(candidate,source,fixturePaths),fallback:snapshot(fallback,fallbackSource)};eq('sourceBinding',after,before,'Runtime, helpers and both observed HEADs must remain fixed throughout the audit.');
 const artifacts=[writeGzip('R21_CURRENT_READER_FIXTURES.json.gz',{source,fallbackSource,syntheticOnly:true,naturalProgression:false,records:producerArchive}),writeGzip('R21_READER_SOURCE_BINDINGS.json.gz',{before,after}),write('R21_READER_CASES.json',{source,fallbackSource,ordinaryCases,copyCases,futureCases,economicParity,portraitRows,presentation})];
 const report={taskId:'R21-FALLBACK-CURRENT-PROGRESS-READER',status:'PASS_SCOPED_PURE_READER',startedAt,completedAt:new Date().toISOString(),candidateSource:source,candidateObservedHEAD:before.candidate.head,candidateTree:before.candidate.tree,fallbackSource,fallbackObservedHEAD:before.fallback.head,fallbackTree:before.fallback.tree,scriptSHA256:hash(fs.readFileSync(new URL(import.meta.url))),componentSource:component,counts:{tradeSnapshots:tradeCases.length,freshPortraitNPCTraces:portraitRows.length,ordinaryEnvelopeCases:ordinaryCases.length,distinctEnvelopeSHA256s:new Set(ordinaryCases.map(x=>x.envelopeSHA256)).size,distinctCurrentStateSHA256s:new Set(ordinaryCases.map(x=>x.characterSHA256)).size,successfulReaderOperations:readerOperations,importCopyOperations:importOperations,futurePolicyEnvelopeCases:futureCases.length,negativeReaderOperations,canonicalEconomicParityPairs:economicParity.length,pureInventoryRenderComparisons:presentation.length,assertionChecks:Object.values(checks).reduce((a,b)=>a+b,0),assertionChecksByGroup:checks,nodeTestsExecuted:0},identicalOwners,historicalPresentationDifferences,historicalCorrections,expectedR21OwnerChanges:{market:'Exact shared-price helper extraction verified by inverse patch; canonical transaction parity additionally checked.',newInventoryValue:'Pure derived value absent in fallback; not a persisted player field.',tradeView:'Current quoted surplus differs from fallback reference-price display; full C and economic actions preserved.',portraits:'Four exact images appear only in current presentation; NPC metadata and full stored data remain compatible.'},historical,artifacts,limitations:['This is a bounded pure-reader audit, not a rerun of R20 or the full project test suite.','Synthetic current/backup envelopes and Node canonical handlers only; four NPC traces use existing settleSlot with an in-memory strict writer and provisioned prerequisites.','ImportCopy intentionally changes only top-level character identity. Original raw envelopes, backups, revisions and extension data remain unchanged; no projection or truncation of character state is allowed.','Portrait mapping and pure HTML are checked; no actual image decode, browser, IndexedDB/importSlot write, cache/SW rollout, audio/preferences or production rollback is exercised.','Displayed estimates use the current quote snapshot and are not guaranteed sequential liquidation proceeds. Fallback intentionally retains its prior UI valuation and presentation.','Historical R20 44 traces/242 envelopes, historical AUTO11 and old fallback full Node/Worker results are not included as fresh executions.'],notPerformed:['runtime/source edits','native push','GitHub mutation','Preview','browser','publication','real player data access','actual rollback']};
 const result=write('R21_FALLBACK_PURE_READER_QA.json',report);write('ARTIFACTS.json',{status:report.status,source,fallbackSource,files:[result,...artifacts]});process.stdout.write(JSON.stringify({status:report.status,source,fallbackSource,counts:report.counts,report:result})+'\n');
}catch(error){
 write('R21_FALLBACK_AUDIT_FAILURE.json',{status:'FAILED_NOT_PASS',source,fallbackSource,startedAt,observedAt:new Date().toISOString(),checksSoFar:checks,error:{name:error?.name,message:error?.message,stack:error?.stack},scriptSHA256:hash(fs.readFileSync(new URL(import.meta.url))),limitation:'Keep this run immutable. No successful verdict; any corrected rerun requires a new output directory.'});throw error;
}
