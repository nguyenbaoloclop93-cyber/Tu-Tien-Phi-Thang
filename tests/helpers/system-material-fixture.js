import {createCharacter,stats} from '../../dist/game/engine.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {readSave} from '../../dist/game/storage.js';
import {learnJob,give} from '../../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob,stepJob,queueAction} from '../../dist/game/trades/production.js';
import {settleSlot} from '../../dist/game/settle.js';

export const SYSTEM_MATERIAL_TIME=Date.UTC(2026,11,11,4);
export function makeSystemMaterialCharacter(seed='system-material-regression'){
 const c=createCharacter({name:'Vật tư Tiên Đạo',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed},SYSTEM_MATERIAL_TIME);
 c.id='qa-system-material';c.stage=5;c.realmLevel=migratedLevel(c.stage);c.stones='100000';c.training=false;
 c.inventory.essence=0;c.inventory.herb=20;c.inventory.mat01=20;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.extensionForFuture={keep:['systems',8,3]};readSave(c);return c;
}
export function craftedSystemEssence(){
 const c=makeSystemMaterialCharacter('five-consumer-crafted-essence'),recipe=RECIPES.brew_essence;
 learnJob(c,'alchemy');for(const [id,n] of Object.entries(recipe.input))give(c,id,n*4);
 obtain(c,recipe.id);learn(c,recipe.id);enqueueJob(c,recipe.id,4,'auto');
 const job=c.trades.queue.at(-1);stepJob(c,job.ms);queueAction(c,job.id,'claim');readSave(c);return c;
}

// An in-memory transaction surrogate for Node tests. The real settleSlot runs,
// and a strict reader validates both input and draft before any commit. This is
// not an IndexedDB test; browser QA covers the actual database separately.
export function strictSystemMaterialSlot(initial){
 let saved=structuredClone(initial),writes=0;
 const edit=async(id,fn)=>{
  if(id!==saved.id)throw Error('Unexpected synthetic slot');
  readSave(saved);const draft=structuredClone(saved),result=fn(draft);readSave(draft);
  saved=structuredClone(draft);writes++;return result;
 };
 return {get:()=>structuredClone(saved),writes:()=>writes,
  mutate:async action=>(await settleSlot(edit,saved.id,SYSTEM_MATERIAL_TIME,false,action)).result};
}
