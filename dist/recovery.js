import {verifyAccess,showGate,sessionOpen} from './session.js';
import {accountId} from './scope.js';
import {listRollbackSlots,exportRollbackSlot} from './game/rollback-storage.js';

const slots=document.getElementById('recovery-slots'),status=document.getElementById('recovery-status');
if(new URLSearchParams(location.search).get('save')==='expansion'){
  document.querySelector('.back-link').href='./?save=expansion';
  document.querySelector('a[href^="/signin-with-chatgpt"]').href='/signin-with-chatgpt?return_to=%2Frecovery.html%3Fsave%3Dexpansion';
}
let generation=0,loading=false;
const standalone=()=>accountId()==='b'.repeat(64);
function lock(state,message){generation++;slots.replaceChildren();showGate(state,message)}
async function verified(){
  const attempt=++generation,result=await verifyAccess();
  if(attempt!==generation)return false;
  if(result!=='open'){
    lock(result,result==='signin'?'Đăng nhập bằng tài khoản có quyền truy cập để đọc dữ liệu.':'Cần kết nối mạng để xác minh phiên truy cập. Bản lưu trên thiết bị được giữ nguyên.');
    return false;
  }
  showGate('open','');return true;
}
function element(tag,text,className=''){
  const node=document.createElement(tag);node.textContent=text;if(className)node.className=className;return node;
}
async function exportCharacter(id,button){
  if(loading)return;loading=true;button.disabled=true;
  try{
    if(!await verified())return;
    const attempt=generation,raw=await exportRollbackSlot(id);
    if(attempt!==generation||!sessionOpen())return;
    const text=JSON.stringify(raw,null,2),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
    const link=document.createElement('a');link.href=url;link.download='TTPT-nguyen-goc-'+String(id).replace(/[^a-zA-Z0-9_-]/g,'_')+'.json';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    status.textContent='Đã chuẩn bị tệp nguyên gốc gồm bản chính, dự phòng, bản bảo toàn và biên nhận. Hãy giữ tệp ở nơi an toàn.';
  }catch(error){status.textContent='Chưa xuất được dữ liệu: '+error.message}
  finally{loading=false;button.disabled=false}
}
async function refresh(){
  if(loading)return;loading=true;
  try{
    if(!await verified())return;
    status.textContent='Đang đọc danh sách nhân vật…';
    const attempt=generation,rows=await listRollbackSlots();
    if(attempt!==generation||!sessionOpen())return;
    slots.replaceChildren();
    for(const row of rows){
      const card=element('article','','card');
      card.append(element('span','Chỉ đọc','badge'),element('h2',row.name));
      card.append(element('p','Phiên bản game: '+(row.gameVersion??'chưa xác định')+' · Dữ liệu: '+(row.saveVersion??'chưa xác định'),'meta'));
      card.append(element('p','Bản chính: '+(row.hasCurrent?'có':'thiếu')+' · Bản dự phòng: '+(row.hasBackup?'có':'thiếu'),'meta'));
      if(Number.isFinite(row.lastAt)&&Math.abs(row.lastAt)<=8640000000000000)card.append(element('p','Lưu gần nhất: '+new Intl.DateTimeFormat('vi-VN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'}).format(row.lastAt),'meta'));
      const button=element('button','Xuất toàn bộ bản nguyên gốc','button');button.type='button';button.addEventListener('click',()=>exportCharacter(row.id,button));
      card.append(button);slots.append(card);
    }
    status.textContent=rows.length?'Có '+rows.length+' nhân vật trên thiết bị này. Dữ liệu chưa bị thay đổi.':'Chưa có nhân vật trong kho của phiên truy cập này trên thiết bị.';
  }catch(error){status.textContent='Chưa đọc được dữ liệu: '+error.message}
  finally{loading=false}
}
document.getElementById('refresh-slots').addEventListener('click',refresh);
window.addEventListener('pagehide',()=>lock('leaving','Đang đóng trang bảo toàn…'));
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
window.addEventListener('storage',event=>{
  if(!standalone()&&((event.key==='ttpt.signed-out'&&event.newValue)||(event.key==='ttpt.session-account'&&accountId()&&event.newValue!==accountId())))
    lock('signin','Phiên tài khoản đã thay đổi. Hãy xác minh lại trước khi xuất dữ liệu.');
});
refresh();
