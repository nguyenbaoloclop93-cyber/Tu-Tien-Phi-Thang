import {renderItemGlyph,bagItemId} from './item-art.js';
import {bagRows,queryBag,bagDefaults,sortFields} from '../game/bag.js';
import {RARITIES} from '../game/items.js';
import {CAT} from '../game/adventure.js';
import {REALMS,formatN} from '../game/data.js';
import {QLABEL} from '../game/trades/state.js';
import {esc,action} from './views.js';
export const bagRecords=(c,ctx)=>queryBag(bagRows(c),ctx);
const byIndex=arr=>Object.fromEntries(arr.map((x,i)=>[i,x]));
const field=(label,control)=>'<label>'+label+control+'</label>';
export function bagView(c,ctx){
 const gearByUid=new Map(c.journey.gear.map(g=>[g.uid,g.base]));
 const p={...bagDefaults,...ctx},all=bagRows(c),rows=queryBag(all,p),page=Math.min(Math.max(1,ctx.bagPage||1),Math.max(1,Math.ceil(rows.length/48)));
 const select=(k,values,empty=false)=>'<select data-bag="'+k+'">'+(empty?'<option value="">Tất cả</option>':'')+Object.entries(values).map(([v,t])=>'<option value="'+esc(v)+'" '+(String(p[k])===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
 const input=(k,type='text')=>'<input data-bag="'+k+'" type="'+type+'" value="'+esc(p[k])+'" maxlength="80" '+(type==='number'?'min="0"':'')+'>';
 const choices=k=>Object.fromEntries([...new Set(all.map(x=>x[k]).filter(Boolean))].map(s=>[s,s]));
 const flags={locked:'Đã khóa',favorite:'Yêu thích',pin:'Đã ghim',used:'Đang mặc',usable:'Dùng được',fresh:'Mới nhận'};
 const controls='<div class="bagtools">'+field('Tìm vật phẩm','<input id="bagsearch" type="search" value="'+esc(p.search)+'" maxlength="80">')+field('Danh mục',select('cat',CAT))+field('Hiển thị',select('layout',{list:'Danh sách',grid:'Lưới'}))+'</div>';
 const filters=field('Phân loại',select('sub',choices('sub'),true))+field('Phẩm cấp · độ hiếm',select('rarity',byIndex(RARITIES),true))+field('Phẩm chất',select('grade',{'-1':'Chưa phân phẩm',...byIndex(QLABEL)},true))+field('Cảnh giới',select('realm',byIndex(REALMS),true))+field('Ngũ hành',select('element',choices('element'),true))+field('Từ cấp',input('minLevel','number'))+field('Đến cấp',input('maxLevel','number'))+field('Nguồn nhận',input('source'))+field('Sắp xếp',select('order',sortFields))+field('Thứ tự',select('direction',{asc:'Tăng dần',desc:'Giảm dần'}))+field('Tiêu chí phụ',select('second',sortFields));
 const check=Object.entries(flags).map(([k,t])=>field(t,'<input type="checkbox" data-flag="'+k+'" '+(p.flags.split(',').includes(k)?'checked':'')+'>')).join('');
 const buttons=[['selectVisible','Chọn theo bộ lọc'],['bagLock','Khóa đã chọn'],['bagFavorite','Yêu thích đã chọn'],['batchSell','Bán đã chọn'],['batchSalvage','Phân giải đã chọn']].map(([id,t])=>action(id,t)).join('');
 return '<section class="panel"><div class="panelhead"><h2>Hành trang</h2><b>'+formatN(c.stones)+' linh thạch</b></div>'+controls+'<details class="fold"><summary>Bộ lọc và sắp xếp</summary><div class="bagtools">'+filters+'</div><div class="rowbuttons">'+check+action('bagReset','Đặt lại')+'</div></details><div class="rowbuttons">'+buttons+'</div><div class="inventorylist '+(p.layout==='grid'?'bag-grid':'')+'">'+rows.slice((page-1)*48,page*48).map(x=>{
 const tags=[RARITIES[x.q],x.sub,x.grade>=0?'★ '+QLABEL[x.grade]:'',x.mark!=null?'Đan văn '+x.mark:'',({kim:'⚙ Kim',moc:'❧ Mộc',thuy:'◈ Thủy',hoa:'♨ Hỏa',tho:'◆ Thổ'}[x.element]||x.element),x.used?(x.slotName?'Đang mặc · '+x.slotName:'Đang mặc'):'',x.locked?'Đã khóa':'',x.favorite?'♥':'',x.pin?'Đã ghim':'',x.fresh?'Mới nhận':'',!x.usable&&['gear','relic'].includes(x.type)?'Chưa đủ cảnh giới':''].filter(Boolean);
 return '<div class="inventoryrow quality-item" data-rank="'+x.q+'" title="'+esc(tags.join(' · '))+'"><input type="checkbox" data-pick="'+esc(x.key)+'" aria-label="Chọn '+esc(x.name)+'" '+(ctx.selected.has(x.key)?'checked':'')+'><span>'+renderItemGlyph(bagItemId(c,x,gearByUid),x.icon,28,19)+'</span><div class="itemtext"><b class="item-name">'+esc(x.name)+'</b><small>'+esc(tags.join(' · '))+'</small></div><span>×'+x.n+'</span>'+action('item:'+x.key,'Chi tiết')+'</div>'}).join('')+'</div><div class="rowbuttons">'+(page>1?action('bagPrev','Trang trước'):'')+'<small>'+rows.length+' mục · Trang '+page+'</small>'+(page*48<rows.length?action('bagNext','Trang sau'):'')+'</div></section>';
}
