// Read-only source/identity verification; writes new evidence only in out.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';

export function finalizeInventory({root,out,report,git,files,read}){
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 const require=(ok,message)=>{if(!ok)throw Error(message);};
 const previousCommit='f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1';
 const previousRoot='docs/master-v32/evidence/r18/asset-inventory/';
 const previousMap=JSON.parse(git(['show',previousCommit+':'+previousRoot+'DURABLE_ARTIFACT_MAP.json']));
 const previousCompressed=git(['show',previousCommit+':'+previousRoot+previousMap.gzip]);
 require(hash(previousCompressed)===previousMap.compressed_sha256,'Committed R18 compressed inventory hash mismatch');
 const previousRaw=gunzipSync(previousCompressed);
 require(hash(previousRaw)===previousMap.uncompressed_sha256&&previousRaw.length===previousMap.uncompressed_bytes,'Committed R18 inventory decompression mismatch');
 const previous=JSON.parse(previousRaw);
 require(previous.sourceSHA===report.comparisonSourceSHA,'Requested comparison is not the committed R18 inventory source');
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
 require(!report.baselineImageRetention.modified.length&&!report.baselineImageRetention.removed.length&&!report.baselineImageRetention.added.length,'R19 image identity differs from R18: run new targeted pixel/provenance review');

 const isImage=row=>['svg','webp','png','jpg','jpeg','gif','avif'].includes(row.extension);
 const imageRows=report.physicalFiles.filter(isImage),previousImages=previous.physicalFiles.filter(isImage);
 const priorByPath=new Map(previous.physicalFiles.map(row=>[row.path,row]));
 require(imageRows.length===431&&previousImages.length===431,'431-image identity scope changed');
 require(imageRows.every(row=>priorByPath.get(row.path)?.sha256===row.sha256&&priorByPath.get(row.path)?.bytes===row.bytes),'Fresh image hashes differ from committed R18 inventory');
 const fonts=report.physicalFiles.filter(row=>['woff','woff2','ttf','otf'].includes(row.extension));
 require(fonts.every(row=>priorByPath.get(row.path)?.sha256===row.sha256),'A retained font changed');
 const decodePath='docs/master-v32/evidence/r15/asset-inventory/R15_ASSET_DECODE_SAFETY.json.gz';
 const decodeCompressed=read(decodePath),decodeRaw=gunzipSync(decodeCompressed);
 const expectedDecodeHash='6271b1df19c0ea15b5d019a7100f70c7f258904c370041e09a32e968baac1958';
 require(hash(decodeRaw)===expectedDecodeHash,'Preserved R15 decode/safety evidence changed');
 require(hash(decodeCompressed)===hash(git(['show',report.sourceSHA+':'+decodePath])),'Decode artifact differs from the requested source');
 const decode=JSON.parse(decodeRaw),decodeByPath=new Map([...decode.svgSafety,...decode.decodedImages].map(row=>[row.path,row]));
 require(!decode.errors.length&&!decode.descriptorDimensionMismatches.length,'Prior decoder contains unresolved failures');
 require(imageRows.every(row=>decodeByPath.get(row.path)?.sha256===row.sha256&&decodeByPath.get(row.path)?.bytes===row.bytes),'A current image is not byte-identical to the prior decoded image');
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
 const identity=imageRows.map(({path,bytes,sha256})=>({path,bytes,sha256}));
 const runtimePaths=files('dist').filter(p=>!p.split('/').some(part=>part==='server'||part==='.openai'||part.startsWith('qa-'))).sort(),runtimeDigest=createHash('sha256');
 for(const p of runtimePaths){const bytes=read(p);require(hash(bytes)===hash(git(['show',report.sourceSHA+':'+p])),'Runtime file differs from source: '+p);runtimeDigest.update(p+'\0').update(bytes).update('\0');}
 require(!git(['diff',report.sourceSHA,'--name-only','--','dist']).toString().trim(),'Runtime changed after the audit');
 require(git(['rev-parse','HEAD']).toString().trim()===report.headObservedAtStart,'HEAD moved during finalization');
 require(report.auditInputFiles.every(row=>hash(read(row.path))===row.sha256),'Audit fixtures/manifest changed during finalization');
 const runtime={sha256:runtimeDigest.digest('hex'),files:runtimePaths.length};
 const decodeReuse={sourceSHA:decode.sourceSHA,path:decodePath,compressedSHA256:hash(decodeCompressed),uncompressedSHA256:hash(decodeRaw),counts:decode.counts,reason:'All 431 fresh R19 image paths, sizes and SHA256 values match the committed R18 inventory and the exact R15 XML/pixel-decoded bytes. Current raster descriptor dimensions were compared to those retained decode results.',pixelDecodeRerunThisAudit:false,isNewBrowserDecode:false};
 report.runtime=runtime;report.auditStatus='VERIFIED_LOCAL_BINDINGS_AND_BYTE_IDENTITY';report.decodeEvidenceReused=decodeReuse;
 report.bindingChanges={routingChanges,removedBindings,labelChanges,catalogChanges};
 report.ownerChanges={added:ownerAdded,changed:ownerChanged,removed:ownerRemoved};
 const summary={taskId:'R19-FRESH-ASSET-BINDING-AND-IDENTITY',status:report.auditStatus,sourceSHA:report.sourceSHA,comparisonSourceSHA:report.comparisonSourceSHA,comparisonEvidenceCommit:previousCommit,createdUTC:new Date().toISOString(),runtime,summary:report.summary,logicalBindings:report.bindings.length,physicalImages:imageRows.length,physicalImageIdentitySHA256:hash(JSON.stringify(identity)),physicalIdentityHashDefinition:'SHA256 of UTF-8 JSON.stringify(sorted path rows [{path,bytes,sha256}])',retention:{filesCompared:imageRows.length,modified:0,removed:0,added:0,fontsCompared:fonts.length},ownerHashes:{count:report.ownerFilesBefore.length,allMatchSourceBeforeAfter:true,added:ownerAdded,changed:ownerChanged,removed:ownerRemoved},bindingChanges:{routingChanges,removedBindings,labelChanges:labelChanges.length,catalogChanges},source377:{hashByteIdPathMatches:true,zipRefetched:false},freshRenderProbes:{skillCards:skill.freshPage,details:skill.detailSamples.length,mutationCalls:skill.detailWrites,fullSaveUnchanged:skill.detailSaveUnchanged,lifecycle:report.uiProbes.lifecycle},decodeEvidenceReused:decodeReuse,noRuntime404Claim:true,sourceMutation:false,imageGeneration:false,publicationPerformed:false,fullAssetPackAcceptanceCertified:false,remaining:'Actual R19 HTTP/cache/browser/audio/VFX acceptance is a separate gate. Shared role/parent art and valid glyph fallback remain allowed; no unique portrait quota or complete Asset Pack certification is inferred.'};
 const raw=Buffer.from(JSON.stringify(report,null,2)+'\n'),compressed=gzipSync(raw,{level:9});
 require(gunzipSync(compressed).equals(raw),'Generated gzip does not restore exact full inventory');
 const scriptDirectory=path.dirname(fileURLToPath(import.meta.url)),reproductionScripts=['audit-runtime.mjs','finalize-inventory.mjs'].map(name=>{const bytes=fs.readFileSync(path.join(scriptDirectory,name));return {path:name,bytes:bytes.length,sha256:hash(bytes)};});
 const durable={source_sha:report.sourceSHA,gzip:'R19_RUNTIME_ASSET_INVENTORY.json.gz',compressed_sha256:hash(compressed),uncompressed_filename:'R19_RUNTIME_ASSET_INVENTORY.json',uncompressed_bytes:raw.length,uncompressed_sha256:hash(raw),verified_exact_decompression:true,summary:'R19_ASSET_IDENTITY_SUMMARY.json',summary_sha256:hash(JSON.stringify(summary,null,2)+'\n'),prior_inventory_commit:previousCommit,prior_inventory_path:previousRoot+previousMap.gzip,prior_inventory_sha256:hash(previousRaw),prior_pixel_XML_evidence:decodePath,prior_decode_sha256:expectedDecodeHash,decode_attribution:'R15 full pixel/XML evidence reused by exact 431-file byte identity; no fresh pixel/browser decode claim.',reproductionScripts,command:'node audit-runtime.mjs <checkout> '+report.sourceSHA+' <new-output-directory> '+report.comparisonSourceSHA};
 for(const [name,body] of [['R19_RUNTIME_ASSET_INVENTORY.json',raw],['R19_RUNTIME_ASSET_INVENTORY.json.gz',compressed],['R19_ASSET_IDENTITY_SUMMARY.json',JSON.stringify(summary,null,2)+'\n'],['DURABLE_ARTIFACT_MAP.json',JSON.stringify(durable,null,2)+'\n']])fs.writeFileSync(path.join(out,name),body,{flag:'wx'});
 console.log(JSON.stringify({sourceSHA:report.sourceSHA,status:summary.status,runtime,logicalBindings:summary.logicalBindings,physicalImages:summary.physicalImages,physicalFileCounts:report.summary.physicalFileCounts,problems:report.problems.length,owners:report.ownerFilesBefore.length,addedOwners:ownerAdded.length,changedOwners:ownerChanged.length,routingChanges:routingChanges.length,labelChanges:labelChanges.length,rawInventorySHA256:hash(raw),compressedInventorySHA256:hash(compressed),summarySHA256:durable.summary_sha256,decodeReuseOnly:true},null,2));
 return summary;
}
