// Isolated synthetic browser groups. Views and rendered commands are the real
// application modules; fixtures do not claim natural progression or trusted clicks.
export const R19_TRADE_ART_GROUP_COUNT=3;
export const R19_NOTICE_GROUP_COUNT=1;

// Preference records are structured objects, unlike the byte-exact player save
// envelopes checked below. Preserve every key, value and array position.
export const canonicalPreferenceValue=value=>Array.isArray(value)?value.map(canonicalPreferenceValue):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonicalPreferenceValue(value[key])])):value;

export function createR19BossPortraitFixture({e,s,stats,levels,battle,world},id,now){
 const enemy=world.ENEMIES[id],c=e.createCharacter({name:'R19 '+id,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r19-trade-art'},now);
 c.training=false;c.stage=40;c.realmLevel=levels.migratedLevel(40);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area=enemy.area;c.journey.visits[enemy.area]=10;c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};c.extensionForFuture={keep:['r19-boss-art',id,8,3]};battle.startBattle(c,id,now,false,20);return s.readSave(c);
}

export function createR19TradeLotsFixture({e,s,stats,levels,trade,production},now){
 const c=e.createCharacter({name:'R19 lô nguyên liệu',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r19-material-lots'},now);
 c.stage=5;c.realmLevel=levels.migratedLevel(5);c.training=false;c.stones='1000';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 const recipe=production.RECIPES.brew_essence,[herb,ore]=Object.keys(recipe.input);
 trade.learnJob(c,'alchemy');production.obtain(c,recipe.id);production.learn(c,recipe.id);
 for(const id of [herb,ore]){c.inventory[id]=0;delete c.trades.qualities[id];}
 trade.give(c,herb,2);trade.give(c,herb,1,0);trade.give(c,herb,1,3);trade.give(c,ore,2,2);
 c.extensionForFuture={keep:['r19-trade-lots',8,3]};
 const refundable={inventory:structuredClone(c.inventory),qualities:structuredClone(c.trades.qualities),stones:c.stones,mp:c.journey.mp};
 production.enqueueJob(c,recipe.id,2,'auto');
 return {c:s.readSave(c),recipe,herb,ore,refundable};
}

export async function runR19NoticeBrowserGroup({cfg,check,assert,equal,wait,s,e,rpc}){
 const uiModule=await import(cfg.base+'ui/pham-gioi-package-e.js');
 await check('R19 repeated notices persist one history row and one visible toast while critical errors bypass quiet preferences',async()=>{
  const now=Date.now(),c=e.createCharacter({name:'R19 thông báo',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r19-notice-storage'},now);
  c.training=false;c.extensionForFuture={keep:['r19-notices',8,3]};await s.addSlot(s.readSave(c));const live=(await s.rawSlot(c.id)).current,raw=JSON.stringify(await s.rawSlot(c.id)),state=JSON.stringify(live);
  const prefix='ttpt-r19-notice-qa:'+cfg.runId+':',keys=new Set(),timers=new Map(),emitted=[],frame=document.createElement('iframe');let timerId=0;
  const pref=(key,fallback='')=>localStorage.getItem(prefix+key)??fallback,setPref=(key,value)=>{assert(key==='uir3'||key==='uir3.notifications.'+c.id,'Unexpected synthetic preference key');keys.add(prefix+key);localStorage.setItem(prefix+key,value);};
  frame.title='R19 grouped notice surface';frame.style.cssText='width:375px;height:1000px;border:0';frame.src=cfg.base+'qa-render.html';document.body.append(frame);
  try{
   await wait(()=>frame.contentDocument?.querySelector('#battle-root'),'R19 notice frame');const doc=frame.contentDocument,target=doc.querySelector('#battle-root');doc.documentElement.dataset.gate='open';
   await wait(()=>{try{return [...doc.styleSheets].some(sheet=>sheet.href&&new URL(sheet.href).pathname.endsWith('/pham-gioi-package-e.css')&&sheet.cssRules.length>0);}catch{return false;}},'R19 notice styles');
   const toast=doc.createElement('div');toast.id='toast';toast.className='toast';toast.setAttribute('role','status');doc.body.append(toast);
   const ctx={},render=()=>{target.innerHTML=uiModule.renderPackageE(live,ctx);},ui=uiModule.createUiAssistance({ctx,get:()=>live,pref,setPref,now:()=>now,refresh:render,setTimer:fn=>{timers.set(++timerId,fn);return timerId;},clearTimer:id=>timers.delete(id),toast:(message,meta)=>{emitted.push({message,meta:structuredClone(meta)});toast.dataset.celebrate=String(!!meta.celebrate);toast.textContent=message;}});ctx.uiAssistance=ui;ui.applyStyles(doc);
   for(let i=0;i<10;i++)ui.notify('Thu hoạch đã hoàn tất',{id:'r19-harvest-event',category:'production',route:'professions'});
   const grouped=ui.view().notices;assert(grouped.length===1&&grouped[0].count===10&&timers.size===1,'Repeated notices did not collapse into one record and timer');
   const stored=JSON.parse(pref('uir3.notifications.'+c.id));equal(canonicalPreferenceValue(stored.entries),canonicalPreferenceValue(grouped));assert(stored.version===1&&emitted.at(-1).meta.count===10&&emitted.at(-1).message.includes('10 lần'));
   render();const history=target.querySelectorAll('.pge-notice');assert(history.length===1&&history[0].dataset.repeatCount==='10'&&history[0].querySelector('small').textContent.includes('10 lần'),'Rendered history lost the repeat count');
   const visibleToast=()=>{const slots=doc.querySelectorAll('#toast'),style=frame.contentWindow.getComputedStyle(toast);assert(slots.length===1&&toast.textContent&&style.display!=='none'&&style.visibility!=='hidden'&&toast.getBoundingClientRect().width>0,'Exactly one visible toast slot is required');};visibleToast();
   const count=emitted.length,[scheduled,flush]=timers.entries().next().value;timers.delete(scheduled);flush();assert(emitted.length===count&&timers.size===0,'Repeated updates queued delayed duplicate toasts');
   let reloadedToasts=0;const reloaded=uiModule.createUiAssistance({get:()=>live,pref:(key,fallback='')=>frame.contentWindow.localStorage.getItem(prefix+key)??fallback,toast:()=>{reloadedToasts++;}});equal(reloaded.view().notices,grouped);assert(reloadedToasts===0,'Reading stored notice history replayed toasts');
   const form=target.querySelector('#pge-notifications');assert(form);form.elements.namedItem('minimum').value='critical';for(const input of form.querySelectorAll('input[name^="category_"]'))input.checked=false;form.elements.namedItem('quiet').checked=true;form.elements.namedItem('start').value='0';form.elements.namedItem('end').value='0';await ui.submit(form)();
   const prefs=JSON.parse(pref('uir3'));assert(prefs.notifications.minimum==='critical'&&prefs.notifications.quiet.enabled&&prefs.notifications.quiet.start===prefs.notifications.quiet.end&&Object.values(prefs.notifications.categories).every(value=>value===false),'Real notification form did not persist quiet preferences');
   const beforeQuiet=emitted.length;ui.notify('Đang chờ ghi dữ liệu',{id:'r19-save-issue'});assert(emitted.length===beforeQuiet,'Ordinary notice escaped all-day quiet settings');ui.notify('Không lưu được dữ liệu',{id:'r19-save-issue',priority:'critical'});assert(emitted.length===beforeQuiet+1&&emitted.at(-1).meta.priority==='critical'&&emitted.at(-1).meta.count===2&&toast.textContent.includes('Không lưu được dữ liệu'),'Critical error did not bypass quiet and category filters');visibleToast();render();
   const critical=target.querySelector('.pge-notice[data-priority="critical"]');assert(critical?.dataset.repeatCount==='2'&&critical.querySelector('p').textContent==='Không lưu được dữ liệu');assert(ui.view().notices.find(row=>row.id==='r19-harvest-event')?.count===10);
   const widths=[];for(const width of [320,375]){frame.style.width=width+'px';ui.applyStyles(doc);await new Promise(resolve=>setTimeout(resolve,30));const innerWidth=frame.contentWindow.innerWidth,clientWidth=doc.documentElement.clientWidth,scrollWidth=doc.documentElement.scrollWidth;assert(innerWidth===width&&clientWidth>0&&scrollWidth<=clientWidth+1,'Notice document overflows mobile width');for(const node of [...target.querySelectorAll('.pge-notice p,.pge-notice small'),toast]){const box=node.getBoundingClientRect();assert(box.width>0&&box.left>=0&&box.right<=clientWidth+1&&node.scrollWidth<=node.clientWidth+1,'Grouped notice text clips on mobile');}widths.push({requested:width,innerWidth,clientWidth,scrollWidth});}
   assert(JSON.stringify(live)===state&&JSON.stringify(await s.rawSlot(c.id))===raw,'Notifications changed gameplay or IndexedDB save');const peer=await rpc('raw',{id:c.id});assert(!peer.error);equal(peer.value,await s.rawSlot(c.id));
   return {realLocalStorage:true,syntheticPreferencePrefix:prefix,realNotificationForm:true,repeatCount:10,groupedHistoryRows:1,visibleToastSlots:1,delayedDuplicateToasts:0,secondDocumentPreferenceRead:true,reloadedToasts,criticalBypassesQuietAndCategoryFilter:true,widths,wholeCharacterEnvelopeUnchanged:true,secondDocumentSaveRead:true,nativeAppClick:false,timerScheduling:'Injected queue timers; no wall-clock4200/4500ms or native app timeout claim.',toastSurface:'Real assistance controller and settings renderer; isolated single DOM toast adapter.'};
  }finally{for(const key of keys)localStorage.removeItem(key);timers.clear();frame.remove();}
 });
}

export async function runR19TradeArtBrowserGroups({cfg,check,assert,equal,wait,s,e,statsModule,settlement,rpc}){
 const [views,controls,trade,production,levels,land,market,itemMap,art,world,battle,enemyViews]=await Promise.all([
  'ui/trade-views.js','ui/trade-actions.js','game/trades/state.js','game/trades/production.js','game/realm-level.js',
  'game/trades/land.js','game/trades/market.js','ui/item-asset-map.js','ui/master-art.js','game/world.js','game/combat.js','ui/master-skill-views.js'
 ].map(file=>import(cfg.base+file)));
 const make=(name,now)=>e.createCharacter({name,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r19-trade-art'},now);
 const add=async c=>{await s.addSlot(c);return (await s.rawSlot(c.id)).current;};
 const peerRead=async id=>{const reply=await rpc('raw',{id});assert(!reply.error);equal(reply.value,await s.rawSlot(id));};
 const surface=async title=>{
  const frame=document.createElement('iframe');frame.title=title;frame.style.cssText='width:375px;height:1000px;border:0';frame.src=cfg.base+'qa-render.html';document.body.append(frame);
  await wait(()=>frame.contentDocument?.querySelector('#battle-root'),title+' frame');
  const doc=frame.contentDocument,target=doc.querySelector('#battle-root');
  await wait(()=>{try{return ['style.css','master-assets.css'].every(name=>[...doc.styleSheets].some(sheet=>sheet.href&&new URL(sheet.href).pathname.endsWith('/'+name)&&sheet.cssRules.length>0));}catch{return false;}},title+' styles');
  art.installMasterArtFallback(doc);return {frame,doc,target};
 };
 const draw=(target,c,ctx,marketMode=false)=>{const saved=JSON.stringify(c),context=JSON.stringify(ctx);target.innerHTML=views.tradeView(c,ctx,marketMode);assert(JSON.stringify(c)===saved&&JSON.stringify(ctx)===context,'Trade render changed state or view context');};
 const decode=async(image,host)=>{
  image.loading='eager';let timer;
  try{await Promise.race([image.decode(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('R19 image decode exceeded15seconds')),15000);})]);}finally{clearTimeout(timer);}
  art.reconcileMasterArt(host.target);assert(image.complete&&image.naturalWidth>0,'Decoded image has no pixels');
  assert(image.parentElement.dataset.imageReady==='true'&&host.frame.contentWindow.getComputedStyle(image).visibility==='visible','Decoded art remains hidden');
 };
 const mobile=async(host,selector,label)=>{
  const rows=[];
  for(const width of [320,375]){
   host.frame.style.width=width+'px';await new Promise(resolve=>setTimeout(resolve,30));
   const innerWidth=host.frame.contentWindow.innerWidth,clientWidth=host.doc.documentElement.clientWidth,scrollWidth=host.doc.documentElement.scrollWidth;
   assert(innerWidth===width&&clientWidth>0&&clientWidth<=innerWidth,'Incorrect R19 viewport '+label);
   assert(scrollWidth<=clientWidth+1,'R19 document overflow '+label+': '+JSON.stringify({width,innerWidth,clientWidth,scrollWidth}));
   for(const node of host.target.querySelectorAll(selector)){
    const box=node.getBoundingClientRect(),style=host.frame.contentWindow.getComputedStyle(node);
    assert(box.width>0&&box.left>=0&&box.right<=clientWidth+1&&node.scrollWidth<=node.clientWidth+1,'R19 content clips '+label+': '+node.textContent);
    assert(style.display!=='none'&&style.visibility!=='hidden','R19 content is hidden '+label);
   }
   rows.push({requested:width,innerWidth,clientWidth,scrollWidth});
  }
  return rows;
 };

 await check('R19 mixed production input lots remain exact through rendered controls and real IndexedDB reload',async()=>{
  const now=Date.now(),fixture=createR19TradeLotsFixture({e,s,stats:statsModule.stats,levels,trade,production},now),host=await surface('R19 production material lots');
  let live=await add(fixture.c),pending=Promise.resolve(),writes=0;const id=live.id,jobId=live.trades.queue[0].id,ctx={trade:{...views.tradeScreen(),tab:'craft',job:'alchemy',recipe:fixture.recipe.id,qty:2}};
  const dialog=host.doc.createElement('div');host.target.after(dialog);
  const refresh=()=>draw(host.target,live,ctx),controller=controls.tradeControls({get:()=>live,ctx,show:html=>{dialog.innerHTML=html;},close:()=>dialog.replaceChildren(),refresh,notify(){},enqueue:fn=>{pending=Promise.resolve().then(fn);},mutate:async fn=>{const result=await settlement.settleSlot(s.editSlot,id,now,false,fn);live=result.c;writes++;return result.value.result;}});
  // Returning false from an onclick property cancels native summary activation.
  // The application delegates through an event listener without that return.
  host.target.onclick=event=>{controller.act(event);};dialog.onclick=event=>{controller.act(event);};
  const inspect=async label=>{
   const raw=JSON.stringify(await s.rawSlot(id)),state=JSON.stringify(live);refresh();
   const all=[...host.target.querySelectorAll('[data-trade-materials]')];assert(all.length===1&&all[0].dataset.tradeMaterials===jobId,'Missing exact batch input details');
   const details=all[0];assert(!details.open,'Input detail should begin collapsed');details.querySelector('summary').click();assert(details.open,'Rendered summary did not expand');
   for(const [material,grade,text] of [[fixture.herb,'0','Phế phẩm ×1'],[fixture.herb,'3','Thượng phẩm ×1'],[fixture.herb,'ungraded','Chưa ghi phẩm ×2'],[fixture.ore,'2','Trung phẩm ×2']]){
    const row=details.querySelector('[data-material-id="'+material+'"] [data-material-grade="'+grade+'"]');assert(row?.textContent===text,'Incorrect consumed grade '+label+'/'+material+'/'+grade);
   }
   const statistic=details.querySelector('[data-material-summary]');assert(statistic?.dataset.materialKnown==='4'&&statistic.dataset.materialTotal==='6'&&statistic.dataset.materialMeanBps==='17500','Recorded material grade coverage or mean changed');assert(statistic.textContent.includes('Phẩm trung bình đã ghi: 1,75 / 5.')&&statistic.textContent.includes('4 / 6 nguyên liệu có ghi phẩm')&&statistic.textContent.includes('2 chưa ghi phẩm'),'Material statistic hides unrecorded grade coverage');
   assert(!/undefined|NaN/.test(details.textContent));const widths=await mobile(host,'[data-trade-materials] summary,[data-trade-materials] strong,[data-material-grade],[data-material-summary]',label);
   assert(JSON.stringify(live)===state&&JSON.stringify(await s.rawSlot(id))===raw,'Opening production lot details wrote a save');return widths;
  };
  const action=async arg=>{
   const button=[...host.target.querySelectorAll('[data-trade]')].find(node=>{const entry=JSON.parse(node.dataset.trade);return entry.op==='queueAction'&&entry.params.id===jobId&&entry.params.arg===arg;});
   assert(button&&!button.disabled,'Missing actual queue action '+arg);button.click();const confirm=dialog.querySelector('[data-trade-confirm]');assert(confirm&&!confirm.disabled,'Missing production confirmation');confirm.click();await pending;
   const row=await s.rawSlot(id);equal(s.readSave(row.current),row.current);live=row.current;return row;
  };
  try{
   const escrow=structuredClone(live.trades.queue[0].escrow),widths=await inspect('queued');
   await action('pause');assert(live.trades.queue[0].status==='PAUSED');await action('resume');assert(live.trades.queue[0].status==='QUEUED');
   const cancelled=await action('cancel');assert(live.trades.queue[0].status==='CANCELLED'&&!live.trades.queue[0].started);
   equal(live.trades.queue[0].escrow,escrow,'Historical input snapshot changed after refund');equal(live.inventory,fixture.refundable.inventory);equal(live.trades.qualities,fixture.refundable.qualities);assert(live.stones===fixture.refundable.stones&&live.journey.mp===fixture.refundable.mp);
   const saved=JSON.stringify(cancelled);equal(s.previewImport(saved).character,live);live=(await s.rawSlot(id)).current;equal(live.extensionForFuture,{keep:['r19-trade-lots',8,3]});
   widths.push(...await inspect('cancelled-reloaded'));await peerRead(id);assert(JSON.stringify(await s.rawSlot(id))===saved);
   assert(![...host.target.querySelectorAll('[data-trade]')].some(node=>{const entry=JSON.parse(node.dataset.trade);return entry.op==='queueAction'&&entry.params.id===jobId&&entry.params.arg==='cancel';}),'Cancelled job exposes another refund');assert(writes===3);
   return {realIndexedDB:true,canonicalTradeController:true,renderedConfirmation:true,actualActions:['pause','resume','cancel'],writerTransactions:writes,unrecordedSeparateFromGradeZero:true,recordedMaterialStatistic:{known:4,total:6,unknown:2,meanBps:17500,outputQualityPrediction:false},escrowUnchanged:true,refundExact:true,secondDocumentRead:true,readOnlyEnvelopeUnchanged:true,widths,nativeAppClick:false,fixture:'Provisioned stage5, learned recipe and mixed input lots; actual enqueue and canonical rendered queue commands, no natural craft acquisition claim.'};
  }finally{host.frame.remove();}
 });

 await check('R19 gathering and guild rows decode their exact resource art with read-only mobile fallback',async()=>{
  const now=Date.now(),c=make('R19 tài nguyên',now);c.training=false;c.extensionForFuture={keep:['r19-resource-art',8,3]};const live=await add(s.readSave(c)),host=await surface('R19 gather and guild art'),ctx={trade:views.tradeScreen()},cases=[];
  try{
   const before=JSON.stringify(await s.rawSlot(live.id)),state=JSON.stringify(live);
   for(const marketMode of [false,true]){
    draw(host.target,live,ctx,marketMode);const entries=marketMode?market.offerList(live,ctx.trade.guild):land.deposits(live),rows=[...host.target.querySelectorAll('.artisan-row')];assert(entries.length>0&&rows.length===entries.length,'Resource row count changed');
    for(const [index,entry] of entries.entries()){
     const row=rows[index],frame=row.querySelector('[data-item-art="'+entry.id+'"]'),image=frame?.querySelector('img.master-art-image'),command=JSON.parse(row.querySelector('[data-trade]').dataset.trade);
     assert(image&&image.getAttribute('src')===itemMap.ITEM_ASSETS[entry.id]&&row.textContent.includes(entry.name),'Art and resource name disagree');assert(command.op===(marketMode?'buy':'gather')&&command.params.id===entry.id,'Art and command target disagree');await decode(image,host);assert(image.naturalWidth===64&&image.naturalHeight===64);assert(Math.abs(frame.getBoundingClientRect().width-24)<.1,'Resource glyph size changed');
    }
    const widths=await mobile(host,'.artisan-row strong,.artisan-row small,.artisan-row button',marketMode?'guild':'gather'),first=rows[0],frame=first.querySelector('[data-item-art]'),image=frame.querySelector('img'),fallback=frame.querySelector('.master-art-fallback');
    image.src='/_qa/intentional-missing-r19-resource.svg';await wait(()=>image.complete&&image.naturalWidth===0&&!frame.dataset.imageReady,'R19 resource fallback');
    assert(fallback&&host.frame.contentWindow.getComputedStyle(fallback).visibility==='visible','Missing resource fallback');assert(!first.querySelector('[data-trade]').disabled&&first.textContent.includes(entries[0].name),'Resource failure hid name or action');
    draw(host.target,live,ctx,marketMode);const cached=host.target.querySelector('[data-item-art="'+entries[0].id+'"] img');await decode(cached,host);assert(cached.naturalWidth===64);assert(JSON.stringify(live)===state&&JSON.stringify(await s.rawSlot(live.id))===before);
    cases.push({screen:marketMode?'guild':'gather',resources:entries.map(row=>row.id),decoded:entries.length,widths,fallbackPreservesNameAndAction:true,cachedRedraw:true});
   }
   await peerRead(live.id);assert(JSON.stringify(await s.rawSlot(live.id))===before);
   return {realIndexedDB:true,exactCatalogArtAndCommandIdentity:true,cases,secondDocumentRead:true,wholeEnvelopeUnchanged:true,forcedEagerDecode:true,nativeViewportLazySchedulingClaimed:false,expectedHTTPFailure:'/_qa/intentional-missing-r19-resource.svg'};
  }finally{host.frame.remove();}
 });

 await check('R19 bear and three-headed boss portraits decode at real grid and detail sizes without writing saves',async()=>{
  const now=Date.now(),host=await surface('R19 exact boss portraits'),cases=[];
  try{
   for(const id of ['blackwolfking','hydra']){
    const c=createR19BossPortraitFixture({e,s,stats:statsModule.stats,levels,battle,world},id,now),enemy=world.ENEMIES[id];
    const live=await add(s.readSave(c)),raw=JSON.stringify(await s.rawSlot(live.id)),state=JSON.stringify(live),expected=art.artForMaster('enemy',id).preferredImage;let writes=0,pending=Promise.resolve();
    assert(expected?.shared===false&&expected.width===256&&expected.height===256);
    host.target.innerHTML='<div data-r19-grid></div><div data-r19-detail></div>';const grid=host.target.querySelector('[data-r19-grid]'),detail=host.target.querySelector('[data-r19-detail]');
    const controller=enemyViews.masterSkillControls({ctx:{},get:()=>live,show:html=>{detail.innerHTML=html;},mutate:()=>{writes++;throw Error('Portrait detail must not write');},refresh(){},notify(){}});
    const render=async()=>{grid.innerHTML=enemyViews.masterCombatGrid(live);grid.onclick=event=>{const button=event.target.closest('[data-act^="masterEnemyDetail:"]');if(button)pending=controller.handle(button.dataset.act);};const button=grid.querySelector('.master-enemy-cell[data-enemy-id="'+id+'"]');assert(button&&button.dataset.act==='masterEnemyDetail:0');button.click();await pending;assert(detail.querySelector('h2')?.textContent===enemy.name);};
    await render();const decoded=[];
    for(const [root,size] of [[grid,32],[detail,64]]){
     const frame=root.querySelector('[data-master-enemy-art="'+id+'"] .master-art-thumb'),image=frame?.querySelector('img.master-art-image');assert(image&&image.getAttribute('src')===expected.path);await decode(image,host);assert(image.naturalWidth===256&&image.naturalHeight===256&&Math.abs(frame.getBoundingClientRect().width-size)<.1);decoded.push({frame:size,natural:[image.naturalWidth,image.naturalHeight]});
    }
    const widths=await mobile(host,'[data-r19-detail] h2,.master-enemy-cell',id),cell=grid.querySelector('.master-enemy-cell[data-enemy-id="'+id+'"]'),frame=cell.querySelector('.master-art-thumb'),image=frame.querySelector('img'),glyph=frame.querySelector('.icon');
    image.src='/_qa/intentional-missing-r19-boss.webp';await wait(()=>image.complete&&image.naturalWidth===0&&!frame.dataset.imageReady,'R19 boss fallback');assert(host.frame.contentWindow.getComputedStyle(glyph).visibility==='visible'&&cell.querySelector('.master-enemy-boss-marker')&&cell.getAttribute('aria-label').includes(enemy.name),'Boss fallback hid identity or crown');
    await render();const cached=grid.querySelector('[data-master-enemy-art="'+id+'"] img');await decode(cached,host);assert(cached.naturalWidth===256);
    assert(writes===0&&JSON.stringify(live)===state&&JSON.stringify(await s.rawSlot(live.id))===raw);await peerRead(live.id);
    cases.push({id,name:enemy.name,path:expected.path,decoded,widths,crownAndGlyphFallback:true,cachedRedraw:true,readOnlyController:true,writerCalls:writes});
   }
   return {realIndexedDB:true,cases,wholeEnvelopesUnchanged:true,secondDocumentRead:true,forcedEagerDecode:true,nativeAppClick:false,expectedHTTPFailure:'/_qa/intentional-missing-r19-boss.webp',fixture:'Provisioned stage40 and canonical20-opponent starts; exact rendered detail commands, no earned unlock or natural battle claim.'};
  }finally{host.frame.remove();}
 });
}
