// QA-only regional extensions. The retained R16 constructors and owners remain exact.
// Starting resources/stage and prior objective progress are provisioned, not paced play.
import {r16SideManifest,createR16SideCharacter,prepareR16SideObjective,writeR16LegacyClaimTitle,r16DeliveryGuardKind,setR16DeliveryGuard,clearR16DeliveryReserve,normalizeR16SideOwner} from './r16-side-story-fixtures.js';

export const R17_SIDE_REGIONS=Object.freeze([
 {realm:2,areaId:'mountain',item:'mat05',rewardStones:435,seed:'r17-mountain-side'},
 {realm:3,areaId:'valley',item:'mat07',rewardStones:515,seed:'r17-valley-side'},
 {realm:4,areaId:'ember',item:'mat09',rewardStones:595,seed:'r17-ember-side'}
].map(Object.freeze));
const requireValue=(ok,message)=>{if(!ok)throw Error(message);};
function checkRegion(region){
 const known=R17_SIDE_REGIONS.find(x=>x.realm===region.realm);
 requireValue(known&&['areaId','item','rewardStones','seed'].every(k=>region[k]===known[k]),'Unverified R17 regional fixture scope.');
}
export function r17SideManifest(region,campaign,beforeRows){checkRegion(region);return r16SideManifest(region,campaign,beforeRows);}
export function r17PriorMainProofs(c,region,story){
 checkRegion(region);const proof=c.missions.story.completedChapters||{},expected={};
 for(let realm=0;realm<region.realm;realm++){
  const id='master.quest.'+String(realm).padStart(2,'0')+'.main.20';expected[realm]=id;
  requireValue(proof[realm]===id&&story.storyChapterComplete(c,realm)&&c.missions.campaign.claimed[id]===true,'Prior canonical main ending proof changed.');
 }
 requireValue(JSON.stringify(proof)===JSON.stringify(expected),'Unexpected missing or additional chapter proof.');
 requireValue(!story.storyChapterComplete(c,region.realm)&&!c.missions.campaign.claimed['master.quest.'+String(region.realm).padStart(2,'0')+'.main.20'],'Side fixture must not grant the current main ending.');
 return structuredClone(proof);
}
export function createR17SideCharacter(region,api,now){
 checkRegion(region);const c=createR16SideCharacter(region,api,now);r17PriorMainProofs(c,region,api.story);return c;
}
export const prepareR17SideObjective=prepareR16SideObjective;
export const r17DeliveryGuardKind=r16DeliveryGuardKind;
export const setR17DeliveryGuard=setR16DeliveryGuard;
export const clearR17DeliveryReserve=clearR16DeliveryReserve;
export const normalizeR17SideOwner=normalizeR16SideOwner;
export function writeR17LegacyClaimTitle(c,q,beforeRow,receipt){
 requireValue(receipt.rewardStones===q.rewardStones,'Historical title projection cannot mask a changed reward.');
 return writeR16LegacyClaimTitle(c,q,beforeRow,receipt);
}
export function projectR17SideClaimTitles(character,manifest){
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
