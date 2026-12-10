import {CATALOG_IDS} from './companion-metadata.js';
import {buildCompanionCatalog} from './companion-factory.js';
import {deferredObject} from '../lazy-private.js';
let state=0;
export let BEASTS=deferredObject(CATALOG_IDS.BEASTS,()=>{materializeCompanionCatalog();return BEASTS});
export let PUPPETS=deferredObject(CATALOG_IDS.PUPPETS,()=>{materializeCompanionCatalog();return PUPPETS});
export function materializeCompanionCatalog(){
 if(state===2)return;if(state===1)throw Error("Recursive companion catalog");state=1;
 try{const built=buildCompanionCatalog();
 for(const name of ["BEASTS","PUPPETS"]){const keys=Object.keys(built[name]),expected=CATALOG_IDS[name];if(keys.length!==expected.length||keys.some((id,i)=>id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 BEASTS=built.BEASTS;PUPPETS=built.PUPPETS;state=2;
 }catch(error){state=0;throw error}
}
export const companionMaterialized=()=>state===2;
