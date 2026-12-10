import {CATALOG_IDS} from './catalog-metadata.js';
import {buildExpansionCatalog} from './catalog-factory.js';
import {deferredObject} from '../lazy-private.js';
let state=0;
export let EXPANSION_GOODS=deferredObject(CATALOG_IDS.EXPANSION_GOODS,()=>{materializeExpansionCatalog();return EXPANSION_GOODS});
export let ARTIFACTS=deferredObject(CATALOG_IDS.ARTIFACTS,()=>{materializeExpansionCatalog();return ARTIFACTS});
export let FORMATIONS=deferredObject(CATALOG_IDS.FORMATIONS,()=>{materializeExpansionCatalog();return FORMATIONS});
export function materializeExpansionCatalog(){
 if(state===2)return;if(state===1)throw Error("Recursive catalog catalog");state=1;
 try{const built=buildExpansionCatalog();
 for(const name of ["EXPANSION_GOODS","ARTIFACTS","FORMATIONS"]){const keys=Object.keys(built[name]),expected=CATALOG_IDS[name];if(keys.length!==expected.length||keys.some((id,i)=>id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 EXPANSION_GOODS=built.EXPANSION_GOODS;ARTIFACTS=built.ARTIFACTS;FORMATIONS=built.FORMATIONS;state=2;
 }catch(error){state=0;throw error}
}
export const catalogMaterialized=()=>state===2;
