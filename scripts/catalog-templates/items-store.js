import {buildItems} from './items-factory.js';
export {SLOTS,RARITIES} from './items-meta.js';
import {deferredObject} from './lazy-private.js';
import {ITEM_IDS} from './items-metadata.js';
const ids=ITEM_IDS;
let state=0;
export let GEAR=deferredObject(ids.GEAR,()=>{materializeItems();return GEAR}),GOODS=deferredObject(ids.GOODS,()=>{materializeItems();return GOODS});
export function materializeItems(){
 if(state===2)return;if(state===1)throw Error('Recursive item catalog');state=1;
 try{const built=buildItems();
 for(const name of ['GEAR','GOODS']){const keys=Object.keys(built[name]),expected=ids[name];if(keys.length!==expected.length||keys.some((id,i)=>id!==expected[i]))throw Error('Item metadata differs from canonical catalog');}
 GEAR=built.GEAR;GOODS=built.GOODS;state=2;
 }catch(error){state=0;throw error}
}
export const itemsMaterialized=()=>state===2;
