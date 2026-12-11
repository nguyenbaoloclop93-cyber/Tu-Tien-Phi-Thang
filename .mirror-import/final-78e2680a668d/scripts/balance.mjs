import {migratedLevel} from '../dist/game/realm-level.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {readSave} from '../dist/game/storage.js';
import {advance,stats} from '../dist/game/engine.js';
import {startFarm} from '../dist/game/combat.js';
import {JOBS,learnJob,give} from '../dist/game/trades/state.js';
import {configureAuto} from '../dist/game/trades/time.js';
import {availableGear} from '../dist/game/equipment.js';
import {RECIPES,obtain,learn,enqueueJob,queueAction,preview} from '../dist/game/trades/production.js';
import {HERBS} from '../dist/game/trades/catalog.js';
import {quote,trade} from '../dist/game/trades/market.js';
const source=JSON.parse(fs.readFileSync('tests/fixtures/v0.3.0.json'));
const times=[['10 phút',600000],['30 phút',1800000],['1 giờ',3600000],['1 ngày',86400000],['7 ngày',7*86400000],['30 ngày',30*86400000],['90 ngày',90*86400000]];
const styles=['Tĩnh tọa','Chiến đấu','Sản xuất','Giao thương','Kết hợp'];
const lines=['# Mô phỏng cân bằng V0.4.0 RC1','','Cùng một nhân vật Luyện Khí, 240 linh thạch ban đầu, độ khó Bình Thường và cùng seed. Mỗi cột là một lần trở lại sau thời gian vắng mặt ghi trên hàng. Sản xuất và kết hợp bắt đầu với nguyên liệu cho hai mẻ. Tu luyện, săn và nghề đều chịu trần ngoại tuyến. Đây là phép thử kinh tế tái lập, mỗi ô ghi linh thạch cuối kỳ / số sản phẩm đã nhận / trận thắng / tu vi (đơn vị hiển thị).','','| Vắng mặt | '+styles.join(' | ')+' |','|---|---|---|---|---|---|'];
for(const [name,ms] of times){const results=[];
 for(const style of styles){const c=readSave(source);c.stage=5;c.realmLevel=migratedLevel(c.stage);c.stones='240';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.training=style==='Tĩnh tọa'||style==='Kết hợp';
  if(['Chiến đấu','Kết hợp'].includes(style)){c.journey.farm.max=12;startFarm(c,c.lastAt)}
  if(['Sản xuất','Kết hợp'].includes(style)){
   learnJob(c,'alchemy');const r=RECIPES.brew_hpPill;for(const [id,n] of Object.entries(r.input))give(c,id,n*2);
   obtain(c,r.id);learn(c,r.id);if(style==='Sản xuất')enqueueJob(c,r.id,1);
   configureAuto(c,{enabled:true,actions:['claim','craft','gather'],budget:65,reserve:0,target:2,recipe:r.id});
  }
  if(style==='Giao thương'){const id=HERBS[0].id;trade(c,'thanhVan',id,2);trade(c,'thanhVan',id,2,true)}
  advance(c,c.lastAt+ms,true);const saved=readSave(c);advance(c,c.lastAt,true);assert.deepEqual(c,saved);
  assert(BigInt(c.stones)>=0n);assert(c.worldMs<=8*3600000);
  results.push(c.stones+' / '+(c.trades.counts.craft||0)+' / '+c.wins+' / '+Number(BigInt(c.qi)/1000n));
 }
 lines.push('| '+name+' | '+results.join(' | ')+' |');
}
lines.push('','Mỗi lần vắng mặt được tính tối đa 8 giờ ở độ khó Bình Thường. Các mốc sau đây mô phỏng 90 lần mở game liên tiếp, mỗi ngày một lần. Mỗi phiên có thể bắt đầu tối đa ba trận, một mẻ hoặc một lượt mua bán. Chỉ cấp nguyên liệu ban đầu cho tám mẻ. Không tự đột phá. Khi thiếu vốn hoặc nguyên liệu, hoạt động đó dừng.','','| Ngày | '+styles.join(' | ')+' |','|---|---|---|---|---|---|');
const milestones=new Map([1,7,30,90].map(day=>[day,[]]));
const dayMs=86400000;
for(const style of styles){
 const c=readSave(source),r=RECIPES.brew_hpPill;
 c.stage=5;c.realmLevel=migratedLevel(c.stage);c.stones='240';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.training=['Tĩnh tọa','Kết hợp'].includes(style);
 const crafting=['Sản xuất','Kết hợp'].includes(style),hunting=['Chiến đấu','Kết hợp'].includes(style);
 if(crafting){
  learnJob(c,'alchemy');obtain(c,r.id);learn(c,r.id);
  for(const [id,qty] of Object.entries(r.input))give(c,id,qty*8);
 }
 for(let day=1;day<=90;day++){
  if(crafting&&preview(c,r.id).max>0&&!c.battle)enqueueJob(c,r.id,1);
  if(hunting&&!c.battle&&!c.journey.farm.active&&day===1){c.journey.farm.max=3;startFarm(c,c.lastAt)}
  else if(hunting&&!c.battle&&!c.journey.farm.active&&c.hp===stats(c).hp&&availableGear(c)>0)startFarm(c,c.lastAt);
  if(style==='Giao thương'){
   const id=HERBS[0].id,before=BigInt(c.stones);
   if(before>=BigInt(quote(c,'thanhVan',id).cost)){trade(c,'thanhVan',id,1);trade(c,'thanhVan',id,1,true);assert(BigInt(c.stones)<before)}
  }
  const clock=c.worldMs;advance(c,c.lastAt+dayMs,true);assert.equal(c.worldMs-clock,8*3600000);
  const batch=c.trades.queue.find(z=>['COMPLETED','FAILED'].includes(z.status));
  if(batch)queueAction(c,batch.id,'claim');
  const saved=readSave(c);advance(c,c.lastAt,true);assert.deepEqual(c,saved);
  assert(BigInt(c.stones)>=0n);assert(Object.values(c.inventory).every(x=>Number.isSafeInteger(x)&&x>=0));
  if(milestones.has(day))milestones.get(day).push(c.stones+' / '+(c.trades.counts.craft||0)+' / '+c.wins+' / '+Number(BigInt(c.qi)/1000n));
 }
}
for(const [day,results] of milestones)lines.push('| '+day+' | '+results.join(' | ')+' |');
lines.push('','Các cột dùng cùng seed và cùng cảnh giới. Bảng đo dòng tài nguyên và giới hạn tích lũy trong các kịch bản trên; chưa đại diện phân bố của người chơi thực.');
fs.writeFileSync(process.argv[2]||'docs/CAN_BANG_V0.4.0.md',lines.join('\n')+'\n');
console.log('Đạt 35 kịch bản vắng mặt và 5 chuỗi 90 phiên hằng ngày.');
