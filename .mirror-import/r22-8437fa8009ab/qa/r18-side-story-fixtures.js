// QA-only regional extensions. The retained R16 constructors and owners remain exact.
// Starting resources/stage and prior objective progress are provisioned, not paced play.
import {r16SideManifest,createR16SideCharacter,prepareR16SideObjective,writeR16LegacyClaimTitle,r16DeliveryGuardKind,setR16DeliveryGuard,clearR16DeliveryReserve,normalizeR16SideOwner} from './r16-side-story-fixtures.js';

export const R18_SIDE_REGIONS=Object.freeze([
 {realm:5,areaId:'glacier',item:'mat11',rewardStones:675,seed:'r18-glacier-side'},
 {realm:6,areaId:'shadow',item:'mat13',rewardStones:755,seed:'r18-shadow-side'},
 {realm:7,areaId:'sea',item:'mat15',rewardStones:835,seed:'r18-sea-side'},
 {realm:8,areaId:'battlefield',item:'mat17',rewardStones:915,seed:'r18-battlefield-side'},
 {realm:9,areaId:'abyss',item:'mat19',rewardStones:995,seed:'r18-abyss-side'},
 {realm:10,areaId:'altar',item:'mat20',rewardStones:1075,seed:'r18-altar-side'}
].map(Object.freeze));
// These are immutable row/title baselines, not old gameplay or journal fixtures.
export const R18_SIDE_BASELINE_SOURCES=Object.freeze({
 5:'11658275e6bf77bb47cc396e8d846f2e42dd8178',
 6:'11658275e6bf77bb47cc396e8d846f2e42dd8178',
 7:'11658275e6bf77bb47cc396e8d846f2e42dd8178',
 8:'11658275e6bf77bb47cc396e8d846f2e42dd8178',
 9:'b9619a908037b8582b1ad622008315c7bd970851',
 10:'b9619a908037b8582b1ad622008315c7bd970851'
});
const requireValue=(ok,message)=>{if(!ok)throw Error(message);};
export function assertR18SideBaselines(payload,expectedSource){
 requireValue(/^[a-f0-9]{40}$/.test(expectedSource||'')&&payload?.source===expectedSource,'R18 baseline route is not bound to the expected current source.');
 const realms=R18_SIDE_REGIONS.map(x=>String(x.realm)),keys=value=>Object.keys(value||{}).sort((a,b)=>Number(a)-Number(b));
 requireValue(JSON.stringify(keys(payload.sources))===JSON.stringify(realms)&&JSON.stringify(keys(payload.rows))===JSON.stringify(realms),'R18 baseline route must contain exactly the six reviewed realms.');
 for(const region of R18_SIDE_REGIONS){
  requireValue(payload.sources[region.realm]===R18_SIDE_BASELINE_SOURCES[region.realm],'R18 regional pre-text baseline source changed.');
  requireValue(Array.isArray(payload.rows[region.realm])&&payload.rows[region.realm].length===30,'R18 baseline route has incomplete regional rows.');
 }
 return true;
}
function checkRegion(region){
 const known=R18_SIDE_REGIONS.find(x=>x.realm===region.realm);
 requireValue(known&&['areaId','item','rewardStones','seed'].every(k=>region[k]===known[k]),'Unverified R18 regional fixture scope.');
}
export function r18SideManifest(region,campaign,beforeRows){checkRegion(region);return r16SideManifest(region,campaign,beforeRows);}
export function r18PriorMainProofs(c,region,story){
 checkRegion(region);const proof=c.missions.story.completedChapters||{},expected={};
 for(let realm=0;realm<region.realm;realm++){
  const id='master.quest.'+String(realm).padStart(2,'0')+'.main.20';expected[realm]=id;
  requireValue(proof[realm]===id&&story.storyChapterComplete(c,realm)&&c.missions.campaign.claimed[id]===true,'Prior canonical main ending proof changed.');
 }
 requireValue(JSON.stringify(proof)===JSON.stringify(expected),'Unexpected missing or additional chapter proof.');
 requireValue(!story.storyChapterComplete(c,region.realm)&&!c.missions.campaign.claimed['master.quest.'+String(region.realm).padStart(2,'0')+'.main.20'],'Side fixture must not grant the current main ending.');
 return structuredClone(proof);
}
export function createR18SideCharacter(region,api,now){
 checkRegion(region);const c=createR16SideCharacter(region,api,now);r18PriorMainProofs(c,region,api.story);return c;
}
export const prepareR18SideObjective=prepareR16SideObjective;
export const r18DeliveryGuardKind=r16DeliveryGuardKind;
export const setR18DeliveryGuard=setR16DeliveryGuard;
export const clearR18DeliveryReserve=clearR16DeliveryReserve;
export const normalizeR18SideOwner=normalizeR16SideOwner;
export function writeR18LegacyClaimTitle(c,q,beforeRow,receipt){
 requireValue(receipt.rewardStones===q.rewardStones,'Historical title projection cannot mask a changed reward.');
 return writeR16LegacyClaimTitle(c,q,beforeRow,receipt);
}
export function projectR18SideClaimTitles(character,manifest){
 const c=structuredClone(character),seen=new Set();
 for(const entry of c.logs)for(let i=0;i<manifest.rows.length;i++){
  const q=manifest.rows[i],prefix=q.nameVi+' · +';
  if(entry.text.startsWith(prefix)){
   const suffix=' · +'+q.rewardStones+' linh thạch.';
   requireValue(entry.text===q.nameVi+suffix,'Only the exact canonical reward/title may be projected.');
   requireValue(c.missions?.campaign?.claimed?.[q.id]===true&&!seen.has(q.id),'Unclaimed or duplicate side claim log cannot be projected.');
   entry.text=manifest.beforeRows[i].nameVi+suffix;seen.add(q.id);break;
  }
 }
 return {character:c,projectedIds:[...seen]};
}
