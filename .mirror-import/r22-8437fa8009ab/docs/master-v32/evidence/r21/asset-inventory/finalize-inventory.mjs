// Read-only source/identity verification; writes new evidence only in out.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';

export function finalizeInventory({root,out,report,git,files,read}){
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 const require=(ok,message)=>{if(!ok)throw Error(message);};
 const previousCommit='97004699e4bcba1704c2f5ee59d73380964aac42';
 const previousRoot='docs/master-v32/evidence/r20/asset-inventory/';
 const previousMap=JSON.parse(git(['show',previousCommit+':'+previousRoot+'DURABLE_ARTIFACT_MAP.json']));
 const previousCompressed=git(['show',previousCommit+':'+previousRoot+previousMap.gzip]);
 require(hash(previousCompressed)===previousMap.compressed_sha256,'Committed R20 compressed inventory hash mismatch');
 const previousRaw=gunzipSync(previousCompressed);
 require(hash(previousRaw)===previousMap.uncompressed_sha256&&previousRaw.length===previousMap.uncompressed_bytes,'Committed R20 inventory decompression mismatch');
 const previous=JSON.parse(previousRaw);
 require(previous.sourceSHA===report.comparisonSourceSHA,'Requested comparison is not the committed R20 inventory source');
 require(report.headObservedAtStart===report.headObservedAtEnd,'HEAD moved while the fresh runtime audit was running');
 require(!report.problems.length,'Fresh binding/path/render validation reported problems');
 require(report.catalogValidation.every(row=>!row.missingCatalogBindings.length&&!row.orphanBindingIds.length),'Missing or orphan logical bindings');
 require(report.ownerFilesBefore.every(row=>row.sha256===row.gitBlobSHA256)&&report.ownerFilesAfter.every(row=>row.unchangedSinceStart),'Source owners changed or are unbound');
 require(report.physicalFiles.every(row=>row.sha256===row.gitBlobSHA256)&&report.physicalFilesAfter.every(row=>row.unchangedSinceStart),'Physical files changed or are unbound');
 require(!report.duplicatePhysicalByteGroups.length,'Duplicate physical byte groups require an explicit review');
 require(report.source377.rows.length===377&&report.source377.mappingCount===377&&report.source377.actualItemSvgFiles===377,'Original item SVG count/ID map changed');
 require(report.source377.rows.every(row=>row.hashMatches&&row.bytesMatch&&row.pathExact&&row.mapExact&&row.catalogExists&&row.idSafe),'Original 377 SVG byte/ID/path contract mismatch');
 const skill=report.uiProbes.skills;
 require(skill.freshPage.cards===18&&skill.freshPage.svg===18&&skill.freshPage.markers===18&&skill.freshPage.images===0&&skill.freshPage.unchangedSave,'Fresh skill list render changed or mutated state');
 require(skill.catalogIds===600&&skill.detailSamples.length===120&&skill.detailWrites===0&&skill.detailSaveUnchanged,'Skill detail coverage or purity changed');
 require(skill.detailSamples.every(row=>row.svg>0&&row.images===0&&row.exactMarker),'A sampled skill detail has no exact glyph marker');
 require(skill.invalidIconFallback.every(row=>row.knownFallback&&!row.images&&row.noExecutableMarkup),'Invalid skill IDs have an unsafe or missing fallback');
 require(report.uiProbes.lifecycle.every(row=>row.listenerInstalls===2&&row.loadingFallback&&row.loadedImage&&row.errorFallback&&row.cachedRefresh&&row.retryRequestsMade===0),'Art fallback lifecycle probe failed');
 require(!report.baselineImageRetention.modified.length&&!report.baselineImageRetention.removed.length,'A retained R20 image changed or disappeared');
 const portraitManifestPath='docs/master-v32/R21_VILLAGE_PORTRAIT_MANIFEST.json';
 const portraitManifest=JSON.parse(read(portraitManifestPath));
 const approvedIds=['npc:master.npc.village.guide','npc:master.npc.village.herbalist','npc:master.npc.village.smith','npc:master.npc.village.keeper'].sort();
 require(JSON.stringify(portraitManifest.assets.map(a=>a.id).sort())===JSON.stringify(approvedIds),'The approved four portrait identities changed');
 const approvedPaths=portraitManifest.assets.map(a=>a.path).sort();
 require(JSON.stringify(report.baselineImageRetention.added.slice().sort())===JSON.stringify(approvedPaths),'Unexpected physical image additions');
 require(portraitManifest.runtimeImages===4&&portraitManifest.masterImages===4&&portraitManifest.runtimeBytes===70578,'Portrait manifest scope or byte budget changed');

 const isImage=row=>['svg','webp','png','jpg','jpeg','gif','avif'].includes(row.extension);
 const imageRows=report.physicalFiles.filter(isImage),previousImages=previous.physicalFiles.filter(isImage);
 const priorByPath=new Map(previous.physicalFiles.map(row=>[row.path,row]));
 const retainedImages=imageRows.filter(row=>priorByPath.has(row.path)),addedImages=imageRows.filter(row=>!priorByPath.has(row.path));
 require(imageRows.length===435&&previousImages.length===431&&retainedImages.length===431&&addedImages.length===4,'435-image scope or retained431/additional4 split changed');
 require(retainedImages.every(row=>priorByPath.get(row.path)?.sha256===row.sha256&&priorByPath.get(row.path)?.bytes===row.bytes),'Retained image hashes differ from committed R20 inventory');
 for(const asset of portraitManifest.assets){const row=addedImages.find(r=>r.path===asset.path);require(row&&row.sha256===asset.sha256&&row.bytes===asset.bytes,'New portrait differs from approved manifest: '+asset.id);
  for(const p of [asset.path,asset.source,asset.promptRef])require(hash(read(p))===hash(git(['show',report.sourceSHA+':'+p])),'New portrait/provenance differs from frozen SOURCE: '+p);
 }
 const decoderPath=path.join(path.dirname(fileURLToPath(import.meta.url)),'decode-added.py');
 const decodedAdded=JSON.parse(execFileSync('python',[decoderPath,root,report.sourceSHA],{maxBuffer:1024*1024}));
 require(decodedAdded.status==='VERIFIED_LOCAL_PIXEL_DECODE'&&decodedAdded.rows.length===4&&decodedAdded.runtimeBytes===70578,'Fresh four-portrait decode failed');
 require(decodedAdded.rows.every(row=>addedImages.some(p=>p.path===row.path&&p.sha256===row.sha256&&p.bytes===row.bytes)&&row.decoded&&row.width===256&&row.height===256),'Fresh decode does not bind the exact four additions');
 const fonts=report.physicalFiles.filter(row=>['woff','woff2','ttf','otf'].includes(row.extension));
 require(fonts.every(row=>priorByPath.get(row.path)?.sha256===row.sha256),'A retained font changed');
 const decodePath='docs/master-v32/evidence/r15/asset-inventory/R15_ASSET_DECODE_SAFETY.json.gz';
 const decodeCompressed=read(decodePath),decodeRaw=gunzipSync(decodeCompressed);
 const expectedDecodeHash='6271b1df19c0ea15b5d019a7100f70c7f258904c370041e09a32e968baac1958';
 require(hash(decodeRaw)===expectedDecodeHash,'Preserved R15 decode/safety evidence changed');
 require(hash(decodeCompressed)===hash(git(['show',report.sourceSHA+':'+decodePath])),'Decode artifact differs from the requested source');
 const decode=JSON.parse(decodeRaw),decodeByPath=new Map([...decode.svgSafety,...decode.decodedImages].map(row=>[row.path,row]));
 require(!decode.errors.length&&!decode.descriptorDimensionMismatches.length,'Prior decoder contains unresolved failures');
 require(retainedImages.every(row=>decodeByPath.get(row.path)?.sha256===row.sha256&&decodeByPath.get(row.path)?.bytes===row.bytes),'A retained image is not byte-identical to the prior decoded image');
 for(const row of decodedAdded.rows)decodeByPath.set(row.path,row);
 require(decode.svgSafety.every(row=>row.xmlParsed&&!row.safetyIssues.length)&&decode.decodedImages.every(row=>row.decoded),'Prior XML/pixel decode is not fully established');
 // Dimensions are checked against current resolved descriptors, not inferred
 // from unchanged pixels alone. SVG viewBox sizing was established in R15.
 const dimensionChanges=[];
 for(const row of report.bindings){const image=decodeByPath.get(row.effective.path);if(row.effective.type!=='image'||!image||image.format===undefined)continue;
  if(row.effective.width!==image.width||row.effective.height!==image.height)dimensionChanges.push({id:row.logicalId,path:row.effective.path,declared:[row.effective.width,row.effective.height],decoded:[image.width,image.height]});
 }
 require(!dimensionChanges.length,'A current raster descriptor does not match the retained decoded dimensions');

 const oldOwners=new Map(previous.ownerFilesBefore.map(row=>[row.path,row]));
 const ownerAdded=report.ownerFilesBefore.filter(row=>!oldOwners.has(row.path));
 const ownerChanged=report.ownerFilesBefore.filter(row=>oldOwners.has(row.path)&&oldOwners.get(row.path).sha256!==row.sha256).map(row=>({...row,previousSHA256:oldOwners.get(row.path).sha256}));
 const ownerRemoved=previous.ownerFilesBefore.filter(row=>!report.ownerFilesBefore.some(now=>now.path===row.path));
 const oldBindings=new Map(previous.bindings.map(row=>[row.logicalId,row]));
 const routeProjection=row=>({id:row.logicalId,descriptor:row.descriptor,effective:row.effective});
 const routingChanges=report.bindings.filter(row=>!oldBindings.has(row.logicalId)||JSON.stringify(routeProjection(row))!==JSON.stringify(routeProjection(oldBindings.get(row.logicalId)))).map(row=>row.logicalId);
 const removedBindings=previous.bindings.filter(row=>!report.bindings.some(now=>now.logicalId===row.logicalId)).map(row=>row.logicalId);
 const labelChanges=report.bindings.filter(row=>oldBindings.has(row.logicalId)&&oldBindings.get(row.logicalId).name!==row.name).map(row=>({id:row.logicalId,previous:oldBindings.get(row.logicalId).name,current:row.name}));
 const catalogChanges=report.catalogValidation.filter(row=>previous.catalogValidation.find(old=>old.kind===row.kind)?.catalogJSONSHA256!==row.catalogJSONSHA256).map(row=>({kind:row.kind,currentSHA256:row.catalogJSONSHA256,previousSHA256:previous.catalogValidation.find(old=>old.kind===row.kind)?.catalogJSONSHA256}));
 require(JSON.stringify(routingChanges.slice().sort())===JSON.stringify(approvedIds),'Routing delta must be exactly the four reviewed NPC preferences');
 require(!removedBindings.length&&!labelChanges.length&&!catalogChanges.length,'Unreviewed logical/catalog delta');
 require(report.bindings.filter(row=>!approvedIds.includes(row.logicalId)).every(row=>JSON.stringify(row)===JSON.stringify(oldBindings.get(row.logicalId))),'A binding outside the four approved NPCs changed');
 for(const asset of portraitManifest.assets){const row=report.bindings.find(r=>r.logicalId===asset.id),old=oldBindings.get(asset.id);
  require(JSON.stringify(row.descriptor)===JSON.stringify(old.descriptor),'Shared descriptor or glyph fallback changed: '+asset.id);
  const effective={assetId:asset.id,type:'image',path:asset.path,rawPath:'./'+asset.path.slice(5),sharing:'exact_npc',shared:false,width:256,height:256,preferred:true};
  require(JSON.stringify(row.effective)===JSON.stringify(effective),'New exact portrait effective binding differs: '+asset.id);
  require(row.validation.knownGlyph&&row.validation.renderedImages===1&&row.validation.exactImageReference&&row.status==='VALID_DEDICATED_IMAGE','New thumbnail/fallback is unresolved');
 }
 require(report.mappingTables.npc===7,'Exactly three retained plus four new named portrait preferences are required');
 const identity=imageRows.map(({path,bytes,sha256})=>({path,bytes,sha256}));
 const runtimePaths=files('dist').filter(p=>!p.split('/').some(part=>part==='server'||part==='.openai'||part.startsWith('qa-'))).sort(),runtimeDigest=createHash('sha256');
 for(const p of runtimePaths){const bytes=read(p);require(hash(bytes)===hash(git(['show',report.sourceSHA+':'+p])),'Runtime file differs from source: '+p);runtimeDigest.update(p+'\0').update(bytes).update('\0');}
 require(!git(['diff',report.sourceSHA,'--name-only','--','dist']).toString().trim(),'Runtime changed after the audit');
 require(git(['rev-parse','HEAD']).toString().trim()===report.headObservedAtStart,'HEAD moved during finalization');
 require(report.auditInputFiles.every(row=>hash(read(row.path))===row.sha256),'Audit fixtures/manifest changed during finalization');
 const runtime={sha256:runtimeDigest.digest('hex'),files:runtimePaths.length};
 const decodeReuse={sourceSHA:decode.sourceSHA,path:decodePath,compressedSHA256:hash(decodeCompressed),uncompressedSHA256:hash(decodeRaw),counts:decode.counts,reason:'All 431 retained R21 image paths, sizes and SHA256 values match the committed R20 inventory and the exact R15 XML/pixel-decoded bytes. Current raster descriptor dimensions were compared to those retained decode results.',pixelDecodeRerunThisAudit:false,isNewBrowserDecode:false};
 report.runtime=runtime;report.auditStatus='VERIFIED_LOCAL_BINDINGS_AND_BYTE_IDENTITY';report.decodeEvidenceReused=decodeReuse;report.addedPortraitDecode=decodedAdded;
 report.bindingChanges={routingChanges,removedBindings,labelChanges,catalogChanges};
 report.ownerChanges={added:ownerAdded,changed:ownerChanged,removed:ownerRemoved};
 const summary={taskId:'R21-FRESH-ASSET-BINDING-AND-IDENTITY',status:report.auditStatus,sourceSHA:report.sourceSHA,comparisonSourceSHA:report.comparisonSourceSHA,comparisonEvidenceCommit:previousCommit,createdUTC:new Date().toISOString(),runtime,summary:report.summary,logicalBindings:report.bindings.length,physicalImages:imageRows.length,physicalImageIdentitySHA256:hash(JSON.stringify(identity)),physicalIdentityHashDefinition:'SHA256 of UTF-8 JSON.stringify(sorted path rows [{path,bytes,sha256}])',retention:{filesCompared:retainedImages.length,modified:0,removed:0,added:addedImages.length,addedPaths:approvedPaths,fontsCompared:fonts.length},ownerHashes:{count:report.ownerFilesBefore.length,allMatchSourceBeforeAfter:true,added:ownerAdded,changed:ownerChanged,removed:ownerRemoved},bindingChanges:{routingChanges,removedBindings,labelChanges:labelChanges.length,catalogChanges},source377:{hashByteIdPathMatches:true,zipRefetched:false},freshRenderProbes:{skillCards:skill.freshPage,details:skill.detailSamples.length,mutationCalls:skill.detailWrites,fullSaveUnchanged:skill.detailSaveUnchanged,lifecycle:report.uiProbes.lifecycle},decodeEvidenceReused:decodeReuse,addedPortraitDecode:decodedAdded,noRuntime404Claim:true,sourceMutation:false,imageGeneration:false,publicationPerformed:false,fullAssetPackAcceptanceCertified:false,remaining:'Actual R21 HTTP/cache/browser/audio/VFX acceptance is a separate gate. Shared role/parent art and valid glyph fallback remain allowed; no unique portrait quota or complete Asset Pack certification is inferred.'};
 const raw=Buffer.from(JSON.stringify(report,null,2)+'\n'),compressed=gzipSync(raw,{level:9});
 require(gunzipSync(compressed).equals(raw),'Generated gzip does not restore exact full inventory');
 const scriptDirectory=path.dirname(fileURLToPath(import.meta.url)),reproductionScripts=['audit-runtime.mjs','finalize-inventory.mjs','decode-added.py'].map(name=>{const bytes=fs.readFileSync(path.join(scriptDirectory,name));return {path:name,bytes:bytes.length,sha256:hash(bytes)};});
 const durable={source_sha:report.sourceSHA,gzip:'R21_RUNTIME_ASSET_INVENTORY.json.gz',compressed_sha256:hash(compressed),uncompressed_filename:'R21_RUNTIME_ASSET_INVENTORY.json',uncompressed_bytes:raw.length,uncompressed_sha256:hash(raw),verified_exact_decompression:true,summary:'R21_ASSET_IDENTITY_SUMMARY.json',summary_sha256:hash(JSON.stringify(summary,null,2)+'\n'),prior_inventory_commit:previousCommit,prior_inventory_path:previousRoot+previousMap.gzip,prior_inventory_sha256:hash(previousRaw),prior_pixel_XML_evidence:decodePath,prior_decode_sha256:expectedDecodeHash,decode_attribution:'R15 XML/pixel evidence reused for retained431 exact bytes. Four new WebP files and their preserved masters were decoded locally in this audit; no browser decode claim.',reproductionScripts,command:'node audit-runtime.mjs <checkout> '+report.sourceSHA+' <new-output-directory> '+report.comparisonSourceSHA};
 for(const [name,body] of [['R21_RUNTIME_ASSET_INVENTORY.json',raw],['R21_RUNTIME_ASSET_INVENTORY.json.gz',compressed],['R21_ASSET_IDENTITY_SUMMARY.json',JSON.stringify(summary,null,2)+'\n'],['DURABLE_ARTIFACT_MAP.json',JSON.stringify(durable,null,2)+'\n']])fs.writeFileSync(path.join(out,name),body,{flag:'wx'});
 console.log(JSON.stringify({sourceSHA:report.sourceSHA,status:summary.status,runtime,logicalBindings:summary.logicalBindings,physicalImages:summary.physicalImages,physicalFileCounts:report.summary.physicalFileCounts,problems:report.problems.length,owners:report.ownerFilesBefore.length,addedOwners:ownerAdded.length,changedOwners:ownerChanged.length,routingChanges:routingChanges.length,labelChanges:labelChanges.length,rawInventorySHA256:hash(raw),compressedInventorySHA256:hash(compressed),summarySHA256:durable.summary_sha256,retainedDecodeReuseOnly:true,newPortraitPixelDecodes:decodedAdded.rows.length},null,2));
 return summary;
}
