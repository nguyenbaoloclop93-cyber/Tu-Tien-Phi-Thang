import {formatN} from '../game/data.js';
import {powerReport} from '../game/site-master/power.js';
import {masterOps,configureMasterOps,runQuickUpgrade} from '../game/site-master/actions.js';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const groups=new Set(['equipment','forge','dao','cultivate','companions','systems','professions']);
export function masterQuickBar(c,page,ctx={}){
 if(!c||['settings','log'].includes(page))return '';
 const report=powerReport(c),group=groups.has(page)?page:'all',busy=!!ctx.masterRunning,locked=!!ctx.readonly||ctx.writerStatus?.mine===false;
 return `<section class="master-quick panel spaced" aria-label="Lực chiến và nâng nhanh"><div><small>Lực chiến toàn đội</small><strong>${formatN(report.score)}</strong><details><summary>Cách đánh giá</summary><p>DPS ${formatN(Math.round(report.dps))} · sức chịu đòn ${formatN(Math.round(report.ehp))}. Đánh giá từ các trận chuẩn cùng cảnh giới; hiệu suất tu luyện và nghề được hiển thị ở hệ tương ứng.</p><p>${report.lowerBound?'Sức chịu đòn là mức tối thiểu quan sát được khi đội còn sống hết thời gian đo.':'Đội hình được đánh giá tới khi kết thúc trận hoặc hết thời gian đo.'}</p><p>Tham chiếu lực chiến cũ: ${formatN(report.legacy)}.</p></details></div><div class="rowbuttons"><button class="btn primary" data-act="masterQuickRun:${group}"${busy||c.battle||locked?' disabled':''}>Tăng lực chiến</button>${busy?'<button class="btn secondary" data-act="masterQuickCancel">Dừng nâng</button>':''}<button class="btn secondary" data-act="masterQuickSettings">Ngân sách</button></div></section>`;
}
export function masterQuickSettings(c){
 const s=masterOps(c),v=s.settings;
 return `<div class="dialoghead"><h2>Ngân sách nâng nhanh</h2><button class="roundbtn" data-act="close" aria-label="Đóng">×</button></div><p>Mỗi bước đánh giá lại lực chiến toàn đội và chi phí. Linh thạch, vật tư dự trữ và vật phẩm được bảo vệ vẫn được giữ.</p><form id="master-quick-settings"><div class="formgrid"><label>Ngân sách cho một lượt<input name="maxSpend" inputmode="numeric" value="${esc(v.maxSpend)}" required></label><label>Giữ lại linh thạch<input name="stoneReserve" inputmode="numeric" value="${esc(v.stoneReserve)}" required></label><label>Giữ lại mỗi vật tư<input name="itemReserve" type="number" min="0" max="999999999" value="${v.itemReserve}" required></label><label>Số nâng cấp tối đa mỗi lượt<input name="maxSteps" type="number" min="1" max="100" value="${v.maxSteps}" required></label></div><label class="switchline">Tự nâng an toàn mỗi 30 giây<input name="enabled" type="checkbox"${s.auto.enabled?' checked':''}></label><p>Tự nâng dùng tổng ngân sách đã đặt từ lần bật này; mặc định tắt. Đã chi: ${esc(s.auto.spent)} linh thạch.</p><button class="btn primary" type="submit">Lưu ngân sách</button></form>`;
}
export function masterQuickControls({ctx,get,mutate,refresh,notify,show,close}){
 return {formIds:['master-quick-settings'],async handle(command){
  const [action,group='all']=command.split(':'),c=get();if(!c)return false;
  if(action==='masterQuickSettings'){show(masterQuickSettings(c),'masterQuickSettings');return true;}
  if(action==='masterQuickCancel'){ctx.masterCancel=true;return true;}
  if(action!=='masterQuickRun')return false;
  if(ctx.masterRunning)throw Error('Một lượt nâng nhanh đang chạy.');
  if(group!=='all'&&!groups.has(group))throw Error('Nhóm nâng cấp không hợp lệ.');
  const id=c.id,run=crypto.randomUUID(),settings=structuredClone(masterOps(c).settings),limit=settings.maxSteps;
  let spent=0n,count=0,delta=0,reason='Chưa có nâng cấp phù hợp.';
  ctx.masterRunning=true;ctx.masterCancel=false;refresh();
  try{
   for(let i=0;i<limit;i++){
    if(ctx.masterCancel||get()?.id!==id){reason='Đã dừng theo yêu cầu.';break;}
    let report;
    await mutate((v,t)=>{report=runQuickUpgrade(v,{group,transactionId:run+'/'+i,expectedRevision:masterOps(v).revision,maxSteps:1,budget:String(BigInt(settings.maxSpend)-spent),now:t,shouldCancel:()=>ctx.masterCancel});});
    spent+=BigInt(report.spent);count+=report.attempts;delta+=report.deltaPower;reason=report.reason;
    refresh();if(!report.attempts)break;await new Promise(resolve=>setTimeout(resolve,0));
   }
  }finally{ctx.masterRunning=false;refresh();}
  notify(`Đã nâng ${count} bước · chi ${spent} linh thạch · lực chiến ${delta>=0?'+':''}${formatN(delta)}. ${reason}`);
  return true;
 },submit(form){
  const d=new FormData(form),amount=k=>{const v=String(d.get(k)||'').trim();if(!/^(0|[1-9]\d{0,299})$/.test(v))throw Error('Ngân sách phải là số nguyên không âm.');return v;};
  const settings={maxSpend:amount('maxSpend'),stoneReserve:amount('stoneReserve'),itemReserve:Number(d.get('itemReserve')),maxSteps:Number(d.get('maxSteps'))},enabled=d.has('enabled');
  // Validate the captured form before putting its mutation in the slot queue.
  configureMasterOps(structuredClone(get()),settings,enabled);
  return async()=>{await mutate(v=>configureMasterOps(v,settings,enabled));close();refresh();notify('Đã lưu ngân sách nâng nhanh.');};
 }};
}
