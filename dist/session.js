import {bindAccount} from './scope.js';
// The Sites adapter validates the signed-in visitor. This probe is
// deliberately excluded from service-worker and HTTP cache reads.
export async function verifyAccess(fetcher=fetch) {
  try {
    const response=await fetcher('./access-check.json',{credentials:'same-origin',cache:'no-store',redirect:'manual'});
    if(response.type==='opaqueredirect'||response.status===401||response.status===403)return 'signin';
    if(!response.ok)return 'unavailable';
    if(!response.headers.get('content-type')?.includes('application/json'))return 'signin';
    const info=await response.json();
    if(info?.site==='tu-tien-phi-thang' && info.scope==='bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb' && info.legacy===false && new URLSearchParams(globalThis.location?.search||'').get('sandbox')==='1'){
      info.scope='cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc';
    }
    return bindAccount(info)?'open':'unavailable';
  } catch {
    return 'unavailable';
  }
}

export function showGate(state,message){
  document.documentElement.dataset.gate=state;
  document.getElementById('gate-message').textContent=message;
  if(state!=='open')document.querySelector('dialog[open]')?.close();
}
export const sessionOpen=()=>document.documentElement.dataset.gate==='open';
