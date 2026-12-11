import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave,selectCopy,previewImport,NewerSave} from '../dist/game/storage.js';
import {ensureOptimization} from '../dist/game/optimization/state.js';
import {OPT_VERSION} from '../dist/game/optimization/catalog.js';
const T=1740000000000;
const make=()=>createCharacter({name:'Fence QA',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'five-pack'},T);
test('OPT3 stays byte-equivalent through read and first explicit upgrade changes only policy marker',()=>{
 const c=make();c.optimization.version=3;c.qi='9'.repeat(500);c.carry=98173;c.phamGioi={version:1,unrecognizedExtension:{preserve:true}};const raw=JSON.stringify(c),v=readSave(c);
 assert.equal(JSON.stringify(c),raw);assert.equal(JSON.stringify(v),raw);ensureOptimization(v);assert.equal(v.optimization.version,OPT_VERSION);v.optimization.version=3;assert.equal(JSON.stringify(v),raw);assert.equal(OPT_VERSION,6);
});
const changes={
 workflowSamples:c=>{c.phamGioi={version:1,workflows:{version:1,active:{report:{version:1,samples:{version:2,unknown:'retain'}}}}}},
 progressMetrics:c=>{c.phamGioi={version:1,progress:{metrics:{version:2,receipt:'retain'}}}},
 progressBattle:c=>{c.battle={progressEvidence:{version:2,receipt:'retain'}}},
 economy:c=>{c.phamGioi={version:1,resources:{version:1,economy:{version:2,escrow:'retain'}}}},
 daoPlanner:c=>{c.phamGioi={version:1,resources:{version:1,daoPlanner:{version:2,paidJob:'retain'}}}},
 equipmentAudit:c=>{c.phamGioi={version:1,equipment:{audit:{version:2,spent:'retain'}}}},
 companionOperations:c=>{c.phamGioi={version:1,companions:{version:1,operations:{version:2,energy:'retain'}}}},
 companionBattle:c=>{c.battle={companionRuntime:{version:2,receipt:'retain'}}},
 routedExpedition:c=>{c.optimization.companionExpedition={development:{version:2,receipt:'retain'}}},
 workflowPolicy:c=>{c.phamGioi={version:1,workflows:{version:1,active:{policy:{version:2,unknown:'retain'}}}}},
 workflowReport:c=>{c.phamGioi={version:1,workflows:{version:1,active:{report:{version:2,unknown:'retain'}}}}},
 workflowLibrary:c=>{c.phamGioi={version:1,workflows:{version:1,library:[{policy:{version:2,unknown:'retain'}}]}}}
};
for(const [name,change] of Object.entries(changes))test('future '+name+' is preserved and blocks backup fallback and import before shape validation',()=>{
 const backup=make(),current=structuredClone(backup);change(current);const row={id:current.id,current,backup,revision:4},raw=JSON.stringify(row);
 assert.throws(()=>readSave(current),NewerSave);assert.throws(()=>selectCopy(row),NewerSave);assert.throws(()=>previewImport(JSON.stringify(row)),NewerSave);assert.equal(JSON.stringify(row),raw);
});
