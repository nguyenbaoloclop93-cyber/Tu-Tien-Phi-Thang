import {AREAS,ENEMIES} from '../game/world.js';
import {GOODS} from '../game/items.js';
import {STAGES,REALMS,formatN,fmt} from '../game/data.js';
import {stats,power} from '../game/stats.js';
import {statDetails} from '../game/master/modifiers.js';
import {shadowPower} from '../game/master/power.js';
import {masterOps,configureMasterOps,runQuickUpgrade,executeMasterAction} from '../game/master/actions.js';
import {CULTIVATION_PILLS,cultivationPillFrame,cultivationPillGradeCount,previewCultivationPill,useCultivationPill,configureCultivationPillAuto} from '../game/master/pills.js';
import {QLABEL} from '../game/trades/state.js';
import {storyProgress,storyNpcProgress} from '../game/master/story.js';
import {battlePackCap,battleUnlockStatus} from '../game/encounters.js';
import {ico} from './icons.js';
import {renderNpcArt} from './npc-art.js';
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const button=(act,label,disabled=false)=>'<button class="btn secondary" data-act="'+esc(act)+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const qualities=QLABEL;
const groups=new Set(['equipment','forge','companions','systems','dao','cultivate']);
export function masterHeader(c,page){
 if(!c||['settings','log','realms'].includes(page))return '';
 const s=stats(c),group=groups.has(page)?page:'all',state=masterOps(c);
 return '<section class="master-bar" aria-label="Sức mạnh và nâng cấp"><div><small>Lực chiến</small><strong>'+formatN(power(s))+'</strong><span>'+REALMS[STAGES[c.stage].realm]+'</span></div><div class="master-bar-actions">'+
  '<button class="btn primary" data-act="masterQuick:'+group+'" '+(c.battle?'disabled':'')+'>'+ico('sparkle',17)+'Tăng lực chiến</button>'+button('masterConfig','Ngân sách')+'</div></section>'+
  (state.lastRun?'<p class="master-result" role="status">Lượt gần nhất: '+state.lastRun.attempts+' bước · '+formatN(state.lastRun.spent)+' linh thạch · +'+formatN(state.lastRun.deltaPower)+' LC. '+esc(state.lastRun.reason)+'</p>':'');
}
function storyPanel(c){
 const rows=storyProgress(c),npcs=storyNpcProgress(c),main=rows.filter(q=>q.kind==='main'),side=rows.filter(q=>q.kind==='side');
 const available=rows.filter(q=>q.unlocked&&!q.claimed),mainOpen=available.filter(q=>q.kind==='main'),sideOpen=available.filter(q=>q.kind==='side'&&q.areaId===c.journey.area);
 const area=AREAS[c.journey.area]?.name||'vùng hiện tại',localNpcs=npcs.filter(n=>n.areaId===c.journey.area&&n.legacyMinStage<=c.stage);
 const questCard=q=>{
  const local=q.areaId===c.journey.area&&!c.battle&&!c.journey.farm.active;
  let action=button('masterStory:'+q.id,q.chapterEnding?'Kết chương và nhận thưởng':q.rewardStones?'Nhận thưởng':'Ghi nhận',!q.ready),hint='';
  if(!q.ready&&['enemyDefeated','bossDefeated'].includes(q.event))hint='<p>Đối thủ: '+esc(ENEMIES[q.targetId]?.name||q.targetId)+'</p>';
  if(!q.ready&&q.event==='npcTalked'){
   const npc=npcs.find(n=>n.id===q.targetId);
   action=button('masterNpc:'+q.targetId,'Trò chuyện với '+esc(npc?.name||'người dẫn đường'),!npc?.available);
  }else if(!q.ready&&q.event==='itemDelivered'){
   const name=GOODS[q.targetId]?.name||q.targetId,owned=c.inventory[q.targetId]||0;
   hint='<p>Cần giao '+q.goal+' '+esc(name)+' · Trong túi: '+owned+'. Vật phẩm khóa, yêu thích hoặc được bảo vệ sẽ được giữ lại.</p>';
   action=button('masterDeliver:'+q.id,'Giao '+q.goal+' '+esc(name),!local||owned<q.goal);
  }
  return '<article class="master-story"><small>'+esc(q.chapter)+' · '+esc(AREAS[q.areaId]?.name||q.areaId)+'</small><h3>'+esc(q.objective)+'</h3>'+
   (q.description?'<p>'+esc(q.description)+'</p>':'')+'<p>'+q.progress+' / '+q.goal+(q.rewardStones?' · Thưởng '+q.rewardStones+' linh thạch':' · Ghi nhận lời thoại')+'</p>'+hint+action+'</article>';
 };
 const sideSorted=[...sideOpen].sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(b.progress>0)-Number(a.progress>0));
 const fold=(items,render,label,limit)=>items.slice(0,limit).map(render).join('')+(items.length>limit?'<details><summary>'+label+' ('+(items.length-limit)+')</summary>'+items.slice(limit).map(render).join('')+'</details>':'');
 const npcCard=n=>{
  const portrait=renderNpcArt(n.id),heading='<small>'+esc(n.role)+'</small><h3>'+esc(n.name)+'</h3>';
  return '<article class="master-story">'+(portrait?'<div class="comp-top">'+portrait+'<div>'+heading+'</div></div>':heading)+'<p>'+esc(n.description||'')+'</p>'+button('masterNpc:'+n.id,n.met?'Trò chuyện lại':'Trò chuyện',!n.available)+'</article>';
 };
 const history=rows.filter(q=>q.claimed);
 const historyGroups=Array.from({length:11},(_,realm)=>history.filter(q=>q.realm===realm)).filter(group=>group.length);
 return '<section class="panel spaced"><div class="panelhead"><h2>Hành trình Phàm Giới</h2><span>'+main.filter(q=>q.claimed).length+' / '+main.length+' chính · '+side.filter(q=>q.claimed).length+' / '+side.length+' phụ</span></div>'+
 '<p>11 chương nối tiếp các vùng đã mở. Hoàn thành mục tiêu rồi nhận thưởng để sang mốc tiếp theo.</p><h3>Tuyến chính</h3>'+
 (mainOpen.length?mainOpen.map(questCard).join(''):'<p class="muted">Đạt cảnh giới kế tiếp để tiếp tục hành trình.</p>')+
 '<h3>Nhiệm vụ phụ · '+esc(area)+'</h3>'+(sideSorted.length?fold(sideSorted,questCard,'Xem thêm nhiệm vụ phụ',4):'<p class="muted">Tiếp tục tuyến chính để gặp những lời nhờ cậy mới tại đây.</p>')+
 '<details><summary>Nhật ký đã hoàn thành</summary>'+historyGroups.map(group=>'<details><summary>'+esc(group[0].chapter)+' ('+group.length+')</summary>'+group.map(q=>'<p>'+ico('check',15)+esc(q.objective)+'</p>').join('')+'</details>').join('')+'</details></section>'+
 '<section class="panel spaced"><div class="panelhead"><h2>Nhân vật · '+esc(area)+'</h2><span>Đã gặp '+npcs.filter(n=>n.met).length+' / '+npcs.length+'</span></div>'+
 fold(localNpcs,npcCard,'Xem thêm nhân vật',4)+
 '<details><summary>Đồ giám nhân vật đã gặp</summary>'+npcs.filter(n=>n.met).map(n=>'<p><b>'+esc(n.name)+'</b> · '+esc(AREAS[n.areaId]?.name||n.areaId)+' '+button('masterNpc:'+n.id,'Xem lời thoại')+'</p>').join('')+'</details></section>';
}
function battlePanel(c){
 const rows=battleUnlockStatus(c).filter(r=>!r.unlocked&&r.size>battlePackCap(c));
 const next=rows[0];
 return '<section class="panel spaced"><h2>Quy mô chiến trận</h2><p>Có thể chọn tối đa <b>'+battlePackCap(c)+' đối thủ</b> trong một trận, kể cả đơn vị chờ triệu hồi.</p>'+
 (next?'<p>Mốc tiếp theo: '+next.size+' đối thủ · '+esc(REALMS[next.realm])+'.</p><ul><li>'+(next.requirements.realm?'✓':'○')+' Đạt cảnh giới yêu cầu</li><li>'+(next.requirements.previousVictory?'✓':'○')+' Thắng trận ở quy mô trước</li><li>'+(next.requirements.chapter?'✓':'○')+' Hoàn thành chương truyện trước</li></ul>'+button('masterUnlock:'+next.realm,'Mở mốc '+next.size+' đối thủ',!next.ready||!!c.battle||c.journey.farm.active):'<p>Đã đạt mốc chiến trận hiện có.</p>')+'</section>';
}
function pillsPanel(c){
 const realm=STAGES[c.stage].realm,s=c.cultivationPills,frame=cultivationPillFrame(c);
 const pills=CULTIVATION_PILLS.filter(p=>p.realm===realm);
 return '<section class="panel spaced"><div class="panelhead"><h2>Đan Các</h2><span>Đan độc '+c.trades.poison+' / 100</span></div><p>Chọn linh đan cùng đại cảnh giới. Mỗi cấp dùng tối đa 5 đan tăng tu vi; đan tốc độ và bạo kích có hiệu lực theo thời gian tu luyện.</p>'+
 '<p>Tốc độ thêm '+fmt(frame.rateBps/100)+'% · Bạo kích '+fmt(frame.critChanceBps/100)+'% · Hệ số ×'+fmt(frame.critMultBps/10000)+'.</p>'+
 (s?.rateBuff||s?.critBuff?'<p>Hiệu lực còn: '+[s.rateBuff,s.critBuff].filter(Boolean).map(b=>Math.ceil(b.durationRemainingMs/60000)+' phút').join(' · ')+'. Tạm dừng khi nghỉ tu luyện.</p>':'')+
 '<div class="master-pills">'+pills.map(p=>'<article class="master-story"><h3>'+esc(p.name)+'</h3><p>'+esc({fixed_exp:'Tăng tu vi tức thời',time_rate:'Tăng tốc độ tu luyện',crit_rate:'Tăng bạo kích tu vi'}[p.effectType])+'</p>'+
 qualities.map((name,grade)=>{const count=cultivationPillGradeCount(c,p.id,grade);if(!count)return '';const q=previewCultivationPill(c,p.id,grade);return '<div class="master-pill-row"><span>'+name+' ×'+count+'</span>'+button('masterPill:'+p.id+':'+grade,'Dùng',!q.ok)+(q.ok?'':'<small>'+esc(q.message)+'</small>')+'</div>';}).join('')+
 (!c.inventory[p.id]?'<small>Chưa có. Học và chế tạo tại Bách Nghệ.</small>':'')+'</article>').join('')+'</div>'+
 (!realm?'<p>Đan Các mở từ Luyện Thể.</p>':'')+
 '<form id="masterPillAuto"><label class="switchline">Tự dùng linh đan<input name="enabled" type="checkbox" '+(s?.auto.enabled?'checked':'')+'></label><label class="switchline">Cho phép dùng Cực phẩm, Hoàn mỹ<input name="allowRare" type="checkbox" '+(s?.auto.allowRare?'checked':'')+'></label><label>Giữ lại mỗi loại và phẩm chất<input name="reserve" type="number" min="0" max="999999999" value="'+(s?.auto.reserves?.[pills[0]?.id+':0']||0)+'" required></label><button class="btn secondary" type="submit">Lưu tự dùng đan</button></form></section>';
}
export function masterPanel(c,page){
 if(!c)return '';
 if(page==='cultivate')return pillsPanel(c);
 if(page==='world'||page==='codex')return storyPanel(c);
 if(page==='combat')return battlePanel(c);
 if(page==='character')return '<section class="panel spaced"><h2>Đánh giá sức mạnh</h2><p>Diễn võ dùng bản sao nhân vật, giữ nguyên tài nguyên và kết quả chiến đấu của bạn.</p>'+button('masterPower','Chạy diễn võ')+button('masterStats','Xem chỉ số đang hoạt động')+'</section>';
 return '';
}
function configDialog(c){
 const s=masterOps(c),f=(name,label,value,max)=>'<label>'+label+'<input type="number" name="'+name+'" min="0" max="'+max+'" value="'+value+'" required></label>';
 return '<div class="dialoghead"><h2>Nâng cấp theo ngân sách</h2>'+button('close','Đóng')+'</div><p>Nâng nhanh chọn thao tác chắc chắn tăng lực chiến, ưu tiên mức tăng theo giá linh thạch và nguyên liệu tham chiếu.</p><form id="masterConfigForm">'+
 f('maxSpend','Linh thạch tối đa mỗi lượt / mỗi lần bật AUTO',s.settings.maxSpend,999999999)+f('stoneReserve','Linh thạch giữ lại',s.settings.stoneReserve,999999999)+f('itemReserve','Số nguyên liệu mỗi loại giữ lại',s.settings.itemReserve,999999999)+f('maxSteps','Số bước tối đa mỗi lượt (1–100)',s.settings.maxSteps,100)+
 '<label class="switchline">Tự nâng mỗi 30 giây<input type="checkbox" name="enabled" '+(s.auto.enabled?'checked':'')+'></label><p>Đã dùng trong đợt AUTO: '+formatN(s.auto.spent)+' linh thạch. Lưu thiết lập sẽ bắt đầu đợt ngân sách mới.</p><button class="btn primary" type="submit">Lưu thiết lập</button></form>';
}
export function masterControls({get,mutate,refresh,show,close,notify,enqueue}){
 const execute=async r=>{const revision=masterOps(get()).revision,transactionId=crypto.randomUUID();const result=await mutate((c,t)=>executeMasterAction(c,r,{transactionId,expectedRevision:revision,mode:'manual',budget:c.stones,now:t}));if(!result.ok)throw Error(result.message);return result;};
 return {
 async handle(command){
  if(!command.startsWith('master'))return false;
  const c=get();if(!c)throw Error('Hãy chọn nhân vật trước.');
  const [name,...tail]=command.split(':'),id=tail.join(':');
  if(name==='masterEnemy'){const unit=c.battle?.squad?.[Number(id)];if(!unit)throw Error('Trận đấu đã kết thúc.');show('<div class="dialoghead"><h2>'+esc(ENEMIES[unit.id].name)+'</h2>'+button('close','Đóng')+'</div><p>HP '+unit.actor.hp+' / '+unit.actor.s.hp+' · MP '+unit.actor.mp+'</p><p>Công '+unit.actor.s.atk+' · Thủ '+unit.actor.s.def+' · Tốc độ '+unit.actor.s.speed+'</p>','masterEnemy');return true;}
  if(name==='masterConfig'){show(configDialog(c),'masterConfig');return true;}
  if(name==='masterQuick'){
   const transactionId=crypto.randomUUID(),expectedRevision=masterOps(c).revision;
   const result=await mutate((v,t)=>runQuickUpgrade(v,{transactionId,expectedRevision,group:id,now:t}));
   notify(result.attempts?'Đã nâng '+result.attempts+' bước · +'+result.deltaPower+' lực chiến · '+result.spent+' linh thạch.':result.reason);
  }else if(name==='masterStory'){await execute({actionId:'story.claim',targetId:id});notify('Đã ghi nhận mốc truyện và thưởng.');}
  else if(name==='masterNpc'){
   const npc=storyNpcProgress(c).find(n=>n.id===id);
   if(!npc||!npc.available&&!npc.met)throw Error('Hãy đến đúng vùng để gặp nhân vật này.');
   const related=storyProgress(c).filter(q=>q.event==='npcTalked'&&q.targetId===id);
   const pending=related.filter(q=>q.unlocked&&!q.claimed&&!q.ready);
   const past=related.filter(q=>(q.claimed||q.progress>=q.goal)&&npc.questDialogue?.[q.id]);
   const lines=[...npc.dialogue,...pending.flatMap(q=>npc.questDialogue?.[q.id]||[])];
   show('<div class="dialoghead"><h2>'+esc(npc.name)+'</h2>'+button('close','Đóng')+'</div><p>'+esc(npc.role)+'</p>'+
    lines.map(line=>'<p>'+esc(line)+'</p>').join('')+
    (past.length?'<details><summary>Lời thoại đã qua</summary>'+past.map(q=>'<h3>'+esc(q.objective)+'</h3>'+npc.questDialogue[q.id].map(line=>'<p>'+esc(line)+'</p>').join('')).join('')+'</details>':'')+
    (npc.available?button('masterTalk:'+id,'Tiếp tục')+button('masterTalk:'+id,'Bỏ qua lời thoại'):'<p>Trở lại '+esc(AREAS[npc.areaId]?.name||npc.areaId)+' để tiếp tục nhiệm vụ cùng nhân vật này.</p>'),'masterNpc');
   return true;
  }else if(name==='masterTalk'){
   await execute({actionId:'story.talk',targetId:id});close();notify('Đã ghi lại cuộc gặp.');
  }else if(name==='masterDeliver'){
   await execute({actionId:'story.deliver',targetId:id});notify('Đã giao vật phẩm. Bạn có thể nhận thưởng nhiệm vụ.');
  }
  else if(name==='masterUnlock'){await execute({actionId:'battle.unlock',targetId:id});notify('Đã mở quy mô chiến trận mới.');}
  else if(name==='masterPill'){
   const grade=Number(tail.pop()),pillId=tail.join(':'),revision=c.cultivationPills?.revision||0,transactionId=crypto.randomUUID();
   const r=await mutate(v=>useCultivationPill(v,pillId,grade,{transactionId,expectedRevision:revision}));if(!r.ok)throw Error(r.message);notify('Đã dùng linh đan.');
  }else if(name==='masterStats'){
   const rows=statDetails(stats(c)).filter(x=>x.value!==null);
   show('<div class="dialoghead"><h2>Thuộc tính đang hoạt động</h2>'+button('close','Đóng')+'</div><dl class="details">'+rows.map(x=>'<div><dt>'+esc(x.nameVi)+'</dt><dd>'+fmt(x.status==='derived_consumer'&&x.unit.includes('%')?x.value*100:x.value)+' '+esc(x.unit)+'</dd></div>').join('')+'</dl>','masterStats');
  }else if(name==='masterPower'){
   notify('Đang chạy diễn võ…');await new Promise(resolve=>setTimeout(resolve,0));
   const r=shadowPower(c),temp=shadowPower(c,{includeTemporary:true});
   show('<div class="dialoghead"><h2>Kết quả diễn võ</h2>'+button('close','Đóng')+'</div><p>Điểm tham chiếu '+formatN(r.score||0)+(r.lowerBound?' trở lên':'')+' · Có buff '+formatN(temp.score||0)+'.</p><p>DPS '+fmt(r.dps)+' · Sức chịu đựng '+fmt(r.ehp)+'.</p><p>Đây là kết quả trong các trận mô phỏng chuẩn. '+(r.lowerBound?'Nhân vật hoặc mẫu hiệu chỉnh còn sống khi hết cửa sổ đo; chưa xác định được giới hạn sức chịu đựng.':'')+'</p>','masterPower');
  }
  refresh();return true;
 },
 submit(form){
  if(!['masterConfigForm','masterPillAuto'].includes(form.id))return false;
  if(!form.reportValidity())return true;
  const d=new FormData(form),id=form.id;
  enqueue(async()=>{await mutate(c=>{
   if(id==='masterConfigForm')configureMasterOps(c,{maxSpend:String(d.get('maxSpend')),stoneReserve:String(d.get('stoneReserve')),itemReserve:Number(d.get('itemReserve')),maxSteps:Number(d.get('maxSteps'))},d.has('enabled'));
   else {const reserve=Number(d.get('reserve')),reserves=Object.fromEntries(CULTIVATION_PILLS.flatMap(p=>qualities.map((_,q)=>[p.id+':'+q,reserve])));const r=configureCultivationPillAuto(c,{enabled:d.has('enabled'),allowRare:d.has('allowRare'),reserves});if(!r.ok)throw Error(r.message);}
  });if(id==='masterConfigForm')close();refresh();notify('Đã lưu thiết lập.');});return true;
 }
 };
}
