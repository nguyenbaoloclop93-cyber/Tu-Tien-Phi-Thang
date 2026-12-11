import {GOODS} from './items.js';
import {COMBAT_DIFFICULTIES,encounterReward} from './monster-profiles.js';
import {masterBonus} from './site-master/stat-runtime.js';

// Candidate tuning. These limits are independent of previous save readers.
export const PITY_LIMIT=20;
export const MAX_EXTRA_DRAWS=31;
const QUALITY_WEIGHTS=[4500,2700,1500,800,350,100,40,9,1];
const quantityBands={normal:[2,4],elite:[3,6],leader:[5,9],hidden:[15,30]};
const percent=new Intl.NumberFormat('vi-VN',{style:'percent',maximumFractionDigits:4});
export const encounterPercent=value=>percent.format(value);

export function newRewardPolicy(c,b,enemy){
 if(!b.encounterProfile)return undefined;
 const mode=COMBAT_DIFFICULTIES[b.encounterProfile.difficulty];
 return {version:4,pityEligible:mode.index>=2&&enemy.stage>=Math.max(5,c.stage-4)};
}

export function stoneRewardFactor(b){
 const factor=encounterReward(b);
 if((b.rewardPolicy?.version??0)<3||factor<=1)return factor;
 if(b.rewardPolicy.version>=4)return Math.min(3,1+.27*(factor-1)**.57);
 return Math.min(8,1+.55*(factor-1)**.65);
}

export function battleDropChance(c,b,row){
 if(row.chance>=1)return 1;
 const chance=row.chance*Math.sqrt(encounterReward(b))*(b.talent==='duyen'?1.12:1)*(1+masterBonus(c,'drop_rate'))+masterBonus(c,'luck');
 return Math.min(.95,Math.max(0,chance));
}

export function rewardDrawPlan(c,b,enemy,area){
 if(!b.rewardPolicy)return null;
 const role=b.monsterIdentity?.role;
 const [min,max]=role==='world'?[15,25]:quantityBands[enemy.rank]??(role==='major'||area.realm>=5?[10,18]:[7,12]);
 const table=enemy.loot.filter(row=>row.id!=='bossJade'&&(GOODS[row.id]||row.id==='gear'||row.id==='relic')&&
  (!row.condition||row.condition==='win'||row.condition===enemy.rank)).map(row=>{
   const weight=battleDropChance(c,b,row);
   const late=b.rewardPolicy.version>=4&&area.realm>=5;
   const scale=late?{gear:.11,relic:.055}:{gear:.16,relic:.09};
   const kindScale=b.rewardPolicy.version===1?1:(scale[row.id]??1);
   return {...row,weight:weight*kindScale};
  });
 const total=table.reduce((sum,row)=>sum+row.weight,0);
 return {min,max,table,total,pityEligible:b.rewardPolicy.pityEligible,
  misses:c.journey.rareLootMisses??0,firstBoss:['boss','hidden'].includes(enemy.rank)&&!c.journey.bosses[enemy.id]};
}

export function chooseRewardRow(plan,roll){
 let target=plan.total*roll();
 for(const row of plan.table){
  target-=row.weight;
  if(target<0)return row;
 }
 return plan.table.at(-1);
}

export function itemRarityWeights(b,area,plan){
 const {quality,difficulty}=b.encounterProfile,mode=COMBAT_DIFFICULTIES[difficulty];
 const cap=Math.min(8,Math.max(2,area.realm+1,plan.pityEligible?4:0),3+Math.floor((quality+mode.index)/2));
 return QUALITY_WEIGHTS.slice(0,cap+1).map((weight,index)=>{
  if(index===0)return weight;
  const previous=b.rewardPolicy.version===1;
  const boost=1+(previous ? .055 : .025)*index*(quality+mode.index);
  const care=index>=4&&plan.pityEligible?1+plan.misses*(previous ? .11 : .06):1;
  return weight*boost*care;
 });
}

export function rollItemRarity(b,area,plan,roll){
 const weights=itemRarityWeights(b,area,plan);
 let target=roll()*weights.reduce((sum,n)=>sum+n,0);
 for(const [rarity,n] of weights.entries()){
  target-=n;
  if(target<0)return rarity;
 }
 return weights.length-1;
}
