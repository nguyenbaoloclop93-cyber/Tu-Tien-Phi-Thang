import assert from 'node:assert/strict';
import {families,uiCases,fixture,load,data,digest,graph,snapshot,coldFlags} from './opt-catalog-contract.mjs';

const [mode,arg,root,kind]=process.argv.slice(2),baseline=kind==='baseline';

async function publicFamily(name){
 const family=families[name],module=await load(root,family.public);
 const result=snapshot(module);
 if(!baseline){const internal=await load(root,family.private);for(const key of family.tables)assert.strictEqual(module[key],internal[key],'Public/private canonical identity: '+name+'.'+key);}
 return result;
}
async function mutation(name){
 const family=families[name],module=await load(root,family.public),outcomes={};
 const attempt=fn=>{try{fn();return 'ok'}catch(error){return error.name}};
 for(const key of family.tables){
  const table=module[key],first=Object.keys(table)[0];if(first===undefined)continue;
  outcomes[key]={assign:attempt(()=>{table[first]={synthetic:true}}),delete:attempt(()=>{delete table[first]}),reinsert:attempt(()=>{table[first]={synthetic:true}}),define:attempt(()=>Object.defineProperty(table,'synthetic_extra',{value:{synthetic:true},writable:true,configurable:true,enumerable:true})),seal:attempt(()=>Object.seal(table)),freeze:attempt(()=>Object.freeze(table))};
 }
 return {outcomes,snapshot:snapshot(module)};
}
async function aliases(order){
 const names=Object.keys(families);
 const orderings={forward:names,reverse:[...names].reverse(),engineFirst:names,rawFirst:['materials','remedies','sigils','merchants','supplies','tradeCatalog','items','recipes','world','traits','arts','scrolls','expansion','companions']};
 if(order==='engineFirst')await load(root,'game/engine.js');
 const loaded={};for(const name of orderings[order])loaded[name]=data(await load(root,families[name].public));
 const values=Object.fromEntries(names.map(name=>[name,loaded[name]]));values.daoGoods=(await load(root,'game/dao-config.js')).DAO_GOODS;
 const topology=graph(values);return {graphNodes:topology.length,graphSHA256:digest(topology),cloneSHA256:digest(structuredClone(values))};
}

function stateReceipt(c,engine,label){
 graph(c);const clone=structuredClone(c),stats=engine.stats(c);graph(stats);
 return {label,stateSHA256:digest(clone),statsSHA256:digest(stats),rng:clone.rng??null,battleRng:clone.battle?.rng??null,logSHA256:digest(clone.logs??clone.log??[]),inventorySHA256:digest(clone.inventory),balances:{qi:clone.qi,stones:clone.stones},lastAt:clone.lastAt};
}
async function coldDefault(){
 const engine=await load(root,'game/engine.js'),storage=await load(root,'game/storage.js');
 const flags=baseline?null:await coldFlags(root),before=flags?.();
 if(flags)assert(Object.values(before).every(value=>value===false),'Cold engine import initialized a deferred family');
 const c=engine.createCharacter({name:'Catalog cold default',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'catalog-cold-default-v1'},1796864400000);c.id='catalog-cold-default-v1';
 const phases=[];
 assert.deepEqual(storage.readSave(c),c);phases.push(stateReceipt(c,engine,'create-strict-load'));
 const ui=await load(root,'ui/state.js');graph({trade:ui.tradeScreen(),dao:ui.newDaoScreen()});
 engine.advance(c,c.lastAt+8*3600000);assert.deepEqual(storage.readSave(c),c);phases.push(stateReceipt(c,engine,'eight-hour-advance'));
 if(flags)assert(Object.values(flags()).every(value=>value===false),'Empty gameplay unnecessarily materialized catalogues');
 return {phases};
}
async function gameplay(key){
 const [name,mode]=key.split('/'),offline=mode==='offline';
 const row=fixture('opt-lazy-gameplay-inputs.json').rows.find(value=>value.name===name);assert(row,'Unknown fixture '+name);
 const engine=await load(root,'game/engine.js'),storage=await load(root,'game/storage.js');
 const flags=baseline?null:await coldFlags(root);
 if(flags)assert(Object.values(flags()).every(value=>value===false),'Persisted workflow must begin without prewarming catalogues');
 const input=structuredClone(row.raw),before=JSON.stringify(input),c=storage.readSave(input),phases=[];
 assert.equal(JSON.stringify(input),before,'Strict readSave mutated input');
 function checkpoint(label){assert.deepEqual(storage.readSave(c),c);phases.push(stateReceipt(c,engine,label));}
 checkpoint('strict-load');
 for(const offset of row.offsets){engine.advance(c,row.raw.lastAt+offset,offline);checkpoint('advance-'+offset);}
 let duplicateError=null;
 if(row.claim){const production=await load(root,baseline?'game/trades/production.js':'game/trades/production-core.js');production.queueAction(c,row.claim,'claim');checkpoint('claim');const saved=structuredClone(c);assert.throws(()=>production.queueAction(c,row.claim,'claim'),error=>{duplicateError={name:error.name,message:error.message};return true});assert.deepEqual(c,saved,'Duplicate claim mutated state');}
 if(row.action==='hatch'){const companions=await load(root,'game/expansion/companions.js');companions.hatchCompanion(c);checkpoint('hatch');const saved=structuredClone(c);assert.throws(()=>companions.hatchCompanion(c),error=>{duplicateError={name:error.name,message:error.message};return true});assert.deepEqual(c,saved,'Duplicate hatch mutated state');}
 if(row.action==='duplicateArtifact'){const artifacts=await load(root,'game/expansion/artifacts.js'),saved=structuredClone(c);assert.throws(()=>artifacts.acquireArtifact(c,'artifact_bell_1'),error=>{duplicateError={name:error.name,message:error.message};return true});assert.deepEqual(c,saved,'Duplicate artifact mutated state');}
 const beforeReplay=structuredClone(c);engine.advance(c,c.lastAt,offline);assert.deepEqual(c,beforeReplay,'Same timestamp replay must be inert');checkpoint('same-time-replay');
 const malformed=structuredClone(row.raw);let target=malformed;
 for(const part of row.invalid.path.slice(0,-1))target=target[part];
 target[row.invalid.path.at(-1)]=row.invalid.value;
 const malformedBefore=JSON.stringify(malformed);let invalidError=null;
 assert.throws(()=>storage.readSave(malformed),error=>{invalidError={name:error.name,message:error.message};return true});assert.equal(JSON.stringify(malformed),malformedBefore,'Rejected save was mutated');
 return {name,offline,phases,invalidError,duplicateError};
}

async function coldView(name){
 assert(uiCases.includes(name));
 const engine=await load(root,'game/engine.js'),storage=await load(root,'game/storage.js');
 const raw=fixture('opt-lazy-gameplay-inputs.json').rows.find(row=>row.name==='dao').raw,c=storage.readSave(structuredClone(raw));
 const before=JSON.stringify(c);let result;
 if(name==='uiState'){const ui=await load(root,'ui/state.js');result={trade:ui.tradeScreen(),dao:ui.newDaoScreen()};}
 else if(name==='marketOrders'){const market=await load(root,'game/trades/market.js'),orders=market.openOrders(c,'thanhVan');result={orders,quotes:orders.map(x=>market.orderQuote(c,x.id))};}
 else if(name==='marketOffers'){const market=await load(root,'game/trades/market.js'),offers=market.offerList(c,'thanhVan');result={offers,quotes:offers.map(x=>market.quote(c,'thanhVan',x.id))};}
 else if(name==='daoOffer'){const dao=await load(root,'game/dao-play.js');result=['calm','learn','gift','node','channel','art','physique'].map(op=>dao.offer(c,op,({learn:'sword1',gift:'swordGift1',node:'swordNode1',channel:'ren',art:'swordSlash',physique:'jade'})[op]||''));}
 else if(name==='advanceInfo')result={stats:engine.stats(c),advance:engine.advanceInfo(c)};
 else if(name==='optimizationView')result=(await load(root,'game/optimization/index.js')).optimizationView(c,c.lastAt);
 else if(name==='codexViews'){const sources=await load(root,'game/expansion/sources.js');result={count:sources.codexKeyCount(),keys:sources.codexKeys(),catalog:sources.codexCatalog(),descriptions:['herb','wolf','sword1','refine_ref04_dong_phoi','missing'].map(id=>sources.describeItem(c,id)),sources:['herb','wolf','sword1','refine_ref04_dong_phoi'].map(id=>sources.itemSources(c,id))};}
 assert.equal(JSON.stringify(c),before,'Read-only UI result mutated save');
 const topology=graph({c,result});structuredClone({c,result});
 return {resultSHA256:digest(result),stateSHA256:digest(c),graphSHA256:digest(topology)};
}

async function labels(){
 // No public catalogue is imported first: compact labels must resolve an item
 // from cold private tables correctly when the first matching string appears.
 const label=await load(root,'ui/item-label.js'),vectors=fixture('opt-lazy-label-inputs.json'),outputs=[];
 for(const vector of vectors.cases){
  const value=vector.special==='undefined'?undefined:vector.special==='nan'?NaN:vector.value;
  outputs.push(vector.kind==='ranked'?label.ranked(value,vector.q):label.itemText(value));
 }
 return {count:outputs.length,outputs};
}

let result;
if(mode==='public')result=await publicFamily(arg);
else if(mode==='mutation')result=await mutation(arg);
else if(mode==='aliases')result=await aliases(arg);
else if(mode==='cold-default')result=await coldDefault();
else if(mode==='gameplay')result=await gameplay(arg);
else if(mode==='view')result=await coldView(arg);
else if(mode==='labels')result=await labels();
else throw Error('Unknown catalog probe mode: '+mode);
console.log(JSON.stringify(result));
