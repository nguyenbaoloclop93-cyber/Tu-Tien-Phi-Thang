import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {types} from 'node:util';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';

export const projectRoot=path.resolve(process.env.TTPT_CATALOG_TEST_ROOT||fileURLToPath(new URL('../../',import.meta.url)));
export const fixtureDir=fileURLToPath(new URL('../fixtures/',import.meta.url));
export const families={
 world:{public:'game/world.js',private:'game/world-store.js',flag:'worldMaterialized',tables:['AREAS','ENEMIES']},
 items:{public:'game/items.js',private:'game/items-store.js',flag:'itemsMaterialized',tables:['SLOTS','RARITIES','GEAR','GOODS']},
 traits:{public:'game/traits.js',private:'game/traits-store.js',flag:'traitsMaterialized',tables:['PHYSIQUES','GIFTS','NODES','MERIDIANS','INHERITANCES']},
 arts:{public:'game/arts.js',private:'game/arts-store.js',flag:'artsMaterialized',tables:['ARTS']},
 scrolls:{public:'game/scrolls.js',private:'game/scrolls-store.js',flag:'scrollsMaterialized',tables:['SCROLLS']},
 recipes:{public:'game/trades/production.js',private:'game/trades/production-core.js',flag:'recipesMaterialized',tables:['RECIPES']},
 materials:{public:'game/trades/materials.js',private:'game/trades/materials-store.js',flag:'materialsMaterialized',tables:['HERBS','ORES','REFINED','TREASURES','PETS']},
 remedies:{public:'game/trades/remedies.js',private:'game/trades/remedies-store.js',flag:'remediesMaterialized',tables:['PILLS','FURNACES','FLAMES']},
 sigils:{public:'game/trades/sigils.js',private:'game/trades/sigils-store.js',flag:'sigilsMaterialized',tables:['FORMATIONS','TALISMANS','CLUES']},
 merchants:{public:'game/trades/merchants.js',private:'game/trades/merchants-store.js',flag:'merchantsMaterialized',tables:['GUILDS','ORDERS','TROPHIES','TOOLS']},
 supplies:{public:'game/trades/supplies.js',private:'game/trades/supplies-store.js',flag:'suppliesMaterialized',tables:['SUPPLIES','WILD']},
 tradeCatalog:{public:'game/trades/catalog.js',private:'game/trades/catalog-store.js',flag:'catalogMaterialized',tables:['catalog','EGGS','groups']},
 expansion:{public:'game/expansion/catalog.js',private:'game/expansion/catalog-core.js',flag:'catalogMaterialized',tables:['EXPANSION_GOODS','ARTIFACTS','FORMATIONS']},
 companions:{public:'game/expansion/companion-catalog.js',private:'game/expansion/companion-core.js',flag:'companionMaterialized',tables:['BEASTS','PUPPETS']}
};
export const uiCases=['uiState','marketOrders','marketOffers','daoOffer','advanceInfo','optimizationView','codexViews'];
export const fixture=name=>JSON.parse(readFileSync(path.join(fixtureDir,name),'utf8'));
export const load=(root,relative)=>import(pathToFileURL(path.join(root,'dist',relative)).href);
export const data=module=>Object.fromEntries(Object.entries(module).filter(([,value])=>typeof value!=='function'));
const replacer=(_key,value)=>typeof value==='bigint'?{$bigint:String(value)}:typeof value==='undefined'?{$undefined:true}:typeof value==='number'&&!Number.isFinite(value)?{$number:String(value)}:Object.is(value,-0)?{$number:'-0'}:value;
export const digest=value=>createHash('sha256').update(JSON.stringify(value,replacer)).digest('hex');

// The graph encodes aliases, property order, prototype and descriptors. JSON
// values alone would miss a Proxy, accessor, changed writability or lost alias.
export function graph(root){
 const seen=new Map(),nodes=[];
 function visit(value,location){
  if(value===null||typeof value!=='object')return value;
  assert.equal(types.isProxy(value),false,'Proxy leaked at '+location);
  if(seen.has(value))return {$ref:seen.get(value)};
  const id=nodes.length;seen.set(value,id);nodes.push(null);
  const proto=Object.getPrototypeOf(value);
  assert(proto===Array.prototype||proto===Object.prototype||proto===null,'Unexpected public prototype at '+location);
  const descriptors=Reflect.ownKeys(value).map(key=>{const d=Object.getOwnPropertyDescriptor(value,key);return [String(key),{enumerable:d.enumerable,configurable:d.configurable,writable:d.writable,get:typeof d.get,set:typeof d.set}];});
  nodes[id]={array:Array.isArray(value),prototype:proto===Array.prototype?'Array':proto===null?'null':'Object',frozen:Object.isFrozen(value),sealed:Object.isSealed(value),extensible:Object.isExtensible(value),descriptors,entries:Reflect.ownKeys(value).map(key=>[String(key),visit(value[key],location+'.'+String(key))])};
  return {$ref:id};
 }
 visit(root,'$');return nodes;
}
export function snapshot(module){
 const values=data(module),topology=graph(values),clone=structuredClone(values);
 return {exports:Object.keys(module),functions:Object.fromEntries(Object.entries(module).filter(([,v])=>typeof v==='function').map(([key,value])=>[key,{name:value.name,length:value.length}])),graphNodes:topology.length,graphSHA256:digest(topology),cloneSHA256:digest(clone),values:Object.fromEntries(Object.entries(values).map(([key,value])=>[key,{keys:Object.keys(value),valueSHA256:digest(value)}]))};
}
export async function coldFlags(root){
 const probes={};
 for(const [name,family] of Object.entries(families)){
  const module=await load(root,family.private);
  assert.equal(typeof module[family.flag],'function',name+' materialization diagnostic missing');
  probes[name]=module[family.flag];
 }
 return ()=>Object.fromEntries(Object.entries(probes).map(([name,probe])=>[name,probe()]));
}
export function runProbe(mode,arg,root=projectRoot,baseline=false){
 const result=spawnSync(process.execPath,[fileURLToPath(new URL('./opt-catalog-probe.mjs',import.meta.url)),mode,arg||'',root,baseline?'baseline':'candidate'],{encoding:'utf8',timeout:30000,maxBuffer:32*1024*1024});
 assert.equal(result.error,undefined,String(result.error));
 assert.equal(result.status,0,result.stderr||result.stdout||'Catalog probe exited without output');
 return JSON.parse(result.stdout);
}
