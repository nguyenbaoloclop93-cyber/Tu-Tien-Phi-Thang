// Preview-only, synthetic account. No marker fixture is shipped in dist.
export const R18_MAP_MARKERS_GROUP_COUNT=3;

export function createR18MapMarkersFixture({e,s,story},now){
 const c=e.createCharacter({name:'R18 bản đồ',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r18-map-markers-browser'},now);
 c.training=false;c.autoBreak=false;story.reconcileStory(c,now);
 c.extensionForFuture={keep:['R18-map-markers',8,3,6]};return s.readSave(c);
}

export async function runR18MapMarkersBrowserGroups({cfg,check,assert,equal,wait,s,e,settlement,rpc}){
 const [markers,views,actions,story,scope,world]=await Promise.all([
  'ui/map-markers.js','ui/adventure-views.js','ui/adventure-actions.js','game/site-master/story.js','scope.js','game/world.js'
 ].map(file=>import(cfg.base+file)));
 const road='master.area.village.road',api={e,s,story};
 const load=async id=>{const row=await s.rawSlot(id),selected=s.selectCopy(row);assert(!selected.recovered,'Map fixture recovered backup');equal(s.readSave(row.current),row.current);return row;};
 const add=async(now,open=true)=>{
  const c=createR18MapMarkersFixture(api,now);await s.addSlot(c);
  if(open)await settlement.settleSlot(s.editSlot,c.id,now,false,v=>story.claimStoryQuest(v,'v31.quest.00.01',now));
  return (await load(c.id)).current;
 };
 const unchanged=async(c,before)=>{assert(JSON.stringify(await s.rawSlot(c.id))===before,'Marker UI changed current, backup or revision');};
 const key=c=>scope.accountPref(markers.MAP_MARKERS_PREFIX+c.id);
 const token=(c,id)=>encodeURIComponent(c.id)+':'+id;
 const frameFor=async title=>{
  const frame=document.createElement('iframe');frame.title=title;frame.style.cssText='width:375px;height:1000px;border:0';document.body.append(frame);frame.src=cfg.base+'qa-render.html';
  await wait(()=>frame.contentDocument?.readyState==='complete'&&frame.contentDocument.querySelector('#battle-root')&&[...frame.contentDocument.querySelectorAll('link[rel="stylesheet"]')].every(link=>link.sheet),'R18 map frame and styles');
  return frame;
 };
 const mount=(frame,get)=>{
  const target=frame.contentDocument.querySelector('#battle-root'),notices=[];let draws=0,pending=null,clicked=0;
  const forbidden=()=>{throw Error('Marker controller invoked gameplay, navigation or dialog');};
  const draw=()=>{const live=get(),before=JSON.stringify(live);target.innerHTML=views.worldView(live);assert(JSON.stringify(live)===before,'World render changed the character');draws++;};
  const controller=actions.adventureControls({ctx:{readonly:true},get,mutate:forbidden,refresh:draw,notify:value=>notices.push(value),show:forbidden,close:forbidden,go:forbidden,render:forbidden,download:forbidden});
  target.addEventListener('click',event=>{
   const button=event.target.closest('[data-act^="mapPin:"]');if(!button||button.disabled)return;event.preventDefault();clicked++;
   const [action,...rest]=button.dataset.act.split(':');pending=controller.handle(action,rest.join(':'));
  });
  draw();
  return {target,notices,controller,draw,get draws(){return draws;},get clicked(){return clicked;},async click(button){
   assert(button&&!button.disabled&&target.contains(button),'Missing active map marker button');
   for(let node=button.parentElement;node&&target.contains(node);node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
   const box=button.getBoundingClientRect();assert(box.width>0&&box.height>0,'Map click target is hidden');
   pending=null;button.click();assert(pending,'Actual DOM click did not reach marker control');await pending;
  }};
 };
 const peerRead=async c=>{const peer=await rpc('raw',{id:c.id});assert(!peer.error,'Map peer read failed');equal(peer.value,await s.rawSlot(c.id),'Second document observed a different save envelope');};
 const freshDocument=async(c,{foreignScope=null}={})=>{
  const frame=await frameFor('R18 map fresh document');frame.contentWindow.__r18MapInput={base:cfg.base,character:structuredClone(c),foreignScope};
  const script=frame.contentDocument.createElement('script');
  script.textContent=`(async()=>{try{
   const input=window.__r18MapInput,scope=await import(input.base+'scope.js');
   if(input.foreignScope){if(!scope.bindAccount({site:'tu-tien-phi-thang',scope:input.foreignScope,legacy:false}))throw Error('Foreign synthetic scope rejected');}
   else {const session=await import(input.base+'session.js');if(await session.verifyAccess()!=='open')throw Error('Synthetic scope unavailable');}
   const markers=await import(input.base+'ui/map-markers.js'),storage=await import(input.base+'game/storage.js');
   const live=input.foreignScope?input.character:storage.selectCopy(await storage.rawSlot(input.character.id)).c;storage.readSave(live);
   const key=scope.accountPref(markers.MAP_MARKERS_PREFIX+live.id),before=JSON.stringify(live),ids=markers.mapMarkerStore.ids(live);
   let toggled=null;if(input.foreignScope)toggled=markers.mapMarkerStore.toggle(live,'village');
   if(JSON.stringify(live)!==before)throw Error('Fresh document marker read changed the character');
   window.__r18MapResult={key,ids,toggled,raw:localStorage.getItem(key),scope:scope.accountId()};
  }catch(error){window.__r18MapResult={error:String(error.message||error)};}})();`;
  try{frame.contentDocument.body.append(script);await wait(()=>frame.contentWindow.__r18MapResult,'R18 fresh document marker read');const result=frame.contentWindow.__r18MapResult;assert(!result.error,result.error);return structuredClone(result);}
  finally{frame.remove();}
 };

 await check('R18 actual map controls pin current visible areas outside IndexedDB at320 and375 pixels',async()=>{
  const live=await add(Date.now()),before=JSON.stringify(await s.rawSlot(live.id)),character=JSON.stringify(live),frame=await frameFor('R18 map controls');
  try{
   const ui=mount(frame,()=>live),doc=frame.contentDocument,widths=[];assert(markers.mapMarkerStore.ids(live).length===0);
   assert(!ui.target.querySelector('[data-map-marker="forest"]'),'Locked area received a pin control');
   await ui.click(ui.target.querySelector('.zone [data-map-marker="village"]'));await ui.click(ui.target.querySelector('.zone [data-map-marker="'+road+'"]'));
   equal(markers.mapMarkerStore.ids(live),['village',road]);assert(ui.target.querySelectorAll('[data-pinned-area]').length===2);assert(ui.clicked===2&&ui.notices.length===2);
   for(const width of [320,375]){
    frame.style.width=width+'px';for(const details of ui.target.querySelectorAll('.block>details'))details.open=true;
    await new Promise(resolve=>setTimeout(resolve,30));
    const innerWidth=frame.contentWindow.innerWidth,documentClientWidth=doc.documentElement.clientWidth,documentWidth=doc.documentElement.scrollWidth;
    const geometry='requested='+width+', innerWidth='+innerWidth+', clientWidth='+documentClientWidth+', scrollWidth='+documentWidth;
    assert(innerWidth===width,'Map frame is not the requested viewport: '+geometry);
    assert(documentClientWidth>0&&documentClientWidth<=innerWidth,'Invalid available map viewport: '+geometry);
    assert(documentWidth<=documentClientWidth+1,'Map document overflow: '+geometry);
    const nodes=[...ui.target.querySelectorAll('[data-map-markers] h3,[data-map-markers] b,[data-map-markers] small,[data-map-marker]')];
    for(const node of nodes){const box=node.getBoundingClientRect();assert(box.width>0&&box.left>=0&&box.right<=documentClientWidth+1&&node.scrollWidth<=node.clientWidth+1,'Map marker clipped: '+geometry+', left='+box.left+', right='+box.right+', nodeWidth='+box.width+', nodeClientWidth='+node.clientWidth+', nodeScrollWidth='+node.scrollWidth+': '+node.textContent);if(node.matches('button'))assert(box.height>=44,'Marker touch target is under44px: '+geometry+', nodeHeight='+box.height);}
    widths.push({width,innerWidth,documentClientWidth,documentWidth,scrollbarWidth:innerWidth-documentClientWidth,markerControls:ui.target.querySelectorAll('[data-map-marker]').length});
   }
   await unchanged(live,before);assert(JSON.stringify(live)===character);await peerRead(live);
   const reloaded=await freshDocument(live);equal(reloaded.ids,['village',road]);assert(reloaded.key===key(live),'Fresh document selected the wrong preference scope');
   await ui.click(ui.target.querySelector('[data-pinned-area="'+road+'"] [data-map-marker]'));equal(markers.mapMarkerStore.ids(live),['village']);assert(ui.notices.at(-1)==='Đã bỏ ghim địa điểm.');
   await unchanged(live,before);return {fixtureId:live.id,realDOMClicks:ui.clicked,realLocalStorage:true,realIndexedDB:true,widths,persistedAfterFreshDocument:true,wholeEnvelopeUnchanged:true,secondDocumentRead:true,mutateForbidden:true,saveVersion:live.saveVersion,databaseVersion:s.DATABASE_VERSION,fixture:'Fresh character; training is paused. First district gate is opened by actual claim through settleSlot. No stage, resource, boss or quest-progress override. DOM .click() is programmatic, not a claimed physical trusted pointer.'};
  }finally{frame.remove();}
 });

 await check('R18 reload import account scope and stale rendered marker commands preserve each character owner',async()=>{
  const original=await add(Date.now()),second=await add(Date.now()+1),originalBefore=JSON.stringify(await s.rawSlot(original.id)),secondBefore=JSON.stringify(await s.rawSlot(second.id));
  const frame=await frameFor('R18 marker owner switch');let current=original;
  try{
   const ui=mount(frame,()=>current);await ui.click(ui.target.querySelector('.zone [data-map-marker="'+road+'"]'));const oldButton=ui.target.querySelector('.zone [data-map-marker="village"]'),notices=ui.notices.length,draws=ui.draws;
   current=second;let refused=false;try{await ui.click(oldButton);}catch(error){refused=/Nhân vật đã thay đổi/.test(error.message);}assert(refused&&ui.notices.length===notices&&ui.draws===draws,'Stale DOM command wrote into the selected character');
   equal(markers.mapMarkerStore.ids(second),[]);equal(markers.mapMarkerStore.ids(original),[road]);ui.draw();assert(ui.target.querySelectorAll('[data-pinned-area]').length===0);
   const sourceText=JSON.stringify(await s.exportSlot(original.id)),imported=await s.importSlot(sourceText);assert(!sourceText.includes(markers.MAP_MARKERS_PREFIX),'Export unexpectedly contains the marker preference');assert(imported.id!==original.id);equal({...imported,id:original.id},original,'Import changed gameplay or unknown fields');equal(markers.mapMarkerStore.ids(imported),[]);
   const freshOriginal=await freshDocument(original),freshImported=await freshDocument(imported);equal(freshOriginal.ids,[road]);equal(freshImported.ids,[]);
   const own=scope.accountId(),foreign=(own[0]==='a'?'b':'a')+own.slice(1),foreignKey='ttpt.tu-tien-phi-thang-'+foreign+'.'+markers.MAP_MARKERS_PREFIX+original.id,previous=localStorage.getItem(foreignKey);
   assert(previous===null,'Synthetic foreign preference unexpectedly exists');
   let foreignResult;try{foreignResult=await freshDocument(original,{foreignScope:foreign});assert(foreignResult.key===foreignKey&&foreignResult.scope===foreign);equal(foreignResult.ids,[]);equal(foreignResult.toggled.ids,['village']);equal(markers.mapMarkerStore.ids(original),[road]);}
   finally{if(previous===null)localStorage.removeItem(foreignKey);else localStorage.setItem(foreignKey,previous);}
   await unchanged(original,originalBefore);await unchanged(second,secondBefore);await peerRead(original);
   return {fixtureIds:{original:original.id,second:second.id,imported:imported.id},realDOMStaleOwnerRejected:true,failedCommandNoSuccessNotice:true,realImportCreatesSeparateIdentity:true,importedUnknownFieldsPreserved:true,newDocumentPreferenceRead:true,originalAndSecondEnvelopesUnchanged:true,accountIsolation:{sameCharacterId:true,distinctScope:true,distinctPreferenceKey:true,foreignDefaultEmpty:true,foreignToggleDidNotAffectOriginal:true,fixture:'Separate document manually binds a synthetic foreign account solely for this generated character preference; no other account data is queried.'},exportContainsNoMapPreference:true};
  }finally{frame.remove();}
 });

 await check('R18 invalid hidden or over-limit markers and storage quota failures never become gameplay writes',async()=>{
  const live=await add(Date.now()),before=JSON.stringify(await s.rawSlot(live.id)),frame=await frameFor('R18 marker rejection'),preferenceKey=key(live),badIds=['unknown','__proto__','forest'];
  try{
   const ui=mount(frame,()=>live);
   for(const raw of ['{',JSON.stringify({version:2,ids:['village']})]){localStorage.setItem(preferenceKey,raw);ui.draw();assert(markers.mapMarkerStore.ids(live).length===0&&localStorage.getItem(preferenceKey)===raw,'Read repaired an invalid preference');}
   const hidden=JSON.stringify({version:1,ids:['forest',road]});localStorage.setItem(preferenceKey,hidden);ui.draw();equal(markers.mapMarkerStore.ids(live),[road]);assert(!ui.target.querySelector('[data-pinned-area="forest"]'));
   for(const id of badIds){let refused=false;try{await ui.controller.handle('mapPin',token(live,id));}catch(error){refused=/đang mở/.test(error.message);}assert(refused&&localStorage.getItem(preferenceKey)===hidden,'Invalid or hidden marker was accepted');}
   const abstract=Object.freeze(Array.from({length:100},(_,index)=>'budget-fixture-'+index));let full=false;try{markers.toggleMapMarkerIds(abstract,'budget-fixture-100');}catch(error){full=/đủ 100/.test(error.message);}assert(full&&abstract.length===100);assert(markers.toggleMapMarkerIds(abstract,abstract[0]).length===99);assert(Object.keys(world.AREAS).length===55);equal(markers.normalizeMapMarkers({version:1,ids:[...abstract,'budget-fixture-100']}),[]);
   const oldSet=Storage.prototype.setItem,draws=ui.draws,notices=ui.notices.length;let attempted=false,refused=false;
   Storage.prototype.setItem=function(...args){if(String(args[0])===preferenceKey){attempted=true;throw new DOMException('R18 synthetic marker quota','QuotaExceededError');}return oldSet.apply(this,args);};
   try{await ui.click(ui.target.querySelector('.zone [data-map-marker="village"]'));}catch(error){refused=/Chưa lưu được ghim/.test(error.message);}finally{Storage.prototype.setItem=oldSet;}
   assert(attempted&&refused&&ui.draws===draws&&ui.notices.length===notices,'Quota failure was reported as a successful pin');assert(localStorage.getItem(preferenceKey)===hidden);await unchanged(live,before);
   await ui.click(ui.target.querySelector('.zone [data-map-marker="village"]'));equal(JSON.parse(localStorage.getItem(preferenceKey)).ids,['forest',road,'village']);equal(markers.mapMarkerStore.ids(live),[road,'village']);await unchanged(live,before);await peerRead(live);
   return {fixtureId:live.id,realLocalStorage:true,realIndexedDB:true,invalidPreferenceReadUnchanged:true,hiddenIdNotRendered:true,hiddenKnownPreferencePreserved:true,refusedIds:badIds,quotaIsInjected:true,writeAttemptObserved:true,failedWriteNoSuccessNotice:true,retryPersists:true,currentBackupRevisionUnchanged:true,cap:{limit:100,rejectedAddition:101,removalAllowed:true,actualCatalogAreas:55,evidence:'100/101 is the exported bounded-list unit using abstract strings. Production acceptance always validates actual catalog membership and areaOpen; no fabricated area was opened or persisted.'}};
  }finally{frame.remove();}
 });
}
