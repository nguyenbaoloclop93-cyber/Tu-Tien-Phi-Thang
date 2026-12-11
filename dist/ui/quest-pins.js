// R4-12-18: account/character-scoped presentation preferences, never a save field.
import {pref,setPref} from '../game/storage.js';
import {STORY_QUESTS,storyProgress} from '../game/site-master/story.js';
import {campaignProgress} from '../game/site-master/campaign.js';
import {CAMPAIGN_BY_ID} from '../game/site-master/campaign-catalog.js';
import {ico} from './icons.js';

export const MAX_QUEST_PINS=3;
const storyIds=new Set(STORY_QUESTS.map(q=>q.id));
const own=(o,id)=>typeof id==='string'&&Object.hasOwn(o,id);
const known=id=>storyIds.has(id)||own(CAMPAIGN_BY_ID,id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function normalizeQuestPins(raw){
 let value;try{value=typeof raw==='string'&&raw.length<=4096?JSON.parse(raw):raw;}catch{return [];}
 if(!value||value.version!==1||!Array.isArray(value.ids))return [];
 const ids=[];
 for(const id of value.ids){if(typeof id==='string'&&known(id)&&!ids.includes(id))ids.push(id);if(ids.length===MAX_QUEST_PINS)break;}
 return ids;
}
// Resolve at most three stored IDs through the existing progress owners.
// A render never initializes a mission, changes a receipt or awards a reward.
export function questPinRows(c,ids){
 if(!c)return [];
 const story=c.missions?.story&&ids.some(id=>storyIds.has(id))?storyProgress(c):[];
 const groups=new Map();
 return ids.flatMap(id=>{
  let q=story.find(row=>row.id===id),kind='story';
  if(!q&&c.missions?.campaign&&own(CAMPAIGN_BY_ID,id)){
   const spec=CAMPAIGN_BY_ID[id],key=spec.kind+':'+spec.realm;kind=spec.kind;
   if(!groups.has(key))groups.set(key,campaignProgress(c,{kind:spec.kind,realm:spec.realm}));
   q=groups.get(key).find(row=>row.id===id);
  }
  return q&&(q.unlocked||q.claimed)?[{id:q.id,kind,name:q.objective||q.nameVi,progress:q.progress,goal:q.goal,claimed:q.claimed,ready:q.ready,unlocked:q.unlocked}]:[];
 });
}
export function createQuestPinStore({read=pref,write=setPref}={}){
 const key=c=>'quest-pins-v1:'+c.id;
 const rows=c=>!c?.id?[]:questPinRows(c,normalizeQuestPins(read(key(c),'')));
 return {
  rows,
  ids:c=>rows(c).map(q=>q.id),
  toggle(c,id){
   if(!c?.id)throw Error('Hãy chọn nhân vật trước.');
   const ids=rows(c).map(q=>q.id),at=ids.indexOf(id),pinned=at===-1;
   if(pinned){
    const q=questPinRows(c,[id])[0];
    if(!q||q.claimed)throw Error('Chỉ theo dõi nhiệm vụ đang mở.');
    if(ids.length>=MAX_QUEST_PINS)throw Error('Đang theo dõi đủ 3 nhiệm vụ. Hãy bỏ theo dõi một mục trước.');
    ids.push(id);
   }else ids.splice(at,1);
   write(key(c),JSON.stringify({version:1,ids}));
   if(JSON.stringify(rows(c).map(q=>q.id))!==JSON.stringify(ids))throw Error('Chưa lưu được tùy chọn theo dõi. Hãy kiểm tra bộ nhớ trình duyệt.');
   return {pinned,ids:[...ids]};
  }
 };
}
export const questPinStore=createQuestPinStore();
export function questPinButton(id,ids,action='siteStoryPin'){
 const pinned=ids.includes(id),disabled=!pinned&&ids.length>=MAX_QUEST_PINS;
 return '<button class="btn secondary" data-act="'+esc(action+':'+id)+'" data-quest-pin="'+esc(id)+'" aria-pressed="'+pinned+'"'+(disabled?' disabled':'')+'>'+ico('pin')+(pinned?'Bỏ theo dõi':'Theo dõi')+'</button>';
}
export function questPinsPanel(c,{store=questPinStore,rows=store.rows(c)}={}){
 const ids=rows.map(q=>q.id);
 return '<section class="panel spaced" data-quest-pins aria-label="Nhiệm vụ đang theo dõi"><div class="panelhead"><h3>Đang theo dõi</h3><span>'+rows.length+' / '+MAX_QUEST_PINS+'</span></div>'+
 (rows.length?rows.map(q=>'<div class="sys-row" data-pinned-quest="'+esc(q.id)+'"><div><b>'+esc(q.name)+'</b><small>'+esc(q.claimed?'Đã hoàn tất':q.progress+' / '+q.goal+(q.ready?' · Có thể hoàn tất':''))+'</small></div>'+questPinButton(q.id,ids)+'</div>').join(''):'<p class="muted">Chọn Theo dõi ở nhiệm vụ đang mở để giữ tối đa 3 mục tiêu tại đây.</p>')+'</section>';
}
