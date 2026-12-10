import {ARRAY_IDS,EAGER_ROWS} from './remedies-metadata.js';
import {buildRemedies} from './remedies-factory.js';
import {deferredArray} from '../lazy-private.js';
let state=0;
export let PILLS=deferredArray(ARRAY_IDS.PILLS.length,()=>materializeRemedies().PILLS);
export const FURNACES=EAGER_ROWS.FURNACES;
export const FLAMES=EAGER_ROWS.FLAMES;
const arrays={PILLS,FURNACES,FLAMES};
export function materializeRemedies(){
 if(state===2)return arrays;if(state===1)throw Error('Recursive remedies catalog');state=1;
 try{const built=buildRemedies();
 for(const [name,rows] of Object.entries(built)){const expected=ARRAY_IDS[name];if(rows.length!==expected.length||rows.some((row,i)=>row.id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 PILLS=arrays.PILLS=built.PILLS;state=2;return arrays;
 }catch(error){state=0;throw error}
}
export const remediesMaterialized=()=>state===2;
