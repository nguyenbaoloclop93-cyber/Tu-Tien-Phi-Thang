import {accountId} from './scope.js';
import {verifyAccess,showGate} from './session.js';
// Async module startup may finish before a streamed document has its gate nodes.
const parsed=document.readyState==='loading'?new Promise(resolve=>window.addEventListener('DOMContentLoaded',resolve,{once:true})):Promise.resolve();
function showAfterParse(state,message){
  if(document.readyState==='loading')parsed.then(()=>showGate(state,message));
  else showGate(state,message);
}

let generation=0;
const standalone=()=>accountId()==='b'.repeat(64);
window.addEventListener('pagehide',()=>{
  generation++;
  if(document.documentElement.dataset.gate==='open')showGate('leaving','Đang đóng phiên chơi…');
});
window.addEventListener('pageshow',event=>{
  if(event.persisted)location.reload();
});
window.addEventListener('storage',event=>{
  if(standalone())return;
  if((event.key==='ttpt.signed-out'&&event.newValue)||(event.key==='ttpt.session-account'&&accountId()&&event.newValue!==accountId())){
    generation++;
    showAfterParse('signin','Bạn đã đăng xuất ở một thẻ khác.');
  }
});
async function start(){
  const attempt=++generation;
  const result=await verifyAccess();
  await parsed;
  if(attempt!==generation)return;
  if(result!=='open'){
    showGate(result,result==='signin'?'Đăng nhập bằng tài khoản ChatGPT có quyền truy cập game.':'Cần kết nối mạng để xác minh đăng nhập. Nhân vật đã lưu vẫn nằm trên thiết bị này.');
    return;
  }
  if(!standalone())try{localStorage.setItem('ttpt.session-account',accountId())}catch{}
  showGate('open','');
  await import('./app.js');
}
start().catch(()=>showAfterParse('unavailable','Chưa tải được game. Hãy kiểm tra kết nối và thử lại.'));
