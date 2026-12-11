// Standalone compatibility reader for recovery deployments. It deliberately
// imports no game engine, save migrations, writer leases or schema validators.
import {accountStore,accountId,expandedStorage,EXPANDED_EXPORT,expansionCheckpointId} from '../scope.js';

async function openExisting() {
  const name=accountStore(); // Requires the current verified account binding.
  if(typeof indexedDB.databases==='function'){
    const databases=await indexedDB.databases();
    if(!databases.some(database=>database.name===name))return null;
  }
  return new Promise((resolve,reject)=>{
    let absent=false;
    const request=indexedDB.open(name); // Never requests an older/newer version.
    request.onupgradeneeded=()=>{absent=true;request.transaction.abort()};
    request.onerror=()=>absent?resolve(null):reject(request.error);
    request.onsuccess=()=>{
      const database=request.result;
      database.onversionchange=()=>database.close();
      if(name!=='tu-tien-phi-thang'||!database.objectStoreNames.contains('preserved')){resolve(database);return}
      const tx=database.transaction('preserved','readonly'),owner=tx.objectStore('preserved').get('account-owner');
      let matches=true;
      owner.onsuccess=()=>{matches=!owner.result||owner.result.scope===accountId()};
      tx.oncomplete=()=>{
        if(matches)resolve(database);
        else{database.close();reject(Error('Kho nhân vật thuộc tài khoản đã xác minh khác.'))}
      };
      tx.onabort=()=>{database.close();reject(tx.error||Error('Không thể kiểm tra chủ sở hữu dữ liệu.'))};
    };
  });
}

async function read(stores,work,empty) {
  const database=await openExisting();
  if(!database)return empty;
  const available=stores.filter(store=>database.objectStoreNames.contains(store));
  if(!available.includes('characters')){database.close();return empty}
  return new Promise((resolve,reject)=>{
    let tx;
    try{tx=database.transaction(available,'readonly')}catch(error){database.close();reject(error);return}
    let result,cause;
    const safe=fn=>()=>{try{fn()}catch(error){cause=error;try{tx.abort()}catch{}}};
    tx.oncomplete=()=>{database.close();resolve(result)};
    tx.onerror=event=>{cause||=event.target.error||tx.error};
    tx.onabort=()=>{database.close();reject(cause||tx.error||Error('Không thể đọc dữ liệu.'))};
    safe(()=>work(tx,value=>{result=value},safe,{stores:available,version:database.version}))();
  });
}

export async function listRollbackSlots() {
  return read(['characters'],(tx,done,safe)=>{
    const request=tx.objectStore('characters').getAll();
    request.onsuccess=safe(()=>done(request.result.map(row=>({id:row.id,
      name:typeof row.current?.name==='string'?row.current.name:typeof row.backup?.name==='string'?row.backup.name:'Ô lưu cần kiểm tra',
      saveVersion:row.current?.saveVersion??row.backup?.saveVersion,gameVersion:row.current?.gameVersion??row.backup?.gameVersion,
      lastAt:row.current?.lastAt??row.backup?.lastAt,hasCurrent:row.current!==undefined&&row.current!==null,hasBackup:row.backup!==undefined&&row.backup!==null
    }))));
  },[]);
}

export async function rawRollbackSlot(id) {
  return read(['characters'],(tx,done,safe)=>{
    const request=tx.objectStore('characters').get(id);request.onsuccess=safe(()=>done(request.result));
  },undefined);
}

export async function exportRollbackSlot(id) {
  const value=await read(['characters','preserved','receipts'],(tx,done,safe,meta)=>{
    const request=tx.objectStore('characters').get(id);
    const expanded=expandedStorage(),hasCheckpoint=expanded&&meta.stores.includes('preserved');
    let row,checkpoint=null,preserved=[],receipts=[],waiting=1+Number(meta.stores.includes('preserved'))+Number(meta.stores.includes('receipts'))+Number(hasCheckpoint);
    const finish=()=>{
      if(--waiting)return;
      if(!row)throw Error('Không tìm thấy ô nhân vật.');
      const slot={...row,exportMeta:{format:'ttpt-slot',version:1,exportedAt:Date.now(),mode:'readonly-recovery',databaseVersion:meta.version},preserved,receipts};
      done(expanded?{format:EXPANDED_EXPORT,slot,checkpoint}:slot);
    };
    request.onsuccess=safe(()=>{row=request.result;finish()});
    if(hasCheckpoint){
      const archived=tx.objectStore('preserved').get(expansionCheckpointId(id));
      archived.onsuccess=safe(()=>{checkpoint=archived.result??null;finish()});
    }
    for(const key of ['preserved','receipts'])if(meta.stores.includes(key)){
      const store=tx.objectStore(key),indexed=store.indexNames.contains('slot');
      const history=indexed?store.index('slot').getAll(id):store.getAll();
      history.onsuccess=safe(()=>{const values=indexed?history.result:history.result.filter(value=>value.slot===id);if(key==='preserved')preserved=values;else receipts=values;finish()});
    }
  },undefined);
  if(!value)throw Error('Không tìm thấy ô nhân vật.');
  return value;
}
