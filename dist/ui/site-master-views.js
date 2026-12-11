import {questGateHintsView} from './quest-gate-hints.js';
import {REALMS,formatN} from '../game/data.js';
import {AREAS,ENEMIES} from '../game/world.js';
import {stats} from '../game/stats.js';
import {ensureMissions} from '../game/missions.js';
import {storyProgress,reconcileStory,claimStoryQuest} from '../game/site-master/story.js';
import {STORY_CHAPTERS,storyChapterComplete,canonicalChapterComplete} from '../game/site-master/chapter-policy.js';
import {CAMPAIGN_QUESTS} from '../game/site-master/campaign-catalog.js';
import {battlePackCap,battleUnlockStatus,unlockBattleTier} from '../game/site-master/battle-unlocks.js';
import {STAT_CATALOG} from '../game/site-master/stat-catalog.js';
import {masterBonuses} from '../game/site-master/stat-runtime.js';
import {questPinStore,questPinButton,questPinsPanel} from './quest-pins.js';
import {mapPinStore} from './map-pins.js';

const esc=value=>String(value).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const button=(act,label,disabled=false)=>'<button class="btn secondary" data-act="'+esc(act)+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
const mark=value=>value?'✓':'○';

export function storyPanel(c,{pinStore=questPinStore}={}){
 if(!c)return '';
 const rows=storyProgress(c),done=rows.filter(q=>q.claimed).length,available=rows.filter(q=>q.unlocked&&!q.claimed);
 const extraMain=CAMPAIGN_QUESTS.filter(q=>q.kind==='main'),mainDone=done+extraMain.filter(q=>c.missions?.campaign?.claimed?.[q.id]).length;
 const canonical=STORY_CHAPTERS.filter(ch=>canonicalChapterComplete(c,ch.realm)).length;
 const retained=STORY_CHAPTERS.filter(ch=>storyChapterComplete(c,ch.realm)&&!canonicalChapterComplete(c,ch.realm)).length;
 const lore=q=>q.desc?'<p class="muted">'+esc(q.desc)+'</p>':'';
 const pinned=pinStore.rows(c),pinIds=pinned.map(q=>q.id);
 const target=q=>q.event==='areaEntered'?'Đến '+AREAS[q.areaId].name:q.event.includes('Defeated')?'Hạ '+ENEMIES[q.targetId].name+' tại '+AREAS[q.areaId].name:'Nhận thưởng mốc hành trình rồi tiếp tục chính tuyến Sơn Hà để kết chương.';
 return questPinsPanel(c,{rows:pinned})+'<section class="panel spaced" aria-label="Hành trình Phàm Giới"><div class="panelhead"><h2>Hành trình Phàm Giới</h2><span>'+mainDone+' / '+(rows.length+extraMain.length)+' nhiệm vụ chính</span></div><p>11 chương nối tiếp những vùng đất trên đường tu tiên. Hoàn tất chính tuyến Sơn Hà của chương để mở chương kế tiếp.</p><p>'+canonical+' / 11 chương đã hoàn tất chính tuyến'+(retained?' · Giữ quyền mở chương đã kiếm ở '+retained+' chương trước đây.':'.')+'</p>'+
 (!c.missions?.story?'<p>Bắt đầu ghi lại hành trình từ khu vực hiện tại.</p>'+button('siteStoryInit','Bắt đầu hành trình'):available.length?available.map(q=>'<article class="panel spaced"><small>'+esc(q.chapter)+'</small><h3>'+esc(q.objective)+'</h3>'+lore(q)+'<p>'+esc(target(q))+'</p><p>'+q.progress+' / '+q.goal+' · Thưởng '+q.rewardStones+' linh thạch</p>'+button('siteStoryClaim:'+q.id,'Nhận thưởng',!q.ready)+' '+questPinButton(q.id,pinIds)+'</article>').join(''):'<p class="muted">'+(canonical===STORY_CHAPTERS.length?'Đã hoàn thành chính tuyến 11 chương.':'Tiếp tục các mục chính tuyến trong Sơn Hà Vạn Tượng và đạt cảnh giới yêu cầu để mở mốc kế tiếp.')+'</p>')+
 (c.missions?.story?questGateHintsView(c,{kind:'story',rows,visibleQuestIds:available.map(q=>q.id)}):'')+
 (done?'<details><summary>Các mốc đã hoàn thành</summary>'+rows.filter(q=>q.claimed).map(q=>'<p>✓ '+esc(q.objective)+'</p>'+lore(q)).join('')+'</details>':'')+'</section>';
}

export function battlePanel(c){
 if(!c)return '';
 const cap=battlePackCap(c),next=battleUnlockStatus(c).find(row=>!row.unlocked&&row.size>cap);
 return '<section class="panel spaced" aria-label="Quy mô chiến trận"><h2>Quy mô chiến trận</h2><p>Có thể chọn tối đa <b>'+cap+' đối thủ</b>, kể cả đơn vị đang chờ triệu hồi.</p>'+
 (next?'<p>Mốc tiếp theo: <b>'+next.size+' đối thủ</b> · '+esc(REALMS[next.realm])+'.</p><ul><li>'+mark(next.requirements.realm)+' Đạt '+esc(REALMS[next.realm])+'</li><li>'+mark(next.requirements.previousVictory)+' Thắng trận có '+next.previous+' đối thủ</li><li>'+mark(next.requirements.chapter)+' Hoàn thành chương truyện trước</li><li>'+mark(next.requirements.power)+' Lực chiến '+formatN(next.currentPower||0)+' / '+formatN(next.requiredPower||0)+'</li></ul>'+button('siteBattleUnlock:'+next.realm,'Mở mốc '+next.size+' đối thủ',!next.ready||!!c.battle||c.journey.farm.active):'<p>Đã mở toàn bộ quy mô chiến trận hiện có.</p>')+
 '<p>'+button('siteStory','Xem hành trình')+'</p></section>';
}

export function siteMasterStats(c){
 if(!c)return '';
 const current=stats(c),bonuses=masterBonuses(c),mainIds=['hp','mana','atk','def','speed','crit'];
 const rows=STAT_CATALOG.map(row=>({...row,value:row.consumer?current[row.consumer]||0:bonuses[row.id]||0}));
 const values=list=>'<dl class="detail-grid">'+list.map(row=>'<div><dt>'+esc(row.nameVi)+'</dt><dd>'+esc(row.unit==='điểm'?formatN(Math.round(row.value)):row.unit.includes('%')?Number((row.value*100).toFixed(2)).toLocaleString('vi-VN')+'%':Number(row.value.toFixed(4)).toLocaleString('vi-VN'))+'</dd></div>').join('')+'</dl>';
 return '<section class="panel spaced"><h2>Thuộc tính</h2>'+values(rows.filter(r=>mainIds.includes(r.id)))+'<details><summary>Chi tiết 300 thuộc tính theo nhóm</summary>'+[...new Set(rows.map(r=>r.group))].map(group=>'<details><summary>'+esc(group)+'</summary>'+values(rows.filter(r=>r.group===group))+'</details>').join('')+'</details></section>';
}

export function siteMasterPanel(c,page){
 if(page==='world'||page==='codex')return storyPanel(c);
 if(page==='combat')return battlePanel(c);
 return '';
}

export function siteMasterDialog(c,options){
 return '<div class="dialoghead"><h2>Hành trình và chiến trận</h2><button data-act="close" class="roundbtn" aria-label="Đóng">×</button></div>'+storyPanel(c,options)+battlePanel(c);
}

// All state changes go through the same slot transaction supplied by the app.
// Rendering any panel is a pure read, including for a legacy character.
export function siteMasterControls(api){
 const {get,show,mutate,refresh,notify}=api;
 const pinStore=api.pinStore||questPinStore,dialog=()=>siteMasterDialog(get(),{pinStore});
 return {async handle(action,id){
  const c=get();if(!c)return false;
  if(action==='siteMapPin'){
   const result=(api.mapPinStore||mapPinStore).toggle(c,id);refresh();
   notify(result.pinned?'Đã ghim địa điểm.':'Đã bỏ ghim địa điểm.');return true;
  }
  if(action==='siteMapPinsClearHidden'){
   const result=(api.mapPinStore||mapPinStore).clearHidden(c);refresh();
   notify(result.removed?'Đã bỏ '+result.removed+' ghim chưa mở.':'Không có ghim chưa mở.');return true;
  }
  if(action==='siteStory'){show(dialog(),'siteStory');return true;}
  if(action==='siteStoryPin'){
   const result=pinStore.toggle(c,id);refresh();
   if(api.isDialogOpen?.())show(dialog(),'siteStory');
   notify(result.pinned?'Đã theo dõi nhiệm vụ.':'Đã bỏ theo dõi nhiệm vụ.');return true;
  }
  if(action==='siteStoryInit'){
   await mutate((v,t)=>{ensureMissions(v,t);reconcileStory(v,t);});
   refresh();show(dialog(),'siteStory');return true;
  }
  if(action==='siteStoryClaim'){
   let receipt;await mutate((v,t)=>{receipt=claimStoryQuest(v,id,t);});
   refresh();show(dialog(),'siteStory');notify(receipt?.message||'Mốc này đã được nhận thưởng.');return true;
  }
  if(action==='siteBattleUnlock'){
   const realm=Number(id);if(!/^\d{1,2}$/.test(String(id)))throw Error('Mốc chiến trận không hợp lệ.');
   let unlocked;await mutate(v=>{unlocked=unlockBattleTier(v,realm);});
   refresh();show(dialog(),'siteStory');notify(unlocked?'Đã mở quy mô chiến trận mới.':'Mốc chiến trận đã được mở.');return true;
  }
  return false;
 }};
}
