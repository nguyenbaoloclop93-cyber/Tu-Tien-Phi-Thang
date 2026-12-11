// R4-11-18: account/character-scoped UI preferences, never a player save field.
import {pref,setPref} from '../game/storage.js';
import {AREAS} from '../game/world.js';
import {areaOpen} from '../game/combat.js';
import {ico} from './icons.js';

export const MAX_MAP_PINS=100;
const MAX_RAW_LENGTH=8192;
const known=id=>typeof id==='string'&&Object.hasOwn(AREAS,id);
const visible=(c,id)=>!!c&&known(id)&&areaOpen(c,AREAS[id]);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const blockedMessage=reason=>reason==='oversized'?'Không thể đọc dữ liệu ghim hiện tại; dữ liệu đang được giữ nguyên.':'Ghim thuộc phiên bản mới hơn; dữ liệu đang được giữ nguyên.';
function decode(raw){
 let value;try{if(typeof raw==='string'){if(raw.length>MAX_RAW_LENGTH)return {ids:[],readOnly:true,reason:'oversized'};value=JSON.parse(raw);}else value=raw;}catch{return {ids:[],readOnly:false};}
 if(!value||typeof value!=='object'||Array.isArray(value))return {ids:[],readOnly:false};
 if(Object.hasOwn(value,'version')&&Number.isInteger(value.version)&&value.version>1)return {ids:[],readOnly:true,reason:'future'};
 if(!Object.hasOwn(value,'version')||value.version!==1||!Object.hasOwn(value,'ids')||!Array.isArray(value.ids)||value.ids.length>MAX_MAP_PINS*4)return {ids:[],readOnly:false};
 const ids=[];
 for(const id of value.ids){if(known(id)&&!ids.includes(id))ids.push(id);if(ids.length===MAX_MAP_PINS)break;}
 return {ids,readOnly:false};
}
export const normalizeMapPins=raw=>decode(raw).ids;

// Pure capacity policy. The store supplies canonical IDs and the actual visible
// area list; synthetic IDs may exercise the 100/101 limit in this pure helper.
export function toggleMapPinIds(ids,id,visibleIds){
 if(!Array.isArray(ids)||ids.length>MAX_MAP_PINS||ids.some(x=>typeof x!=='string')||new Set(ids).size!==ids.length||typeof id!=='string'||!Array.isArray(visibleIds))throw Error('Danh sách ghim không hợp lệ.');
 const next=[...ids],at=next.indexOf(id);
 if(at!==-1){next.splice(at,1);return {pinned:false,ids:next};}
 if(!visibleIds.includes(id))throw Error('Chỉ ghim địa điểm đang mở.');
 if(next.length>=MAX_MAP_PINS)throw Error('Đã đủ 100 ghim. Hãy bỏ một ghim trước.');
 next.push(id);return {pinned:true,ids:next};
}

export function createMapPinStore({read=pref,write=setPref}={}){
 const key=c=>'map-pins-v1:'+c.id;
 const current=c=>!c?.id?{ids:[],readOnly:false}:decode(read(key(c),null)??read('map-markers-v1:'+c.id,''));
 const requireProfile=c=>{if(!c?.id)throw Error('Hãy chọn nhân vật trước.');const data=current(c);if(data.readOnly)throw Error(blockedMessage(data.reason));return data;};
 const persist=(c,ids)=>{
  const encoded=JSON.stringify({version:1,ids});
  if(encoded.length>MAX_RAW_LENGTH)throw Error('Danh sách ghim quá dài.');
  write(key(c),encoded);
  if(read(key(c),'')!==encoded)throw Error('Chưa lưu được ghim. Hãy kiểm tra bộ nhớ trình duyệt.');
 };
 function snapshot(c){
  const saved=current(c),rows=saved.ids.filter(id=>visible(c,id)).map(id=>({id,name:AREAS[id].name}));
  return {ids:rows.map(row=>row.id),rows,count:saved.ids.length,hiddenCount:saved.ids.length-rows.length,readOnly:saved.readOnly,readOnlyMessage:saved.readOnly?blockedMessage(saved.reason):''};
 }
 return {
  snapshot,
  rows:c=>snapshot(c).rows,
  ids:c=>snapshot(c).ids,
  toggle(c,id){
   const saved=requireProfile(c);if(!known(id))throw Error('Địa điểm không hợp lệ.');
   // Removing an existing pin stays possible after a restore closes its area.
   // Other hidden pins are retained; reading never prunes or rewrites them.
   const result=toggleMapPinIds(saved.ids,id,Object.values(AREAS).filter(a=>areaOpen(c,a)).map(a=>a.id));
   persist(c,result.ids);return {...result,ids:snapshot(c).ids};
  },
  clearHidden(c){
   const saved=requireProfile(c),ids=saved.ids.filter(id=>visible(c,id)),removed=saved.ids.length-ids.length;
   if(removed)persist(c,ids);
   return {removed,ids:[...ids]};
  }
 };
}
export const mapPinStore=createMapPinStore();
export function mapPinButton(id,ids,{readOnly=false,count=ids.length}={}){
 if(!known(id))return '';
 const pinned=ids.includes(id),disabled=readOnly||!pinned&&count>=MAX_MAP_PINS;
 return '<button class="btn secondary wide" data-act="siteMapPin:'+esc(id)+'" data-map-pin="'+esc(id)+'" aria-label="'+esc((pinned?'Bỏ ghim ':'Ghim ')+AREAS[id].name)+'" aria-pressed="'+pinned+'"'+(disabled?' disabled':'')+'>'+ico('pin')+(pinned?'Bỏ ghim':'Ghim địa điểm')+'</button>';
}
export function mapPinsPanel(c,{store=mapPinStore,state=store.snapshot(c)}={}){
 if(!c)return '';
 const busy=!!c.battle||c.journey.farm.active;
 return '<section class="panel spaced" data-map-pins aria-label="Địa điểm đã ghim"><div class="panelhead"><h3>Đã ghim</h3><span>'+state.rows.length+' / '+MAX_MAP_PINS+'</span></div>'+
 (state.rows.length?'<div class="rowbuttons">'+state.rows.map(row=>'<button class="btn secondary" data-act="visit:'+esc(row.id)+'" data-pinned-area="'+esc(row.id)+'"'+(busy?' disabled':'')+'>'+ico('pin')+esc(row.name)+'</button>').join('')+'</div>':'<p class="muted">Ghim địa điểm để quay lại nhanh. Chỉ hiện những nơi đã mở.</p>')+
 (state.hiddenCount?'<p class="muted">'+state.hiddenCount+' ghim tạm ẩn theo tiến trình hiện tại.</p><button class="btn secondary" data-act="siteMapPinsClearHidden">Bỏ ghim địa điểm chưa mở</button>':'')+
 (state.readOnly?'<p class="muted" role="status">'+esc(state.readOnlyMessage)+'</p>':'')+'</section>';
}
