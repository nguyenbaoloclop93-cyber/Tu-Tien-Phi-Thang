import {accountId,baseAccountStore,expandedAccountStore,expandedStorage,EXPANDED_EXPORT,expansionCheckpointId as archiveId} from '../scope.js';
import {DATABASE_VERSION,exportSlot,readSave} from './storage.js';
import {SAVE_VERSION} from './data.js';
import {OPT_VERSION} from './optimization/catalog.js';

const stores=['characters','preserved','leases','receipts'];

function openStore(name,create){
 return new Promise((resolve,reject)=>{
  let blocked=false,created=false;
  const request=indexedDB.open(name,DATABASE_VERSION);
  request.onupgradeneeded=event=>{
   if(!create||event.oldVersion>0){request.transaction.abort();return;}
   created=true;
   for(const key of stores){
    const store=request.result.createObjectStore(key,{keyPath:'id'});
    if(key==='preserved'||key==='receipts')store.createIndex('slot','slot');
   }
  };
  request.onblocked=()=>{blocked=true;reject(Error('Kho nhân vật đang được ứng dụng khác cập nhật.'));};
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{
   const database=request.result;
   if(blocked){database.close();return;}
   database.onversionchange=()=>database.close();
   resolve({database,created});
  };
 });
}

function transaction(database,names,mode,work){
 return new Promise((resolve,reject)=>{
  const tx=mode==='readwrite'?database.transaction(names,mode,{durability:'strict'}):database.transaction(names,mode);
  let value,error;
  const safe=fn=>()=>{
   try{fn();}
   catch(cause){error=cause;tx.abort();}
  };
  const done=result=>{value=result;};
  tx.oncomplete=()=>resolve(value);
  tx.onabort=()=>reject(error??tx.error??Error('Giao dịch bảo toàn dữ liệu đã dừng.'));
  safe(()=>work(tx,done,safe))();
 }).finally(()=>database.close());
}

function validateR22(snapshot){
 const {id,current,backup}=snapshot;
 if(!id||current?.id!==id||current.saveVersion!==SAVE_VERSION||current.optimization?.version!==OPT_VERSION||
    !Number.isSafeInteger(snapshot.revision)||snapshot.revision<0)throw Error('Hãy mở và lưu nhân vật tương thích R22 trước khi tạo bản mở rộng.');
 function canonical(value){
  const character=readSave(value),factor=character.battle?.factor;
  if(character.id!==id||character.journey.gear.length>180||factor&&(factor.enemy>2||factor.reward>2)||
     character.battle?.masterRules>=3)throw Error('Bản lưu đã vượt giới hạn đọc của R22.');
  return character;
 }
 const primary=canonical(current);
 if(backup)canonical(backup);
 const restored=structuredClone(primary);
 restored.id='ttpt-r22-restore-verify';
 readSave(restored);
}

async function digest(value){
 const bytes=new TextEncoder().encode(JSON.stringify(value));
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('');
}

export async function copyToExpandedStorage(id){
 if(expandedStorage())throw Error('Hãy tạo bản mở rộng từ kho nhân vật R22.');
 const source=await exportSlot(id);
 validateR22(source);
 // Keep the exact R22 envelope. The copy uses a separate DB3 namespace and
 // leaves the source lease, revision, receipts and originals untouched.
 const compatibility={format:1,saveVersion:SAVE_VERSION,databaseVersion:DATABASE_VERSION,optimizationVersion:OPT_VERSION,
  sourceRevision:source.revision,sourceSha256:await digest(source)};
 const checkpoint={id:archiveId(id),snapshot:source,compatibility,scope:accountId()};
 const {exportMeta,preserved,receipts,...row}=source;
 const {database}=await openStore(expandedAccountStore(),true);
 await transaction(database,['characters','preserved','receipts'],'readwrite',tx=>{
  tx.objectStore('characters').add({...row,expansionCompatibility:compatibility});
  const history=tx.objectStore('preserved');
  history.add(checkpoint);
  for(const record of preserved)history.add(record);
  for(const record of receipts)tx.objectStore('receipts').add(record);
 });
 const verified=await readR22Checkpoint(id);
 if(verified.compatibility.sourceSha256!==compatibility.sourceSha256)throw Error('Không xác minh được bản sao tương thích R22.');
 return compatibility;
}

async function checkpointRecord(id){
 const {database}=await openStore(expandedAccountStore(),false);
 return transaction(database,['preserved'],'readonly',(tx,done,safe)=>{
  const request=tx.objectStore('preserved').get(archiveId(id));
  request.onsuccess=safe(()=>done(request.result));
 });
}

export async function readR22Checkpoint(id){
 const checkpoint=await checkpointRecord(id);
 if(!checkpoint||checkpoint.scope!==accountId()||checkpoint.snapshot?.id!==id||
    checkpoint.compatibility?.format!==1||await digest(checkpoint.snapshot)!==checkpoint.compatibility.sourceSha256)
   throw Error('Bản sao R22 không tồn tại hoặc không qua kiểm tra toàn vẹn.');
 validateR22(checkpoint.snapshot);
 return checkpoint;
}

export async function restoreR22AsNewSlot(id){
 if(!expandedStorage())throw Error('Hãy khôi phục từ ô trong kho mở rộng.');
 const {snapshot,compatibility}=await readR22Checkpoint(id);
 const restored=readSave(snapshot.current);
 restored.id=crypto.randomUUID();
 readSave(restored);
 const name=baseAccountStore(),legacy=name==='tu-tien-phi-thang';
 const {database,created}=await openStore(name,true);
 return transaction(database,['characters','preserved'],'readwrite',(tx,done,safe)=>{
  const history=tx.objectStore('preserved');
  const write=()=>{
   tx.objectStore('characters').add({id:restored.id,current:restored,backup:structuredClone(restored),revision:1});
   history.add({id:crypto.randomUUID(),slot:restored.id,at:Date.now(),reason:'import-original',record:snapshot,compatibility});
   done(restored.id);
  };
  if(legacy){
   const owner=history.get('account-owner');
   owner.onsuccess=safe(()=>{
    if(!owner.result&&created)history.add({id:'account-owner',scope:accountId()});
    else if(owner.result?.scope!==accountId())throw Error('Kho nhân vật R22 thuộc tài khoản khác hoặc chưa được xác minh.');
    write();
   });
  }else write();
 });
}

export async function portableSave(id){
 const slot=await exportSlot(id);
 if(!expandedStorage())return slot;
 let checkpoint=null;
 if(slot.expansionCompatibility)checkpoint=await checkpointRecord(id)??null;
 return {format:EXPANDED_EXPORT,slot,checkpoint};
}

export async function parseExpandedSave(text){
 const value=JSON.parse(text.replace(/^\uFEFF/,''));
 if(value?.format!==EXPANDED_EXPORT){
  if(expandedStorage())throw Error('Hãy nhập bản lưu cũ vào kho R22, sau đó tạo bản sao mở rộng để lưu bản phục hồi.');
  return null;
 }
 if(!expandedStorage())throw Error('Hãy mở kho mở rộng để nhập tệp này.');
 const {slot,checkpoint}=value;
 const character=readSave(slot?.current);
 if(character.id!==slot.id||!Number.isSafeInteger(slot.revision)||slot.revision<0||
    !Array.isArray(slot.preserved)||!Array.isArray(slot.receipts))throw Error('Tệp ô mở rộng không hợp lệ.');
 if(slot.preserved.some(record=>record?.slot!==slot.id||typeof record.id!=='string'||
    record.id==='account-owner'||record.id.startsWith('ttpt-expansion-r22/'))||
    slot.receipts.some(record=>record?.slot!==slot.id||!Array.isArray(record.id)||record.id.length!==2||
    record.id[0]!==slot.id||typeof record.operationId!=='string'||record.id[1]!==record.operationId))
  throw Error('Tệp chứa lịch sử của ô nhân vật khác.');
 if(slot.backup)readSave(slot.backup);
 if(slot.expansionCompatibility){
  if(checkpoint?.snapshot?.id!==slot.id||checkpoint.scope!==accountId()||checkpoint.id!==archiveId(slot.id)||
     checkpoint.compatibility?.sourceSha256!==slot.expansionCompatibility.sourceSha256||
     await digest(checkpoint.snapshot)!==checkpoint.compatibility.sourceSha256)throw Error('Bản sao R22 trong tệp không qua kiểm tra toàn vẹn.');
  validateR22(checkpoint.snapshot);
 }else if(checkpoint)throw Error('Tệp có bản sao R22 không gắn với ô mở rộng.');
 return {value,preview:{character,fromVersion:character.saveVersion,toVersion:SAVE_VERSION,source:'Bản mở rộng',bytes:new TextEncoder().encode(text).byteLength}};
}

export async function importExpandedSave(text){
 const parsed=await parseExpandedSave(text);
 if(!parsed)throw Error('Tệp không phải bản lưu mở rộng.');
 const {slot,checkpoint}=parsed.value,{exportMeta,preserved,receipts,...row}=slot;
 const {database}=await openStore(expandedAccountStore(),true);
 await transaction(database,['characters','preserved','receipts'],'readwrite',tx=>{
  tx.objectStore('characters').add(row);
  const history=tx.objectStore('preserved');
  if(checkpoint)history.add(checkpoint);
  for(const record of preserved)history.add(record);
  for(const record of receipts)tx.objectStore('receipts').add(record);
 });
 return parsed.preview.character;
}
