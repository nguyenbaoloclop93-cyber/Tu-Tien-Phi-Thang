import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {verifyV050Sources,probeV050StartupFixture,verifyV050Blob,V050_SOURCE_PINS} from '../qa/v050-source-preflight.mjs';

const root=fileURLToPath(new URL('../qa/fixtures/v050',import.meta.url));
test('recovered V050 sources match both immutable Git trees and the archived original baseline digest',async()=>{
 const result=await verifyV050Sources(root);
 assert.deepEqual(result.variants.map(x=>[x.role,x.runtimeFiles]),[['v050-candidate',170],['historical-baseline',97]]);
 assert.equal(result.archivedGate.baselineSource,V050_SOURCE_PINS['historical-baseline'].commit);
 assert.equal(result.archivedGate.baselineRuntimeMatches,true);assert.equal(result.archivedGate.status,'NEEDS_REWORK');assert.equal(result.archivedGate.currentDeviceMeasurement,false);
 assert.notEqual(result.archivedGate.sourceCommit,V050_SOURCE_PINS['v050-candidate'].commit,'Historical measurements must not be attributed to the later752candidate');
});
test('both actual historical readers and log views accept the same stored fixture without mutating gameplay',async()=>{
 const result=await probeV050StartupFixture(root);assert.equal(result.storedLogs,180);assert.equal(result.runs.length,2);
 assert(result.runs.every(x=>x.saveReadable&&x.viewPure&&x.saveVersion===8&&x.storedLogs===180));
 assert.equal(result.runs[0].gameplayProjectionSha256,result.runs[1].gameplayProjectionSha256);
 assert.equal(result.browserStorageOpened,false);assert.equal(result.timingMeasured,false);
});
test('a same-size byte change in a recovered runtime file is rejected without modifying the source artifact',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../qa/fixtures/v050/manifest/recovered-runtime-manifest.json',import.meta.url),'utf8'));
 const variant=manifest.variants.find(x=>x.role==='historical-baseline'),row=variant.files.find(x=>x.path==='dist/game/data.js');
 const bytes=await readFile(new URL('../qa/fixtures/v050/'+variant.directory+'/'+row.path,import.meta.url));verifyV050Blob(row,bytes);
 const damaged=Buffer.from(bytes);damaged[damaged.length-1]^=1;
 assert.throws(()=>verifyV050Blob(row,damaged),/Git blob mismatch/);verifyV050Blob(row,bytes);
});
