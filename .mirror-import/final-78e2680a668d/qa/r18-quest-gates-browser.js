// Synthetic historical fixtures are explicit. Actual claims use rendered
// controls and the canonical controllers/settlement/IndexedDB, programmatically.
export const R18_QUEST_GATES_GROUP_COUNT=3;

export function createR18QuestGateFixture(kind,{e,s,story,campaign,catalog,levels,stats},now){
 if(!['fresh','v2-four','v2-nineteen','legacy-v1','legacy-v2','legacy-stage'].includes(kind))throw Error('Unknown quest gate fixture');
 const c=e.createCharacter({name:'R18 điều kiện '+kind,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r18-gates-'+kind},now);
 c.training=false;c.autoBreak=false;c.extensionForFuture={keep:['quest-gates',8,3,6],kind};
 if(kind!=='fresh'){c.stage=kind==='legacy-stage'?0:1;c.realmLevel=levels.migratedLevel(c.stage);}
 story.reconcileStory(c,now);campaign.ensureCampaign(c);
 if(kind!=='fresh'){
  // Historical proof fixtures only; these claims are not asserted to be earned.
  for(const q of story.STORY_QUESTS.slice(0,4)){c.missions.story.progress[q.id]=q.goal;c.missions.story.claimed[q.id]=true;}
  if(kind==='legacy-v1'||kind==='legacy-stage'){c.missions.story.version=1;delete c.missions.story.completedChapters;}
  if(kind==='legacy-v2')c.missions.story.completedChapters={'0':'v31.quest.00.04'};
  if(kind==='v2-nineteen')for(const q of catalog.CAMPAIGN_QUESTS.filter(q=>q.kind==='main'&&q.realm===0).slice(0,15)){c.missions.campaign.progress[q.id]=q.goal;c.missions.campaign.claimed[q.id]=true;}
 }
 c.missions.story.extensionForFuture={unknownFlag:false};c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return s.readSave(c);
}

export async function runR18QuestGatesBrowserGroups({cfg,check,assert,equal,wait,s,e,statsModule,settlement,rpc}){
 const [hints,storyViews,campaignViews,story,campaign,catalog,levels,chapters,data]=await Promise.all([
  'ui/quest-gate-hints.js','ui/site-master-views.js','ui/campaign-views.js','game/site-master/story.js',
  'game/site-master/campaign.js','game/site-master/campaign-catalog.js','game/realm-level.js','game/site-master/chapter-policy.js','game/data.js'
 ].map(path=>import(cfg.base+path)));
 const api={e,s,story,campaign,catalog,levels,stats:statsModule.stats},first='v31.quest.00.01',second='v31.quest.00.02',next='v31.quest.01.01',ending='master.quest.00.main.20';
 const load=async id=>{const row=await s.rawSlot(id);assert(!s.selectCopy(row).recovered,'Gate fixture unexpectedly selected backup');equal(s.readSave(row.current),row.current);return row;};
 // No settlement on fixture creation: a legacy v1 pure-read case must keep v1.
 const add=async(kind,now)=>{const c=createR18QuestGateFixture(kind,api,now);await s.addSlot(c);return (await load(c.id)).current;};
 const createFrame=async()=>{
  const frame=document.createElement('iframe');frame.title='R18 điều kiện nhiệm vụ';frame.style.cssText='width:375px;height:1000px;border:0';frame.src=cfg.base+'qa-render.html';document.body.append(frame);
  try{
   await wait(()=>frame.contentDocument?.querySelector('#battle-root'),'Quest gate render frame');const doc=frame.contentDocument,target=doc.querySelector('#battle-root');
   await wait(()=>{try{return doc.readyState==='complete'&&[...doc.querySelectorAll('link[rel="stylesheet"]')].every(link=>link.sheet)&&[...doc.styleSheets].some(sheet=>sheet.href&&new URL(sheet.href).pathname.endsWith('/style.css')&&sheet.cssRules.length>0);}catch{return false;}},'All actual quest gate and campaign styles');
   return {frame,doc,target};
  }catch(error){frame.remove();throw error;}
 };
 const draw=(target,c,ctx={})=>{const before=JSON.stringify(c),context=JSON.stringify(ctx);target.innerHTML=storyViews.storyPanel(c)+campaignViews.campaignPanel(c,ctx);assert(JSON.stringify(c)===before&&JSON.stringify(ctx)===context,'Gate render changed character or context');for(const card of target.querySelectorAll('[data-quest-gate]'))for(let node=card.parentElement;node&&target.contains(node);node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;};
 const cards=(target,c,ctx={})=>{
  const actual=[...target.querySelectorAll('[data-quest-gate]')],realm=ctx.masterRealm??0;
  const expected=[...hints.questGateHints(c,{kind:'story'}),...hints.questGateHints(c,{kind:'main',realm}),...hints.questGateHints(c,{kind:'side',realm})];
  assert(actual.length<=3);equal(actual.map(node=>node.dataset.questGate),expected.map(row=>row.id),'Actual view did not expose exactly the bounded owner-derived hint set');
  for(const row of expected){
   const node=actual.find(node=>node.dataset.questGate===row.id);assert(node.textContent.includes(row.name));assert(!node.querySelector('button,[data-act],a,input,select'),'Locked hint exposed an action');
   const panel=node.closest('section'),prefix=row.kind==='story'?'siteStoryClaim:':'campaignClaim:',shown=part=>part.type==='prerequisite'&&[...panel.querySelectorAll('button[data-act]')].some(button=>button.dataset.act===prefix+part.id);
   equal([...node.querySelectorAll('[data-quest-deficit]')].map(chip=>({type:chip.dataset.questDeficit,label:chip.textContent})),row.deficits.map(part=>({type:part.type,label:shown(part)?'Hoàn thành nhiệm vụ đang mở ở trên.':part.label})));
   for(const part of row.deficits.filter(part=>part.type==='prerequisite'))assert(node.querySelector('[data-quest-prerequisite="'+part.id+'"]'),'Contextual hint lost its canonical prerequisite identity');
   assert(row.deficits.every(part=>['stage','prerequisite','chapter'].includes(part.type)),'Invented flag or area condition');
  }
  return expected.map(row=>({id:row.id,kind:row.kind,deficits:row.deficits,displayedDeficits:[...actual.find(node=>node.dataset.questGate===row.id).querySelectorAll('[data-quest-deficit]')].map(chip=>({type:chip.dataset.questDeficit,label:chip.textContent,prerequisiteId:chip.dataset.questPrerequisite??null}))}));
 };
 const mobile=async(surface,label)=>{
  const {frame,doc,target}=surface,widths=[];
  for(const width of [320,375]){
   frame.style.width=width+'px';await new Promise(resolve=>setTimeout(resolve,30));
   const innerWidth=frame.contentWindow.innerWidth,documentClientWidth=doc.documentElement.clientWidth,documentWidth=doc.documentElement.scrollWidth;
   const geometry='requested='+width+', innerWidth='+innerWidth+', clientWidth='+documentClientWidth+', scrollWidth='+documentWidth;
   assert(innerWidth===width,'Incorrect actual gate viewport width '+label+': '+geometry);
   assert(documentClientWidth>0&&documentClientWidth<=innerWidth,'Invalid available gate viewport '+label+': '+geometry);
   assert(documentWidth<=documentClientWidth+1,'Gate document overflow '+label+': '+geometry);
   for(const node of target.querySelectorAll('[data-quest-gate],[data-quest-gate] h3,[data-quest-deficit]')){
    const box=node.getBoundingClientRect(),style=frame.contentWindow.getComputedStyle(node);assert(box.width>0&&box.left>=0&&box.right<=documentClientWidth+1&&node.scrollWidth<=node.clientWidth+1,'Gate text clipped '+label+': '+geometry+', left='+box.left+', right='+box.right+', nodeWidth='+box.width+', nodeClientWidth='+node.clientWidth+', nodeScrollWidth='+node.scrollWidth+': '+node.textContent);assert(style.visibility!=='hidden'&&style.display!=='none','Gate content is hidden');
   }
   widths.push({width,innerWidth,documentClientWidth,documentWidth,scrollbarWidth:innerWidth-documentClientWidth,renderedCards:target.querySelectorAll('[data-quest-gate]').length});
  }
  return widths;
 };
 const activate=async(target,command,handle)=>{const button=[...target.querySelectorAll('button[data-act]')].find(node=>node.dataset.act===command);assert(button&&!button.disabled,'Missing active actual quest command '+command);assert(await handle(button.dataset.act)===true);};
 const peerRead=async id=>{const peer=await rpc('raw',{id});assert(!peer.error);equal(peer.value,await s.rawSlot(id));};

 await check('R18 actual first quest claim removes its lock hint while read-only mobile hints preserve IndexedDB',async()=>{
  const now=Date.now(),surface=await createFrame(),ctx={readonly:true,masterRealm:0};let live=await add('fresh',now),writes=0;const id=live.id,{target}=surface;
  const control=storyViews.siteMasterControls({get:()=>live,mutate:async fn=>{const result=await settlement.settleSlot(s.editSlot,id,now,false,fn);live=result.c;writes++;return result.value.result;},refresh:()=>draw(target,live,ctx),show(){},notify(){}});
  try{
   const before=JSON.stringify(await s.rawSlot(id));draw(target,live,ctx);const initial=cards(target,live,ctx);assert(initial.find(row=>row.kind==='story')?.id===second);
   assert(initial.find(row=>row.kind==='story').deficits.some(part=>part.id===first));const widths=await mobile(surface,'before first claim');assert(writes===0&&JSON.stringify(await s.rawSlot(id))===before,'Reading lock hints invoked a writer');
   // This transition deliberately switches from read-only observation to an authorized QA action.
   ctx.readonly=false;const stones=BigInt(live.stones),rng=live.rng;await activate(target,'siteStoryClaim:'+first,command=>{const [action,...parts]=command.split(':');return control.handle(action,parts.join(':'));});
   assert(writes===1&&live.missions.story.claimed[first]===true&&BigInt(live.stones)-stones===BigInt(story.STORY_QUESTS[0].rewardStones)&&live.rng===rng);
   live=(await load(id)).current;ctx.readonly=true;draw(target,live,ctx);const after=cards(target,live,ctx);assert(!after.some(row=>row.id===second));assert(story.storyProgress(live).find(q=>q.id===second).unlocked);await peerRead(id);
   const paid=JSON.stringify(await s.rawSlot(id));widths.push(...await mobile(surface,'after first claim'));assert(JSON.stringify(await s.rawSlot(id))===paid);
   ctx.readonly=false;let refusal=null;try{await control.handle('siteStoryClaim','v31.quest.00.03');}catch(error){refusal=error.message;}finally{ctx.readonly=true;}assert(refusal==='Hãy hoàn thành chương trước và đạt cảnh giới yêu cầu.','Unexpected locked-claim refusal: '+refusal);assert(JSON.stringify(await s.rawSlot(id))===paid,'Rejected locked claim changed envelope');
   return {realIndexedDB:true,actualStoryController:true,firstClaimId:first,oneReward:true,initial,after,widths,readOnlyEnvelopeUnchanged:true,lockedClaimRefusal:refusal,secondDocumentRead:true,programmaticRenderedCommand:true,nativeAppClick:false,fixture:'Fresh synthetic character; training paused, owners initialize journals. No stage/resource/quest-progress grants before the actual first claim.'};
  }finally{surface.frame.remove();}
 });

 await check('R18 canonical twentieth claim clears the exact next-chapter deficit without an extra replay reward',async()=>{
  const now=Date.now(),surface=await createFrame(),{target}=surface,ctx={masterRealm:0};let live=await add('v2-nineteen',now);const id=live.id;
  const control=campaignViews.campaignControls({ctx,get:()=>live,mutate:async fn=>{const result=await settlement.settleSlot(s.editSlot,id,now,false,fn);live=result.c;return result.value.result;},refresh:()=>draw(target,live,ctx),show(){},notify(){},go(){}});
  try{
   assert(Object.keys(live.missions.story.claimed).length+Object.keys(live.missions.campaign.claimed).length===19);assert(!chapters.storyChapterComplete(live,0));draw(target,live,ctx);
   const before=JSON.stringify(await s.rawSlot(id)),initial=cards(target,live,ctx),chapter=initial.find(row=>row.id===next);assert(chapter&&chapter.deficits.length===1&&chapter.deficits[0].type==='chapter'&&chapter.deficits[0].id===ending);assert(chapter.deficits[0].label.includes(catalog.CAMPAIGN_BY_ID[ending].nameVi));
   const widths=await mobile(surface,'before twentieth claim');assert(JSON.stringify(await s.rawSlot(id))===before);
   const stones=BigInt(live.stones),rng=live.rng;await activate(target,'campaignClaim:'+ending,command=>control.handle(command));live=(await load(id)).current;draw(target,live,ctx);
   assert(live.missions.story.completedChapters[0]===ending&&chapters.storyChapterComplete(live,0));assert(story.storyProgress(live).find(q=>q.id===next).unlocked);assert(!target.querySelector('[data-quest-gate="'+next+'"]'));
   assert(BigInt(live.stones)-stones===BigInt(catalog.CAMPAIGN_BY_ID[ending].rewardStones)&&live.rng===rng);const after=cards(target,live,ctx),paid=await load(id);widths.push(...await mobile(surface,'after twentieth claim'));equal(await s.rawSlot(id),paid);await peerRead(id);
   await control.handle('campaignClaim:'+ending);const replay=await load(id);equal(replay.current,paid.current,'Replay changed paid character');assert(replay.revision===paid.revision+1,'Expected ordinary controller replay to commit another storage revision');
   return {realIndexedDB:true,actualCampaignController:true,initial,after,widths,actualEndingClaim:ending,reward:catalog.CAMPAIGN_BY_ID[ending].rewardStones,canonicalChapterProof:true,replayCurrentUnchanged:true,replayWriterRevisionAdvanced:true,readOnlyEnvelopeUnchanged:true,secondDocumentRead:true,nativeAppClick:false,fixture:'Stage1 and first19 historical claim markers are provisioned and strict-reader valid; the twentieth claim alone is executed through actual rendered controller/settleSlot. This is chapter-gate QA, not natural19/20 progression.'};
  }finally{surface.frame.remove();}
 });

 await check('R18 legacy chapter rights keep their existing unlock policy during strict read-only mobile rendering',async()=>{
  const now=Date.now(),surface=await createFrame(),{target}=surface,cases=[];
  try{
   for(const kind of ['legacy-v1','legacy-v2','legacy-stage','v2-four']){
    const live=await add(kind,now),id=live.id,ctx={readonly:true,masterRealm:0},raw=JSON.stringify(await s.rawSlot(id)),version=live.missions.story.version,before=JSON.stringify(live);draw(target,live,ctx);
    assert(version===(kind==='legacy-v1'||kind==='legacy-stage'?1:2),'Fixture creation changed the expected historical story version');
    const rows=cards(target,live,ctx),storyGate=rows.find(row=>row.kind==='story'),owner=story.storyProgress(live).find(q=>q.id===next),right=chapters.storyChapterComplete(live,0);
    if(kind==='legacy-v1'||kind==='legacy-v2'){assert(right&&owner.unlocked);assert(!target.querySelector('[data-quest-gate="'+next+'"]'));assert(storyGate.deficits.every(part=>part.type!=='chapter'));}
    if(kind==='legacy-stage'){assert(right&&!owner.unlocked&&storyGate.id===next);equal(storyGate.deficits,[{type:'stage',minimum:1,label:'Đạt '+data.STAGES[1].title}]);}
    if(kind==='v2-four'){assert(!right&&!owner.unlocked&&storyGate.id===next);assert(storyGate.deficits.length===1&&storyGate.deficits[0].type==='chapter'&&storyGate.deficits[0].id===ending);}
    const widths=await mobile(surface,kind);await peerRead(id);const reloaded=(await load(id)).current;equal(reloaded,live);assert(reloaded.missions.story.version===version);
    draw(target,reloaded,ctx);equal(cards(target,reloaded,ctx),rows);assert(JSON.stringify(live)===before&&JSON.stringify(await s.rawSlot(id))===raw,'Legacy hint read migrated policy or changed the full envelope');
    equal(live.extensionForFuture,{keep:['quest-gates',8,3,6],kind});equal(live.missions.story.extensionForFuture,{unknownFlag:false});cases.push({kind,storyVersion:version,previousChapterRight:right,nextChapterUnlocked:owner.unlocked,rows,widths,entireEnvelopeUnchanged:true,readDidNotUpgradePolicy:true});
   }
   return {realIndexedDB:true,readOnlyConsumer:true,cases,secondDocumentRead:true,unknownMetadataRetained:true,newAreaFlagPolicy:false,fullR41206Acceptance:false,nativeAppClick:false,writerLeaseVerified:false,fixture:'Historical claim/proof variants are explicitly synthetic and strict-reader valid. No settle/claim is called while testing their legacy read behavior; this is not a read-only session authorization or lease proof.'};
  }finally{surface.frame.remove();}
 });
}
