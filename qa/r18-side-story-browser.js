import {R18_SIDE_REGIONS,r18SideManifest,createR18SideCharacter,prepareR18SideObjective,writeR18LegacyClaimTitle,projectR18SideClaimTitles,r18DeliveryGuardKind,setR18DeliveryGuard,clearR18DeliveryReserve,normalizeR18SideOwner,r18PriorMainProofs,assertR18SideBaselines} from './r18-side-story-fixtures.js';

export const R18_SIDE_STORY_GROUP_COUNT=6;

export async function runR18SideStoryBrowserGroups({cfg,check,assert,equal,wait,s,e,statsModule,settlement,rpc,normalizeCombatFixtureOwner}){
 const [levels,battle,story,campaign,catalog,world,views,bag,masterOps,opt]=await Promise.all(['game/realm-level.js','game/combat.js','game/site-master/story.js','game/site-master/campaign.js','game/site-master/campaign-catalog.js','game/world.js','ui/campaign-views.js','game/bag.js','game/site-master/actions.js','game/optimization/state.js'].map(file=>import(cfg.base+file)));
 const response=await fetch('/_qa/r18-side-baselines.json',{cache:'no-store'});assert(response.ok,'Committed side baseline route is missing');const baseline=await response.json();
 assertR18SideBaselines(baseline,cfg.expected.source);
 const api={e,s,levels,battle,story,campaign,catalog,world,bag,masterOps,opt,stats:statsModule.stats};
 const load=async id=>{const row=await s.rawSlot(id),selected=s.selectCopy(row);assert(!selected.recovered,'Side fixture recovered a backup');equal(s.readSave(row.current),row.current);return row;};
 const normalized=c=>normalizeR18SideOwner(c,normalizeCombatFixtureOwner);
 for(const region of R18_SIDE_REGIONS)await check('R18 '+region.areaId+'30 side prose and canonical receipts retain exact economy across real DB and mobile',async()=>{
  const now=1796967600000,manifest=r18SideManifest(region,campaign,baseline.rows[region.realm]),initial=createR18SideCharacter(region,api,now),control=structuredClone(initial);control.id=crypto.randomUUID();
  for(const c of [initial,control]){await s.addSlot(c);await s.editSlot(c.id,()=>{});await load(c.id);}
  const priorMainProofs=r18PriorMainProofs(initial,region,story);
  const id=initial.id,manualId=control.id;let live=(await load(id)).current,writes=0,operationId=null;const ctx={masterRealm:region.realm},notices=[],events=[],rewards=[],costs=[],guards=[],receiptReplays=[];
  const frame=document.createElement('iframe');frame.title='R18 '+region.areaId+' side narrative';frame.dataset.qaR18Side=String(region.realm);frame.style.width='375px';frame.style.height='1000px';frame.src=cfg.base+'qa-render.html';document.querySelector('#battle').after(frame);
  await wait(()=>frame.contentDocument?.readyState==='complete'&&frame.contentDocument.querySelector('#battle-root'),'R18 side narrative frame');
  const doc=frame.contentDocument,target=doc.querySelector('#battle-root'),dialog=doc.createElement('div');dialog.hidden=true;target.after(dialog);
  const draw=()=>{const before=JSON.stringify(live);target.innerHTML=views.campaignPanel(live,{...ctx,questPinStore:{ids:()=>[]}});for(const details of target.querySelectorAll('details'))details.open=true;assert(JSON.stringify(live)===before,'Side renderer changed the character');};
  const controls=views.campaignControls({ctx,get:()=>live,mutate:async fn=>{
   const edit=operationId?(slot,change,options)=>s.editSlot(slot,change,{...options,operationId}):s.editSlot;
   const result=await settlement.settleSlot(edit,id,live.lastAt,false,fn);live=result.c;writes++;return result.value.result;
  },refresh:draw,show:html=>{dialog.innerHTML=html;},notify:m=>notices.push(m),go(){},pinStore:{ids:()=>[]}});
  const runControl=async command=>{draw();const button=target.querySelector('[data-act="'+command+'"]');assert(button&&!button.disabled,'Actual side UI command is absent or disabled: '+command);await controls.handle(button.dataset.act);};
  const manualAction=async fn=>{const row=await load(manualId);return settlement.settleSlot(s.editSlot,manualId,row.current.lastAt,false,fn);};
  const both=async fn=>{await s.editSlot(id,fn);await s.editSlot(manualId,fn);live=(await load(id)).current;};
  const sameState=async count=>{
   equal(r18PriorMainProofs(live,region,story),priorMainProofs,'Prior earned main proofs changed during side gameplay');
   const projected=projectR18SideClaimTitles(live,manifest);assert(projected.projectedIds.length===count,'Claim-title projection count drifted');
   equal(normalized(projected.character),normalized((await load(manualId)).current),'Presentation changed state outside exact side claim titles and fixture identity');
  };
  const rawBefore=JSON.stringify(await s.rawSlot(id));draw();assert(JSON.stringify(await s.rawSlot(id))===rawBefore,'Initial side render wrote storage');
  let refused=false;try{await controls.handle('campaignClaim:'+manifest.rows[1].id);}catch{refused=true;}assert(refused&&JSON.stringify(await s.rawSlot(id))===rawBefore,'Future chain claim did not roll back the whole envelope');
  const mobile=[];
  const checkMobile=async phase=>{
   const before=JSON.stringify(await s.rawSlot(id));
   for(const width of [320,375]){
    frame.style.width=width+'px';draw();await new Promise(resolve=>setTimeout(resolve,60));assert(doc.documentElement.scrollWidth<=width+1,'Side narrative overflows '+width);
    const nodes=[...target.querySelectorAll('h3,p,button')];for(const node of nodes){const r=node.getBoundingClientRect();assert(r.width>0&&r.left>=0&&r.right<=width+1&&node.scrollWidth<=node.clientWidth+1,'Side text or button clipped at '+width+': '+node.textContent.slice(0,90));}
    mobile.push({phase,width,checkedNodes:nodes.length,noHorizontalOverflow:true});
   }
   assert(JSON.stringify(await s.rawSlot(id))===before,'Mobile rendering changed current, backup or revision');
  };
  await checkMobile('active');
  for(let i=0;i<manifest.rows.length;i++){
   const q=manifest.rows[i];
   if(q.event==='npcTalked'){
    const npc=catalog.NPC_BY_ID[q.targetId];await runControl('campaignVisit:'+npc.areaId);await manualAction((c,t)=>battle.visit(c,npc.areaId,t));
    await runControl('campaignTalk:'+npc.id);await manualAction((c,t)=>campaign.talkToNpc(c,npc.id,t));assert(dialog.textContent.includes(npc.nameVi),'Actual talk dialog names another NPC');events.push({event:q.event,id:npc.id,areaId:npc.areaId});
   }else if(q.event==='areaEntered'){
    await runControl('campaignVisit:'+q.targetId);await manualAction((c,t)=>battle.visit(c,q.targetId,t));events.push({event:q.event,id:q.targetId});
   }else if(q.event!=='deliverItems'){
    const done=await s.editSlot(id,c=>prepareR18SideObjective(c,q,api));events.push(...done.value);await s.editSlot(manualId,c=>prepareR18SideObjective(c,q,api));live=done.c;
   }
   await sameState(i);assert(campaign.campaignProgress(live).find(x=>x.id===q.id).ready,'Canonical objective did not unlock '+q.id);draw();
   const claim=target.querySelector('[data-act="campaignClaim:'+q.id+'"]'),article=claim?.closest('article');assert(article&&article.textContent.split(q.desc).length-1===1,'Active side description is missing or duplicated');
   if(q.event==='deliverItems'){
    const kind=r18DeliveryGuardKind(q);
    if(kind!=='bothExact'){
     await both(c=>setR18DeliveryGuard(c,q,kind,true,api));draw();assert(target.querySelector('[data-act="campaignClaim:'+q.id+'"]').disabled,'Protected delivery UI stayed enabled');
     const before=JSON.stringify(await s.rawSlot(id));let denied=false;try{await controls.handle('campaignClaim:'+q.id);}catch{denied=true;}assert(denied&&JSON.stringify(await s.rawSlot(id))===before,'Protected delivery changed current, backup, revision or receipts');
    }
    await both(c=>setR18DeliveryGuard(c,q,kind,false,api));guards.push({id:q.id,kind,blockedEnvelopeUnchanged:kind!=='bothExact',exactReserveBoundary:['masterReserve','optReserve','bothExact'].includes(kind)});
   }
   const before=await load(id),stones=BigInt(live.stones),stock=live.inventory[q.targetId]||0,op='r18-side-'+region.realm+'-claim-'+i;
   operationId=op;try{await runControl('campaignClaim:'+q.id);}finally{operationId=null;}
   await manualAction((c,t)=>{const receipt=campaign.claimCampaignQuest(c,q.id,t);writeR18LegacyClaimTitle(c,q,manifest.beforeRows[i],receipt);return receipt;});
   const paid=await load(id);equal(paid.backup,before.current,'Side claim backup is not the pre-claim character');assert(BigInt(live.stones)-stones===BigInt(q.rewardStones));rewards.push(q.rewardStones);
   if(q.event==='deliverItems'){assert(stock-(live.inventory[q.targetId]||0)===q.goal,'Wrong delivery debit');costs.push(q.goal);}
   const envelope=JSON.stringify(paid),duplicate=await s.editSlot(id,()=>{throw Error('Repeated side storage receipt executed its handler');},{operationId:op});assert(duplicate.duplicate&&JSON.stringify(await s.rawSlot(id))===envelope,'Side operation receipt replay wrote storage');
   const once=JSON.stringify(live);await controls.handle('campaignClaim:'+q.id);assert(JSON.stringify(live)===once,'Canonical side replay changed gameplay');assert(notices.at(-1)==='Nhiệm vụ đã nhận thưởng.');receiptReplays.push({id:q.id,operationEnvelopeUnchanged:true,canonicalCurrentUnchanged:true});
   if(q.event==='deliverItems')await both(c=>clearR18DeliveryReserve(c,q,r18DeliveryGuardKind(q),api));
   await sameState(i+1);equal(s.readSave(live),live);
  }
  assert(rewards.length===30&&rewards.reduce((n,x)=>n+x,0)===region.rewardStones,'Side reward total changed');assert(costs.reduce((n,x)=>n+x,0)===15&&costs.length===5);
  assert(events.filter(x=>x.event==='enemyDefeated').length===20&&events.filter(x=>x.event==='trialCompleted').length===9,'Actual battle/trial evidence is incomplete');
  equal(r18PriorMainProofs(live,region,story),priorMainProofs,'Side claims changed earlier proofs or granted the current ending');
  assert(live.journey.lastFight?.combatEvents?.roots?.length>0,'The current-runtime final combat journal is missing');
  equal(live.extensionForFuture,{keep:['side-story',region.realm,8,3]});draw();for(const q of manifest.rows)assert(target.textContent.split(q.desc).length-1===1,'Completed side description is missing or repeated: '+q.id);await checkMobile('completed');
  const raw=JSON.stringify(await s.rawSlot(id));equal(s.previewImport(raw).character,live);assert(JSON.stringify(await s.rawSlot(id))===raw,'Import preview changed storage');
  const peer=await rpc('raw',{id});assert(!peer.error);equal(peer.value.current,live);await sameState(30);
  return {realIndexedDB:true,source:baseline.source,beforeTextSource:baseline.sources[region.realm],journalRoots:live.journey.lastFight.combatEvents.roots.length,region:region.areaId,existingIds:30,newDescriptions:30,allClaimsThroughActualCampaignControls:true,questRewardStones:region.rewardStones,delivery:{item:region.item,units:15,guards},actualNPCVisitTalkCommands:10,actualAreaVisits:5,actualEnemyKillReceipts:20,actualTrialBattleReceipts:9,trialRewardClaims:0,receiptReplays,pureRender:true,mobile,unknownFieldsPreserved:true,priorMainProofPreserved:true,priorMainProofs,currentMainNotCompleted:true,readSaveValid:true,secondDocumentRead:true,importPreviewPure:true,wholeStateComparison:'Separate real-DB manual control uses the same canonical gameplay owners. Only the control claim log title is changed to its committed pre-text value. Pre-text baselines are used only for the180 immutable quest rows, never for old character/journal data. The live comparison projects exactly30 side-title log strings and known fixture character/receipt identities; all other gameplay, expansion, economy, RNG and combat journals remain compared.',fixture:'Stage40, starting stocks100 and stones10000 are provisioned. Prior main progress is provisioned then canonically claimed to open the region; all30 side objectives use actual visit/talk/battle/trial handlers. Guard flags/reserves are deliberate QA setups mirrored in the control. This is not natural progression, full app navigation, or a performance benchmark.',writerCalls:writes,frameTitle:frame.title};
 });
}
