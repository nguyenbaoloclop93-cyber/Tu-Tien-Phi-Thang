import {huntModes} from '../game/hunt.js';
import {battlePackCap,priorities} from '../game/encounters.js';
import {playbackRate,playbackOptions} from '../game/turns.js';
import {bagDefaults,bagRows,sellLots,markItem,favorite,protectedStack} from '../game/bag.js';
import {GOODS,GEAR,SLOTS,RARITIES} from '../game/items.js';
import {AREAS,ENEMIES} from '../game/world.js';
import {BALANCE,STRATEGIES,skillList,claim,log} from '../game/adventure.js';
import {visit,startFarm,stopFarm,consume,setBattlePaused,setBattleControl,queueBattleAction} from '../game/combat.js';
import {setCombatDifficulty} from '../game/monster-profiles.js';
import {bagQuote,claimPendingLoot,enrollBag,expandBag,enrollmentCapacity,MAX_BAG_SPACE} from '../game/bag-space.js';
import {formatN} from '../game/data.js';
import {findGear,cleanGear,salvageYield,saleValue,shopPrice,buy,dispose,sellStack,quickEquip,equip,unequipSlot,unequipAll,enhance} from '../game/equipment.js';
import {trackMission} from '../game/missions.js';
import {normalizeVitals} from '../game/stats.js';
import {preservedSlots,setPref} from '../game/storage.js';
import {esc,action,details,dialogHead} from './views.js';
import {changesView,itemDialog,slotPickDialog,upgradeDialog,tacticDialog,farmDialog,bagRecords} from './adventure-views.js';
const btn=(name)=>'<button type="submit" class="btn primary">'+name+'</button>';
const num=(d,k,lo,hi)=>{const n=Number(d.get(k));if(!Number.isInteger(n)||n<lo||n>hi)throw Error('Giá trị '+k+' nằm ngoài giới hạn.');return n};
export function adventureControls(api){
 const {ctx,get,show,close,mutate,render,refresh,go,notify,download}=api;let pending=null,replay=null,playback=null, replayIndex=0;
 function prepare(name,html,extra={}){pending={id:crypto.randomUUID(),name,slot:get()?.id,...extra};show(html,name)}
 function stopReplay(){if(playback)clearInterval(playback);playback=null}
 function runReplay(reset=true){stopReplay();if(!replay?.lines.length)return;if(reset)replayIndex=0;let index=replayIndex;const pane=document.querySelector('#replayframe');if(!pane)return;
  const paint=()=>{if(!pane.isConnected||!pane.closest('dialog').open){stopReplay();return}if(index>=replay.lines.length){stopReplay();return}const l=replay.lines[index++];replayIndex=index;pane.textContent=l.text;const info=document.querySelector('#replaytime');if(info)info.textContent=(l.ms/1000).toFixed(1)+' giây · '+index+' / '+replay.lines.length;if(index>=replay.lines.length)stopReplay()};paint();if(index<replay.lines.length)playback=setInterval(paint,Math.max(100,1000/playbackRate(get(),ctx.speed)))
 }
 const actionWithReceipt=async(p,fn)=>{if(!p||p.slot!==get()?.id)throw Error('Hãy mở lại cửa sổ xác nhận.');return mutate((c,t)=>{const j=c.journey;j.receipts??=[];if(j.receipts.includes(p.id))return;const v=fn(c,t);j.receipts.push(p.id);if(j.receipts.length>32)j.receipts.shift();normalizeVitals(c);return v})};
 function bulk(c,ids,mode){const entries=[];const rows=new Map(bagRows(c).map(x=>[x.key,x]));for(const key of ids){const row=rows.get(key);if(!row)continue;const {id}=row;const g=findGear(c,id),m=GOODS[id];
  if(g&&cleanGear(c,g))entries.push({id,name:GEAR[g.base].name,n:1,gear:true,amount:mode==='sell'?saleValue(g):salvageYield(g)});
  else if(mode==='sell'&&m&&!protectedStack(c,id))entries.push({id,grade:row.grade,mark:row.mark??null,name:m.name+(row.grade>=0?' · ★ '+row.grade:'')+(row.mark!=null?' · Đan văn '+row.mark:''),n:row.n,gear:false,amount:m.price*row.n})
 }if(!entries.length)throw Error('Hãy chọn ít nhất một vật phẩm đủ điều kiện.');const title=mode==='sell'?'Xác nhận bán':'Xác nhận phân giải';
 prepare('bulk',dialogHead(title,'Trang bị đang mặc, đã khóa và vật phẩm được bảo vệ được giữ lại.')+'<form id="bulkform">'+details(entries.map(x=>[esc(x.name)+' ×'+x.n,'+'+x.amount]))+'<p>Nhận '+entries.reduce((sum,x)=>sum+BigInt(x.amount),0n)+' '+(mode==='sell'?'linh thạch':'Cường Hóa Thạch')+'.</p>'+btn(title)+'</form>',{entries,mode})
 }
 function quantities(c,id,mode){const m=GOODS[id]||GEAR[id];if(!m)throw Error('Vật phẩm không tồn tại.');const max=mode==='buy'?99:(c.inventory[id]||0);if(max<=0)throw Error('Vật phẩm đã hết.');const price=mode==='buy'?shopPrice(id):m.price;
 prepare('quantity',dialogHead(mode==='buy'?'Mua '+esc(m.name):'Bán '+esc(m.name),m.desc)+'<form id="quantityform"><label>Số lượng<input name="count" type="number" min="1" max="'+max+'" value="1" required></label><p>Đơn giá '+price+' linh thạch · Hiện có '+c.stones+' linh thạch.</p><p id="orderTotal">Tổng cộng '+price+' linh thạch</p>'+btn(mode==='buy'?'Xác nhận mua':'Xác nhận bán')+'</form>',{item:id,mode,price,max})
 }
 async function handle(a,id){const c=get();if(a==='changes'){show(dialogHead('Nhật ký cập nhật')+changesView(),'changes');return true}
 if(a==='open-field'){go('combat');return true}
 if(!c)return false;
 if(a==='visit'){await mutate((v,t)=>visit(v,id,t));ctx.enemy=null;go('combat');return true}
 if(a==='replay'){replay=structuredClone(c.journey.lastFight);if(!replay)throw Error('Chưa có trận đã kết thúc.');show(dialogHead('Xem lại trận đấu',ENEMIES[replay.id].name)+'<div id="replayframe" class="replayframe"></div><p class="btrack" id="replaytime"></p><div class="replaytools"><label>Tốc độ hiển thị <select id="replayrate">'+playbackOptions(c,ctx.speed)+'</select></label>'+action('playReplay','Phát lại','play')+'</div>','replay');runReplay();return true}
 if(a==='pauseFeed'){ctx.paused=!ctx.paused;refresh();return true}
 if(a==='pauseBattle'||a==='resumeBattle'){
  const receipt=c.battle?.receipt;
  await mutate(v=>setBattlePaused(v,receipt,a==='pauseBattle'));
  refresh();return true;
 }
 if(a==='battleControl'||a==='battleAction'){
  const receipt=c.battle?.receipt;
  if(a==='battleControl')await mutate(v=>setBattleControl(v,receipt,id==='manual'));
  else await mutate(v=>queueBattleAction(v,receipt,id));
  refresh();return true;
 }
 if(a==='playReplay'){runReplay();return true}
 if(a==='tactics'){prepare('tactics',tacticDialog(c));return true}if(a==='farmConfig'){prepare('farmConfig',farmDialog(c));return true}
 if(a==='farmStart'){await mutate(startFarm);refresh();return true}if(a==='farmStop'){await mutate((v,t)=>stopFarm(v,'Người chơi dừng phiên săn',t));refresh();return true}
 if(a==='claim'){await mutate((v,t)=>claim(v,id,t));refresh();notify('Đã nhận thưởng thành tựu.');return true}
 if(a==='bagEnroll'){
  const initial=enrollmentCapacity(c,BALANCE.gearLimit);
  if(initial>MAX_BAG_SPACE)throw Error('Hành trang hiện cần hơn 2.000 ô theo cách đếm mới. Hãy dọn bớt trước khi mở túi.');
  prepare('bagEnroll',dialogHead('Mở túi mở rộng','Cấp Tụ Linh Túi sẽ có '+formatN(initial)+' ô ban đầu để giữ vật phẩm và chỗ trang bị hiện có.')+
   '<form id="bagenrollform">'+btn('Xác nhận mở túi')+'</form>');
  return true;
 }
 if(a==='bagExpand'){
  const q=bagQuote(c,id);
  if(!q)throw Error('Dung lượng đã đạt giới hạn hoặc gói không còn khả dụng.');
  const remaining=BigInt(c.stones)-q.cost;
  prepare('bagExpand',dialogHead('Mở rộng hành trang')+details([
   ['Dung lượng',formatN(q.from)+' → '+formatN(q.to)+' ô'],['Giá',formatN(q.cost)+' linh thạch'],
   ['Số dư hiện tại',formatN(c.stones)],['Số dư sau giao dịch',remaining>=0n?formatN(remaining):'Chưa đủ linh thạch'],
   ['Ô còn mở được',formatN(MAX_BAG_SPACE-q.to)]
  ])+'<form id="bagexpandform"><button type="submit" class="btn primary" '+(remaining<0n?'disabled':'')+'>Xác nhận mua</button></form>',{request:id,key:q.key});
  return true;
 }
 if(a==='bagClaim'||a==='bagClaimDeferred'){
  await mutate(c=>claimPendingLoot(c,Number(id),a==='bagClaimDeferred'));refresh();notify('Đã chuyển chiến lợi phẩm vào túi.');return true;
 }
 if(a==='bagPrev'||a==='bagNext'){ctx.bagPage=Math.max(1,(ctx.bagPage||1)+(a==='bagNext'?1:-1));refresh();return true}
 if(a==='bagReset'){Object.assign(ctx,bagDefaults,{bagPage:1});ctx.selected.clear();remember();render();return true}
 if(a==='bagLock'||a==='bagFavorite'){const ids=[...new Set([...ctx.selected].map(k=>k.split('@')[0]))];await mutate(v=>{for(const key of ids)markItem(v,key,a==='bagLock'?'locked':'favorite',true)});refresh();return true}
 if(a==='bagStar'||a==='bagPin'){await mutate(v=>markItem(v,id,a==='bagStar'?'favorite':'pin',a==='bagStar'?!favorite(v,id):!v.journey.bagPins?.[id]));show(itemDialog(get(),id),'item');refresh();return true}
 if(a==='item'){show(itemDialog(c,id),'item');return true}
 if(a==='use'){await mutate((v,t)=>consume(v,id,t));close();refresh();notify('Đã sử dụng '+GOODS[id].name+'.');return true}
 if(a==='equipGroup'){ctx.equipGroup=id||'all';refresh();return true}
 if(a==='slotPick'){show(slotPickDialog(c,id),'slotPick');return true}
 if(a==='equipSlot'){const [uid,slotKey]=id.split(':');await mutate(v=>{equip(v,uid,false,slotKey);normalizeVitals(v)});close();refresh();return true}
 if(a==='unequipSlot'){await mutate(v=>{unequipSlot(v,id);normalizeVitals(v)});close();refresh();return true}
 if(a==='unequipAll'){await mutate(v=>{unequipAll(v);normalizeVitals(v)});refresh();return true}
 if(a==='equip'||a==='unequip'){await mutate(v=>{equip(v,id,a==='unequip');normalizeVitals(v)});close();refresh();return true}
 if(a==='lock'){await mutate(v=>{const g=findGear(v,id);if(g)g.locked=!g.locked;else if(Object.hasOwn(GOODS,id))v.journey.locked[id]=!v.journey.locked[id]});refresh();show(itemDialog(get(),id),'item');return true}
 if(a==='openForge'){ctx.forgeGear=id;close();go('forge');return true}
 if(a==='navJump'){close();go(id);return true}
 if(a==='jumpSrc'){
  const [kind,arg1='',arg2='']=id.split(':');
  close();
  if(kind==='goEnemy'){
   if(c.journey.area!==arg1){await mutate((v,t)=>visit(v,arg1,t))}
   ctx.enemy=arg2;
   go('combat');
  }else if(kind==='nav'){go(arg1)}
  else if(kind==='sysGo'){ctx.sysTab=arg1;go('systems')}
  else if(kind==='compGo'){ctx.compTab=arg1;go('companions')}
  else if(kind==='profGo'){if(ctx.trade)ctx.trade.tab=arg1;go('professions')}
  return true;
 }
 if(a==='enhance'){const g=findGear(c,id);if(!g||g.plus>=BALANCE.maxPlus)throw Error('Trang bị đã đạt giới hạn (+50).');prepare('enhance',upgradeDialog(c,g)+'<form id="enhanceform">'+btn('Xác nhận cường hóa')+'</form>',{item:id,plus:g.plus});return true}
 if(a==='selectVisible'){const items=bagRecords(c,ctx);const all=items.length&&items.every(x=>ctx.selected.has(x.key));for(const x of items)all?ctx.selected.delete(x.key):ctx.selected.add(x.key);render();return true}
 if(a==='batchSell'||a==='batchSalvage'||a==='salvageOne'){bulk(c,a==='salvageOne'?[id]:[...ctx.selected],a==='batchSell'?'sell':'salvage');return true}
 if(a==='sellOne'||a==='purchase'){if(a==='sellOne'&&findGear(c,id))bulk(c,[id],'sell');else quantities(c,id,a==='purchase'?'buy':'sell');return true}
 if(a==='quick'){prepare('quick',dialogHead('Trang bị nhanh','Chọn món có điểm chỉ số cao nhất lấp đầy các ô trống và thay ô yếu hơn.')+'<form id="quickform"><label>Ô trang bị<select name="slot"><option value="all">Tất cả 30 ô</option>'+Object.entries(SLOTS).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><label>Phẩm chất tối thiểu<select name="minQuality">'+RARITIES.slice(0,6).map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label>'+btn('Áp dụng trang bị nhanh')+'</form>');return true}
 if(a==='backups'){const records=await preservedSlots(c.id);show(dialogHead('Bản sao cập nhật','Xuất bản gốc. Nhập lại JSON để phục hồi vào ô nhân vật riêng.')+(records.length?records.map(b=>'<div class="slot"><div><b>'+new Date(b.at).toLocaleString('vi-VN')+'</b><small>V'+esc(b.record.current?.gameVersion||'?')+'</small></div>'+action('backupFile:'+b.id,'Xuất JSON','download')+'</div>').join(''):'<p class="muted">Ô nhân vật này chưa trải qua chuyển đổi hoặc phục hồi.</p>'),'backups');return true}
 if(a==='backupFile'){const b=(await preservedSlots(c.id)).find(x=>x.id===id);if(!b)throw Error('Bản sao không còn khả dụng.');download(b.record.current,'tu-tien-ban-truoc-cap-nhat.json');return true}
 return false}
 const formIds=['tacticform','farmform','quantityform','enhanceform','bulkform','quickform','bagenrollform','bagexpandform'];
 async function submit(id,d,p){let message='Đã lưu thiết lập.';
 await actionWithReceipt(p,(c,t)=>{const j=c.journey;
  if(id==='bagenrollform'){enrollBag(c,BALANCE.gearLimit);message='Đã mở túi mở rộng.';}
  if(id==='bagexpandform'){const slots=expandBag(c,p.request,p.key);message='Túi đã mở '+formatN(slots)+' ô.';}
  if(id==='tacticform'){const tactic=d.get('tactic'),priority=skillList(c).map((_,i)=>d.get('pr'+i));if(!Object.hasOwn(STRATEGIES,tactic)||new Set(priority).size!==priority.length||priority.some(k=>!skillList(c).includes(k)))throw Error('Mỗi kỹ năng cần một vị trí ưu tiên riêng.');j.tactic=tactic;j.strategy={priority,hp:num(d,'hp',0,100),mp:num(d,'mp',0,100),retreat:num(d,'retreat',0,100),maxPills:num(d,'maxPills',0,20),guard:num(d,'guard',0,100)}}
  if(id==='farmform'){const f=j.farm;const mode=d.get('mode'),area=d.get('area'),item=d.get('item');
   if(!Object.hasOwn(huntModes,mode)||!Object.hasOwn(AREAS,area)||!Object.hasOwn(GOODS,item))throw Error('Thiết lập săn không hợp lệ.');
   if(area!==j.area)visit(c,area,t);
   f.policy={mode,item,size:num(d,'size',1,battlePackCap(c)),minHp:num(d,'minHp',0,100),minMp:num(d,'minMp',0,100),reserve:num(d,'reserve',0,9999),minWin:num(d,'minWin',0,100),minutes:num(d,'minutes',0,525600),killGoal:num(d,'killGoal',0,100000),stoneGoal:num(d,'stoneGoal',0,999999999),itemGoal:num(d,'itemGoal',0,99999999)};
   Object.assign(f,{max:num(d,'max',1,BALANCE.maxHunts),losses:num(d,'losses',1,10),sell:num(d,'sell',-1,2),salvage:num(d,'salvage',-1,2),rest:d.has('rest'),needPills:d.has('needPills')});if(f.active&&f.session.battles>=f.max)stopFarm(c,'Đủ số trận đã đặt',t)}
  if(id==='quantityform'){const n=num(d,'count',1,p.max);if(p.mode==='buy')buy(c,p.item,n,t);else sellStack(c,p.item,n,t);message='Đã hoàn tất giao dịch.'}
  if(id==='enhanceform'){message=enhance(c,p.item,p.plus,t)?'Cường hóa thành công!':'Cường hóa thất bại. Trang bị giữ nguyên cấp.';trackMission(c,'forge',1,t)}
  if(id==='bulkform'){const gs=p.entries.filter(x=>x.gear);if(gs.some(x=>{const g=findGear(c,x.id);return !cleanGear(c,g)||(p.mode==='sell'?saleValue(g):salvageYield(g))!==x.amount}))throw Error('Danh sách trang bị đã thay đổi. Hãy kiểm tra lại.');if(gs.length)dispose(c,gs.map(x=>x.id),p.mode,t);const lots=p.entries.filter(x=>!x.gear);if(lots.length){const received=sellLots(c,lots);log(c,'trade','Bán '+lots.length+' lô vật phẩm · +'+received+' linh thạch.',t)}ctx.selected.clear();message='Đã xử lý danh sách đã xác nhận.'}
  if(id==='quickform'){const slot=d.get('slot');if(slot!=='all'&&!Object.hasOwn(SLOTS,slot))throw Error('Ô không hợp lệ.');quickEquip(c,num(d,'minQuality',0,5),slot);message='Đã cập nhật bộ trang bị.'}
 });close();render();notify(message)}
 function remember(){setPref('bag041',JSON.stringify(Object.fromEntries(Object.entries(bagDefaults).map(([k,v])=>[k,ctx[k]??v]))))}
 return {handle,formIds,submit:(form)=>{const id=form.id,p=pending,d=new FormData(form);return ()=>submit(id,d,p)},change(input){
  if(input.dataset.choice==='combatDifficulty'){
   const id=input.value;
   api.enqueue(async()=>{try{await mutate(c=>setCombatDifficulty(c,id));}finally{refresh();}});
   return true;
  }
  if(['packSize','targetPriority'].includes(input.dataset.choice)){const k=input.dataset.choice,value=input.value;api.enqueue(async()=>{await mutate(c=>{if(c.battle)throw Error('Hãy đợi trận kết thúc.');if(k==='packSize')c.journey[k]=Math.min(battlePackCap(c),Math.max(1,Math.trunc(Number(value))||1));else if(Object.hasOwn(priorities,value))c.journey[k]=value});refresh()});return true}
  if(input.dataset.bag||input.dataset.flag){if(input.dataset.bag)ctx[input.dataset.bag]=input.value;else{const flags=new Set((ctx.flags||'').split(',').filter(Boolean));if(input.checked)flags.add(input.dataset.flag);else flags.delete(input.dataset.flag);ctx.flags=[...flags].join(',')}ctx.bagPage=1;remember();refresh();return true}
  if(input.id==='replayrate'){ctx.speed=playbackRate(get(),input.value);setPref('speed',ctx.speed);runReplay(false);return true}
  if(input.dataset.pick){input.checked?ctx.selected.add(input.dataset.pick):ctx.selected.delete(input.dataset.pick);return true}
  const k=input.dataset.choice;if(k){if(k==='opponent')ctx.enemy=input.value;else if(k==='speed'){ctx.speed=playbackRate(get(),input.value);setPref('speed',ctx.speed)}else ctx[k]=input.value;refresh();return true}return false
 },input(el){if(el.id==='bagsearch'){ctx.search=el.value;ctx.bagPage=1;remember();refresh()}if(el.name==='count'&&pending?.name==='quantity'){const out=document.querySelector('#orderTotal');if(out)out.textContent='Tổng cộng '+(Number(el.value||0)*pending.price)+' linh thạch'}},stopReplay}
}

