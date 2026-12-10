import {AUTO_CATALOG,STRATEGIES,AUTOMATION_INTERVAL} from './catalog.js';
import {ensureOptimization,snapshotOptimization,validTime} from './state.js';
import {executeBudgeted,syncAutomationLedger} from './budget.js';
import {perform,offer} from '../dao-play.js';
import {foundationTrainingInfo,settleFoundationPractice} from '../heart-trials.js';
import {consume,startBattle,visit,gate} from '../combat.js';
import {AREAS,ENEMIES} from '../world-store.js';
import {GOODS} from '../items-store.js';
import {achievements,achievedValue,claim} from '../adventure.js';
import {findGear,enhance,upgradeInfo,dispose,buy,shopPrice} from '../equipment.js';
import {gearProtected,refineInfo,refineGear} from '../expansion/gear.js';
import {artifactUpgradeInfo,upgradeArtifact,upgradeFormation} from '../expansion/artifacts.js';
import {realmOf} from '../expansion/catalog-core.js';
import {feedCompanion,refineCompanionSkill,chargePuppet,trainCompanion,companionLevelCap,companionQiNeed,startCompanionExpedition,claimCompanionExpedition,hatchCompanion} from '../expansion/companions.js';
import {COMPANION_SKILLS} from '../expansion/companion-core.js';
import {syncCollections,claimDiscovery,claimCodexMilestone,CODEX_MILESTONES,codexProgress} from '../expansion/codex.js';
import {syncQuests,questBoard,permanentQuestBoard,claimQuest,claimPermanentQuest} from '../expansion/quests.js';
import {fieldAction,finishGather} from '../trades/land.js';
import {queueAction} from '../trades/production-core.js';
import {domicileHarvestInfo,harvestDomicile} from './domicile.js';
import {settleTower} from './tower.js';
const ready=(operation,stones=0,items={})=>({operation,quote:{stones,items}});
const blocked=reason=>({reason});
const peaceful=c=>!c.battle&&!c.journey.farm.active&&!c.dao.study&&!c.trades.mine&&!c.trades.queue.some(x=>x.mode==='active'&&['QUEUED','RUNNING'].includes(x.status));
const equipped=c=>Object.values(c.journey.equipped).map(id=>findGear(c,id)).filter(Boolean);
const companion=(c,kind,id)=>{const all=c.expansion.companions[kind==='beast'?'beasts':'puppets'],active=c.expansion.companions[kind==='beast'?'activeBeast':'activePuppet'];const key=id||active||Object.keys(all).sort()[0];return all[key]?{id:key,p:all[key]}:null};
export function autoSalvageEligible(c,g,maxRarity=0){
 return !!g&&g.rarity<=maxRarity&&!gearProtected(c,g)&&!g.rerollCandidate&&!g.crafted&&!g.plus&&!(g.refine||0)&&!(g.gems||[]).length&&!g.artisan?.gem&&!(c.dao.builds||[]).some(b=>Object.values(b.gear||{}).includes(g.uid));
}
function candidate(c,id,now,hooks){
 const a=c.optimization.automation,x=a.actions[id],o=x.options,peace=peaceful(c),s=c.expansion.companions;
 const completedGather=id==='AUTO-11'&&c.trades.mine?.left===0&&!c.battle&&!c.journey.farm.active&&!c.dao.study;
 if(!['AUTO-06','AUTO-07','AUTO-12','AUTO-13','AUTO-14'].includes(id)&&!peace&&!completedGather)return blocked('Chờ kết thúc hoạt động chính');
 switch(id){
 case 'AUTO-01':{
  if(c.training&&c.dao.foundationMode===o.mode)return blocked('Đã tu luyện đúng chế độ');
  if(!c.training&&typeof hooks.setTraining!=='function')return blocked('Thiếu kết nối tu luyện');
  return ready(z=>{if(z.dao.foundationMode!==o.mode)perform(z,'mode',o.mode,'',now);if(!z.training)hooks.setTraining(z,now)});
 }
 case 'AUTO-02':{
  if(typeof hooks.advanceInfo!=='function'||typeof hooks.breakthrough!=='function')return blocked('Thiếu kết nối đột phá');
  const info=hooks.advanceInfo(c,o.minGrade);if(!info.ready)return blocked(info.final?'Đã đạt cảnh giới cuối':'Chưa đủ điều kiện đột phá');
  if(info.chance<o.minChance)return blocked('Chưa đạt cơ hội đã chọn');
  const items=Object.fromEntries((info.materials||[]).map(row=>[row.id,row.count]));if(info.id&&info.grade>0)items[info.id]=(items[info.id]||0)+1;
  return {...ready(z=>{z.autoBreak=false;return hooks.breakthrough(z,now,o.minGrade)},info.novice?0:info.cost,items),breakthrough:true};
 }
 case 'AUTO-03':
  if(c.dao.resolve>=o.target&&c.dao.mind>=o.target&&c.dao.demons<=20)return blocked('Đạo tâm đã đạt mục tiêu');
  return ready(z=>perform(z,'calm','','',now));
 case 'AUTO-04':{
  if(c.dao.foundation>=o.target)return blocked('Căn cơ đã đạt mục tiêu');
  const info=foundationTrainingInfo(c);if(!info.realmReady)return blocked('Cần cảnh giới để rèn căn cơ tiếp');
  if(info.ready)return ready(z=>settleFoundationPractice(z));
  return ready(z=>perform(z,'calm','','',now));
 }
 case 'AUTO-05':
  if(!c.training)return blocked('Tu luyện đang tạm dừng');
  if(!(c.inventory[o.item]>0))return blocked('Không có đan khả dụng');
  return ready(z=>consume(z,o.item,now,true),0,{[o.item]:1});
 case 'AUTO-06':case 'AUTO-07':{
  if(typeof hooks.stats!=='function')return blocked('Thiếu kết nối chỉ số');
  const hero=c.battle?.p.s||hooks.stats(c),hp=id==='AUTO-06',current=hp?(c.battle?.p.hp??c.hp):(c.battle?.p.mp??c.journey.mp),maximum=hp?hero.hp:hero.mana;
  if(current*100>maximum*o.threshold||current>=maximum)return blocked('Chưa chạm ngưỡng hồi phục');
  if(!(c.inventory[o.item]>0))return blocked('Không có đan khả dụng');
  return ready(z=>consume(z,o.item,now,true),0,{[o.item]:1});
 }
 case 'AUTO-08':{
  if(a.ledger.farmBattles>=o.maxBattles)return blocked('Đủ số trận trong ngày');
  const area=AREAS[o.area||c.journey.area];if(!area)return blocked('Khu vực không tồn tại');
  const options=area.enemies.map(k=>ENEMIES[k]).filter(e=>e.rank==='normal'&&(!['fox','golem'].includes(e.id)||c.stage>=e.stage));
  const enemy=options[a.ledger.farmBattles%options.length];if(!enemy)return blocked('Chưa có mục tiêu phù hợp');
  if(c.optimization.tower.active)return blocked('Đang giữ tiến trình thí luyện');
  return ready(z=>{visit(z,area.id,now);startBattle(z,enemy.id,now,false,z.journey.packSize||1);z.optimization.automation.ledger.farmBattles++});
 }
 case 'AUTO-09':{
  const enemy=ENEMIES[o.enemy];if(!enemy||!['boss','hidden'].includes(enemy.rank))return blocked('Cần chọn rõ một Boss');
  if(c.optimization.tower.active)return blocked('Đang giữ tiến trình thí luyện');
  return ready(z=>{visit(z,enemy.area,now);const why=gate(z,enemy,now);if(why)throw Error(why);startBattle(z,enemy.id,now,false,1)});
 }
 case 'AUTO-10':{
  if(s.expedition)return blocked('Đang có một chuyến thám hiểm');
  const id=o.beast||Object.keys(s.beasts).sort().find(k=>k!==s.activeBeast&&s.beasts[k].health>=2500);if(!id)return blocked('Cần linh thú nghỉ chiến khỏe mạnh');
  return ready(z=>startCompanionExpedition(z,id),5);
 }
 case 'AUTO-11':{
  if(c.trades.mine?.left===0){const m=c.trades.mine;if((c.inventory[m.id]||0)+m.quantity>999999999)return blocked('Túi vật phẩm đã đầy');return ready(z=>finishGather(z))}
  const job=c.trades.queue.find(q=>['COMPLETED','FAILED'].includes(q.status));if(job)return ready(z=>queueAction(z,job.id,'claim'));
  const field=c.trades.field.findIndex(f=>f&&f.age>=f.ms);if(field>=0)return ready(z=>fieldAction(z,field,'harvest'));
  if(s.egg?.identified&&s.egg.remaining===0)return ready(z=>hatchCompanion(z));
  if(s.expedition?.remaining===0)return ready(z=>claimCompanionExpedition(z));
  if(domicileHarvestInfo(c,now).ready)return ready(z=>harvestDomicile(z,now));
  return blocked('Không có hoạt động cần thu hoạch');
 }
 case 'AUTO-12':{
  syncQuests(c,now);
  for(const kind of ['daily','weekly']){const q=questBoard(c,kind).find(q=>q.ready&&!q.claimed);if(q)return ready(z=>claimQuest(z,kind,q.id,q.period,now))}
  const q=permanentQuestBoard(c,'story').find(q=>q.ready&&!q.claimed);return q?ready(z=>claimPermanentQuest(z,'story',q.id)):blocked('Chưa có nhiệm vụ hoàn tất');
 }
 case 'AUTO-13':{
  const old=achievements.find(q=>!c.journey.claimed.includes(q.id)&&achievedValue(c,q.key)>=q.goal);if(old)return ready(z=>claim(z,old.id,now));
  const q=permanentQuestBoard(c,'achievement').find(q=>q.ready&&!q.claimed);return q?ready(z=>claimPermanentQuest(z,'achievement',q.id)):blocked('Chưa có thành tựu hoàn tất');
 }
 case 'AUTO-14':{
  syncCollections(c,now);const d=c.expansion.codex,key=Object.keys(d.seen).sort().find(k=>!d.claimed.includes(k));
  if(key)return ready(z=>claimDiscovery(z,key));
  const seen=codexProgress(c).seen,goal=CODEX_MILESTONES.find(n=>n<=seen&&!d.claimed.includes('milestone:'+n));
  return goal?ready(z=>claimCodexMilestone(z,goal)):blocked('Không còn thưởng đồ giám đang chờ');
 }
 case 'AUTO-15':{
  const g=equipped(c).filter(g=>g.plus<o.target).sort((p,q)=>p.plus-q.plus||p.uid.localeCompare(q.uid))[0];if(!g)return blocked('Trang bị đã đạt mục tiêu');
  const q=upgradeInfo(c,g);if(q.next>q.cap)return blocked('Đạt giới hạn cảnh giới');return ready(z=>enhance(z,g.uid,g.plus,now),q.stones,q.cost);
 }
 case 'AUTO-16':{
  const g=equipped(c).filter(g=>(g.refine||0)<o.target).sort((p,q)=>(p.refine||0)-(q.refine||0)||p.uid.localeCompare(q.uid))[0];if(!g)return blocked('Trang bị đã đạt mục tiêu');
  const q=refineInfo(c,g);if(q.next>q.cap)return blocked('Đạt giới hạn cảnh giới');return ready(z=>refineGear(z,g.uid,g.refine||0),q.stones,q.materials);
 }
 case 'AUTO-17':{
  const g=c.journey.gear.find(g=>autoSalvageEligible(c,g,o.maxRarity));return g?ready(z=>dispose(z,[g.uid],'salvage',now)):blocked('Không có đồ dư đáp ứng bộ lọc bảo vệ');
 }
 case 'AUTO-18':{
  const all=c.expansion.artifacts.owned,id=o.artifact||Object.keys(all).sort().find(k=>all[k][o.kind]<o.target);
  if(!all[id]||all[id][o.kind]>=o.target)return blocked('Pháp bảo chưa có hoặc đã đạt mục tiêu');
  const q=artifactUpgradeInfo(c,id,o.kind);return ready(z=>upgradeArtifact(z,id,o.kind),q.stones,q.materials);
 }
 case 'AUTO-19':{
  const p=companion(c,'beast',o.beast);return p?ready(z=>feedCompanion(z,'beast',p.id),2,{herb04_hoi_xuan:2}):blocked('Chưa có linh thú phù hợp');
 }
 case 'AUTO-20':{
  const row=companion(c,'beast',o.beast);if(!row)return blocked('Chưa có linh thú phù hợp');const p=row.p;
  if(p.skills[o.skill]>=o.target||p.level<COMPANION_SKILLS[o.skill].level)return blocked('Kỹ năng chưa mở hoặc đã đạt mục tiêu');
  const next=p.skills[o.skill]+1;return ready(z=>refineCompanionSkill(z,'beast',row.id,o.skill),10+next*10,{spiritEssence:next});
 }
 case 'AUTO-21':{
  const row=companion(c,'puppet',o.puppet);if(!row)return blocked('Chưa có khôi lỗi phù hợp');if(row.p.energy>o.threshold)return blocked('Chưa chạm ngưỡng tiếp năng');
  return ready(z=>chargePuppet(z,row.id),5,{puppetCore:1});
 }
 case 'AUTO-22':{
  const row=companion(c,'puppet',o.puppet);if(!row)return blocked('Chưa có khôi lỗi phù hợp');const p=row.p;
  if(p.level>=Math.min(o.target,companionLevelCap(c))||BigInt(p.qi)<BigInt(companionQiNeed(p)))return blocked('Chưa đủ tu vi hoặc đã đạt cấp mục tiêu');
  return ready(z=>trainCompanion(z,'puppet',row.id,1),Math.ceil(5+p.level*.12));
 }
 case 'AUTO-23':{
  const all=c.expansion.formations.owned,id=o.formation||c.expansion.formations.combat||c.expansion.formations.utility||Object.keys(all).sort()[0],f=all[id];
  if(!f)return blocked('Chưa có trận pháp phù hợp');const level=o.index===0?f.core:f.flags[o.index-1];
  if(level>=Math.min(o.target,25,realmOf(c)*3))return blocked('Trận pháp đã đạt giới hạn mục tiêu');
  return ready(z=>upgradeFormation(z,id,o.index),10+level*4,{formationInk:1+Math.floor(level/5)});
 }
 case 'AUTO-24':{
  const item=o.allowlist.find(k=>(c.inventory[k]||0)<o.stock&&GOODS[k].buy!==null);
  if(!item)return blocked('Đã đủ tồn kho cho phép');
  if(c.journey.locked[item]||c.journey.bagStars?.[item]||c.trades.favorite[item])return blocked('Vật tư được bảo vệ');
  return ready(z=>buy(z,item,1,now),shopPrice(item));
 }
 default:return blocked('Tự động hóa không tồn tại');
 }
}
export function nextAutomationAt(c,now=c.lastAt,offline=false){
 const a=c.optimization?.automation;if(!a?.enabled||offline&&!a.offline)return Infinity;
 return Math.max(now,a.nextAt,a.clock);
}
export function runAutomation(c,now=c.lastAt,offline=false,hooks={}){
 if(!validTime(now))throw Error('Mốc thời gian tự động hóa không hợp lệ.');
 const a=c.optimization?.automation;if(!a?.enabled||offline&&!a.offline||now<a.nextAt||now<a.clock)return {ran:false,executed:0};
 settleTower(c,now);syncAutomationLedger(c,now);
 a.clock=now;a.nextAt=Math.min(8640000000000000,now+AUTOMATION_INTERVAL);
 const savedAt=c.lastAt;c.lastAt=now;let executed=0;
 try{
  for(const id of Object.keys(AUTO_CATALOG)){
   const action=a.actions[id];if(!action.enabled){action.reason='Đã tắt';continue}
   try{
    const task=candidate(c,id,now,hooks);if(task.reason){action.reason=task.reason;continue}
    const result=executeBudgeted(c,id,task.quote,task.operation,now,hooks,task.breakthrough);if(result.ok)executed++;else action.reason=result.reason;
   }catch(error){action.reason=String(error.message||error).slice(0,180)}
  }
 }finally{c.lastAt=savedAt}
 return {ran:true,executed,nextAt:a.nextAt};
}
export function automationView(c,now=c.lastAt){
 const a=snapshotOptimization(c,now).automation;
 return {enabled:a.enabled,offline:a.offline,strategy:a.strategy,nextAt:a.nextAt,intervalMs:a.intervalMs,budget:structuredClone(a.budget),weights:{...a.weights},spent:a.ledger.spent,day:a.ledger.day,
  actions:Object.values(AUTO_CATALOG).map(spec=>({...spec,...structuredClone(a.actions[spec.id])})),strategies:Object.values(STRATEGIES).map(x=>structuredClone(x))};
}
