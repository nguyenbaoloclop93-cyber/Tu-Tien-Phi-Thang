// QA-only: the isolated dashboard supplies an already verified synthetic scope.
// Runtime modules and IndexedDB transactions are real; stage/resources are fixtures.
export const R15_COMBAT_EVENTS_GROUP_COUNT=4;

export function createR15CombatEventsFixture(kind,{e,s,levels,skills,companions,stats},now){
 const c=e.createCharacter({name:'R15 '+kind,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r15-combat-events-browser-'+kind},now);
 c.training=false;c.autoBreak=false;c.stage=37;c.realmLevel=levels.migratedLevel(37);c.stones='100000000';c.inventory.scrollPage=10000;c.inventory.essence=10000;c.dao.insight=10000;
 const learn=(id,owner='character')=>{skills.performSkill(c,owner,id,'learn','',now);skills.performSkill(c,owner,id,'equip','',now);};
 if(kind==='managed'){companions.performCompanion(c,'petUnlock','bt_ex_0',now);learn('v31.skill.beast.01','pet/bt_ex_0');learn('v31.skill.character.01');}
 if(kind==='victory')learn('v31.skill.character.01');
 if(kind==='legacy-item')c.inventory.hpPill=1;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.extensionForFuture={keep:['R15',8,3,6],kind};return s.readSave(c);
}
export function startR15CombatEventsFixture(c,kind,{combat,s},now){
 combat.startBattle(c,'wolf',now);
 const b=c.battle;if(kind!=='victory'){b.e.s.hp=b.e.hp=1000000;b.e.s.atk=1;}
 if(kind==='retreat-owner')b.strategy.retreat=100;
 if(kind==='legacy-item'){delete c.phamGioi;b.masterRules=1;delete b.masterRuntime;b.p.hp=c.hp=Math.floor(b.p.s.hp*.5);}
 return s.readSave(c);
}
export function normalizeR15CombatFixtureOwner(character){
 const c=structuredClone(character),owner=c.id,normalized='R15-fixture-owner';c.id=normalized;
 const battleId=value=>typeof value==='string'&&value.startsWith(owner+'/')?normalized+value.slice(owner.length):value;
 for(const record of [c.battle,c.journey?.lastFight]){
  if(!record)continue;
  if(record.receipt!==undefined)record.receipt=battleId(record.receipt);
  const events=record.combatEvents;
  if(events){
   const originalBattle=events.battleId;
   for(const row of events.roots){
    if(row.id!==JSON.stringify([row.characterId,originalBattle,row.kind,row.ordinal]))throw Error('Invalid fixture root ID before identity normalization');
    if(row.characterId===owner)row.characterId=normalized;
    row.id=JSON.stringify([row.characterId,battleId(originalBattle),row.kind,row.ordinal]);
   }
   events.battleId=battleId(originalBattle);
  }
  for(const share of record.loot?.shares||[])share.transaction=battleId(share.transaction);
 }
 if(c.journey?.receipts)c.journey.receipts=c.journey.receipts.map(battleId);
 return c;
}

export async function runR15CombatEventsBrowserGroups({cfg,check,assert,equal,wait,s,e,statsModule,settlement,rpc,rawPut,openDB}){
 const [combat,events,levels,skills,companions]=await Promise.all([
  'game/combat.js','game/combat-events.js','game/realm-level.js','game/site-master/skill-state.js','game/companions.js'
 ].map(file=>import(cfg.base+file)));
 const api={e,s,levels,skills,companions,combat,stats:statsModule.stats};
 const currentRecord=c=>c.battle||c.journey.lastFight;
 const inspect=c=>{const record=currentRecord(c),journal=record?.combatEvents;assert(journal&&events.validCombatEvents(journal,record),'Committed root journal is absent or invalid');assert(journal.roots.length<=64);equal(s.readSave(c),c);return journal;};
 const load=async id=>{const row=await s.rawSlot(id),selected=s.selectCopy(row);assert(!selected.recovered,'R15 fixture unexpectedly recovered backup');equal(s.readSave(row.current),row.current);return row;};
 const add=async(kind,now)=>{const c=startR15CombatEventsFixture(createR15CombatEventsFixture(kind,api,now),kind,api,now);await s.addSlot(c);return (await load(c.id)).current;};
 const operationReceipt=async(id,operationId)=>{
  const db=await openDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('receipts','readonly'),query=tx.objectStore('receipts').get([id,operationId]);query.onsuccess=()=>resolve(query.result??null);query.onerror=()=>reject(query.error);});}finally{db.close();}
 };
 const peerRead=async(id,expected)=>{const peer=await rpc('raw',{id});assert(!peer.error,'Second browser document failed to read R15 fixture');equal(peer.value.current,expected);};

 await check('R15 canonical combat roots and cast owners survive whole or partitioned IndexedDB settlement',async()=>{
  const now=Date.now(),base=createR15CombatEventsFixture('managed',api,now),split=structuredClone(base);split.id=crypto.randomUUID();
  for(const c of [base,split]){const ready=startR15CombatEventsFixture(c,'managed',api,now);assert(ready.battle.combatEvents===undefined);await s.addSlot(ready);}
  await s.editSlot(base.id,c=>e.advance(c,now+5000));const partitions=[1,137,599,600,975,1000,1241,2000,3750,4999,5000];
  for(const elapsed of partitions){await s.editSlot(split.id,c=>e.advance(c,now+elapsed));await load(split.id);}
  const whole=(await load(base.id)).current,parts=(await load(split.id)).current;
  equal(normalizeR15CombatFixtureOwner(whole),normalizeR15CombatFixtureOwner(parts),'Frame partition or storage reload changed the whole character beyond fixture identity');
  const ledger=inspect(whole),first=ledger.roots.find(row=>row.kind==='action'&&row.ordinal===1);assert(first&&first.actor==='character'&&first.at===600);
  equal(first.casts,[{ownerId:'character',skillId:'v31.skill.character.01'},{ownerId:'pet/bt_ex_0',skillId:'v31.skill.beast.01'}]);assert(ledger.roots.filter(row=>row.kind==='action'&&row.ordinal===1).length===1);
  assert(ledger.roots.some(row=>row.kind==='pulse'&&row.at===1000));assert(whole.battle.effectRoot.count===0,'Expected real pulse to have replaced the old budget');await peerRead(base.id,whole);
  const before=JSON.stringify((await load(base.id)).current);await settlement.settleSlot(s.editSlot,base.id,now+5000,false);assert(JSON.stringify((await load(base.id)).current)===before,'Repeated settlement timestamp changed a committed root or gameplay');
  return {realIndexedDB:true,secondDocumentRead:true,firstRoot:first,serial:ledger.serial,retained:ledger.roots.length,rootBudgetAlreadyReset:true,partitions,wholeCharacterCompared:true,normalizedOnly:'Fixture character id, owned fight receipt/id references and canonical root identity tuples',repeatedTimestampUnchanged:true,fixture:'High stage, managed character/pet loadouts and durable enemy are provisioned; this verifies actual owner execution, not natural progression or audio.'};
 });

 await check('R15 a late IndexedDB abort rolls back combat roots and retry commits each storage operation once',async()=>{
  const now=Date.now(),live=await add('managed',now),id=live.id,operationId='r15-combat-root-abort',before=JSON.stringify(await s.rawSlot(id)),oldAdd=IDBObjectStore.prototype.add;
  let handlerRan=false,refused=false,draftSerial=0;assert(await operationReceipt(id,operationId)===null);
  IDBObjectStore.prototype.add=function(...args){if(this.name==='receipts')throw new DOMException('R15 synthetic late combat commit failure','QuotaExceededError');return oldAdd.apply(this,args);};
  try{await s.editSlot(id,c=>{handlerRan=true;e.advance(c,now+1000);draftSerial=inspect(c).serial;return {serial:draftSerial};},{operationId});}catch(error){refused=error.name==='QuotaExceededError';}finally{IDBObjectStore.prototype.add=oldAdd;}
  assert(handlerRan&&draftSerial>0&&refused,'Injected failure did not occur after actual combat ownership');assert(JSON.stringify(await s.rawSlot(id))===before,'Aborted combat commit changed current, backup or revision');assert(await operationReceipt(id,operationId)===null,'Aborted storage operation receipt survived');
  const paid=await s.editSlot(id,c=>{e.advance(c,now+1000);return {serial:inspect(c).serial};},{operationId});assert(!paid.duplicate&&paid.value.serial===draftSerial);assert(await operationReceipt(id,operationId));
  const committed=JSON.stringify(await s.rawSlot(id)),duplicate=await s.editSlot(id,()=>{throw Error('Repeated storage receipt executed combat');},{operationId});assert(duplicate.duplicate&&JSON.stringify(await s.rawSlot(id))===committed,'Duplicate storage operation changed gameplay or roots');
  await peerRead(id,(await load(id)).current);
  return {realIndexedDB:true,quotaIsInjected:true,handlerRan:true,draftSerial,failedCharacterPutQueuedBeforeAbort:true,currentBackupRevisionUnchangedOnAbort:true,abortedOperationReceiptAbsent:true,retryCanonicalSerial:paid.value.serial,duplicateHandlerNotCalled:true,duplicateEnvelopeUnchanged:true,secondDocumentRead:true};
 });

 await check('R15 completed fights retain final roots including legacy manual items across IndexedDB reload',async()=>{
  const cases=[];
  for(const kind of ['victory','retreat-owner','legacy-item']){
   const now=Date.now(),live=await add(kind,now),id=live.id,initialBattle=structuredClone(live.battle);
   if(kind==='legacy-item'){
    await s.editSlot(id,c=>combat.consume(c,'hpPill',now));const active=(await load(id)).current;assert(inspect(active).sourcePills===1&&active.battle.pills===1);
    await s.editSlot(id,c=>combat.retreat(c,now));
   }else await s.editSlot(id,c=>e.advance(c,now+3000));
   const completed=(await load(id)).current,journal=inspect(completed);assert(completed.battle===null);assert(completed.journey.lastFight.result===(kind==='victory'?'win':'retreat'));
   if(kind==='legacy-item'){assert(!Object.hasOwn(completed.journey.lastFight,'pills'),'Legacy completed-fight gameplay fields were extended');assert(journal.sourcePills===1&&journal.roots.some(row=>row.kind==='item'&&row.ordinal===1));}
   if(kind==='retreat-owner'){assert(journal.serial===1&&journal.roots[0].kind==='action');equal(journal.roots[0].cues,[]);}
   if(kind==='victory')assert(journal.roots.some(row=>row.casts.some(cast=>cast.skillId==='v31.skill.character.01')));
   await peerRead(id,completed);const before=JSON.stringify(completed);
   await s.editSlot(id,c=>{c.battle=structuredClone(initialBattle);combat.retreat(c,c.lastAt);});assert(JSON.stringify((await load(id)).current)===before,'Paid battle replay changed its journal or gameplay');
   cases.push({kind,result:completed.journey.lastFight.result,serial:journal.serial,sourcePills:journal.sourcePills,legacyPillFieldAbsent:kind==='legacy-item'?true:null,paidBattleReplayUnchanged:true,secondDocumentRead:true});
  }
  return {realIndexedDB:true,cases,finalOwnerRootPersisted:true,reload:'Fresh IndexedDB read, strict reader and separate top-level browser document',fixture:'Victory uses actual combat with provisioned high stats; retreat-owner uses existing retreat policy; legacy-item is a valid Master1 turnRules1 save without phamGioi.'};
 });

 await check('R15 import keeps historical root ownership and future active or completed journals never fall back',async()=>{
  const now=Date.now(),live=await add('managed',now),id=live.id;
  await s.editSlot(id,c=>{e.advance(c,now+1000);c.battle.combatEvents.extension={keep:['ledger']};c.battle.combatEvents.roots[0].extension={keep:['root']};});
  const row=await load(id),text=JSON.stringify(await s.exportSlot(id)),original=JSON.stringify(await s.rawSlot(id)),preview=s.previewImport(text);equal(preview.character,row.current);assert(!preview.recovered&&preview.source==='current');
  const imported=await s.importSlot(text);assert(imported.id!==id);equal(imported.battle.combatEvents,row.current.battle.combatEvents);equal(imported.extensionForFuture,row.current.extensionForFuture);assert((await s.preservedSlots(imported.id)).some(x=>x.reason==='import-original'&&x.sourceText===text));assert(JSON.stringify(await s.rawSlot(id))===original);
  const oldIds=imported.battle.combatEvents.roots.map(root=>root.id);await s.editSlot(imported.id,c=>e.advance(c,now+1500));const advanced=(await load(imported.id)).current,ledger=inspect(advanced);
  equal(ledger.roots.slice(0,oldIds.length).map(root=>root.id),oldIds);assert(ledger.roots.slice(0,oldIds.length).every(root=>root.characterId===id));assert(ledger.roots.slice(oldIds.length).length>0&&ledger.roots.slice(oldIds.length).every(root=>root.characterId===imported.id));equal(ledger.extension,{keep:['ledger']});equal(ledger.roots[0].extension,{keep:['root']});
  const ended=await add('victory',now);await s.editSlot(ended.id,c=>e.advance(c,now+3000));const futureCases=[];
  for(const source of [row,await load(ended.id)]){
   const future=structuredClone(source),owner=future.id;currentRecord(future.current).combatEvents.version=2;
   // Also exercise precedence over the existing Beta incompatible-catalog guard.
   future.current.gameVersion='0.4.26-beta';future.current.inventory['r15-future-beta-only-item']=1;
   await rawPut(future);const futureRaw=JSON.stringify(await s.rawSlot(owner)),archives=JSON.stringify(await s.preservedSlots(owner)),slotsBefore=(await s.listSlots()).length,refusals=[];
   for(const [name,run]of [['readSave',()=>s.readSave(future.current)],['selectCopy',()=>s.selectCopy(future)],['previewImport',()=>s.previewImport(JSON.stringify(future))],['importSlot',()=>s.importSlot(JSON.stringify(future))],['editSlot',()=>s.editSlot(owner,()=>{throw Error('Future combat policy reached a writer callback');})]]){
    let refused=false;try{await run();}catch(error){refused=error instanceof s.NewerSave;}assert(refused,'Future combat primary was accepted or silently recovered by '+name);refusals.push(name);
   }
   assert(JSON.stringify(await s.rawSlot(owner))===futureRaw&&JSON.stringify(await s.preservedSlots(owner))===archives);assert((await s.listSlots()).length===slotsBefore,'Rejected future import created a slot');futureCases.push({location:source.current.battle?'active':'completed',version:2,refusals,validBackupUnused:true,primaryAndArchivesUnchanged:true});
  }
  return {realIndexedDB:true,saveVersion:8,databaseVersion:s.DATABASE_VERSION,importCreatedSeparateIdentity:true,historicalRootIdsUnchanged:true,newRootsBindImportedCharacter:true,unknownFieldsPreserved:['character','journal','root'],sourceTextArchived:true,futureCases,audioNotImplementedOrClaimed:true};
 });
}
