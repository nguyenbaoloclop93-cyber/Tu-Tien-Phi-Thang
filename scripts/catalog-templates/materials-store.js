import {ARRAY_IDS,EAGER_ROWS} from './materials-metadata.js';
import {buildMaterials} from './materials-factory.js';
import {deferredArray} from '../lazy-private.js';
let state=0;
export let HERBS=deferredArray(ARRAY_IDS.HERBS.length,()=>materializeMaterials().HERBS);
export let ORES=deferredArray(ARRAY_IDS.ORES.length,()=>materializeMaterials().ORES);
export let REFINED=deferredArray(ARRAY_IDS.REFINED.length,()=>materializeMaterials().REFINED);
export let TREASURES=deferredArray(ARRAY_IDS.TREASURES.length,()=>materializeMaterials().TREASURES);
export const PETS=EAGER_ROWS.PETS;
const arrays={HERBS,ORES,REFINED,TREASURES,PETS};
export function materializeMaterials(){
 if(state===2)return arrays;if(state===1)throw Error('Recursive materials catalog');state=1;
 try{const built=buildMaterials();
 for(const [name,rows] of Object.entries(built)){const expected=ARRAY_IDS[name];if(rows.length!==expected.length||rows.some((row,i)=>row.id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 HERBS=arrays.HERBS=built.HERBS;ORES=arrays.ORES=built.ORES;REFINED=arrays.REFINED=built.REFINED;TREASURES=arrays.TREASURES=built.TREASURES;state=2;return arrays;
 }catch(error){state=0;throw error}
}
export const materialsMaterialized=()=>state===2;
