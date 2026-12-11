import {STORY_CHAPTERS,storyChapterComplete} from './story.js';

export const BATTLE_TIERS=Object.freeze([1,2,4,6,8,10,12,14,16,18,20]);
export const heroRealm=c=>Math.max(0,Math.min(10,c?.stage?Math.floor((c.stage-1)/4)+1:0));
export const legacyHeroCap=c=>Math.min(10,Math.max(2,1+heroRealm(c)));
const state=c=>c.journey?.masterBattle;
function ensure(c){return c.journey.masterBattle??={version:1,wins:{},unlocks:{}}}
export function battlePackCap(c){
 const s=state(c);let cap=legacyHeroCap(c);
 if(s?.version===1)for(let r=0;r<BATTLE_TIERS.length;r++)if(s.unlocks?.[r]===true)cap=Math.max(cap,BATTLE_TIERS[r]);
 return Math.min(20,cap);
}
export function battleUnlockStatus(c){
 const cap=battlePackCap(c),s=state(c),realm=heroRealm(c);
 return BATTLE_TIERS.map((size,r)=>{
  const previous=r?BATTLE_TIERS[r-1]:1,chapterRealm=Math.max(0,r-1),questId=STORY_CHAPTERS[chapterRealm].endingQuestId;
  const unlocked=size<=cap,requirements={realm:realm>=r,previousVictory:!!s?.wins?.[previous],chapter:storyChapterComplete(c,chapterRealm)};
  return {realm:r,size,previous,questId,unlocked,requirements,ready:!unlocked&&Object.values(requirements).every(Boolean)};
 });
}
export function unlockBattleTier(c,realm){
 if(!Number.isSafeInteger(realm)||realm<0||realm>10)throw Error('Mốc đội hình không hợp lệ.');
 if(c.battle||c.journey.farm.active)throw Error('Hãy kết thúc trận hoặc phiên săn trước khi mở đội hình.');
 const tier=battleUnlockStatus(c)[realm];
 if(tier.unlocked)return false;
 if(!tier.ready)throw Error('Cần đủ cảnh giới, hoàn tất chương trước và thắng đội hình '+tier.previous+' đối thủ.');
 ensure(c).unlocks[realm]=true;return true;
}
export function recordBattleVictory(c,count){
 if(Number.isSafeInteger(count)&&count>=1&&count<=20)ensure(c).wins[count]=true;
}
export function validBattleProgress(c){
 const s=state(c);if(s===undefined)return true;
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(!obj(s)||s.version!==1||!obj(s.wins)||!obj(s.unlocks))return false;
 return Object.entries(s.wins).every(([key,value])=>/^(?:[1-9]|1\d|20)$/.test(key)&&value===true)&&Object.entries(s.unlocks).every(([key,value])=>/^(?:[0-9]|10)$/.test(key)&&value===true);
}
