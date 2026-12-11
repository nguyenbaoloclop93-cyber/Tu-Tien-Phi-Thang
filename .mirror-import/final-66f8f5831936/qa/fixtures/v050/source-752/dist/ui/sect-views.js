import {sectViewModel,sectOffer,SECT_RANKS} from '../game/sect/index.js';
import {GOODS} from '../game/items.js';
import {formatN,STAGES} from '../game/data.js';
import {ico} from './icons.js';

export const escapeSect=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const e=escapeSect;
const amount=value=>formatN(value??0);
const number=value=>Number.isFinite(Number(value))?Number(value):0;
const itemName=id=>GOODS[id]?.name||id;
const off=value=>value?' disabled':'';
const button=(command,label,{icon='right',primary=false,disabled=false}={})=>`<button type="button" class="btn ${primary?'primary':'secondary'}" data-act="sect:${e(command)}"${off(disabled)}>${ico(icon,16)}${e(label)}</button>`;
const tag=(label,tone='jade',icon='')=>`<span class="sect-status ${e(tone)}">${icon?ico(icon,13):''}${e(label)}</span>`;
const reason=offer=>offer?.reason?`<p class="sect-reason${offer.available?'':' is-blocked'}">${e(offer.reason)}</p>`:'';
const metric=(label,value,tone='')=>`<div class="sect-metric${tone?' is-'+tone:''}"><small>${e(label)}</small><strong>${e(value)}</strong></div>`;
const header=(title,description='',right='')=>`<div class="sect-section-head"><div><h2>${e(title)}</h2>${description?`<p>${e(description)}</p>`:''}</div>${right}</div>`;
const date=value=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const duration=ms=>ms<=0?'Đã hoàn thành':ms<60000?Math.ceil(ms/1000)+' giây':ms<3600000?Math.ceil(ms/60000)+' phút':Math.ceil(ms/3600000)+' giờ';

export function sectCost(cost={},c) {
  const entries=[];
  if(BigInt(cost.stones||0)>0n)entries.push(`<span${c&&BigInt(c.stones)<BigInt(cost.stones)?' class="missing"':''}>${ico('gem',13)}${e(amount(cost.stones))} linh thạch</span>`);
  if(number(cost.contribution)>0)entries.push(`<span>${ico('star',13)}${e(amount(cost.contribution))} cống hiến</span>`);
  for(const [id,count] of Object.entries(cost.items||{}))if(number(count)>0)entries.push(`<span${c&&number(c.inventory?.[id])<number(count)?' class="missing"':''}>${e(itemName(id))} ×${e(amount(count))}</span>`);
  return entries.length?`<div class="sect-cost" aria-label="Chi phí">${entries.join('')}</div>`:'';
}

export function sectRewards(reward={}) {
  const entries=[];
  if(BigInt(reward.stones||0)>0n)entries.push(amount(reward.stones)+' linh thạch');
  if(number(reward.contribution)>0)entries.push('+'+amount(reward.contribution)+' cống hiến');
  if(number(reward.merit)>0)entries.push('+'+amount(reward.merit)+' công trạng');
  for(const [id,count] of Object.entries(reward.items||{}))if(number(count)>0)entries.push(itemName(id)+' ×'+amount(count));
  if(reward.bookId)entries.push('Một bản công pháp');
  return entries.length?`<div class="sect-reward" aria-label="Phần thưởng">${entries.map(text=>`<span>${ico('sparkle',12)}${e(text)}</span>`).join('')}</div>`:'';
}

export function sectDialogHeader(title,description='') {
  return `<div class="dialoghead"><div><span class="sect-eyebrow">TÔNG MÔN · KHAI TÔNG LẬP PHÁI</span><h2>${e(title)}</h2>${description?`<p>${e(description)}</p>`:''}</div><button type="button" class="roundbtn" data-act="sect:cancel" aria-label="Đóng cửa sổ tông môn">${ico('x',18)}</button></div>`;
}

function progress(current,target,label,format=amount) {
  const value=Math.max(0,Math.min(number(target),number(current))),maximum=Math.max(1,number(target)),percentage=Math.max(0,Math.min(100,value/maximum*100));
  return `<div class="sect-progress"><div class="metricrow"><span>${e(label)}</span><b>${e(format(value))} / ${e(format(target))}</b></div><div class="meter jade" role="progressbar" aria-label="${e(label)}" aria-valuemin="0" aria-valuemax="${maximum}" aria-valuenow="${value}"><i style="width:${percentage}%"></i></div></div>`;
}

function sectChoices(c,s) {
  const cards=s.sectOptions.map((option,index)=>`<article class="sect-card" data-sect-option="${e(option.id)}"><div class="sect-card-header"><span aria-hidden="true">${ico(['sword','leaf','mountain'][index%3],23)}</span><div><h3>${e(option.name)}</h3><small>${option.id===s.activeId?'Tông môn hiện tại':option.id==='founded'?'Tông môn do bạn sáng lập':'Tông môn trong Phàm Giới'}</small></div></div><p>${e(option.description)}</p>${sectCost(option.offer.cost,c)}<div class="sect-actions">${option.id===s.activeId?tag('Đã gia nhập','jade','check'):button('join:'+option.id,option.id==='founded'?'Trở về tông môn':'Xin gia nhập',{primary:true,disabled:s.readonly||!option.offer.available,icon:'pagoda'})}</div>${reason(option.offer)}</article>`).join('');
  return `<section id="sect-options">${header('Sơn môn rộng mở','Chọn nơi tu hành phù hợp. Điều kiện được kiểm tra lại trước khi gia nhập.')}<div class="sect-grid">${cards}</div></section>`;
}

function ranks(s) {
  const member=s.member;
  const rows=SECT_RANKS.map((rank,index)=>{
    const name=typeof rank==='string'?rank:rank.name??rank.rankName??String(index+1);
    const need=typeof rank==='object'?rank.merit??rank.requiredMerit:null;
    return `<li${member&&member.rank===index?' class="is-current" aria-current="step"':''}><b>${e(name)}</b>${need!=null?`<small>${e(amount(need))} công trạng${index>=8?' · Tông môn riêng':''}</small>`:index>=8?'<small>Tông môn riêng</small>':''}${typeof rank==='object'&&STAGES[rank.stage]?`<small>${e(STAGES[rank.stage].title)}</small>`:''}${member&&member.rank===index?'<small>Thân phận hiện tại</small>':''}</li>`;
  }).join('');
  return `<details class="fold"><summary>Lộ trình thân phận trong tông môn</summary><ol class="sect-ranks">${rows}</ol></details>`;
}

function membership(c,s) {
  if(!s.member)return '';
  const p=s.promotion,stipend=s.stipend;
  return `<section id="sect-membership" class="panel">${header('Tu hành có đồng môn',s.member.name,tag(s.member.rankName,'gold','pagoda'))}<div class="sect-grid two"><article class="sect-card"><div class="sect-card-header"><span aria-hidden="true">${ico('star',23)}</span><div><h3>${p.nextRankName?'Hướng tới '+e(p.nextRankName):'Vững một vị thế'}</h3><small>Công trạng được ghi nhận theo hành trình</small></div></div><p>Cống hiến dùng để đổi vật phẩm và công pháp. Công trạng tích lũy dùng xét thân phận; chi tiêu cống hiến không làm giảm công trạng.</p>${sectCost(p.offer?.cost,c)}<div class="sect-actions">${button('promote',p.nextRankName?'Xin thăng thân phận':'Đã đạt bậc hiện có',{primary:true,icon:'star',disabled:s.readonly||!p.offer?.available})}</div>${reason(p.offer)}</article><article class="sect-card"><div class="sect-card-header"><span aria-hidden="true">${ico('gem',23)}</span><div><h3>Bổng lộc hôm nay</h3><small>Ngày mới bắt đầu lúc 00:00 giờ Việt Nam</small></div></div><p>Nhận bổng lộc theo thân phận khi đủ điều kiện. Mỗi ngày chỉ nhận một lần.</p>${sectRewards(stipend.offer.reward)}<div class="sect-actions">${button('stipend',stipend.claimed?'Đã nhận hôm nay':'Nhận bổng lộc',{primary:true,icon:'gem',disabled:s.readonly||!stipend.offer.available})}</div>${reason(stipend.offer)}</article></div><div class="spaced">${ranks(s)}</div><div class="sect-actions spaced">${button('leave','Rời tông môn',{icon:'right',disabled:s.readonly||!s.leave.offer.available})}</div>${reason(s.leave.offer)}</section>`;
}

function tasks(c,s) {
  if(!s.member)return '';
  const cards=s.tasks.map(task=>{
    const state=task.claimed?'Đã nhận thưởng':task.accepted?'Đang thực hiện':'Chưa nhận';
    const offer=task.accepted?task.claimOffer:task.acceptOffer;
    return `<article class="sect-card" data-sect-task="${e(task.id)}"><div class="sect-card-header"><span aria-hidden="true">${ico(task.metric==='battle'?'swords':task.metric==='gather'?'leaf':'scroll',22)}</span><div><h3>${e(task.name)}</h3><small>${e(state)}</small></div></div><p>${e(task.description)}</p>${progress(task.progress,task.target,'Tiến độ nhiệm vụ')}${sectRewards(task.reward)}<div class="sect-actions">${button(task.accepted?'claimTask':'acceptTask:'+task.id,task.claimed?'Đã nhận thưởng':task.accepted?'Nhận thưởng nhiệm vụ':'Nhận nhiệm vụ',{primary:true,icon:task.accepted?'gem':'scroll',disabled:s.readonly||task.claimed||!offer?.available})}${task.accepted&&task.route?`<button type="button" class="btn secondary" data-nav="${e(task.route)}">${ico('right',16)}Đến hoạt động</button>`:''}</div>${reason(offer)}</article>`;
  }).join('');
  return `<section id="sect-tasks">${header('Việc của đồng môn','Nhiệm vụ tính hoạt động thực hiện sau khi nhận. Hoàn thành rồi quay lại nhận thưởng.',tag(s.daily.tasksClaimed.length+' / '+s.limits.dailyTasks+' thưởng hôm nay','gold','scroll'))}<div class="sect-grid">${cards}</div><p class="sect-note spaced">Chỉ theo dõi một nhiệm vụ tại một thời điểm. Hạn nhận thưởng và bổng lộc được tính theo ngày Việt Nam; đổi tông môn không mở lại hạn mức trong ngày.</p></section>`;
}

function donations(c,s) {
  if(!s.member)return '';
  return `<section id="sect-donations" class="panel">${header('Kho tông môn','Đóng góp vật tư phù hợp để nhận cống hiến và công trạng.',tag(s.daily.donationPoints+' / '+s.limits.dailyDonationPoints+' điểm hôm nay','jade','bag'))}<div class="sect-grid">${s.donations.map(row=>`<article class="sect-card" data-sect-donation="${e(row.id)}"><div class="sect-card-header"><span aria-hidden="true">${ico('bag',22)}</span><div><h3>${e(row.name)}</h3><small>Đang có ${e(amount(row.owned))}</small></div></div><p>Mỗi ${e(amount(row.unitQuantity))} vật phẩm nhận ${e(amount(row.unitPoints))} điểm cống hiến và công trạng.</p><div class="sect-actions">${button('donate:'+row.id,'Chọn số lượng đóng góp',{icon:'bag',disabled:s.readonly||!row.offer.available})}</div>${reason(row.offer)}</article>`).join('')}</div><p class="sect-note spaced">Chỉ đóng góp các vật tư được liệt kê. Vật phẩm đã khóa hoặc đánh dấu yêu thích được giữ lại; xem lại số lượng trước khi xác nhận.</p></section>`;
}

function shop(c,s) {
  if(!s.member)return '';
  return `<section id="sect-shop">${header('Bảo khố & Tàng Kinh Các','Dùng cống hiến để đổi hàng trong hạn mức. Công pháp đã nhận chỉ mở quyền sở hữu theo hệ tu đạo hiện có.')}<div class="sect-grid">${s.shop.map(row=>`<article class="sect-card" data-sect-shop="${e(row.id)}"><div class="sect-card-header"><span aria-hidden="true">${ico(row.kind==='book'?'book':'gem',22)}</span><div><h3>${e(row.name)}</h3><small>${row.kind==='book'?'Công pháp':'Vật tư'} · còn ${e(amount(row.remaining))} / ${e(amount(row.stock))} hôm nay</small></div></div><p>${e(row.description)}</p><p class="sect-reason">Yêu cầu: ${e(SECT_RANKS[row.minRank]?.name)} · ${e(STAGES[row.minStage]?.title)}</p>${sectCost(row.previewCost||row.offer.cost,c)}${sectRewards(row.offer.reward)}<div class="sect-actions">${button('buy:'+row.id,row.kind==='book'?'Đổi công pháp':'Chọn số lượng đổi',{primary:true,icon:row.kind==='book'?'book':'bag',disabled:s.readonly||!row.offer.available})}</div>${reason(row.offer)}</article>`).join('')}</div></section>`;
}

function founding(c,s) {
  const offer=s.founding.offer;
  if(s.founded)return '';
  return `<section id="sect-founding" class="panel">${header('Dựng một sơn môn của riêng mình','Khi đạt cảnh giới yêu cầu, bạn có thể lập tông môn, xây công trình và dẫn dắt đệ tử.')}<div class="sect-grid two"><div><p class="sect-note">Đặt tên tông môn, chuẩn bị phí khai sơn và xác nhận trước khi thành lập. Sau đó, bạn tự chọn công trình và nhiệm vụ cho đệ tử.</p><p class="sect-reason">Cảnh giới yêu cầu: ${e(STAGES[s.founding.minStage]?.title)}</p>${sectCost(s.founding.previewCost||offer.cost,c)}${reason(offer)}</div><div class="sect-card"><h3>Khai tông lập phái</h3><p>Ba loại công trình, mỗi công trình tối đa ${s.limits.buildingsMax} cấp. Tuyển tối đa ${s.limits.maxDisciples} đệ tử theo sức chứa hiện tại.</p><div class="sect-actions">${button('found','Đặt tên & xem điều kiện',{primary:true,icon:'pagoda',disabled:s.readonly||!offer.available})}</div></div></div></section>`;
}

function founded(c,s) {
  if(!s.founded)return '';
  const active=s.activeId==='founded';
  const homeOffer=!active?sectOffer(c,'join',{sectId:'founded'},s.now):null;
  const heading=header(s.founded.name,'Công trình và đệ tử gắn với tông môn do bạn sáng lập.',tag(s.founded.rankName,'gold','pagoda'));
  if(!active)return `<section id="sect-founded" class="panel">${heading}<p class="sect-note">Trở về sơn môn để tiếp tục xây dựng và điều phối đệ tử.</p><div class="sect-actions spaced">${button('join:founded','Trở về tông môn',{primary:true,icon:'pagoda',disabled:s.readonly||!homeOffer.available})}</div>${reason(homeOffer)}</section>`;
  const buildings=s.buildings.map(row=>`<article class="sect-card" data-sect-building="${e(row.id)}"><div class="sect-card-header"><span aria-hidden="true">${ico(row.id==='library'?'book':row.id==='warehouse'?'bag':'pagoda',23)}</span><div><h3>${e(row.name)}</h3><small>Cấp ${e(row.level)} / ${e(row.maxLevel)}</small></div></div><p>${e(row.description)}</p>${row.level<row.maxLevel?`<p class="sect-reason">Nâng cấp tiếp theo: ${e(STAGES[row.requiredStage]?.title)}</p>${sectCost(row.previewCost||row.offer.cost,c)}`:''}<div class="sect-actions">${button('upgradeBuilding:'+row.id,row.level>=row.maxLevel?'Đã đạt cấp tối đa':'Nâng lên cấp '+(row.level+1),{primary:true,icon:'plus',disabled:s.readonly||!row.offer.available})}</div>${reason(row.offer)}</article>`).join('');
  const recruits=s.recruitment.map(role=>`<article class="sect-card" data-sect-role="${e(role.id)}"><div class="sect-card-header"><span aria-hidden="true">${ico('user',23)}</span><div><h3>${e(role.name)}</h3><small>Đệ tử mới</small></div></div><p>${e(role.description)}</p>${sectCost(role.offer.cost,c)}<div class="sect-actions">${button('recruit:'+role.id,'Chiêu mộ đệ tử',{icon:'user',disabled:s.readonly||!role.offer.available})}</div>${reason(role.offer)}</article>`).join('');
  return `<section id="sect-founded" class="panel">${heading}<div class="sect-summary">${metric('Đệ tử hiện có',s.disciples.length+' / '+s.founded.capacity,'jade')}${metric('Giới hạn đệ tử',s.founded.maxDisciples)}${metric('Công trình',s.buildings.length+' loại')}${metric('Thân phận',s.founded.rankName,'gold')}</div><div class="spaced">${header('Kiến thiết sơn môn','Nâng cấp từng công trình theo nguồn lực hiện có.')}<div class="sect-grid">${buildings}</div></div><div class="spaced">${header('Thu nhận môn đồ','Chiêu mộ trong sức chứa của sơn môn rồi giao việc cho từng đệ tử.')}<div class="sect-grid">${recruits}</div></div></section>`;
}

function disciples(c,s) {
  if(!s.founded||s.activeId!=='founded')return '';
  const cards=s.disciples.map(d=>{
    const assignment=d.assignment;
    const body=assignment?`<p>${e(assignment.name)}</p><dl class="sect-details"><div><dt>Hoàn thành lúc</dt><dd>${e(date(assignment.readyAt))}</dd></div><div><dt>Trạng thái</dt><dd>${assignment.ready?'Đã trở về · chờ nhận thưởng':'Còn '+e(duration(assignment.remainingMs))}</dd></div></dl>${progress(Math.max(0,assignment.readyAt-assignment.startedAt-assignment.remainingMs),assignment.readyAt-assignment.startedAt,'Tiến độ công việc',value=>value<=0?'0 phút':duration(value))}${sectRewards(assignment.reward)}<div class="sect-actions">${button('claimAssignment:'+d.id,'Nhận thành quả',{primary:true,icon:'gem',disabled:s.readonly||!d.claimOffer.available})}</div>${reason(d.claimOffer)}`:
      `<p>Đang ở sơn môn, sẵn sàng nhận việc.</p>${d.assignmentOffers.map(a=>`<div class="sect-assignment"><h4>${e(a.name)} · ${e(duration(a.durationMs))}</h4>${sectCost(a.offer.cost,c)}${sectRewards(a.reward)}<div class="sect-actions">${button('assign:'+d.id+':'+a.id,'Giao '+a.name,{icon:'scroll',disabled:s.readonly||!a.offer.available})}</div>${reason(a.offer)}</div>`).join('')}`;
    return `<article class="sect-card" data-sect-disciple="${e(d.id)}"><div class="sect-card-header"><span aria-hidden="true">${ico('user',23)}</span><div><h3>${e(d.name)}</h3><small>${e(d.roleName)}</small></div></div>${body}</article>`;
  }).join('');
  return `<section id="sect-disciples">${header('Môn đồ dưới sơn môn','Mỗi đệ tử nhận một công việc. Thời gian vẫn trôi khi bạn rời game; trở lại để nhận thành quả.')}<div class="sect-grid">${cards||'<div class="sect-empty"><h3>Chờ những bước chân đầu tiên</h3><p>Chiêu mộ một đệ tử để bắt đầu công việc của tông môn.</p></div>'}</div><p class="sect-note spaced">Công việc hoàn thành cần được nhận thưởng trước khi giao việc mới. Mỗi đợt công việc chỉ nhận thành quả một lần.</p></section>`;
}

export function sectView(c,now=c?.lastAt,ctx={}) {
  if(!c)return '';
  const writer=ctx.writerStatus||ctx.slotInspection?.writer;
  const readonly=!!ctx.readonly||!!(writer?.active&&!writer.mine);
  const s={...sectViewModel(c,now),readonly};
  const links=[['sect-options','Sơn môn'],...(s.member?[['sect-membership','Thân phận'],['sect-tasks','Nhiệm vụ'],['sect-donations','Đóng góp'],['sect-shop','Bảo khố']]:[]),[s.founded?'sect-founded':'sect-founding',s.founded?'Tông môn riêng':'Khai tông'],...(s.founded&&s.activeId==='founded'?[['sect-disciples','Môn đồ']]:[])];
  return `<div class="sect-page">${readonly?'<p class="sect-note" role="status" data-sect-readonly>Tông môn đang ở chế độ chỉ xem. Chuyển quyền điều khiển để gia nhập, nhận thưởng hoặc dùng tài nguyên tại thẻ này.</p>':''}<section class="sect-hero"><div><span class="sect-eyebrow">PHÀM GIỚI · ĐỒNG ĐẠO CÙNG TU</span><h2>Khai Tông Lập Phái</h2><p>Chọn một sơn môn, góp sức cùng đồng đạo và từng bước gây dựng tông môn của riêng bạn.</p></div><div class="sect-emblem" aria-hidden="true">${ico('pagoda',40)}</div></section><div class="sect-summary">${metric('Sơn môn hiện tại',s.member?.name||'Chưa gia nhập','jade')}${metric('Thân phận',s.member?.rankName||'Tán tu','gold')}${metric('Cống hiến có thể dùng',amount(s.member?.contribution||0))}${metric('Công trạng tích lũy',amount(s.member?.merit||0))}</div><nav class="sect-navigation" aria-label="Các mục tông môn">${links.map(([id,label])=>`<button type="button" data-act="sect:scroll:${id}">${e(label)}</button>`).join('')}</nav>${s.switchReadyAt>s.now?`<p class="sect-note">Có thể thay đổi sơn môn từ ${e(date(s.switchReadyAt))}. Các giới hạn trong ngày vẫn được giữ.</p>`:''}${sectChoices(c,s)}${membership(c,s)}${tasks(c,s)}${donations(c,s)}${shop(c,s)}${founding(c,s)}${founded(c,s)}${disciples(c,s)}</div>`;
}
