import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {GEAR,GOODS} from '../dist/game/items.js';
import {ENEMIES} from '../dist/game/world.js';
import {RECIPES} from '../dist/game/trades/production.js';
import {catalog,HERBS,ORES,WILD} from '../dist/game/trades/catalog.js';
import {gearValues} from '../dist/game/equipment.js';
import {stackLimit} from '../dist/game/bag-space.js';
import {BOSS_MARKS,ENCOUNTER_ROLES} from '../dist/game/monster-families.js';

const recipes=Object.values(RECIPES),enemies=Object.values(ENEMIES);
const gathered=new Set([...HERBS,...ORES,...WILD].map(row=>row.id));
const sortObject=o=>Object.entries(o??{}).sort(([a],[b])=>a.localeCompare(b));
const uniqueness=new Map(),byGroup={};
const count=group=>{byGroup[group]=(byGroup[group]??0)+1;};
const items=[];

for(const gear of Object.values(GEAR)){
 const {id,name,slot,ownerType='character',ownerSlot=slot,profession,stage,icon,price}=gear;
 const recipe=recipes.find(recipe=>recipe.output===id&&recipe.type==='gear');
 const stats=gearValues({base:id,rarity:0,plus:0,affix:{}});
 const effects=sortObject(gear.extraStats);
 const exclusive=gear.effect||null;
 const signature=JSON.stringify([ownerType,ownerSlot,profession??null,sortObject(stats),effects,exclusive]);
 const complete=!!recipe&&!!icon&&Number.isFinite(price)&&
  [...Object.values(stats),...effects.map(([,value])=>value)].some(value=>value!==0);
 const duplicate=uniqueness.get(signature);
 if(complete&&!duplicate){uniqueness.set(signature,id);count(ownerType);}
 items.push({id,name,group:ownerType+'/'+ownerSlot,quality:'instance quality 0–9',
  use:{stats,effects:Object.fromEntries(effects),exclusive},requires:{stage,ownerType,ownerSlot,profession},
  sources:recipe?['recipe:'+recipe.id]:[],price,icon,stack:1,duplicateOf:duplicate??null,
  status:complete?(duplicate?'DUPLICATE_MECHANICS':'VERIFIED_MECHANICS'):'NOT_VERIFIED'});
}

for(const good of Object.values(GOODS)){
 const {id,name,category,rarity,price,icon,effect}=good;
 const consumedBy=recipes.filter(recipe=>Object.hasOwn(recipe.input??{},id)).map(recipe=>recipe.id);
 const sources=recipes.filter(recipe=>recipe.output===id).map(recipe=>'recipe:'+recipe.id);
 if(gathered.has(id))sources.push('gathering');
 if(good.buy!==null)sources.push('merchant');
 if(enemies.some(enemy=>enemy.loot.some(row=>row.id===id)))sources.push('battle');
 if(catalog[id])sources.push('guild');
 items.push({id,name,group:category,quality:rarity,use:{effect,magnitude:good.magnitude,consumedBy},
  requires:{stage:catalog[id]?.stage??null},sources,price,icon,stack:stackLimit(id),
  status:effect||consumedBy.length?'DECLARED_USE':'NEEDS_USE_REVIEW'});
}

for(const [id,mark] of Object.entries(BOSS_MARKS)){
 items.push({id:'bossMark.'+id,name:mark.name,group:'bossMark',quality:mark.rarity,
  use:{[mark.stat]:mark.value},requires:{role:ENCOUNTER_ROLES[id]},sources:['firstWin:'+id],
  price:null,icon:'gear-base',stack:1,status:'VERIFIED_IN_BATTLE_TESTS'});
}

assert.ok(uniqueness.size>=610,'At least 610 craftable gear patterns must have independently verified mechanical signatures.');
const summary={gear:Object.keys(GEAR).length,goods:Object.keys(GOODS).length,bossMarks:Object.keys(BOSS_MARKS).length,
 verifiedDistinctGear:uniqueness.size,byGroup,goodsNeedingUseReview:items.filter(row=>row.status==='NEEDS_USE_REVIEW').map(row=>row.id)};
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({summary,items},null,2)+'\n');
console.log(JSON.stringify(summary));
