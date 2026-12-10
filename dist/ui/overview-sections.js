import {esc,action,details,pill,smallStat,duration} from './helpers.js';
import {ico} from './icons.js';
import {formatN} from '../game/data.js';
import {stats,power} from '../game/stats.js';
import {findGear} from '../game/equipment.js';
import {GEAR} from '../game/items.js';
import {AREAS} from '../game/world.js';
import {PATHS,FOUNDATION} from '../game/dao-config.js';
import {SCROLLS} from '../game/scrolls.js';
import {optimizationView} from '../game/optimization/index.js';
import {titleOf} from './dao-labels.js';
const escape=esc;
const link=(page,label)=>`<button type="button" class="textlink" data-nav="${escape(page)}">${escape(label)}${ico('right',13)}</button>`;
const n=value=>Number.isFinite(Number(value))?Number(value):0;
const nameGear=g=>GEAR[g.base].name+(g.plus?' +'+g.plus:'');
const tabBtn=(id,label)=>action('daoTab:'+id,label,'right');
const fold=(title,body)=>'<details class="dao-fold"><summary>'+esc(title)+'</summary>'+body+'</details>';
const stat=(label,value)=>'<div><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>';

export function tradeDashboard(c){const p=c.trades;return '<section class="panel artisan-summary"><div><h2>Bách Nghệ</h2><p>'+[Object.keys(p.jobs).length+' nghề',p.queue.filter(z=>!['CLAIMED','CANCELLED'].includes(z.status)).length+' mẻ',p.field.filter(f=>f&&f.age>=f.ms).length+' ô chờ thu','Đan độc '+p.poison+'/100'].join(' · ')+'</p></div><button class="btn secondary" data-nav="professions">Mở Bách Nghệ</button></section>'}

export function daoHeader(c){
 if(!c)return '';
 const d=c.dao;return '<section class="panel dao-summary"><div class="panelhead"><span class="leading">'+ico('pagoda',20)+'<h2>Đạo pháp</h2></span>'+tabBtn('library','Mở Tàng Kinh Các')+'</div><div class="dao-metrics">'+stat('Con đường',PATHS[d.primary]?.name||'Chưa chọn')+stat('Công pháp đang tu',SCROLLS[d.focus]?.name||'Chưa chọn')+stat('Điểm thiên phú',d.points)+stat('Căn cơ',FOUNDATION[d.foundation])+'</div>'+fold('Tâm cảnh và tiến trình',details([['Tâm cảnh / đạo tâm',d.mind+' / '+d.resolve],['Kinh mạch đã mở',Object.keys(d.channels).length+' / 8'],['Thần thông',d.arts.map(titleOf).join(', ')||'Chưa trang bị'],['Hoạt động',d.study?(d.study.type==='calm'?'Tĩnh tâm':'Ngộ đạo')+' · còn '+duration(d.study.left):c.battle?'Chiến đấu':c.training?'Tĩnh tọa':'Đang nghỉ'],['Dược lực / Đốn Ngộ',d.inspiration?'Đốn Ngộ · '+duration(d.inspiration):Object.keys(d.preparation).length+' hiệu ứng chuẩn bị']]))+'</section>';
}

export function summary(c){const j=c.journey,ss=stats(c);return '<section class="panel spaced"><div class="panelhead"><span class="leading">'+ico('swords')+'<h2>Hành trình chiến đấu</h2></span>'+pill(j.farm.active?'Săn liên tục':c.battle?'Đang chiến đấu':c.training?'Tĩnh tọa':'Đang nghỉ','compass')+'</div><div class="statgrid">'+smallStat('Lực chiến',formatN(power(ss)),'swords','gold')+smallStat('Khu vực',AREAS[j.area].name,'pin')+smallStat('Boss đã thắng',Object.values(j.bosses).reduce((n,b)=>n+b.wins,0),'shield','purple')+smallStat('Linh thạch kiếm được',formatN(j.earned),'gem','gold')+'</div><details class="fold"><summary>Trang bị và vật phẩm hiếm</summary>'+details([['Đang sử dụng',Object.values(j.equipped).map(id=>esc(nameGear(findGear(c,id)))).join(', ')||'Chưa trang bị'],['Vật phẩm hiếm gần nhất',esc(j.latestRare||'Chưa nhận được')]])+'</details></section>'}

export function optimizationOverview(c) {
  if(!c)return '';
  const s=optimizationView(c,c.lastAt),a=s.automation,count=a.actions.filter(x=>x.enabled).length;
  return `<section class="opt-home"><header><div><span class="leading">${ico('pagoda',22)}<h2>Căn Cơ Vững Đạo</h2></span><p>Chăm chút nền tảng, nhàn tâm tiến bước.</p></div>${link('journal','Tu hành ký')}</header><div class="opt-home-grid"><button type="button" data-nav="automation">${ico('compass',21)}<strong>Thiên Cơ tự động</strong><small>${a.enabled?'Đã bật điều phối':'Điều phối đang nghỉ'} · ${count}/${a.actions.length} chức năng</small></button><button type="button" data-nav="domicile">${ico('pagoda',21)}<strong>Động phủ</strong><small>${s.domicile.buildings.reduce((sum,b)=>sum+n(b.level),0)} cấp công trình${s.domicile.harvestReady?' · Sẵn thu hoạch':''}</small></button><button type="button" data-nav="encounters">${ico('sparkle',21)}<strong>Kỳ ngộ hôm nay</strong><small>${s.encounters.remaining} lựa chọn đang chờ</small></button><button type="button" data-nav="tower">${ico('mountain',21)}<strong>Vấn Đạo Tháp</strong><small>Đã vượt ${s.tower.cleared}/${s.tower.total} tầng</small></button></div></section>`;
}
