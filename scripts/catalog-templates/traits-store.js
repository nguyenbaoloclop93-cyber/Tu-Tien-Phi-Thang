import {CATALOG_IDS} from './traits-metadata.js';
import {buildTraits} from './traits-factory.js';
import {deferredObject} from './lazy-private.js';
let state=0;
export let PHYSIQUES=deferredObject(CATALOG_IDS.PHYSIQUES,()=>materializeTraits().PHYSIQUES);
export let GIFTS=deferredObject(CATALOG_IDS.GIFTS,()=>materializeTraits().GIFTS);
export let NODES=deferredObject(CATALOG_IDS.NODES,()=>materializeTraits().NODES);
export let MERIDIANS=deferredObject(CATALOG_IDS.MERIDIANS,()=>materializeTraits().MERIDIANS);
export let INHERITANCES=deferredObject(CATALOG_IDS.INHERITANCES,()=>materializeTraits().INHERITANCES);
const tables={PHYSIQUES,GIFTS,NODES,MERIDIANS,INHERITANCES};
export function materializeTraits(){
 if(state===2)return tables;if(state===1)throw Error('Recursive traits catalog');state=1;
 try{const built=buildTraits();
 for(const name of Object.keys(tables)){const keys=Object.keys(built[name]),expected=CATALOG_IDS[name];if(keys.length!==expected.length||keys.some((id,i)=>id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 PHYSIQUES=tables.PHYSIQUES=built.PHYSIQUES;GIFTS=tables.GIFTS=built.GIFTS;NODES=tables.NODES=built.NODES;MERIDIANS=tables.MERIDIANS=built.MERIDIANS;INHERITANCES=tables.INHERITANCES=built.INHERITANCES;state=2;return tables;
 }catch(error){state=0;throw error}
}
export const traitsMaterialized=()=>state===2;
