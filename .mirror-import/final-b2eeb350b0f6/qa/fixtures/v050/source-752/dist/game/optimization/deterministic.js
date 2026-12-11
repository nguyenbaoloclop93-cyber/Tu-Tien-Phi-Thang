import {ENCOUNTER_KINDS} from './catalog.js';
import {AREAS,ENEMIES} from '../world-store.js';
export function stableHash(value){let h=2166136261;for(const ch of String(value)){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
function offersFromSeed(value,day){
 const kinds=Object.keys(ENCOUNTER_KINDS),seed=stableHash(value),start=seed%kinds.length,step=seed&1?1:5;
 return Array.from({length:3},(_,index)=>({id:day+':'+index,index,kind:kinds[(start+step*index)%kinds.length],claimed:false,choice:null}));
}
export const legacyEncounterOffers=(c,day,sourceId=c.id)=>offersFromSeed(c.seed+'/'+sourceId+'/daily/'+day,day);
export function encounterOffers(c,day){
 // Preserve a verified, already-offered legacy day across slot imports. Its
 // original UUID applies only to that day; new days use the immutable seed.
 const legacy=c.optimization?.encounters?.legacySeed;
 return legacy?.day===day?legacyEncounterOffers(c,day,legacy.sourceId):offersFromSeed(c.seed+'/daily/'+day,day);
}
export function towerDefinition(floor){
 if(!Number.isInteger(floor)||floor<1||floor>100)return null;
 const realm=Math.floor((floor-1)/10),area=Object.values(AREAS).find(a=>a.realm===realm),boss=floor%10===0;
 const rank=floor%10>=7?'leader':floor%10>=4?'elite':'normal';
 const pool=area.enemies.map(id=>ENEMIES[id]).filter(e=>e.rank===rank),enemy=boss?area.boss:pool[(floor-1)%pool.length].id;
 return {floor,realm,area:area.id,enemy,name:ENEMIES[enemy].name,boss,reward:{stones:8+floor*2,items:boss?{mat01:2,spiritEssence:2}:{mat01:1}}};
}
