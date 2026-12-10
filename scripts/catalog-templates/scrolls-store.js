import {CATALOG_IDS} from './scrolls-metadata.js';
import {buildScrolls} from './scrolls-factory.js';
import {deferredObject} from './lazy-private.js';
let state=0;
export let SCROLLS=deferredObject(CATALOG_IDS.SCROLLS,()=>materializeScrolls().SCROLLS);
const tables={SCROLLS};
export function materializeScrolls(){
 if(state===2)return tables;if(state===1)throw Error('Recursive scrolls catalog');state=1;
 try{const built=buildScrolls();
 for(const name of Object.keys(tables)){const keys=Object.keys(built[name]),expected=CATALOG_IDS[name];if(keys.length!==expected.length||keys.some((id,i)=>id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 SCROLLS=tables.SCROLLS=built.SCROLLS;state=2;return tables;
 }catch(error){state=0;throw error}
}
export const scrollsMaterialized=()=>state===2;
