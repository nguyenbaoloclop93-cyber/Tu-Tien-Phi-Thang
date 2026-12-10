import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import path from 'node:path';
import {projectRoot} from './helpers/opt-catalog-contract.mjs';

function sourceHashes(){
 const entries=[];
 function walk(relative){for(const entry of readdirSync(path.join(projectRoot,relative),{withFileTypes:true})){const file=path.join(relative,entry.name);if(entry.isDirectory())walk(file);else if(/\.(?:m?js|json)$/.test(file))entries.push([file,createHash('sha256').update(readFileSync(path.join(projectRoot,file))).digest('hex')]);}}
 walk('dist/game');walk('dist/ui');walk('scripts');return entries.sort(([a],[b])=>a.localeCompare(b));
}
test('OPT lazy catalogs: canonical metadata, packed stores and label index have no drift; check mode is read-only',()=>{
 const before=sourceHashes();
 const result=spawnSync(process.execPath,['scripts/generate-catalogs.mjs','--check'],{cwd:projectRoot,encoding:'utf8',timeout:60000,maxBuffer:8*1024*1024});
 assert.equal(result.error,undefined,String(result.error));assert.equal(result.status,0,result.stderr||result.stdout);
 assert.deepEqual(sourceHashes(),before,'Metadata check must not repair files while testing them');
});
