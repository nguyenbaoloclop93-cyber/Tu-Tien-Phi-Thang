import {masterArtThumb,masterRegionBanner} from './master-art.js';
import {masterCombatGrid} from './master-skill-views.js';
import {mapPinStore,mapPinButton,mapPinsPanel} from './map-pins.js';
import {huntDefaults,huntModes} from '../game/hunt.js';
import {roles,battlePackCap,priorities} from '../game/encounters.js';
import {turnState,playbackOptions} from '../game/turns.js';
import {ranked,itemText} from './item-label.js';
import {favorite,bagRows} from '../game/bag.js';
import {RECIPES} from '../game/trades/production.js';
export {bagView,bagRecords} from './bag-view.js';
import {levelTitle} from '../game/realm-level.js';
import {catalog} from '../game/trades/catalog.js';
import {tradeButton} from './trade-views.js';
import {ico} from './icons.js';
import {renderItemArt,renderItemGlyph,starBadges,regionBanner,effectChip} from './art.js';
import {esc,action,details,dialogHead,pill,meter,smallStat,duration} from './views.js';
import {STAGES,ROOTS,AVATARS,fmt,formatN,qiN,pct} from '../game/data.js';
import {GEAR,GOODS,SLOTS,EQUIP_SLOTS,EQUIP_GROUPS,slotsOf,RARITIES} from '../game/items.js';
import {AREAS,ENEMIES} from '../game/world.js';
import {resonanceInfo,SPIRITS,getSystems} from '../game/systems.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS,getCompanions} from '../game/companions.js';
import {resolveItemSources} from '../game/sources.js';
import {advanceInfo,breakthroughBusy} from '../game/engine.js';
import {stats,power,hasLiveBattle} from '../game/stats.js';
import {BALANCE,SKILLS,EFFECTS,STRATEGIES,skillList,CAT,STAT_NAMES,achievements,achievedValue} from '../game/adventure.js';
import {gearValues,allBonuses,score,shopPrice,saleValue,salvageYield,upgradeInfo,worn,wornSlot,cleanGear,findGear} from '../game/equipment.js';
import {areaOpen,gate,foeStats,canPauseBattle,canManualBattle,manualBattleOptions,battleDropChance,hasBattleLootRoom,worldBossReason} from '../game/combat.js';
import {expandedStorage} from '../scope.js';
import {COMBAT_DIFFICULTIES,MONSTER_QUALITIES,difficultyOpen,qualityWeights} from '../game/monster-profiles.js';
import {encounterPercent,itemRarityWeights,PITY_LIMIT,rewardDrawPlan} from '../game/encounter-rewards.js';
import {huntJournal} from '../game/hunt-journal.js';
import {BOSS_MARKS,ENCOUNTER_ROLES,MONSTER_FAMILIES,monsterIdentity} from '../game/monster-families.js';
const rankName={normal:'Thông thường',elite:'Tinh anh',leader:'Thủ lĩnh',boss:'Boss khu vực',hidden:'Boss ẩn'};
const qualityColor=['blue','jade','purple','purple','gold','gold'];
const aBtn=(code,label,icon='')=>action(code,label,icon);
const pauseControl=(c,locked)=>canPauseBattle(c)?action(c.battle.paused?'resumeBattle':'pauseBattle',
 c.battle.paused?'Tiếp tục trận':'Tạm dừng trận',c.battle.paused?'play':'pause','btn secondary',locked?'disabled':''):'';
const qualityBadge=profile=>{
 if(!profile)return '';
 const quality=MONSTER_QUALITIES[profile.quality];
 return '<span class="encounter-quality" data-quality="'+quality.color+'">'+quality.name+'</span>';
};
function encounterSettings(c,area,enemy,hero,locked){
 if(!expandedStorage())return '';
 const b=c.battle,selected=c.journey.combatDifficulty;
 if(b)return b.encounterProfile?'<div class="arena-details">'+qualityBadge(b.encounterProfile)+'<span>Độ khó '+COMBAT_DIFFICULTIES[b.encounterProfile.difficulty].name+'</span>'+
  (b.monsterIdentity?'<span>'+ENCOUNTER_ROLES[b.monsterIdentity.role]+' · '+MONSTER_FAMILIES[b.monsterIdentity.family].name+'</span><span>'+MONSTER_FAMILIES[b.monsterIdentity.family].trait+'</span>':'')+'</div>':'';
 const enabled=selected&&difficultyOpen(c,area,selected), ids=Object.keys(COMBAT_DIFFICULTIES).filter(id=>difficultyOpen(c,area,id));
 const safe=ids.filter(id=>{
  const foe=foeStats(c,enemy.id,{quality:0,difficulty:id});
  return power(foe)<=power(hero)&&foe.atk<=Math.max(1,c.hp*.25);
 }).at(-1)??'novice';
 const options=[['legacy','Luật hiện tại'],...Object.entries(COMBAT_DIFFICULTIES).map(([id,d])=>[id,d.name])];
 const weights=enabled?qualityWeights(c,area,enemy,selected):[],total=weights.reduce((a,b)=>a+b,0);
 const identity=enabled?monsterIdentity(enemy):null;
 const showWorld=area.realm>=8&&!area.parentId;
 const worldBlock=showWorld?worldBossReason(c,area):null;
 return '<div class="bagtools encounter-tools"><label>Độ khó chiến đấu<select data-choice="combatDifficulty" '+disabled(locked||c.journey.farm.active)+'>'+
  options.map(([id,name])=>'<option value="'+id+'" '+(id===(enabled?selected:'legacy')?'selected':'')+' '+disabled(!difficultyOpen(c,area,id))+'>'+name+'</option>').join('')+'</select></label>'+
  '<p>Gợi ý theo HP hiện có và chỉ số đối thủ Phàm cấp: '+COMBAT_DIFFICULTIES[safe].name+'.</p>'+
  (selected&&!enabled?'<p>Độ khó đã chọn chưa mở ở khu vực này. Trận tại đây dùng luật hiện tại.</p>':'')+
  (identity?'<p>'+ENCOUNTER_ROLES[identity.role]+' · '+MONSTER_FAMILIES[identity.family].name+' · '+MONSTER_FAMILIES[identity.family].trait+'.</p>':'')+
  (showWorld?'<div class="rowbuttons">'+action('fightWorld:'+area.boss,'Thách đấu Boss thế giới','swords','btn secondary',disabled(locked||c.journey.farm.active||!!worldBlock))+
   '<small>'+esc(worldBlock||'Tính một chiến thắng mỗi ngày theo UTC+7.')+'</small></div>':'')+
  (weights.length?'<details class="fold"><summary>Tỷ lệ gặp phẩm chất</summary>'+details(weights.map((weight,i)=>[qualityBadge({quality:i}),encounterPercent(weight/total)]))+'</details>':'')+'</div>';
}
function rewardRules(c,b,enemy,area){
 if(!b?.rewardPolicy)return '';
 const plan=rewardDrawPlan(c,b,enemy,area),ranks=itemRarityWeights(b,area,plan);
 const total=ranks.reduce((sum,n)=>sum+n,0);
 const items=plan.table.map(row=>[esc(GOODS[row.id]?.name||{gear:'Trang bị',relic:'Pháp bảo'}[row.id]),encounterPercent(row.weight/plan.total)]);
 return '<details class="fold"><summary>Thưởng thêm và Thiên Đạo Chiếu Cố</summary>'+
  '<p>Khi thắng, nhận thêm '+plan.min+'–'+plan.max+' lượt. Mỗi lượt cho một vật phẩm theo bảng.</p>'+details(items)+
  '<p>Phẩm chất trang bị trước khi áp dụng phẩm tối thiểu của dòng rơi.</p>'+
  details(ranks.map((weight,i)=>[RARITIES[i],encounterPercent(weight/total)]))+
  (plan.firstBoss?'<p>Lượt đầu của lần thắng Boss đầu tiên bảo đảm trang bị từ '+RARITIES[3]+'.</p>':'')+
  (enemy.rank==='hidden'?'<p>Riêng Boss ẩn có Ngọc Tâm Bí Cảnh. Tỷ lệ và điều kiện nằm trong bảng rơi cơ bản.</p>':'')+
  '<p>Thiên Đạo Chiếu Cố '+plan.misses+' / '+PITY_LIMIT+' trận. '+
  (plan.pityEligible?'Trận này đủ điều kiện. Tới ngưỡng sẽ bảo đảm trang bị từ '+RARITIES[4]+'.':'Trận này giữ nguyên bộ đếm.')+'</p></details>';
}
function huntJournalPanel(c){
 if(!expandedStorage())return '';
 const periods=huntJournal(c);
 const content=Object.entries({day:'Hôm nay',week:'Tuần này',month:'Tháng này',all:'Toàn thời gian'}).map(([id,title])=>{
  const row=periods[id],battles=row.wins+row.losses+row.retreats;
  const perHour=row.time>0?formatN(BigInt(row.stones)*3600000n/BigInt(row.time)):'0';
  const strongest=row.strongest,rarest=row.rarities.findLastIndex(n=>n>0);
  return '<details class="fold" '+(id==='day'?'open':'')+'><summary>'+title+'</summary>'+details([
   ['Thắng / thua / rút lui',row.wins+' / '+row.losses+' / '+row.retreats],
   ['Tỷ lệ thắng',battles?encounterPercent(row.wins/battles):'Chưa có trận'],
   ['Quái / Boss đã hạ',formatN(row.kills)+' / '+formatN(row.bosses)],
   ['Sát thương / đòn cao nhất',formatN(row.damage)+' / '+formatN(row.peakHit)],
   ['Linh thạch / vật phẩm',formatN(row.stones)+' / '+formatN(row.items)],
   ['Hiệu suất theo giờ giao chiến',perHour+' linh thạch'],
   ['Thời gian giao chiến',duration(row.time)],
   ['Quái mạnh nhất',strongest?esc(ENEMIES[strongest.id].name)+(strongest.quality===null?'':' · '+MONSTER_QUALITIES[strongest.quality].name):'Chưa ghi nhận'],
   ['Phẩm chất hiếm nhất đã ghi nhận',rarest<0?'Chưa ghi nhận':RARITIES[rarest]],
   ['Số vật phẩm theo phẩm chất',row.rarities.flatMap((n,i)=>n?[RARITIES[i]+' '+formatN(n)]:[]).join(' · ')||'Chưa ghi nhận']
  ])+'</details>';
 }).join('');
 return '<section class="panel spaced"><h2>Trảm Yêu Nhật Ký</h2><p>Ghi nhận từ lúc có nhật ký trong kho này. Ngày và kỳ tổng kết tính theo UTC+7.</p>'+content+'</section>';
}
function liveBattlePanel(c,locked){
 if(!expandedStorage()||!hasLiveBattle(c))return '';
 const b=c.battle,j=c.journey;
 const options=[['hpPill',b.p.hp<b.p.s.hp],['mpPill',b.p.mp<b.p.s.mana],['antidote',!!b.p.fx.poison]];
 const buttons=options.filter(([id])=>c.inventory[id]>0).map(([id,needed])=>action('use:'+id,
  esc(GOODS[id].name)+' ×'+formatN(c.inventory[id]),'pill','btn secondary',
  disabled(!needed||locked||j.locked[id]||b.pills>=b.strategy.maxPills||(j.pillReady[id]||0)>c.lastAt)));
 const m=b.metrics;
 return '<section class="live-battle-tools" aria-label="Thao tác trong trận"><div class="arena-details">'+
  '<span>Gây '+formatN(b.damageDealt||0)+' sát thương</span><span>Nhận '+formatN(b.damageTaken||0)+' sát thương</span>'+
  (m?'<span>Bạo kích '+formatN(m.playerCrits)+' · Né '+formatN(m.playerDodges)+'</span>':'')+'</div>'+
  '<div class="rowbuttons">'+buttons.join('')+btnNav('bag','Mở túi đồ')+'</div></section>';
}
function battleControls(c,locked){
 if(!canManualBattle(c))return '';
 const b=c.battle,manual=b.manualControl;
 const mode=action('battleControl:'+(manual?'auto':'manual'),manual?'Bật tự động':'Điều khiển thủ công','swords','btn secondary',disabled(locked));
 if(!manual)return '<div class="rowbuttons below">'+mode+'</div>';
 const options=manualBattleOptions(c),queued=options.find(option=>option.key===b.manualCommand);
 return '<section class="live-battle-tools" aria-label="Điều khiển thủ công"><div class="panelhead"><h3>Điều khiển thủ công</h3>'+mode+'</div>'+
  '<p role="status" class="manual-battle-state">'+esc(queued?'Lượt kế tiếp dùng '+queued.name+'.':'Chọn hành động cho lượt kế tiếp. Đối thủ tiếp tục theo nhịp trận.')+'</p>'+
  '<div class="rowbuttons manual-action-grid">'+options.map(option=>{
   const cost=option.cooldown?' · '+Math.ceil(option.cooldown/1000)+' giây':option.mana?' · '+formatN(option.mana)+' MP':'';
   return action('battleAction:'+option.key,esc(option.name+cost),'sword','btn secondary',
    disabled(locked||!option.ready)+' aria-pressed="'+(b.manualCommand===option.key)+'"');
  }).join('')+'</div></section>';
}
const disabled=(flag)=>flag?'disabled':'';
const select=(id,data,value)=>'<select id="'+id+'" data-choice="'+id+'" aria-label="'+({opponent:'Đối thủ',cat:'Loại vật phẩm',order:'Sắp xếp',storeCat:'Danh mục cửa hàng',speed:'Tốc độ hiển thị'}[id]||id)+'">'+Object.entries(data).map(([k,v])=>'<option value="'+k+'" '+(String(value)===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
const btnNav=(page,label)=>'<button class="btn secondary" data-nav="'+page+'">'+label+'</button>';
const head=(name,extra='')=>'<div class="panelhead"><h2>'+name+'</h2>'+extra+'</div>';
const row=(inner)=>'<div class="rowbuttons">'+inner+'</div>';
const chip=(i,c='jade')=>'<span class="bigicon '+c+'">'+ico(i,24)+'</span>';
const time=t=>Math.ceil(t/1000)+' giây';
export function battleStatusStrip(c,page,ctx){
 if(page==='combat'||!c||!hasLiveBattle(c))return '';
 const b=c.battle,f=c.journey.farm,enemy=ENEMIES[b.squad?.[b.focus]?.id??b.id];
 const locked=!!ctx.readonly||ctx.writerStatus?.mine===false;
 const health=(label,actor)=>'<div class="battle-strip-vitals"><span>'+label+'</span><b>'+formatN(actor.hp)+' / '+formatN(actor.s.hp)+'</b><progress aria-label="'+label+'" value="'+actor.hp+'" max="'+actor.s.hp+'"></progress></div>';
 return '<section class="panel battle-strip" aria-label="Trạng thái trận đang diễn ra">'+
   '<div class="battle-strip-title"><strong>'+esc(enemy.name)+'</strong>'+qualityBadge(b.encounterProfile)+'<small>'+rankName[enemy.rank]+(b.paused?' · Trận đã tạm dừng · ':' · Đang giao chiến · ')+time(b.elapsed)+
     (f.active?' · Đã hạ '+formatN(f.session.kills??f.session.wins)+' trong phiên săn':'')+'</small></div>'+
   '<div class="battle-strip-bars">'+health('Sinh lực nhân vật',b.p)+health('Sinh lực đối thủ',b.e)+'</div>'+
   '<div class="battle-strip-controls">'+btnNav('combat','Mở trận')+
     aBtn('pauseFeed',ctx.paused?'Hiện lại diễn biến':'Dừng hiển thị',ctx.paused?'play':'pause')+pauseControl(c,locked)+
     (f.active?action('farmStop','Dừng săn sau trận','pause','btn secondary',disabled(locked)): '')+'</div>'+
   (ctx.paused?'':'<p class="battle-strip-log">'+esc(b.last)+'</p>')+'</section>';
}
const nameGear=g=>GEAR[g.base].name+(g.plus?' +'+g.plus:'')+(g.bossMark?' · '+BOSS_MARKS[g.bossMark.role].name:'');
export function selectedEnemy(c,ctx){const a=AREAS[c.journey.area],id=c.battle?.id||(ENEMIES[ctx.enemy]?.area===a.id&&(!['hidden'].includes(ENEMIES[ctx.enemy].rank)||c.journey.hidden[a.id])?ctx.enemy:a.enemies[0]);return ENEMIES[id]}
export function summary(c){const j=c.journey,ss=stats(c),eq=Object.values(j.equipped);return '<section class="panel spaced"><div class="panelhead"><span class="leading">'+ico('swords')+'<h2>Hành trình chiến đấu</h2></span>'+pill(j.farm.active?'Săn liên tục':c.battle?'Đang chiến đấu':c.training?'Tĩnh tọa':'Đang nghỉ','compass')+'</div><div class="statgrid">'+smallStat('Chỉ số tham chiếu',formatN(power(ss)),'swords','gold')+smallStat('Khu vực',AREAS[j.area].name,'pin')+smallStat('Boss đã thắng',Object.values(j.bosses).reduce((n,b)=>n+b.wins,0),'shield','purple')+smallStat('Linh thạch kiếm được',formatN(j.earned),'gem','gold')+'</div><details class="fold"><summary>Trang bị và vật phẩm hiếm</summary>'+details([['Đang sử dụng',eq.length+' / '+Object.keys(EQUIP_SLOTS).length+' ô'+(eq.length?' · '+eq.slice(0,5).map(id=>esc(nameGear(findGear(c,id)))).join(', ')+(eq.length>5?'…':''):'')],['Vật phẩm hiếm gần nhất',esc(j.latestRare||'Chưa nhận được')]])+'</details></section>'}
export function changesView(){return '<article class="panel change-note"><h2>V0.4.28 · Chiến đấu vô hạn – Vạn vật khai linh</h2><p>Trong kho mở rộng, bạn có thể ra đòn thủ công, đổi đồng hành và nâng trang bị khi trận đang diễn ra. Trận đặc biệt sẽ áp dụng đội hình mới sau khi chốt kết quả.</p><p>Khám phá 12 chủng quái, chín phẩm chất và tám độ khó. Thử sức với Boss thế giới, xem Trảm Yêu Nhật Ký và mở túi đến 2.000 ô.</p><p>Để chơi tiếp từ R22, vào Cài đặt, chọn “Tạo bản sao vào kho mở rộng”, rồi chọn “Mở kho mở rộng”. Hai kho lưu tiến độ riêng.</p></article><article class="panel change-note"><h2>V0.4.27 · Vật phẩm và tiến trình</h2><p>377 vật phẩm có hình minh họa riêng. Tự động chế tạo giữ vật phẩm yêu thích và các lô phẩm chất cao.</p><p>Giảm tiêu hao linh lực và hồi chiêu áp dụng cho cả kỹ năng cơ bản, đạo thuật và cấu hình kỹ năng. Các chương mới kết thúc ở nhiệm vụ thứ 20; quyền mở chương đã nhận vẫn được giữ.</p><p>Khôi lỗi hồi năng lượng theo đúng thời gian tu luyện, kể cả khi lưu, tải lại hoặc chơi ngoại tuyến. Linh thú giữ phần tu vi lẻ qua mỗi lần lưu và tải. Đội hình đồng hành được giữ cố định khi đang giao chiến.</p><p>Vật tư dùng cho đồng hành được trừ đúng số lượng và phẩm chất. AUTO giữ vật phẩm phẩm chất cao; đột phá chỉ dùng đan quý khi đã chọn phẩm tương ứng. Tề Chứng Đạo và Kỷ Vọng có chân dung riêng.</p></article><article class="panel change-note"><h2>V0.4.26 · Vạn Pháp Sơn Hà</h2><p>Lực chiến tính từ chiến đấu mô phỏng của toàn đội. Tăng lực chiến nhanh theo ngân sách, giữ vật phẩm dự trữ và có thể dừng. Thư viện 600 kỹ năng phục vụ nhân vật cùng các đồng hành; trang bị chủ sở hữu, huyết mạch và Bách Nghệ có tiến độ riêng.</p><p>Phàm Giới mở 55 địa điểm, 220 nhiệm vụ chính, 330 nhiệm vụ phụ, 200 NPC và 110 thí luyện. Nhiệm vụ và thí luyện nhận thưởng một lần theo tiến trình thực tế.</p><p>Bộ ảnh mới gồm 8 tranh vùng, 3 hình đan, 3 chân dung boss và 18 chân dung vai trò NPC. Năm tab chính giúp đi tới Tu luyện, Chiến đấu, Sơn Hà và Bách Nghệ nhanh hơn. Bản lưu cũ được giữ bản gốc trước lần ghi nâng cấp.</p></article><article class="panel change-note"><h2>V0.4.25 · Đan Các &amp; Họa Cảnh Đồng Hành</h2><p>Đan Các bổ sung 30 ID đan tu luyện với 180 biến thể phẩm chất. Theo dõi tuyến truyện 44 nhiệm vụ, mở mốc giao chiến tối đa 20 đối thủ và 20 kinh mạch trên Site.</p><p>Ngự Thú Viên, Cơ Quan Đường, Trận Pháp và Hắc Phong Lâm có bốn tranh mới; Thanh Vân Linh Hồ cùng Mộc Ngẫu Cơ Quan có chân dung riêng. Biểu tượng đồng hành, vật phẩm và mười hiệu ứng chiến đấu được phân biệt rõ hơn.</p><p>Tiến trình và dữ liệu lưu hiện có tiếp tục được giữ. Các thay đổi phát hành tại Site chính thức.</p></article><article class="panel change-note"><h2>V0.4.24 · Năm Gói Phàm Giới</h2><p>Hoàn tất tích hợp năm gói phát triển Phàm Giới với 300 mục R3 được truy xuất theo ID: hành trình tu luyện, vận hành đồng hành, kế hoạch tài nguyên, chiến thuật và trải nghiệm sử dụng. Các công cụ mới dùng cùng tiến trình nhân vật và nguyên tắc lưu trữ của Site.</p></article><article class="panel change-note"><h2>V0.4.12 · Đạo Lộ Phàm Giới</h2><p>Tám mục mới gom kế hoạch tu hành, phân tích tu luyện, chiến thuật, trang bị, đồng hành, tài nguyên, mục tiêu và thí luyện. Đặt đích, xem chi phí rồi thực hiện; Thiên Cơ, sản xuất và quét tháp dùng lịch đã lưu cùng giới hạn riêng.</p><p>Tạo mục tiêu tối đa tám bước, lưu cấu hình đồng hành, rèn theo ngân sách, theo dõi chiến đấu và vật phẩm thực nhận. Kỳ ngộ có nhánh nối tiếp, thí luyện có điều kiện riêng và quét các tầng đã vượt bằng trận thật. Bật ngoại tuyến riêng cho mỗi kế hoạch khi muốn dùng.</p><p>Bản lưu cũ có bản gốc trước lần ghi nâng cấp. Phàm Giới, bộ luật tu luyện Beta và các giới hạn phát triển hiện có tiếp tục được giữ.</p></article><article class="panel change-note"><h2>V0.4.11 · Tu Luyện và Đột Phá</h2><p>Áp dụng hệ tu luyện và đột phá của Beta: mười cấp nhập môn dùng nguyên liệu; cấp nhỏ có phí linh thạch; bạo kích tu vi thay đổi theo cảnh giới. Tĩnh tâm miễn phí 30 giây để bồi dưỡng đạo tâm và chuẩn bị đột phá hoàn mỹ; hoàn thành khảo nghiệm khi đến đại bình cảnh.</p><p>Màn hình Tu luyện hiển thị nguyên liệu, nguồn tìm kiếm, điều kiện còn thiếu và dự trữ tự động. Đột phá thực hiện sau khi kết thúc hoạt động đang bận. Nhân vật, trang bị và tiến trình hiện có được bảo toàn khi cập nhật.</p></article><article class="panel change-note"><h2>V0.4.10 · Thiên Cơ Đồng Hành</h2><p>Thiên Cơ Tự Vận điều phối 24 tác vụ theo ngân sách và sáu chiến lược. Mở Động Phủ Thiên Cơ, Kỳ ngộ hằng ngày, Vấn Đạo Tháp và Tu Hành Ký. Xem trước bản nhập, quản lý bản sao và chuyển quyền điều khiển giữa các thẻ trình duyệt trong Cài đặt.</p><p>Lò Rèn, đồng hành, Tiên Đạo Các, đồ giám và nhiệm vụ tiếp tục trên nền Phàm Giới Mở Rộng.</p></article><article class="panel change-note">'+pill('V0.4.9 · Phàm Giới Mở Rộng','sparkle','gold')+'<h2>Bách Luyện Đồng Hành</h2><p>Mở Lò Rèn (+50 cường hóa, 25★ tinh luyện, tẩy luyện, khảm 3 ngọc, dung hợp phẩm chất, cộng hưởng 6 trục), 44 Linh Thú, 16 Khôi Lỗi, 12 Trận Pháp, 8 Pháp Bảo Riêng, 12 Cơ Duyên Phối Hợp, Đồ Giám 7 danh mục, Nhiệm vụ Ngày/Tuần và Truy xuất nguồn gốc mọi vật phẩm.</p></article><article class="panel change-note"><h2>Nghịch Thiên Tu Đạo · V0.4.1 RC1</h2><p>Tu luyện theo cấp và kỳ, quản lý phẩm chất trong túi đồ và lịch luyện theo đội hình tại 11 vùng Phàm Giới.</p></article><article class="panel change-note"><h2>Thiên Tài Địa Bảo · V0.4.0 RC1</h2><p>Bách Nghệ mở thu thập, chế tạo và linh điền. Tại Thương hội, đạo hữu có thể giao đơn hoặc đặt giá với NPC. Bản lưu cũ được sao lưu trước khi chuyển đổi.</p></article>'+ '<article class="panel change-note">'+pill('V0.3.0 · Bản thử nghiệm','scroll','gold')+'<h2>Vạn Pháp Quy Tông</h2><p>RC.3 · Tu luyện tiếp diễn khi chiến đấu, săn quái và bế quan. Mỗi giây có 10% cơ hội nhận gấp đôi tu vi tu luyện.</p><p>Tàng Kinh Các mở cửa. Chọn trường phái, học bí tịch và trang bị thần thông để xây dựng lối chơi riêng.</p><ul><li>Khai mở kinh mạch, bồi dưỡng thiên phú và củng cố căn cơ.</li><li>Ngộ đạo, dung hợp công pháp và nhận truyền thừa theo tiến trình thực tế.</li><li>Ô lưu cũ có bản sao trước khi nâng cấp. Các trận đang dở tiếp tục theo trạng thái đã lưu.</li></ul></article><article class="panel change-note">'+pill('V0.2.0','scroll','gold')+'<h2>Bước Vào Tu Chân</h2><p>Nhất kiếm nhập thế – Vạn lý cầu đạo.</p><ul><li>Mở 11 khu vực Phàm Giới, 55 đối thủ ngoài Boss, 11 Boss khu vực và 11 Boss ẩn.</li><li>Chiến đấu theo tốc độ, linh lực và kỹ năng. Săn liên tục có giới hạn số trận và điều kiện dừng.</li><li>Thu thập trang bị, pháp bảo, giao dịch với thương nhân và cường hóa đến +15.</li><li>Thành tựu, lịch sử phiên săn và thu hoạch ngoại tuyến được lưu theo nhân vật.</li><li>Bản cập nhật giữ lại bản gốc khi chuyển đổi ô lưu Khởi Nguyên. Trận cũ đang dở kết thúc theo luật V0.1.0.</li></ul></article>'}
export function worldView(c,ctx={}){
 const a=c?AREAS[c.journey.area]:AREAS.village,groups=[['center','Trung tâm'],['road','Đường tuần tra'],['herbal','Vườn linh thảo'],['mine','Mạch khoáng'],['ruins','Di tích']];
 const openAreas=Object.values(AREAS).filter(z=>c?areaOpen(c,z):z.realm===0&&!z.parentId);
 const pinState=c?(ctx?.mapPinStore||mapPinStore).snapshot(c):null;
 return (masterRegionBanner(a.id,a.name,a.desc)||regionBanner(a.parentId||a.id,a.name,a.desc))+(c?mapPinsPanel(c,{state:pinState}):'')+'<section class="block">'+head('Sơn Hà',pill(openAreas.length+' / '+Object.keys(AREAS).length+' địa điểm','compass'))+groups.map(([type,label])=>{
  const rows=openAreas.filter(z=>(z.districtType||'center')===type);
  return '<details class="panel spaced" '+((a.districtType||'center')===type?'open':'')+'><summary>'+label+' · '+rows.length+' đã mở</summary><div class="zones">'+rows.map(z=>{
   const active=c?.journey.area===z.id;
   return '<article class="panel zone '+(active?'chosen':'')+'"><div class="panelhead">'+chip(z.icon||'mountain','jade')+pill(active?'Đang ở đây':'Đã mở','pin')+'</div><h3>'+z.name+'</h3><p>'+z.desc+'</p><div class="zonefact">'+ico('mountain',14)+' '+STAGES[z.stage].name+' <span>·</span> Khám phá '+Math.min(100,Math.round((c?.journey.visits[z.id]||0)*10))+'%</div><details class="fold"><summary>Yêu thú và tài nguyên</summary>'+details([['Bãi săn',z.enemies.length+' đối thủ trong vùng'],['Boss',ENEMIES[z.boss].name],['Vật phẩm đặc trưng',GOODS[z.resource].name],['Linh khí / nguy hiểm','×'+fmt(z.density)+' / '+z.danger]])+'</details>'+(pinState?mapPinButton(z.id,pinState.ids,pinState):'')+action('visit:'+z.id,active?'Vào bãi săn':'Đến địa điểm','compass','btn secondary wide',disabled(!c||c.battle||c.journey.farm.active))+'</article>';
  }).join('')+'</div>'+(rows.length?'':'<p class="muted">Hoàn thành mốc mở đầu của chương để khám phá các địa điểm trong vùng.</p>')+'</details>';
 }).join('')+'</section>';
}

function latestBattleResult(record){
 const loot=record.loot,enemy=ENEMIES[record.id];
 const items=Object.entries(loot.quantities??{}).filter(([id])=>Object.hasOwn(GOODS,id));
 const extra=loot.items.filter(name=>!items.some(([id,count])=>name===count+' '+GOODS[id].name));
 const rows=[['Thời gian',time(record.elapsed)],['Sát thương gây ra',record.damageDealt],['Sát thương nhận vào',record.damageTaken],['Lượt',record.actions],['Bạo kích của nhân vật',record.metrics?.playerCrits],['Linh thạch','+'+formatN(loot.stones)],['Tu vi','+'+qiN(loot.qi)],['Vật phẩm trong kho chờ',loot.parked],['Lượt rơi thêm',loot.extraDraws],['Thiên Đạo Chiếu Cố',loot.pity==='guaranteed'?'Đã nhận trang bị bảo đảm':undefined]].filter(([,value])=>value!=null);
 const cards=items.map(([id,count])=>{
   const item=GOODS[id];
   return '<button type="button" class="battle-loot-item quality-item" data-rank="'+item.rarity+'" data-act="item:'+id+'">'+
     renderItemArt(id,item.icon,item.rarity,36)+ranked(item.name,item.rarity)+' <b>×'+formatN(count)+'</b></button>';
 }).join('');
 return '<section class="panel battle-result spaced"><div class="panelhead"><div><h2>'+({win:'Trảm yêu thành công',loss:'Trận chiến thất bại',retreat:'Đã rút lui'}[record.result])+'</h2><p>'+esc(enemy.name)+'</p></div>'+btnNav('bag','Mở túi đồ')+'</div>'+
   details(rows)+(cards?'<div class="battle-loot-items">'+cards+'</div>':'')+(extra.length?'<ul>'+extra.map(name=>'<li>'+esc(name)+'</li>').join('')+'</ul>':'')+'</section>';
}

function fighter(name,stage,icon,color,hp,mp,s,fx,entityId){return '<div class="fighter">'+(entityId?masterArtThumb('enemy',entityId,64):chip(icon,color))+'<div class="fighter-name"><h3>'+esc(name)+'</h3><small>'+stage+'</small></div><div class="vitals"><label>Sinh mệnh <b>'+hp+' / '+s.hp+'</b></label>'+meter(hp,s.hp,'red')+'<label>Linh lực <b>'+mp+' / '+s.mana+'</b></label>'+meter(mp,s.mana,'blue')+'</div><div class="fighter-stats"><span>Lực chiến <b>'+formatN(power(s))+'</b></span><span>Công kích <b>'+formatN(s.atk)+'</b></span><span>Phòng ngự <b>'+formatN(s.def)+'</b></span></div><div class="effects">'+Object.entries(fx||{}).map(([k,v])=>effectChip(k,EFFECTS[k]||k,v.stacks)).join('')+'</div></div>'}
export function combatView(c,ctx){const j=c.journey,b=c.battle,a=AREAS[j.area],s=stats(c),e=selectedEnemy(c,ctx),focusedEnemy=b?.squad?ENEMIES[b.squad[b.focus].id]:e,ss=b?.model===2?b.e.s:foeStats(c,e.id);const f=j.farm,last=j.lastFight;const locked=!!ctx.readonly||ctx.writerStatus?.mine===false,work=!!c.trades?.mine||c.trades?.queue.some(z=>z.mode==='active'&&['RUNNING','QUEUED'].includes(z.status)),preparing=!!c.dao.study||work,busy=breakthroughBusy(c);const msg=c.dao.study?'Hãy kết thúc bế quan trước.':work?'Hãy kết thúc khai khoáng hoặc sản xuất chủ động trước.':gate(c,e);
 const ids=[...a.enemies,a.boss,...(j.hidden[a.id]?[a.hidden]:[])];const old=!!(b&&!b.model);
 const options=Object.fromEntries(ids.map(id=>[id,ENEMIES[id].name+' · '+rankName[ENEMIES[id].rank]]));
 const adv=advanceInfo(c),curQi=BigInt(c.qi),qiPct=adv.need>0n?(curQi>=adv.need?100:Number(curQi*10000n/adv.need)/100):100;
 const sys=getSystems(c),sp=sys.spirit.active&&SPIRITS[sys.spirit.active],comp=getCompanions(c);
 const pet=comp.activePet&&BEAST_SPECIES[comp.activePet],pup=comp.activePuppet&&PUPPET_SPECIES[comp.activePuppet],fm=comp.activeFormation&&BATTLE_FORMATIONS[comp.activeFormation],art=comp.activeArtifact&&NATAL_ARTIFACTS[comp.activeArtifact];
 return '<div class="arena-top"><div class="rowbuttons">'+pill(a.name,'pin','gold')+(sp?pill(sp.name+' (Cấp '+(sys.spirit.levels[sp.id]||1)+')','sparkle','purple'):'')+(pet?pill('Thú: '+pet.name,'beast','jade'):'')+(pup?pill('Khôi lỗi: '+pup.name,'puppet','purple'):'')+(fm?pill('Trận: '+fm.name,'formation','gold'):'')+(art?pill('Bản mệnh: '+art.name,'natal','gold'):'')+'</div><div class="rowbuttons">'+btnNav('world','Đổi khu vực')+aBtn('tactics','Chiến thuật','settings')+'</div></div>'+
 '<section class="panel arena-cultivate"><div class="arena-cult-head"><div><b>Tu luyện · Đột phá</b><small> · '+levelTitle(c)+' · '+qiN(c.qi)+' / '+qiN(adv.need)+' (+'+fmt(s.rate)+'/s)</small></div><div class="rowbuttons">'+action('train',c.training?'Tạm dừng tu':'Bật tu luyện',c.training?'pause':'play','btn secondary',disabled(locked))+action('break',busy?'Chờ kết thúc hoạt động':adv.ready?(b?'Đột phá trong trận':'Chuẩn bị đột phá'):'Chưa đủ điều kiện','sparkle','btn amber',disabled(!adv.ready||busy||locked))+'</div></div>'+meter(qiPct,100,'jade')+(busy?'<p class="muted">Đột phá khả dụng sau khi kết thúc hoạt động đang bận.</p>':b?'<p class="muted">Đột phá giữ trận đang diễn ra. Sinh mệnh và linh lực hiện tại không được hồi đầy.</p>':'')+'</section>'+
 '<section class="panel arena spaced">'+head('Đấu trường',pill(b?(b.paused?'Trận đã tạm dừng':'Đang giao chiến'):'Sẵn sàng',b?'swords':'shield',b?'gold':'jade'))+
 encounterSettings(c,a,e,s,locked)+
 (!b?'<div class="bagtools"><label>Đối thủ cùng trận '+select('packSize',Object.fromEntries(Array.from({length:battlePackCap(c)},(_,i)=>[i+1,i+1])),j.packSize||1)+'</label><label>Ưu tiên mục tiêu '+select('targetPriority',priorities,j.targetPriority||'weak')+'</label></div>':'')+
 (b?.masterRules>=2?masterCombatGrid(c):b?.squad?'<p>Đã hạ '+b.squad.filter(u=>!u.actor.hp).length+' / '+b.squad.length+' đối thủ</p><div class="squad-list">'+b.squad.map(u=>'<div><b>'+esc(ENEMIES[u.id].name)+'</b><small>'+roles[u.role][0]+' · '+u.position+' · '+(u.dormant?'Chờ triệu hồi':u.actor.hp?'HP '+u.actor.hp+'/'+u.actor.s.hp+' · MP '+u.actor.mp:'Đã hạ')+'</small>'+meter(u.actor.hp,u.actor.s.hp,'red')+'</div>').join('')+'</div>':'')+
 '<div class="duel">'+fighter(c.name,levelTitle(c),AVATARS[c.avatar].icon,AVATARS[c.avatar].color,c.hp,j.mp,b?.p?.s||s,b?.p?.fx)+'<span class="versus">'+ico('swords',23)+'</span>'+fighter(focusedEnemy.name,STAGES[focusedEnemy.stage].title,focusedEnemy.icon,focusedEnemy.color,b?.e?.hp??b?.hp??ss.hp,b?.e?.mp??ss.mana,ss,b?.e?.fx,focusedEnemy.id)+'</div>'+
 '<div class="arena-details"><span>'+ico('clock',15)+' '+time(b?.elapsed??0)+'</span><span>'+ico('compass',15)+' '+STRATEGIES[b?.tactic||j.tactic]+'</span><span>'+ico('sword',15)+' '+(b?.phase===2?'Giai đoạn II':rankName[e.rank])+'</span><label>Tốc độ hiển thị '+'<select id="speed" data-choice="speed">'+playbackOptions(c,ctx.speed)+'</select>'+'</label></div>'+
 (b?.model===2?'<div class="arena-details"><span>Vòng '+turnState(b).round+' · '+turnState(b).actions+' lượt</span><span>Tiếp theo: '+turnState(b).next+'</span><span>Hồi chiêu: '+(turnState(b).cooldowns.map(([id,sec])=>(SKILLS[id]?.name||id)+' '+sec+'s').join(', ')||'Sẵn sàng')+'</span></div>':'')+
 liveBattlePanel(c,locked)+
 battleControls(c,locked)+
 (b?'<div class="battle-line" '+(b.model===2?'data-battle-line':'')+'>'+esc(b.model===2?(b.lines[0]?.text||b.last):b.last)+'</div>'+row((b.model===2?aBtn('pauseFeed',ctx.paused?'Tiếp tục hiển thị':'Dừng hiển thị',ctx.paused?'play':'pause'):'')+pauseControl(c,locked)+aBtn('retreat','Rút lui','shield')+(f.active?aBtn('farmStop','Dừng săn sau trận','pause'):'')):'<div class="targetline"><label>Chọn đối thủ '+select('opponent',options,e.id)+'</label>'+action('fight:'+e.id,'Xuất chiến','swords','btn primary',disabled(locked||msg||f.active||c.hp<s.hp*.25||!hasBattleLootRoom(c)))+'</div>')+
 '<p class="muted">'+esc(old?'Trận Khởi Nguyên đang tiếp tục theo luật cũ.':msg||e.desc)+'</p>'+(power(ss)>power(s)*1.16?'<p class="risk">Đối thủ có lực chiến dự kiến cao hơn đạo hữu.</p>':'')+
 '<details class="fold"><summary>Kỹ năng và bảng rơi</summary>'+details([['Kỹ năng của đạo hữu',skillList(c).map(k=>SKILLS[k].name+' ('+SKILLS[k].mp+' linh lực)').join(', ')],['Kỹ năng đối thủ',e.skills.map(k=>SKILLS[k].name).join(', ')],['Loại và ngũ hành',e.kind+' · '+ROOTS[e.element].name],['Chiến lợi phẩm',e.loot.map(x=>{const lbl=(GOODS[x.id]?ranked(GOODS[x.id].name,GOODS[x.id].rarity):{gear:'Trang bị',relic:'Pháp bảo',qi:'Tu vi',stones:'Linh thạch'}[x.id])+' '+x.min+(x.max!==x.min?'–'+x.max:'')+' ('+(b?.encounterProfile?encounterPercent(battleDropChance(c,b,x)):pct(x.chance))+')';return GOODS[x.id]?'<button class="textlink" data-act="item:'+x.id+'">'+lbl+'</button>':lbl}).join(', ')],['Tỷ lệ rơi',b?.encounterProfile?'Xác suất mỗi dòng của trận hiện tại. Chỉ nhận chiến lợi phẩm khi thắng.':'Mức cơ sở. Khí vận và độ khó điều chỉnh các phần thưởng ngẫu nhiên.']])+'</details>'+rewardRules(c,b,e,a)+'</section>'+
 (!b&&!f.active&&last?latestBattleResult(last):'')+
 huntJournalPanel(c)+
 '<div class="twogrid spaced"><section class="panel">'+head('Săn liên tục',pill(f.active?'Đang săn':'Đã dừng','compass',f.active?'jade':'blue'))+'<p>Nếu đã bật tu luyện, bạn tiếp tục nhận tu vi trong trận. Có thể chọn mục tiêu và ngưỡng an toàn trong thiết lập.</p>'+details([['Số trận đã kết thúc',f.session.battles+' / '+f.max],['Thời gian săn',duration(f.session.elapsed)],['Thắng / thua / rút lui',f.session.wins+' / '+f.session.losses+' / '+f.session.retreats],['Thu hoạch',qiN(f.session.qi)+' tu vi · '+formatN(f.session.stones)+' linh thạch'],['Vật phẩm / đan đã dùng',f.session.drops+' / '+f.session.pills],['Quái / Boss đã hạ',(f.session.kills||0)+' / '+(f.session.bosses||0)],['Chuỗi thắng cao nhất',f.session.bestStreak||0],['Lượt / sát thương',(f.session.actions||0)+' / '+(f.session.damage||0)],['Giá trị đan đã dùng',f.session.pillValue||0],['Linh thạch ròng',String(BigInt(f.session.stones)-BigInt(f.session.spent))],['Linh thạch tiêu hao',formatN(f.session.spent)],['Trạng thái',esc(f.session.reason||(f.active?'Đang săn':'Chưa có phiên kết thúc'))]])+row(action(f.active?'farmStop':'farmStart',f.active?'Dừng săn':'Bật săn liên tục',f.active?'pause':'play','btn primary',disabled(locked||!f.active&&(!!b||preparing)))+aBtn('farmConfig','Thiết lập','settings'))+'</section>'+
 '<section class="panel">'+head('Diễn biến trận đấu')+(b?.model===2||last?'<div class="battlefeed">'+(b?.lines||last.lines).slice(-5).reverse().map(l=>'<p><small>'+time(l.ms)+'</small> '+esc(l.text)+'</p>').join('')+'</div>':'<p>Diễn biến từng lượt sẽ xuất hiện khi xuất chiến.</p>')+(last?'<div class="below">'+aBtn('replay','Xem lại trận vừa qua','play')+'</div>':'')+'</section></div>'
}
function statText(key,v){return ['hp','mana','atk','def','speed','regen'].includes(key)?fmt(v):fmt(v*100)+'%'}
const statLines=o=>Object.entries(o).map(([k,v])=>STAT_NAMES[k]+' '+(v>=0?'+':'')+statText(k,v)).join(' · ');
const compactStats=g=>Object.entries(gearValues(g)).slice(0,3).map(([k,v])=>STAT_NAMES[k]+' '+(v>=0?'+':'')+statText(k,v)).join(' · ');
export function equipmentView(c,ctx={}){
 const j=c.journey,equipped=j.equipped,entries=Object.entries(EQUIP_SLOTS);
 const totalEquipped=Object.keys(equipped).length,bonuses=allBonuses(c);
 const group=Object.hasOwn(EQUIP_GROUPS,ctx?.equipGroup)?ctx.equipGroup:'all';
 const spareCount=(baseSlot)=>j.gear.filter(g=>GEAR[g.base].slot===baseSlot&&!worn(c,g)&&c.stage>=GEAR[g.base].stage).length;
 const countGroup=gKey=>entries.filter(([,v])=>v.group===gKey);
 const usedInGroup=gKey=>countGroup(gKey).filter(([k])=>equipped[k]).length;
 const bonusHtml=Object.keys(bonuses).length?'<div class="equip-bonuses">'+Object.entries(bonuses).map(([k,v])=>'<span class="equip-chip"><small>'+STAT_NAMES[k]+'</small><b>'+(v>=0?'+':'')+statText(k,v)+'</b></span>').join('')+'</div>':'<p class="muted equip-hint">Chưa có trang bị nào được lắp. Nhấn vào ô trống để chọn trang bị hoặc dùng Trang bị nhanh.</p>';
 const tabs='<div class="equip-tabs" role="tablist" aria-label="Nhóm trang bị">'+[['all','Tất cả ('+totalEquipped+'/30)'],...Object.entries(EQUIP_GROUPS).map(([k,name])=>[k,name+' ('+usedInGroup(k)+'/'+countGroup(k).length+')'])].map(([k,label])=>'<button class="equip-tab '+(group===k?'active':'')+'" data-act="equipGroup:'+k+'" role="tab" aria-selected="'+(group===k)+'">'+label+'</button>').join('')+'</div>';
 const tile=([k,spec])=>{
  const g=findGear(c,equipped[k]);
  if(g){
   const m=GEAR[g.base];
   return '<article class="slot-tile equipped quality-item" data-rank="'+g.rarity+'"><div class="slot-top"><span class="slot-badge">'+renderItemGlyph(g.base,m.icon,26,17)+'</span><div class="slot-meta"><small class="slot-label">'+spec.name+'</small><span class="slot-rank">'+RARITIES[g.rarity]+(g.gems?.length?' · '+g.gems.length+' Ngọc':'')+'</span></div><button class="slot-mini-btn" data-act="unequipSlot:'+k+'" title="Tháo '+esc(nameGear(g))+'" '+disabled(c.battle&&!hasLiveBattle(c))+'>Tháo</button></div><button class="textlink slot-item-link" data-act="item:'+g.uid+'">'+ranked(nameGear(g),g.rarity)+' '+starBadges(g.refine||0)+'</button><small class="slot-stats">'+esc(compactStats(g)||'Không có chỉ số')+'</small></article>';
  }
  const avail=spareCount(spec.slot);
  return '<article class="slot-tile empty"><div class="slot-top"><span class="slot-badge empty">'+ico('layers',16)+'</span><div class="slot-meta"><small class="slot-label">'+spec.name+'</small><span class="slot-empty-text">Ô trống</span></div><button class="slot-mini-btn pick" data-act="slotPick:'+k+'" '+disabled(c.battle&&!hasLiveBattle(c))+'>'+(avail?'Lắp ('+avail+')':'Chọn')+'</button></div><p class="slot-empty-hint">Nhấn để lắp '+SLOTS[spec.slot].toLowerCase()+'</p></article>';
 };
 const groupsToShow=group==='all'?Object.keys(EQUIP_GROUPS):[group];
 const sections=groupsToShow.map(gKey=>{
  const list=countGroup(gKey);
  return '<section class="equip-group"><div class="equip-group-head"><h3>'+EQUIP_GROUPS[gKey]+'</h3><span class="pill jade">'+usedInGroup(gKey)+' / '+list.length+' ô</span></div><div class="loadout">'+list.map(tile).join('')+'</div></section>';
 }).join('');
 const res=resonanceInfo(c);
 const resBanner='<div class="resonance-banner"><div><b>'+(res.active?res.active.name:'Cộng Hưởng 30 Ô Trang Bị')+'</b><small> · '+res.count+'/30 ô · +'+res.totalPlus+' · '+res.totalRefine+'★ · '+res.totalGems+' Ngọc'+(res.active?' (+'+Math.round(res.active.pct*100)+'% HP/ATK/DEF)':' (cần 6 ô để kích hoạt)')+'</small></div>'+btnNav('forge','Lò Rèn & Cộng Hưởng')+'</div>';
 return '<section class="panel equip-panel">'+head('30 Ô Loại Trang Bị Khác Nhau','<div class="rowbuttons">'+pill(totalEquipped+' / 30 ô','shield')+'</div>')+resBanner+bonusHtml+tabs+sections+row(aBtn('quick','Trang bị nhanh','swords')+btnNav('forge','Lò Rèn (+50 / 25★)')+btnNav('bag','Mở túi đồ')+(totalEquipped?action('unequipAll','Tháo tất cả','shield','btn subtle',disabled(c.battle)):''))+'</section>';
}
export function slotPickDialog(c,slotKey){
 const spec=EQUIP_SLOTS[slotKey];if(!spec)throw Error('Ô trang bị không tồn tại.');
 const j=c.journey,cur=findGear(c,j.equipped[slotKey]);
 const pool=j.gear.filter(g=>GEAR[g.base].slot===spec.slot&&g.uid!==cur?.uid).sort((a,b)=>{
  const ua=c.stage>=GEAR[a.base].stage?1:0,ub=c.stage>=GEAR[b.base].stage?1:0;
  return (ub-ua)||(worn(c,a)-worn(c,b))||(score(b)-score(a));
 });
 const rows=pool.map(g=>{
  const m=GEAR[g.base],usable=c.stage>=m.stage,ws=wornSlot(c,g.uid);
  const tag=ws?'Đang ở '+EQUIP_SLOTS[ws].name:!usable?'Cần '+STAGES[m.stage].title:'Sẵn sàng';
  return '<div class="inventoryrow quality-item" data-rank="'+g.rarity+'"><span>'+renderItemGlyph(g.base,m.icon,28,18)+'</span><div class="itemtext"><b class="item-name">'+esc(nameGear(g))+'</b><small>'+RARITIES[g.rarity]+' · '+esc(compactStats(g))+' · '+tag+'</small></div>'+action('equipSlot:'+g.uid+':'+slotKey,ws?'Hoán đổi':cur?'Thay':'Lắp','','btn secondary',disabled(c.battle&&!hasLiveBattle(c)||!usable))+'</div>';
 }).join('');
 return dialogHead('Chọn '+spec.name,cur?'Đang mặc: '+nameGear(cur)+' · '+compactStats(cur):'Ô đang trống · '+SLOTS[spec.slot])+(rows?'<div class="slot-pick-list">'+rows+'</div>':'<p class="muted spaced">Không có '+SLOTS[spec.slot].toLowerCase()+' khác trong hành trang.</p>')+'<div class="dialogactions">'+(cur?action('unequipSlot:'+slotKey,'Tháo ô này','shield','btn secondary',disabled(c.battle&&!hasLiveBattle(c))):'')+btnNav('bag','Mở túi đồ')+'</div>';
}
function renderSourcesSection(c,key){
 const list=resolveItemSources(c,key);
 if(!list.length)return '';
 return '<div class="spaced"><h3>Nguồn gốc & Đi tới nơi nhận</h3><div class="sys-list">'+list.map(s=>'<div class="sys-row '+(s.unlocked?'done':'')+'"><div><b>'+esc(s.label)+'</b><small>'+esc(s.detail)+'</small></div>'+action('jumpSrc:'+s.jump,s.btn,'target',s.unlocked?'btn primary':'btn secondary',disabled(!s.unlocked))+'</div>').join('')+'</div></div>';
}
export function itemDialog(c,key){const [id]=key.split('@');const lot=key.includes('@')?bagRows(c).find(x=>x.key===key):null;const marks=aBtn('bagStar:'+id,favorite(c,id)?'Bỏ yêu thích':'Yêu thích')+aBtn('bagPin:'+id,c.journey.bagPins?.[id]?'Bỏ ghim':'Ghim');const j=c.journey,g=findGear(c,id);if(!g){const m=GOODS[id];if(!m)throw Error('Không tìm thấy vật phẩm.');return '<div class="dialoghead"><div style="display:flex;align-items:center;gap:12px">'+renderItemArt(id,m.icon,m.rarity,44)+'<div><h2>'+ranked(m.name,m.rarity)+'</h2><p>'+RARITIES[m.rarity]+' · '+CAT[m.category]+'</p></div></div><button data-act="close" class="roundbtn" aria-label="Đóng">'+ico('x',18)+'</button></div>'+details([['Tác dụng',m.desc],['Số lượng',c.inventory[id]||0],...(lot?[['Lô đang xem',lot.n+' món · ★ '+lot.grade+(lot.mark!=null?' · Đan văn '+lot.mark:'')]]:[]),['Công thức liên quan',Object.values(RECIPES).filter(r=>r.output===id||Object.hasOwn(r.input,id)).map(r=>r.name).join(', ')||'—'],['Nguồn gần nhất',esc(j.received[id]?.source||'Hành trang ban đầu')],['Giao dịch',catalog[id]?'Giá tham khảo '+catalog[id].price+' LT · bán ở Thương hội':m.buy===null?'Di vật được bảo vệ':'Bán '+m.price+' linh thạch'],...(catalog[id]?.category==='pill'?[['Đan độc hiện tại',c.trades.poison+' / 100'],['Đan văn cao nhất',(c.trades.merit['mark_'+id]||0)+' / 9']]:[]),...(m.effect?[['Hồi sử dụng',time(m.cooldown)],['Thời gian tác dụng',m.duration?time(m.duration):'Tức thời']]:[])])+row(marks+(m.effect?aBtn('use:'+id,'Sử dụng','leaf'):'')+(catalog[id]?.category==='treasure'?tradeButton('Dùng kỳ vật','treasure',{id}):'')+aBtn('lock:'+id,j.locked[id]?'Mở khóa':'Khóa','shield')+(m.buy===null?'':aBtn('sellOne:'+id,'Bán theo số lượng','gem')))+renderSourcesSection(c,id)}
 const m=GEAR[g.base],pool=slotsOf(m.slot),ws=wornSlot(c,g.uid),freeSlot=pool.find(k=>!j.equipped[k]);
 const targetSlot=ws||freeSlot||pool.slice().sort((a,b)=>(score(findGear(c,j.equipped[a]))||0)-(score(findGear(c,j.equipped[b]))||0))[0];
 const old=ws?null:findGear(c,j.equipped[targetSlot]);
 const slotSummary=ws?'Đang mặc ở '+EQUIP_SLOTS[ws].name:freeSlot?'Ô trống ('+EQUIP_SLOTS[freeSlot].name+' · còn '+pool.filter(k=>!j.equipped[k]).length+'/'+pool.length+' ô)':'Đã đầy '+pool.length+' ô (sẽ thay '+EQUIP_SLOTS[targetSlot].name+': '+esc(nameGear(old))+')';
 const diffLines=ws?statLines(gearValues(g)):statLines(Object.fromEntries(Object.keys({...gearValues(g),...old&&gearValues(old)}).map(k=>[k,(gearValues(g)[k]||0)-(old?gearValues(old)[k]||0:0)])));
 return '<div class="dialoghead"><div style="display:flex;align-items:center;gap:12px">'+renderItemArt(g.base,m.icon,g.rarity,44,g.plus?'+'+g.plus:'')+'<div><h2>'+ranked(nameGear(g),g.rarity)+' '+starBadges(g.refine||0)+'</h2><p>'+RARITIES[g.rarity]+' · '+m.kind+'</p></div></div><button data-act="close" class="roundbtn" aria-label="Đóng">'+ico('x',18)+'</button></div><p>'+m.desc+'</p>'+details([['Điều kiện',STAGES[m.stage].title],['Cá thể',g.uid+' · Cấp '+g.level],['Tinh luyện / Ngọc',(g.refine||0)+'/25★ · '+(g.gems?.length||0)+'/3 lỗ ngọc'],['Chỉ số',statLines(gearValues(g))],['Vị trí ô',slotSummary],[ws?'Đang đóng góp':'Thay đổi khi lắp',diffLines],['Nguồn nhận',esc(g.source)],['Giá bán',saleValue(g)+' linh thạch']])+row(marks+(ws?aBtn('unequip:'+id,'Tháo ('+EQUIP_SLOTS[ws].name+')','swords'):action('equip:'+id,'Trang bị'+(freeSlot?'':' ('+EQUIP_SLOTS[targetSlot].name+')'),'swords','btn secondary',disabled(c.stage<m.stage)))+aBtn('lock:'+id,g.locked?'Mở khóa':'Khóa','shield')+aBtn('enhance:'+id,'Cường hóa','flame')+aBtn('openForge:'+id,'Lò Rèn','hammer')+aBtn('sellOne:'+id,'Bán','gem')+aBtn('salvageOne:'+id,'Phân giải','layers'))+renderSourcesSection(c,g.uid)}
export function upgradeDialog(c,g){const a=upgradeInfo(c,g);return dialogHead('Cường hóa '+esc(GEAR[g.base].name),'+'+g.plus+' → +'+a.next)+details([['Thành công',pct(a.chance)],['Linh thạch',a.stones+' / có '+formatN(c.stones)],...Object.entries(a.cost).map(([id,n])=>[GOODS[id].name,n+' / có '+(c.inventory[id]||0)]),['Hiện tại',statLines(gearValues(g))],['Sau thành công',statLines(gearValues(g,a.next))],['Thất bại','Tiêu hao chi phí, giữ nguyên vật phẩm và cấp cường hóa.']])}
export function shopView(c,ctx){const cat=ctx.storeCat||'pill';const pool=cat==='gear'?Object.values(GEAR).filter(g=>g.stage<=c.stage&&g.slot!=='relic'):Object.values(GOODS).filter(g=>g.buy!==null&&(cat==='pill'?g.effect:['ore','material','core'].includes(g.category)));return '<section class="panel shophead">'+chip('gem','gold')+'<div><h2>Thương nhân Vân Du</h2><p>Thanh Vân Thôn · '+formatN(c.stones)+' linh thạch</p></div>'+btnNav('bag','Bán từ túi đồ')+'</section><div class="block">'+head('Quầy hàng',select('storeCat',{pill:'Đan dược và linh thảo',gear:'Trang bị cơ bản',mats:'Nguyên liệu'},cat))+'<div class="cardgrid">'+pool.map(m=>'<article class="panel shopitem">'+renderItemArt(m.id,m.icon,m.rarity,44)+'<h3>'+ranked(m.name,m.rarity)+'</h3><p>'+m.desc+'</p><small>Mua '+shopPrice(m.id)+' · Bán '+m.price+' linh thạch</small><div class="rowbuttons">'+aBtn('purchase:'+m.id,'Chọn số lượng','bag')+aBtn('item:'+m.id,'Chi tiết','info')+'</div></article>').join('')+'</div></div>'}
export function achievementView(c){return '<section class="panel spaced"><div class="panelhead"><div><h2>Nhiệm vụ Ngày / Tuần & Đồ Giám</h2><p>Nhận thưởng hoạt động hàng ngày, chính tuyến và thành tựu mở rộng Phàm Giới.</p></div>'+btnNav('codex','Mở Đồ Giám & Nhiệm vụ')+'</div></section><div class="cardgrid spaced">'+achievements.map(a=>{const done=c.journey.claimed.includes(a.id),val=achievedValue(c,a.key),value=Math.max(0,Math.min(a.goal,val));return '<article class="panel ach">'+chip(done?'check':'star',done?'jade':'gold')+'<h3>'+a.name+'</h3><p>'+({fights:'Tham chiến',wins:'Đánh thắng',bosses:'Hạ Boss',quality:'Nhận phẩm chất',plus:'Cường hóa',areas:'Ghé khu vực'}[a.key])+' '+(a.key==='quality'?RARITIES[a.goal]:a.goal)+'</p>'+meter(value,a.goal)+(action('claim:'+a.id,done?'Đã nhận':'Nhận '+a.reward+' linh thạch',done?'check':'gem','btn secondary wide',disabled(done||val<a.goal)))+'</article>'}).join('')+'</div>'}
export function tacticDialog(c){const j=c.journey,s=j.strategy;const field=(k,label,min,max)=>'<label>'+label+'<input name="'+k+'" type="number" min="'+min+'" max="'+max+'" value="'+s[k]+'" required></label>';return dialogHead('Chiến thuật tự động','Áp dụng từ trận kế tiếp.')+'<form id="tacticform"><label>Chiến thuật<select name="tactic">'+Object.entries(STRATEGIES).map(([k,v])=>'<option value="'+k+'" '+(j.tactic===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><div class="formgrid">'+field('hp','Dùng đan khi máu ≤ (%)',0,100)+field('mp','Dùng đan khi linh lực ≤ (%)',0,100)+field('retreat','Rút lui khi máu ≤ (%)',0,100)+field('maxPills','Đan tối đa mỗi trận',0,20)+field('guard','Ưu tiên phòng thủ dưới (%)',0,100)+'</div><fieldset><legend>Thứ tự kỹ năng cho Tùy chỉnh</legend><div class="formgrid">'+s.priority.map((id,i)=>'<label>Ưu tiên '+(i+1)+'<select name="pr'+i+'">'+skillList(c).map(k=>'<option value="'+k+'" '+(k===id?'selected':'')+'>'+SKILLS[k].name+'</option>').join('')+'</select></label>').join('')+'</div></fieldset><button class="btn primary">Lưu chiến thuật</button></form>'}
export function farmDialog(c){const f=c.journey.farm,p={...huntDefaults,...f.policy},a=AREAS[c.journey.area];
 const num=(id,label,max)=>'<label>'+label+'<input type="number" name="'+id+'" min="'+(id==='size'?1:0)+'" max="'+max+'" value="'+p[id]+'" required></label>';
 const options=(k,data)=>'<select name="'+k+'">'+Object.entries(data).map(([id,label])=>'<option value="'+esc(id)+'" '+(p[k]===id?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>';
 const policy='<label>Kiểu săn'+options('mode',huntModes)+'</label><label>Vùng săn<select name="area">'+Object.values(AREAS).filter(z=>areaOpen(c,z)).map(z=>'<option value="'+z.id+'" '+(z.id===a.id?'selected':'')+'>'+z.name+'</option>').join('')+'</select></label>'+num('size','Số quái tối đa',battlePackCap(c))+num('minHp','HP tối thiểu (%)',100)+num('minMp','MP tối thiểu (%)',100)+num('reserve','Giữ lại mỗi loại đan',9999)+num('minWin','Ngưỡng thắng ước tính (%)',100)+num('minutes','Thời hạn (phút, 0 = bỏ qua)',525600)+num('killGoal','Mục tiêu hạ quái',100000)+num('stoneGoal','Mục tiêu linh thạch',999999999)+num('itemGoal','Số nguyên liệu cần nhận',99999999)+'<label>Nguyên liệu mục tiêu'+options('item',Object.fromEntries(Object.entries(GOODS).filter(([,x])=>!x.effect).map(([id,x])=>[id,x.name])))+'</label>';const filters=k=>'<select name="'+k+'">'+[-1,0,1,2].map(n=>'<option value="'+n+'" '+(f[k]===n?'selected':'')+'>'+(n===-1?'Tắt':RARITIES[n]+' trở xuống')+'</option>').join('')+'</select>';return dialogHead('Thiết lập săn liên tục','Chỉ xử lý trang bị vừa rơi. Phân giải được ưu tiên khi hai bộ lọc trùng nhau.')+'<form id="farmform"><div class="formgrid">'+policy+'<label>Dừng sau số trận<input name="max" type="number" min="1" max="'+BALANCE.maxHunts+'" value="'+f.max+'" required></label><label>Giới hạn thua liên tiếp<input name="losses" type="number" min="1" max="10" value="'+f.losses+'" required></label><label>Tự động bán'+filters('sell')+'</label><label>Tự động phân giải'+filters('salvage')+'</label></div><label class="switchline">Nghỉ hồi máu khi yếu<input type="checkbox" name="rest" '+(f.rest?'checked':'')+'></label><label class="switchline">Dừng nếu hết Hồi Xuân Đan<input type="checkbox" name="needPills" '+(f.needPills?'checked':'')+'></label><p>Tự dừng khi đầy '+BALANCE.gearLimit+' ô. Đan và ngưỡng rút lui dùng theo chiến thuật.</p><button class="btn primary">Lưu thiết lập</button></form>'}

