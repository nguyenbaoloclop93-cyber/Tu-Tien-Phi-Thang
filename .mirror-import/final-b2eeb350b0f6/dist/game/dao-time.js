import {masterBonus} from './site-master/stat-runtime.js';
import {LIMITS,RESOURCE_ROWS,ELEMENTS} from './dao-config.js';
import {combined,studyFactors,bookForArt} from './dao-rules.js';
import {MERIDIANS} from './traits.js';
import {SCROLLS} from './scrolls.js';
import {heartMeditationBonus,settleFoundationPractice} from './heart-trials.js';
import {rng,log} from './adventure.js';
import {offer,perform,canPay,addXp,grantBook,give} from './dao-play.js';
const choices=['pages','meridian','foundation','calm','insight'];
export function autoNext(c){
 const d=c.dao;
 if(c.trades?.mine||c.trades?.queue.find(z=>['RUNNING','QUEUED'].includes(z.status))?.mode==='active'||c.battle||c.journey.farm.active||d.study)return Infinity;
 if(c.training&&(d.auto.practice||d.auto.mastery))return 60000-d.autoCarry;
 return choices.some(k=>d.auto[k])&&d.uses<d.limit?60000-d.autoCarry:Infinity;
}
export function useRitualPill(c,id,m){
 const d=c.dao,k=m.rite;
 if(c.battle||c.journey.farm.active||d.study)throw Error('Chỉ dùng đan tu đạo lúc nghỉ.');
 if(k==='pure'){if(!d.demons&&!d.karma)throw Error('Tâm cảnh đang thanh tịnh.');d.demons=Math.max(0,d.demons-20);d.karma=Math.max(0,d.karma-8)}
 else if(k==='spirit'){d.mind=Math.min(100,d.mind+3);d.wisdom=Math.min(100,d.wisdom+1)}
 else {if(d.preparation[k])throw Error('Dược lực này vẫn còn.');d.preparation[k]=true}
}
function limited(c,op,id,t){
 if(c.optimization?.automation.enabled)return false;
 const d=c.dao,o=offer(c,op,id),rule=d.autoRules?.[op];
 if(rule&&((rule.count||0)>=rule.max||(rule.spent||0)+o.stones>rule.budget||BigInt(c.stones)-BigInt(o.stones)<BigInt(rule.reserve)||Object.entries(o.items).some(([k,n])=>(c.inventory[k]||0)-n<rule.keepItems)))return false;
 if(o.condition||!canPay(c,o)||d.uses>=d.limit||d.spent+o.stones>d.budget||BigInt(c.stones)-BigInt(o.stones)<BigInt(d.reserve))return false;
 perform(c,op,id,'',t);d.spent+=o.stones;d.uses++;if(rule){rule.count++;rule.spent+=o.stones}return true;
}
export function tickIdleDao(c,ms,t){
 const d=c.dao;
 if(d.study){
  d.study.left-=ms;
  if(d.study.left>0)return;
  const task=d.study;d.study=null;
  if(task.type==='calm'){
   const heart=heartMeditationBonus(c);d.demons=Math.max(0,d.demons-10-heart.demons);d.resolve=Math.min(100,d.resolve+2+heart.resolve);d.mind=Math.min(100,d.mind+2+heart.mind);
   const foundation=settleFoundationPractice(c);
   if(d.foundationMode==='perfect')d.perfectStage=c.stage;
   log(c,'cultivation','Tĩnh tâm viên mãn · giảm tâm ma, tăng đạo tâm.'+(foundation?' Căn cơ tự nhiên tăng '+foundation+' bậc.':''),t);return;
  }
  const bonus=combined(c),mult=(1+(bonus.insight||0))*studyFactors(c).insight*(d.inspiration>0?1.5:1)*(d.preparation.insight?1.3:1);
  delete d.preparation.insight;const amount=Math.max(1,Math.round(16*mult*(1+Math.min(.3,masterBonus(c,'insight')+masterBonus(c,'comprehension')))));
  d.insight+=amount;d.wisdom=Math.min(100,d.wisdom+1);d.mind=Math.min(100,d.mind+1);d.resolve=Math.min(100,d.resolve+1);
  const target=SCROLLS[task.target]?task.target:bookForArt[task.target];
  if(d.foundationMode==='perfect')d.perfectStage=c.stage;
  if(Object.hasOwn(ELEMENTS,task.target)){d.elementStudy??={};d.elementStudy[task.target]=Math.min(100,(d.elementStudy[task.target]||0)+1)}
  if(target)addXp(c,target,Math.max(1,Math.round(16*mult))*2);
  if(d.paths[task.target])d.paths[task.target]++;
  if(rng(c)<Math.min(.24,.08*studyFactors(c).insight+(bonus.luck||0)*.15)){d.inspiration=180000;
   const books=Object.values(SCROLLS).filter(book=>book.stage<=c.stage&&['starter','shop','hunt'].includes(book.source)&&(!d.primary||book.path===d.primary));
   if(books.length){const found=books[Math.floor(rng(c)*books.length)];grantBook(c,found.id);log(c,'item','Cơ duyên trong định · tìm thấy '+found.name+'.',t)}
   log(c,'cultivation','Đốn Ngộ · tăng 50% hiệu suất lĩnh ngộ trong 3 phút.',t)}
  log(c,'cultivation','Hoàn thành ngộ đạo · +'+amount+' điểm ngộ đạo.',t);
  if(d.auto.insight)limited(c,'study',task.target,t);
  return;
 }
 if(!Number.isFinite(autoNext(c)))return;
 d.autoCarry+=ms;
 if(d.autoCarry<60000)return;d.autoCarry-=60000;
 if(c.training&&d.focus&&d.auto.practice){addXp(c,d.focus,4);d.practiceTotal+=4}
 if(c.training&&d.auto.mastery){for(const id of new Set(Object.values(d.slots)))addXp(c,id,2);d.mind=Math.min(100,d.mind+1)}
 if(d.uses>=d.limit)return;
 if(d.auto.calm&&d.demons>=10&&limited(c,'calm','',t))return;
 if(d.auto.pages&&d.focus&&limited(c,'upgrade',d.focus,t))return;
 if(d.auto.meridian){const id=d.channelTarget||Object.keys(MERIDIANS).find(k=>!offer(c,'channel',k).condition&&canPay(c,offer(c,'channel',k)));if(id&&limited(c,'channel',id,t))return}
 if(d.auto.foundation&&limited(c,'base','',t))return;
 if(d.auto.insight&&d.taskTarget)limited(c,'study',d.taskTarget,t);
}
export function battleDiscovery(c,b,e,t){
 if(!b.daoCombat)return;
 const d=c.dao,bonus=combined(c),boss=['boss','hidden'].includes(e.rank);
 if(d.primary)d.paths[d.primary]=(d.paths[d.primary]||0)+1;
 if(d.secondary)d.paths[d.secondary]=(d.paths[d.secondary]||0)+1;
 if(d.primary==='buddha')d.merit=Math.min(1000,d.merit+1);
 if(boss||e.stage>c.stage){d.mind=Math.min(100,d.mind+1);d.resolve=Math.min(100,d.resolve+1)}
 if(c.stage<1)return;
 if(boss||rng(b)<.25+(bonus.luck||0)*.2){
  const range=Math.min(RESOURCE_ROWS.length,4+Math.ceil((e.stage+3)/2));
  const row=RESOURCE_ROWS[Math.floor(rng(b)*range)];
  give(c,row[0],1);log(c,'item','Nhận '+row[1]+' từ '+e.name+'.',t);
 }
 if(c.stage>=5&&(boss||rng(b)<.1+Math.min(.12,bonus.luck||0))){
  const candidates=Object.values(SCROLLS).filter(x=>x.stage<=Math.max(5,e.stage+4)&&(boss?['boss','hunt']:['hunt','starter']).includes(x.source));
  if(candidates.length){const book=candidates[Math.floor(rng(b)*candidates.length)];grantBook(c,book.id);log(c,'item','Tìm thấy bí tịch '+book.name+'.',t)}
 }
}
