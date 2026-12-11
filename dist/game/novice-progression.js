// TTPT-UX-002: the first ten Luyen The levels use accessible materials only.
import {AREAS,ENEMIES} from './world.js';
import {GOODS} from './items.js';

export const isNoviceGate=c=>c.stage===0 || (c.stage===1 && c.realmLevel>=1 && c.realmLevel<10);
export function noviceRequirements(c){
 if(!isNoviceGate(c))return [];
 const next=c.stage===0?1:c.realmLevel+1;
 if(next<=3)return [{id:'herb',count:1}];
 if(next<=6)return [{id:'mat01',count:1+(next===6?1:0)}];
 return [{id:'mat01',count:2+(next>=9?1:0)},{id:'herb',count:1}];
}
export const noviceCanPay=c=>noviceRequirements(c).every(({id,count})=>(c.inventory[id]||0)>=count&&!c.journey?.locked?.[id]);
export function spendNoviceMaterials(c){
 if(!noviceCanPay(c))throw Error('Chưa đủ nguyên liệu đột phá.');
 for(const {id,count} of noviceRequirements(c))c.inventory[id]-=count;
}
const rank={normal:0,elite:1,leader:2,boss:3,hidden:4};
export function sourceLocations(id){
 return Object.values(AREAS).flatMap(area=>[...area.enemies,area.boss,area.hidden].filter(Boolean).map(k=>({area,enemy:ENEMIES[k]})))
  .filter(({enemy})=>enemy?.loot?.some(x=>x.id===id&&x.chance>0))
  .map(({area,enemy})=>({areaId:area.id,areaName:area.name,areaStage:area.stage,enemyId:enemy.id,enemyName:enemy.name,rank:enemy.rank,stage:enemy.stage,rate:Math.max(...enemy.loot.filter(x=>x.id===id).map(x=>x.chance))}))
  .sort((a,b)=>a.areaStage-b.areaStage||(rank[a.rank]??9)-(rank[b.rank]??9)||b.rate-a.rate||a.enemyName.localeCompare(b.enemyName,'vi'));
}
export function materialName(id){return GOODS[id]?.name||id}
