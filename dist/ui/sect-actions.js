import {sectViewModel,sectOffer,performSectAction} from '../game/sect/index.js';
import {escapeSect as e,sectCost,sectRewards,sectDialogHeader} from './sect-views.js';
import {ico} from './icons.js';

const whole=(value,min,max,label)=>{
  const text=String(value??'').trim(),number=Number(text);
  if(!/^(0|[1-9][0-9]*)$/.test(text)||!Number.isSafeInteger(number)||number<min||number>max)throw Error(label+' phải là số nguyên từ '+min+' đến '+max+'.');
  return number;
};
const signatures=offer=>JSON.stringify({command:offer.command,args:offer.args,cost:offer.cost,reward:offer.reward});
const titles={join:'Gia nhập sơn môn',acceptTask:'Nhận nhiệm vụ tông môn',claimTask:'Nhận thưởng nhiệm vụ',donate:'Đóng góp vật tư',promote:'Thăng thân phận',stipend:'Nhận bổng lộc',buy:'Đổi hàng trong bảo khố',leave:'Rời tông môn',found:'Khai tông lập phái',upgradeBuilding:'Nâng cấp công trình',recruit:'Chiêu mộ đệ tử',assign:'Giao việc cho đệ tử',claimAssignment:'Nhận thành quả của đệ tử'};
const notices={join:'Đã gia nhập tông môn.',acceptTask:'Đã nhận nhiệm vụ. Tiến độ bắt đầu tính từ lúc này.',claimTask:'Đã nhận thưởng nhiệm vụ.',donate:'Đã đóng góp vật tư.',promote:'Đã thăng thân phận trong tông môn.',stipend:'Đã nhận bổng lộc hôm nay.',buy:'Đã đổi hàng trong bảo khố.',leave:'Đã rời tông môn.',found:'Đã thành lập tông môn.',upgradeBuilding:'Đã nâng cấp công trình.',recruit:'Đã chiêu mộ đệ tử.',assign:'Đệ tử đã nhận việc.',claimAssignment:'Đã nhận thành quả của đệ tử.'};
const formOpen=(id,p)=>`<form id="${id}" class="sect-form" data-sect-token="${e(p.token)}">`;
const formButtons=(label='Xem lại & xác nhận')=>`<div class="sect-actions"><button type="button" class="btn secondary" data-act="sect:cancel">Để sau</button><button type="submit" class="btn primary">${ico('check',16)}${e(label)}</button></div></form>`;

export function sectControls({get,show,close,mutate,refresh,notify}) {
  const formIds=['sect-confirm-form','sect-donate-form','sect-found-form','sect-buy-form'];
  let pending=null;
  const character=()=>{const c=get();if(!c)throw Error('Hãy chọn nhân vật trước.');return c;};
  const snapshot=c=>sectViewModel(c,c.lastAt);
  const capture=(c,command,args,offer,mode='confirm')=>{
    const state=snapshot(c);
    return {slot:c.id,revision:state.revision,day:state.day,command,args:structuredClone(args),offer:structuredClone(offer),signature:signatures(offer),mode,token:crypto.randomUUID(),requestId:crypto.randomUUID(),queued:false,done:false};
  };
  function current(p,c=character(),now=c.lastAt) {
    if(!p||c.id!==p.slot)throw Error('Nhân vật đã thay đổi. Hãy mở lại thao tác tông môn.');
    const state=sectViewModel(c,now);
    if(state.revision!==p.revision)throw Error('Tông môn đã thay đổi. Hãy mở lại thao tác để xem điều kiện mới.');
    if(state.day!==p.day)throw Error('Đã sang ngày mới. Hãy mở lại thao tác tông môn.');
    return c;
  }
  function quote(c,command,args) {
    const offer=sectOffer(c,command,args,c.lastAt);
    if(!offer.available)throw Error(offer.reason||'Chưa đủ điều kiện thực hiện thao tác này.');
    return offer;
  }
  function confirm(command,args) {
    const c=character(),offer=quote(c,command,args),p=capture(c,command,args,offer);
    pending=p;
    const acknowledged=command==='leave'?'<label class="sect-check"><input type="checkbox" name="acknowledge" required><span>Tôi đã đọc điều kiện và muốn rời tông môn hiện tại.</span></label>':'';
    const warning=command==='leave'?'<p class="sect-note">Kiểm tra điều kiện trở lại và những thay đổi được nêu ở trên trước khi xác nhận.</p>':'';
    show(`<div class="sect-dialog">${sectDialogHeader(titles[command],offer.description)}${sectCost(offer.cost,c)}${command==='assign'?'<p class="sect-reason">Thành quả nhận được khi hoàn tất công việc:</p>':''}${sectRewards(offer.reward)}${warning}${formOpen('sect-confirm-form',p)}${acknowledged}${formButtons(command==='leave'?'Xác nhận rời tông môn':'Xác nhận') }</div>`,'sect');
  }
  function beginEditor(mode,command,args,render) {
    const c=character(),offer=quote(c,command,args),p=capture(c,command,args,offer,mode);
    pending=p;
    show(`<div class="sect-dialog">${render(p,c,offer)}</div>`,'sect');
  }
  async function execute(p) {
    current(p);
    await mutate((c,t)=>{
      current(p,c,t);
      const live=sectOffer(c,p.command,p.args,t);
      if(!live.available)throw Error(live.reason||'Điều kiện thực hiện đã thay đổi.');
      if(signatures(live)!==p.signature)throw Error('Chi phí hoặc phần thưởng đã thay đổi. Hãy mở lại thao tác để xác nhận.');
      return performSectAction(c,p.command,p.args,{expectedRevision:p.revision,requestId:p.requestId,now:t});
    });
    refresh();
    notify(notices[p.command]);
  }
  async function immediate(command,args) {
    const c=character(),offer=quote(c,command,args);
    await execute(capture(c,command,args,offer));
  }

  async function handle(command) {
    if(typeof command!=='string'||!command.startsWith('sect:'))return false;
    const [,kind,id,arg,...extra]=command.split(':');
    if(extra.length)throw Error('Thao tác tông môn không hợp lệ.');
    if(kind==='cancel'){pending=null;close();return true;}
    if(kind==='scroll'){
      if(!['sect-options','sect-membership','sect-tasks','sect-donations','sect-shop','sect-founding','sect-founded','sect-disciples'].includes(id)||arg!==undefined)throw Error('Mục tông môn không hợp lệ.');
      if(typeof document!=='undefined')document.getElementById(id)?.scrollIntoView({behavior:'auto',block:'start'});
      return true;
    }
    const c=character(),s=snapshot(c);
    if(kind==='join'){confirm('join',{sectId:id});return true;}
    if(kind==='acceptTask'){await immediate('acceptTask',{taskId:id});return true;}
    if(['claimTask','promote','stipend','leave'].includes(kind)){
      if(id!==undefined)throw Error('Thao tác tông môn không hợp lệ.');
      if(kind==='promote'||kind==='leave')confirm(kind,kind==='leave'?{confirm:true}:{});
      else await immediate(kind,{});
      return true;
    }
    if(kind==='donate'){
      const row=s.donations.find(x=>x.id===id);if(!row)throw Error('Vật tư không có trong danh sách đóng góp.');
      const maximum=Math.min(row.owned,Math.floor(Math.max(0,s.limits.dailyDonationPoints-s.daily.donationPoints)/row.unitPoints)*row.unitQuantity);
      beginEditor('donate','donate',{itemId:id,quantity:row.unitQuantity},(p)=>sectDialogHeader('Đóng góp '+row.name,'Xem lại vật tư tiêu hao và điểm nhận được trước khi xác nhận.')+formOpen('sect-donate-form',p)+`<label>Số lượng ${e(row.name)}<input name="quantity" type="number" inputmode="numeric" min="${row.unitQuantity}" max="${maximum}" step="${row.unitQuantity}" value="${row.unitQuantity}" required><small>Mỗi ${e(row.unitQuantity)} vật phẩm nhận ${e(row.unitPoints)} điểm. Đang có ${e(row.owned)} vật phẩm.</small></label><p class="sect-note">Giữ lại vật tư cần dùng. Trạng thái bảo vệ vật phẩm được kiểm tra trước khi đóng góp.</p>`+formButtons());
      return true;
    }
    if(kind==='found'){
      if(id!==undefined)throw Error('Thao tác khai tông không hợp lệ.');
      beginEditor('found','found',{name:'Tông môn mới'},(p,c,offer)=>sectDialogHeader('Khai tông lập phái','Đặt tên sơn môn rồi xem lại chi phí khai sơn.')+sectCost(offer.cost,c)+formOpen('sect-found-form',p)+`<label>Tên tông môn<input name="name" type="text" minlength="2" maxlength="32" autocomplete="off" placeholder="Ví dụ: Thanh Vân Tông" required><small>Từ 2 đến 32 ký tự. Tên sẽ hiển thị trong tông môn của nhân vật này.</small></label>`+formButtons());
      return true;
    }
    if(kind==='buy'){
      const row=s.shop.find(x=>x.id===id);if(!row)throw Error('Mặt hàng không còn trong bảo khố.');
      if(row.kind==='book'){confirm('buy',{offerId:id,quantity:1});return true;}
      beginEditor('buy','buy',{offerId:id,quantity:1},(p,c,offer)=>sectDialogHeader('Đổi '+row.name,'Chọn số lượng rồi xem tổng cống hiến cần dùng.')+sectCost(offer.cost,c)+formOpen('sect-buy-form',p)+`<label>Số lượng<input name="quantity" type="number" inputmode="numeric" min="1" max="${row.remaining}" step="1" value="1" required><small>Còn ${e(row.remaining)} trong hạn mức hôm nay. Giá phía trên tính cho một lượt đổi.</small></label>`+formButtons());
      return true;
    }
    if(kind==='upgradeBuilding'){confirm(kind,{buildingId:id});return true;}
    if(kind==='recruit'){confirm(kind,{roleId:id});return true;}
    if(kind==='assign'){confirm(kind,{discipleId:id,assignmentId:arg});return true;}
    if(kind==='claimAssignment'){await immediate(kind,{discipleId:id});return true;}
    throw Error('Thao tác tông môn chưa hợp lệ.');
  }

  function submit(form) {
    if(!formIds.includes(form.id))throw Error('Biểu mẫu tông môn chưa hợp lệ.');
    const p=pending;
    if(!p||p.queued||p.done||form.dataset?.sectToken!==p.token||form.isConnected===false)throw Error('Cửa sổ này đã hết hiệu lực. Hãy mở lại thao tác tông môn.');
    current(p);
    const data=new FormData(form);
    const expectedId={confirm:'sect-confirm-form',donate:'sect-donate-form',found:'sect-found-form',buy:'sect-buy-form'}[p.mode];
    if(form.id!==expectedId)throw Error('Hãy mở lại đúng thao tác tông môn.');
    let args=structuredClone(p.args);
    if(p.mode==='donate'){
      const state=snapshot(character()),row=state.donations.find(x=>x.id===p.args.itemId);
      if(!row)throw Error('Vật tư không còn trong danh sách đóng góp.');
      const max=Math.min(row.owned,Math.floor(Math.max(0,state.limits.dailyDonationPoints-state.daily.donationPoints)/row.unitPoints)*row.unitQuantity);
      args.quantity=whole(data.get('quantity'),row.unitQuantity,max,'Số lượng đóng góp');
      if(args.quantity%row.unitQuantity!==0)throw Error('Số lượng phải là bội số của '+row.unitQuantity+'.');
    }else if(p.mode==='buy'){
      const row=snapshot(character()).shop.find(x=>x.id===p.args.offerId);
      if(!row)throw Error('Mặt hàng không còn trong bảo khố.');
      args.quantity=whole(data.get('quantity'),1,row.remaining,'Số lượng đổi');
    }else if(p.mode==='found'){
      args.name=String(data.get('name')??'').trim().replace(/\s+/g,' ');
      if(args.name.length<2||args.name.length>32)throw Error('Tên tông môn cần từ 2 đến 32 ký tự.');
    }else if(p.command==='leave'&&!data.has('acknowledge'))throw Error('Hãy xác nhận bạn muốn rời tông môn.');
    // Reserve the displayed token before the app queues the async operation.
    p.queued=true;
    return async()=>{
      if(pending!==p||p.done)throw Error('Thao tác này đã hết hiệu lực. Hãy mở lại cửa sổ tông môn.');
      p.done=true;
      try{
        current(p);
        if(p.mode!=='confirm'){confirm(p.command,args);return;}
        await execute(p);
        if(pending===p){pending=null;close();}
      }catch(error){
        if(pending===p){pending=null;close();}
        throw error;
      }
    };
  }
  return {handle,formIds,submit};
}
