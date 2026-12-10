import {ARRAY_IDS,EAGER_ROWS} from './merchants-metadata.js';
import {buildMerchants} from './merchants-factory.js';
import {deferredArray} from '../lazy-private.js';
let state=0;
export let GUILDS=deferredArray(ARRAY_IDS.GUILDS.length,()=>materializeMerchants().GUILDS);
export let ORDERS=deferredArray(ARRAY_IDS.ORDERS.length,()=>materializeMerchants().ORDERS);
export let TROPHIES=deferredArray(ARRAY_IDS.TROPHIES.length,()=>materializeMerchants().TROPHIES);
export const TOOLS=EAGER_ROWS.TOOLS;
const arrays={GUILDS,ORDERS,TROPHIES,TOOLS};
export function materializeMerchants(){
 if(state===2)return arrays;if(state===1)throw Error('Recursive merchants catalog');state=1;
 try{const built=buildMerchants();
 for(const [name,rows] of Object.entries(built)){const expected=ARRAY_IDS[name];if(rows.length!==expected.length||rows.some((row,i)=>row.id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 GUILDS=arrays.GUILDS=built.GUILDS;ORDERS=arrays.ORDERS=built.ORDERS;TROPHIES=arrays.TROPHIES=built.TROPHIES;state=2;return arrays;
 }catch(error){state=0;throw error}
}
export const merchantsMaterialized=()=>state===2;
