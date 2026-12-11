// Preview-only continuation of retained earned saves. No fixture grants, level,
// RNG, quest-counter or combat overrides; the earlier full paths were headless.
export const R18_SIDE_CONTINUATION_GROUP_COUNT=3;
export const R18_FIRST_SIDE_IDS=Object.freeze(Array.from({length:6},(_,i)=>'master.quest.00.side.'+String(i+1).padStart(2,'0')));
export const R18_CONTINUATION_INPUTS=Object.freeze({
 main:Object.freeze({route:'/_qa/natural-main-character',report:'docs/master-v32/evidence/natural-main/COMMAND_PATH_220_REPORT.json',reportSha256:'61f4f5ce775a2c60f852967333d26fa97c9927b951fe42b669a63b0ec9786d6b',characterSha256:'0b5692f4200f64e8de54861c1683ca509e66ae7ff1df7afdd89c48b7ce61a9e2'}),
 world:Object.freeze({route:'/_qa/natural-world-character',report:'docs/master-v32/evidence/world-content/WORLD_CONTENT_REPORT.json',reportSha256:'1a071220d17fdbe7dc9d507f0d5189a4346c4a4537865bc08fd2c5131353271e',characterSha256:'f23ce44603ff3f5e2d8e0eaa08b98fcbc04a7d78f1c3f457f2ffc0afd8786257'})
});
const need=(ok,message)=>{if(!ok)throw Error(message);};
export async function r18CharacterSha256(value){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value))))].map(n=>n.toString(16).padStart(2,'0')).join('');}
export async function verifyR18ContinuationPayload(kind,payload,readSave){
 const expected=R18_CONTINUATION_INPUTS[kind];need(expected,'Unknown continuation input');
 need(payload?.reportSha256===expected.reportSha256&&payload?.characterSha256===expected.characterSha256,'Continuation provenance hash mismatch');
 need(await r18CharacterSha256(payload.character)===expected.characterSha256,'Continuation character bytes changed');
 const checked=readSave(payload.character);need(await r18CharacterSha256(checked)===expected.characterSha256,'Strict reader changed the retained continuation');
 return checked;
}
export function r18EarnedCounts(c,{story,catalog,world}){
 const claimed=id=>c.missions?.story?.claimed?.[id]===true||c.missions?.campaign?.claimed?.[id]===true;
 const main=[...story.STORY_QUESTS,...catalog.CAMPAIGN_QUESTS.filter(q=>q.kind==='main')],side=catalog.CAMPAIGN_QUESTS.filter(q=>q.kind==='side');
 return {main:main.filter(q=>claimed(q.id)).length,side:side.filter(q=>claimed(q.id)).length,total:[...main,...side].filter(q=>claimed(q.id)).length,
  completedChapters:Array.from({length:11},(_,realm)=>story.storyChapterComplete(c,realm)).filter(Boolean).length,
  trials:catalog.WORLD_TRIALS.filter(q=>c.missions?.campaign?.trials?.[q.id]?.completed===true).length,
  rewardedTrials:catalog.WORLD_TRIALS.filter(q=>c.missions?.campaign?.trials?.[q.id]?.rewarded===true).length,
  npcs:catalog.NPCS.filter(n=>Object.hasOwn(c.missions?.campaign?.npcs||{},n.id)&&c.missions.campaign.npcs[n.id]===true).length,
  areas:Object.keys(world.AREAS).filter(id=>Object.hasOwn(c.journey.visits,id)&&c.journey.visits[id]>0).length};
}

// Bounded shared preflight driver. Browser command() uses real rendered controls;
// Node tests use the same controller with the existing strict in-memory writer.
export async function earnR18FirstSideQuests({get,command,apply,api,assert=need,beforeClaim=async()=>{}},{limit=6}={}){
 assert(Number.isInteger(limit)&&limit>=1&&limit<=6,'Only the first six side quests belong to this continuation');
 const {campaign,catalog,combat,world,stats}=api,claims=[],trace=[];let steps=0,battles=0;
 const cmd=async(name,replay=false)=>{await command(name,{replay});trace.push({command:name,replay,at:get().lastAt});};
 const go=async id=>{if(get().journey.area!==id)await cmd('campaignVisit:'+id);};
 const wait=async ms=>{const at=get().lastAt+ms;await apply(undefined,at);trace.push({settleMs:ms,at});};
 for(const id of R18_FIRST_SIDE_IDS.slice(0,limit)){
  assert(!get().missions.campaign.claimed[id],'Continuation quest was already claimed');
  while(!get().missions.campaign.claimed[id]){
   assert(++steps<=40,'First-six continuation action budget exhausted');
   const q=campaign.campaignProgress(get(),{kind:'side'}).find(row=>row.id===id);assert(q?.unlocked,'Side quest is locked: '+id);
   if(q.ready){
    await beforeClaim(q);const before=structuredClone(get());await cmd('campaignClaim:'+id);
    const after=get();assert(after.missions.campaign.claimed[id]===true,'Claim did not persist');
    assert(BigInt(after.stones)-BigInt(before.stones)===BigInt(q.rewardStones),'Claim reward changed');assert(after.rng===before.rng,'Claim consumed RNG');
    if(q.event==='deliverItems')assert((before.inventory[q.targetId]||0)-(after.inventory[q.targetId]||0)===q.goal,'Delivery debit changed');
    const paid=JSON.stringify(after);await cmd('campaignClaim:'+id,true);assert(JSON.stringify(get())===paid,'Owner replay changed the paid character');
    claims.push({id,event:q.event,rewardStones:q.rewardStones,at:get().lastAt,delivery:q.event==='deliverItems'?{id:q.targetId,count:q.goal,before:before.inventory[q.targetId]||0,after:get().inventory[q.targetId]||0}:null,currentUnchangedOnOwnerReplay:true});
   }else if(q.event==='areaEntered')await cmd('campaignVisit:'+q.targetId);
   else if(q.event==='npcTalked'){await go(catalog.NPC_BY_ID[q.targetId].areaId);await cmd('campaignTalk:'+q.targetId);}
   else if(q.event==='enemyDefeated'){
    const enemy=world.ENEMIES[q.targetId];assert(enemy,'Unknown continuation enemy');await go(enemy.area);
    const current=get(),values=stats(current);if(current.hp<values.hp*.9||current.journey.mp<values.mana*.8)await wait(120000);
    assert(combat.gate(get(),enemy,get().lastAt)==='','Earned character cannot enter the required fight');
    await apply((c,t)=>combat.startBattle(c,enemy.id,t,false,1),get().lastAt);battles++;trace.push({battle:enemy.id,at:get().lastAt});
    await wait(90000);assert(get().battle===null&&get().journey.lastFight?.result==='win','Required earned fight did not finish in victory');
   }else throw Error('Exact earned input did not make this bounded objective ready: '+id+' / '+q.event);
  }
 }
 return {claims,battles,trace};
}

export async function runR18SideContinuationBrowserGroups({cfg,check,assert,equal,wait,s,e,statsModule,settlement,rpc}){
 const [campaign,catalog,story,combat,world,views]=await Promise.all([
  'game/site-master/campaign.js','game/site-master/campaign-catalog.js','game/site-master/story.js','game/combat.js','game/world.js','ui/campaign-views.js'
 ].map(file=>import(cfg.base+file)));
 const api={campaign,catalog,story,combat,world,stats:statsModule.stats},mainIds=[...story.STORY_QUESTS,...catalog.CAMPAIGN_QUESTS.filter(q=>q.kind==='main')].map(q=>q.id);
 assert(mainIds.length===220&&new Set(mainIds).size===220,'Unexpected main quest catalog');
 const mainFlags=c=>({quests:mainIds.map(id=>({id,story:c.missions.story.claimed[id]===true,storyProgress:c.missions.story.progress[id]??null,campaign:c.missions.campaign.claimed[id]===true,campaignProgress:c.missions.campaign.progress[id]??null})),completedChapters:c.missions.story.completedChapters});
 const load=async id=>{const row=await s.rawSlot(id);assert(!s.selectCopy(row).recovered,'Earned continuation unexpectedly recovered backup');equal(s.readSave(row.current),row.current);return row;};
 const source=async kind=>{const response=await fetch(R18_CONTINUATION_INPUTS[kind].route,{cache:'no-store'});assert(response.ok,'Earned input route unavailable');return verifyR18ContinuationPayload(kind,await response.json(),s.readSave);};
 const importEarned=async kind=>{
  const original=await source(kind),text=JSON.stringify(original),originalRaw=JSON.stringify(await s.rawSlot(original.id)??null),c=await s.importSlot(text);
  assert(c.id!==original.id,'Import reused the historical character ID');equal({...c,id:original.id},original,'Import changed fields beyond the new identity');
  assert(JSON.stringify(await s.rawSlot(original.id)??null)===originalRaw,'Import altered the historical slot identity');
  const preserved=await s.preservedSlots(c.id);assert(preserved.some(row=>row.reason==='import-original'&&row.sourceText===text),'Exact earned source text was not archived');
  return {original,text,c,originalRaw};
 };
 const peerRead=async id=>{const peer=await rpc('raw',{id});assert(!peer.error,'Second document could not read the continuation');equal(peer.value,await s.rawSlot(id),'Peer observed a different earned envelope');};
 const operationReceipt=async(id,operationId)=>(await s.exportSlot(id)).receipts.find(row=>row.slot===id&&row.operationId===operationId)??null;
 const createJourney=async initial=>{
  const frame=document.createElement('iframe');frame.title='R18 earned side continuation';frame.style.cssText='width:375px;height:1100px;border:0';document.body.append(frame);frame.src=cfg.base+'qa-render.html';
  await wait(()=>frame.contentDocument?.readyState==='complete'&&frame.contentDocument.querySelector('#battle-root')&&[...frame.contentDocument.querySelectorAll('link[rel="stylesheet"]')].every(link=>link.sheet),'Earned continuation frame and styles');
  const doc=frame.contentDocument,target=doc.querySelector('#battle-root'),ctx={masterRealm:0},notices=[],dialogs=[],routes=[],writes=[],ownerReplays=[];let live=initial,pending=null,operation=null,clicks=0,lastResult=null;
  const baselineMain=mainFlags(initial),draw=()=>{const before=JSON.stringify(live);target.innerHTML=views.campaignPanel(live,ctx);assert(JSON.stringify(live)===before,'Campaign render changed earned character');};
  const apply=async(fn,at=live.lastAt)=>{
   const current=live,before=await load(current.id),spec=operation;
   const edit=(id,change)=>s.editSlot(id,draft=>{
    const value=change(draft);if(spec){spec.ownerCalls++;spec.draft=structuredClone(draft);}return value;
   },spec?{operationId:spec.id}:{});
   lastResult=await settlement.settleSlot(edit,current.id,at,false,fn);live=lastResult.c;
   equal(s.readSave(live),live);equal(mainFlags(live),baselineMain,'Side continuation changed the 220 earned main claim flags');
   writes.push({at:live.lastAt,fromRevision:before.revision,toRevision:lastResult.revision,operationId:spec?.id??null,offline:!!lastResult.value?.harvest});
   return lastResult.value.result;
  };
  const controller=views.campaignControls({ctx,get:()=>live,mutate:fn=>apply(fn),refresh:draw,notify:text=>notices.push(text),show:html=>dialogs.push(html),go:route=>{routes.push(route);draw();}});
  target.addEventListener('click',event=>{const button=event.target.closest('button[data-act^="campaign"]');if(!button||button.disabled)return;event.preventDefault();clicks++;pending=controller.handle(button.dataset.act);});
  const buttonFor=name=>[...target.querySelectorAll('button[data-act]')].find(button=>button.dataset.act===name);
  const reveal=button=>{assert(button&&!button.disabled&&target.contains(button),'Missing enabled earned continuation control');for(let node=button.parentElement;node&&target.contains(node);node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;const box=button.getBoundingClientRect();assert(box.width>0&&box.height>0,'Earned continuation control is hidden');};
  const command=async(name,{replay=false}={})=>{
   draw();if(replay){const before=await load(live.id);assert(await controller.handle(name)===true);const after=await load(live.id);equal(after.current,before.current,'Owner replay changed current');assert(after.revision===before.revision+1,'Normal owner replay did not follow the real writer revision contract');ownerReplays.push({command:name,revisionBefore:before.revision,revisionAfter:after.revision});return;}
   const button=buttonFor(name);reveal(button);pending=null;button.click();assert(pending,'Rendered campaign click did not invoke controller');assert(await pending===true);
  };
  const mobile=async q=>{
   draw();const claim=buttonFor('campaignClaim:'+q.id);reveal(claim);const card=claim.closest('article'),checks=[];assert(card,'Claim card is missing');
   const before=JSON.stringify(await s.rawSlot(live.id));
   for(const width of [320,375]){
    frame.style.width=width+'px';await new Promise(resolve=>setTimeout(resolve,30));
    const innerWidth=frame.contentWindow.innerWidth,documentClientWidth=doc.documentElement.clientWidth,documentWidth=doc.documentElement.scrollWidth;
    const geometry='quest='+q.id+', requested='+width+', innerWidth='+innerWidth+', clientWidth='+documentClientWidth+', scrollWidth='+documentWidth;
    assert(innerWidth===width,'Side continuation viewport mismatch: '+geometry);
    assert(documentClientWidth>0&&documentClientWidth<=innerWidth,'Invalid available side continuation viewport: '+geometry);
    assert(documentWidth<=documentClientWidth+1,'Side continuation document overflow: '+geometry);
    for(const node of card.querySelectorAll('h3,p,button')){const box=node.getBoundingClientRect();assert(box.width>0&&box.left>=0&&box.right<=documentClientWidth+1&&node.scrollWidth<=node.clientWidth+1,'Side claim content clipped: '+geometry+', left='+box.left+', right='+box.right+', nodeWidth='+box.width+', nodeClientWidth='+node.clientWidth+', nodeScrollWidth='+node.scrollWidth+': '+node.textContent);}
    checks.push({quest:q.id,width,innerWidth,documentClientWidth,documentWidth,scrollbarWidth:innerWidth-documentClientWidth});
   }
   assert(JSON.stringify(await s.rawSlot(live.id))===before,'Measuring the side claim wrote gameplay');return checks;
  };
  draw();return {frame,target,controller,command,apply,mobile,notices,dialogs,routes,writes,ownerReplays,get:()=>live,setOperation:value=>{operation=value;},get clicks(){return clicks;},get lastResult(){return lastResult;}};
 };

 await check('R18 earned main220 character completes the first six side quests through rendered controls and IndexedDB',async()=>{
  const input=await importEarned('main'),initial=structuredClone(input.c),counts=r18EarnedCounts(initial,api);assert(counts.main===220&&counts.side===0&&counts.completedChapters===11);
  const journey=await createJourney(initial),widths=[];
  try{
   const result=await earnR18FirstSideQuests({...journey,api,assert,beforeClaim:async q=>widths.push(...await journey.mobile(q))});
   const final=(await load(initial.id)).current,after=r18EarnedCounts(final,api);assert(after.main===220&&after.side===6&&after.completedChapters===11);equal(result.claims.map(row=>row.id),R18_FIRST_SIDE_IDS);
   assert(result.battles===2&&final.lastAt-initial.lastAt===180000,'Earned first-six continuation diverged from its bounded two-fight clock');
   await peerRead(initial.id);const exported=JSON.stringify(await s.exportSlot(initial.id));equal(s.previewImport(exported).character,final,'Export preview changed the continued character');
   const preserved=await s.preservedSlots(initial.id);assert(preserved.some(row=>row.sourceText===input.text),'Original main220 source text changed after continuation');
   assert(await r18CharacterSha256(input.original)===R18_CONTINUATION_INPUTS.main.characterSha256,'Original source object changed');
   return {importedId:initial.id,input:R18_CONTINUATION_INPUTS.main,verifiedCharacterHash:true,mainClaimsPreserved:220,newSideClaims:6,claims:result.claims,battles:result.battles,virtualElapsedMs:final.lastAt-initial.lastAt,realDOMClicks:journey.clicks,realIndexedDB:true,secondDocumentRead:true,strictExportPreview:true,writerCommits:journey.writes.length,ownerReplays:journey.ownerReplays,widths,resourceGrants:0,levelOverrides:0,enemyOverrides:0,progressOverrides:0,rngOverrides:0,clock:'Imported character.lastAt plus canonical90000ms combat settlements; no wall-clock rewind or human pacing claim',limits:['Starts from the exact headless-earned main220 save; those220 quests were not rerun in this browser group.','Source has preexisting side objective progress from the main path; six new claims are executed here.','HTMLElement.click() invokes real rendered controller commands but is not claimed as physical trusted input.','Normal owner claim replay preserves current but advances writer revision; operation replay preserving the character envelope and receipt is checked separately.']};
  }finally{journey.frame.remove();}
 });

 await check('R18 earned delivery rolls back after queued IndexedDB writes then retries and deduplicates once',async()=>{
  const input=await importEarned('main'),journey=await createJourney(input.c);
  try{
   await earnR18FirstSideQuests({...journey,api,assert},{limit:3});const id=journey.get().id,q=campaign.campaignProgress(journey.get(),{kind:'side'}).find(row=>row.id===R18_FIRST_SIDE_IDS[3]);
   assert(q.ready&&q.event==='deliverItems'&&!q.claimed,'Exact earned input did not reach its first delivery');
   const before=await load(id),raw=JSON.stringify(before),archives=JSON.stringify(await s.preservedSlots(id)),operationId='r18-earned-delivery-'+id,attempt={id:operationId,ownerCalls:0,draft:null},oldAdd=IDBObjectStore.prototype.add;
   assert(await operationReceipt(id,operationId)===null);journey.setOperation(attempt);let injected=false,refused=false;const notices=journey.notices.length;
   IDBObjectStore.prototype.add=function(...args){const row=args[0];if(this.name==='receipts'&&row?.slot===id&&row.operationId===operationId){injected=true;throw new DOMException('R18 injected late earned delivery quota','QuotaExceededError');}return oldAdd.apply(this,args);};
   try{await journey.command('campaignClaim:'+q.id);}catch(error){refused=error.name==='QuotaExceededError';}finally{IDBObjectStore.prototype.add=oldAdd;journey.setOperation(null);}
   assert(injected&&refused&&attempt.ownerCalls===1,'Late failure did not occur after the actual delivery owner');
   assert(attempt.draft.missions.campaign.claimed[q.id]===true&&(before.current.inventory[q.targetId]||0)-(attempt.draft.inventory[q.targetId]||0)===q.goal,'Injected transaction never reached the delivery debit');
   equal(journey.get(),before.current,'Aborted draft became the live browser character');assert(journey.notices.length===notices,'Aborted delivery reported success');
   assert(JSON.stringify(await s.rawSlot(id))===raw&&JSON.stringify(await s.preservedSlots(id))===archives,'Late abort changed current, backup, revision or archives');assert(await operationReceipt(id,operationId)===null,'Aborted operation receipt survived');
   const retry={id:operationId,ownerCalls:0,draft:null};journey.setOperation(retry);try{await journey.command('campaignClaim:'+q.id);}finally{journey.setOperation(null);}
   const paid=await load(id),receipt=await operationReceipt(id,operationId);assert(retry.ownerCalls===1&&receipt&&paid.revision===before.revision+1&&receipt.revision===paid.revision);
   assert((before.current.inventory[q.targetId]||0)-(paid.current.inventory[q.targetId]||0)===q.goal);assert(BigInt(paid.current.stones)-BigInt(before.current.stones)===BigInt(q.rewardStones));assert(paid.current.rng===before.current.rng);
   const committed=JSON.stringify(paid),receiptBefore=JSON.stringify(receipt);let replayOwnerCalls=0;
   // A storage duplicate skips its callback. Do not wrap this terminal receipt
   // replay in settleSlot's callback-driven while loop.
   const replay=await s.editSlot(id,()=>{replayOwnerCalls++;throw Error('Duplicate operation invoked the delivery owner');},{operationId});
   assert(replay.duplicate&&replayOwnerCalls===0&&JSON.stringify(await s.rawSlot(id))===committed,'Storage duplicate wrote or executed the owner');assert(JSON.stringify(await operationReceipt(id,operationId))===receiptBefore);await peerRead(id);
   return {importedId:id,input:R18_CONTINUATION_INPUTS.main,earnedPrerequisiteClaims:3,delivery:{id:q.id,item:q.targetId,count:q.goal,rewardStones:q.rewardStones},realDOMClaim:true,realIndexedDB:true,quotaIsInjected:true,injectionPoint:'IDBObjectStore.add on this operation receipt, after editSlot queued current/backup/revision put',ownerExecutedBeforeAbort:attempt.ownerCalls,draftDebitObserved:true,abortEnvelopeAndArchivesUnchanged:true,abortedReceiptAbsent:true,retryOwnerCalls:retry.ownerCalls,oneCommittedDebit:true,oneCommittedReward:true,operationDuplicate:true,replayOwnerCalls,duplicateEnvelopeAndReceiptUnchanged:true,secondDocumentRead:true,limits:['The quota exception is deliberately injected; atomic rollback is measured in actual IndexedDB.','Operation replay calls editSlot directly because a duplicate deliberately skips the callback used to terminate settleSlot.','Duplicate replay compares character envelope and operation receipt; writer lease records are not compared, so no zero-write claim is made for every database store.','Earlier main220 progress was earned headlessly; this group earns the first three side prerequisites anew in the browser.']};
  }finally{journey.frame.remove();}
 });

 await check('R18 exact headless-earned world save retains550 claims110 trials200 NPCs55 areas through browser import and export',async()=>{
  const input=await importEarned('world'),first=input.c,id=first.id,expected={main:220,side:330,total:550,completedChapters:11,trials:110,rewardedTrials:110,npcs:200,areas:55};
  equal(r18EarnedCounts(first,api),expected);const raw=JSON.stringify(await s.rawSlot(id)),archives=JSON.stringify(await s.preservedSlots(id)),exported=await s.exportSlot(id),text=JSON.stringify(exported);
  equal(exported.current,first);equal(s.previewImport(text).character,first);const copied=await s.importSlot(text);assert(copied.id!==id&&copied.id!==input.original.id);equal({...copied,id},first,'Second import changed earned state or historical owner IDs');equal(r18EarnedCounts(copied,api),expected);
  const history=c=>({breakthroughs:c.dao.breakthroughs,lastFight:c.journey.lastFight,journeyReceipts:c.journey.receipts,campaignReceipt:c.missions.campaign.lastReceipt,trials:c.missions.campaign.trials});
  equal(history(first),history(input.original));equal(history(copied),history(input.original));equal(s.readSave(copied),copied);
  assert((await s.preservedSlots(copied.id)).some(row=>row.reason==='import-original'&&row.sourceText===text),'Second import did not preserve its exact export source');
  assert(JSON.stringify(await s.rawSlot(id))===raw&&JSON.stringify(await s.preservedSlots(id))===archives,'Export or copy modified the first imported world slot');
  assert(JSON.stringify(await s.rawSlot(input.original.id)??null)===input.originalRaw,'Original historical slot was changed');assert(await r18CharacterSha256(input.original)===R18_CONTINUATION_INPUTS.world.characterSha256);
  await peerRead(id);await peerRead(copied.id);
  return {importedId:id,copiedId:copied.id,input:R18_CONTINUATION_INPUTS.world,verifiedCharacterHash:true,realIndexedDB:true,counts:expected,entireCharacterExceptTopLevelIdCompared:true,historicalOwnersRetained:{breakthroughReceipts:first.dao.breakthroughs.receipts.length,breakthroughOwnerIds:[...new Set(first.dao.breakthroughs.receipts.map(row=>row.ownerId))],combatRoots:first.journey.lastFight.combatEvents.roots.length,combatCharacterIds:[...new Set(first.journey.lastFight.combatEvents.roots.map(row=>row.characterId))],trialReceiptRecords:110},exactSourceTextArchivedTwice:true,originalHistoricalSlotUnchanged:true,firstImportedEnvelopeAndArchivesUnchanged:true,secondDocumentReads:2,limits:['Storage/import/export of an exact headless-earned save only. This group did not execute550quests110trials200conversations or55travel actions in the browser.','No settlement or gameplay action runs in this storage-only group; imported UUIDs are new while historical receipts keep their original owners.']};
 });
}
