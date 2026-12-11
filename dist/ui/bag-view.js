import {bagRows,queryBag,bagDefaults,sortFields} from '../game/bag.js';
import {GEAR,GOODS,RARITIES} from '../game/items.js';
import {CAT} from '../game/adventure.js';
import {REALMS,formatN} from '../game/data.js';
import {QLABEL} from '../game/trades/state.js';
import {esc,action} from './views.js';
import {renderItemGlyph,bagItemId} from './art.js';
import {expandedStorage} from '../scope.js';
import {BAG_PACKS,BAG_TIERS,MAX_BAG_SPACE,PENDING_LOOT_LIMIT,bagAlertPercent,bagCapacity,bagEnabled,bagOccupancy,bagQuote,deferredLoot,pendingLoot} from '../game/bag-space.js';
export const bagRecords=(c,ctx)=>queryBag(bagRows(c),ctx);
const byIndex=arr=>Object.fromEntries(arr.map((x,i)=>[i,x]));
const field=(label,control)=>'<label>'+label+control+'</label>';
function bagSpacePanel(c,ctx){
 if(!expandedStorage())return '';
 const locked=!!ctx.readonly||ctx.writerStatus?.mine===false;
 const button=(id,label,block=false)=>action(id,label,'bag','btn secondary',locked||block?'disabled':'');
 if(!bagEnabled(c))return '<div class="below">'+button('bagEnroll','Mở túi mở rộng',!!c.battle||c.journey.farm.active)+'</div>';
 const used=bagOccupancy(c),max=bagCapacity(c),percent=bagAlertPercent(c);
 const warning=percent>=100?'full':percent>=95?'orange':percent>=90?'yellow':percent>=80?'notice':'normal';
 const rows=pendingLoot(c);
 const deferred=deferredLoot(c);
 function label(row){
  if(row.kind==='gear')return RARITIES[row.gear.rarity]+' · '+GEAR[row.gear.base].name;
  return GOODS[row.id].name+' ×'+formatN(row.count)+(row.grade!=null?' · '+QLABEL[row.grade]:'')+
   (row.mark!=null?' · Đan văn '+row.mark:'');
 }
 const list=(entries,command)=>entries.map(row=>'<li><span>'+esc(label(row))+'</span>'+
  button(command+':'+row.serial,'Nhận vào túi')+'</li>').join('');
 return '<section class="bag-space below"><div class="panelhead"><h3>'+BAG_TIERS[c.journey.bagSpace.tier-1].name+'</h3><b data-capacity-warning="'+warning+'">'+formatN(used)+' / '+formatN(max)+' ô</b></div>'+
  '<progress aria-label="Dung lượng túi" value="'+Math.min(used,max)+'" max="'+max+'"></progress>'+
  '<p>'+formatN(c.journey.gear.length)+' trang bị · Còn mở được '+formatN(MAX_BAG_SPACE-max)+' ô.</p>'+
  (percent>=80?'<p role="status">'+(percent>=100?'Túi đã đầy. Phần thưởng cần thêm chỗ sẽ được giữ để nhận sau.':'Hành trang đã sử dụng '+percent+'% dung lượng.')+'</p>':'')+
  '<div class="rowbuttons">'+button('bagExpand:tier','Nâng cấp túi',!bagQuote(c,'tier'))+
  BAG_PACKS.map(n=>button('bagExpand:'+n,'Mua +'+n+' ô',!bagQuote(c,n))).join('')+'</div>'+
  '<details class="fold"><summary>Chiến lợi phẩm chờ nhận · '+rows.length+' / '+PENDING_LOOT_LIMIT+'</summary>'+
  (rows.length?'<ul class="pending-loot-list">'+list(rows,'bagClaim')+'</ul>':'<p>Kho chờ đang trống.</p>')+'</details>'+
  (deferred.length?'<details class="fold"><summary>Thưởng giữ theo biên nhận · '+formatN(deferred.length)+'</summary>'+
   '<p>Giải phóng chỗ trong hành trang để nhận thưởng đã giữ. Hoạt động tạo thêm vật phẩm có thể tạm dừng trong thời gian này.</p>'+
   '<ul class="pending-loot-list">'+list(deferred.slice(0,48),'bagClaimDeferred')+'</ul>'+
   (deferred.length>48?'<p>Hiện 48 biên nhận đầu.</p>':'')+'</details>':'')+'</section>';
}
export function bagView(c,ctx){
 const p={...bagDefaults,...ctx},all=bagRows(c),rows=queryBag(all,p),page=Math.min(Math.max(1,ctx.bagPage||1),Math.max(1,Math.ceil(rows.length/48)));
 const gearByUid=new Map(c.journey.gear.map(g=>[g.uid,g.base]));
 const select=(k,values,empty=false)=>'<select data-bag="'+k+'">'+(empty?'<option value="">Tất cả</option>':'')+Object.entries(values).map(([v,t])=>'<option value="'+esc(v)+'" '+(String(p[k])===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
 const input=(k,type='text')=>'<input data-bag="'+k+'" type="'+type+'" value="'+esc(p[k])+'" maxlength="80" '+(type==='number'?'min="0"':'')+'>';
 const choices=k=>Object.fromEntries([...new Set(all.map(x=>x[k]).filter(Boolean))].map(s=>[s,s]));
 const flags={locked:'Đã khóa',favorite:'Yêu thích',pin:'Đã ghim',used:'Đang mặc',usable:'Dùng được',fresh:'Mới nhận'};
 const controls='<div class="bagtools">'+field('Tìm vật phẩm','<input id="bagsearch" type="search" value="'+esc(p.search)+'" maxlength="80">')+field('Danh mục',select('cat',CAT))+field('Hiển thị',select('layout',{list:'Danh sách',grid:'Lưới'}))+'</div>';
 const filters=field('Phân loại',select('sub',choices('sub'),true))+field('Phẩm cấp · độ hiếm',select('rarity',byIndex(RARITIES),true))+field('Phẩm chất',select('grade',{'-1':'Chưa phân phẩm',...byIndex(QLABEL)},true))+field('Cảnh giới',select('realm',byIndex(REALMS),true))+field('Ngũ hành',select('element',choices('element'),true))+field('Từ cấp',input('minLevel','number'))+field('Đến cấp',input('maxLevel','number'))+field('Nguồn nhận',input('source'))+field('Sắp xếp',select('order',sortFields))+field('Thứ tự',select('direction',{asc:'Tăng dần',desc:'Giảm dần'}))+field('Tiêu chí phụ',select('second',sortFields));
 const check=Object.entries(flags).map(([k,t])=>field(t,'<input type="checkbox" data-flag="'+k+'" '+(p.flags.split(',').includes(k)?'checked':'')+'>')).join('');
 const buttons=[['selectVisible','Chọn theo bộ lọc'],['bagLock','Khóa đã chọn'],['bagFavorite','Yêu thích đã chọn'],['batchSell','Bán đã chọn'],['batchSalvage','Phân giải đã chọn']].map(([id,t])=>action(id,t)).join('');
 return '<section class="panel"><div class="panelhead"><h2>Hành trang</h2><b>'+formatN(c.stones)+' linh thạch</b></div>'+bagSpacePanel(c,ctx)+controls+'<details class="fold"><summary>Bộ lọc và sắp xếp</summary><div class="bagtools">'+filters+'</div><div class="rowbuttons">'+check+action('bagReset','Đặt lại')+'</div></details><div class="rowbuttons">'+buttons+'</div><div class="inventorylist '+(p.layout==='grid'?'bag-grid':'')+'">'+rows.slice((page-1)*48,page*48).map(x=>{
 const tags=[RARITIES[x.q],x.sub,x.grade>=0?'★ '+QLABEL[x.grade]:'',x.mark!=null?'Đan văn '+x.mark:'',({kim:'⚙ Kim',moc:'❧ Mộc',thuy:'◈ Thủy',hoa:'♨ Hỏa',tho:'◆ Thổ'}[x.element]||x.element),x.used?(x.slotName?'Đang mặc · '+x.slotName:'Đang mặc'):'',x.locked?'Đã khóa':'',x.favorite?'♥':'',x.pin?'Đã ghim':'',x.fresh?'Mới nhận':'',!x.usable&&['gear','relic'].includes(x.type)?'Chưa đủ cảnh giới':''].filter(Boolean);
 return '<div class="inventoryrow quality-item" data-rank="'+x.q+'" title="'+esc(tags.join(' · '))+'"><input type="checkbox" data-pick="'+esc(x.key)+'" aria-label="Chọn '+esc(x.name)+'" '+(ctx.selected.has(x.key)?'checked':'')+'><span>'+renderItemGlyph(bagItemId(c,x,gearByUid),x.icon,28,19)+'</span><div class="itemtext"><b class="item-name">'+esc(x.name)+'</b><small>'+esc(tags.join(' · '))+'</small></div><span>×'+x.n+'</span>'+action('item:'+x.key,'Chi tiết')+'</div>'}).join('')+'</div><div class="rowbuttons">'+(page>1?action('bagPrev','Trang trước'):'')+'<small>'+rows.length+' mục · Trang '+page+'</small>'+(page*48<rows.length?action('bagNext','Trang sau'):'')+'</div></section>';
}
