let current;
export const EXPANDED_EXPORT='ttpt-expanded-slot-v1';
export const expansionCheckpointId=id=>'ttpt-expansion-r22/'+id;
export function bindAccount(info){
 if(info?.site!=='tu-tien-phi-thang'||!/^([a-f0-9]{64})$/.test(info.scope)||typeof info.legacy!=='boolean')return false;
 if(current&&current.scope!==info.scope)throw Error('Phiên tài khoản đã đổi. Hãy mở lại game.');
 const expanded=current?.expanded??new URLSearchParams(globalThis.location?.search??'').get('save')==='expansion';
 current={scope:info.scope,legacy:info.legacy,expanded};return true;
}
export function baseAccountStore(){
 if(!current)throw Error('Cần xác minh tài khoản trước khi đọc dữ liệu.');
 return current.legacy?'tu-tien-phi-thang':'tu-tien-phi-thang-'+current.scope;
}
export function expandedAccountStore(){
 if(!current)throw Error('Cần xác minh tài khoản trước khi đọc dữ liệu.');
 return 'tu-tien-phi-thang-expansion-1-'+current.scope;
}
export const expandedStorage=()=>current?.expanded===true;
export function accountStore(){return expandedStorage()?expandedAccountStore():baseAccountStore();}
export function accountPref(key){
 if(key==='signed-out')return 'ttpt.signed-out';
 return (current?.legacy&&!expandedStorage()?'ttpt.':'ttpt.'+accountStore()+'.')+key;
}
export const accountId=()=>current?.scope;
