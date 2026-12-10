import {CATALOG_IDS} from './arts-metadata.js';
import {buildArts} from './arts-factory.js';
import {deferredObject} from './lazy-private.js';
let state=0;
export let ARTS=deferredObject(CATALOG_IDS.ARTS,()=>materializeArts().ARTS);
const tables={ARTS};
export function materializeArts(){
 if(state===2)return tables;if(state===1)throw Error('Recursive arts catalog');state=1;
 try{const built=buildArts();
 for(const name of Object.keys(tables)){const keys=Object.keys(built[name]),expected=CATALOG_IDS[name];if(keys.length!==expected.length||keys.some((id,i)=>id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 ARTS=tables.ARTS=built.ARTS;state=2;return tables;
 }catch(error){state=0;throw error}
}
export const artsMaterialized=()=>state===2;
