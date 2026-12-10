import {ARRAY_IDS} from './sigils-metadata.js';
import {buildSigils} from './sigils-factory.js';
import {deferredArray} from '../lazy-private.js';
let state=0;
export let FORMATIONS=deferredArray(ARRAY_IDS.FORMATIONS.length,()=>materializeSigils().FORMATIONS);
export let TALISMANS=deferredArray(ARRAY_IDS.TALISMANS.length,()=>materializeSigils().TALISMANS);
export let CLUES=deferredArray(ARRAY_IDS.CLUES.length,()=>materializeSigils().CLUES);
const arrays={FORMATIONS,TALISMANS,CLUES};
export function materializeSigils(){
 if(state===2)return arrays;if(state===1)throw Error('Recursive sigils catalog');state=1;
 try{const built=buildSigils();
 for(const [name,rows] of Object.entries(built)){const expected=ARRAY_IDS[name];if(rows.length!==expected.length||rows.some((row,i)=>row.id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 FORMATIONS=arrays.FORMATIONS=built.FORMATIONS;TALISMANS=arrays.TALISMANS=built.TALISMANS;CLUES=arrays.CLUES=built.CLUES;state=2;return arrays;
 }catch(error){state=0;throw error}
}
export const sigilsMaterialized=()=>state===2;
