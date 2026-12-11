// Isolated dashboard helper. Calls actual rendered controller commands and
// IndexedDB; it does not claim trusted input or a full-app navigation journey.
export const R18_NPC_NOTEBOOK_GROUP_COUNT=3;

export function createR18NpcNotebookFixture(kind,{e,s,stats,campaign,catalog},now){
 if(!['fresh','storyteller','capacity'].includes(kind))throw Error('Unknown notebook fixture');
 const c=e.createCharacter({name:'R18 sổ tay '+kind,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r18-notebook-'+kind},now);
 c.training=false;c.autoBreak=false;c.extensionForFuture={keep:['notebook',8,3,6],kind};
 if(kind==='storyteller')campaign.talkToNpc(c,'master.npc.village.storyteller',now);
 if(kind==='capacity'){
  // Synthetic capacity only. Provision realm/location, then use the actual
  // owner for every seen flag. This does not prove travel or progression.
  c.stage=40;c.realmLevel=60;
  for(const npc of catalog.NPCS){c.journey.area=npc.areaId;campaign.talkToNpc(c,npc.id,now);}
  c.journey.area='village';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 }
 if(c.missions.campaign)c.missions.campaign.notebookFixtureMetadata={keep:'existing extension'};
 return s.readSave(c);
}

export async function registerR18NpcNotebookChecks({cfg,check,assert,equal,wait,s,e,statsModule,settlement,rpc}){
 const [notebook,views,campaign,catalog,art]=await Promise.all([
  'ui/npc-notebook.js','ui/campaign-views.js','game/site-master/campaign.js',
  'game/site-master/campaign-catalog.js','ui/master-art.js'
 ].map(path=>import(cfg.base+path)));
 const api={e,s,stats:statsModule.stats,campaign,catalog},storyteller='master.npc.village.storyteller';
 const command=(c,action,choice)=>action+':'+encodeURIComponent(c.id)+':'+choice;
 const economic=c=>({id:c.id,stage:c.stage,level:c.realmLevel,stones:c.stones,qi:c.qi,inventory:c.inventory,trades:c.trades,dao:c.dao,rng:c.rng});
 const load=async id=>{const row=await s.rawSlot(id);assert(!s.selectCopy(row).recovered,'Notebook fixture unexpectedly selected backup');equal(s.readSave(row.current),row.current);return row;};
 const add=async(kind,now)=>{const c=createR18NpcNotebookFixture(kind,api,now);await s.addSlot(c);await settlement.settleSlot(s.editSlot,c.id,now,false);return (await load(c.id)).current;};
 const createFrame=async()=>{
  const frame=document.createElement('iframe');frame.title='R18 sổ tay nhân vật';frame.style.cssText='width:375px;height:1000px;border:0';frame.src=cfg.base+'qa-render.html';document.body.append(frame);
  await wait(()=>frame.contentDocument?.querySelector('#battle-root'),'Notebook render frame');
  const doc=frame.contentDocument,target=doc.querySelector('#battle-root');
  await wait(()=>{try{return ['style.css','master-assets.css'].every(name=>[...doc.styleSheets].some(sheet=>sheet.href&&new URL(sheet.href).pathname.endsWith('/'+name)&&sheet.cssRules.length>0));}catch{return false;}},'Actual notebook grid and portrait styles');
  art.installMasterArtFallback(doc);return {frame,doc,target};
 };
 const draw=(target,c,ctx)=>{const before=JSON.stringify(c),context=JSON.stringify(ctx);target.innerHTML=views.campaignPanel(c,ctx);target.querySelector('[data-npc-notebook]').open=true;assert(JSON.stringify(c)===before&&JSON.stringify(ctx)===context,'Notebook render changed state or view context');};
 const activate=async(target,controller,expected)=>{const node=[...target.querySelectorAll('button[data-act]')].find(n=>n.dataset.act===expected);assert(node&&!node.disabled,'Missing enabled notebook fixture control '+expected);assert(await controller.handle(node.dataset.act)===true);};
 const mobile=async({frame,doc,target},label)=>{
  const checks=[];
  for(const width of [320,375]){
   frame.style.width=width+'px';for(const node of target.querySelectorAll('[data-npc-notebook] details'))node.open=true;
   await new Promise(resolve=>setTimeout(resolve,30));
   const innerWidth=frame.contentWindow.innerWidth,documentClientWidth=doc.documentElement.clientWidth,documentWidth=doc.documentElement.scrollWidth;
   const geometry='requested='+width+', innerWidth='+innerWidth+', clientWidth='+documentClientWidth+', scrollWidth='+documentWidth;
   assert(innerWidth===width,'Notebook frame is not the requested viewport '+label+': '+geometry);
   assert(documentClientWidth>0&&documentClientWidth<=innerWidth,'Invalid available notebook viewport '+label+': '+geometry);
   assert(documentWidth<=documentClientWidth+1,'Notebook document overflow '+label+': '+geometry);
   for(const node of target.querySelectorAll('[data-npc-notebook] h3,[data-npc-notebook] p,[data-npc-notebook] summary,[data-npc-notebook] button')){
    const box=node.getBoundingClientRect(),style=frame.contentWindow.getComputedStyle(node);
    assert(box.width>0&&box.left>=0&&box.right<=documentClientWidth+1&&node.scrollWidth<=node.clientWidth+1,'Notebook content clipped '+label+': '+geometry+', left='+box.left+', right='+box.right+', nodeWidth='+box.width+', nodeClientWidth='+node.clientWidth+', nodeScrollWidth='+node.scrollWidth+': '+node.textContent);
    assert(style.visibility!=='hidden'&&style.display!=='none','Notebook content hidden '+label+'/'+width);
    if(node.tagName==='BUTTON')assert(box.height>=44,'Notebook button target below44px');
   }
   checks.push({width,innerWidth,documentClientWidth,documentWidth,scrollbarWidth:innerWidth-documentClientWidth,renderedCards:target.querySelectorAll('[data-notebook-npc]').length,dialogueExpanded:true});
  }
  return checks;
 };

 await check('R18 notebook uses actual talk, remains empty before interaction and survives IndexedDB reload',async()=>{
  const now=Date.now(),surface=await createFrame(),{target}=surface,ctx={};let live=await add('fresh',now),writes=0,dialogue='';const id=live.id;
  const controls=views.campaignControls({ctx,get:()=>live,mutate:async fn=>{const result=await settlement.settleSlot(s.editSlot,id,now,false,fn);live=result.c;writes++;return result.value.result;},refresh:()=>draw(target,live,ctx),show:html=>{dialogue=html;},notify(){},go(){}});
  try{
   const freshRaw=JSON.stringify(await s.rawSlot(id));draw(target,live,ctx);assert(!live.missions.campaign);assert(target.querySelectorAll('[data-notebook-npc]').length===0);
   assert(!target.querySelector('[data-npc-notebook]').textContent.includes(catalog.NPC_BY_ID[storyteller].nameVi));
   assert(JSON.stringify(await s.rawSlot(id))===freshRaw,'Reading empty notebook initialized storage');
   await activate(target,controls,'campaignInit');const baseline=structuredClone(economic(live)),beforeTalk=await load(id);
   await activate(target,controls,'campaignTalk:'+storyteller);const row=await load(id);
   equal(Object.keys(row.current.missions.campaign.npcs),[storyteller]);equal(economic(live),baseline,'Talk granted notebook assets or consumed RNG');assert(row.revision===beforeTalk.revision+1);
   const expected=catalog.NPC_BY_ID[storyteller];assert(dialogue.includes(expected.nameVi));for(const line of expected.dialogue)assert(dialogue.includes(line));
   live=(await load(id)).current;const peer=await rpc('raw',{id});assert(!peer.error);equal(peer.value.current.missions.campaign.npcs,live.missions.campaign.npcs);
   draw(target,live,{});const card=target.querySelector('[data-notebook-npc="'+storyteller+'"]');assert(card&&target.querySelectorAll('[data-notebook-npc]').length===1);
   assert(card.textContent.includes(expected.nameVi)&&card.textContent.includes(expected.title)&&card.textContent.includes(notebook.seenNpcEntries(live)[0].areaName));for(const line of expected.dialogue)assert(card.textContent.includes(line));
   assert(!card.querySelector('[data-act^="campaignTalk:"]'),'Notebook must not expose another talk transaction');
   const image=card.querySelector('img.master-art-image');assert(image);image.loading='eager';await image.decode();art.reconcileMasterArt(target);
   assert(image.naturalWidth===256&&image.naturalHeight===256&&image.parentElement.dataset.imageReady==='true');assert(image.src.endsWith('/assets/npc/ky-vong-v1.webp'));
   const readRaw=JSON.stringify(await s.rawSlot(id)),widths=await mobile(surface,'single known NPC');assert(JSON.stringify(await s.rawSlot(id))===readRaw,'Opening dialogue or resizing wrote a save');
   await activate(target,controls,'campaignTalk:'+storyteller);equal(economic(live),baseline,'Repeated talk granted assets or consumed RNG');assert(notebook.seenNpcEntries(live).length===1&&writes===3);
   const rejectedRaw=JSON.stringify(await s.rawSlot(id));let refusal=null;try{await controls.handle('campaignTalk:master.npc.altar.witness');}catch(error){refusal=error.message;}
   assert(refusal==='Hãy đến đúng nơi để gặp nhân vật.','Unexpected invalid-talk refusal: '+refusal);assert(JSON.stringify(await s.rawSlot(id))===rejectedRaw,'Invalid talk unlocked or wrote an entry');
   return {realIndexedDB:true,actualCampaignController:true,emptyRenderNoWrite:true,exactNewNpc:storyteller,repeatedTalkReward:0,secondDocumentRead:true,fullEnvelopeUnchangedByReads:true,exactPortraitDecoded:[image.naturalWidth,image.naturalHeight],widths,invalidTalkRefusal:refusal,programmaticRenderedCommand:true,nativeAppClick:false};
  }finally{surface.frame.remove();}
 });

 await check('R18 all 17 notebook pages remain read-only with sampled 320px and 375px layout',async()=>{
  const now=Date.now(),surface=await createFrame(),{target}=surface;let live=await add('capacity',now),writes=0;const id=live.id,ctx={readonly:true},visited=[],seen=new Set();
  const controls=views.campaignControls({ctx,get:()=>live,mutate:()=>{writes++;throw Error('Read-only notebook reached the writer');},refresh:()=>draw(target,live,ctx),show(){},notify(){},go(){}});
  try{
   const raw=JSON.stringify(await s.rawSlot(id)),before=JSON.stringify(live);draw(target,live,ctx);const widths=await mobile(surface,'first capacity page');
   const shared=target.querySelector('[data-notebook-npc]'),sharedId=shared.dataset.notebookNpc,sharedArt=art.artForMaster('npc',sharedId),image=shared.querySelector('img.master-art-image');
   assert(!sharedArt.preferredImage&&shared.textContent.includes(catalog.NPC_BY_ID[sharedId].title));assert(image);image.loading='eager';await image.decode();art.reconcileMasterArt(target);assert(image.naturalWidth>0&&image.parentElement.dataset.imageReady==='true');assert(image.src.endsWith(sharedArt.path.replace(/^\.\//,'')));
   const pages=notebook.npcNotebookSnapshot(live,ctx).pages;assert(pages===17);
   for(let page=0;page<pages;page++){
    const rows=[...target.querySelectorAll('[data-notebook-npc]')].map(node=>node.dataset.notebookNpc);assert(rows.length>0&&rows.length<=12);for(const row of rows){assert(!seen.has(row),'NPC duplicated across pages');seen.add(row);}visited.push(rows);
    if(page+1<pages)await activate(target,controls,command(live,'campaignNotebookPage','next'));
   }
   assert(seen.size===200);equal([...seen].sort(),catalog.NPCS.map(n=>n.id).sort());widths.push(...await mobile(surface,'last capacity page'));
   await activate(target,controls,command(live,'campaignNotebookRealm',10));let view=notebook.npcNotebookSnapshot(live,ctx);assert(view.page===0&&view.filteredCount===19&&view.rows.every(n=>n.realm===10));
   widths.push(...await mobile(surface,'realm filter'));await activate(target,controls,command(live,'campaignNotebookPage','next'));assert(notebook.npcNotebookSnapshot(live,ctx).rows.length===7);
   await activate(target,controls,command(live,'campaignNotebookRealm','all'));assert(notebook.npcNotebookSnapshot(live,ctx).page===0);
   live=(await load(id)).current;const peer=await rpc('raw',{id});assert(!peer.error);equal(peer.value.current,live);draw(target,live,{});
   assert(notebook.npcNotebookSnapshot(live,{}).realm==='all'&&notebook.npcNotebookSnapshot(live,{}).page===0);
   assert(writes===0&&JSON.stringify(live)===before&&JSON.stringify(await s.rawSlot(id))===raw,'Read-only filtering, paging or reload changed the complete save envelope');
   return {realIndexedDB:true,readOnlySession:true,writerCalls:writes,totalKnown:seen.size,pages:visited.map(ids=>ids.length),maxCards:12,sharedPortrait:sharedArt.path,sharedRoleRecordedInReport:true,widths,layoutSamples:['first capacity page','last capacity page','realm10 first page'],wholeEnvelopeCompared:true,secondDocumentRead:true,fixture:'Stage40/location are provisioned solely for capacity; all200 markers are written by canonical talkToNpc before storage. No natural progression, travel or native app click claim.'};
  }finally{surface.frame.remove();}
 });

 await check('R18 stale notebook buttons cannot cross characters or reveal unknown NPCs',async()=>{
  const now=Date.now(),surface=await createFrame(),{target}=surface,known=await add('storyteller',now),unknown=await add('fresh',now),ctx={readonly:true};let live=known,writes=0;
  const controls=views.campaignControls({ctx,get:()=>live,mutate:()=>{writes++;throw Error('Read-only notebook reached the writer');},refresh:()=>draw(target,live,ctx),show(){},notify(){},go(){}});
  try{
   const beforeKnown=JSON.stringify(await s.rawSlot(known.id)),beforeUnknown=JSON.stringify(await s.rawSlot(unknown.id));draw(target,live,ctx);
   await activate(target,controls,command(live,'campaignNotebookRealm',0));const oldCommand=command(live,'campaignNotebookRealm','all'),oldContext=JSON.stringify(ctx);
   live=unknown;draw(target,live,ctx);assert(!target.querySelector('[data-notebook-npc]'));assert(!target.querySelector('[data-npc-notebook]').textContent.includes(catalog.NPC_BY_ID[storyteller].nameVi));
   let staleReason=null;try{await controls.handle(oldCommand);}catch(error){staleReason=error.message;}assert(staleReason==='Sổ tay của nhân vật đã thay đổi. Hãy mở lại.','Unexpected stale-character refusal: '+staleReason);assert(JSON.stringify(ctx)===oldContext,'Old character button changed another notebook');
   live=(await load(known.id)).current;draw(target,live,ctx);const refusals=[];
   for(const [action,value]of [['campaignNotebookRealm',10],['campaignNotebookRealm','00'],['campaignNotebookPage','next'],['campaignNotebookPage','previous']]){
    const expected=action==='campaignNotebookRealm'?'Cảnh giới chưa có trong sổ tay.':'Trang sổ tay không hợp lệ.';let reason=null;try{await controls.handle(command(live,action,value));}catch(error){reason=error.message;}
    assert(reason===expected,'Unexpected notebook refusal for '+action+'/'+value+': '+reason);assert(JSON.stringify(ctx)===oldContext);refusals.push({action,value,reason});
   }
   equal(live.extensionForFuture,{keep:['notebook',8,3,6],kind:'storyteller'});equal(live.missions.campaign.notebookFixtureMetadata,{keep:'existing extension'});
   assert(writes===0&&JSON.stringify(await s.rawSlot(known.id))===beforeKnown&&JSON.stringify(await s.rawSlot(unknown.id))===beforeUnknown,'Character switch or rejected controls wrote a save');
   return {realIndexedDB:true,readOnlySession:true,charactersCompared:2,staleCharacterRefused:true,unknownNpcHidden:true,refusals,writerCalls:writes,unknownMetadataRetained:true,wholeEnvelopesUnchanged:true,nativeAppClick:false};
  }finally{surface.frame.remove();}
 });
}
