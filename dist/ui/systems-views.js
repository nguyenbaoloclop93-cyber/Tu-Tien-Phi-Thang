import {
 SECTS,SECT_RANKS,EXPEDITIONS,CAVE_CHAMBERS,SPIRITS,TITLES,SEALS,
 getSystems,resonanceInfo,systemsBonuses,towerFoePower,spiritSoul
} from '../game/systems.js';
import {STAGES,ITEMS,formatN,fmt,pct} from '../game/data.js';
import {GOODS} from '../game/items.js';
import {stats,power} from '../game/stats.js';
import {ico} from './icons.js';
import {esc,action,details,pill,meter,smallStat,duration} from './views.js';

export const SYSTEM_TABS=[
 ['tower','Tháp Thí Luyện','mountain'],
 ['sect','Tông Môn','pagoda'],
 ['expedition','Bí Cảnh','compass'],
 ['resonance','Cộng Hưởng 30 Ô','shield'],
 ['tribulation','Độ Kiếp','flame'],
 ['cave','Động Phủ','lotus'],
 ['spirit','Chiến Linh','swords'],
 ['marrow','Tẩy Tủy','leaf'],
 ['titles','Danh Hiệu','star'],
 ['seals','Luân Hồi Ấn','sparkle']
];

const dis=f=>f?'disabled':'';

export function systemsSummaryCard(c){
 const s=getSystems(c),res=resonanceInfo(c);
 const sp=s.spirit.active&&SPIRITS[s.spirit.active]?SPIRITS[s.spirit.active].name:'Chưa xuất chiến';
 const sect=s.sect.id&&SECTS[s.sect.id]?SECTS[s.sect.id].name:'Tán tu';
 const expTxt=s.expedition.active?(EXPEDITIONS[s.expedition.active.tier].name+' ('+Math.ceil(s.expedition.active.left/1000)+'s)'):(s.expedition.readyChests>0?s.expedition.readyChests+' rương chờ mở':'Đang nghỉ');
 return '<section class="panel spaced"><div class="panelhead"><span class="leading">'+ico('sparkle')+'<h2>Tiên Đạo Các (10 Hệ Thống)</h2></span><button class="textlink" data-nav="systems">Mở toàn bộ '+ico('right',13)+'</button></div><div class="statgrid">'+
  smallStat('Tháp Thí Luyện','Tầng '+s.tower.best+' / 120','mountain','gold')+
  smallStat('Tông Môn',sect,'pagoda','jade')+
  smallStat('Cộng hưởng 30 ô',res.count+' / 30 ô','shield','purple')+
  smallStat('Chiến Linh',sp,'swords','red')+
  '</div><p class="muted" style="margin-top:10px">Bí Cảnh: <b>'+esc(expTxt)+'</b> · Độ Kiếp bậc '+s.tribulation.level+' · Tẩy Tủy bậc '+s.marrow.rank+' · Đạo Nguyên '+s.seals.daoYuan+'</p></section>';
}

export function systemsView(c,ctx){
 const tab=SYSTEM_TABS.some(t=>t[0]===ctx.sysTab)?ctx.sysTab:'tower';
 const s=getSystems(c),b=systemsBonuses(c);
 const tabs='<div class="sys-tabs" role="tablist" aria-label="Hệ thống Tiên Đạo Các">'+SYSTEM_TABS.map(([id,label,ic])=>'<button class="sys-tab '+(tab===id?'active':'')+'" data-act="sysTab:'+id+'" role="tab" aria-selected="'+(tab===id)+'">'+ico(ic,15)+'<span>'+label+'</span></button>').join('')+'</div>';

 const bonusChips=[
  b.hpMul?['Sinh mệnh','+'+fmt(b.hpMul*100)+'%']:null,
  b.atkMul?['Công kích','+'+fmt(b.atkMul*100)+'%']:null,
  b.defMul?['Phòng ngự','+'+fmt(b.defMul*100)+'%']:null,
  b.rateMul?['Tu luyện','+'+fmt(b.rateMul*100)+'%']:null,
  b.crit?['Bạo kích','+'+pct(b.crit)]:null,
  b.pierce?['Xuyên giáp','+'+pct(b.pierce)]:null,
  b.resist?['Kháng thương','+'+pct(b.resist)]:null,
  b.regen?['Hồi phục','+'+fmt(b.regen)+'/s']:null
 ].filter(Boolean);

 const header='<section class="panel"><div class="panelhead"><span class="leading">'+ico('sparkle')+'<h2>Tổng gia tăng Tiên Đạo Các</h2></span>'+pill(formatN(c.stones)+' linh thạch','gem','gold')+'</div>'+
  (bonusChips.length?'<div class="equip-bonuses">'+bonusChips.map(([k,v])=>'<span class="equip-chip"><small>'+k+'</small><b>'+v+'</b></span>').join('')+'</div>':'<p class="muted">Hãy nâng cấp Động Phủ, Tông Môn, Trang Bị 30 Ô, Chiến Linh hoặc Luân Hồi Ấn để mở khóa gia tăng vĩnh viễn.</p>')+
  tabs+'</section>';

 return header+'<div class="spaced">'+renderTab(c,s,tab)+'</div>';
}

function renderTab(c,s,tab){
 const st=stats(c),myPow=power(st),now=Date.now();
 switch(tab){
  case 'tower':{
   const next=s.tower.floor+1,needPow=next<=120?towerFoePower(next):0;
   const sweepWait=Math.max(0,30-Math.floor((now-(s.tower.lastSweepAt||0))/1000));
   return '<section class="twogrid"><article class="panel"><h2>Tháp Thí Luyện · Vạn Kiếp Tháp</h2><p>Chinh phục 120 tầng khảo nghiệm. Mỗi tầng thưởng linh thạch, tu vi và Cường Hóa Thạch; cứ mỗi 5 tầng có thêm Đan dược.</p>'+
    details([
     ['Tầng hiện tại',s.tower.floor+' / 120'],
     ['Kỷ lục cao nhất','Tầng '+s.tower.best],
     ['Lực chiến đạo hữu',formatN(myPow)],
     ...(next<=120?[['Lực chiến Thủ Vệ Tầng '+next,formatN(needPow)],['Thưởng vượt tầng','+'+(12+next*8)+' LT · +'+(1+Math.floor(next/3))+' Cường Hóa Thạch']]:[['Trạng thái','Đã đạt đỉnh Tháp']])
    ])+
    '<div class="rowbuttons">'+
    action('sys:towerChallenge',next<=120?'Khiêu chiến Tầng '+next:'Đã đạt đỉnh','swords','btn primary',dis(next>120||myPow<needPow))+
    action('sys:towerSweep',sweepWait>0?'Quét Tháp ('+sweepWait+'s)':'Quét Tháp (1–'+s.tower.best+')','layers','btn secondary',dis(s.tower.best<1||sweepWait>0))+
    '</div></article>'+
    '<article class="panel"><h2>Gia tăng vĩnh viễn từ Tháp</h2><p>Mỗi tầng kỷ lục cao nhất cộng thêm +0.4% Công kích và +0.4% Phòng ngự vĩnh viễn.</p>'+
    details([['Tổng tầng kỷ lục',s.tower.best+' tầng'],['Gia tăng Công / Thủ','+'+fmt(s.tower.best*.4)+'%'],['Mốc 5 tầng tiếp theo','Tầng '+(Math.floor(s.tower.floor/5)*5+5)+' (Thưởng Tụ Khí Đan + Hồi Xuân Đan)']])+
    '</article></section>';
  }
  case 'sect':{
   const cur=s.sect.id?SECTS[s.sect.id]:null;
   const nextRankNeed=(s.sect.rank+1)*45;
   const taskWait=Math.max(0,Math.ceil(((s.sect.readyAt||0)-now)/1000));
   const shopItems=[['hpPill','Hồi Xuân Đan ×2',18],['mpPill','Tụ Linh Đan ×2',18],['mat01','Cường Hóa Thạch ×3',22],['essence','Tụ Khí Đan ×1',35],['insightStone','Ngộ Đạo Thạch ×1',45]];
   return '<div class="twogrid"><section class="panel"><h2>'+(cur?cur.name:'Chưa gia nhập Tông Môn')+'</h2><p>'+(cur?cur.desc:'Gia nhập một trong Ngũ Đại Tông Môn để nhận tông vụ, bổng lộc và thuộc tính sư môn.')+'</p>'+
    (cur?details([['Chức vị',SECT_RANKS[s.sect.rank]],['Cống hiến hiện có',formatN(s.sect.contrib)],['Tông vụ hoàn thành',s.sect.tasksDone],['Thăng chức kế tiếp',s.sect.rank>=SECT_RANKS.length-1?'Đã tối đa':SECT_RANKS[s.sect.rank+1]+' ('+nextRankNeed+' cống hiến)']])+
    '<div class="rowbuttons">'+action('sys:sectTask',taskWait>0?'Tông vụ ('+taskWait+'s)':'Làm Tông vụ','scroll','btn primary',dis(taskWait>0))+action('sys:sectPromote','Thăng chức','star','btn secondary',dis(s.sect.rank>=SECT_RANKS.length-1||s.sect.contrib<nextRankNeed))+'</div>':
    '<p class="muted">Chọn một Tông Môn bên cạnh để gia nhập miễn phí lần đầu.</p>')+
    '</section><section class="panel"><h2>Tàng Bảo Các Tông Môn</h2><p>Dùng điểm Cống hiến Tông Môn để đổi tài nguyên tu luyện thiết yếu.</p><div class="sys-list">'+
    shopItems.map(([id,name,cost])=>'<div class="sys-row"><div><b>'+name+'</b><small>Giá '+cost+' cống hiến</small></div>'+action('sys:sectBuy:'+id,'Đổi','gem','btn secondary',dis(!cur||s.sect.contrib<cost))+'</div>').join('')+
    '</div></section></div><section class="block"><div class="cardgrid">'+
    Object.values(SECTS).map(sc=>{
     const joined=s.sect.id===sc.id;const fee=s.sect.id?20+s.sect.rank*15:0;
     return '<article class="panel"><h3>'+sc.name+'</h3>'+pill(sc.focus,'pagoda',joined?'jade':'blue')+'<p>'+sc.desc+'</p><small class="muted">Phí chuyển: '+(joined?'Đang thuộc tông':fee?fee+' LT':'Miễn phí')+'</small><div class="spaced">'+action('sys:sectJoin:'+sc.id,joined?'Đang gia nhập':'Gia nhập',joined?'check':'plus','btn secondary wide',dis(joined||BigInt(c.stones)<BigInt(fee)))+'</div></article>';
    }).join('')+'</div></section>';
  }
  case 'expedition':{
   const act=s.expedition.active;
   return '<section class="panel"><h2>Bí Cảnh Thám Hiểm Độc Lập</h2><p>Phân thân tự động thám hiểm Bí Cảnh ngay cả khi đang chiến đấu, săn quái, bế quan hoặc ngoại tuyến.</p>'+
    '<div class="rowbuttons spaced">'+pill('Đã xong: '+s.expedition.completed+' lượt','compass','jade')+pill('Rương chờ mở: '+s.expedition.readyChests,'bag','gold')+
    (s.expedition.readyChests>0?action('sys:expClaim','Mở '+s.expedition.readyChests+' Rương Bí Cảnh','sparkle','btn primary'):'')+'</div>'+
    (act?'<div class="spaced"><b>Đang thám hiểm: '+EXPEDITIONS[act.tier].name+'</b><small class="muted"> · Còn '+Math.ceil(act.left/1000)+' giây</small>'+meter(act.ms-act.left,act.ms,'jade')+'</div>':'')+
    '</section><div class="twogrid spaced">'+
    Object.values(EXPEDITIONS).map(r=>{
     const open=c.stage>=r.stage;
     return '<article class="panel"><h3>'+r.name+'</h3>'+pill(STAGES[r.stage].name,'mountain',open?'jade':'red')+'<p>'+r.desc+'</p>'+
      details([['Thời gian',Math.round(r.ms/1000)+' giây'],['Thưởng dự kiến','Linh thạch + Tu vi + Cường Hóa Thạch + Trang bị ngẫu nhiên']])+
      action('sys:expStart:'+r.id,act?'Đang thám hiểm':open?'Phái phân thân':'Cần '+STAGES[r.stage].title,'compass','btn primary wide',dis(!!act||!open))+'</article>';
    }).join('')+'</div>';
  }
  case 'resonance':{
   const res=resonanceInfo(c);
   const tiers=[
    [6,'Nhất Giai Cộng Hưởng','+4% HP/ATK/DEF · +1% Tu luyện'],
    [12,'Nhị Giai Cộng Hưởng','+9% HP/ATK/DEF · +3% Tu luyện · +1% Bạo kích'],
    [18,'Tam Giai Cộng Hưởng','+16% HP/ATK/DEF · +6% Tu luyện · +2.5% Bạo · +1% Xuyên/Kháng'],
    [24,'Tứ Giai Cộng Hưởng','+25% HP/ATK/DEF · +10% Tu luyện · +4% Bạo · +2% Xuyên/Kháng'],
    [30,'Tam Thập Tinh Túc Viên Mãn','+40% HP/ATK/DEF · +16% Tu luyện · +7% Bạo · +3.5% Xuyên/Kháng']
   ];
   return '<section class="panel"><div class="panelhead"><span class="leading">'+ico('shield')+'<h2>Cộng Hưởng 30 Ô Trang Bị Khác Nhau</h2></span>'+pill(res.count+' / 30 ô đã lắp','shield','jade')+'</div>'+
    '<p>Mặc càng nhiều trong 30 loại trang bị độc bản và cường hóa đồng bộ, sức mạnh cộng hưởng toàn thân càng bùng nổ.</p>'+
    details([
     ['Số ô trang bị đang lắp',res.count+' / 30'],
     ['Tổng cấp cường hóa','+'+res.totalPlus+' (Mỗi +15 bậc tặng thêm +1.5% HP/ATK/DEF)'],
     ['Tầng cộng hưởng hiện tại',res.active?res.active.name:'Chưa kích hoạt (cần 6 ô)'],
     ['Mốc kế tiếp',res.nextTier?res.nextTier.name+' (cần '+res.nextTier.need+' ô)':'Đã Viên Mãn Tam Thập Tinh Túc']
    ])+
    '<div class="sys-list">'+tiers.map(([need,name,desc])=>'<div class="sys-row '+(res.count>=need?'done':'')+'"><div><b>'+need+' ô · '+name+'</b><small>'+desc+'</small></div>'+pill(res.count>=need?'Đã kích hoạt':'Thiếu '+(need-res.count)+' ô',res.count>=need?'check':'layers',res.count>=need?'jade':'blue')+'</div>').join('')+'</div>'+
    '<div class="rowbuttons spaced"><button class="btn primary" data-nav="equipment">'+ico('shield',17)+'Quản lý 30 ô trang bị</button></div></section>';
  }
  case 'tribulation':{
   const lv=s.tribulation.level,needExp=1+Math.floor(lv/5),cost=15+lv*12;
   return '<section class="twogrid"><article class="panel"><h2>Độ Kiếp Luyện Thể</h2><p>Chủ động dẫn thiên lôi nhập thể (tiêu hao nhẹ 8% sinh mệnh hiện tại và linh thạch) để tôi luyện nhục thân bất diệt.</p>'+
    details([
     ['Cấp Độ Kiếp',lv+' / 30'],
     ['Tiến độ tôi thể',s.tribulation.exp+' / '+needExp],
     ['Gia tăng hiện tại','+'+fmt(lv*2.5)+'% HP · +'+fmt(lv*3)+'% DEF · +'+fmt(lv*.4)+'% Kháng thương'],
     ['Chi phí mỗi lần',cost+' LT (cần ≥25% Sinh mệnh)']
    ])+
    meter(s.tribulation.exp,needExp,'gold')+
    '<div class="spaced">'+action('sys:temperTribulation',lv>=30?'Đã đạt cực hạn':'Dẫn Thiên Lôi Tôi Thể','flame','btn primary wide',dis(lv>=30||BigInt(c.stones)<BigInt(cost)||c.hp<Math.ceil(st.hp*.25)))+'</div>'+
    '</article><article class="panel"><h2>Ý nghĩa Thiên Lôi Bất Diệt</h2><p>Luyện Thể Độ Kiếp giúp tăng sâu khả năng chống chịu trước Boss dị biến và giữ vững đội hình khi chiến đấu liên tục ở cảnh giới cao.</p></article></section>';
  }
  case 'cave':{
   return '<div class="twogrid">'+Object.values(CAVE_CHAMBERS).map(ch=>{
    const lv=s.cave.chambers[ch.id]||0,stones=ch.baseCost*(lv+1),mats=lv>=3?lv-2:0;
    const can=lv<ch.max&&BigInt(c.stones)>=BigInt(stones)&&(c.inventory.mat01||0)>=mats;
    return '<article class="panel"><div class="panelhead"><h3>'+ch.name+'</h3>'+pill('Cấp '+lv+' / '+ch.max,'lotus',lv>=ch.max?'gold':'jade')+'</div><p>'+ch.desc+'</p>'+
     details([['Chi phí nâng cấp',lv>=ch.max?'Đã tối đa':stones+' LT'+(mats?' + '+mats+' Cường Hóa Thạch':'')],['Cấp hiện tại',lv+'/'+ch.max]])+
     meter(lv,ch.max,'jade')+
     '<div class="spaced">'+action('sys:caveUpgrade:'+ch.id,lv>=ch.max?'Đã viên mãn':'Nâng cấp lên Cấp '+(lv+1),'plus','btn primary wide',dis(!can))+'</div></article>';
   }).join('')+'</div>';
  }
  case 'spirit':{
   return '<section class="panel"><div class="panelhead"><span class="leading">'+ico('swords')+'<h2>Chiến Linh Hợp Kích</h2></span>'+pill(s.spirit.active?SPIRITS[s.spirit.active].name:'Chưa xuất chiến','swords','gold')+'</div><p>Chiến Linh không chỉ gia tăng thuộc tính vĩnh viễn mà còn trực tiếp xuất hiện <b>Hợp Kích mỗi 4 lượt đánh của bạn</b> ngay trong trận đấu!</p></section>'+
    '<p>Hồn lực '+spiritSoul(c)+' / 100 · Mỗi hợp kích dùng 10 hồn lực.</p>'+action('sys:spiritReplenish','Bổ sung 50 hồn lực (1 Hồn Tinh)','sparkle','btn secondary',dis(!s.spirit.active||spiritSoul(c)>=100))+'<div class="cardgrid spaced">'+Object.values(SPIRITS).map(sp=>{
     const unlocked=!!s.spirit.unlocked[sp.id],lv=s.spirit.levels[sp.id]||1,active=s.spirit.active===sp.id,upCost=45*lv;
     return '<article class="panel"><h3>'+sp.name+'</h3>'+pill(active?'Đang xuất chiến':unlocked?'Cấp '+lv:'Chưa triệu hồi','sparkle',active?'gold':unlocked?'jade':'blue')+'<p>'+sp.desc+'</p>'+
      details([['Hệ số Hợp Kích',Math.round((sp.mul+(lv-1)*.08)*100)+'% ATK'],['Gia tăng thụ động',unlocked?'+'+fmt((.04+lv*.018)*100)+'% ATK · +'+fmt((.03+lv*.015)*100)+'% HP/DEF':'Chưa kích hoạt']])+
      '<div class="rowbuttons">'+
      (!unlocked?action('sys:spiritUnlock:'+sp.id,'Triệu hồi ('+sp.cost+' LT)','sparkle','btn primary wide',dis(BigInt(c.stones)<BigInt(sp.cost))):
       action('sys:spiritEquip:'+sp.id,active?'Thu hồi':'Xuất chiến','swords','btn secondary',false)+
       action('sys:spiritUpgrade:'+sp.id,lv>=10?'Tối đa':'Tăng bậc ('+upCost+' LT)','plus','btn primary',dis(lv>=10||BigInt(c.stones)<BigInt(upCost))))+
      '</div></article>';
    }).join('')+'</div>';
  }
  case 'marrow':{
   const r=s.marrow.rank,p=s.marrow.purity,stoneM=20+r*18,herbNeed=2+r,stoneP=18+Math.floor(p/5)*8;
   return '<div class="twogrid"><article class="panel"><h2>Tẩy Tủy Phạt Mao</h2><p>Gột rửa phàm cốt, nâng cao sinh mệnh, công thủ và né tránh toàn diện.</p>'+
    details([['Cấp Tẩy Tủy',r+' / 12'],['Gia tăng hiện tại','+'+(r*4)+'% HP · +'+(r*3)+'% ATK/DEF · +'+fmt(r*.4)+'% Né tránh'],['Chi phí bậc kế',r>=12?'Đã tối đa':stoneM+' LT + '+herbNeed+' Linh thảo (có '+(c.inventory.herb||0)+')']])+
    meter(r,12,'jade')+'<div class="spaced">'+action('sys:marrowCleanse',r>=12?'Đã đạt Thần Cốt':'Tẩy Tủy Cải Tạo','leaf','btn primary wide',dis(r>=12||BigInt(c.stones)<BigInt(stoneM)||(c.inventory.herb||0)<herbNeed))+'</div></article>'+
    '<article class="panel"><h2>Tinh Luyện Linh Căn</h2><p>Tinh lọc tạp chất trong linh căn bằng Tụ Khí Đan, tăng tốc độ hấp thu linh khí và tỷ lệ bạo kích.</p>'+
    details([['Độ tinh khiết',p+'% / 100%'],['Gia tăng hiện tại','+'+fmt(p*.25)+'% Tu luyện · +'+fmt(p*.06)+'% Bạo kích'],['Chi phí lần kế',p>=100?'Đã viên mãn':stoneP+' LT + 1 Tụ Khí Đan (có '+(c.inventory.essence||0)+')']])+
    meter(p,100,'purple')+'<div class="spaced">'+action('sys:rootRefine',p>=100?'Đã thuần khiết':'Tinh Luyện (+5%)','flame','btn primary wide',dis(p>=100||BigInt(c.stones)<BigInt(stoneP)||(c.inventory.essence||0)<1))+'</div></article></div>';
  }
  case 'titles':{
   return '<section class="panel"><div class="panelhead"><span class="leading">'+ico('star')+'<h2>Thiên Đạo Danh Hiệu</h2></span>'+pill(s.titles.equipped?TITLES.find(x=>x.id===s.titles.equipped).name:'Chưa đeo danh hiệu','star','gold')+'</div><p>Hoàn thành các dấu mốc tu tiên để nhận Danh Hiệu và kích hoạt hào quang gia tăng sức mạnh.</p></section>'+
    '<div class="cardgrid spaced">'+TITLES.map(t=>{
     const unlocked=s.titles.unlocked.includes(t.id),equipped=s.titles.equipped===t.id,ready=t.check(c);
     const bonusDesc=Object.entries(t.bonuses).map(([k,v])=>k.toUpperCase()+' +'+fmt(v*100)+'%').join(' · ');
     return '<article class="panel"><h3>'+t.name+'</h3>'+pill(equipped?'Đang đeo':unlocked?'Đã mở':ready?'Có thể nhận':'Chưa đạt','star',equipped?'gold':unlocked?'jade':'blue')+'<p>'+t.desc+'</p><small class="muted">'+bonusDesc+'</small><div class="rowbuttons spaced">'+
      (!unlocked?action('sys:titleClaim:'+t.id,ready?'Nhận danh hiệu':'Chưa đủ điều kiện','check','btn primary wide',dis(!ready)):
       action('sys:titleEquip:'+t.id,equipped?'Tháo danh hiệu':'Đeo danh hiệu','star','btn secondary wide',false))+
      '</div></article>';
    }).join('')+'</div>';
  }
  case 'seals':{
   const gainPreview=1+Math.floor(c.stage/5)+Math.floor(s.tower.best/10);
   return '<section class="panel"><div class="panelhead"><span class="leading">'+ico('sparkle')+'<h2>Luân Hồi Ấn Ký</h2></span>'+pill('Đạo Nguyên: '+formatN(s.seals.daoYuan),'sparkle','purple')+'</div>'+
    '<p>Ngưng tụ linh thạch thành Đạo Nguyên để khắc 4 Đại Ấn Ký Luân Hồi vĩnh cửu (hiệu suất tăng theo cảnh giới và kỷ lục Tháp Thí Luyện).</p>'+
    '<div class="rowbuttons">'+action('sys:sealCondense','Ngưng tụ +'+gainPreview+' Đạo Nguyên (50 LT)','sparkle','btn primary',dis(BigInt(c.stones)<50n))+'</div></section>'+
    '<div class="twogrid spaced">'+Object.values(SEALS).map(mk=>{
     const lv=s.seals.marks[mk.id]||0,need=2+lv*2;
     return '<article class="panel"><div class="panelhead"><h3>'+mk.name+'</h3>'+pill('Bậc '+lv+' / '+mk.max,'sparkle',lv>=mk.max?'gold':'purple')+'</div><p>'+mk.desc+'</p>'+meter(lv,mk.max,'purple')+'<div class="spaced">'+action('sys:sealEngrave:'+mk.id,lv>=mk.max?'Đã viên mãn':'Khắc Ấn ('+need+' Đạo Nguyên)','plus','btn primary wide',dis(lv>=mk.max||s.seals.daoYuan<need))+'</div></article>';
    }).join('')+'</div>';
  }
 }
 return '';
}
