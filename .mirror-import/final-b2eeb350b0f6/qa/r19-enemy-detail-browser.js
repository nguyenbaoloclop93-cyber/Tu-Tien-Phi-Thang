// Native DOM acceptance uses exact application dialog functions, real battle
// commands and real IndexedDB. Fixtures are provisioned; no earned unlock claim.
export const R19_ENEMY_DETAIL_GROUP_COUNT=3;

export function nativeEnemyDialogAdapter(appSource,runtimePrefix){
 const slice=(from,to)=>{const start=appSource.indexOf(from),end=appSource.indexOf(to,start+from.length);if(start<0||end<0||appSource.indexOf(from,start+from.length)>=0)throw Error('Application enemy-dialog boundary changed: '+from);return appSource.slice(start,end);};
 const patch=slice('function patch(el, newEl) {','function refresh(force=false) {');
 const dialog=slice('function show(html, name) {',"modal.addEventListener('close', () => {");
 if(!dialog.includes('function updateEnemyDialog(html)')||!dialog.includes('masterSkillUI.closeEnemyDetail()')||!appSource.includes('masterSkillUI.syncEnemyDetail();'))throw Error('Application enemy-dialog lifecycle integration is missing');
 return 'import {reconcileMasterArt} from '+JSON.stringify(runtimePrefix+'ui/master-art.js')+';\nexport function createNativeEnemyDialogAdapter(document,modal){\nlet masterSkillUI,screen="";\n'+patch+dialog+'\nmodal.addEventListener("close",()=>{if(modal.open)return;masterSkillUI.closeEnemyDetail();screen="";});\nreturn {show,update:updateEnemyDialog,close,isOpen:()=>modal.open&&screen==="masterEnemyDetail",bindControls:ui=>{masterSkillUI=ui;}};\n}\n';
}

export function createR19EnemyDetailFixture({e,s,stats,levels,battle,world},now){
 const id='ascensionkeeper',enemy=world.ENEMIES[id],c=e.createCharacter({name:'R19 đối thủ đang sống',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'enemy-art-'+id+'-2'},now);
 c.training=false;c.stage=40;c.realmLevel=levels.migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area=enemy.area;c.journey.visits[enemy.area]=10;if(enemy.rank==='hidden')c.journey.hidden[enemy.area]=true;
 c.extensionForFuture={keep:['r19-enemy-sheet',8,3]};battle.startBattle(c,id,now,false,2);return s.readSave(c);
}

export async function runR19EnemyDetailBrowserGroups({cfg,check,assert,equal,wait,s,e,statsModule,settlement,rpc}){
 const [views,sheets,battle,levels,world,adapter]=await Promise.all([
  import(cfg.base+'ui/master-skill-views.js'),import(cfg.base+'ui/enemy-detail-sheet.js'),import(cfg.base+'game/combat.js'),
  import(cfg.base+'game/realm-level.js'),import(cfg.base+'game/world.js'),import('/_qa/r19-enemy-dialog-adapter.js')
 ]);
 const fixture=now=>createR19EnemyDetailFixture({e,s,stats:statsModule.stats,levels,battle,world},now);
 const peerRead=async id=>{const reply=await rpc('raw',{id});assert(!reply.error);equal(reply.value,await s.rawSlot(id));};
 const rejected=async(fn,pattern)=>{let error;try{await fn();}catch(caught){error=caught;}assert(error&&pattern.test(String(error.message)),'Queued command did not reject its old battle');return String(error.message);};
 const nextFight=(c,at)=>{battle.retreat(c,at);battle.startBattle(c,'ascensionkeeper',at+1,false,2);return s.readSave(c);};
 async function surface(now,title){
  const c=fixture(now);await s.addSlot(c);let live=(await s.rawSlot(c.id)).current,pending=Promise.resolve(),beforeWrite=null;
  const counters={show:0,update:0,attempts:0,commits:0,restores:0},frame=document.createElement('iframe');frame.title=title;frame.style.cssText='width:375px;height:1000px;border:0';frame.src=cfg.base+'qa-render.html';document.body.append(frame);
  try{
   await wait(()=>frame.contentDocument?.querySelector('#battle-root'),title+' frame');const doc=frame.contentDocument,main=doc.querySelector('#battle-root');main.id='main';main.tabIndex=-1;doc.documentElement.dataset.gate='open';
   await wait(()=>{try{return [...doc.styleSheets].some(sheet=>sheet.href&&new URL(sheet.href).pathname.endsWith('/master-assets.css')&&sheet.cssRules.length>0);}catch{return false;}},title+' styles');
   const modal=doc.createElement('dialog');modal.id='modal';doc.body.append(modal);const native=adapter.createNativeEnemyDialogAdapter(doc,modal);
   const draw=()=>{main.innerHTML=views.masterCombatGrid(live);},refresh=()=>{draw();ui.syncEnemyDetail();};
   const ui=views.masterSkillControls({ctx:{},get:()=>live,show:(...args)=>{counters.show++;native.show(...args);},refresh,notify(){},mutate:async fn=>{counters.attempts++;if(beforeWrite){const run=beforeWrite;beforeWrite=null;await run();}const result=await settlement.settleSlot(s.editSlot,c.id,now,false,fn);live=result.c;counters.commits++;return result.value.result;},enemyDialog:{isOpen:native.isOpen,update:(...args)=>{counters.update++;native.update(...args);},close:native.close,rememberFocus:()=>doc.activeElement,restoreFocus:(selection,origin)=>{counters.restores++;sheets.restoreEnemyDetailFocus({selection,origin,get:()=>live,document:doc,dialog:modal});}}});
   native.bindControls(ui);main.onclick=event=>{const button=event.target.closest('[data-act^="masterEnemyDetail:"]');if(button){event.preventDefault();pending=ui.prepare(button.dataset.act)();}};modal.onclick=event=>{const button=event.target.closest('[data-act]');if(!button)return;event.preventDefault();if(button.dataset.act==='close')native.close();else{const command=ui.prepare(button.dataset.act);if(command)pending=command();}};draw();
   return {id:c.id,frame,doc,main,modal,native,ui,counters,draw,refresh,get:()=>live,reload:async()=>{live=(await s.rawSlot(c.id)).current;return live;},beforeWrite:fn=>{beforeWrite=fn;},open:async slot=>{const opener=main.querySelector('[data-act="masterEnemyDetail:'+slot+'"]');assert(opener&&!opener.disabled,'Missing actual enemy opener');opener.focus();opener.click();await pending;assert(modal.open&&modal.querySelector('h2'),'Native enemy dialog did not open');return opener;},remove:()=>{ui.discardEnemyDetail();if(modal.open)modal.close();frame.remove();}};
  }catch(error){frame.remove();throw error;}
 }

 await check('R19 native enemy sheet updates committed HP without reopening or losing focused controls',async()=>{
  const now=Date.now(),host=await surface(now,'R19 live enemy sheet');
  try{
   await host.open(0);const focus=host.modal.querySelector('[data-act="masterFocus:0"]');assert(focus&&!focus.disabled);focus.focus();assert(host.doc.activeElement===focus);
   const initial=host.get().battle.squad[0].actor.hp;await s.editSlot(host.id,c=>{for(let i=0;i<20&&c.battle?.squad[0].actor.hp===initial;i++)battle.battleSlice(c,battle.nextBattleEvent(c.battle),now+1000);assert(c.battle&&c.battle.squad[0].actor.hp<initial,'Canonical combat did not damage the selected unit');});
   await host.reload();const raw=JSON.stringify(await s.rawSlot(host.id)),state=JSON.stringify(host.get()),unit=host.get().battle.squad[0];host.refresh();
   const hp=[...host.modal.querySelectorAll('dt')].find(node=>node.textContent==='Sinh mệnh')?.nextElementSibling?.textContent;assert(hp===unit.actor.hp+' / '+unit.actor.s.hp,'Open sheet retains old HP');assert(host.modal.open&&host.counters.show===1&&host.counters.update===1,'Live HP update reopened or skipped the dialog');assert(host.doc.activeElement===focus&&host.modal.contains(host.doc.activeElement),'Committed refresh lost the focused control');host.refresh();assert(host.counters.update===1,'Unchanged committed state repainted the dialog');
   assert(host.counters.attempts===0&&host.counters.commits===0&&JSON.stringify(host.get())===state&&JSON.stringify(await s.rawSlot(host.id))===raw,'Read-only sheet refresh wrote gameplay');await peerRead(host.id);
   return {realIndexedDB:true,canonicalBattleDamage:true,hpBefore:initial,hpAfter:unit.actor.hp,nativeDialogOpen:true,showCalls:host.counters.show,livePatches:host.counters.update,focusedNodePreserved:true,applicationDialogFunctions:'Extracted unchanged from this run app.js',sheetWriterCalls:0,wholeCommittedEnvelopeUnchanged:true,secondDocumentRead:true,trustedTabOrEscape:false,fixture:'Provisioned endgame two-opponent battle; native dialog and programmatic focus, no natural unlock claim.'};
  }finally{host.remove();}
 });

 await check('R19 native dialog cancel restores the current opener and ended combat returns focus to main',async()=>{
  const now=Date.now(),host=await surface(now,'R19 enemy close focus');
  try{
   const original=await host.open(1),raw=JSON.stringify(await s.rawSlot(host.id));host.draw();const current=host.main.querySelector('[data-act="masterEnemyDetail:1"]');assert(current!==original&&!original.isConnected,'Opener was not replaced by render');let cancels=0;host.modal.addEventListener('cancel',()=>{cancels++;});assert(typeof host.modal.requestClose==='function','Browser has no native dialog requestClose');host.modal.requestClose();await wait(()=>!host.modal.open&&host.doc.activeElement===current,'R19 native cancel focus restoration');assert(cancels===1&&host.counters.restores===1,'Native cancel did not follow close lifecycle');assert(JSON.stringify(await s.rawSlot(host.id))===raw);
   await host.open(1);await s.editSlot(host.id,c=>battle.retreat(c,now+100));await host.reload();const ended=JSON.stringify(await s.rawSlot(host.id)),state=JSON.stringify(host.get());host.refresh();await wait(()=>!host.modal.open&&host.doc.activeElement===host.main,'R19 removed target main focus');assert(!host.get().battle&&host.counters.restores===2&&host.counters.attempts===0,'Ended battle left a stale detail sheet');host.ui.syncEnemyDetail();assert(host.counters.restores===2,'Repeated refresh restored focus twice');assert(JSON.stringify(host.get())===state&&JSON.stringify(await s.rawSlot(host.id))===ended);await peerRead(host.id);
   return {realIndexedDB:true,nativeCancelEvents:cancels,currentOpenerRestored:true,disconnectedOriginalReplaced:true,retreatCommitted:true,removedTargetReturnsToMain:true,restoreCalls:host.counters.restores,sheetWriterCalls:0,wholeCommittedEnvelopesUnchanged:true,secondDocumentRead:true,closeInput:'HTMLDialogElement.requestClose() exercises native cancel/close; no trusted Escape key or Tab traversal claimed.'};
  }finally{host.remove();}
 });

 await check('R19 queued enemy focus rejects replaced battle receipts before mutation and inside the real writer transaction',async()=>{
  const now=Date.now(),host=await surface(now,'R19 queued enemy receipt');
  try{
   await host.open(0);const old=sheets.bindEnemyDetail(host.get(),0),focus=host.ui.prepare(host.modal.querySelector('[data-act="masterFocus:0"]').dataset.act),detail=host.ui.prepare(host.main.querySelector('[data-act="masterEnemyDetail:0"]').dataset.act);host.native.close();await wait(()=>!host.modal.open,'R19 old sheet close');
   await s.editSlot(host.id,c=>nextFight(c,now+100));await host.reload();const replacement=sheets.bindEnemyDetail(host.get(),0),saved=JSON.stringify(await s.rawSlot(host.id)),state=JSON.stringify(host.get());assert(old.receipt!==replacement.receipt&&old.slot===replacement.slot&&old.instanceId===replacement.instanceId&&old.enemyId===replacement.enemyId,'Fixture did not reproduce same slot and enemy with a new receipt');
   const errors=[await rejected(focus,/không thể chọn/),await rejected(detail,/Đội hình đã thay đổi/)];assert(host.counters.attempts===0&&host.counters.commits===0&&JSON.stringify(host.get())===state&&JSON.stringify(await s.rawSlot(host.id))===saved,'Queued old receipt mutated the replacement battle');
   host.draw();await host.open(0);const fresh=host.ui.prepare(host.modal.querySelector('[data-act="masterFocus:0"]').dataset.act);let concurrent;
   host.beforeWrite(async()=>{await s.editSlot(host.id,c=>nextFight(c,now+200));concurrent=JSON.stringify(await s.rawSlot(host.id));});errors.push(await rejected(fresh,/không thể chọn/));assert(host.counters.attempts===1&&host.counters.commits===0,'Writer revalidation did not abort its draft');assert(JSON.stringify(await s.rawSlot(host.id))===concurrent,'Rejected stale draft changed the committed envelope');
   await host.reload();const final=sheets.bindEnemyDetail(host.get(),0);assert(final.receipt!==replacement.receipt&&host.get().battle.manualFocus===undefined);host.refresh();assert(!host.modal.open,'Writer receipt replacement kept the stale modal open');equal(s.readSave(host.get()),host.get());equal(host.get().extensionForFuture,{keep:['r19-enemy-sheet',8,3]});await peerRead(host.id);
   return {realIndexedDB:true,actualPreparedRenderedCommands:true,sameSlotEnemyAndInstanceAcrossReplacement:true,oldReceiptRefusedBeforeWriter:true,oldQueuedDetailRefused:true,writerRereadRefused:true,attemptedSheetTransactions:host.counters.attempts,committedSheetTransactions:host.counters.commits,failedDraftLeavesEnvelopeExact:true,manualFocusAbsent:true,secondDocumentRead:true,errors,fixture:'Two canonical retreat/start replacements around captured UI commands; no arbitrary invalid save or simulated transaction success.'};
  }finally{host.remove();}
 });
}
