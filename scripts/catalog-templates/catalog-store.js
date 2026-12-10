import {buildEggs,buildCatalog,buildTradeGoods} from './catalog-factory.js';
import {SUPPLIES,WILD} from './supplies-store.js';
export {SUPPLIES,WILD};
import {HERBS,ORES,REFINED,TREASURES,PETS} from './materials-store.js';
import {PILLS,FURNACES,FLAMES} from './remedies-store.js';
import {FORMATIONS,TALISMANS,CLUES} from './sigils-store.js';
import {GUILDS,ORDERS,TROPHIES,TOOLS} from './merchants-store.js';
export {HERBS,ORES,REFINED,TREASURES,PETS,PILLS,FURNACES,FLAMES,FORMATIONS,TALISMANS,CLUES,GUILDS,ORDERS,TROPHIES,TOOLS};

import {CATALOG_IDS,EGG_IDS} from './catalog-metadata.js';
import {deferredObject,deferredArray} from '../lazy-private.js';
export let EGGS=deferredArray(EGG_IDS.length,materializeEggs);
let eggsReady=false;
function materializeEggs(){
 if(eggsReady)return EGGS;
 const built=buildEggs(PETS);
 if(built.length!==EGG_IDS.length||built.some((row,i)=>row.id!==EGG_IDS[i]))throw Error('Catalogue metadata is stale: EGGS');
 EGGS=built;eggsReady=true;return EGGS;
}
export const groups={egg:EGGS,wild:WILD,supply:SUPPLIES,herb:HERBS,ore:ORES,refined:REFINED,treasure:TREASURES,pill:PILLS,array:FORMATIONS,charm:TALISMANS};
export let catalog=deferredObject(CATALOG_IDS,materializeCatalog);
let catalogReady=false;
export function materializeCatalog(){
 if(catalogReady)return catalog;
 materializeEggs();Object.assign(groups,{egg:EGGS,wild:WILD,supply:SUPPLIES,herb:HERBS,ore:ORES,refined:REFINED,treasure:TREASURES,pill:PILLS,array:FORMATIONS,charm:TALISMANS});
 const built=buildCatalog(groups);
 const keys=Object.keys(built);
 if(keys.length!==CATALOG_IDS.length||keys.some((id,i)=>id!==CATALOG_IDS[i]))throw Error('Catalogue metadata is stale: catalog');
 catalog=built;Object.assign(groups,{egg:EGGS,wild:WILD,supply:SUPPLIES,herb:HERBS,ore:ORES,refined:REFINED,treasure:TREASURES,pill:PILLS,array:FORMATIONS,charm:TALISMANS});catalogReady=true;return catalog;
}
export const catalogMaterialized=()=>catalogReady;
let cachedTradeGoods;
export function getTradeGoods(){materializeCatalog();return cachedTradeGoods??=buildTradeGoods(catalog)}
export const one=(list,id)=>list.find(x=>x.id===id);
