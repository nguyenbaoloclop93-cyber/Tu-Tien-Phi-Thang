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
  const penalty = Math.min(15,c.dao.demons*.09*studyFactors(c).demon + Math.floor(c.trades.poison/12));
  const boost = c.trades.boosts.break;
  const pill = grade ? grade*5 : boost?.until>c.trades.clock ? Math.min(25,boost.power) : 0;
  const pity = Math.min(20,c.failures*2);
  const components = {base,build,foundationBonus,mindBonus,pill,difficulty:difficulty(c).chance,penalty,pity};
  return {id,name:PILLS.find(x=>x.id===id)?.name,grade,loose,usable,required,components,
    loss:(losses[c.difficulty] ?? difficulty(c).loss)*(c.dao.foundationMode==='steady'?.5:1),
    chance:!realm ? 100 : required && !grade ? 0 : c.failures>=10 ? 100 : Math.max(5,Math.min(95,base+build+pill+difficulty(c).chance-penalty+pity))};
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

// The guide reads the same factors as breakthroughRules; display never grants stats.
export function breakthroughGuide(c){
 const d=c.dao,p=c.trades,r=breakthroughRules(c,0,c.breakPlan?.minGrade??1);
 return {
  foundation:{value:d.foundation,max:5,bonus:Math.min(5,Math.max(0,d.foundation-1)*1.5),tip:'Bồi dưỡng căn cơ qua tĩnh tâm và công pháp; cộng tối đa 5 điểm phần trăm.'},
  mind:{value:d.mind,resolve:d.resolve,bonus:Math.min(3,d.mind/30),tip:'Đạo tâm đóng góp tối đa 3 điểm phần trăm vào nhóm bồi dưỡng. Kiên định hỗ trợ rèn luyện.'},
  demon:{value:d.demons,poison:p.poison,penalty:r.components.penalty,tip:'Giảm tâm ma bằng tĩnh tâm; đan độc giảm theo thời gian và đan giải độc.'},
  gatePill:{id:r.id,name:r.name,usable:r.usable,tip:r.id?'Đan phải đủ phẩm chất và được mở khóa để vượt ải.':'Bước này không bắt buộc dùng đan vượt ải.'}
 };
}
