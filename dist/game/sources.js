import {GEAR,GOODS,SLOTS} from './items.js';
import {AREAS,ENEMIES} from './world.js';
import {RECIPES} from './trades/production.js';
import {inRegion} from './trades/land.js';
import {catalog,HERBS,ORES,WILD} from './trades/catalog.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS} from './companions.js';
import {shopPrice,findGear} from './equipment.js';
import {areaOpen} from './combat.js';
import {STAGES} from './data.js';

const SECT_SHOP_IDS=new Set(['hpPill','mpPill','mat01','essence','insightStone']);
const GATHERABLE=[...HERBS,...ORES,...WILD];
const JOB_NAME={alchemy:'Luyện Đan',smith:'Luyện Khí',formation:'Trận Pháp',talisman:'Phù Lục',garden:'Linh Điền',beast:'Ngự Thú',appraise:'Giám Bảo',divine:'Thiên Cơ'};

export function resolveItemSources(c,rawKey){
 const key=String(rawKey||'').split('@')[0];
 const gearInst=c&&findGear(c,key);
 const id=gearInst?gearInst.base:key;
 const sources=[];

 if(BEAST_SPECIES[id]){
  const sp=BEAST_SPECIES[id];
  sources.push({
   label:'Động Phủ Linh Thú · '+sp.cost+' linh thạch',
   detail:(sp.exclusive?'Độc quyền cảnh giới · ':'')+'Yêu cầu '+STAGES[sp.minStage].title,
   unlocked:!c||c.stage>=sp.minStage,
   jump:'compGo:pets',
   btn:'Tới Linh Thú'
  });
  return sources;
 }
 if(PUPPET_SPECIES[id]){
  const sp=PUPPET_SPECIES[id];
  sources.push({
   label:'Xưởng Khôi Lỗi · '+sp.cost+' linh thạch',
   detail:'Yêu cầu '+STAGES[sp.minStage].title,
   unlocked:!c||c.stage>=sp.minStage,
   jump:'compGo:puppets',
   btn:'Tới Khôi Lỗi'
  });
  return sources;
 }
 if(BATTLE_FORMATIONS[id]){
  const fm=BATTLE_FORMATIONS[id];
  sources.push({
   label:'Trận Đường · '+fm.cost+' linh thạch',
   detail:'Yêu cầu '+STAGES[fm.minStage].title,
   unlocked:!c||c.stage>=fm.minStage,
   jump:'compGo:formations',
   btn:'Tới Trận Pháp'
  });
  return sources;
 }
 if(NATAL_ARTIFACTS[id]){
  const art=NATAL_ARTIFACTS[id];
  sources.push({
   label:'Lò Bản Mệnh · '+art.cost+' linh thạch',
   detail:'Yêu cầu '+STAGES[art.minStage].title,
   unlocked:!c||c.stage>=art.minStage,
   jump:'compGo:artifacts',
   btn:'Tới Pháp Bảo Riêng'
  });
  return sources;
 }

 const isGear=!!GEAR[id];
 const isGood=!!GOODS[id];
 if(!isGear&&!isGood)return sources;

 // 1. Monster drops
 const matchedMonsters=[];
 for(const e of Object.values(ENEMIES)){
  const a=AREAS[e.area];if(!a)continue;
  for(const row of e.loot){
   const hit=(row.id===id)||(isGear&&(row.id==='relic'&&GEAR[id].slot==='relic'||row.id==='gear'&&GEAR[id].slot!=='relic')&&GEAR[id].stage<=Math.min(40,e.stage+2));
   if(hit){
    matchedMonsters.push({e,a,chance:row.chance,min:row.min,max:row.max});
    break;
   }
  }
 }
 if(matchedMonsters.length){
  matchedMonsters.sort((x,y)=>(y.chance-x.chance)||(x.a.realm-y.a.realm));
  for(const m of matchedMonsters.slice(0,isGear?4:6)){
   const open=c?areaOpen(c,m.a):m.a.realm===0;
   sources.push({
    label:'Chiến đấu · '+m.e.name+' ('+m.a.name+')',
    detail:'Tỷ lệ rơi ~'+Math.round(m.chance*100)+'% · '+(open?'Khu vực đã mở':'Cần '+STAGES[m.a.stage].title),
    unlocked:open,
    jump:'goEnemy:'+m.a.id+':'+m.e.id,
    btn:'Đến đánh ngay'
   });
  }
 }

 // 2. Shop
 if((isGood&&GOODS[id].buy!==null)||(isGear&&GEAR[id].slot!=='relic')){
  const unlocked=!c||!isGear||GEAR[id].stage<=c.stage;
  sources.push({
   label:'Thương nhân Vân Du · '+shopPrice(id)+' linh thạch',
   detail:unlocked?'Mua trực tiếp bằng linh thạch':'Cần '+STAGES[GEAR[id].stage].title,
   unlocked,
   jump:'nav:shop',
   btn:'Tới Thương nhân'
  });
 }

 // 3. Gather deposits across AREAS
 const gNode=GATHERABLE.find(x=>x.id===id);
 if(gNode){
  const matchedAreas=Object.values(AREAS).filter(a=>inRegion(gNode.stage,a));
  const areaLabel=matchedAreas.length?matchedAreas.map(a=>a.name).join(', '):'Phàm Giới';
  const unlocked=!c||(c.stage>=gNode.stage);
  sources.push({
   label:'Bách Nghệ Thu thập · '+areaLabel,
   detail:'Thu hoạch '+(gNode.use||'Nguyên liệu nghề')+' (Mở '+STAGES[gNode.stage].title+')',
   unlocked,
   jump:'profGo:gather',
   btn:'Đi Thu thập'
  });
 }

 // 4. Craft recipes
 for(const rec of Object.values(RECIPES)){
  if(rec.output===id){
   sources.push({
    label:'Bách Nghệ Chế tạo · '+rec.name,
    detail:'Nghề '+(JOB_NAME[rec.job]||rec.job)+' · '+STAGES[rec.stage].title+' · '+rec.source,
    unlocked:!c||c.stage>=rec.stage,
    jump:'profGo:craft',
    btn:'Đi Chế tạo'
   });
  }
 }

 // 5. Sect shop
 if(SECT_SHOP_IDS.has(id)){
  sources.push({
   label:'Tàng Bảo Các Tông Môn',
   detail:'Đổi bằng điểm cống hiến Tông môn',
   unlocked:!!c?.systems?.sect?.id,
   jump:'sysGo:sect',
   btn:'Tới Tông Môn'
  });
 }

 // 6. Expeditions / Tower / Salvage special shortcuts
 if(id==='mat01'||isGear){
  sources.push({
   label:'Tháp Thí Luyện & Bí Cảnh',
   detail:'Thưởng vượt tầng, quét Tháp và rương Bí Cảnh',
   unlocked:true,
   jump:'sysGo:tower',
   btn:'Tới Tháp Thí Luyện'
  });
 }

 // 7. Market / Guild
 if(catalog[id]){
  sources.push({
   label:'Thương hội & Đấu giá',
   detail:'Giao dịch, hoàn đơn NPC tại Phàm Giới',
   unlocked:true,
   jump:'nav:market',
   btn:'Tới Thương hội'
  });
 }

 return sources;
}
