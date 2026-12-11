// Preview-only helper, served by scripts/preview.mjs; never bundled in dist.
// Each run owns a random account scope and deletes only the database it created.
const button=document.querySelector('#run'),summary=document.querySelector('#summary'),results=document.querySelector('#results');
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const assert=(ok,message)=>{if(!ok)throw Error(message)};
let passed=0,failed=0;
function show(name,error){const li=document.createElement('li');li.className=error?'fail':'pass';li.textContent=(error?'FAIL: ':'PASS: ')+name+(error?'\n'+(error.stack||error):'');results.append(li);summary.textContent=passed+' passed / '+failed+' failed';}
async function reject(fn,code){try{await fn()}catch(error){assert(!code||error.code===code||error.name===code,'Wrong rejection: '+error);return error}throw Error('Expected rejection')}
button.addEventListener('click',async()=>{
  button.disabled=true;summary.textContent='Running…';
  let databaseName,storageA,scope,originalBroadcast=globalThis.BroadcastChannel;
  const run=async(name,fn)=>{try{await fn();passed++;show(name)}catch(error){failed++;show(name,error);throw error}};
  const open=(version)=>new Promise((resolve,reject)=>{const request=version===undefined?indexedDB.open(databaseName):indexedDB.open(databaseName,version);request.onerror=()=>reject(request.error);request.onsuccess=()=>resolve(request.result)});
  const updateRow=async row=>{const db=await open();try{await new Promise((resolve,reject)=>{const tx=db.transaction('characters','readwrite');tx.objectStore('characters').put(row);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)})}finally{db.close()}};
  try{
    scope=await import('./scope.js');
    const random=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
    assert(scope.bindAccount({site:'tu-tien-phi-thang',scope:random,legacy:false}),'Synthetic binding failed');
    databaseName=scope.accountStore();
    globalThis.BroadcastChannel=undefined;
    const [{createCharacter},{ensureOptimization},{OPT_VERSION,CULTIVATION_RULESET}]=await Promise.all([import('./game/engine.js'),import('./game/optimization/state.js'),import('./game/optimization/catalog.js')]);
    storageA=await import('./game/storage.js?synthetic-session=a-'+random);
    const storageB=await import('./game/storage.js?synthetic-session=b-'+random);
    const reader=await import('./game/rollback-storage.js');
    const c=createCharacter({name:'Synthetic storage fixture',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'storage-browser'},1740000000000);
    delete c.optimization;c.carry=12345;c.extension={unknown:['keep',17]};
    const original={id:c.id,current:c,backup:structuredClone(c),unknownEnvelope:{keep:true}};
    await run('schema 2 upgrades to 3 without changing any save field or envelope',async()=>{
      await new Promise((resolve,reject)=>{
        const request=indexedDB.open(databaseName,2);
        request.onupgradeneeded=()=>{request.result.createObjectStore('characters',{keyPath:'id'});request.result.createObjectStore('preserved',{keyPath:'id'})};
        request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('characters','readwrite');tx.objectStore('characters').add(original);tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(tx.error)}};
      });
      assert((await storageA.listSlots()).length===1,'Old slot absent');
      assert(equal(await storageA.rawSlot(c.id),original),'Upgrade modified the save');
      const db=await open();assert(db.version===3,'Database did not upgrade');
      assert(['characters','preserved','leases','receipts'].every(k=>db.objectStoreNames.contains(k)),'Missing stores');db.close();
      await reject(()=>open(2),'VersionError');
    });
    await run('operation receipt commits once and keeps all v049 subsystems and unknown envelope fields',async()=>{
      await storageA.acquireWriter(c.id);
      await reject(()=>storageB.acquireWriter(c.id),'WRITER_CONFLICT');
      let calls=0;
      const action=draft=>{calls++;draft.stones=String(BigInt(draft.stones)+7n);return {award:7}};
      const first=await storageA.editSlot(c.id,action,{operationId:'synthetic-award'});
      const again=await storageA.editSlot(c.id,action,{operationId:'synthetic-award'});
      assert(calls===1&&again.duplicate===true&&again.revision===first.revision,'Operation repeated');
      const row=await storageA.rawSlot(c.id);
      assert(row.current.optimization.version===OPT_VERSION&&row.current.optimization.cultivationRuleset===CULTIVATION_RULESET,'New write did not fence old policy readers');
      assert(equal(row.unknownEnvelope,original.unknownEnvelope),'Envelope lost');
      for(const key of ['systems','companions','codex','missions','extension','carry'])assert(equal(row.current[key],c[key]),'Changed '+key);
      assert((await storageA.exportSlot(c.id)).receipts.length===1,'Missing receipt');
    });
    await run('validation and asynchronous callback failures abort save, backup, revision and receipts atomically',async()=>{
      const before=await storageA.exportSlot(c.id);
      await reject(()=>storageA.editSlot(c.id,draft=>{draft.stones='-1';return 'invalid'},{operationId:'invalid-write'}));
      await reject(()=>storageA.editSlot(c.id,async draft=>{draft.stones='99'},{operationId:'async-write'}));
      const after=await storageA.exportSlot(c.id);
      delete before.exportMeta;delete after.exportMeta;
      assert(equal(after,before),'Failed write changed persisted data');
    });
    await run('takeover fences stale sessions without BroadcastChannel and release fences queued callbacks',async()=>{
      const before=await storageA.writerStatus(c.id),taken=await storageB.acquireWriter(c.id,{takeover:true});
      assert(taken.epoch===before.epoch+1,'Fence epoch did not advance');
      await reject(()=>storageA.editSlot(c.id,draft=>{draft.stones='0'}),'WRITER_CONFLICT');
      await storageB.editSlot(c.id,draft=>{draft.stones=String(BigInt(draft.stones)+1n)});
      await storageB.releaseWriter(c.id);
      await reject(()=>storageB.editSlot(c.id,draft=>{draft.stones='0'}),'WRITER_CONFLICT');
      assert(!!(await storageA.exportSlot(c.id)).current,'Read-only export blocked');
      await storageA.acquireWriter(c.id);
    });
    await run('first new-policy write preserves its exact pre-upgrade envelope once',async()=>{
      await storageA.editSlot(c.id,draft=>ensureOptimization(draft));
      await storageA.editSlot(c.id,draft=>ensureOptimization(draft));
      const archives=(await storageA.preservedSlots(c.id)).filter(x=>x.reason==='cultivation-beta-upgrade');
      assert(archives.length===1,'Upgrade archived more than once');
      assert(equal(archives[0].record,original),'Original upgrade envelope changed');
    });
    let legacyPolicyId;
    await run('existing OPT1 upgrades atomically to the explicit Beta ruleset and archives the exact original only once',async()=>{
      const legacy=structuredClone(original.current);legacy.id=crypto.randomUUID();legacyPolicyId=legacy.id;
      ensureOptimization(legacy);legacy.optimization.version=1;delete legacy.optimization.cultivationRuleset;
      legacy.optimization.extension={opaque:['preserve',23]};legacy.qi='8'.repeat(500);legacy.carry=98317;
      const before={id:legacy.id,current:legacy,backup:structuredClone(legacy),revision:7,opaqueEnvelope:{keep:true}};
      await updateRow(before);
      await storageA.listSlots();
      assert(equal(await storageA.rawSlot(legacy.id),before),'A read rewrote the OPT1 envelope');
      await storageA.acquireWriter(legacy.id);
      const first=await storageA.editSlot(legacy.id,()=>{});
      assert(first.revision===8&&first.c.optimization.version===OPT_VERSION&&first.c.optimization.cultivationRuleset===CULTIVATION_RULESET,'Policy upgrade was not atomic');
      assert(first.c.qi===legacy.qi&&first.c.carry===legacy.carry,'Policy upgrade changed exact saved Qi');
      assert(equal(first.c.optimization.extension,legacy.optimization.extension),'Policy upgrade stripped unknown state');
      await storageA.editSlot(legacy.id,()=>{});
      const archives=(await storageA.preservedSlots(legacy.id)).filter(x=>x.reason==='cultivation-beta-upgrade');
      assert(archives.length===1&&equal(archives[0].record,before),'OPT1 original was changed or archived repeatedly');
    });
    let r3SlotId;
    await run('OPT2 first R3 write archives the exact Site 0.4.11 envelope once and preserves unknown fields',async()=>{
      const legacy=structuredClone(original.current);legacy.id=crypto.randomUUID();r3SlotId=legacy.id;
      ensureOptimization(legacy);legacy.optimization.version=2;legacy.gameVersion='0.4.11';
      legacy.optimization.extension={keep:['site',42]};legacy.qi='7'.repeat(500);legacy.carry=83179;
      const before={id:legacy.id,current:legacy,backup:structuredClone(legacy),revision:12,customEnvelope:{keep:99}};
      await updateRow(before);await storageA.listSlots();assert(equal(await storageA.rawSlot(legacy.id),before),'Read mutated OPT2');
      await storageA.acquireWriter(legacy.id);
      const {createPersonalGoal}=await import('./game/pham-gioi/progress.js');
      const first=await storageA.editSlot(legacy.id,draft=>createPersonalGoal(draft,{name:'Persistent R3 goal',kind:'wins',target:3},draft.lastAt),{operationId:'r3-goal'});
      const again=await storageA.editSlot(legacy.id,()=>{throw Error('Duplicate operation ran')},{operationId:'r3-goal'});
      assert(first.c.optimization.version===OPT_VERSION&&first.revision===13&&again.duplicate,'OPT2 upgrade was not fenced/atomic');
      assert(first.c.phamGioi.progress.goals.length===1,'R3 action missing');
      assert(first.c.qi===legacy.qi&&first.c.carry===legacy.carry,'Upgrade changed exact Qi');
      assert(equal(first.c.optimization.extension,legacy.optimization.extension),'Unknown OPT fields lost');
      await storageA.editSlot(legacy.id,()=>{});
      const archives=(await storageA.preservedSlots(legacy.id)).filter(x=>x.reason==='pham-gioi-r3-upgrade');
      assert(archives.length===1&&equal(archives[0].record,before),'OPT2 original not preserved exactly once');
      assert(equal((await storageA.rawSlot(legacy.id)).customEnvelope,before.customEnvelope),'Unknown envelope lost');
    });
    await run('OPT3 five-package first write preserves the exact V0.4.12 envelope once and fences old clients',async()=>{
      const legacy=structuredClone(original.current);legacy.id=crypto.randomUUID();ensureOptimization(legacy);legacy.optimization.version=3;legacy.gameVersion='0.4.12';
      legacy.phamGioi={version:1,unknownAddon:{keep:['all',42]}};legacy.qi='8'.repeat(500);legacy.carry=71359;
      const before={id:legacy.id,current:legacy,backup:structuredClone(legacy),revision:20,unknownEnvelope:{keep:true}};
      await updateRow(before);await storageA.listSlots();assert(equal(await storageA.rawSlot(legacy.id),before),'Read rewrote OPT3');await storageA.acquireWriter(legacy.id);
      const {enableEconomyObservation}=await import('./game/pham-gioi/economy-observations.js');
      const result=await storageA.editSlot(legacy.id,c=>enableEconomyObservation(c,c.lastAt),{operationId:'five-package-start'});
      assert(result.c.optimization.version===OPT_VERSION&&result.revision===21,'Upgrade did not fence old writer atomically');
      assert(result.c.qi===legacy.qi&&result.c.carry===legacy.carry&&equal(result.c.phamGioi.unknownAddon,legacy.phamGioi.unknownAddon),'Upgrade altered progress or unknown fields');
      const duplicate=await storageA.editSlot(legacy.id,()=>{throw Error('Duplicate action ran')},{operationId:'five-package-start'});assert(duplicate.duplicate,'Repeated operation was not idempotent');
      const archives=(await storageA.preservedSlots(legacy.id)).filter(x=>x.reason==='pham-gioi-r3-five-pack-upgrade');assert(archives.length===1&&equal(archives[0].record,before),'Exact OPT3 envelope was not preserved once');
    });
    await run('OPT4 pill write upgrades once, keeps its exact envelope and rejects duplicate debit',async()=>{
      const [{give},{CULTIVATION_PILLS,useCultivationPill}]=await Promise.all([import('./game/trades/state.js'),import('./game/cultivation-pills.js')]);
      const legacy=structuredClone(original.current);legacy.id=crypto.randomUUID();ensureOptimization(legacy);legacy.optimization.version=4;legacy.gameVersion='0.4.24';legacy.stage=1;legacy.realmLevel=1;
      const id=CULTIVATION_PILLS.find(p=>p.realm===1&&p.effectType==='time_rate').id;give(legacy,id,2,2);
      const before={id:legacy.id,current:legacy,backup:structuredClone(legacy),revision:30,unknownEnvelope:{newClientMustKeep:true}};
      await updateRow(before);assert(equal(await storageA.rawSlot(legacy.id),before),'Read altered OPT4');await storageA.acquireWriter(legacy.id);
      const result=await storageA.editSlot(legacy.id,c=>{const used=useCultivationPill(c,id,2,{transactionId:'browser-pill',expectedRevision:0});assert(used.ok,'Pill rejected');return used},{operationId:'browser-pill-write'});
      assert(result.c.optimization.version===OPT_VERSION&&result.revision===31&&result.c.inventory[id]===1&&result.c.cultivationPills.rateBuff,'New pill did not persist');
      const duplicate=await storageA.editSlot(legacy.id,()=>{throw Error('Duplicate pill ran')},{operationId:'browser-pill-write'});assert(duplicate.duplicate,'Duplicate debited inventory');
      const archives=(await storageA.preservedSlots(legacy.id)).filter(x=>x.reason==='site-master-update');assert(archives.length===1&&equal(archives[0].record,before),'Exact OPT4 envelope not archived');
      const safe=await storageA.rawSlot(legacy.id);
      for(const path of ['cultivationPills','master','missions.story','journey.masterBattle']){
        const row=structuredClone(safe),keys=path.split('.');let parent=row.current;for(const key of keys.slice(0,-1))parent=parent[key];parent[keys.at(-1)]={version:['master','missions.story'].includes(path)?3:2,receipt:'future-'+path};await updateRow(row);
        const error=await reject(()=>storageA.editSlot(legacy.id,c=>{c.stones='0'}));assert(error instanceof storageA.NewerSave,'Future '+path+' fell back to backup');
        assert(equal(await storageA.rawSlot(legacy.id),row),'Future '+path+' bytes changed');assert(equal((await reader.exportRollbackSlot(legacy.id)).current,row.current),'Future '+path+' raw export lost data');
      }
      await updateRow(safe);
    });
    await run('OPT5 Master upgrade archives the exact V0.4.25 envelope and all new namespace receipts survive reload',async()=>{
      const [{ensureCampaign},{configureMasterOps}]=await Promise.all([import('./game/site-master/campaign.js'),import('./game/site-master/actions.js')]);
      const legacy=structuredClone(original.current);legacy.id=crypto.randomUUID();ensureOptimization(legacy);legacy.optimization.version=5;legacy.gameVersion='0.4.25';legacy.extension={untouched:['raw',73]};
      const before={id:legacy.id,current:legacy,backup:structuredClone(legacy),revision:41,unknownEnvelope:{master:true}};
      await updateRow(before);assert(equal(await storageA.rawSlot(legacy.id),before),'Read rewrote OPT5');await storageA.acquireWriter(legacy.id);
      const result=await storageA.editSlot(legacy.id,v=>{ensureCampaign(v);configureMasterOps(v,{maxSpend:'0',maxSteps:1});return 'initialized';},{operationId:'master-upgrade'});
      assert(result.c.optimization.version===OPT_VERSION&&result.revision===42,'Master write was not atomic');
      const archives=(await storageA.preservedSlots(legacy.id)).filter(x=>x.reason==='site-master-complete-upgrade');assert(archives.length===1&&equal(archives[0].record,before),'Exact OPT5 original not archived');
      const duplicate=await storageA.editSlot(legacy.id,()=>{throw Error('Duplicate executed')},{operationId:'master-upgrade'});assert(duplicate.duplicate,'Master write repeated');
      const saved=await storageA.rawSlot(legacy.id);assert(equal(saved.current.extension,legacy.extension),'Unknown metadata lost');
      for(const path of ['masterOps','ownerEquipment','missions.campaign','companions.master','dao.masterSkills','dao.masterTraits']){
        const row=structuredClone(saved),parts=path.split('.');let at=row.current;for(const key of parts.slice(0,-1))at=at[key];at[parts.at(-1)]={version:2,receipt:'future'};await updateRow(row);
        const error=await reject(()=>storageA.editSlot(legacy.id,v=>{v.stones='0'}));assert(error instanceof storageA.NewerSave,'Future '+path+' selected backup');assert(equal(await storageA.rawSlot(legacy.id),row),'Future data changed');
      }
      await updateRow(saved);
    });
    await run('story v1 endpoint upgrade preserves its exact envelope once; failed commit and replay are atomic',async()=>{
      const story=await import('./game/site-master/story.js');
      const legacy=structuredClone(original.current);legacy.id=crypto.randomUUID();ensureOptimization(legacy);
      const four=story.STORY_QUESTS.filter(q=>q.realm===0);
      assert(four.length===4,'Legacy chapter fixture must contain exactly four Site quests');
      legacy.missions.story={version:1,progress:Object.fromEntries(four.map(q=>[q.id,q.goal])),claimed:Object.fromEntries(four.map(q=>[q.id,true])),lastReceipt:null,lastFightNumber:-1,extension:{keep:['story',71]}};
      const before={id:legacy.id,current:legacy,backup:structuredClone(legacy),revision:73,opaqueEnvelope:{keep:['chapter',19]}};
      await updateRow(before);await storageA.listSlots();
      assert(equal(await storageA.rawSlot(legacy.id),before),'Pure read rewrote the v1 envelope');
      const read=storageA.readSave(before.current);assert(read.missions.story.version===1&&story.storyChapterComplete(read,0),'Read lost the legacy .04 entitlement');
      assert(equal(await storageA.rawSlot(legacy.id),before),'Preview/read wrote the source');
      await storageA.acquireWriter(legacy.id);
      const put=IDBObjectStore.prototype.put;
      try{
        IDBObjectStore.prototype.put=function(...args){if(this.name==='characters'&&args[0]?.id===legacy.id)throw new DOMException('Synthetic story commit quota','QuotaExceededError');return put.apply(this,args)};
        await reject(()=>storageA.editSlot(legacy.id,draft=>story.reconcileStory(draft,draft.lastAt),{operationId:'story-endpoint-upgrade'}),'QuotaExceededError');
      }finally{IDBObjectStore.prototype.put=put}
      assert(equal(await storageA.rawSlot(legacy.id),before),'Failed commit changed current, backup, revision or envelope');
      assert((await storageA.preservedSlots(legacy.id)).length===0,'Failed commit left an archive');
      assert((await storageA.exportSlot(legacy.id)).receipts.length===0,'Failed commit consumed the operation receipt');
      const result=await storageA.editSlot(legacy.id,draft=>story.reconcileStory(draft,draft.lastAt),{operationId:'story-endpoint-upgrade'});
      assert(result.revision===74&&result.c.missions.story.version===2,'Upgrade did not commit the story policy atomically');
      assert(result.c.missions.story.completedChapters[0]==='v31.quest.00.04'&&story.storyChapterComplete(result.c,0),'Legacy chapter proof lost');
      assert(result.c.stones===legacy.stones&&result.c.qi===legacy.qi,'Upgrade awarded or removed resources');
      assert(equal(result.c.missions.story.extension,legacy.missions.story.extension),'Unknown story fields lost');
      const duplicate=await storageA.editSlot(legacy.id,()=>{throw Error('Duplicate chapter upgrade ran')},{operationId:'story-endpoint-upgrade'});
      assert(duplicate.duplicate&&duplicate.revision===result.revision,'Replay advanced the revision');
      await storageA.editSlot(legacy.id,draft=>story.reconcileStory(draft,draft.lastAt));
      const archives=(await storageA.preservedSlots(legacy.id)).filter(x=>x.reason==='story-chapter-endpoints-upgrade');
      assert(archives.length===1&&equal(archives[0].record,before),'Original v1 envelope was not preserved exactly once');
      assert(equal((await storageA.rawSlot(legacy.id)).opaqueEnvelope,before.opaqueEnvelope),'Unknown envelope fields lost');
    });
    await run('future Pham Gioi primary blocks old-backup fallback and remains exportable unchanged',async()=>{
      const row=await storageA.rawSlot(r3SlotId);row.current.phamGioi={version:2,unknown:['future']};
      delete row.backup.phamGioi;row.backup.optimization.version=2;await updateRow(row);
      const selected=await reject(async()=>storageA.selectCopy(row));assert(selected instanceof storageA.NewerSave,'Future Pham Gioi selected an old backup');
      const write=await reject(()=>storageA.editSlot(r3SlotId,d=>{d.stones='0'}));assert(write instanceof storageA.NewerSave,'Future Pham Gioi allowed write');
      const recovery=await reject(()=>storageA.recoverSlot(r3SlotId,{expectedRevision:row.revision}));assert(recovery instanceof storageA.NewerSave,'Future Pham Gioi allowed downgrade recovery');
      assert(equal(await storageA.rawSlot(r3SlotId),row),'Refusal changed data');
      assert(equal((await reader.exportRollbackSlot(r3SlotId)).current,row.current),'Future Pham Gioi raw export lost data');
    });
    let importedId;
    await run('raw text import creates a new slot and exports the exact original plus 500-digit values',async()=>{
      const source=structuredClone(original);source.current.qi='9'.repeat(500);source.current.stones='8'.repeat(500);
      const text='\uFEFF\n  '+JSON.stringify(source,null,2)+'\n';
      const preview=storageA.previewImport(text);
      assert(preview.character.qi===source.current.qi,'Long decimal changed');
      const imported=await storageA.importSlot(text);importedId=imported.id;
      assert(imported.id!==source.id,'Import reused source slot');
      const exported=await storageA.exportSlot(imported.id);
      assert(exported.current.qi===source.current.qi&&exported.current.stones===source.current.stones,'Imported value changed');
      assert(exported.preserved.length===1&&exported.preserved[0].sourceText===text,'Original text not preserved');
      assert(equal(exported.preserved[0].record,source),'Original envelope changed');
      assert(exported.current.optimization.version===OPT_VERSION&&exported.current.optimization.cultivationRuleset===CULTIVATION_RULESET,'Imported slot permits an old-policy writer');
    });
    await run('exact Beta basic import is preserved and incompatible Beta loadout cannot create or overwrite a slot',async()=>{
      const load=async url=>{const response=await fetch(url,{cache:'no-store'});assert(response.ok,'Fixture unavailable: '+url);return response.text()};
      const [baseText,loadoutText]=await Promise.all([load('./qa-sites-beta-base.json'),load('./qa-sites-beta-loadout.json')]);
      const base=JSON.parse(baseText),loadout=JSON.parse(loadoutText);
      assert(equal(storageA.previewImport(baseText).character,base),'Basic Beta preview altered source');
      const imported=await storageA.importSlot(baseText),exported=await storageA.exportSlot(imported.id);
      assert(imported.id!==base.id&&exported.preserved[0].sourceText===baseText,'Beta import did not preserve exact source');
      assert(equal(exported.preserved[0].record,base),'Beta original character changed');
      const ids=(await storageA.listSlots()).map(x=>x.id).sort(),before=await storageA.exportSlot(c.id);delete before.exportMeta;
      const error=await reject(()=>storageA.importSlot(loadoutText),'IMPORT_INCOMPATIBLE');
      assert(error.message.includes('spiritEssence')&&error.message.includes('HP 441'),'Missing actionable compatibility reason');
      const backup=structuredClone(base);backup.id=loadout.id;
      await reject(()=>storageA.importSlot({id:loadout.id,current:loadout,backup}),'IMPORT_INCOMPATIBLE');
      const after=await storageA.exportSlot(c.id);delete after.exportMeta;
      assert(equal(after,before),'Rejected Beta import changed an existing slot');
      assert(equal((await storageA.listSlots()).map(x=>x.id).sort(),ids),'Rejected Beta import created a slot');
      assert(loadoutText===JSON.stringify(loadout,null,2)+'\n','Beta fixture text was changed');
    });
    await run('future optimization primary cannot be downgraded but remains exportable unchanged',async()=>{
      const row=await storageA.rawSlot(importedId);row.current.optimization={version:OPT_VERSION+1,unknown:'future-data'};
      await updateRow(row);
      const selectedError=await reject(async()=>storageA.selectCopy(row));
      assert(selectedError instanceof storageA.NewerSave,'Future copy did not use future-version guard');
      await storageA.acquireWriter(importedId);
      const recoveryError=await reject(()=>storageA.recoverSlot(importedId,{expectedRevision:row.revision}));
      assert(recoveryError instanceof storageA.NewerSave,'Future recovery did not use future-version guard');
      const exported=await reader.exportRollbackSlot(importedId);
      assert(equal(exported.current,row.current)&&equal(exported.backup,row.backup),'Future save changed');
    });
    await run('unsupported cultivation ruleset refuses write and recovery instead of selecting an older backup',async()=>{
      const row=await storageA.rawSlot(legacyPolicyId);row.current.optimization.cultivationRuleset='future-ruleset';
      row.backup.optimization.version=1;delete row.backup.optimization.cultivationRuleset;
      await updateRow(row);
      const error=await reject(async()=>storageA.selectCopy(row));
      assert(error instanceof storageA.NewerSave,'Unknown ruleset fell back to an older backup');
      const writeError=await reject(()=>storageA.editSlot(legacyPolicyId,draft=>{draft.stones='0'}));
      assert(writeError instanceof storageA.NewerSave,'Unknown ruleset allowed a mutation');
      const recoveryError=await reject(()=>storageA.recoverSlot(legacyPolicyId,{expectedRevision:row.revision}));
      assert(recoveryError instanceof storageA.NewerSave,'Unknown ruleset allowed downgrade recovery');
      assert(equal(await storageA.rawSlot(legacyPolicyId),row),'Unsupported policy refusal modified its source');
      assert(equal((await reader.exportRollbackSlot(legacyPolicyId)).current,row.current),'Read-only raw export lost unsupported policy');
    });
    await run('corrupt offline report is detected and explicit revision-checked recovery preserves the replaced original',async()=>{
      const broken=await storageA.rawSlot(c.id);broken.current.offlineRun={version:1,report:{gain:'invalid'}};
      await updateRow(broken);
      const inspection=await storageA.inspectSlot(c.id);
      assert(!inspection.currentValid&&inspection.backupValid&&inspection.recoverable,'Corruption not detected');
      await reject(()=>storageA.recoverSlot(c.id,{expectedRevision:inspection.revision+1}),'REVISION_CONFLICT');
      assert(equal(await storageA.rawSlot(c.id),broken),'Stale recovery changed source');
      const recovered=await storageA.recoverSlot(c.id,{expectedRevision:inspection.revision});
      assert(recovered.revision===inspection.revision+1,'Recovery revision incorrect');
      const exported=await storageA.exportSlot(c.id),archive=exported.preserved.find(x=>x.id===recovered.archiveId);
      assert(archive&&equal(archive.record,broken),'Replaced original lost');
      assert(equal(exported.current,exported.backup),'Recovery backup is not valid current copy');
    });
    summary.textContent='PASS — '+passed+' real IndexedDB scenarios; '+failed+' failed';
    document.documentElement.dataset.result='pass';
  }catch(error){
    if(!failed){failed++;show('Harness setup',error)}
    summary.textContent='FAIL — '+passed+' passed / '+failed+' failed';document.documentElement.dataset.result='fail';
  }finally{
    globalThis.BroadcastChannel=originalBroadcast;
    if(databaseName)await new Promise(resolve=>{const request=indexedDB.deleteDatabase(databaseName);request.onsuccess=request.onerror=resolve;request.onblocked=()=>{const li=document.createElement('li');li.textContent='Synthetic database cleanup waiting for another synthetic connection.';results.append(li);resolve()}});
    button.textContent='Checks finished — reload to run again';
  }
});

// A parent QA runner waits for the module listener before pressing Run.
document.documentElement.dataset.storageHarnessReady='true';
