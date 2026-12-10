import {ico} from './icons.js';
import {esc as escape} from './helpers.js';
const button=(command,label,icon='',kind='secondary')=>`<button type="button" class="btn ${kind}" data-act="${escape(command)}">${icon?ico(icon,16):''}${escape(label)}</button>`;

const readOnly=ctx=>{const w=ctx?.writerStatus||ctx?.slotInspection?.writer;return !!ctx?.readonly||!!(w?.active&&!w.mine)};

export function readOnlyBanner(ctx={}) {
  if(!readOnly(ctx))return '';
  const writer=ctx.writerStatus||ctx.slotInspection?.writer;
  return `<aside class="opt-readonly" role="status">${ico('shield',23)}<div><strong>Thẻ này đang ở chế độ chỉ xem</strong><p>${writer?.active&&!writer.mine?'Nhân vật đang được điều khiển ở thẻ khác.':'Thẻ này chưa giữ quyền ghi tiến trình.'} Chuyển quyền điều khiển để tiếp tục tại đây.</p></div>${button('storageTakeover','Chơi ở thẻ này','user')}</aside>`;
}
