import {accountId} from './scope.js';
import {verifyAccess,showGate} from './session.js';
let generation=0;
const standalone=()=>['bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb','cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc'].includes(accountId());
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
    showGate('signin','Bạn đã đăng xuất ở một thẻ khác.');
  }
});
async function start(){
  const attempt=++generation;
  const result=await verifyAccess();
  if(attempt!==generation)return;
  if(result!=='open'){
    showGate(result,result==='signin'?'Đăng nhập bằng tài khoản ChatGPT có quyền truy cập game.':'Cần kết nối mạng để xác minh đăng nhập. Nhân vật đã lưu vẫn nằm trên thiết bị này.');
    return;
  }
  if(!standalone())try{localStorage.setItem('ttpt.session-account',accountId())}catch{}
  showGate('open','');
  await import('./app.js');
}
start().catch(()=>showGate('unavailable','Chưa tải được game. Hãy kiểm tra kết nối và thử lại.'));
