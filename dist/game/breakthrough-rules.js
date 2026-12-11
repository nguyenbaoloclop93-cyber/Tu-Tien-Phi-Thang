import {masterBonus} from './site-master/stat-runtime.js';
import {STAGES,difficulty} from './data.js';
import {remainingQi} from './qi-ledger.js';
import {cultivationTarget} from './realm-level.js';
import {PILLS} from './trades/remedies.js';
import {studyFactors} from './dao-rules.js';
import {take} from './trades/state.js';

const gates = [null,'bodyPill','condenseGatePill','foundationGatePill','goldCorePill','nascentSoulPill','soulGatePill','voidGatePill','unityGatePill','greatVehiclePill','thunderGatePill'];
const phaseBase = [100,95,90,85,80,75,70,65,60,55,50];
const realmBase = [100,90,80,70,60,50,40,30,25,20,10];
const losses = {easy:0,normal:.05,hard:.10,inverse:.15,destiny:.20};

export function breakthroughRules(c, premium, minGrade = 1) {
  const realm = STAGES[c.stage].realm;
  const major = c.realmLevel === 60;
  const required = major && realm >= 2 && realm < 10;
  // Phase pills are a choice, never a rare-resource wall between small levels.
  const optional = ((major && realm===1) || (!major && realm>=5 && [40,50].includes(c.realmLevel))) && c.breakPlan?.optionalPill;
  const id = required || optional ? gates[major || !realm ? realm + 1 : realm] : null;
  const grades = c.trades.qualities[id] || {};
  const loose = (c.inventory[id] || 0) - Object.values(grades).reduce((a,b)=>a+b,0);
  const grade = id && !c.journey.locked[id] ? (loose > 0 && minGrade === 1 ? 1 : [1,2,3,4,5].find(q=>q>=minGrade && grades[q]>0) || 0) : 0;
  const usable = !id || c.journey.locked[id] ? 0 : (minGrade === 1 ? loose : 0) +
    Object.entries(grades).reduce((sum,[q,n])=>sum+(Number(q)>=minGrade ? n : 0),0);
  const base = major ? realmBase[realm] : phaseBase[realm] * ([1,.95,.9,.8,.7][c.realmLevel/10-1] || 1);
  const learned = Object.values(c.dao.slots).filter(id=>c.dao.library[id]?.learned);
  const foundationBonus = Math.min(5,Math.max(0,c.dao.foundation-1)*1.5);
  const mindBonus = Math.min(3,c.dao.mind/30);
  const build = Math.min(20, foundationBonus +
    Math.min(4,new Set(learned).size) + Math.min(4,c.dao.awake) +
    Math.min(4,Object.values(c.dao.gifts).reduce((sum,lv)=>sum+lv,0)) +
    mindBonus + premium + (c.body==='linh'?5:0));
  const penalty = Math.min(15,c.dao.demons*.09*studyFactors(c).demon*(1-Math.min(.3,masterBonus(c,'heart_resist'))) + Math.floor(c.trades.poison/12));
  const boost = c.trades.boosts.break;
  const pill = grade ? grade*5 : boost?.until>c.trades.clock ? Math.min(25,boost.power) : 0;
  const pity = Math.min(20,c.failures*2);
  // These are the existing contributions within build, not extra chance bonuses.
  const extraChance=100*Math.min(.3,masterBonus(c,'break_chance'));
  const components = {...(extraChance?{masterBonus:extraChance}:{}),base,build,pill,difficulty:difficulty(c).chance,penalty,pity,foundationBonus,mindBonus};
  return {id,name:PILLS.find(x=>x.id===id)?.name,grade,loose,usable,required,components,
    loss:(losses[c.difficulty] ?? difficulty(c).loss)*(c.dao.foundationMode==='steady'?.5:1),
    chance:!realm ? 100 : required && !grade ? 0 : c.failures>=10 ? 100 : Math.max(5,Math.min(95,base+build+pill+difficulty(c).chance-penalty+pity+extraChance))};
}
export function breakthroughGuide(c, minGrade = 1) {
  const d=c.dao,mode=d.foundationMode||'quick';
  const rules=breakthroughRules(c,mode==='perfect'?12:mode==='steady'?5:0,minGrade);
  const display=n=>Math.round(n*100)/100;
  const locked=rules.id&&c.journey.locked[rules.id];
  let pillTip='Bậc hiện tại không yêu cầu đan vượt ải. Theo dõi tu vi, linh thạch và điều kiện chuẩn bị ở bảng Đột phá.';
  if(rules.id){
    const requirement=rules.required?'Đại đột phá này cần một viên đan vượt ải.':'Đan vượt ải đang được chọn làm hỗ trợ tùy chọn.';
    pillTip=requirement+' Có thể luyện tại Bách Nghệ hoặc tìm trong Thương hội. '+
      (locked?'Hãy mở khóa đan trong Túi đồ trước khi dùng.':
        rules.usable>0?'Có '+rules.usable+' viên sử dụng được từ phẩm '+minGrade+' trở lên.':
          'Cần ít nhất một viên không hỏng, không bị khóa và đạt phẩm '+minGrade+' trở lên.');
  }
  return {
    foundation:{value:d.foundation,max:5,bonus:display(rules.components.foundationBonus),
      tip:'Tĩnh tâm miễn phí 30 giây giúp tăng căn cơ khi đạt mốc cảnh giới, kiên định và minh tâm; đột phá hoàn mỹ thành công cũng tăng một bậc. Căn cơ đóng góp tối đa 5 điểm phần trăm trong phần bồi dưỡng.'},
    mind:{value:d.mind,resolve:d.resolve,bonus:display(rules.components.mindBonus),
      tip:'Tĩnh tâm 30 giây, ngộ đạo hoặc thắng Boss giúp rèn đạo tâm và kiên định. Đạo tâm đóng góp tối đa 3 điểm phần trăm trong phần bồi dưỡng.'},
    demon:{value:d.demons,poison:c.trades.poison,penalty:display(rules.components.penalty),
      tip:'Tĩnh tâm giúp giảm tâm ma. Kiểm tra đan độc và dược lực tại Bách Nghệ trước khi dùng thêm đan; mức phạt còn phụ thuộc độ khó.'},
    gatePill:{id:rules.id,name:rules.name,usable:rules.usable,grade:rules.grade,required:rules.required,tip:pillTip}
  };
}
export function spendGatePill(c,rules){
  if (rules.grade) take(c,rules.id,1,rules.grade===1 && rules.loose>0 ? 0 : rules.grade);
}

export const autoDefaults = {optionalPill:false,autoMinor:true,autoPhase:true,autoMajor:true,minGrade:1,stoneReserve:0,pillReserve:0,qiReserve:0,maxRetries:10,stopRank:600};
export function autoPermitted(c,info) {
  const rules = {...autoDefaults,...c.breakPlan};
  const rank = c.stage ? (STAGES[c.stage].realm-1)*60+c.realmLevel : 0;
  if (rank >= rules.stopRank || !info.ready || info.chance < c.threshold) return false;
  if(info.novice)return c.stage ? rules.autoMinor : rules.autoMajor;
  if(remainingQi(c,cultivationTarget(c)) < BigInt(rules.qiReserve)) return false;
  if (info.minor) return rules.autoMinor && BigInt(c.stones)-BigInt(info.cost)>=BigInt(rules.stoneReserve);
  if (!(c.realmLevel===60 || !c.stage ? rules.autoMajor : rules.autoPhase)) return false;
  return c.failures <= rules.maxRetries && BigInt(c.stones)-BigInt(info.cost)>=BigInt(rules.stoneReserve)
    && (!info.grade || (info.grade>=rules.minGrade && info.usable>rules.pillReserve));
}
