import {optimizationView} from '../game/optimization/index.js';
import {ico} from './icons.js';

export function optimizationOverview(c) {
  if(!c)return '';
  const s=optimizationView(c,c.lastAt),a=s.automation,count=a.actions.filter(x=>x.enabled).length;
  const levels=s.domicile.buildings.reduce((sum,b)=>sum+Number(b.level||0),0);
  return `<section class="opt-home"><header><div><span class="leading">${ico('pagoda',22)}<h2>Căn Cơ Vững Đạo</h2></span><p>Động phủ, kỳ ngộ và những bước tu hành đã ghi nhận.</p></div><button type="button" class="textlink" data-nav="journal">Tu hành ký</button></header><div class="opt-home-grid"><button type="button" data-nav="automation">${ico('compass',21)}<strong>Thiên Cơ tự động</strong><small>${a.enabled?'Đã bật điều phối':'Điều phối đang nghỉ'} · ${count}/${a.actions.length} chức năng</small></button><button type="button" data-nav="domicile">${ico('pagoda',21)}<strong>Động phủ</strong><small>${levels} cấp công trình${s.domicile.harvestReady?' · Sẵn thu hoạch':''}</small></button><button type="button" data-nav="encounters">${ico('sparkle',21)}<strong>Kỳ ngộ hôm nay</strong><small>${s.encounters.remaining} lựa chọn đang chờ</small></button><button type="button" data-nav="tower">${ico('mountain',21)}<strong>Vấn Đạo Tháp</strong><small>Đã vượt ${s.tower.cleared}/${s.tower.total} tầng</small></button></div></section>`;
}
