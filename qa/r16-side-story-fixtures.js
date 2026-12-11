// QA-only pure constructors and canonical objectives, injected for Node/browser.
// Stage, stock and prior chapter progress are provisioned; no natural pace claim.
export const R16_SIDE_REGIONS=Object.freeze([
 {realm:0,areaId:'village',item:'mat01',rewardStones:275,seed:'r16-village-side'},
 {realm:1,areaId:'forest',item:'mat03',rewardStones:355,seed:'r16-forest-side'}
].map(Object.freeze));
const requireValue=(ok,message)=>{if(!ok)throw Error(message);};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

export function r16SideManifest(region,campaign,beforeRows){
 const rows=campaign.CAMPAIGN_QUESTS.filter(q=>q.kind==='side'&&q.realm===region.realm),ids=Array.from({length:30},(_,i)=>'master.quest.'+String(region.realm).padStart(2,'0')+'.side.'+String(i+1).padStart(2,'0'));
 requireValue(same(rows.map(q=>q.id),ids),'The exact thirty side IDs changed.');
 requireValue(beforeRows.length===30&&same(beforeRows.map(q=>q.id),ids),'The before-text source scope changed.');
 requireValue(rows.reduce((n,q)=>n+q.rewardStones,0)===region.rewardStones,'Side reward sum changed.');
 requireValue(new Set(rows.map(q=>q.nameVi)).size===30&&new Set(rows.map(q=>q.desc)).size===30,'Side prose is missing or repeated.');
 for(let i=0;i<rows.length;i++){
  const {nameVi,desc,...mechanics}=rows[i],{nameVi:oldName,desc:oldDesc,...beforeMechanics}=beforeRows[i];
  requireValue(typeof nameVi==='string'&&typeof desc==='string'&&desc.length>60&&rows[i].repeatPolicy==='once','Invalid reviewed side presentation.');
  requireValue(same(mechanics,beforeMechanics),'Side mechanics differ from the committed pre-edit record: '+rows[i].id);
  const prior=i%6===0?'v31.quest.'+String(region.realm).padStart(2,'0')+'.01':rows[i-1].id;
  requireValue(rows[i].prerequisite===prior,'Six-step prerequisite changed.');
 }
 const deliveries=rows.filter(q=>q.event==='deliverItems');
 requireValue(deliveries.length===5&&deliveries.every((q,i)=>q.targetId===region.item&&q.goal===i+1),'Delivery targets or quantities changed.');
 return {region,rows,beforeRows,ids,deliveryUnits:deliveries.reduce((n,q)=>n+q.goal,0)};
}

export function createR16SideCharacter(region,{e,s,story,campaign,levels,stats,battle},now){
 const c=e.createCharacter({name:'QA '+region.areaId+' side',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:region.seed},now);
 c.training=false;c.autoBreak=false;c.stage=40;c.realmLevel=levels.migratedLevel(40);c.stones='10000';c.inventory[region.item]=100;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.extensionForFuture={keep:['side-story',region.realm,8,3]};story.reconcileStory(c,now);campaign.ensureCampaign(c);
 for(let realm=0;realm<region.realm;realm++){
  for(const q of story.STORY_QUESTS.filter(q=>q.realm===realm)){c.missions.story.progress[q.id]=q.goal;requireValue(story.claimStoryQuest(c,q.id,now).claimed,'Prior legacy claim failed.');}
  for(const q of campaign.CAMPAIGN_QUESTS.filter(q=>q.realm===realm&&q.kind==='main')){c.missions.campaign.progress[q.id]=q.goal;requireValue(campaign.claimCampaignQuest(c,q.id,now).claimed,'Prior main claim failed.');}
 }
 battle.visit(c,region.areaId,now);story.reconcileStory(c,now);
 requireValue(story.claimStoryQuest(c,'v31.quest.'+String(region.realm).padStart(2,'0')+'.01',now).claimed,'Entry milestone failed.');
 return s.readSave(c);
}

export function prepareR16SideObjective(c,q,{s,e,campaign,catalog,world,battle}){
 const events=[];
 const fight=()=>{
  const receipt=c.battle.receipt;let steps=0;
  while(c.battle&&steps++<90)e.advance(c,c.lastAt+1000,false);
  requireValue(!c.battle&&c.journey.lastFight?.result==='win'&&c.journey.lastFight.receipt===receipt,'Provisioned canonical battle did not finish with the expected receipt.');
  campaign.reconcileCampaign(c,c.lastAt);requireValue(same(s.readSave(c),c),'Battle result failed the strict reader.');return receipt;
 };
 if(q.event==='npcTalked'){const npc=catalog.NPC_BY_ID[q.targetId];battle.visit(c,npc.areaId,c.lastAt);campaign.talkToNpc(c,npc.id,c.lastAt);events.push({event:q.event,id:npc.id,areaId:npc.areaId});}
 else if(q.event==='areaEntered'){battle.visit(c,q.targetId,c.lastAt);campaign.reconcileCampaign(c,c.lastAt);events.push({event:q.event,id:q.targetId});}
 else if(q.event==='enemyDefeated'){
  battle.visit(c,world.ENEMIES[q.targetId].area,c.lastAt);
  for(let i=0;i<q.goal;i++){battle.startBattle(c,q.targetId,c.lastAt);events.push({event:q.event,id:q.targetId,receipt:fight()});}
 }else if(q.event==='trialCompleted'){
  for(const trial of catalog.WORLD_TRIALS.filter(x=>x.realm===q.realm)){
   if(!c.missions.campaign.trials[trial.id]?.completed){campaign.startWorldTrial(c,trial.id,battle.startBattle,battle.visit,c.lastAt);events.push({event:q.event,id:trial.id,receipt:fight()});}
   if(trial.id===q.targetId)break;
  }
  campaign.reconcileCampaign(c,c.lastAt);
 }else requireValue(q.event==='deliverItems','Unknown side objective.');
 requireValue(same(s.readSave(c),c),'Objective failed the strict reader.');
 requireValue(campaign.campaignProgress(c).find(x=>x.id===q.id)?.ready,'Actual objective did not make side claim ready: '+q.id);
 return events;
}

export function writeR16LegacyClaimTitle(c,q,beforeRow,receipt){
 requireValue(q.id===beforeRow.id&&receipt.claimed===true,'Only the same successful canonical claim may receive a historical presentation title.');
 const suffix=' · +'+receipt.rewardStones+' linh thạch.';
 requireValue(c.logs[0]?.text===q.nameVi+suffix,'Unexpected canonical claim log before exact title projection.');
 c.logs[0].text=beforeRow.nameVi+suffix;
}

export function projectR16SideClaimTitles(character,manifest){
 const c=structuredClone(character),seen=new Set();
 for(const entry of c.logs)for(let i=0;i<manifest.rows.length;i++){
  const q=manifest.rows[i],suffix=entry.text.slice(q.nameVi.length);
  if(entry.text.startsWith(q.nameVi)&&/^ · \+\d+ linh thạch\.$/.test(suffix)){
   requireValue(c.missions?.campaign?.claimed?.[q.id]===true&&!seen.has(q.id),'Unclaimed or duplicate side claim log cannot be projected.');
   entry.text=manifest.beforeRows[i].nameVi+suffix;seen.add(q.id);break;
  }
 }
 return {character:c,projectedIds:[...seen]};
}

export function r16DeliveryGuardKind(q){return ['lock','star','masterReserve','optReserve','bothExact'][q.goal-1];}
export function setR16DeliveryGuard(c,q,kind,blocked,{bag,masterOps,opt}){
 if(kind==='lock')bag.markItem(c,q.targetId,'locked',blocked);
 else if(kind==='star')bag.markItem(c,q.targetId,'favorite',blocked);
 else {
  const reserve=(c.inventory[q.targetId]||0)-q.goal+Number(blocked);
  requireValue(reserve>=0,'Guard fixture has insufficient initial material.');
  if(kind==='masterReserve'||kind==='bothExact')masterOps.configureMasterOps(c,{itemReserve:reserve});
  if(kind==='optReserve'||kind==='bothExact')opt.configureAutomation(c,{budget:{itemReserve:{[q.targetId]:reserve}}},c.lastAt);
 }
}
export function clearR16DeliveryReserve(c,q,kind,{masterOps,opt}){
 if(kind==='masterReserve'||kind==='bothExact')masterOps.configureMasterOps(c,{itemReserve:0});
 if(kind==='optReserve'||kind==='bothExact')opt.configureAutomation(c,{budget:{itemReserve:{[q.targetId]:0}}},c.lastAt);
}

export function normalizeR16SideOwner(character,normalizeCombatFixtureOwner){
 const c=normalizeCombatFixtureOwner(character),prefix=character.id+'/';
 const receipt=value=>{
  if(typeof value!=='string'||!value.startsWith(prefix))return value;
  const suffix=value.slice(prefix.length);requireValue(/^\d+\/\d+$/.test(suffix),'Malformed native side-fixture receipt identity.');return c.id+'/'+suffix;
 };
 for(const owner of [c.missions?.story,c.missions?.campaign]){
  if(!owner)continue;
  if(owner.lastReceipt!==undefined)owner.lastReceipt=receipt(owner.lastReceipt);
  if(owner.activeTrial?.receipt!==undefined)owner.activeTrial.receipt=receipt(owner.activeTrial.receipt);
  for(const trial of Object.values(owner.trials||{}))if(trial.lastReceipt!==undefined)trial.lastReceipt=receipt(trial.lastReceipt);
 }
 return c;
}
