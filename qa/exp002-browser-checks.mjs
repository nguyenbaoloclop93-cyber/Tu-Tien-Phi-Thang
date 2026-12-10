// EXP002 R2 acceptance through the real application UI and IndexedDB.
// An isolated localhost slot receives synthetic resources ONLY during setup.
// This suite is functional QA, not evidence for a natural player economy.
import {mkdir,writeFile} from 'node:fs/promises';

export async function runExp002BrowserChecks(browser,base='http://127.0.0.1:4177'){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const page=await context.newPage(),checks=[],jsErrors=[],layouts=[];
 const evidence={status:'UNVERIFIED',environment:'Headless Chromium; responsive emulation, not a physical mobile device',
  fixture:'Fresh isolated synthetic slot, level600, 100000000 stones and 10000 of each item; not natural economy',
  mutationPolicy:'After setup, game changes use real buttons/forms only. Playwright clock advances timed activities; sleep jumps beyond the writer lease resume through the visible takeover action before ordinary offline settlement.',checks,jsErrors,layouts};
 let fixture;
 page.on('pageerror',e=>jsErrors.push(e.message));
 const ready=()=>page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('#main'),null,{timeout:20000});
 const button=(command,scope='main')=>page.locator(scope+' [data-act="'+command+'"]');
 const modalButton=command=>button(command,'#modal[open]');
 const disabled=(command,scope='main')=>page.waitForFunction(({command,scope})=>
  document.querySelector(scope+' [data-act="'+command+'"]')?.disabled===true,{command,scope},{timeout:12000});
 const read=()=>page.evaluate(async id=>{const {rawSlot}=await import('./game/storage.js');return (await rawSlot(id)).current},fixture.id);
 async function saved(test,label){
  const started=Date.now();let last;
  while(Date.now()-started<15000){last=await read();if(test(last))return last;
   const error=await page.locator('#modal .dialogerror').allTextContents();
   if(error.length)throw Error(label+': '+error.join('; '));
   await new Promise(resolve=>setTimeout(resolve,80));
  }
  throw Error('Stored state did not reach '+label+'; toast: '+await page.locator('#toast').innerText());
 }
 async function closeModal(){
  for(let i=0;i<5;i++){
   const modal=page.locator('#modal[open]');if(!await modal.count())return;
   const close=modal.locator('[data-act="close"],[data-act="guideClose"],[data-act="guideFinish"]');
   if(!await close.count())throw Error('Unexpected blocking dialog: '+(await modal.innerText()).slice(0,180));
   await close.first().click();await modal.waitFor({state:'hidden',timeout:12000});
  }
  if(await page.locator('#modal[open]').count())throw Error('Repeated unexpected blocking dialogs');
 }
 async function sleepAndResume(ms,label){
  // fastForward fires each due timer once after a jump, modelling a suspended
  // document rather than 80 seconds of uninterrupted heartbeat execution.
  await page.clock.fastForward(ms);
  await page.waitForFunction(()=>document.documentElement.dataset.readonly==='true',null,{timeout:12000});
  await page.locator('[data-act="storageTakeover"]').first().click();
  await page.waitForFunction(()=>document.documentElement.dataset.readonly==='false',null,{timeout:12000});
  await closeModal();
  checks.push('EXP002: '+label+' sleep expires the writer lease, then explicit UI takeover resumes the latest save.');
 }
 const titles={equipment:'Trang bị',codex:'Đồ giám',quests:'Nhiệm vụ',artifacts:'Pháp bảo',formations:'Trận pháp',companions:'Đồng hành',resonance:'Cơ duyên',cultivate:'Tu luyện',dao:'Tu đạo',combat:'Chiến đấu',bag:'Túi đồ',overview:'Tổng quan',world:'Bản đồ'};
 async function go(route){
  await closeModal();await page.goto(base+'/#'+route,{waitUntil:'domcontentloaded'});await ready();await closeModal();
  await page.waitForFunction(title=>document.querySelector('main h1')?.textContent===title,titles[route],{timeout:15000});
 }
 async function confirm(){await page.locator('#vConfirm button').click();await page.locator('#modal[open]').waitFor({state:'hidden',timeout:15000})}
 async function forge(){await go('equipment');await button('v:forge:'+fixture.weapon).click()}
 const gear=(c,uid)=>c.journey.gear.find(g=>g.uid===uid);
 try{
  // Fixed civil day prevents a midnight reset from making assertions flaky.
  // It does not write the character's activity state or grant timed rewards.
  await page.clock.install({time:new Date('2026-12-10T03:00:00Z')});
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});await ready();
  fixture=await page.evaluate(async()=>{
   const {createCharacter,stats}=await import('./game/engine.js');
   const {makeGear,equip}=await import('./game/equipment.js');
   const {SLOTS,GEAR,GOODS}=await import('./game/items.js');
   const {syncCollections}=await import('./game/expansion/codex.js');
   const {PUPPETS}=await import('./game/expansion/companion-catalog.js');
   const {addSlot,setPref,readSave}=await import('./game/storage.js');
   const {SAVE_VERSION,VERSION}=await import('./game/data.js');
   const c=createCharacter({name:'Vạn Pháp QA',avatar:'kiem',gender:'Không xác định',root:'kim',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'exp002-ui'},Date.now());
   c.stage=40;c.realmLevel=60;c.training=false;c.autoBreak=false;c.stones='100000000';
   for(const id of Object.keys(GOODS))c.inventory[id]=10000;
   for(const slot of Object.keys(SLOTS)){
    const base=Object.values(GEAR).find(g=>g.slot===slot);
    const g=makeGear(c,base.id,3,'Synthetic UI acceptance fixture',c.lastAt);equip(c,g.uid);
   }
   const donors=Array.from({length:3},()=>makeGear(c,'kiemTruc',2,'Synthetic UI acceptance fixture',c.lastAt));
   syncCollections(c,c.lastAt);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;readSave(c);
   await addSlot(c);setPref('active',c.id);setPref('guide:'+c.id,'done');
   return {id:c.id,weapon:c.journey.equipped.weapon,donors:donors.map(g=>g.uid),baseName:GEAR.kiemTruc.name,
    beast:'beast_exclusive_1',puppet:Object.keys(PUPPETS)[0],version:VERSION,saveVersion:SAVE_VERSION};
  });
  if(fixture.saveVersion!==8)throw Error('EXP002 requires the save8 compatibility boundary');
  evidence.version=fixture.version;evidence.saveVersion=fixture.saveVersion;
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  await page.waitForFunction(()=>document.querySelector('.profile strong')?.textContent==='Vạn Pháp QA',null,{timeout:20000});
  await closeModal();
  checks.push('EXP002: isolated synthetic save8 fixture passes full validation and loads as the active slot.');

  await go('equipment');
  if(await page.locator('main .loadout .slot-tile').count()!==20)throw Error('Equipment does not display 20 distinct slots');
  if(Object.keys((await read()).journey.equipped).length!==20)throw Error('Fixture lost equipment slots');
  await button('v:forge:'+fixture.weapon).click();
  await modalButton('v:enhance:'+fixture.weapon).click();await confirm();
  await saved(c=>gear(c,fixture.weapon).plus===1,'first enhancement');
  await forge();await modalButton('v:refine:'+fixture.weapon).click();await confirm();
  await saved(c=>gear(c,fixture.weapon).refine===1,'first refinement star');
  await forge();
  if(!await page.locator('#modal [aria-label="Tinh luyện 1 sao"]').count())throw Error('Refinement star label missing');
  const oldAffix=structuredClone(gear(await read(),fixture.weapon).affix);
  await modalButton('v:reroll:'+fixture.weapon).click();await page.locator('#vReroll button').click();
  let state=await saved(c=>!!gear(c,fixture.weapon).rerollCandidate,'reroll candidate');
  const candidate=gear(state,fixture.weapon).rerollCandidate;
  if(JSON.stringify(gear(state,fixture.weapon).affix)!==JSON.stringify(oldAffix))throw Error('Reroll replaced affixes before acceptance');
  await modalButton('v:accept:'+fixture.weapon+':'+candidate.revision).click();
  await saved(c=>!gear(c,fixture.weapon).rerollCandidate&&JSON.stringify(gear(c,fixture.weapon).affix)===JSON.stringify(candidate.affix),'accepted reroll');
  await modalButton('v:socket:'+fixture.weapon).click();
  await page.locator('#vSocket [name="index"]').selectOption('0');await page.locator('#vSocket [name="gem"]').selectOption('gem_ruby_1');
  await page.locator('#vSocket button').click();
  await saved(c=>gear(c,fixture.weapon).gems?.[0]==='gem_ruby_1','socketed ruby');
  await go('equipment');const quickBefore=await read();await button('v:quick').click();
  await page.locator('#vQuick [name="target"]').fill('2');await page.locator('#vQuick [name="attempts"]').fill('2');await page.locator('#vQuick [name="budget"]').fill('10000');
  await page.locator('#vQuick button').click();
  state=await saved(c=>c.expansion.counters.enhance===quickBefore.expansion.counters.enhance+2,'bounded quick enhancement');
  if(BigInt(quickBefore.stones)-BigInt(state.stones)>10000n)throw Error('Quick enhancement exceeded entered budget');
  checks.push('EXP002: 20 slots, single/quick enhancement, refinement stars, reroll preview/accept and socketing persist via real forms.');

  await go('bag');await page.locator('#bagsearch').fill(fixture.baseName);
  await button('item:'+fixture.donors[0]).click();await modalButton('v:forge:'+fixture.donors[0]).click();
  await modalButton('v:fusion:'+fixture.donors[0]).click();
  await page.locator('#vFusion [name="first"]').selectOption(fixture.donors[1]);await page.locator('#vFusion [name="second"]').selectOption(fixture.donors[2]);
  await page.locator('#vFusion button').click();
  state=await saved(c=>gear(c,fixture.donors[0])?.rarity===3&&!gear(c,fixture.donors[1])&&!gear(c,fixture.donors[2]),'same-type quality fusion');
  if(!gear(state,fixture.weapon))throw Error('Fusion consumed equipped gear');
  checks.push('EXP002: bag→forge fusion consumes exactly two selected donors and preserves the equipped weapon.');

  await go('codex');
  if(await page.locator('[data-collection="category"] option').count()!==21)throw Error('Codex lacks twenty categories');
  await page.locator('[data-collection="category"]').selectOption('materials');await page.locator('[data-collection="search"]').fill('Linh Thảo');
  // Search is a real user control; the entry can also be found by its stable id.
  const herbEntry=button('collectionItem:item%3Aherb');
  if(!await herbEntry.count()){
   await page.locator('[data-collection="search"]').fill('');
   await herbEntry.waitFor({state:'visible',timeout:10000});
  }
  await herbEntry.click();
  const beforeClaim=await read();await modalButton('collectionClaim:item%3Aherb').click();
  state=await saved(c=>c.expansion.codex.claimed.includes('item:herb'),'discovery reward');
  if(BigInt(state.stones)-BigInt(beforeClaim.stones)!==2n)throw Error('Discovery reward amount differs');
  await disabled('collectionClaim:item%3Aherb','#modal[open]');
  await modalButton('collectionResearch:item%3Aherb').click();
  await saved(c=>c.expansion.codex.research['item:herb']===1,'codex research');
  await modalButton('collectionTrack:item%3Aherb').click();await saved(c=>c.expansion.tracked==='item:herb','tracked source');
  await modalButton('collectionSource:item%3Aherb~enemy_wolf').click();
  await page.waitForFunction(()=>location.hash==='#combat'&&document.querySelector('main h1')?.textContent==='Chiến đấu',null,{timeout:15000});
  if(!await button('fight:wolf').count())throw Error('Item source did not select its actual enemy');
  if((await read()).battle)throw Error('Source navigation unexpectedly began a battle');
  checks.push('EXP002: twenty codex groups, inspect/reward once/research/track and actual herb source navigation work without auto-starting combat.');

  await go('quests');state=await read();
  const task='collectionQuest:daily~research~'+state.expansion.quests.daily.period;
  await button(task).click();await saved(c=>c.expansion.quests.daily.claimed.includes('research'),'daily research reward');
  await disabled(task);
  for(const kind of ['weekly','story','achievement','daily']){
   await button('collectionQuestTab:'+kind).click();
   await page.locator('main [data-act^="collectionQuest:'+kind+'~"]').first().waitFor({state:'attached'});
  }
  checks.push('EXP002: adaptive daily reward is saved once; weekly, story and achievement tabs render real task boards.');

  await go('artifacts');await button('v:artifactAcquire:artifact_sword_1').click();await confirm();
  await saved(c=>!!c.expansion.artifacts.owned.artifact_sword_1,'artifact acquisition');
  await button('v:artifact:artifact_sword_1').click();await page.locator('#vArtifactAssign [name="role"]').selectOption('combat');await page.locator('#vArtifactAssign button').click();
  await saved(c=>c.expansion.artifacts.slots.combat==='artifact_sword_1','combat artifact assignment');
  await button('v:artifact:artifact_sword_1').click();await modalButton('v:artifactUpgrade:artifact_sword_1:level').click();await confirm();
  await saved(c=>c.expansion.artifacts.owned.artifact_sword_1.level===2,'artifact nurturing');
  await go('formations');
  for(const id of ['formation_combat_1','formation_cultivation_1']){
   await button('v:formationAcquire:'+id).click();await confirm();await saved(c=>!!c.expansion.formations.owned[id],'formation acquisition '+id);
   await button('v:formationAssign:'+id).click();await saved(c=>[c.expansion.formations.combat,c.expansion.formations.utility].includes(id),'formation deployment '+id);
  }
  await button('v:formation:formation_combat_1').click();await modalButton('v:formationUpgrade:formation_combat_1:0').click();await confirm();
  await saved(c=>c.expansion.formations.owned.formation_combat_1.core===2,'formation core upgrade');
  checks.push('EXP002: separate combat artifact, artifact level, combat+utility formations and formation core are acquired/upgraded through UI.');

  await go('companions');await button('expCompanion:beast~'+fixture.beast).click();await modalButton('expBeastEgg:'+fixture.beast).click();
  await saved(c=>c.expansion.companions.egg?.id===fixture.beast,'beast egg contract');
  await button('expEggIdentify').click();await saved(c=>c.expansion.companions.egg?.identified,'egg identification');
  await sleepAndResume(80000,'80-second incubation');await saved(c=>c.expansion.companions.egg?.remaining===0,'ordinary incubation timer');
  await go('overview');await go('companions');await button('expEggHatch').click();
  await saved(c=>!!c.expansion.companions.beasts[fixture.beast]&&!c.expansion.companions.egg,'beast hatch');
  await button('expCompanion:beast~'+fixture.beast).click();await modalButton('expCompanionDeploy:beast~'+fixture.beast).click();
  await saved(c=>c.expansion.companions.activeBeast===fixture.beast,'single active beast');
  await modalButton('expCompanionFeed:beast~'+fixture.beast).click();await saved(c=>c.expansion.companions.beasts[fixture.beast].bond===6,'feeding bond');
  await modalButton('expCompanionSkill:beast~'+fixture.beast+'~strike').click();await saved(c=>c.expansion.companions.beasts[fixture.beast].skills.strike===2,'companion skill');
  await page.locator('#expCompanionGearForm [name="uid"]').selectOption(fixture.donors[0]);await page.locator('#expCompanionGearForm button').click();
  state=await saved(c=>c.expansion.companions.beasts[fixture.beast].equipped.weapon===fixture.donors[0],'exclusive companion equipment ownership');
  if(state.journey.equipped.weapon!==fixture.weapon)throw Error('Equipping the beast displaced player gear');
  await closeModal();await button('expCompanionTab:puppet').click();await button('expCompanion:puppet~'+fixture.puppet).click();await modalButton('expPuppetCraft:'+fixture.puppet).click();
  await saved(c=>!!c.expansion.companions.puppets[fixture.puppet],'puppet construction');
  await button('expCompanion:puppet~'+fixture.puppet).click();await modalButton('expCompanionDeploy:puppet~'+fixture.puppet).click();
  await saved(c=>c.expansion.companions.activePuppet===fixture.puppet&&c.expansion.companions.activeBeast===fixture.beast,'one beast and one puppet coexist');
  checks.push('EXP002: egg contract/identify/real incubation/hatch, beast deployment/feed/skill/equipment and independent puppet deployment persist.');

  // The final area's defensive elite survives the player's opening hit.
  // This is an actual fight, not an injected battle/receipt or a damage stub.
  await go('world');await button('visit:altar').click();await saved(c=>c.journey.area==='altar','endgame combat area');
  await page.locator('main #opponent').selectOption('altar_elite_3');await button('fight:altar_elite_3').click();
  state=await saved(c=>c.battle?.id==='altar_elite_3'&&c.battle.allies?.length===2,'two independent battle allies');
  if(state.battle.allies[0].kind!=='beast'||state.battle.allies[1].kind!=='puppet'||
   state.battle.expansionCombat?.artifact?.id!=='artifact_sword_1'||state.battle.expansionCombat?.formation?.id!=='formation_combat_1')throw Error('Deployed team was not copied into the real battle');
  await page.locator('main .ally-panel').getByText('Đồng hành trong trận',{exact:true}).waitFor({state:'visible'});
  if(await page.locator('main .ally-panel .v-card').count()!==2)throw Error('Combat panel omits an active ally');
  const energyBefore=state.expansion.companions.puppets[fixture.puppet].energy;
  await page.clock.fastForward(12000);
  state=await saved(c=>!c.battle&&c.journey.lastFight?.id==='altar_elite_3','real cooperative combat result');
  const result=state.journey.lastFight,puppet=result.allies?.find(a=>a.kind==='puppet');
  if(result.result!=='win'||result.allies?.length!==2||result.allies.some(a=>a.actions<1)||result.allyDamage<=0||
   !puppet||puppet.energy>=energyBefore||state.expansion.companions.puppets[fixture.puppet].energy!==puppet.energy||result.cooperation?.damage<=0)
   throw Error('Allied combat did not produce real actions, damage, artifact damage and persisted energy consumption');
  evidence.combat={enemy:result.id,result:result.result,elapsed:result.elapsed,allyDamage:result.allyDamage,artifactAndSynergyDamage:result.cooperation.damage,allies:result.allies};
  await closeModal();await mkdir('qa/results',{recursive:true});await page.screenshot({path:'qa/results/exp002-combat.png',fullPage:true});
  checks.push('EXP002: a real elite fight renders two allies, consumes puppet energy, applies allied/artifact damage and saves the exact battle receipt.');

  await go('cultivate');await page.locator('[data-cultivation-guide]').waitFor({state:'visible'});
  const beforeCalm=await read();await button('preparationCalm').click();await saved(c=>!!c.dao.study,'free preparation begins');
  await sleepAndResume(32000,'32-second preparation');
  state=await saved(c=>!c.dao.study&&c.dao.resolve>beforeCalm.dao.resolve&&c.dao.mind>beforeCalm.dao.mind,'free preparation completes');
  if(state.stones!==beforeCalm.stones||JSON.stringify(state.inventory)!==JSON.stringify(beforeCalm.inventory))throw Error('Free preparation charged resources');
  // A fast-forward of >15 seconds deliberately follows the ordinary offline
  // settlement path, which can display a real harvest report above the page.
  await closeModal();
  await button('preparationMode').click();await page.waitForFunction(()=>location.hash==='#dao',null,{timeout:10000});
  checks.push('EXP002: cultivation guidance starts a free 30-second practice, increases Dao-heart without charging items and opens breakthrough mode selection.');

  for(const width of [320,390,768,1366]){
   await page.setViewportSize({width,height:844});
   for(const route of ['equipment','codex','quests','artifacts','formations','companions','resonance','cultivate','bag']){
    await go(route);
    const size=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,inner:innerWidth}));
    layouts.push({width,route,...size});if(size.scroll>size.inner+4)throw Error('Horizontal overflow '+width+' '+route+': '+JSON.stringify(size));
   }
  }
  checks.push('EXP002: all nine primary screens fit 320/390/768/1366 CSS-pixel viewports.');
  await page.setViewportSize({width:390,height:844});await go('equipment');
  await mkdir('qa/results',{recursive:true});await page.screenshot({path:'qa/results/exp002-mobile.png',fullPage:true});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:20000});
  const cache=await page.evaluate(async()=>{
   const keys=await caches.keys(),name=keys.find(x=>x.startsWith('tu-tien-shell-'));
   return {name,paths:name?(await(await caches.open(name)).keys()).map(r=>new URL(r.url).pathname):[]};
  });
  if(!cache.name?.includes(fixture.version))throw Error('PWA shell does not match app version');
  for(const name of ['state','catalog','gear','artifacts','companions','companion-catalog','codex','quests','sources','synergy','validate'])
   if(!cache.paths.includes('/game/expansion/'+name+'.js'))throw Error('Missing cached expansion module '+name);
  for(const name of ['expansion-actions','expansion-views','collection-actions','collection-views','companion-actions','companion-views'])
   if(!cache.paths.includes('/ui/'+name+'.js'))throw Error('Missing cached UI module '+name);
  if(!cache.paths.includes('/expansion.css'))throw Error('Missing expansion styles in PWA cache');
  evidence.pwa={name:cache.name,assets:cache.paths.length};
  checks.push('EXP002: current PWA cache contains every expansion runtime/UI module and stylesheet.');

  function preserved(c){return {saveVersion:c.saveVersion,qi:c.qi,carry:c.carry,stones:c.stones,inventory:c.inventory,
   gear:c.journey.gear,equipped:c.journey.equipped,artifacts:c.expansion.artifacts,formations:c.expansion.formations,
   codex:c.expansion.codex,quests:c.expansion.quests,tracked:c.expansion.tracked,
   activeBeast:c.expansion.companions.activeBeast,activePuppet:c.expansion.companions.activePuppet,
   beastGear:c.expansion.companions.beasts[fixture.beast].equipped,beastSkills:c.expansion.companions.beasts[fixture.beast].skills,
   heart:{resolve:c.dao.resolve,mind:c.dao.mind,foundation:c.dao.foundation}}}
  const beforeReload=preserved(await read());await page.reload({waitUntil:'domcontentloaded'});await ready();
  await page.waitForFunction(()=>document.querySelector('.profile strong')?.textContent==='Vạn Pháp QA',null,{timeout:15000});await closeModal();
  const afterReload=await read();
  if(JSON.stringify(preserved(afterReload))!==JSON.stringify(beforeReload))throw Error('Reload changed protected expansion state');
  if(afterReload.training||afterReload.saveVersion!==8||BigInt(afterReload.stones)<0n||Object.values(afterReload.inventory).some(n=>!Number.isSafeInteger(n)||n<0))throw Error('Invalid persisted resources/training/save schema');
  const valid=await page.evaluate(async id=>{const {rawSlot,readSave}=await import('./game/storage.js');return readSave((await rawSlot(id)).current).saveVersion},fixture.id);
  if(valid!==8)throw Error('Final save failed strict validator');
  checks.push('EXP002: save8 reload preserves exact player resources, gear, collections/claims, artifact/formation assignments and companion ownership.');
  if(jsErrors.length)throw Error('Browser JavaScript errors: '+jsErrors.join('; '));
  evidence.status='PASS';await writeFile('qa/results/exp002-browser.json',JSON.stringify(evidence,null,2));return checks;
 }catch(e){
  evidence.status='FAIL';evidence.error=String(e.stack||e);await mkdir('qa/results',{recursive:true});
  evidence.failureLayout=await page.evaluate(()=>{
   const identify=el=>el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+[...el.classList].slice(0,5).map(x=>'.'+x).join('');
   const rect=r=>Object.fromEntries(['left','right','top','bottom','width','height'].map(k=>[k,Math.round(r[k]*100)/100]));
   const offenders=[...document.querySelectorAll('body *')].flatMap(el=>{
    const r=el.getBoundingClientRect();if(!r.width||!r.height||r.right<=innerWidth+4&&r.left>=-4)return [];
    const s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden')return [];
    return [{selector:identify(el),parent:el.parentElement?identify(el.parentElement):null,
     text:(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,160),rect:rect(r),
     clientWidth:el.clientWidth,scrollWidth:el.scrollWidth,parentClientWidth:el.parentElement?.clientWidth,
     style:{display:s.display,position:s.position,width:s.width,minWidth:s.minWidth,maxWidth:s.maxWidth,
      gridTemplateColumns:s.gridTemplateColumns,flexShrink:s.flexShrink,whiteSpace:s.whiteSpace,overflowX:s.overflowX}}];
   }).sort((a,b)=>b.rect.right-a.rect.right||a.rect.width-b.rect.width).slice(0,50);
   return {url:location.href,viewport:{width:innerWidth,height:innerHeight,scrollX,scrollY},
    documentWidth:document.documentElement.scrollWidth,fonts:document.fonts.status,offenders};
  }).catch(error=>({diagnosticError:String(error)}));
  await page.screenshot({path:'qa/results/exp002-failure.png',fullPage:true}).catch(()=>{});
  await writeFile('qa/results/exp002-browser.json',JSON.stringify(evidence,null,2));throw e;
 }finally{await context.close()}
}
