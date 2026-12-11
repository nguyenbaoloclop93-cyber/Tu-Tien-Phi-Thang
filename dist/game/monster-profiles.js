import {expandedStorage} from '../scope.js';
import {masterBonus} from './site-master/stat-runtime.js';
import {AREAS} from './world.js';

const qualities=[
 ['Phàm cấp','white',1,1,1,5000],['Linh cấp','jade',1.4,1.2,1.5,2500],
 ['Huyền cấp','blue',2,1.5,2.2,1300],['Địa cấp','purple',3,1.9,3.5,700],
 ['Thiên cấp','orange',4.5,2.4,5.5,300],['Vương cấp','red',7,3,8,130],
 ['Hoàng cấp','gold',11,3.8,12,50],['Thánh cấp','pink',17,4.8,18,18],
 ['Thần cấp','rainbow',25,6,28,2]
];
const difficulties=[
 ['novice','Tân thủ',.75,.75,.8,0,0],['normal','Thường',1,1,1,0,0],
 ['hard','Khó',1.5,1.25,1.4,1,5],['elite','Tinh anh',2.2,1.6,2,2,9],
 ['nightmare','Ác mộng',3.5,2,3,3,13],['hell','Địa ngục',5,2.6,4.5,4,17],
 ['tribulation','Thiên kiếp',8,3.5,7,6,25],['rebellion','Nghịch thiên',12,4.5,10,8,33]
];
export const MONSTER_QUALITIES=Object.freeze(qualities.map(([name,color,hp,atk,reward,weight])=>
 Object.freeze({name,color,hp,atk,reward,weight})));
export const COMBAT_DIFFICULTIES=Object.freeze(Object.fromEntries(difficulties.map(([id,name,hp,atk,reward,realm,stage],index)=>
 [id,Object.freeze({name,hp,atk,reward,realm,stage,index})])));
export const MAX_PROFILE_STAT=10_000_000;
const supported=id=>typeof id==='string'&&Object.hasOwn(COMBAT_DIFFICULTIES,id);

export function difficultyOpen(c,area,id){
 if(id==='legacy')return true;
 if(!area||!supported(id))return false;
 const {realm,stage}=COMBAT_DIFFICULTIES[id];
 return area.realm>=realm&&c.stage>=stage;
}

export function setCombatDifficulty(c,id){
 if(!expandedStorage())throw Error('Hãy mở kho Chiến đấu mở rộng để chọn chế độ này.');
 if(c.battle||c.journey.farm.active)throw Error('Hãy kết thúc trận và phiên săn trước khi đổi độ khó.');
 if(!difficultyOpen(c,AREAS[c.journey.area],id))throw Error('Độ khó chưa mở ở khu vực hoặc cảnh giới hiện tại.');
 if(id==='legacy')delete c.journey.combatDifficulty;
 else c.journey.combatDifficulty=id;
}

export function qualityWeights(c,area,enemy,difficulty){
 const selection=COMBAT_DIFFICULTIES[difficulty];
 if(!selection||!area||!enemy)return [];
 if(area.realm===0)return [MONSTER_QUALITIES[0].weight];
 const max=Math.min(8,area.realm+(selection.index>=4?1:0),Math.floor(c.stage/4),selection.index+1);
 const rank={normal:0,elite:.12,leader:.2,boss:.27,hidden:.35}[enemy.rank]||0;
 const affinity=Math.max(0,Math.min(.2,masterBonus(c,'explore')));
 return MONSTER_QUALITIES.slice(0,max+1).map((quality,index)=>
  quality.weight*(1+index*(rank+affinity+selection.index*.08)));
}

export function rollEncounter(c,area,enemy,roll){
 const difficulty=c.journey.combatDifficulty;
 if(!expandedStorage()||!difficulty||!difficultyOpen(c,area,difficulty))return undefined;
 const weights=qualityWeights(c,area,enemy,difficulty);
 let remaining=roll()*weights.reduce((a,b)=>a+b,0);
 for(const [quality,weight] of weights.entries()){
  remaining-=weight;
  if(remaining<0)return {version:1,difficulty,quality};
 }
 return {version:1,difficulty,quality:weights.length-1};
}

export function validEncounterProfile(value){
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===3&&value.version===1&&
  supported(value.difficulty)&&Number.isInteger(value.quality)&&value.quality>=0&&value.quality<MONSTER_QUALITIES.length;
}
export const validCombatDifficulty=supported;

export function encounterFactors(profile){
 const q=MONSTER_QUALITIES[profile.quality],d=COMBAT_DIFFICULTIES[profile.difficulty];
 return {hp:Math.min(32,q.hp+d.hp-1),atk:Math.min(9,q.atk+d.atk-1),
  reward:Math.min(32,q.reward+d.reward-1),def:Math.min(3.5,1+(q.atk+d.atk-2)*.25)};
}

export function tuneEncounterStats(stats,profile){
 if(!profile)return stats;
 const factor=encounterFactors(profile);
 const scale=(key,min)=>Math.max(min,Math.min(MAX_PROFILE_STAT,Math.round(stats[key]*factor[key])));
 return {...stats,hp:scale('hp',1),atk:scale('atk',1),def:scale('def',0)};
}

export function encounterReward(b){
 return b.encounterProfile?encounterFactors(b.encounterProfile).reward:b.factor.reward;
}
