import {RECIPE_IDS} from './recipe-metadata.js';
import {buildRecipes} from './recipe-factory.js';
import {deferredObject} from '../lazy-private.js';
let state=0;
export let RECIPES=deferredObject(RECIPE_IDS,materializeRecipes);
export function materializeRecipes(){
 if(state===2)return RECIPES;
 if(state===1)throw Error('Recursive recipe catalog');state=1;
 try{const built=buildRecipes(),keys=Object.keys(built);
 if(keys.length!==RECIPE_IDS.length||keys.some((id,i)=>id!==RECIPE_IDS[i]))throw Error('Recipe catalogue metadata is stale.');
 RECIPES=built;state=2;return RECIPES;}catch(error){state=0;throw error}
}
export const recipesMaterialized=()=>state===2;
