import {createCharacter} from '../../dist/game/engine.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {give} from '../../dist/game/trades/state.js';

export const INVENTORY_VALUE_TIME=1796961600000;
export function inventoryValueCharacter(stage=40){
 const c=createCharacter({name:'QA giá trị kho',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'inventory-value-r21'},INVENTORY_VALUE_TIME);
 c.id='qa-inventory-value-r21';c.stage=stage;c.realmLevel=migratedLevel(stage);c.stones='100000';c.training=false;
 for(const id of Object.keys(c.inventory))c.inventory[id]=0;
 return c;
}
export function inventoryValuePills(grade=null,n=7){
 const c=inventoryValueCharacter();give(c,'hpPill',n,grade,grade===null?null:4);return c;
}
export function frozenTree(value){
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.freeze(value);for(const x of Object.values(value))frozenTree(x);}
 return value;
}
