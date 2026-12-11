import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const [r22Checkout,preview='http://127.0.0.1:3621/']=process.argv.slice(2);
if(!r22Checkout)throw Error('Usage: node scripts/verify-expansion-storage.mjs <R22 checkout> [localhost preview URL]');
const target=new URL(preview);
assert.ok(['localhost','127.0.0.1','[::1]'].includes(target.hostname));
assert.equal(target.pathname,'/');
const home=target.href;
const expected='876feed5a7ab2fcd8e00513ff536dab3f79fc4d0';
assert.equal(execFileSync('git',['-C',r22Checkout,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),expected);
execFileSync('git',['-C',r22Checkout,'diff','--quiet',expected,'--','dist']);
const r22=resolve(r22Checkout,'dist')+'/';
const customModule=process.env.TTPT_PLAYWRIGHT_MODULE;
const {chromium}=await import(customModule?pathToFileURL(resolve(customModule)).href:'playwright');
const executablePath=process.env.TTPT_CHROMIUM;
const browser=await chromium.launch({executablePath,args:['--no-sandbox']});
try{
 const context=await browser.newContext({serviceWorkers:'block'});
 await context.route('**/r22/**',async route=>{
  const file=new URL(route.request().url()).pathname.slice('/r22/'.length);
  if(file==='qa.html')return route.fulfill({body:'<!doctype html><title>R22 QA</title>',contentType:'text/html'});
  if(!file.endsWith('.js')||file.includes('..'))return route.fulfill({status:404,body:'no'});
  await route.fulfill({body:await readFile(r22+file),contentType:'text/javascript'});
 });
 const base=await context.newPage(),old=await context.newPage(),expanded=await context.newPage(),errors=[];
 for(const page of [base,old,expanded])page.on('pageerror',e=>errors.push(e.message));
 await old.goto(home+'r22/qa.html');
 const source=await old.evaluate(async()=>{
  const {bindAccount}=await import('/r22/scope.js');
  bindAccount({site:'tu-tien-phi-thang',scope:'0'.repeat(64),legacy:true});
  const {createCharacter}=await import('/r22/game/engine.js');
  const store=await import('/r22/game/storage.js');
  const c=createCharacter({name:'R22 QA',avatar:'son',gender:'Nam',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'ttpt-save-separation'});
  c.training=false;
  c.keepExtension={version:1,original:['gear','stones']};
  await store.addSlot(c);
  await store.editSlot(c.id,v=>{v.stones='800';return 'R22 recorded';},{operationId:'r22-verified-operation'});
  return await store.exportSlot(c.id);
 });
 await base.goto(home);
 await base.locator('main .hero').waitFor();
 const race=await base.evaluate(async id=>{
  const {copyToExpandedStorage}=await import('/game/expanded-save.js');
  return (await Promise.allSettled([copyToExpandedStorage(id),copyToExpandedStorage(id)])).map(x=>x.status);
 },source.id);
 assert.deepEqual(race.sort(),['fulfilled','rejected']);
 await expanded.goto(home+'?save=expansion#settings');
 await expanded.locator('main h1').waitFor();
 const active=await expanded.evaluate(async id=>{
  const store=await import('/game/storage.js');
  const {accountStore}=await import('/scope.js');
  const {readR22Checkpoint,portableSave}=await import('/game/expanded-save.js');
  const {exportRollbackSlot}=await import('/game/rollback-storage.js');
  const {enrollBag,bagQuote,expandBag}=await import('/game/bag-space.js');
  const {makeGear}=await import('/game/equipment.js');
  const {BALANCE}=await import('/game/adventure.js');
  const before=await store.exportSlot(id),cp=await readR22Checkpoint(id);
  await store.editSlot(id,c=>{
   c.stones='1000000';enrollBag(c,BALANCE.gearLimit);
   const quote=bagQuote(c,'tier');expandBag(c,'tier',quote.key);
   while(c.journey.gear.length<181)makeGear(c,'kiemTruc',0,'Thử kho độc lập',c.lastAt);
   c.stones='810';c.keepExtension.newFeature=true;
  },{operationId:'expanded-only'});
  return {name:accountStore(),before,cp,portable:await portableSave(id),readOnly:await exportRollbackSlot(id)};
 },source.id);
 assert.match(active.name,/^tu-tien-phi-thang-expansion-1-/);
 assert.equal(active.cp.compatibility.sourceRevision,source.revision);
 assert.deepEqual(active.cp.snapshot.current,source.current);
 assert.deepEqual(active.cp.snapshot.backup,source.backup);
 assert.deepEqual(active.cp.snapshot.receipts,source.receipts);
 assert.deepEqual(active.before.current,source.current);
 assert.equal(active.portable.slot.current.stones,'810');
 assert.equal(active.portable.slot.current.journey.gear.length,181);
 assert.deepEqual(active.readOnly.checkpoint,active.portable.checkpoint);
 assert.deepEqual(active.readOnly.slot.current,active.portable.slot.current);
 const oldAfter=await old.evaluate(async ({id,portable})=>{
  const store=await import('/r22/game/storage.js');
  let rejected=false,rawRejected=false;
  try{store.previewImport(JSON.stringify(portable));}catch{rejected=true;}
  try{store.previewImport(JSON.stringify(portable.slot.current));}catch{rawRejected=true;}
  const row=await store.exportSlot(id);
  await store.editSlot(id,c=>{c.stones='795';},{operationId:'r22-only'});
  return {row,rejected,rawRejected};
 },{id:source.id,portable:active.portable});
 assert.deepEqual(oldAfter.row.current,source.current);
 assert.deepEqual(oldAfter.row.receipts,source.receipts);
 assert.equal(oldAfter.rejected,true);
 assert.equal(oldAfter.rawRejected,true);
 await expanded.evaluate(async id=>{
  const store=await import('/game/storage.js');
  const writer=await store.acquireWriter(id);
  if(!writer.mine)throw Error('no writer');
 },source.id);
 const rival=await context.newPage();
 await rival.goto(home+'?save=expansion#settings');
 await rival.locator('main h1').waitFor();
 const outcomes=await rival.evaluate(async ({id,portable})=>{
  const store=await import('/game/storage.js');
  const {parseExpandedSave,importExpandedSave,restoreR22AsNewSlot}=await import('/game/expanded-save.js');
  let blocked=false,duplicate=false,corrupt=false;
  try{await store.editSlot(id,c=>{c.stones='1';});}catch(e){blocked=e instanceof store.WriterConflict;}
  try{await importExpandedSave(JSON.stringify(portable));}catch(e){duplicate=e.name==='ConstraintError';}
  const tampered=structuredClone(portable);tampered.checkpoint.snapshot.current.stones='1';
  try{await parseExpandedSave(JSON.stringify(tampered));}catch{corrupt=true;}
  return {blocked,duplicate,corrupt,restored:await restoreR22AsNewSlot(id),current:(await store.rawSlot(id)).current};
 },{id:source.id,portable:active.portable});
 assert.equal(outcomes.blocked,true);
 assert.equal(outcomes.duplicate,true);
 assert.equal(outcomes.corrupt,true);
 assert.equal(outcomes.current.stones,'810');
 const restored=await old.evaluate(async ({restored,id})=>{
  const store=await import('/r22/game/storage.js');
  return {copy:await store.exportSlot(restored),base:await store.rawSlot(id)};
 },{restored:outcomes.restored,id:source.id});
 assert.notEqual(restored.copy.id,source.id);
 assert.deepEqual(restored.copy.current,{...source.current,id:restored.copy.id});
 assert.deepEqual(restored.copy.preserved[0].record.current,source.current);
 assert.equal(restored.base.current.stones,'795');
 const failed=await base.evaluate(async()=>{
  const {createCharacter}=await import('/game/engine.js');
  const store=await import('/game/storage.js');
  const {copyToExpandedStorage,readR22Checkpoint}=await import('/game/expanded-save.js');
  const c=createCharacter({name:'Thử quota',avatar:'son',gender:'Nam',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'ttpt-quota'});
  await store.addSlot(c);
  const oldAdd=IDBObjectStore.prototype.add;
  IDBObjectStore.prototype.add=function(record,...args){
   if(this.name==='preserved'&&record?.id==='ttpt-expansion-r22/'+c.id)throw new DOMException('QA quota','QuotaExceededError');
   return oldAdd.call(this,record,...args);
  };
  let rejected=false,archived=false;
  try{await copyToExpandedStorage(c.id);}catch(e){rejected=e.name==='QuotaExceededError';}
  finally{IDBObjectStore.prototype.add=oldAdd;}
  try{await readR22Checkpoint(c.id);archived=true;}catch{}
  return {id:c.id,rejected,archived,source:!!(await store.rawSlot(c.id)).current};
 });
 assert.equal(failed.rejected,true);
 assert.equal(failed.source,true);
 assert.equal(failed.archived,false);
 const partial=await expanded.evaluate(async id=>{
  const {listSlots}=await import('/game/storage.js');
  return (await listSlots()).some(slot=>slot.id===id);
 },failed.id);
 assert.equal(partial,false);
 const freshContext=await browser.newContext({serviceWorkers:'block'});
 const fresh=await freshContext.newPage();
 await fresh.goto(home+'?save=expansion#settings');
 await fresh.locator('main h1').waitFor();
 const downloaded=await fresh.evaluate(async ({portable})=>{
  const {importExpandedSave,portableSave,restoreR22AsNewSlot}=await import('/game/expanded-save.js');
  const c=await importExpandedSave(JSON.stringify(portable));
  return {expanded:await portableSave(c.id),restored:await restoreR22AsNewSlot(c.id)};
 },{portable:active.portable});
 assert.equal(downloaded.expanded.slot.current.stones,'810');
 assert.deepEqual(downloaded.expanded.slot.current.journey.gear,active.portable.slot.current.journey.gear);
 assert.deepEqual(downloaded.expanded.checkpoint.snapshot.current,source.current);
 assert.notEqual(downloaded.restored,source.id);
 const finance=await expanded.evaluate(async()=>{
  const {createCharacter}=await import('/game/engine.js');
  const {enrollBag,bagQuote,expandBag}=await import('/game/bag-space.js');
  const {makeGear,enhance}=await import('/game/equipment.js');
  const {BALANCE}=await import('/game/adventure.js');
  const store=await import('/game/storage.js');
  const c=createCharacter({name:'Kiểm thử giao dịch',avatar:'son',gender:'Nam',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'finance-race'});
  enrollBag(c,BALANCE.gearLimit);c.inventory.mat01=100;
  const gear=makeGear(c,'kiemTruc',0,'Kiểm thử',c.lastAt);
  const quote=bagQuote(c,10);c.stones=String(quote.cost);
  await store.addSlot(c);await store.acquireWriter(c.id);
  const results=await Promise.allSettled([
   store.editSlot(c.id,v=>expandBag(v,10,quote.key),{operationId:'qa-purchase'}),
   store.editSlot(c.id,v=>enhance(v,gear.uid,0,v.lastAt),{operationId:'qa-enhance'})
  ]);
  const before=await store.rawSlot(c.id),original=IDBObjectStore.prototype.put;
  let quota=false;
  IDBObjectStore.prototype.put=function(row,...args){
   if(this.name==='characters'&&row.id===c.id)throw new DOMException('QA quota','QuotaExceededError');
   return original.call(this,row,...args);
  };
  try{await store.editSlot(c.id,v=>{v.stones='7777';},{operationId:'qa-quota'});}
  catch(error){quota=error.name==='QuotaExceededError';}
  finally{IDBObjectStore.prototype.put=original;}
  const after=await store.rawSlot(c.id);
  return {results:results.map(x=>x.status),before,after,quota};
 });
 assert.deepEqual(finance.results.sort(),['fulfilled','rejected']);
 assert.equal(finance.quota,true);
 assert.deepEqual(finance.before,finance.after);
 assert.ok(BigInt(finance.after.current.stones)>=0n);
 await expanded.evaluate(async id=>{
  const {releaseWriter}=await import('/game/storage.js');
  await releaseWriter(id);
 },source.id);
 const choose=expanded.locator('dialog[open] [data-act="choose:'+source.id+'"]');
 if(!await choose.isVisible())await expanded.locator('.sidebar [data-act="slots"]').click();
 await choose.click();
 await expanded.locator('main .hero h2').filter({hasText:source.current.name}).waitFor();
 const report=expanded.locator('dialog[open] .dialoghead [data-act="close"]');
 if(await report.isVisible())await report.click();
 await expanded.locator('.sidebar [data-nav="settings"]').click();
 const restoreButton=expanded.locator('[data-act="restoreR22Copy"]');
 await restoreButton.click();
 await expanded.getByText('Đã tạo ô phục hồi độc lập trong kho R22.',{exact:true}).waitFor();
 if(process.env.TTPT_QA_SCREENSHOT){
  await restoreButton.scrollIntoViewIfNeeded();
  await expanded.screenshot({path:process.env.TTPT_QA_SCREENSHOT});
 }
 assert.deepEqual(errors,[]);
 console.log('PASS unchanged R22 runtime: distinct DB3, atomic copy race, separate old/new writers, duplicate and tampered import, R22 restore to a new slot, failure rollback, round-trip export/import for 181 gear IDs, and atomic purchase versus enhancement');
}finally{
 await browser.close();
}
