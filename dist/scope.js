let current;
export function bindAccount(info){
 if(info?.site!=='tu-tien-phi-thang'||!/^([a-f0-9]{64})$/.test(info.scope)||typeof info.legacy!=='boolean')return false;
 if(current&&current.scope!==info.scope)throw Error('Phiên tài khoản đã đổi. Hãy mở lại game.');
 current={scope:info.scope,legacy:info.legacy};return true;
}
export function accountStore(){
 if(!current)throw Error('Cần xác minh tài khoản trước khi đọc dữ liệu.');
 return current.legacy?'tu-tien-phi-thang':'tu-tien-phi-thang-'+current.scope;
}
export function accountPref(key){
 if(key==='signed-out')return 'ttpt.signed-out';
 return (current?.legacy?'ttpt.':'ttpt.'+accountStore()+'.')+key;
}
export const accountId=()=>current?.scope;
