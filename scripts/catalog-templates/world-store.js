import {AREAS,ENEMY_IDS} from './world-metadata.js';
import {buildWorld} from './world-factory.js';
import {deferredObject} from './lazy-private.js';
export {AREAS};
let state=0;
export let ENEMIES=deferredObject(ENEMY_IDS,materializeWorld);
export function materializeWorld(){
 if(state===2)return ENEMIES;
 if(state===1)throw Error('Recursive world catalog');state=1;
 try{const built=buildWorld().ENEMIES,keys=Object.keys(built);
 if(keys.length!==ENEMY_IDS.length||keys.some((id,i)=>id!==ENEMY_IDS[i]))throw Error('World catalogue metadata is stale.');
 ENEMIES=built;state=2;return ENEMIES;}catch(error){state=0;throw error}
}
export const worldMaterialized=()=>state===2;
