// Optional V3 Dao-heart progression. Existing saveVersion 5 slots remain readable.
// All mutations happen inside the caller's editSlot/settleSlot transaction.
import {STAGES} from './data.js';

// EXP002-R2: cultivation quality is earned through practice, independently of
// the innate elemental root. Existing higher foundation is never reduced.
const PRACTICE_FOUNDATION=Object.freeze([
 {level:1,realm:0,resolve:0,mind:0},
 {level:2,realm:1,resolve:8,mind:4},
 {level:3,realm:3,resolve:20,mind:12},
 {level:4,realm:5,resolve:40,mind:24},
 {level:5,realm:8,resolve:60,mind:40}
]);
export function foundationTrainingInfo(c){
 const target=PRACTICE_FOUNDATION.find(x=>x.level>c.dao.foundation);
 if(!target)return {complete:true,current:c.dao.foundation,target:5,ready:false,sessions:0,seconds:0};
 const realm=STAGES[c.stage].realm,bonus=heartMeditationBonus(c);
 const sessions=Math.max(0,Math.ceil((target.resolve-c.dao.resolve)/(2+bonus.resolve)),Math.ceil((target.mind-c.dao.mind)/(2+bonus.mind)));
 return {complete:false,current:c.dao.foundation,target:target.level,realm:target.realm,realmReady:realm>=target.realm,
  resolve:target.resolve,mind:target.mind,ready:realm>=target.realm&&sessions===0,
  sessions:Math.max(1,sessions),seconds:Math.max(1,sessions)*30,
  source:{tab:'dao',section:'channels',action:'calm',label:'Tĩnh tâm 30 giây — miễn phí'}};
}
export function settleFoundationPractice(c){
 const before=c.dao.foundation;
 for(const target of PRACTICE_FOUNDATION){
  if(target.level>c.dao.foundation&&STAGES[c.stage].realm>=target.realm&&c.dao.resolve>=target.resolve&&c.dao.mind>=target.mind)c.dao.foundation=target.level;
 }
 return c.dao.foundation-before;
}
export function cultivationPracticeGuide(c){
 const bonus=heartMeditationBonus(c);
 return {durationMs:30000,free:true,resolveGain:2+bonus.resolve,mindGain:2+bonus.mind,demonReduction:10+bonus.demons,
  foundation:foundationTrainingInfo(c),perfectPrepared:c.dao.perfectStage===c.stage,
  description:'Tĩnh tâm miễn phí tăng kiên định, minh tâm và giảm tâm ma. Đạt mốc thực hành sẽ tự củng cố căn cơ; linh căn bẩm sinh được giữ nguyên.'};
}
export const HEART_PATHS=Object.freeze({
 resolve:{name:'Kiên Nghị Chi Đạo',desc:'Bền bỉ vượt thất bại, giữ vững căn cơ.'},
 insight:{name:'Minh Ngộ Chi Đạo',desc:'Minh tâm, lĩnh ngộ và hóa giải mê chướng.'},
 battle:{name:'Chiến Ý Chi Đạo',desc:'Dũng khí đối diện thử thách, không mù quáng.'},
 serenity:{name:'Thanh Tịnh Chi Đạo',desc:'Thanh tâm tĩnh tọa, hồi phục và chế ngự tâm ma.'}
});
export const DEMON_TYPES=Object.freeze({
 fear:{name:'Sợ Hãi Tâm Ma',solution:'steady',desc:'Giữ vững ý chí trước bóng tối.'},
 obsession:{name:'Chấp Niệm Tâm Ma',solution:'release',desc:'Buông bỏ chấp niệm, tránh tham cầu.'},
 fury:{name:'Cuồng Chiến Tâm Ma',solution:'guard',desc:'Kiềm chế chiến ý, không nóng vội.'},
 illusion:{name:'Mê Chướng Tâm Ma',solution:'insight',desc:'Minh ngộ chân tướng của huyễn cảnh.'}
});
const isOwn=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const cap=n=>Math.max(0,Math.min(100,n));
const peace=c=>!c.battle&&!c.journey.farm.active&&!c.dao.study&&!c.trades?.mine;
export function daoHeartView(c){
 const d=c.dao;
 return {path:d.heartPath??null,resolve:d.resolve,mind:d.mind,foundation:d.foundation,demons:d.demons,
  trial:d.innerTrial??null,completed:d.innerWins??{},nextSwitchAt:d.heartSwitchAt??0};
}
export function chooseHeartPath(c,path,now=c.lastAt){
 if(!isOwn(HEART_PATHS,path))throw Error('Con đường đạo tâm không hợp lệ.');
 if(!peace(c))throw Error('Hãy kết thúc giao tranh hoặc bế quan trước khi chọn đạo tâm.');
 if(c.dao.heartPath===path)return false;
 if(now<(c.dao.heartSwitchAt??0))throw Error('Cần thêm thời gian để điều chỉnh đạo tâm.');
 if(c.dao.heartPath){
  if(BigInt(c.stones)<10n)throw Error('Cần 10 linh thạch để thay đổi khuynh hướng đạo tâm.');
  c.stones=String(BigInt(c.stones)-10n);
 }
 c.dao.heartPath=path;
 // Use real world timestamp; switching is deliberate and cannot be spammed for stat bonuses.
 c.dao.heartSwitchAt=now+7*86400000;
 return true;
}
export function heartMeditationBonus(c){
 switch(c.dao.heartPath){
  case 'resolve':return {resolve:1,mind:0,demons:0};
  case 'insight':return {resolve:0,mind:1,demons:0};
  case 'serenity':return {resolve:0,mind:0,demons:2};
  default:return {resolve:0,mind:0,demons:0};
 }
}
export function startInnerTrial(c,type){
 if(!isOwn(DEMON_TYPES,type))throw Error('Loại tâm ma không tồn tại.');
 if(!peace(c)||c.dao.innerTrial)throw Error('Cần kết thúc hoạt động trước khi đối diện tâm ma.');
 if(c.dao.demons<10)throw Error('Tâm ma chưa đủ mạnh để hình thành khảo nghiệm.');
 c.dao.innerTrial={type,step:0,mistakes:0};
 return c.dao.innerTrial;
}
export function innerTrialChoice(c,choice){
 const t=c.dao.innerTrial;
 if(!t||!isOwn(DEMON_TYPES,t.type))throw Error('Không có khảo nghiệm tâm ma đang hoạt động.');
 if(!peace(c))throw Error('Hãy kết thúc hoạt động trước khi vượt tâm ma.');
 if(!['steady','release','guard','insight'].includes(choice))throw Error('Lựa chọn không hợp lệ.');
 if(choice!==DEMON_TYPES[t.type].solution){
  t.mistakes++;
  c.dao.demons=cap(c.dao.demons+1);
  if(t.mistakes>=3){c.dao.innerTrial=null;return {finished:true,success:false}}
  return {finished:false,success:false};
 }
 t.step++;
 if(t.step<3)return {finished:false,success:true};
 c.dao.demons=cap(c.dao.demons-10);
 // Rewards for first victory only. Repeating the same trial only cleanses demons.
 c.dao.innerWins??={};
 if(!c.dao.innerWins[t.type]){
  c.dao.resolve=cap(c.dao.resolve+2);
  c.dao.mind=cap(c.dao.mind+2);
 }
 c.dao.innerWins[t.type]=Math.min(100000,(c.dao.innerWins[t.type]||0)+1);
 c.dao.innerTrial=null;
 return {finished:true,success:true};
}
export function validHeartExtensions(d){
 const key=k=>isOwn(HEART_PATHS,k);
 const demon=k=>isOwn(DEMON_TYPES,k);
 const whole=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
 if(d.heartPath!==undefined&&d.heartPath!==null&&!key(d.heartPath))return false;
 if(d.heartSwitchAt!==undefined&&!whole(d.heartSwitchAt,0,Number.MAX_SAFE_INTEGER))return false;
 if(d.innerWins!==undefined&&(!d.innerWins||typeof d.innerWins!=='object'||Array.isArray(d.innerWins)||Object.entries(d.innerWins).some(([k,n])=>!demon(k)||!whole(n,1,100000))))return false;
 if(d.innerTrial!==undefined&&d.innerTrial!==null){const t=d.innerTrial;if(!t||typeof t!=='object'||Array.isArray(t)||!demon(t.type)||!whole(t.step,0,2)||!whole(t.mistakes,0,2)||Object.keys(t).some(k=>!['type','step','mistakes'].includes(k)))return false;}
 return true;
}
