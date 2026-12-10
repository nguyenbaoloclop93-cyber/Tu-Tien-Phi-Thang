// Real IndexedDB transactions, isolated synthetic characters and fault injection.
// No account sessions or player saves are imported into this QA context.
import {mkdir,writeFile,readFile} from 'node:fs/promises';

export async function runOptStorageHandoffBrowser(browser,base='http://127.0.0.1:4177') {
  const context=await browser.newContext({serviceWorkers:'block'}),checks=[];
  await context.addInitScript(()=>{window.BroadcastChannel=undefined});
  await context.route(base+'/opt-handoff-harness',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Handoff synthetic QA</title>'}));
  const a=await context.newPage(),b=await context.newPage();
  const boot=async(page,reload=false)=>{
    if(reload)await page.reload();else await page.goto(base+'/opt-handoff-harness');
    await page.evaluate(async()=>{
      const scope=await import('./scope.js');scope.bindAccount({site:'tu-tien-phi-thang',scope:'e'.repeat(64),legacy:false});
      window.qaStorage=await import('./game/storage.js');window.qaStore=scope.accountStore();
      window.qaLease=id=>new Promise((resolve,reject)=>{const open=indexedDB.open(qaStore);open.onerror=()=>reject(open.error);open.onsuccess=()=>{const db=open.result,tx=db.transaction('leases','readonly'),req=tx.objectStore('leases').get(id);req.onsuccess=()=>resolve(req.result);tx.oncomplete=()=>db.close()}});
    });
  };
  const check=(value,label)=>{if(!value)throw Error(label);checks.push(label)};
  try{
    await boot(a);await boot(b);
    const initial=await a.evaluate(async()=>{
      const {createCharacter}=await import('./game/engine.js');
      const c=createCharacter({name:'Handoff mô phỏng',avatar:'son',gender:'Nam',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'handoff'},1740000000000);
      await qaStorage.addSlot(c);await qaStorage.acquireWriter(c.id);
      const prepared=qaStorage.prepareWriterHandoff(c.id),key='ttpt.writer-handoff:'+JSON.stringify([qaStore,c.id]);
      return {id:c.id,prepared,key,proof:sessionStorage.getItem(key),lease:await qaLease(c.id),row:await qaStorage.rawSlot(c.id)};
    });
    check(initial.prepared,'A live owner prepares its handoff synchronously without changing the character.');
    const newTab=await b.evaluate(async x=>{
      sessionStorage.setItem(x.key,x.proof);
      try{await qaStorage.acquireWriter(x.id);return false}catch(error){return error.code==='WRITER_CONFLICT'&&performance.getEntriesByType('navigation')[0].type==='navigate'&&!sessionStorage.getItem(x.key)};
    },initial);
    check(newTab,'A normal new tab refuses even a copied valid handoff proof and consumes that copied marker.');
    await boot(a,true);
    const resumed=await a.evaluate(async id=>{const status=await qaStorage.acquireWriter(id);return {status,lease:await qaLease(id),row:await qaStorage.rawSlot(id)}},initial.id);
    check(resumed.status.resumed&&resumed.lease.epoch===initial.lease.epoch+1&&resumed.lease.owner!==initial.lease.owner&&resumed.lease.nonce!==initial.lease.nonce&&JSON.stringify(resumed.row)===JSON.stringify(initial.row),'Same-tab reload atomically rotates owner, nonce and epoch while preserving the entire save.');
    const fenced=await a.evaluate(async({id,old})=>{
      const {assertWriter}=await import('./game/save-session.js');let rejected=false;
      try{assertWriter(await qaLease(id),old,Date.now())}catch(error){rejected=error.code==='WRITER_CONFLICT'}
      const result=await qaStorage.editSlot(id,c=>{c.stones=(BigInt(c.stones)+1n).toString()});
      return rejected&&result.c.id===id;
    },{id:initial.id,old:initial.lease});
    check(fenced,'The old document token is fenced after reload and the resumed writer edits the latest record.');
    await a.evaluate(id=>qaStorage.prepareWriterHandoff(id),initial.id);
    await b.evaluate(id=>qaStorage.acquireWriter(id,{takeover:true}),initial.id);
    await boot(a,true);
    const stale=await a.evaluate(async id=>{
      let denied=false;try{await qaStorage.acquireWriter(id)}catch(error){denied=error.code==='WRITER_CONFLICT'}
      return denied&&!!(await qaStorage.exportSlot(id)).current;
    },initial.id);
    check(stale,'A handoff prepared before another tab takes over cannot reclaim the lease; export remains available.');
    await b.evaluate(id=>qaStorage.releaseWriter(id),initial.id);
    await a.evaluate(id=>qaStorage.acquireWriter(id),initial.id);
    await boot(a,true);
    const unprepared=await a.evaluate(async id=>{try{await qaStorage.acquireWriter(id);return false}catch(error){return error.code==='WRITER_CONFLICT'}},initial.id);
    check(unprepared,'A reload with no synchronous handoff never silently takes a still-active lease.');
    await mkdir('qa/results',{recursive:true});await writeFile('qa/results/opt-storage-handoff.json',JSON.stringify({status:'PASS',checks,syntheticOnly:true},null,2));
    return checks;
  }catch(error){await mkdir('qa/results',{recursive:true});await writeFile('qa/results/opt-storage-handoff.json',JSON.stringify({status:'FAIL',error:String(error.stack||error),checks},null,2));throw error}
  finally{await context.close()}
}

export async function runOptRecoveryBrowser(browser,base='http://127.0.0.1:4177') {
  const context=await browser.newContext({serviceWorkers:'block',acceptDownloads:true}),checks=[],jsErrors=[];
  let access=true;
  await context.route(base+'/access-check.json',route=>route.fulfill(access?{contentType:'application/json',body:JSON.stringify({site:'tu-tien-phi-thang',scope:'f'.repeat(64),legacy:false})}:{status:401,contentType:'application/json',body:'{}'}));
  await context.route(base+'/opt-recovery-harness',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Recovery synthetic QA</title>'}));
  const page=await context.newPage();page.on('pageerror',error=>jsErrors.push(error.message));
  const check=(value,label)=>{if(!value)throw Error(label);checks.push(label)};
  try{
    await page.goto(base+'/opt-recovery-harness');
    const fixture=await page.evaluate(async()=>{
      const {bindAccount,accountStore}=await import('./scope.js');bindAccount({site:'tu-tien-phi-thang',scope:'f'.repeat(64),legacy:false});
      const row={id:'synthetic-future-slot',current:{id:'synthetic-future-slot',saveVersion:999,gameVersion:'future-synthetic',name:'<img src=x onerror=alert(1)>',stones:'9'.repeat(500),lastAt:1740000000000,optimization:{version:999,retain:'future'}},backup:{saveVersion:8,raw:'backup preserved'}};
      const preserved={id:'synthetic-original',slot:row.id,at:1740000000000,reason:'original',record:{source:'entire original',unknown:{keep:true}}};
      const receipt={id:[row.id,'synthetic-receipt'],slot:row.id,operationId:'synthetic-receipt',value:{exact:'90071992547409931234567890'}};
      await new Promise((resolve,reject)=>{const open=indexedDB.open(accountStore(),4);open.onupgradeneeded=()=>{for(const key of ['characters','preserved','receipts'])open.result.createObjectStore(key,{keyPath:'id'})};open.onerror=()=>reject(open.error);open.onsuccess=()=>{const db=open.result,tx=db.transaction(['characters','preserved','receipts'],'readwrite');tx.objectStore('characters').add(row);tx.objectStore('preserved').add(preserved);tx.objectStore('receipts').add(receipt);tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(tx.error)}});
      const modes=[],versions=[],transaction=IDBDatabase.prototype.transaction,open=IDBFactory.prototype.open;
      IDBDatabase.prototype.transaction=function(stores,mode,...rest){modes.push(mode);if(mode!=='readonly')throw Error('Recovery attempted a write transaction');return transaction.call(this,stores,mode,...rest)};
      IDBFactory.prototype.open=function(...args){versions.push(args[1]??null);if(args.length>1)throw Error('Recovery requested a database version');return open.apply(this,args)};
      let list,raw,exported;
      try{const reader=await import('./game/rollback-storage.js');list=await reader.listRollbackSlots();raw=await reader.rawRollbackSlot(row.id);exported=await reader.exportRollbackSlot(row.id)}
      finally{IDBDatabase.prototype.transaction=transaction;IDBFactory.prototype.open=open}
      return {row,preserved,receipt,list,raw,exported,modes,versions};
    });
    check(JSON.stringify(fixture.row)===JSON.stringify(fixture.raw)&&fixture.exported.current.saveVersion===999&&fixture.exported.exportMeta.databaseVersion===4,'Standalone rollback reader preserves unknown future saves without loading a game engine or requesting a schema change.');
    check(fixture.modes.every(mode=>mode==='readonly')&&fixture.versions.every(version=>version===null)&&JSON.stringify(fixture.exported.preserved[0])===JSON.stringify(fixture.preserved)&&JSON.stringify(fixture.exported.receipts[0])===JSON.stringify(fixture.receipt),'Rollback reads only readonly transactions and exports exact preserved originals and receipts, including old stores without indexes.');
    const other=await context.newPage();await other.goto(base+'/opt-recovery-harness');
    const absent=await other.evaluate(async()=>{
      const {bindAccount}=await import('./scope.js');bindAccount({site:'tu-tien-phi-thang',scope:'a'.repeat(64),legacy:false});
      const before=JSON.stringify(await indexedDB.databases()),reader=await import('./game/rollback-storage.js');
      const list=await reader.listRollbackSlots();return list.length===0&&JSON.stringify(await indexedDB.databases())===before;
    });
    check(absent,'A different account sees no slots, and reading an absent account store creates no database.');await other.close();
    const legacy=await context.newPage();await legacy.goto(base+'/opt-recovery-harness');
    const ownership=await legacy.evaluate(async()=>{
      const {bindAccount,accountStore}=await import('./scope.js');bindAccount({site:'tu-tien-phi-thang',scope:'f'.repeat(64),legacy:true});
      await new Promise((resolve,reject)=>{const open=indexedDB.open(accountStore(),3);open.onupgradeneeded=()=>{open.result.createObjectStore('characters',{keyPath:'id'});open.result.createObjectStore('preserved',{keyPath:'id'})};open.onerror=()=>reject(open.error);open.onsuccess=()=>{const db=open.result,tx=db.transaction(['characters','preserved'],'readwrite');tx.objectStore('characters').add({id:'other-owner',current:{name:'Other owner synthetic'}});tx.objectStore('preserved').add({id:'account-owner',scope:'e'.repeat(64)});tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(tx.error)}});
      const reader=await import('./game/rollback-storage.js');let rejected=0;
      for(const fn of [()=>reader.listRollbackSlots(),()=>reader.rawRollbackSlot('other-owner'),()=>reader.exportRollbackSlot('other-owner')])try{await fn()}catch(error){if(error.message.includes('tài khoản'))rejected++}
      return rejected===3;
    });
    check(ownership,'The compatible reader refuses list, raw-read and export of a legacy store claimed by a different verified account.');await legacy.close();
    await page.goto(base+'/recovery.html');await page.waitForFunction(()=>document.documentElement.dataset.gate==='open');
    await page.getByRole('button',{name:'Xuất toàn bộ bản nguyên gốc'}).waitFor();
    check(await page.locator('#recovery-slots img').count()===0&&await page.locator('#recovery-slots h2').textContent()===fixture.row.current.name,'Recovery UI lists raw names as text and never executes imported markup.');
    const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Xuất toàn bộ bản nguyên gốc'}).click();
    const download=await downloadPromise,downloaded=JSON.parse(await readFile(await download.path(),'utf8'));
    check(JSON.stringify(downloaded.current)===JSON.stringify(fixture.row.current)&&JSON.stringify(downloaded.backup)===JSON.stringify(fixture.row.backup)&&downloaded.preserved.length===1&&downloaded.receipts.length===1,'Verified recovery.html downloads the complete future/corrupt-safe raw envelope without changing any character field.');
    access=false;await page.getByRole('button',{name:'Đọc lại danh sách'}).click();await page.waitForFunction(()=>document.documentElement.dataset.gate==='signin');
    check(await page.locator('#recovery-slots').textContent()===''&&!await page.locator('#recovery-main').isVisible(),'A failed current access check closes the recovery screen and clears displayed character information.');
    check(jsErrors.length===0,'Standalone recovery UI completes without unhandled JavaScript errors.');
    await mkdir('qa/results',{recursive:true});await writeFile('qa/results/opt-recovery-browser.json',JSON.stringify({status:'PASS',checks,jsErrors,syntheticOnly:true},null,2));return checks;
  }catch(error){await mkdir('qa/results',{recursive:true});await writeFile('qa/results/opt-recovery-browser.json',JSON.stringify({status:'FAIL',error:String(error.stack||error),checks,jsErrors},null,2));throw error}
  finally{await context.close()}
}

async function storageMatrix(page) {
  return page.evaluate(async()=>{
    const s=qaStorage,{createCharacter,stats}=await import('./game/engine.js'),{RULES}=await import('./game/data.js');
    const c=createCharacter({name:'Ma trận lưu trữ',avatar:'son',gender:'Nam',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'storage-matrix'},1740000000000);
    await s.addSlot(c);
    const cases=[],invalid=[];
    const set=(path,value)=>character=>{const keys=path.split('.');let target=character;for(const key of keys.slice(0,-1))target=target[key];target[keys.at(-1)]=value};
    const add=(path,values)=>values.forEach((value,index)=>invalid.push({name:path+' invalid '+index,mutate:set(path,value)}));
    for(const field of ['avatar','gender','origin','root','body','talent','difficulty','quality'])add(field,['',null,'synthetic-unknown']);
    for(const field of ['createdAt','lastAt','worldMs','wins','failures'])add(field,[-1,.5,Number.MAX_SAFE_INTEGER+1]);
    add('rng',[-1,.5,4294967296]);add('id',['wrong-slot-id']);add('saveVersion',[0,7,999]);
    add('name',['','   ','x'.repeat(27)]);add('seed',['','x'.repeat(81),42]);
    for(const field of ['qi','stones'])add(field,['01','+1','-1','1e30','1.5','NaN','9'.repeat(501),1n,1]);
    add('carry',[-1,.5,100000]);add('hp',[-1,stats(c).hp+1]);add('threshold',[19,101,20.5]);
    add('healCarry',[-1,.5,RULES.healMs+1]);
    for(const field of ['training','autoBreak','clockWarn'])add(field,[null,1]);
    add('stage',[-1,999]);add('realmLevel',[-1,1]);add('inventory.herb',[-1,.5,1000000000]);
    for(const field of ['journey.serial','journey.mp','journey.mpCarry','journey.fights'])add(field,[-1,.5]);
    add('journey.earned',['-1']);add('journey.rewardQi',['1e6']);add('journey.bestRarity',[-2]);add('journey.bestPlus',[51]);
    add('breakPlan',[{unknownRule:true},{maxRetries:101},{qiReserve:.5}]);
    add('optimization.automation.enabled',[1,null]);add('optimization.version',[2]);
    add('logs',[null,[{at:c.lastAt,type:'unknown',text:'test'}],[{at:-1,type:'system',text:'test'}]]);
    for(const {name,mutate} of invalid){
      const before=JSON.stringify(await s.rawSlot(c.id));let refused=false;
      try{await s.editSlot(c.id,mutate,{operationId:'invalid:'+name})}catch{refused=true}
      if(!refused||JSON.stringify(await s.rawSlot(c.id))!==before)throw Error('Storage matrix failed: '+name);
      cases.push({name:'Atomic rejection: '+name,status:'PASS'});
    }
    // Decimal boundaries include values beyond Number precision and old save
    // balances of 101/300/500 digits, without converting through floating point.
    const balances=['0','1',...([16,20,50,99,100,101,300,499,500].map(digits=>'9'.repeat(digits)))];
    for(const amount of balances){
      const before=await s.rawSlot(c.id),result=await s.editSlot(c.id,x=>{x.stones=amount}),after=await s.rawSlot(c.id);
      if(after.current.stones!==amount||after.backup.stones!==before.current.stones||result.revision!==before.revision+1||s.previewImport(after).character.stones!==amount)
        throw Error('Storage matrix failed: decimal '+amount.length+' digits');
      cases.push({name:'Exact decimal boundary '+amount.length+' digits / '+amount[0],status:'PASS'});
    }
    for(const version of ['010','020','030','040'])for(const damaged of [false,true]){
      const legacy=await(await fetch('/qa-v'+version+'.json')).json();legacy.id=crypto.randomUUID();
      const row={id:legacy.id,current:damaged?{...structuredClone(legacy),stones:'broken'}:legacy,backup:structuredClone(legacy)};
      await qaPut(row);const source=JSON.stringify(row),expected=s.selectCopy(row).c;
      await s.editSlot(row.id,()=>{});await s.editSlot(row.id,()=>{});
      const result=await s.rawSlot(row.id),history=await s.preservedSlots(row.id);
      if(result.current.stones!==expected.stones||result.current.qi!==expected.qi||result.current.saveVersion!==8||history.length!==1||JSON.stringify(history[0].record)!==source)
        throw Error('Storage matrix migration failed: '+version+' damaged='+damaged);
      cases.push({name:'Legacy '+version+' migration with '+(damaged?'corrupt':'valid')+' current',status:'PASS'});
    }
    const exportResult=await s.exportSlot(c.id);
    if(exportResult.receipts.length!==0)throw Error('Failed validation persisted an operation receipt.');
    return {status:'PASS',count:cases.length,invalidCases:invalid.length,decimalCases:balances.length,migrationCases:8,cases};
  });
}

async function storageStress(page, transactions=20000, concurrency=16) {
  return page.evaluate(async({transactions,concurrency})=>{
    const s=qaStorage,{createCharacter}=await import('./game/engine.js');
    const c=createCharacter({name:'20k giao dịch mô phỏng',avatar:'son',gender:'Nam',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'storage-stress'},1740000000000);
    c.stones='900719925474099312345678901234567890';await s.addSlot(c);await s.acquireWriter(c.id);
    const before=await s.rawSlot(c.id),initial=BigInt(c.stones),started=performance.now(),revisions=new Set();
    let next=0,committed=0,lastRevision=0,lastDelta=0,expected=0n;
    const latencies=[];
    for(let index=0;index<transactions;index++)expected+=BigInt(index%7+1);
    async function worker(){
      while(true){const index=next++;if(index>=transactions)return;
        const delta=index%7+1,at=performance.now();
        const result=await s.editSlot(c.id,character=>{character.stones=(BigInt(character.stones)+BigInt(delta)).toString();return {delta,index}},{operationId:'stress-credit:'+index});
        if(result.duplicate||revisions.has(result.revision))throw Error('Duplicate or missing committed transaction '+index);
        revisions.add(result.revision);committed++;latencies.push(performance.now()-at);
        if(result.revision>lastRevision){lastRevision=result.revision;lastDelta=delta}
      }
    }
    await Promise.all(Array.from({length:concurrency},worker));
    const row=await s.rawSlot(c.id),afterWrites=performance.now(),snapshot=JSON.stringify(row);
    if(committed!==transactions||revisions.size!==transactions||row.revision!==before.revision+transactions||BigInt(row.current.stones)!==initial+expected||BigInt(row.backup.stones)!==initial+expected-BigInt(lastDelta))
      throw Error('20k storage stress failed exact total, backup, revision or commit count.');
    const retries=await Promise.all(Array.from({length:200},(_,i)=>s.editSlot(c.id,()=>{throw Error('A replay executed its callback.')},{operationId:'stress-credit:'+(i*97%transactions)})));
    if(!retries.every(result=>result.duplicate)||JSON.stringify(await s.rawSlot(c.id))!==snapshot)
      throw Error('20k stress receipt replay changed a committed character.');
    const exported=await s.exportSlot(c.id);
    if(exported.receipts.length!==transactions||new Set(exported.receipts.map(receipt=>receipt.operationId)).size!==transactions)
      throw Error('20k stress receipts did not survive export.');
    s.readSave(row.current);s.readSave(row.backup);await s.releaseWriter(c.id);
    latencies.sort((x,y)=>x-y);
    return {status:'PASS',transactions,committed,concurrency,replayedWithoutMutation:retries.length,uniqueReceipts:exported.receipts.length,
      startRevision:before.revision,endRevision:row.revision,initial:initial.toString(),expectedCredit:expected.toString(),final:row.current.stones,
      backup:row.backup.stones,lastDelta,elapsedMs:Math.round(afterWrites-started),totalMs:Math.round(performance.now()-started),
      transactionMs:{p50:latencies[Math.floor(latencies.length*.5)],p95:latencies[Math.floor(latencies.length*.95)],max:latencies.at(-1)}};
  },{transactions,concurrency});
}

export async function runOptStorageBrowser(browser,base='http://127.0.0.1:4177') {
  const checks=[],jsErrors=[];
  let matrix=null,stress=null,handoff=null,recovery=null;
  const context=await browser.newContext({serviceWorkers:'block'});
  // Prove fencing correctness without BroadcastChannel delivery.
  await context.addInitScript(()=>{window.BroadcastChannel=undefined;});
  await context.route(base+'/opt-storage-harness',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="vi"><title>Storage QA synthetic</title><body>Storage QA</body></html>'}));
  const a=await context.newPage(),b=await context.newPage();
  for(const page of [a,b]){
    page.on('pageerror',error=>jsErrors.push(error.message));
    await page.goto(base+'/opt-storage-harness');
    await page.evaluate(async()=>{
      const {bindAccount,accountStore}=await import('./scope.js');
      bindAccount({site:'tu-tien-phi-thang',scope:'d'.repeat(64),legacy:false});
      window.qaStorage=await import('./game/storage.js');
      window.qaStore=accountStore();
      window.qaPut=async(row,store='characters')=>new Promise((resolve,reject)=>{
        const open=indexedDB.open(window.qaStore);
        open.onerror=()=>reject(open.error);
        open.onsuccess=()=>{const db=open.result,tx=db.transaction(store,'readwrite',{durability:'strict'});tx.objectStore(store).put(row);tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(tx.error)}};
      });
    });
  }
  const check=(value,message)=>{if(!value)throw Error(message);checks.push(message)};
  try {
    const fixture=await a.evaluate(async()=>{
      const {createCharacter}=await import('./game/engine.js');
      const c=createCharacter({name:'Kho mô phỏng',avatar:'son',gender:'Nam',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'opt-storage-browser'},1740000000000);
      c.stones='900719925474099312345678901234567890';
      const row={id:c.id,current:c,backup:structuredClone(c),unknownEnvelope:{mustRemain:'v2 original'}};
      // An actual schema-2 connection is closed by versionchange before upgrade.
      await new Promise((resolve,reject)=>{
        const open=indexedDB.open(window.qaStore,2);
        open.onupgradeneeded=()=>{for(const key of ['characters','preserved'])open.result.createObjectStore(key,{keyPath:'id'})};
        open.onerror=()=>reject(open.error);
        open.onsuccess=()=>{window.qaOldDb=open.result;open.result.onversionchange=()=>{window.qaOldVersionClosed=true;open.result.close()};const tx=open.result.transaction('characters','readwrite');tx.objectStore('characters').add(row);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)};
      });
      await qaStorage.listSlots();
      return {id:c.id,original:row,after:await qaStorage.rawSlot(c.id),oldClosed:!!window.qaOldVersionClosed};
    });
    check(fixture.oldClosed&&JSON.stringify(fixture.original)===JSON.stringify(fixture.after),'Schema 2→3 closes old connections and preserves current, backup and unknown fields exactly.');
    check(await b.evaluate(()=>new Promise(resolve=>{const open=indexedDB.open(window.qaStore,2);open.onerror=()=>resolve(open.error.name==='VersionError');open.onsuccess=()=>{open.result.close();resolve(false)}})),'A V0.4.4 schema-2 client cannot reopen the upgraded database to bypass fencing.');

    const atomic=await a.evaluate(async id=>{
      const s=qaStorage,before=await s.rawSlot(id);let refused=0;
      for(const mutate of [c=>{c.stones='-1'},c=>{c.stones='1';throw Error('synthetic callback abort')},async c=>{c.stones='1'}])
        try{await s.editSlot(id,mutate)}catch{refused++}
      return {refused,same:JSON.stringify(before)===JSON.stringify(await s.rawSlot(id))};
    },fixture.id);
    check(atomic.refused===3&&atomic.same,'Invalid, throwing and async actions abort atomically without modifying either copy.');

    const initial=BigInt(fixture.original.current.stones);
    const settlements=await Promise.all([a,b].map(page=>page.evaluate(async id=>{
      return qaStorage.editSlot(id,c=>{c.stones=(BigInt(c.stones)+17n).toString();return {credit:'17'}},{operationId:'synthetic-settlement-001'});
    },fixture.id)));
    const settled=await a.evaluate(id=>qaStorage.rawSlot(id),fixture.id);
    check(settlements.filter(x=>x.duplicate).length===1&&BigInt(settled.current.stones)===initial+17n&&settled.backup.stones===initial.toString(),'Concurrent repeated settlement IDs credit exact BigInt once and retain the previous valid backup.');
    check(settled.unknownEnvelope.mustRemain==='v2 original','Atomic edits retain unknown envelope metadata.');

    const quota=await a.evaluate(async id=>{
      const s=qaStorage,before=await s.rawSlot(id),history=await s.preservedSlots(id),add=IDBObjectStore.prototype.add;
      let error='';
      IDBObjectStore.prototype.add=function(value,...args){if(this.name==='receipts'&&value.operationId==='synthetic-quota')throw new DOMException('Synthetic quota failure after save put','QuotaExceededError');return add.call(this,value,...args)};
      try{await s.editSlot(id,c=>{c.stones=(BigInt(c.stones)+999n).toString()},{operationId:'synthetic-quota'})}catch(e){error=e.name}finally{IDBObjectStore.prototype.add=add}
      const unchanged=JSON.stringify(before)===JSON.stringify(await s.rawSlot(id))&&JSON.stringify(history)===JSON.stringify(await s.preservedSlots(id));
      const retry=await s.editSlot(id,c=>{c.stones=(BigInt(c.stones)+1n).toString()},{operationId:'synthetic-quota'});
      return {error,unchanged,retryDuplicate:retry.duplicate};
    },fixture.id);
    check(quota.error==='QuotaExceededError'&&quota.unchanged&&!quota.retryDuplicate,'Injected quota failure after the current/backup write rolls back all writes and receipts; a later retry succeeds once.');

    const lease=await a.evaluate(id=>qaStorage.acquireWriter(id),fixture.id);
    const locked=await b.evaluate(async id=>{
      const s=qaStorage,status=await s.writerStatus(id);let write='',acquire='';
      try{await s.editSlot(id,c=>{c.stones='1'})}catch(e){write=e.code}
      try{await s.acquireWriter(id)}catch(e){acquire=e.code}
      const exported=await s.exportSlot(id);
      return {status,write,acquire,exported:!!exported.current&&!!exported.backup&&Array.isArray(exported.receipts)};
    },fixture.id);
    check(lease.mine&&locked.status.active&&!locked.status.mine&&locked.write==='WRITER_CONFLICT'&&locked.acquire==='WRITER_CONFLICT'&&locked.exported,'Only the active writer can mutate; another tab can inspect and export every copy and receipt.');

    const takeover=await b.evaluate(id=>qaStorage.acquireWriter(id,{takeover:true}),fixture.id);
    const fenced=await a.evaluate(async id=>{
      let mutation='',renewal='';
      try{await qaStorage.editSlot(id,c=>{c.stones='1'})}catch(e){mutation=e.code}
      try{await qaStorage.renewWriter(id)}catch(e){renewal=e.code}
      return {mutation,renewal,released:await qaStorage.releaseWriter(id),exported:!!(await qaStorage.exportSlot(id)).current};
    },fixture.id);
    const bStatus=await b.evaluate(id=>qaStorage.writerStatus(id),fixture.id);
    check(takeover.epoch>lease.epoch&&fenced.mutation==='WRITER_CONFLICT'&&fenced.renewal==='WRITER_CONFLICT'&&!fenced.released&&fenced.exported&&bStatus.mine,'Explicit takeover fences stale writes and stale heartbeats transactionally, even with BroadcastChannel disabled.');

    await b.evaluate(id=>qaStorage.releaseWriter(id),fixture.id);
    const stillFenced=await a.evaluate(async id=>{try{await qaStorage.editSlot(id,c=>{c.stones='1'});return false}catch(e){return e.code==='WRITER_CONFLICT'}},fixture.id);
    check(stillFenced,'A stale tab remains fenced after the new writer releases; it cannot fall back to unleased writes.');
    const reacquired=await a.evaluate(async id=>{
      const lease=await qaStorage.acquireWriter(id);await qaStorage.editSlot(id,c=>{c.stones=(BigInt(c.stones)+1n).toString()});await qaStorage.releaseWriter(id);return lease;
    },fixture.id);
    check(reacquired.epoch>takeover.epoch,'Explicit reacquisition obtains a fresh epoch and edits the latest committed character.');

    await a.evaluate(async id=>{
      await qaStorage.acquireWriter(id);
      const lease=await new Promise((resolve,reject)=>{const open=indexedDB.open(window.qaStore);open.onerror=()=>reject(open.error);open.onsuccess=()=>{const db=open.result,tx=db.transaction('leases','readonly'),req=tx.objectStore('leases').get(id);req.onsuccess=()=>resolve(req.result);tx.oncomplete=()=>db.close()}});
      lease.renewedAt-=120000;lease.expiresAt-=120000;await qaPut(lease,'leases');
    },fixture.id);
    const expiredClaim=await b.evaluate(id=>qaStorage.acquireWriter(id),fixture.id);
    const expiredFence=await a.evaluate(async id=>{try{await qaStorage.editSlot(id,c=>{c.stones='0'});return false}catch(e){return e.code==='WRITER_CONFLICT'}},fixture.id);
    await b.evaluate(id=>qaStorage.releaseWriter(id),fixture.id);
    await a.evaluate(id=>qaStorage.acquireWriter(id),fixture.id);
    check(expiredClaim.mine&&expiredFence,'A crashed or expired session is reclaimable without takeover, while its old token remains fenced.');

    const primaryRecovery=await a.evaluate(async id=>{
      const s=qaStorage,original=await s.rawSlot(id),broken=structuredClone(original);broken.current.qi='corrupt';await qaPut(broken);
      const info=await s.inspectSlot(id),archiveCount=(await s.preservedSlots(id)).length;
      const restored=await s.recoverSlot(id,{source:'backup',expectedRevision:info.revision});
      const row=await s.rawSlot(id),history=await s.preservedSlots(id);
      let cas=false;try{await s.recoverSlot(id,{source:'backup',expectedRevision:info.revision})}catch(e){cas=e.code==='REVISION_CONFLICT'}
      return {detected:!info.currentValid&&info.backupValid&&info.recoverable,restored:row.current.qi===original.backup.qi,
        valid:s.readSave(row.current).id===id&&s.readSave(row.backup).id===id,
        preserved:history.length===archiveCount+1&&JSON.stringify(history.find(x=>x.id===restored.archiveId).record)===JSON.stringify(broken),cas};
    },fixture.id);
    check(Object.values(primaryRecovery).every(Boolean),'Recovery previews detect corruption, preserve the exact rejected original, restore two valid copies and reject stale revisions.');

    const future=await a.evaluate(async id=>{
      const s=qaStorage,row=await s.rawSlot(id),future=structuredClone(row);future.current.saveVersion=999;await qaPut(future);
      let mutations=0;for(const fn of [()=>s.editSlot(id,()=>{}),()=>s.recoverSlot(id,{source:'backup',expectedRevision:future.revision})])try{await fn()}catch(e){if(e instanceof s.NewerSave)mutations++}
      const exported=await s.exportSlot(id),unchanged=JSON.stringify(await s.rawSlot(id))===JSON.stringify(future);
      await qaPut(row);return {mutations,unchanged,exported:exported.current.saveVersion===999&&!!exported.backup};
    },fixture.id);
    check(future.mutations===2&&future.unchanged&&future.exported,'A future save refuses edits and recovery downgrade while raw export remains available.');

    const migration=await a.evaluate(async()=>{
      const s=qaStorage,raw=await (await fetch('/qa-v040.json')).json();raw.id=crypto.randomUUID();
      const source={id:raw.id,current:raw,backup:{...structuredClone(raw),stones:'12345678901234567890'},foreignMetadata:{retain:42}};
      await qaPut(source);const before=JSON.stringify(source),preview=s.previewImport(source);
      await s.editSlot(raw.id,()=>{});await s.editSlot(raw.id,()=>{});
      const archived=await s.preservedSlots(raw.id),current=await s.rawSlot(raw.id);
      const imported=await s.importSlot(source),original=await s.rawSlot(raw.id),importedHistory=await s.preservedSlots(imported.id);
      return {preview:preview.migrated&&preview.toVersion===8,archived:archived.length===1&&JSON.stringify(archived[0].record)===before,
        current:current.current.saveVersion===8&&current.backup.saveVersion===8&&current.foreignMetadata.retain===42,
        independent:imported.id!==raw.id&&JSON.stringify(original)===JSON.stringify(current),
        importOriginal:importedHistory.length===1&&JSON.stringify(importedHistory[0].record)===before};
    });
    check(Object.values(migration).every(Boolean),'Legacy migration preserves its original pair exactly once; import previews then creates an independent slot with the complete original retained.');

    const additive=await a.evaluate(async()=>{
      const s=qaStorage,{createCharacter}=await import('./game/engine.js'),{ensureOptimization}=await import('./game/optimization/state.js');
      const c=createCharacter({name:'Save8 chưa OPT',avatar:'son',gender:'Nam',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'additive-storage'},1740000000000);delete c.optimization;
      await s.addSlot(c);const original=await s.rawSlot(c.id),put=IDBObjectStore.prototype.put;
      let quota=false;
      IDBObjectStore.prototype.put=function(value,...args){if(this.name==='characters'&&value.id===c.id)throw new DOMException('Synthetic quota after archive','QuotaExceededError');return put.call(this,value,...args)};
      try{await s.editSlot(c.id,x=>{ensureOptimization(x)})}catch(e){quota=e.name==='QuotaExceededError'}finally{IDBObjectStore.prototype.put=put}
      const rollback=JSON.stringify(original)===JSON.stringify(await s.rawSlot(c.id))&&(await s.preservedSlots(c.id)).length===0;
      await s.editSlot(c.id,x=>{ensureOptimization(x)});await s.editSlot(c.id,x=>{ensureOptimization(x)});
      const preserved=await s.preservedSlots(c.id),row=await s.rawSlot(c.id);
      return {quota,rollback,archive:preserved.length===1&&preserved[0].reason==='optimization-v1-upgrade'&&JSON.stringify(preserved[0].record)===JSON.stringify(original),save8:row.current.saveVersion===8&&row.current.optimization.version===1};
    });
    check(Object.values(additive).every(Boolean),'Additive OPT migration keeps save8, preserves the original pair once and rolls back both archive and save on quota failure.');

    const importedRecovery=await a.evaluate(async()=>{
      const s=qaStorage,legacy=await(await fetch('/qa-v040.json')).text(),imported=await s.importSlot(legacy),history=await s.preservedSlots(imported.id);
      await s.editSlot(imported.id,c=>{c.stones='0'});const info=await s.inspectSlot(imported.id);
      const recovered=await s.recoverSlot(imported.id,{source:history[0].id,expectedRevision:info.revision});
      return history[0].sourceText===legacy&&recovered.c.id===imported.id&&recovered.c.stones===JSON.parse(legacy).stones;
    });
    check(importedRecovery,'Imported JSON text is retained verbatim and its original can recover only the independently created import slot.');

    const exportResult=await b.evaluate(id=>qaStorage.exportSlot(id),fixture.id);
    check(exportResult.preserved.length>0&&exportResult.receipts.length===2,'Complete export includes recovery originals and successful idempotence receipts.');

    matrix=await storageMatrix(a);
    check(matrix.count>=100,'At least 100 distinct persisted validation, decimal boundary and legacy recovery scenarios preserve atomicity.');
    stress=await storageStress(a);
    check(stress.committed===20000,'20,000 strict IndexedDB commits with 16 concurrent callers retain exact totals, revisions, backup and 200 idempotent replays.');

    // Upgrade to a hypothetical future DB only in this disposable context.
    const upgrade=await a.evaluate(async id=>{
      let notified=false;qaStorage.onStorageEvent(event=>{if(event.type==='versionchange'&&event.readonly)notified=true});
      await new Promise((resolve,reject)=>{const open=indexedDB.open(window.qaStore,4);open.onsuccess=()=>{open.result.close();resolve()};open.onerror=()=>reject(open.error)});
      let writeBlocked=false;try{await qaStorage.editSlot(id,()=>{})}catch(error){writeBlocked=error.name==='VersionError'}
      return notified&&writeBlocked&&!!(await qaStorage.exportSlot(id)).current;
    },fixture.id);
    check(upgrade,'Database version changes close connections, block old writes and retain read-only raw export through the newer schema.');
    handoff=await runOptStorageHandoffBrowser(browser,base);
    recovery=await runOptRecoveryBrowser(browser,base);
    checks.push(...handoff,...recovery);
    check(jsErrors.length===0,'Storage browser checks complete without unhandled JavaScript errors.');
    await mkdir('qa/results',{recursive:true});
    await writeFile('qa/results/opt-storage-browser.json',JSON.stringify({status:'PASS',checks,jsErrors,matrix,stress,handoff,recovery,syntheticOnly:true,broadcastChannelDisabled:true},null,2));
    return checks;
  } catch(error) {
    await mkdir('qa/results',{recursive:true});
    await writeFile('qa/results/opt-storage-browser.json',JSON.stringify({status:'FAIL',error:String(error.stack||error),checks,jsErrors,matrix,stress,handoff,recovery,syntheticOnly:true},null,2));
    throw error;
  } finally {await context.close()}
}
