import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats,startBattle,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {AREAS} from '../dist/game/world.js';
import {availableGear,makeGear,equip} from '../dist/game/equipment.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob,queueAction,preview} from '../dist/game/trades/production.js';
import {configureAuto} from '../dist/game/trades/time.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {STAGES} from '../dist/game/data.js';
import {BALANCE} from '../dist/game/adventure.js';
import {bindAccount} from '../dist/scope.js';
import {bagCapacity,bagOccupancy,bagQuote,claimPendingLoot,deferredLoot,enrollBag,expandBag,pendingLoot} from '../dist/game/bag-space.js';
import {setCombatDifficulty} from '../dist/game/monster-profiles.js';
import {hasBattleLootRoom} from '../dist/game/combat.js';
import {power} from '../dist/game/stats.js';
import {rewardFrame,settleRewardOverflow} from '../dist/game/reward-settlement.js';
import {syncGrades} from '../dist/game/trades/effects.js';

const expanded=process.argv.includes('--expanded');
if(expanded){
 Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?save=expansion'}});
 bindAccount({site:'tu-tien-phi-thang',scope:'a'.repeat(64),legacy:true});
}
const output=process.argv.slice(2).find(arg=>!arg.startsWith('--'));
const horizon=process.argv.includes('--long')?1095:365;
const modes=['novice','normal','legacy','normal','legacy','normal','hard','elite'];
const minute=60000,dayMs=1440*minute,t=1796990000000;
const days=new Set([1,7,30,90,180,365,730,1095]);
const profiles=[
 ['Tân thủ',0,0,1,true,false,false,0],
 ['Thông thường',1,8,2,true,false,false,200],
 ['Chuyên tu luyện',2,20,0,true,false,false,300],
 ['Chuyên săn quái',3,30,3,false,false,false,500],
 ['Chuyên luyện đan',5,5,0,false,true,false,1000],
 ['Tự động',5,5,1,true,true,true,1000],
 ['Lâu năm',15,30,2,true,false,false,5000],
 ['Lực chiến cao',30,15,3,true,false,false,10000]
];
const rows=[];
const reroll=c=>{c.hp=stats(c).hp;c.journey.mp=stats(c).mana;};
const r=RECIPES.brew_hpPill;
function progress(c,time){
 const before=rewardFrame(c);
 advance(c,time);
 if(before){syncGrades(c);settleRewardOverflow(c,before);}
}
for(const [index,[profile,stage,level,fights,training,alchemy,auto,stones]] of profiles.entries()){
 let c=createCharacter({name:profile,avatar:'son',gender:'Nam',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'ttpt-base-20261211/'+stage+'/'+profile},t);
 c.id='ttpt-economic-baseline-'+index;
 c.stage=stage;c.realmLevel=level;c.training=training;c.stones=String(stones);
 assert.equal(stageForLevel(STAGES[stage].realm,level),stage,profile);
 if(stage>0){
  const gear=makeGear(c,'kiemTruc',stage>=15?4:1,'Mẫu QA',t);
  equip(c,gear.uid);
 }
 if(stage>0)c.journey.area=Object.values(AREAS).filter(area=>!area.parentId&&area.stage<=stage).at(-1).id;
 if(alchemy){
  learnJob(c,'alchemy');obtain(c,r.id);learn(c,r.id);
  for(const [key,n] of Object.entries(r.input))give(c,key,n*8);
  if(auto)configureAuto(c,{enabled:true,actions:['claim','craft','gather'],budget:65,reserve:0,target:2,recipe:r.id});
 }
 reroll(c);
 c=readSave(c);
 let bagSpend=0n;
 if(expanded){enrollBag(c,BALANCE.gearLimit);setCombatDifficulty(c,modes[index]);}
 const first={stones:BigInt(c.stones),combatStones:BigInt(c.journey.earned)};
 for(let day=1;day<=horizon;day++){
  const at=t+day*dayMs;
  // Use a deliberately bounded active session separated by a closed game.
  c=readSave({...c,lastAt:at});
  if(alchemy&&!auto&&preview(c,r.id).max>0)enqueueJob(c,r.id,1);
  if(expanded){
   const quote=bagQuote(c,10);
   if(quote&&bagOccupancy(c)>=.9*bagCapacity(c)&&quote.cost*2n<=BigInt(c.stones)){
    expandBag(c,10,quote.key);bagSpend+=quote.cost;
   }
   while(availableGear(c)>0){
    const held=deferredLoot(c)[0],waiting=pendingLoot(c)[0];
    if(held)claimPendingLoot(c,held.serial,true);
    else if(waiting)claimPendingLoot(c,waiting.serial);
    else break;
   }
  }
  for(let i=0;i<fights&&(expanded?hasBattleLootRoom(c):availableGear(c)>0);i++){
   if(c.battle||c.hp<Math.ceil(stats(c).hp*.25))break;
   startBattle(c,AREAS[c.journey.area].enemies[0],c.lastAt);
   progress(c,c.lastAt+2*minute);
  }
  progress(c,at+15*minute);
  if(alchemy&&!auto){
   const batch=c.trades.queue.find(x=>x.status==='COMPLETED'||x.status==='FAILED');
   if(batch){
    const before=rewardFrame(c);queueAction(c,batch.id,'claim');
    if(before){syncGrades(c);settleRewardOverflow(c,before);}
   }
  }
  if(training&&!c.battle&&advanceInfo(c).ready)breakthrough(c,c.lastAt);
  if(days.has(day)){
   c=readSave(c);
   assert.ok(BigInt(c.stones)>=0n);
   assert.ok(Object.values(c.inventory).every(n=>Number.isSafeInteger(n)&&n>=0));
   const current=stats(c);
   const rank=c.stage?(STAGES[c.stage].realm-1)*60+c.realmLevel:0;
   rows.push([profile,day,rank,current.atk,current.hp,c.wins,c.journey.gear.length,
     c.journey.gear.filter(x=>x.rarity>=3).length,c.trades.counts.craft||0,c.stones,
     (BigInt(c.journey.earned)-first.combatStones).toString(),(BigInt(c.stones)-first.stones).toString(),
     ...(expanded?[modes[index],power(current),bagOccupancy(c),bagCapacity(c),pendingLoot(c).length,deferredLoot(c).length,
       String(bagSpend),String(bagQuote(c,10)?.cost??0n),c.journey.journal?.total.rarities.slice(4).reduce((sum,n)=>sum+n,0)??0,
       c.journey.gear.filter(g=>g.rarity>=4).length]:[])]);
  }
 }
}
const lines=[
 expanded?'# Đối chiếu kinh tế — chiến đấu mở rộng':'# Đường cơ sở kinh tế — chiến đấu và tu luyện',
 '',
 'Mỗi hồ sơ dùng một seed cố định trên nguồn của nhánh phát triển. Mỗi ngày có 15 phút mô phỏng và 0–3 lần bắt đầu trận theo hồ sơ. Thời gian đóng phiên không được quyết toán ngoại tuyến trong phép thử này. Hồ sơ luyện đan có nguyên liệu ban đầu cho 8 mẻ. Mức mở đầu sử dụng mẫu tổng hợp.',
 horizon===1095?'Seed dùng công thức ttpt-base-20261211/<cảnh giới khởi tạo>/<tên hồ sơ>. Phép thử đến ngày 1.095.':'Seed dùng công thức ttpt-base-20261211/<cảnh giới khởi tạo>/<tên hồ sơ>.',
 '',
 expanded?'Giữ cùng seed, cách chơi và mọi mốc ngày của đường cơ sở. Mỗi hồ sơ dùng độ khó ghi trong bảng. Khi túi đạt 90% và đủ giá theo ngân sách nửa số dư, mua thêm 10 ô. Cột phẩm từ 4 lấy từ nhật ký lượt rơi đã ghi.':'Số trang bị là số món hiện có, chưa có túi dùng chung. Cột trang bị hiếm tính các món phẩm chất từ 3 đang giữ, gồm mẫu khởi điểm nếu có. Chi phí gói mở túi và phân phối chiến lợi phẩm mới nằm ngoài đường cơ sở này.',
 '',
 '| Hồ sơ | Ngày | Bậc toàn cục | Công | HP tối đa | Thắng | Trang bị | Trang bị hiếm | Lượt chế tạo | Linh thạch | Thu từ trận | Linh thạch ròng |'+
  (expanded?' Luật | Lực chiến | Ô dùng | Sức chứa | Lô chờ | Biên nhận giữ | Đã chi mở túi | Giá +10 ô | Thu phẩm từ 4 | Trang bị phẩm từ 4 đang giữ |':''),
 '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'+
  (expanded?' --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |':''),
 ...rows.map(row=>'| '+row.join(' | ')+' |')
];
const report=lines.join('\n')+'\n';
if(output)writeFileSync(output,report);
else process.stdout.write(report);
