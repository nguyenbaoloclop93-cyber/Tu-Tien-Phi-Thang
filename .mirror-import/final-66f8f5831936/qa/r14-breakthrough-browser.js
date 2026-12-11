// Imported only by the isolated browser dashboard. Runtime modules, rendered
// controllers and IndexedDB transactions are real; resources are provisioned.
export const R14_BREAKTHROUGH_GROUP_COUNT=5;

export function createR14BreakthroughFixture(kind,{e,s,levels,trade,stats},now){
 const c=e.createCharacter({name:'R14 '+kind,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r14-breakthrough-'+kind},now);
 c.training=false;c.autoBreak=false;c.inventory.herb=100;c.inventory.mat01=100;c.stones='100000000';
 if(kind==='minor'){c.stage=levels.stageForLevel(1,11);c.realmLevel=11;}
 if(kind.startsWith('gate-')){
  c.stage=8;c.realmLevel=60;c.dao.ascension={completed:[2],active:null,finalComplete:false};
  const id=e.advanceInfo(c).id;trade.give(c,id,1,3,4);trade.give(c,id,1,3,5);
  if(kind==='gate-success')c.failures=10;else c.rng=1960;
 }
 c.qi=String(e.advanceInfo(c).need+123456789n);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.extensionForFuture={keep:['R14',8,3,6],kind};return s.readSave(c);
}

export function normalizeR14FixtureOwner(character){
 const c=structuredClone(character),owner=c.id;c.id='R14-fixture-owner';
 const normalize=row=>{
  if(!row)return;
  if(row.ownerId===owner)row.ownerId=c.id;
  if(typeof row.signature==='string'){const signature=JSON.parse(row.signature);if(signature[0]===owner)signature[0]=c.id;row.signature=JSON.stringify(signature);}
  normalize(row.preparation);
 };
 normalize(c.dao.breakthroughs?.prepared);for(const row of c.dao.breakthroughs?.receipts||[])normalize(row);return c;
}

export async function runR14BreakthroughBrowserGroups({cfg,check,assert,equal,wait,s,e,statsModule,settlement,rpc,rawPut,openDB}){
 const [receipts,levels,trade,views,actions,items]=await Promise.all([
  'game/breakthrough-receipts.js','game/realm-level.js','game/trades/state.js',
  'ui/cultivate-view.js','ui/cultivation-actions.js','game/items.js'
 ].map(file=>import(cfg.base+file)));
 const api={e,s,levels,trade,stats:statsModule.stats};
 const economic=c=>({id:c.id,stage:c.stage,level:c.realmLevel,qi:c.qi,stones:c.stones,inventory:c.inventory,qualities:c.trades.qualities,marks:c.trades.marks,rng:c.rng,failures:c.failures});
 const request=p=>({transactionId:p.id,expectedRevision:p.revision});
 const load=async id=>{const row=await s.rawSlot(id),selected=s.selectCopy(row);assert(!selected.recovered,'R14 fixture unexpectedly selected backup');equal(s.readSave(row.current),row.current);return row;};
 const operationReceipt=async(id,operationId)=>{
  const db=await openDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('receipts','readonly'),query=tx.objectStore('receipts').get([id,operationId]);query.onsuccess=()=>resolve(query.result??null);query.onerror=()=>reject(query.error);});}finally{db.close();}
 };
 const add=async(kind,now)=>{const c=createR14BreakthroughFixture(kind,api,now);await s.addSlot(c);await settlement.settleSlot(s.editSlot,c.id,now,false);return (await load(c.id)).current;};

 await check('R14 three-step rendered controls persist exact payments and reject stale or replayed attempts',async()=>{
  const frame=document.createElement('iframe');frame.title='R14 breakthrough steps';frame.style.width='375px';frame.style.height='1100px';document.body.append(frame);frame.src=cfg.base+'qa-render.html';
  await wait(()=>frame.contentDocument?.querySelector('#battle-root'),'R14 breakthrough frame');const doc=frame.contentDocument,target=doc.querySelector('#battle-root'),cases=[],preparedQuotes=[];
  try{
   for(const kind of ['novice','minor','gate-success','gate-failure']){
    const now=Date.now();let live=await add(kind,now);const id=live.id,initial=structuredClone(economic(live)),quote=e.advanceInfo(live),expected=structuredClone(live),expectedSuccess=e.breakthrough(expected,now),routes=[],notices=[],widths=[];
    assert(expectedSuccess===(kind!=='gate-failure'),'Canonical R14 fixture has the wrong success/failure outcome');
    const draw=()=>{const before=JSON.stringify(live);target.innerHTML=views.cultivation(live,{});assert(JSON.stringify(live)===before,'Rendering changed the receipt fixture');};
    const controller=actions.cultivationControls({ctx:{},get:()=>live,mutate:async fn=>{const result=await settlement.settleSlot(s.editSlot,id,now,false,fn);live=result.c;return result.value.result;},refresh:draw,go:route=>routes.push(route),notify:message=>notices.push(message),showSource(){}});
    const activate=async selector=>{const button=target.querySelector(selector);assert(button&&!button.disabled,'Missing active R14 control '+selector);const command=button.dataset.act;await controller.handle(command);return command;};
    const mobile=async phase=>{
     draw();const section=target.querySelector('[data-breakthrough-phase="'+phase+'"]');assert(section,'Missing R14 phase '+phase);
     for(const width of [320,375]){frame.style.width=width+'px';await new Promise(resolve=>setTimeout(resolve,20));assert(doc.documentElement.scrollWidth<=width+1,'R14 document overflow '+kind+'/'+phase+'/'+width);for(const node of section.querySelectorAll('h3,p,button')){const rect=node.getBoundingClientRect();assert(rect.left>=0&&rect.right<=width+1&&node.scrollWidth<=node.clientWidth+1,'R14 step text clipped '+kind+'/'+phase+'/'+width);}widths.push({phase,width});}
    };
    await mobile('prepare');await activate('[data-act="break"]');assert(routes.at(-1)==='cultivate');equal(economic(live),initial,'Preparation debited or rolled the fixture');
    live=(await load(id)).current;const prepared=structuredClone(live.dao.breakthroughs.prepared),command='breakAttempt:'+prepared.id+':'+prepared.revision;
    const peerPrepared=await rpc('raw',{id});assert(!peerPrepared.error);equal(peerPrepared.value.current.dao.breakthroughs.prepared,prepared,'Second browser document did not observe preparation');await mobile('attempt');
    // The quote changes after rendering. A stale button must abort its entire transaction.
    await s.editSlot(id,c=>{c.dao.foundationMode='steady';});live=(await load(id)).current;const staleRaw=JSON.stringify(await s.rawSlot(id));let stale=false;
    try{await controller.handle(command);}catch(error){stale=/thay đổi|chuẩn bị lại/.test(error.message);}assert(stale&&JSON.stringify(await s.rawSlot(id))===staleRaw,'Stale quote wrote payment, RNG or receipt');
    await s.editSlot(id,c=>{c.dao.foundationMode='quick';});live=(await load(id)).current;draw();await activate('[data-act="'+command+'"]');
    live=(await load(id)).current;const result=live.dao.breakthroughs.receipts[0];assert(result.success===expectedSuccess&&result.serial===1&&result.id===prepared.id);equal(economic(live),economic(expected),'Receipt wrapper changed canonical payment, RNG or level');
    assert(BigInt(initial.qi)-BigInt(live.qi)===BigInt(result.spent.qi));assert(BigInt(initial.stones)-BigInt(live.stones)===BigInt(result.spent.stones));
    for(const [item,count]of Object.entries(result.spent.items))assert(initial.inventory[item]-live.inventory[item]===count);
    if(kind.startsWith('gate-')){equal(result.spent.inputs,[{id:quote.id,count:1,pool:'graded',grade:3,mark:4}]);equal(live.trades.marks[quote.id][3],{5:1});}
    const peerResult=await rpc('raw',{id});assert(!peerResult.error);equal(peerResult.value.current.dao.breakthroughs,live.dao.breakthroughs);await mobile('stabilize');
    for(const input of result.spent.inputs){assert(target.textContent.includes(items.GOODS[input.id]?.name||input.id));if(input.mark!==null)assert(target.textContent.includes('Đan văn '+input.mark));}
    const paid=JSON.stringify(live);await controller.handle(command);assert(JSON.stringify((await load(id)).current)===paid,'Repeated canonical attempt changed a paid character');
    const beforeAck=structuredClone(economic(live)),ack=await activate('[data-act^="breakStabilize:"]');equal(economic(live),beforeAck,'Stabilization granted or debited gameplay');assert(receipts.breakthroughPhase(live,e.advanceInfo(live)).phase==='prepare');
    const stable=JSON.stringify((await load(id)).current);await controller.handle(ack);assert(JSON.stringify((await load(id)).current)===stable,'Repeated stabilization changed the character');equal(live.extensionForFuture,{keep:['R14',8,3,6],kind});equal(notices,[]);
    cases.push({kind,success:result.success,from:result.from,to:result.to,spent:result.spent,serial:result.serial,widths,staleQuoteAborted:true,replayUnchanged:true,secondDocumentRead:true});
   }
   for(const minGrade of [3,5]){
    const now=Date.now(),fixture=createR14BreakthroughFixture('gate-failure',api,now),pillId=e.advanceInfo(fixture).id;
    trade.give(fixture,pillId,2,1);trade.give(fixture,pillId,2,5);await s.addSlot(s.readSave(fixture));
    await settlement.settleSlot(s.editSlot,fixture.id,now,false);await s.editSlot(fixture.id,c=>e.prepareBreakthrough(c,{expectedRevision:0,minGrade},now));
    let live=(await load(fixture.id)).current;const id=live.id,prepared=live.dao.breakthroughs.prepared,quote=e.advanceInfo(live,minGrade),fallback=e.advanceInfo(live),raw=JSON.stringify(await s.rawSlot(id));
    assert(fallback.grade===1&&fallback.chance===85&&quote.grade===minGrade&&quote.chance===95,'Prepared-grade fixture must distinguish the two quotes');
    const peer=await rpc('raw',{id});assert(!peer.error);equal(peer.value.current.dao.breakthroughs.prepared,prepared,'Second document lost the prepared grade');
    const characterBefore=JSON.stringify(live);target.innerHTML=views.cultivation(live,{});assert(JSON.stringify(live)===characterBefore,'Rendering a prepared quote changed character state');assert(target.querySelector('[data-breakthrough-phase="attempt"]'));
    const detail=label=>[...target.querySelectorAll('dl.details dt')].find(node=>node.textContent===label)?.nextElementSibling?.textContent;
    const displayedChance=detail('Tỷ lệ thành công'),displayedComponents=detail('Cơ sở / bồi dưỡng / đan');
    assert(displayedChance==='95%','Reloaded preparation displayed the lower-grade 85% chance');
    assert(displayedComponents==='80 / 0 / '+(minGrade*5),'Reloaded preparation displayed the lower-grade pill contribution');
    assert(JSON.stringify(await s.rawSlot(id))===raw,'Reading or rendering a prepared quote changed the envelope');
    const lowerGradeBefore=live.trades.qualities[pillId][1],selectedGradeBefore=live.trades.qualities[pillId][minGrade],notices=[];
    const controller=actions.cultivationControls({ctx:{},get:()=>live,mutate:async fn=>{const result=await settlement.settleSlot(s.editSlot,id,now,false,fn);live=result.c;return result.value.result;},refresh:()=>{target.innerHTML=views.cultivation(live,{});},go(){},notify:message=>notices.push(message),showSource(){}});
    const button=target.querySelector('[data-act="breakAttempt:'+prepared.id+':'+prepared.revision+'"]');assert(button&&!button.disabled);await controller.handle(button.dataset.act);
    live=(await load(id)).current;const paid=live.dao.breakthroughs.receipts[0];assert(paid.spent.inputs[0].grade===minGrade&&live.trades.qualities[pillId][minGrade]===selectedGradeBefore-1);assert(live.trades.qualities[pillId][1]===lowerGradeBefore);equal(notices,[]);
    preparedQuotes.push({minGrade,defaultChance:fallback.chance,displayedChance,displayedComponents,paidGrade:paid.spent.inputs[0].grade,realIndexedDBReload:true,secondDocumentRead:true,lowerGradeLotUnchanged:true,renderLeftEnvelopeUnchanged:true});
   }
  }finally{frame.remove();}
  return {realIndexedDB:true,renderedControllers:true,cases,preparedQuotes,fixture:'Resources, stage and gate prerequisites are provisioned; gate success uses existing pity and failure uses a fixed engine seed. Prepared minGrade 3/5 uses the canonical API before reload; the displayed quote and attempt then use real view/controller code. Reload means a new IndexedDB read plus strict reader and a second browser document read. This is not a natural-progression or full-app click journey.'};
 });

 await check('R14 failed commits and writer takeover roll back preparation, payment and both receipt layers',async()=>{
  const now=Date.now();let live=await add('gate-failure',now);const id=live.id,prepareOp='r14-prepare-abort',attemptOp='r14-attempt-abort',aborts=[];
  const abortAtOperationReceipt=async(operationId,change)=>{
   const before=JSON.stringify(await s.rawSlot(id)),oldAdd=IDBObjectStore.prototype.add;let refused=false,handlerRan=false,draftResult;
   assert(await operationReceipt(id,operationId)===null);
   IDBObjectStore.prototype.add=function(...args){if(this.name==='receipts')throw new DOMException('R14 synthetic late commit failure','QuotaExceededError');return oldAdd.apply(this,args);};
   try{await s.editSlot(id,c=>{handlerRan=true;draftResult=change(c);return draftResult;},{operationId});}catch(error){refused=error.name==='QuotaExceededError';}finally{IDBObjectStore.prototype.add=oldAdd;}
   assert(handlerRan&&refused&&draftResult,'Failure must occur after the canonical handler, at the operation receipt store');assert(JSON.stringify(await s.rawSlot(id))===before,'Failed commit changed current, backup or revision');assert(await operationReceipt(id,operationId)===null,'Aborted operation receipt survived');aborts.push({operationId,handlerRan,realTransactionAbort:true,entireEnvelopeUnchanged:true});
  };
  await abortAtOperationReceipt(prepareOp,c=>e.prepareBreakthrough(c,{expectedRevision:0,minGrade:3},now));
  const preparedWrite=await s.editSlot(id,c=>e.prepareBreakthrough(c,{expectedRevision:0,minGrade:3},now),{operationId:prepareOp});assert(!preparedWrite.duplicate);const prepared=preparedWrite.c.dao.breakthroughs.prepared,req=request(prepared),beforeAttempt=structuredClone(preparedWrite.c);
  await abortAtOperationReceipt(attemptOp,c=>e.attemptBreakthrough(c,req,now));
  const paid=await s.editSlot(id,c=>e.attemptBreakthrough(c,req,now),{operationId:attemptOp});assert(!paid.duplicate&&paid.c.dao.breakthroughs.serial===1);assert(beforeAttempt.inventory[paid.value.spent.inputs[0].id]-paid.c.inventory[paid.value.spent.inputs[0].id]===1);assert(await operationReceipt(id,attemptOp));
  const committed=JSON.stringify(await s.rawSlot(id)),duplicate=await s.editSlot(id,()=>{throw Error('Repeated storage receipt executed the breakthrough handler');},{operationId:attemptOp});assert(duplicate.duplicate&&JSON.stringify(await s.rawSlot(id))===committed);
  const other=await add('minor',now);await s.editSlot(other.id,c=>e.prepareBreakthrough(c,{expectedRevision:0},now));const owner=await s.acquireWriter(other.id),taken=await rpc('acquire',{id:other.id,takeover:true});assert(!taken.error&&taken.value.epoch===owner.epoch+1);
  try{const before=JSON.stringify(await s.rawSlot(other.id)),pending=(await load(other.id)).current.dao.breakthroughs.prepared;let ran=false,fenced=false;try{await s.editSlot(other.id,c=>{ran=true;return e.attemptBreakthrough(c,request(pending),now);});}catch(error){fenced=error instanceof s.WriterConflict;}assert(fenced&&!ran&&JSON.stringify(await s.rawSlot(other.id))===before,'Stale writer reached the breakthrough owner or changed the save');}finally{const released=await rpc('release',{id:other.id});assert(!released.error);}
  return {realIndexedDB:true,aborts,quotaIsInjected:true,failedCharacterPutQueuedBeforeAbort:true,operationReceiptRetryAppliedOnce:true,canonicalSerial:paid.c.dao.breakthroughs.serial,separateTopLevelWriterTakeover:true,staleWriterHandlerNotCalled:true};
 });

 await check('R14 automatic attempts at one timestamp keep distinct receipts and exact partitioned save state',async()=>{
  const now=Date.now(),base=createR14BreakthroughFixture('novice',api,now);base.training=true;base.autoBreak=true;base.inventory.herb=3;base.inventory.mat01=0;
  const split=structuredClone(base);split.id=crypto.randomUUID();for(const c of [base,split]){e.prepareBreakthrough(c,{expectedRevision:0},now);await s.addSlot(c);}
  const stale=request(base.dao.breakthroughs.prepared);await s.editSlot(base.id,c=>e.advance(c,now+1000));for(const elapsed of [1,137,500,1000])await s.editSlot(split.id,c=>e.advance(c,now+elapsed));
  const whole=(await load(base.id)).current,parts=(await load(split.id)).current;equal(normalizeR14FixtureOwner(whole),normalizeR14FixtureOwner(parts),'Partitioning changed receipts, gameplay or RNG beyond fixture owner identity');
  const ledger=whole.dao.breakthroughs;assert(whole.realmLevel===3&&ledger.serial===3&&ledger.prepared===null&&ledger.receipts.length===3);assert(new Set(ledger.receipts.map(r=>r.id)).size===3);assert(ledger.receipts.every(r=>r.at===now&&r.success&&r.spent.items.herb===1));
  const before=JSON.stringify(await s.rawSlot(base.id));let rejected=false;try{await s.editSlot(base.id,c=>e.attemptBreakthrough(c,stale,now+1000));}catch(error){rejected=/chuẩn bị|thay đổi/.test(error.message);}assert(rejected&&JSON.stringify(await s.rawSlot(base.id))===before,'Superseded manual preparation changed automatic progress');
  return {realIndexedDB:true,attempts:3,sameTimestamp:now,ids:ledger.receipts.map(r=>r.id),partitions:[1,137,500,1000],wholeCharacterCompared:true,normalizedOnly:'Fixture character id and its owned receipt/signature owner fields',stalePreparationAborted:true,fixture:'Three herbs and no next-stage material bound the existing automatic engine to three novice attempts. No new scheduler or natural-progression claim.'};
 });

 await check('R14 import preserves receipt metadata and unknown fields while a future primary never falls back',async()=>{
  const now=Date.now(),live=await add('minor',now),id=live.id;
  const prepared=await s.editSlot(id,c=>{const p=e.prepareBreakthrough(c,{expectedRevision:0},now);c.dao.breakthroughs.extension={keep:['ledger']};c.dao.breakthroughs.prepared.extension={keep:['preparation']};return p;});
  const req=request(prepared.value);await s.editSlot(id,c=>{const result=e.attemptBreakthrough(c,req,now);c.dao.breakthroughs.receipts[0].extension={keep:['receipt']};return result;});
  const row=await load(id),text=JSON.stringify(await s.exportSlot(id)),original=JSON.stringify(await s.rawSlot(id)),preview=s.previewImport(text);equal(preview.character,row.current);assert(!preview.recovered&&preview.source==='current');
  const imported=await s.importSlot(text);assert(imported.id!==id);equal(imported.dao.breakthroughs,row.current.dao.breakthroughs);equal(imported.extensionForFuture,row.current.extensionForFuture);equal(imported.dao.breakthroughs.receipts[0].preparation.extension,{keep:['preparation']});assert(receipts.breakthroughPhase(imported,e.advanceInfo(imported)).phase==='prepare');assert((await s.preservedSlots(imported.id)).some(x=>x.reason==='import-original'&&x.sourceText===text));assert(JSON.stringify(await s.rawSlot(id))===original);
  const importedRaw=JSON.stringify(await s.rawSlot(imported.id));let replayRefused=false;try{await s.editSlot(imported.id,c=>e.attemptBreakthrough(c,req,now));}catch(error){replayRefused=/nhân vật/.test(error.message);}assert(replayRefused&&JSON.stringify(await s.rawSlot(imported.id))===importedRaw,'Import replayed an historical attempt');
  const future=structuredClone(row);future.current.dao.breakthroughs.version=2;await rawPut(future);const futureRaw=JSON.stringify(await s.rawSlot(id)),archives=JSON.stringify(await s.preservedSlots(id)),beforeIds=(await s.listSlots()).map(x=>x.id).sort(),refusals=[];
  for(const [name,run]of [['readSave',()=>s.readSave(future.current)],['selectCopy',()=>s.selectCopy(future)],['previewImport',()=>s.previewImport(JSON.stringify(future))],['importSlot',()=>s.importSlot(JSON.stringify(future))],['editSlot',()=>s.editSlot(id,()=>{throw Error('Future receipt policy reached a write callback');})]]){
   let refused=false;try{await run();}catch(error){refused=error instanceof s.NewerSave;}assert(refused,'Future primary was accepted or silently recovered by '+name);refusals.push(name);
  }
  assert(JSON.stringify(await s.rawSlot(id))===futureRaw&&JSON.stringify(await s.preservedSlots(id))===archives);
  const afterIds=(await s.listSlots()).map(x=>x.id).sort(),slotDiagnostic=JSON.stringify({beforeIds,afterIds,addedIds:afterIds.filter(x=>!beforeIds.includes(x)),removedIds:beforeIds.filter(x=>!afterIds.includes(x))});
  assert(afterIds.length===beforeIds.length,'Rejected import changed the slot count: '+slotDiagnostic);equal(afterIds,beforeIds,'Rejected import changed slot identities: '+slotDiagnostic);
  return {realIndexedDB:true,saveVersion:8,databaseVersion:s.DATABASE_VERSION,unknownFieldsPreserved:['character','ledger','preparation','receipt'],importCreatedSeparateIdentity:true,sourceTextArchived:true,importCannotReplay:true,futurePolicy:2,refusals,validBackupUnused:true,futurePrimaryAndArchivesUnchanged:true,slotCountAndIdentitiesUnchanged:true};
 });

 await check('R14 committed breakthrough glow is bounded, replay-safe and silent under motion or budget suppression',async()=>{
  const effects=await import(cfg.base+'ui/breakthrough-effects.js'),frame=document.createElement('iframe');frame.title='R14 committed breakthrough glow';frame.style.width='375px';frame.style.height='1000px';document.body.append(frame);frame.src=cfg.base+'qa-render.html';
  await wait(()=>frame.contentDocument?.querySelector('#battle-root'),'R14 glow frame');const doc=frame.contentDocument,target=doc.querySelector('#battle-root'),cases=[];
  await wait(()=>{try{return [...doc.styleSheets].some(sheet=>sheet.href?.includes('/breakthrough-effects.css')&&sheet.cssRules.length>0);}catch{return false;}},'Actual R14 glow stylesheet');
  assert(!frame.contentWindow.matchMedia('(prefers-reduced-motion: reduce)').matches,'Normal-motion profile is required to measure emission before the explicit reduced-motion control');
  let cleanupMeasured=false;
  try{
   for(const width of [320,375])for(const mode of ['quality','balanced','economy','motion','reduced','paused','failure']){
    frame.style.width=width+'px';const now=Date.now(),kind=mode==='failure'?'gate-failure':'minor';let live=await add(kind,now),route='cultivate';
    const ctx={performance:['quality','balanced','economy'].includes(mode)?mode:'quality',motion:mode==='motion',paused:mode==='paused'},fx=effects.createBreakthroughEffects({get:()=>live,context:()=>ctx,page:()=>route,doc});
    doc.documentElement.dataset.uiMotion=mode==='reduced'?'reduce':'normal';
    const draw=()=>{const before=JSON.stringify(live);target.innerHTML=views.cultivation(live,{});assert(JSON.stringify(live)===before);};
    const observe=()=>{const before=JSON.stringify(live),result=fx.sync();assert(JSON.stringify(live)===before,'Glow changed committed character bytes');assert(doc.querySelectorAll('.breakthrough-fx-glow').length<=1,'More than one breakthrough glow exists');return result;};
    try{
     draw();assert(observe().emitted===0);
     const prepared=await s.editSlot(live.id,c=>e.prepareBreakthrough(c,{expectedRevision:0,minGrade:mode==='failure'?3:1},now));live=prepared.c;draw();assert(observe().emitted===0);
     target.querySelector('[data-breakthrough-phase="attempt"]').scrollIntoView({block:'center'});await new Promise(resolve=>setTimeout(resolve,30));
     const paid=await s.editSlot(live.id,c=>e.attemptBreakthrough(c,request(prepared.value),now));live=paid.c;draw();const raw=JSON.stringify(await s.rawSlot(live.id)),result=observe(),shouldEmit=mode==='quality'||mode==='balanced';
     assert(result.emitted===(shouldEmit?1:0)&&result.visible===(shouldEmit?1:0),'Wrong glow emission for '+mode+'/'+width);
     assert(target.querySelector('[data-breakthrough-phase="stabilize"] [role="status"]'),'Static result summary was replaced by effects');
     if(shouldEmit){
      const layer=doc.querySelector('.breakthrough-fx-layer'),glow=doc.querySelector('.breakthrough-fx-glow'),style=frame.contentWindow.getComputedStyle(layer),glowStyle=frame.contentWindow.getComputedStyle(glow),n=key=>Number.parseFloat(glow.style[key]);
      assert(layer.getAttribute('aria-hidden')==='true'&&layer.hasAttribute('inert')&&style.pointerEvents==='none'&&style.position==='fixed'&&style.overflow==='hidden');
      assert(glowStyle.pointerEvents==='none'&&glowStyle.animationName==='breakthrough-fx-glow');
      assert(n('left')>=0&&n('top')>=0&&n('width')>0&&n('width')<=640&&n('height')>0&&n('height')<=360);
      assert(n('left')+n('width')<=doc.documentElement.clientWidth+1&&n('top')+n('height')<=doc.documentElement.clientHeight+1,'Glow frame exceeds its clipped viewport');
      if(!cleanupMeasured){await wait(()=>doc.querySelectorAll('.breakthrough-fx-glow').length===0,'R14 glow timeout cleanup',2000);cleanupMeasured=true;assert(observe().emitted===0);}
     }
     assert(observe().emitted===0,'Repeated sync emitted the same receipt');draw();assert(observe().emitted===0,'Rerender replayed an old receipt');
     route='bag';assert(observe().visible===0);route='cultivate';assert(observe().emitted===0,'Returning to cultivation replayed a receipt');
     ctx.performance='quality';ctx.motion=false;ctx.paused=false;doc.documentElement.dataset.uiMotion='normal';assert(observe().emitted===0,'Re-enabling effects queued a suppressed receipt');
     fx.reset();assert(observe().emitted===0,'Load/reset replayed an historical receipt');assert(JSON.stringify(await s.rawSlot(live.id))===raw,'Presentation changed the IndexedDB envelope');
     assert(doc.documentElement.scrollWidth<=width+1);cases.push({mode,width,emitted:result.emitted,visiblePeak:result.visible,staticSummary:true,receiptSuccess:live.dao.breakthroughs.receipts[0].success,replayEmitted:0,saveEnvelopeUnchanged:true});
    }finally{fx.dispose();assert(doc.querySelectorAll('.breakthrough-fx-glow').length===0);delete doc.documentElement.dataset.uiMotion;}
   }
   // A single committed auto batch can contain several successes. Only its current summary gets one glow.
   const now=Date.now(),c=createR14BreakthroughFixture('novice',api,now);c.autoBreak=true;c.training=true;c.inventory.herb=3;c.inventory.mat01=0;await s.addSlot(c);let live=(await load(c.id)).current;
   const fx=effects.createBreakthroughEffects({get:()=>live,context:()=>({performance:'quality'}),page:()=> 'cultivate',doc});
   try{
    target.innerHTML=views.cultivation(live,{});assert(fx.sync().emitted===0);target.querySelector('[data-breakthrough-phase="prepare"]').scrollIntoView({block:'center'});await new Promise(resolve=>setTimeout(resolve,30));
    await s.editSlot(c.id,x=>e.advance(x,now+1000));live=(await load(c.id)).current;assert(live.dao.breakthroughs.serial===3);target.innerHTML=views.cultivation(live,{});const before=JSON.stringify(live),observed=fx.sync();assert(observed.emitted===1&&observed.visible===1&&doc.querySelectorAll('.breakthrough-fx-glow').length===1);assert(fx.sync().emitted===0);assert(JSON.stringify(live)===before);
    const imported=await s.importSlot(JSON.stringify(live));live=imported;target.innerHTML=views.cultivation(live,{});assert(fx.sync().emitted===0&&doc.querySelectorAll('.breakthrough-fx-glow').length===0,'Imported history or character switch played a glow');
    cases.push({mode:'three-auto-successes-one-commit',width:375,serial:3,emitted:1,visiblePeak:1,importAndCharacterSwitchEmitted:0});
   }finally{fx.dispose();}
  }finally{frame.remove();}
  assert(cleanupMeasured,'Actual timeout cleanup was not observed');
  return {realIndexedDB:true,actualDOM:true,actualCSS:true,actualEngineReceipts:true,cases,maximumGlowNodes:1,timeoutCleanupObserved:true,staticSummaryRetained:true,gameStateAndRNGUnchangedByObserver:true,reducedMotionControl:'Existing document data-ui-motion=reduce, plus context motion flag; OS preference is recorded and required normal for positive-emission cases.',scope:'Isolated real module and cultivation markup after actual commits; app-level hookup and natural progression are not inferred from this group.'};
 });
}
