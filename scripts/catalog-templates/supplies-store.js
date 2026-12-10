import {ARRAY_IDS} from './supplies-metadata.js';
import {buildSupplies} from './supplies-factory.js';
import {deferredArray} from '../lazy-private.js';
let state=0;
export let SUPPLIES=deferredArray(ARRAY_IDS.SUPPLIES.length,()=>materializeSupplies().SUPPLIES);
export let WILD=deferredArray(ARRAY_IDS.WILD.length,()=>materializeSupplies().WILD);
const arrays={SUPPLIES,WILD};
export function materializeSupplies(){
 if(state===2)return arrays;if(state===1)throw Error('Recursive supplies catalog');state=1;
 try{const built=buildSupplies();
 for(const [name,rows] of Object.entries(built)){const expected=ARRAY_IDS[name];if(rows.length!==expected.length||rows.some((row,i)=>row.id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 SUPPLIES=arrays.SUPPLIES=built.SUPPLIES;WILD=arrays.WILD=built.WILD;state=2;return arrays;
 }catch(error){state=0;throw error}
}
export const suppliesMaterialized=()=>state===2;
