import {optimizationView} from '../game/optimization/index.js';
import {peaceful} from '../game/optimization/resources.js';
import {advanceInfo} from '../game/engine.js';
import {cultivationQuote,expectedCultivationQi} from '../game/cultivation-quote.js';
import {innate} from '../game/stats.js';
import {allBonuses} from '../game/equipment.js';
import {combined} from '../game/dao-rules.js';
import {canManageDomicile,domicileBonuses} from '../game/optimization/domicile.js';
import {synergyBonuses} from '../game/synergy.js';
import {systemsBonuses} from '../game/systems.js';
import {codexBonuses} from '../game/codex.js';
import {GOODS} from '../game/items.js';
import {AREAS,ENEMIES} from '../game/world.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS,getCompanions,companionsBonuses} from '../game/companions.js';
import {REALMS,formatN,qiN,fmt} from '../game/data.js';
import {canClaimExpedition,canHarvestDomicile} from './ready-actions.js';
import {ico as baseIcon} from './icons.js';
const ico=(id,size)=>baseIcon(({beast:'wolf',formation:'compass',close:'x'})[id]||id,size);

const escape=value=>String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const n=value=>Number.isFinite(Number(value))?Number(value):0;
const checked=value=>value?' checked':'';
const disabled=value=>value?' disabled':'';
const pct=value=>fmt(n(value)*100)+'%';
const nameOf=(id,catalog=GOODS)=>catalog[id]?.name||id;
const busy=c=>!peaceful(c);
const afford=(cost,c)=>!cost||BigInt(c.stones)>=BigInt(cost.stones||0)&&Object.entries(cost.materials||{}).every(([id,count])=>n(c.inventory[id])>=n(count));
const button=(command,label,icon='',kind='secondary',off=false)=>`<button type="button" class="btn ${kind}" data-act="${escape(command)}"${disabled(off)}>${icon&&!['right','left'].includes(icon)?ico(icon,16):''}${escape(label)}</button>`;
const link=(page,label)=>`<button type="button" class="textlink" data-nav="${escape(page)}">${escape(label)}</button>`;
const badge=(label,tone='jade',icon='')=>`<span class="pill ${tone}">${icon?ico(icon,13):''}${escape(label)}</span>`;
const hero=(eyebrow,title,text,icon)=>`<section class="opt-hero"><div><span class="opt-eyebrow">${escape(eyebrow)}</span><h2>${escape(title)}</h2><p>${escape(text)}</p></div><div class="opt-emblem" aria-hidden="true">${ico(icon,37)}</div></section>`;
const metric=(label,value,tone='')=>`<div class="${tone}"><small>${escape(label)}</small><strong>${escape(value)}</strong></div>`;
const meter=(value,max=100,label='Tiến độ')=>{const p=Math.min(100,Math.max(0,n(max)>0?n(value)/n(max)*100:0));return `<div class="meter jade" role="meter" aria-label="${escape(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p)}"><i style="width:${p}%"></i></div>`};
const head=(title,description='',right='')=>`<div class="panelhead"><div><h2>${escape(title)}</h2>${description?`<p>${escape(description)}</p>`:''}</div>${right}</div>`;
const dt=value=>Number.isFinite(Number(value))?new Date(Number(value)).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Chưa ghi nhận';
const dayDate=day=>new Date(day*86400000).toLocaleDateString('vi-VN',{timeZone:'UTC',day:'2-digit',month:'2-digit',year:'numeric'});
const readOnly=ctx=>{const w=ctx?.writerStatus||ctx?.slotInspection?.writer;return !!ctx?.readonly||!!(w?.active&&!w.mine)};
export const OPT_PAGES=['automation','domicile','journal','encounters','tower'];
export const JOURNAL_PAGE_SIZE=50;
const net=(value,qi=false)=>{const amount=BigInt(value||0),absolute=amount<0n?-amount:amount,display=qi?(absolute<1000000n?fmt(Number(absolute)/1000):qiN(absolute)):formatN(absolute);return (amount>0n?'+':amount<0n?'−':'')+display};

export function readOnlyBanner(ctx={}) {
  if(!readOnly(ctx))return '';
  const writer=ctx.writerStatus||ctx.slotInspection?.writer;
  return `<aside class="opt-readonly" role="status">${ico('shield',23)}<div><strong>Thẻ này đang ở chế độ chỉ xem</strong><p>${writer?.active&&!writer.mine?'Nhân vật đang được điều khiển ở thẻ khác.':'Thẻ này chưa giữ quyền ghi tiến trình.'} Chuyển quyền điều khiển để tiếp tục tại đây.</p></div>${button('storageTakeover','Chơi ở thẻ này','user')}</aside>`;
}

function integerField(name,label,value,{min=0,max=999,help=''}={}) {
  return `<label>${escape(label)}<input name="${escape(name)}" type="number" min="${min}" max="${max}" step="1" value="${escape(value)}" required>${help?`<small>${escape(help)}</small>`:''}</label>`;
}
function moneyField(name,label,value,help='') {
  return `<label>${escape(label)}<input name="${escape(name)}" type="text" inputmode="numeric" pattern="[0-9]+" maxlength="500" value="${escape(value??'0')}" required>${help?`<small>${escape(help)}</small>`:''}</label>`;
}
function costView(cost,c) {
  if(!cost)return '';
  const entries=[];
  if(cost.stones!=null)entries.push(`<span class="${BigInt(c.stones)<BigInt(cost.stones)?'missing':''}">${ico('gem',13)}${escape(formatN(cost.stones))} linh thạch</span>`);
  for(const [id,count] of Object.entries(cost.materials||{}))entries.push(`<span class="${n(c.inventory[id])<n(count)?'missing':''}">${escape(nameOf(id))} ×${escape(count)} · có ${escape(c.inventory[id]||0)}</span>`);
  return `<div class="opt-cost" aria-label="Chi phí nâng cấp">${entries.join('')}</div>`;
}
function rewardView(reward={}) {
  const parts=[];
  if(reward.stones!=null&&BigInt(reward.stones)!==0n)parts.push(`${BigInt(reward.stones)<0n?'Chi phí: ':''}${formatN(reward.stones)} linh thạch`);
  if(reward.qi!=null&&BigInt(reward.qi)>0n)parts.push(`${qiN(reward.qi)} tu vi`);
  if(Array.isArray(reward.items))parts.push(...reward.items);
  else for(const [id,count] of Object.entries(reward.items||reward.materials||{}))if(n(count)>0)parts.push(`${nameOf(id)} ×${count}`);
  if(reward.mind)parts.push(`+${reward.mind} minh tâm · tối đa 100`);
  return parts.length?`<div class="opt-cost" aria-label="Phần thưởng">${parts.map(x=>`<span>${ico('gem',12)}${escape(x)}</span>`).join('')}</div>`:'';
}

const strategyIcons={cultivation:'lotus',combat:'swords',hoard:'gem',companion:'heart',balanced:'compass',custom:'settings'};
const weightNames={cultivation:'Tu luyện',combat:'Chiến đấu',equipment:'Trang bị',companions:'Đồng hành',reserve:'Tích lũy'};
function automationPage(c,ctx,snapshot) {
  const a=snapshot.automation,b=a.budget,locked=readOnly(ctx),count=a.actions.filter(x=>x.enabled).length;
  const strategies=a.strategies.map(x=>`<button type="button" class="opt-profile" data-act="o:strategy:${escape(x.id)}" aria-pressed="${a.strategy===x.id}"${disabled(locked)}><span>${ico(strategyIcons[x.id]||'compass',19)}${escape(x.name)}</span><small>${escape(x.description)}</small><span class="opt-selected">${a.strategy===x.id?ico('check',13)+'Đang chọn':'Áp dụng chiến lược'}</span></button>`).join('');
  const expedition=a.companionExpedition;
  const expeditionCard=expedition?`<section class="panel opt-section opt-page">${head('Linh thú thám hiểm',expedition.name||'Chuyến đi đang diễn ra',badge(expedition.ready?'Đã trở về':'Đang thám hiểm',expedition.ready?'jade':'gold','beast'))}<p>${expedition.ready?'Linh thú đã trở về. Nhận kết quả để chuyến đi được ghi nhận một lần.':'Còn khoảng '+Math.max(1,Math.ceil(expedition.remaining/60000))+' phút. Chuyến đi tiếp tục theo thời gian đã ghi nhận.'}</p>${expedition.ready?button('o:expeditionClaim','Nhận kết quả','check','primary',locked||!canClaimExpedition(c,expedition)):''}<div class="opt-context-links">${button('o:companionTab:pets','Xem linh thú','beast')}</div></section>`:'';
  const categories=[...new Set(a.actions.map(x=>x.category))];
  const cards=categories.map(category=>`<section class="opt-section"><header><h2>${escape(weightNames[category]||category)}</h2><p>${a.actions.filter(x=>x.category===category&&x.enabled).length} / ${a.actions.filter(x=>x.category===category).length} chức năng được bật</p></header><div class="opt-auto-grid">${a.actions.filter(x=>x.category===category).map(x=>`<article class="opt-auto-card ${x.enabled?'is-on':''}" data-auto-id="${escape(x.id)}"><div class="opt-auto-heading"><div><h3>${escape(x.name)}</h3><p>${x.enabled?'Đã bật':'Đang tắt'}</p></div><button type="button" class="opt-toggle" role="switch" aria-label="${escape(x.name)}" aria-checked="${!!x.enabled}" data-act="o:toggle:${escape(x.id)}:${x.enabled?0:1}"${disabled(locked)}><span class="opt-sr">${x.enabled?'Tắt':'Bật'}</span></button></div><p class="opt-auto-status">${escape(x.reason||(!a.enabled?'Bật bộ điều phối để tự thực hiện khi đủ điều kiện.':x.enabled?'Chờ lượt kiểm tra điều kiện.':'Bật chức năng khi bạn muốn dùng.'))}</p><div class="opt-auto-footer"><small>${formatN(x.count||0)} lần đã thực hiện${x.lastAt?' · '+escape(dt(x.lastAt)):''}</small>${Array.isArray(x.fields)&&x.fields.length?`<button type="button" class="textlink" data-act="o:configure:${escape(x.id)}"${disabled(locked)}>Điều kiện${ico('settings',13)}</button>`:''}</div></article>`).join('')}</div></section>`).join('');
  return hero('THIÊN CƠ · TỰ ĐỘNG HÓA','Tâm an, đạo vẫn tiến','Đặt mục tiêu và phần dự trữ. Thiên Cơ chỉ thực hiện những việc bạn cho phép, theo điều kiện và ngân sách đã lưu.','compass')+
    `<div class="opt-summary">${metric('Bộ điều phối',a.enabled?'Đã bật':'Đang nghỉ',a.enabled?'jade':'')}${metric('Chức năng được phép',count+' / '+a.actions.length)}${metric('Đã chi hôm nay',formatN(a.spent)+' linh thạch','gold')}${metric('Hạn mức mỗi ngày',formatN(b.periodLimit)+' linh thạch')}</div>`+
    `<section class="panel">${head('Điều phối hành trình','Cấu hình được lưu riêng cho nhân vật này.',badge(a.enabled?'Đã bật':'Đang nghỉ',a.enabled?'jade':'gold',a.enabled?'play':'pause'))}<div class="rowbuttons">${button('o:master:'+(a.enabled?0:1),a.enabled?'Tạm dừng toàn bộ':'Bật bộ điều phối',a.enabled?'pause':'play',a.enabled?'secondary':'primary',locked)}${link('journal','Xem nhật ký thực hiện')}</div><p class="opt-inline-note">Mỗi lượt chỉ thực hiện thao tác hợp lệ. Vật phẩm khóa, đang sử dụng hoặc được bảo vệ vẫn tuân theo quy tắc của từng hệ thống.</p></section>`+expeditionCard+
    `<section class="opt-section"><header><div><h2>Sáu chiến lược tu hành</h2><p>Chọn mức ưu tiên; chỉnh từng chức năng ở bên dưới.</p></div></header><div class="opt-profile-grid">${strategies}</div></section>`+
    `<section class="panel opt-section opt-page">${head('Ngân sách và dự trữ','Hạn mức có hiệu lực khi lưu. Số lớn được giữ nguyên, không làm tròn.')}
    <form id="optimization-automation-form"><fieldset${disabled(locked)}><legend class="opt-sr">Ngân sách tự động hóa</legend><div class="opt-form-grid">${moneyField('periodLimit','Linh thạch được chi mỗi ngày',b.periodLimit,'Tổng hạn mức áp dụng cho mọi chức năng tự động.')}${moneyField('reserveStones','Linh thạch luôn giữ lại',b.reserveStones,'Bộ điều phối dừng chi khi chạm mức này.')}${integerField('reservePercent','Tỷ lệ linh thạch dự trữ (%)',b.reservePercent,{max:100})}${integerField('itemLimit','Mỗi loại vật phẩm tối đa / ngày',b.itemLimit,{max:999})}</div><label class="opt-check"><input name="protectBreakthrough" type="checkbox"${checked(b.protectBreakthrough)}><span>Bảo vệ tài nguyên cần cho lần đột phá tiếp theo.</span></label><label class="opt-check"><input name="offline" type="checkbox"${checked(a.offline)}><span>Cho phép tự động khi ngoại tuyến, trong giới hạn ngân sách.</span></label><details class="fold"><summary>Ưu tiên tùy chỉnh và dự trữ vật phẩm</summary><p class="muted">Các trọng số chỉ áp dụng khi chọn chiến lược Tùy chỉnh; tổng năm trọng số phải bằng 100.</p>${Object.entries(weightNames).map(([id,name])=>`<label class="opt-weight-row"><span>${name}</span><input name="weight_${id}" type="number" min="0" max="100" step="1" value="${escape(a.weights?.[id]??0)}"${disabled(a.strategy!=='custom')} required></label>`).join('')}<label class="opt-field">Dự trữ vật phẩm<textarea name="itemReserve" spellcheck="false" rows="3" placeholder="Hồi Xuân Đan=5&#10;Hồi Linh Đan=3">${escape(Object.entries(b.itemReserve||{}).map(([id,value])=>nameOf(id)+'='+value).join('\n'))}</textarea><small>Mỗi dòng: tên vật phẩm=số lượng. Dùng tên trong Đồ Giám; để trống nếu không đặt dự trữ riêng.</small></label></details><div class="opt-form-actions"><button type="submit" class="btn primary">${ico('check',16)}Lưu giới hạn tự động</button><p>Thay đổi trên biểu mẫu chỉ có hiệu lực sau khi lưu.</p></div></fieldset></form></section>`+cards;
}

function domicilePage(c,ctx,snapshot) {
  const d=snapshot.domicile,locked=readOnly(ctx),icons={meditation:'lotus',field:'leaf',forge:'flame',array:'compass'};
  const total=d.buildings.reduce((sum,b)=>sum+n(b.level),0),maximum=d.buildings.reduce((sum,b)=>sum+n(b.maxLevel),0);
  return hero('ĐỘNG PHỦ · CHỐN AN CƯ','Một mái nhà giữa tiên sơn','Dựng tĩnh thất, vun linh điền, rèn khí lô và bồi trận nhãn. Mỗi nâng cấp đều hiện rõ điều kiện cùng chi phí trước khi thực hiện.','pagoda')+
    `<div class="opt-summary">${metric('Cấp công trình',total+' / '+maximum,'gold')}${metric('Tu luyện từ động phủ','+'+pct(d.bonuses?.rate),'jade')}${metric('Sinh mệnh từ động phủ','+'+pct(d.bonuses?.hp))}${metric('Phòng ngự / linh lực','+'+pct(d.bonuses?.def)+' / +'+pct(d.bonuses?.mana))}</div>`+
    `<div class="opt-building-grid">${d.buildings.map(b=>`<article class="panel opt-building"><header><span class="badgeicon">${ico(icons[b.id]||'pagoda',24)}</span><div><h3>${escape(b.name)}</h3><small>Cấp ${b.level} / ${b.maxLevel} · hiện mở đến ${b.realmCap}</small></div></header><p>${escape(b.description)}</p>${meter(b.level,b.maxLevel,'Cấp '+b.name)}${costView(b.cost,c)}${b.reason?`<p class="opt-inline-note">${escape(b.reason)}</p>`:''}${button('o:upgrade:'+b.id+':'+b.level,b.level>=b.maxLevel?'Đã hoàn thiện':'Nâng lên cấp '+(b.next??b.level+1),'plus','primary',locked||!b.available||!canManageDomicile(c)||!afford(b.cost,c))}</article>`).join('')}</div>`+
    `<section class="panel opt-section opt-page">${head('Linh điền',d.harvestReady?'Linh dược đã chín.':d.harvest?.reason||'Linh điền cho một lượt thu hoạch mỗi ngày, theo giờ Việt Nam.',badge(d.harvestReady?'Đã chín':'Đang chăm sóc',d.harvestReady?'jade':'gold','leaf'))}<div class="rowbuttons">${button('o:harvest','Thu hoạch linh điền','leaf','primary',locked||!canHarvestDomicile(c,d.harvest))}${link('professions','Bách Nghệ')}${link('bag','Xem hành trang')}</div></section>`;
}

const journalIcons={automation:'compass',cultivation:'lotus',combat:'swords',domicile:'pagoda',encounter:'sparkle',tower:'mountain',recovery:'shield',system:'scroll'};
export function journalView(c,ctx={},snapshot=optimizationView(c,c.lastAt)) {
  const journal=snapshot.journal,entries=journal.entries||[],pages=Math.max(1,Math.ceil(entries.length/JOURNAL_PAGE_SIZE));
  const page=Math.min(pages,Math.max(1,n(ctx.journalPage)||1)),rows=entries.slice((page-1)*JOURNAL_PAGE_SIZE,page*JOURNAL_PAGE_SIZE);
  const period=['daily','weekly','monthly'].includes(ctx.journalPeriod)?ctx.journalPeriod:'daily',totals=journal.periods?.[period];
  return hero('TU HÀNH KÝ · DẤU CHÂN TIÊN ĐẠO','Mỗi bước đều có dấu vết','Xem kết quả tự động hóa, công trình, kỳ ngộ và thí luyện. Nhật ký giúp bạn hiểu điều gì đã xảy ra trước khi điều chỉnh hành trình.','scroll')+
    (totals?`<section class="panel opt-section opt-page">${head('Biến động hành trình','Số liệu từ tiến trình được ghi nhận, gồm thu và chi.')}<div class="rowbuttons" role="group" aria-label="Khoảng thời gian">${[['daily','Hôm nay'],['weekly','Tuần này'],['monthly','Tháng này']].map(([id,label])=>`<button type="button" class="btn ${period===id?'primary':'secondary'}" data-act="o:journalPeriod:${id}" aria-pressed="${period===id}">${label}</button>`).join('')}</div><div class="opt-summary">${metric('Biến động tu vi',net(totals.qiNet,true),'jade')}${metric('Biến động linh thạch',net(totals.stonesNet),'gold')}${metric('Trận thắng / giao chiến',totals.wins+' / '+totals.battles)}${metric('Thời gian ghi nhận',fmt(totals.elapsed/3600000)+' giờ')}</div><p class="muted">Thống kê theo giờ Việt Nam, giữ tối đa ${journal.retainedDays} ngày. Dữ liệu trước khi bắt đầu ghi nhận không được ước đoán.</p></section>`:'')+
    `<section class="panel">${head('Dấu mốc gần đây',entries.length+' / '+journal.limit+' mục được lưu',link('log','Nhật ký hoạt động'))}${rows.length?`<ol class="opt-timeline">${rows.map(x=>`<li><span class="badgeicon" aria-hidden="true">${ico(journalIcons[x.type]||'scroll',16)}</span><div><h3>${escape(x.title)}</h3><p>${escape(x.detail)}</p></div><time datetime="${escape(new Date(x.at).toISOString())}">${escape(dt(x.at))}</time></li>`).join('')}</ol>`:`<div class="opt-empty">${ico('scroll',32)}<h3>Hành trình đang mở ra</h3><p>Các dấu mốc sẽ xuất hiện tại đây sau khi bạn sử dụng Thiên Cơ, nâng động phủ, chọn kỳ ngộ hoặc vượt tháp.</p></div>`}<div class="rowbuttons opt-form-actions">${page>1?button('o:journalPage:'+(page-1),'Mới hơn','right'):''}<small class="muted" aria-live="polite">Trang ${page} / ${pages} · ${rows.length} mục hiển thị</small>${page<pages?button('o:journalPage:'+(page+1),'Cũ hơn','right'):''}</div></section>`;
}

function encountersPage(c,ctx,snapshot) {
  const e=snapshot.encounters,locked=readOnly(ctx);
  return hero('KỲ NGỘ · THUẬN DUYÊN MÀ ĐẾN','Gặp gỡ trên đường tu đạo','Mỗi lựa chọn chỉ được ghi nhận một lần. Đọc câu chuyện, xem phần thưởng và quyết định theo hành trình của bạn.','sparkle')+
    `<div class="opt-summary">${metric('Ngày kỳ ngộ',dayDate(e.day),'gold')}${metric('Lựa chọn còn lại',e.remaining+' / '+e.offers.length,'jade')}${metric('Đã định đoạt',e.offers.filter(x=>x.claimed).length+' kỳ ngộ')}${metric('Linh thạch hiện có',formatN(c.stones))}</div>`+
    e.offers.map((offer,i)=>`<article class="panel opt-encounter ${offer.claimed?'is-claimed':''}"><span class="badgeicon" aria-hidden="true">${ico(['leaf','scroll','compass'][i%3],24)}</span><div><span class="opt-eyebrow">KỲ NGỘ ${String(i+1).padStart(2,'0')}</span><h3>${escape(offer.name)}</h3><p>${escape(offer.description)}</p>${rewardView(offer.reward)}${offer.claimed?`<span class="opt-claim">${ico('check',15)}${escape(offer.choice==='accept'?'Đã nhận duyên':'Đã bỏ qua kỳ ngộ')}</span>`:`<div class="rowbuttons">${offer.choices.map(choice=>button('o:encounter:'+offer.id+':'+choice.id,choice.name,choice.id==='accept'?'sparkle':'right',choice.id==='accept'?'primary':'secondary',locked||busy(c)||(choice.id==='accept'&&BigInt(c.stones)+BigInt(offer.reward?.stones||0)<0n))).join('')}</div>`}</div></article>`).join('')+
    `<p class="opt-inline-note">Kỳ ngộ đổi theo ngày tại Việt Nam (UTC+7). Cùng một kỳ ngộ không thể nhận lại bằng cách tải lại trang.</p>`;
}

function towerPage(c,ctx,snapshot) {
  const t=snapshot.tower,locked=readOnly(ctx),next=t.next;
  return hero('VẤN ĐẠO THÁP · TRĂM TẦNG THÍ LUYỆN','Lấy chiến chứng đạo','Từng tầng là một dấu mốc sức mạnh. Kiểm tra đối thủ và phần thưởng, chuẩn bị đội hình rồi bước vào thử thách.','mountain')+
    `<div class="opt-summary">${metric('Tầng đã vượt',t.cleared+' / '+t.total,'gold')}${metric('Mục tiêu kế tiếp',t.complete?'Đã viên mãn':'Tầng '+t.nextFloor,'jade')}${metric('Trạng thái',t.active?.wonAt?'Chờ nhận thưởng':t.active?'Đang thử thách':'Sẵn sàng chuẩn bị')}${metric('Kết quả gần nhất',({win:'Vượt tầng',loss:'Chưa vượt',retreat:'Đã rút lui',interrupted:'Đã gián đoạn'}[typeof t.lastResult==='string'?t.lastResult:t.lastResult?.result])||'Chưa ghi nhận')}</div>`+
    `<div class="twogrid"><section class="panel">${head('Lộ trình Vấn Đạo',t.complete?'Bạn đã hoàn thành toàn bộ thử thách.':'Tầng vàng là thử thách tiếp theo. Viền đôi đánh dấu tầng Boss.')}<div class="opt-tower-map" aria-label="Lộ trình tháp ${t.total} tầng">${Array.from({length:t.total},(_,i)=>{const floor=i+1;return `<span class="opt-floor ${floor<=t.cleared?'is-cleared':''} ${floor===t.nextFloor&&!t.complete?'is-next':''} ${floor%10===0?'is-boss':''}" title="Tầng ${floor}${floor<=t.cleared?' · Đã vượt':floor===t.nextFloor?' · Tiếp theo':' · Chưa mở'}${floor%10===0?' · Boss':''}">${floor}</span>`}).join('')}</div><div class="opt-floor-key"><span><i class="done"></i>Đã vượt</span><span><i class="next"></i>Tiếp theo</span><span><i></i>Chưa mở</span></div></section><section class="panel">${head(t.active?.wonAt?'Chiến thắng · thưởng đang chờ':t.active?'Thử thách đang diễn ra':next?'Tầng '+next.floor+' · '+next.name:'Vấn Đạo viên mãn',next?(next.boss?'Tầng Boss · ':'')+'Cảnh giới yêu cầu: '+REALMS[next.realm]:'Bạn đã chinh phục tất cả các tầng hiện có.')}<p>${escape(t.active?.wonAt?'Bạn đã vượt tầng. Hành trang chưa đủ chỗ để nhận toàn bộ phần thưởng; tiến trình chiến thắng được giữ lại và sẽ nhận thưởng khi đủ chỗ.':t.active?'Trận đấu tiếp tục trong Chiến đấu. Kết quả được ghi nhận một lần khi trận kết thúc.':next?.reason||'Kiểm tra sinh lực, linh lực và trang bị trước khi tiến vào.')}</p>${rewardView(next?.reward)}<div class="rowbuttons opt-form-actions">${t.active?.wonAt?link('bag','Kiểm tra hành trang'):t.active?link('combat','Theo dõi trận đấu')+button('o:towerAbandon','Rời thí luyện','right','secondary',locked):next?button('o:towerStart:'+next.floor,'Bắt đầu thí luyện','swords','primary',locked||!next.available||busy(c)):badge('Trăm tầng đã vượt','gold','star')}</div><div class="opt-context-links">${link('equipment','Chuẩn bị trang bị')}${button('o:companionTab:pets','Đội hình đồng hành','beast')}${button('o:companionTab:formations','Chọn trận pháp','formation')}</div></section></div>`;
}

export function optimizationPage(page,c,ctx={}) {
  if(!OPT_PAGES.includes(page))return '';
  if(!c)return '<div class="opt-page"><section class="panel opt-empty"><h2>Hành trình đang chờ đạo hữu</h2><p>Chọn hoặc tạo nhân vật để mở Thiên Cơ, động phủ, kỳ ngộ và thí luyện.</p><div class="rowbuttons">'+button('create','Khởi tạo nhân vật','plus','primary')+button('slots','Chọn nhân vật','user')+'</div></section></div>';
  const snapshot=optimizationView(c,c.lastAt);
  const pages={automation:automationPage,domicile:domicilePage,journal:journalView,encounters:encountersPage,tower:towerPage};
  return '<div class="opt-page">'+readOnlyBanner(ctx)+((page==='domicile'?!canManageDomicile(c):['encounters','tower'].includes(page)&&busy(c))?'<p class="opt-inline-note">Kết thúc chiến đấu, săn quái hoặc hoạt động chủ động để thực hiện thao tác mới tại đây.</p>':'')+pages[page](c,ctx,snapshot)+'</div>';
}

export {optimizationOverview} from './optimization-overview.js';

export function cultivationEstimate(c) {
  const a=advanceInfo(c),base=innate(c),quote=cultivationQuote(c),crit=quote.critical,actualRate=quote.rate;
  const remaining=BigInt(a.need)>BigInt(c.qi)?BigInt(a.need)-BigInt(c.qi):0n;
  const expected=quote.expectedRate,perSecond=expectedCultivationQi(quote,1000,{round:true});
  const seconds=(remaining+perSecond-1n)/perSecond;
  let eta=seconds===0n?'Đã đủ tu vi':seconds<60n?seconds+' giây':seconds<3600n?(seconds+59n)/60n+' phút':seconds<86400n?fmt(Number(seconds)/3600)+' giờ':seconds<86400n*365n?fmt(Number(seconds)/86400)+' ngày':formatN((seconds+86400n*365n-1n)/(86400n*365n))+' năm';
  if(a.novice)eta='Thu thập nguyên liệu';
  if(a.final)eta='Đã đạt đỉnh Phàm Giới';
  if(!c.training&&!a.novice&&!a.final&&remaining>0n)eta='Đang tạm dừng';
  if(c.training&&!a.novice&&!a.final&&remaining>0n&&(c.trades?.mine||c.trades?.queue.find(z=>['RUNNING','QUEUED'].includes(z.status))?.mode==='active'))eta='Chờ kết thúc công việc';
  return {baseRate:base.rate,actualRate,expectedRate:expected,crit,remaining,seconds,eta};
}

export function cultivationInsights(c) {
  if(!c)return '';
  const e=cultivationEstimate(c),a=advanceInfo(c);
  const blockers=(a.blockers||[]).filter(x=>x.id!=='qi');
  const quote=cultivationQuote(c);
  const companionRate=companionsBonuses(c).rateMul;
  const withoutFormation=c.companions?.activeFormation
    ? companionsBonuses({...c,companions:{...c.companions,activeFormation:null}}).rateMul
    : companionRate;
  const sources=[
    ['Trang bị',allBonuses(c).rate],['Tu đạo và công pháp',combined(c).rate],
    ['Linh thú và đồng hành',withoutFormation],['Trận pháp',companionRate-withoutFormation],
    ['Cộng hưởng',synergyBonuses(c).bonuses.rateMul],
    ['Động phủ Thiên Cơ',domicileBonuses(c).rate],['Tiên Đạo Các',systemsBonuses(c).rateMul],
    ['Đồ Giám',codexBonuses(c).rateMul],['Linh đan đang hiệu lực',quote.rateBps/10000]
  ];
  const sourceDetails='<details class="fold"><summary>Nguồn tăng tốc tu luyện</summary><dl>'+
    sources.map(([label,value])=>'<div class="metricrow"><dt>'+label+'</dt><dd>'+pct(value)+'</dd></div>').join('')+'</dl>'+
    '<p class="muted">Mỗi dòng là mức đóng góp trước khi gộp. Tốc độ thực tế đã áp dụng trần của từng nhóm và các hiệu lực nhân vật.</p></details>';
  return `<section class="panel opt-section opt-page">${head('Nhịp tu hành','Tốc độ lấy từ chỉ số hiện tại.',link('automation','Thiết lập tự động'))}<div class="opt-summary">${metric('Tốc độ căn bản',fmt(e.baseRate)+' tu vi/giây')}${metric('Tốc độ thực tế',fmt(e.actualRate)+' tu vi/giây','jade')}${metric('Kỳ vọng có bạo kích',fmt(e.expectedRate)+' tu vi/giây')}${metric('Đến ngưỡng tu vi',e.eta,'gold')}</div><div class="opt-inline-note">Bạo kích ${e.crit.chance}% tạo thêm ${e.crit.bonus}% tu vi. Thời gian là ước tính khi điều kiện hiện tại được duy trì.${blockers.length?' <b>Còn điều kiện khác ngoài tu vi.</b>':''}</div>${sourceDetails}<div class="opt-context-links">${link('character','Xem chỉ số')}${link('dao','Bồi dưỡng căn cơ')}${link('domicile','Nâng động phủ')}</div></section>`;
}

export function combatDamageBreakdown(record) {
  const sources=[['basic','Đòn đánh thường'],['skills','Kỹ năng'],['artifact','Pháp bảo'],['synergy','Cộng hưởng'],['beast','Linh thú'],['puppet','Khôi lỗi'],['dot','Hiệu ứng theo thời gian']];
  if(record.damageSources&&sources.every(([id])=>Number.isSafeInteger(record.damageSources[id])&&record.damageSources[id]>=0))return {kind:'sources',entries:sources.map(([id,label])=>[label,record.damageSources[id]])};
  const entries=[];
  if(record.damageDealt!=null)entries.push(['Nhân vật và hiệu ứng',Math.max(0,n(record.damageDealt)-n(record.allyDamage)-n((record.expansionCombat||record.cooperation)?.damage))]);
  if(record.allyDamage!=null)entries.push(['Linh thú và khôi lỗi',record.allyDamage]);
  if((record.expansionCombat||record.cooperation)?.damage!=null)entries.push(['Pháp bảo và cơ duyên',(record.expansionCombat||record.cooperation).damage]);
  return {kind:'legacy',entries};
}

export function combatInsights(c) {
  const battle=c?.battle?.model===2?c.battle:null,last=c?.journey?.lastFight,record=battle||last;
  if(!record)return `<section class="panel opt-section opt-page">${head('Chiến báo','Sát thương và kết quả xuất hiện sau khi trận đấu bắt đầu.')}<div class="opt-empty">${ico('swords',30)}<h3>Chưa có chiến báo</h3><p>Chọn một đối thủ để theo dõi sát thương nhân vật, đồng hành và pháp bảo từ số liệu trận đấu.</p></div></section>`;
  const breakdown=combatDamageBreakdown(record),values=breakdown.entries;
  const maximum=Math.max(1,...values.map(([,v])=>n(v))),elapsed=Math.max(0,n(record.elapsed))/1000;
  return `<section class="panel opt-section opt-page">${head('Chiến báo thực tế',battle?'Số liệu đang được ghi nhận trong trận.':'Kết quả trận gần nhất · '+(ENEMIES[record.id]?.name||record.id),badge(battle?'Đang giao chiến':({win:'Thắng trận',loss:'Bại trận',retreat:'Đã rút lui'}[record.result]||'Đã kết thúc'),record.result==='loss'?'red':'gold','swords'))}<div class="opt-summary">${metric('Thời gian trận',fmt(elapsed)+' giây')}${metric('Tổng sát thương gây ra',record.damageDealt==null?'Chưa ghi nhận':formatN(record.damageDealt),'gold')}${metric('Sát thương đã nhận',record.damageTaken==null?'Chưa ghi nhận':formatN(record.damageTaken))}${metric('Tổng sát thương/giây',record.damageDealt==null||elapsed<=0?'—':fmt(record.damageDealt/elapsed))}</div><div class="opt-battle-bars">${values.map(([label,value])=>`<div><div class="metricrow"><span>${escape(label)}</span><b>${formatN(value)}</b></div>${meter(value,maximum,'Sát thương '+label)}</div>`).join('')}</div><p class="opt-inline-note">${breakdown.kind==='sources'?'Bảy nguồn sát thương được ghi nhận riêng từ trận đấu.':'Bản ghi trước đây gộp một số nguồn; phần nhân vật là tổng còn lại sau đồng hành và pháp bảo.'} ${formatN(record.actionCount??record.actions??0)} lượt hành động · Hộ thuẫn ${formatN((record.expansionCombat||record.cooperation)?.shielding||0)} · Đồng hành hộ chủ ${formatN(record.allyDamageTaken||0)}.</p>${!battle&&record.loot?rewardView(record.loot):''}</section>`;
}

export function storageHealthPanel(c,ctx={}) {
  if(!c)return '';
  const i=ctx.slotInspection,w=ctx.writerStatus||i?.writer;
  const known=!!i,current=i?.currentValid,status=!known?'Chưa kiểm tra bản lưu trong phiên này':current?'Bản lưu hiện tại đọc được':i?.newer?'Bản lưu thuộc phiên bản mới hơn':i?.recoverable?'Có bản sao có thể phục hồi':'Bản lưu cần được kiểm tra';
  const description=!known?'Kiểm tra để xem tình trạng bản chính, bản sao và quyền ghi.':current?'Lần kiểm tra đã đọc và xác thực cấu trúc bản lưu hiện tại.':i?.error||'Xuất dữ liệu gốc trước khi chọn phương án phục hồi.';
  return `<section class="panel opt-section opt-page">${head('Sức khỏe dữ liệu','Trạng thái được lấy từ ô nhân vật trên thiết bị này.',badge('Định dạng lưu '+(i?.saveVersion??c.saveVersion),'gold','shield'))}<div class="opt-storage-status ${!current?'is-warning':''}" role="status">${ico(current?'check':'shield',23)}<div><b>${escape(status)}</b><p>${escape(description)}</p></div></div><div class="opt-summary">${metric('Bản sao gần nhất',!known?'Chưa kiểm tra':i.backupValid?'Đọc được':'Chưa có bản hợp lệ')}${metric('Số lần ghi',known?String(i.revision??0):'Chưa kiểm tra')}${metric('Dung lượng bản lưu',known?fmt(i.bytes/1024)+' KB':'Chưa kiểm tra')}${metric('Quyền điều khiển',!w?'Chưa kiểm tra':w.active?(w.mine?'Thẻ hiện tại':'Thẻ khác'):'Chưa được giữ')}</div>${known?`<p class="muted">Lần lưu của nhân vật: ${escape(dt(i.lastAt))}. Bản được bảo toàn: ${i.preserved?.length||0}.</p>`:''}<div class="rowbuttons opt-form-actions">${button('storageInspect','Kiểm tra dữ liệu','shield')}${button('export','Xuất bản sao đầy đủ','download')}${button('backups','Xem bản được bảo toàn','layers')}${w?.active&&!w.mine?button('storageTakeover','Chuyển quyền sang thẻ này','user'):''}</div><p class="opt-inline-note">Nhập bản lưu tạo một nhân vật riêng để bạn kiểm tra. Xuất JSON giúp giữ bản sao bên ngoài trình duyệt.</p></section>`;
}

export function performanceSettings(ctx={}) {
  const mode=['quality','balanced','economy'].includes(ctx.performance)?ctx.performance:'balanced';
  const effect=ctx.breakthroughEffect??'system';
  const readiness = `<label class="settingline ready-action-setting"><span><b>Chấm đỏ thao tác</b><small>Đánh dấu việc có thể thực hiện ngay, như nhận thưởng hoặc thu hoạch.</small></span><input type="checkbox" role="switch" data-ready-action-pref aria-label="Chấm đỏ thao tác"${ctx.readyActionDots!==false?' checked':''}></label>`;
  return readiness + `<div class="opt-performance"><label for="optimization-performance">Chất lượng hiển thị<select id="optimization-performance" data-opt-performance>${[['quality','Đầy đủ · ưu tiên hình ảnh'],['balanced','Cân bằng · dùng hằng ngày'],['economy','Tiết kiệm · thiết bị yếu']].map(([id,name])=>`<option value="${id}"${mode===id?' selected':''}>${name}</option>`).join('')}</select></label><label for="breakthrough-effect">Hiệu ứng đột phá<select id="breakthrough-effect" data-breakthrough-effect>${[['system','Theo chất lượng hiển thị'],['quality','Đầy đủ'],['balanced','Rút gọn'],['off','Tắt']].map(([id,name])=>`<option value="${id}"${effect===id?' selected':''}>${name}</option>`).join('')}</select></label><p>Chế độ tiết kiệm giảm hiệu ứng trang trí và chuyển động. Tốc độ mô phỏng cùng phần thưởng vẫn giữ nguyên.</p></div>`;
}

export function automationFields(action) {
  return (action.fields||[]).map(field=>{
    const result={...field};
    if(action.id==='AUTO-18'&&field.key==='kind')result.choices=['level','awakening'];
    if(action.id==='AUTO-18'&&field.key==='target')result.max=action.options?.kind==='awakening'?5:30;
    if(action.id==='AUTO-20'&&field.key==='skill')result.choices=['strike','elemental','support'];
    if(action.id==='AUTO-20'&&field.key==='target')result.max=10;
    if(action.id==='AUTO-22'&&field.key==='target')result.max=60;
    if(action.id==='AUTO-23'&&field.key==='target')result.max=10;
    if(action.id==='AUTO-23'&&field.key==='index')Object.assign(result,{min:0,max:0,choices:[{value:0,label:'Cấp trận pháp'}]});
    return result;
  });
}
export function unsupportedAutomationOptions(id,options={}) {
  if(id==='AUTO-18'&&!['level','awakening'].includes(options.kind))return 'Pháp bảo hiện hỗ trợ nâng cấp và thức tỉnh. Hãy chọn một trong hai cách nâng này.';
  if(id==='AUTO-18'&&options.target>({level:30,awakening:5}[options.kind]))return 'Mục tiêu pháp bảo tối đa là 30 cấp hoặc 5 lần thức tỉnh.';
  if(id==='AUTO-20'&&!['strike','elemental','support'].includes(options.skill))return 'Linh thú hiện có ba kỹ năng. Hãy chọn kỹ năng thứ nhất, thứ hai hoặc thứ ba.';
  if(id==='AUTO-20'&&options.target>10)return 'Kỹ năng linh thú đạt tối đa cấp 10.';
  if(id==='AUTO-22'&&options.target>60)return 'Khôi lỗi đạt tối đa cấp 60.';
  if(id==='AUTO-23'&&(options.index!==0||options.target>10))return 'Nâng cấp toàn bộ trận pháp, tối đa cấp 10.';
  return '';
}

const choiceNames={quick:'Nhanh',steady:'Vững chắc',perfect:'Hoàn mỹ',level:'Cấp pháp bảo',refine:'Tinh luyện',awakening:'Thức tỉnh',spirit:'Khí linh',strike:'Kỹ năng thứ nhất',elemental:'Kỹ năng thứ hai',support:'Kỹ năng thứ ba',ultimate:'Tuyệt kỹ'};
const fieldNames={area:'Khu vực săn',enemy:'Boss được phép khiêu chiến',beast:'Linh thú mục tiêu',puppet:'Khôi lỗi mục tiêu',artifact:'Pháp bảo mục tiêu',formation:'Trận pháp mục tiêu'};
const fieldChoices=(field,action,c)=>{
  if(field.choices)return Array.isArray(field.choices)?field.choices.map(x=>typeof x==='object'?[x.value??x.id,x.label??x.name]:[x,choiceNames[x]||nameOf(x)]):Object.entries(field.choices);
  if(field.key==='area')return [['','Khu vực hiện tại'],...Object.entries(AREAS).map(([id,x])=>[id,x.name])];
  if(field.key==='enemy')return [['','Chọn Boss cụ thể'],...Object.entries(ENEMIES).filter(([,x])=>['boss','hidden'].includes(x.rank)).map(([id,x])=>[id,x.name])];
  const cat={beast:BEAST_SPECIES,puppet:PUPPET_SPECIES,artifact:NATAL_ARTIFACTS,formation:BATTLE_FORMATIONS}[field.key];
  if(cat){const companions=getCompanions(c),owned=companions[{beast:'pets',puppet:'puppets',artifact:'artifacts',formation:'formations'}[field.key]]||{};return [['','Đang dùng / đối tượng đủ điều kiện'],...Object.keys(owned).map(id=>[id,nameOf(id,cat)])]}
  return null;
};
export function automationActionDialog(c,id) {
  const a=optimizationView(c,c.lastAt).automation.actions.find(x=>x.id===id);
  if(!a)throw Error('Không tìm thấy chức năng tự động.');
  const fields=automationFields(a).map(field=>{
    const value=a.options?.[field.key]??'',choices=fieldChoices(field,a,c);
    // A saved target may be unavailable after migration or a loadout change.
    // Keep it selected until the player deliberately chooses another target.
    if(choices&&!choices.some(([id])=>String(id)===String(value)))choices.push([String(value),(choiceNames[value]||String(value))+' · mục tiêu chưa khả dụng']);
    if(field.key==='allowlist')return `<fieldset class="opt-allowlist opt-span"><legend>${escape(field.label)}</legend>${['hpPill','mpPill','herb','mat01','essence'].map(id=>`<label class="opt-check"><input name="allowlist" type="checkbox" value="${id}"${checked(Array.isArray(value)&&value.includes(id))}><span>${escape(nameOf(id))}<small> Đang có ${escape(c.inventory[id]||0)}</small></span></label>`).join('')}<p>Chỉ mua vật tư được chọn, trong hạn mức chung. Tắt chức năng nếu chưa muốn tự mua.</p></fieldset>`;
    if(choices)return `<label>${escape(fieldNames[field.key]||field.label)}<select name="${escape(field.key)}">${choices.map(([v,label])=>`<option value="${escape(v)}"${String(value)===String(v)?' selected':''}>${escape(label)}</option>`).join('')}</select></label>`;
    return field.type==='number'?integerField(field.key,field.label,value,{min:field.min??0,max:field.max??999}):`<label>${escape(field.label)}<input name="${escape(field.key)}" type="text" maxlength="120" value="${escape(value)}"></label>`;
  }).join('');
  const unsupported=unsupportedAutomationOptions(a.id,a.options);
  return `<div class="dialoghead"><div><span class="opt-eyebrow">${escape(weightNames[a.category]||a.category)}</span><h2>${escape(a.name)}</h2><p>Điều kiện và đối tượng áp dụng cho chức năng này. Ngân sách chung luôn được ưu tiên.</p></div><button type="button" class="roundbtn" data-act="close" aria-label="Đóng">${ico('close',18)}</button></div><form id="optimization-targets-form" data-opt-action="${escape(id)}">${unsupported?`<p class="opt-inline-note" role="status">Cấu hình đã lưu vẫn được giữ. ${escape(unsupported)}</p>`:''}<div class="opt-form-grid">${fields}</div><label class="opt-check"><input name="enabled" type="checkbox"${checked(a.enabled)}><span>Cho phép chức năng này tự thực hiện khi đủ điều kiện.</span></label><div class="opt-form-actions"><button type="submit" class="btn primary">${ico('check',16)}Lưu điều kiện</button><p>${escape(a.reason||'Điều kiện được kiểm tra lại ở từng lượt.')}</p></div></form>`;
}

export {escape as escapeOptimization};
