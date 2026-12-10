import {command} from '../game/trades/commands.js';
import {catalog} from '../game/trades/catalog.js';
import {RECIPES} from '../game/trades/production.js';
import {esc,dialogHead,action} from './helpers.js';
const risks={cancel:'Nếu mẻ đã chạy, toàn bộ vật tư đặt trước sẽ bị tiêu hao.',inherit:'Mức cường hóa chuyển từ vật hiến sang vật nhận. Vật hiến trở về +0.',bond:'Đổi liên kết sẽ mất tiến độ nuôi dưỡng của pháp bảo cũ.',remove:'Tháo trận sẽ thu hồi trận đồ và mất phần nhiên liệu, cấp nâng hiện tại.',reroll:'Thuộc tính phụ cũ sẽ được thay thế. Chi phí 20 LT và một Phôi Đồng Đỏ.',socket:'Tiêu 4 LT và một tinh thạch mới. Ngọc cũ được trả về túi ở cấp cơ bản.',raise:'Tiêu Phôi Đồng Đỏ và linh thạch để nâng một phẩm.',unsocket:'Tiêu 2 LT để lấy lại viên ngọc ở cấp cơ bản.'};
export function tradeControls({get,ctx,show,close,mutate,refresh,notify,enqueue}){
 let ticket;
 function act(e){const b=e.target.closest('[data-ttab],[data-trade],[data-trade-confirm]');if(!b||b.disabled)return false;e.preventDefault();
  if(b.dataset.ttab){const [k,id]=b.dataset.ttab.split(':');ctx.trade[k]=id;refresh();return true}
  if(b.dataset.trade){const entry=JSON.parse(b.dataset.trade),c=get();if(!c)return true;
   const {op,params,label}=entry;
   ticket={...entry,slot:c.id,revision:c.trades.revision,receipt:crypto.randomUUID()};
   const subject=RECIPES[params.id]?.name||catalog[params.id]?.name||'';
   const extra=risks[params.arg]||risks[op]||'';
   show(dialogHead(label,subject)+(extra?'<p>'+esc(extra)+'</p>':'')+'<div class="dialogactions">'+action('close','Quay lại','x')+'<button class="btn primary" data-trade-confirm>Xác nhận</button></div>','tradeConfirm');return true
  }
  const run=ticket;if(!run)return true;ticket=null;b.disabled=true;
  enqueue(async()=>{close();await mutate(c=>{if(c.id!==run.slot)throw Error('Nhân vật đã thay đổi.');return command(c,run.op,run.params,run.receipt,run.revision)});ctx.trade.autoDraft=null;refresh();notify('Đã lưu thao tác.')});return true
 }
 function change(el){
  const key=el.dataset.ts,check=el.dataset.autoAction;if(!key&&!check)return false;const v=ctx.trade;
  if(check||key.startsWith('auto')){const a=v.autoDraft??=structuredClone(get().trades.auto);
   if(check){a.actions=a.actions.filter(x=>x!==check);if(el.checked)a.actions.push(check)}
   else if(key==='autoRecipe')a.recipe=el.value||null;else a[({autoBudget:'budget',autoReserve:'reserve',autoTarget:'target'})[key]]=Number(el.value);
  }else {v[key]=['qty','price'].includes(key)?Number(el.value):el.value;if(key==='job')v.recipe=null;}
  refresh();return true;
 }
 return {act,change};
}
