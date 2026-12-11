// R4-11-18: local presentation preferences; this module never writes a save.
import {AREAS} from '../game/world.js';
import {areaOpen} from '../game/combat.js';
import {pref,setPref} from '../game/storage.js';
import {ico} from './icons.js';

export const MAX_MAP_MARKERS=100;
export const MAP_MARKERS_PREFIX='map-markers-v1:';
const MAX_PREF_LENGTH=16384;
const known=id=>typeof id==='string'&&Object.hasOwn(AREAS,id);
const owner=c=>typeof c?.id==='string'&&c.id.length>0&&c.id.length<=100;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function visibleMapAreas(c){
 return Object.values(AREAS).filter(a=>c?areaOpen(c,a):a.realm===0&&!a.parentId);
}
export function normalizeMapMarkers(raw){
 let value;try{value=typeof raw==='string'&&raw.length<=MAX_PREF_LENGTH?JSON.parse(raw):raw;}catch{return [];}
 if(!value||value.version!==1||!Array.isArray(value.ids)||value.ids.length>MAX_MAP_MARKERS)return [];
 return [...new Set(value.ids.filter(known))];
}
export function mapMarkerRows(c,ids){
 if(!owner(c))return [];
 return ids.filter(id=>known(id)&&areaOpen(c,AREAS[id])).map(id=>{
  const a=AREAS[id];return {id,name:a.name,region:AREAS[a.parentId||a.id].name,current:c.journey.area===id};
 });
}
// The budget operation is independently testable beyond today's 55 areas.
// Production callers first validate catalog membership and current visibility.
export function toggleMapMarkerIds(ids,id){
 if(!Array.isArray(ids)||ids.length>MAX_MAP_MARKERS||new Set(ids).size!==ids.length||ids.some(x=>typeof x!=='string')||typeof id!=='string'||!id)throw Error('Danh sách ghim không hợp lệ.');
 const at=ids.indexOf(id);if(at!==-1)return [...ids.slice(0,at),...ids.slice(at+1)];
 if(ids.length>=MAX_MAP_MARKERS)throw Error('Đã ghim đủ 100 địa điểm. Hãy bỏ một ghim trước.');
 return [...ids,id];
}
export function createMapMarkerStore({read=pref,write=setPref}={}){
 const key=c=>MAP_MARKERS_PREFIX+c.id;
 const saved=c=>{if(!owner(c))return [];try{return normalizeMapMarkers(read(key(c),''));}catch{return [];}};
 const rows=c=>mapMarkerRows(c,saved(c));
 return Object.freeze({rows,ids:c=>rows(c).map(a=>a.id),toggle(c,id){
  if(!owner(c))throw Error('Hãy chọn nhân vật trước.');
  if(!known(id)||!areaOpen(c,AREAS[id]))throw Error('Chỉ ghim địa điểm đang mở trên bản đồ.');
  let ids;try{ids=normalizeMapMarkers(read(key(c),''));}catch{throw Error('Chưa đọc được các ghim. Hãy kiểm tra bộ nhớ trình duyệt.');}
  const pinned=!ids.includes(id),next=toggleMapMarkerIds(ids,id),encoded=JSON.stringify({version:1,ids:next});
  try{write(key(c),encoded);if(read(key(c),'')!==encoded)throw Error('Preference was not persisted');}
  catch{throw Error('Chưa lưu được ghim. Hãy kiểm tra bộ nhớ trình duyệt.');}
  return {pinned,ids:mapMarkerRows(c,next).map(a=>a.id)};
 }});
}
export const mapMarkerStore=createMapMarkerStore();

export function toggleMapMarkerCommand(c,token,store=mapMarkerStore){
 if(typeof token!=='string'||token.length>1500)throw Error('Thao tác ghim không hợp lệ.');
 const at=token.indexOf(':');let expected;try{expected=decodeURIComponent(token.slice(0,at));}catch{throw Error('Thao tác ghim không hợp lệ.');}
 if(at<=0||!owner(c)||expected!==c.id)throw Error('Nhân vật đã thay đổi. Hãy mở lại bản đồ.');
 return store.toggle(c,token.slice(at+1));
}
export function mapMarkerButton(c,id,ids){
 if(!owner(c)||!known(id)||!areaOpen(c,AREAS[id]))return '';
 const pinned=ids.includes(id),label=pinned?'Bỏ ghim':'Ghim địa điểm';
 return '<button class="btn secondary" data-act="mapPin:'+esc(encodeURIComponent(c.id)+':'+id)+'" data-map-marker="'+esc(id)+'" aria-pressed="'+pinned+'" aria-label="'+esc(label+' '+AREAS[id].name)+'">'+ico('pin',16)+label+'</button>';
}
export function mapMarkersPanel(c,{store=mapMarkerStore,rows=store.rows(c)}={}){
 if(!owner(c))return '';
 const ids=rows.map(a=>a.id);
 return '<section class="panel spaced" data-map-markers aria-label="Địa điểm đã ghim"><div class="panelhead"><h3>Địa điểm đã ghim</h3><span>'+rows.length+' / '+MAX_MAP_MARKERS+'</span></div>'+
  (rows.length?'<div class="sys-list">'+rows.map(a=>'<div class="sys-row" data-pinned-area="'+esc(a.id)+'"><div><b>'+esc(a.name)+'</b><small>'+esc(a.region+(a.current?' · Đang ở đây':''))+'</small></div>'+mapMarkerButton(c,a.id,ids)+'</div>').join('')+'</div>':'<p class="muted">Ghim địa điểm đang mở để tìm lại trong chuyến đi sau.</p>')+'</section>';
}
