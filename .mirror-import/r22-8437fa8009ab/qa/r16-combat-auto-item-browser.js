// QA-only companion to the four canonical combat producer browser groups.
// Runtime owners and IndexedDB writers are supplied by the isolated dashboard.
export const R16_COMBAT_AUTO_ITEM_GROUP_COUNT=2;

export function createR16AutoItemCharacter(action,{e,s,levels,opt,stats},now){
 const c=e.createCharacter({name:'R16 '+action,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r16-auto-item-'+action},now);
 c.training=false;c.autoBreak=false;c.stage=37;c.realmLevel=levels.migratedLevel(37);c.stones='100000000';c.inventory[action==='AUTO-06'?'hpPill':'mpPill']=2;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 const a=opt.ensureOptimization(c,now).automation;a.enabled=true;a.offline=true;for(const row of Object.values(a.actions))row.enabled=false;
 a.actions[action].enabled=true;a.actions[action].options.item=action==='AUTO-06'?'hpPill':'mpPill';a.actions[action].options.threshold=50;
 a.budget.reserveStones='0';a.budget.reservePercent=0;a.budget.protectBreakthrough=false;a.budget.itemLimit=999;
 c.extensionForFuture={keep:['R16',8,3,6],action};return s.readSave(c);
}

export function startR16AutoItemFixture(c,action,{combat,s},now){
 combat.startBattle(c,'wolf',now);const b=c.battle;b.e.hp=b.e.s.hp=1000000;b.e.s.atk=1;b.strategy.hp=0;b.strategy.mp=0;b.strategy.retreat=0;
 if(action==='AUTO-06')c.hp=b.p.hp=Math.floor(b.p.s.hp*.25);else c.journey.mp=b.p.mp=0;
 return s.readSave(c);
}

export function normalizeR16AutoItemState(character,normalizeCombatFixtureOwner){
 // Reuse the root-ID validator/identity normalizer from the producer helper.
 // Every gameplay field outside explicit scheduler bookkeeping stays compared.
 const c=normalizeCombatFixtureOwner(character);delete c.optimization.automation;delete c.optimization.journal;return c;
}

export async function runR16CombatAutoItemBrowserGroups({cfg,check,assert,equal,s,e,statsModule,settlement,rpc,openDB,normalizeCombatFixtureOwner}){
 const [combat,events,levels,opt,automation,budget]=await Promise.all(['game/combat.js','game/combat-events.js','game/realm-level.js','game/optimization/state.js','game/optimization/automation.js','game/optimization/budget.js'].map(file=>import(cfg.base+file)));
 const api={e,s,levels,opt,combat,stats:statsModule.stats},itemFor=action=>action==='AUTO-06'?'hpPill':'mpPill';
 const load=async id=>{const raw=await s.rawSlot(id),selected=s.selectCopy(raw);assert(!selected.recovered,'AUTO item fixture unexpectedly recovered a backup');equal(s.readSave(raw.current),raw.current);return raw;};
 const warm=async c=>{await s.addSlot(c);await s.editSlot(c.id,()=>{});return (await load(c.id)).current;};
 const inspect=c=>{const record=c.battle||c.journey.lastFight,j=record?.combatEvents;assert(j&&events.validCombatEvents(j,record),'Missing or invalid committed combat journal');const items=j.roots.filter(row=>row.kind==='item');assert(items.length===1&&j.sourcePills===1,'Standalone automatic item not observed exactly once');equal(items[0],{id:JSON.stringify([c.id,record.receipt,'item',1]),characterId:c.id,serial:1,kind:'item',ordinal:1,actor:'character',at:0,cues:['item'],casts:[]});return items[0];};
 const peerRead=async(id,current)=>{const peer=await rpc('raw',{id});assert(!peer.error);equal(peer.value.current,current);};
 const receipt=async(id,operationId)=>{const db=await openDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('receipts','readonly'),q=tx.objectStore('receipts').get([id,operationId]);q.onsuccess=()=>resolve(q.result??null);q.onerror=()=>reject(q.error);});}finally{db.close();}};

 await check('R16 external AUTO items persist canonical roots with full-state manual parity through IndexedDB',async()=>{
  const cases=[];
  for(const action of ['AUTO-06','AUTO-07'])for(const mode of ['direct-online','direct-offline-flag','settle-forceOffline']){
   const now=Date.now(),seed=createR16AutoItemCharacter(action,api,now),control=structuredClone(seed);control.id=crypto.randomUUID();
   const live=await warm(startR16AutoItemFixture(seed,action,api,now)),manual=await warm(startR16AutoItemFixture(control,action,api,now)),before=structuredClone(live),item=itemFor(action),rawBefore=JSON.stringify(await s.rawSlot(live.id));
   const preview=automation.previewAutomationAction(live,action,null,now,{stats:statsModule.stats});assert(preview.ready);equal(live,before);assert(JSON.stringify(await s.rawSlot(live.id))===rawBefore,'Read-only quote wrote storage');
   await s.editSlot(manual.id,c=>{c.optimization.automation.actions[action].enabled=false;combat.consume(c,item,now,true);});
   if(mode==='settle-forceOffline'){
    await settlement.settleSlot(s.editSlot,live.id,now+1000,true);await settlement.settleSlot(s.editSlot,manual.id,now+1000,true);
   }else{
    const paid=await s.editSlot(live.id,c=>automation.runAutomation(c,now,mode==='direct-offline-flag',{stats:statsModule.stats}));assert(paid.value.executed===1);
   }
   const current=(await load(live.id)).current,expected=(await load(manual.id)).current,root=inspect(current);inspect(expected);
   equal(normalizeR16AutoItemState(current,normalizeCombatFixtureOwner),normalizeR16AutoItemState(expected,normalizeCombatFixtureOwner),'AUTO item changed state beyond canonical consume and declared scheduler bookkeeping');
   const a=current.optimization.automation,old=before.optimization.automation;
   assert(a.actions[action].count===old.actions[action].count+1&&(a.ledger.counts[action]||0)===(old.ledger.counts[action]||0)+1);
   assert((a.ledger.items[item]||0)===(old.ledger.items[item]||0)+1&&a.ledger.spent===old.ledger.spent);assert(current.inventory[item]===before.inventory[item]-1);assert(current.stones===before.stones);
   const paid=JSON.stringify(current);
   if(mode==='settle-forceOffline')await settlement.settleSlot(s.editSlot,live.id,now+1000,true);
   else {const repeated=await s.editSlot(live.id,c=>automation.runAutomation(c,now,mode==='direct-offline-flag',{stats:statsModule.stats}));assert(repeated.value.executed===0);}
   assert(JSON.stringify((await load(live.id)).current)===paid,'Repeated scheduler instant or settlement changed the committed current character');
   const envelope=await s.rawSlot(live.id),raw=JSON.stringify(envelope);equal(s.previewImport(raw).character,current);assert(JSON.stringify(await s.rawSlot(live.id))===raw);await peerRead(live.id,current);
   cases.push({action,mode,root,consumed:1,canonicalLedgerCount:a.ledger.counts[action],readerValid:true,wholeCurrentCompared:true,repeatedCurrentUnchanged:true,secondDocumentRead:true});
  }
  return {realIndexedDB:true,cases,normalization:'Only fixture character/fight/root identity plus optimization.automation and optimization.journal. Actual item debit, action count and budget item count are asserted separately; all other expansion/gameplay state stays compared.',fixture:'Provisioned stage, ordinary pills and durable native enemy. direct-offline-flag runs the scheduler with that flag; settle-forceOffline uses actual settleSlot. No natural progression or audio claim.'};
 });

 await check('R16 rejected budget drafts and late IndexedDB aborts expose no AUTO item root before one committed retry',async()=>{
  const cases=[];
  for(const action of ['AUTO-06','AUTO-07']){
   const now=Date.now(),live=await warm(startR16AutoItemFixture(createR16AutoItemCharacter(action,api,now),action,api,now)),id=live.id,item=itemFor(action),initial=JSON.stringify(live);let rejectedDraftRoot;
   const refusedBudget=await s.editSlot(id,c=>budget.executeBudgeted(c,action,{stones:'0',items:{}},draft=>{combat.consume(draft,item,now,true);rejectedDraftRoot=inspect(draft);},now,{stats:statsModule.stats}));
   assert(refusedBudget.value.ok===false&&refusedBudget.value.reason==='Chi phí thực tế khác báo giá'&&rejectedDraftRoot);assert(JSON.stringify((await load(id)).current)===initial,'Rejected budget draft escaped into committed gameplay');
   const operationId='r16-auto-item-'+action,before=JSON.stringify(await s.rawSlot(id)),oldAdd=IDBObjectStore.prototype.add;let handlerRan=false,refused=false,draftRoot;
   assert(await receipt(id,operationId)===null);
   IDBObjectStore.prototype.add=function(...args){if(this.name==='receipts')throw new DOMException('R16 synthetic late item commit failure','QuotaExceededError');return oldAdd.apply(this,args);};
   try{await s.editSlot(id,c=>{handlerRan=true;const result=automation.runAutomation(c,now,false,{stats:statsModule.stats});assert(result.executed===1);draftRoot=inspect(c);return result;},{operationId});}catch(error){refused=error.name==='QuotaExceededError';}finally{IDBObjectStore.prototype.add=oldAdd;}
   assert(handlerRan&&draftRoot&&refused,'Failure was not after canonical AUTO item execution');assert(JSON.stringify(await s.rawSlot(id))===before&&await receipt(id,operationId)===null,'Aborted transaction changed current/backup/revision or storage receipt');
   const paid=await s.editSlot(id,c=>automation.runAutomation(c,now,false,{stats:statsModule.stats}),{operationId});assert(!paid.duplicate&&paid.value.executed===1);const current=(await load(id)).current,root=inspect(current);equal(root,draftRoot);assert(current.inventory[item]===1&&await receipt(id,operationId));
   const raw=JSON.stringify(await s.rawSlot(id)),duplicate=await s.editSlot(id,()=>{throw Error('Duplicate operation reached AUTO item owner');},{operationId});assert(duplicate.duplicate&&JSON.stringify(await s.rawSlot(id))===raw);await peerRead(id,current);
   cases.push({action,root,budgetRejectedDraftHadRoot:true,budgetRejectedCurrentUnchanged:true,lateTransactionAbort:true,entireEnvelopeUnchangedOnAbort:true,storageReceiptAbsentOnAbort:true,retryAppliedOnce:true,duplicateHandlerNotCalled:true,duplicateEnvelopeUnchanged:true,secondDocumentRead:true});
  }
  return {realIndexedDB:true,cases,quotaIsInjected:true,scope:'Direct existing scheduler and budget owners; no runtime mocking. Only the IDB receipt-store add is made to throw after the character write is queued.'};
 });
}
