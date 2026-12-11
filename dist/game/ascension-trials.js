import {masterBonus} from './site-master/stat-runtime.js';
// V3 trials at the end of each 60-level realm; no additional playable world.
// Only future transitions are gated. Already-reached levels are never rolled back.
import {STAGES} from './data.js';
import {currentJob} from './trades/production.js';
const ACTIONS={endure:'Chịu đựng',purify:'Tẩy luyện',stabilize:'Ổn định',pill:'Điều tức',guard:'Hộ thể',focus:'Ngưng thần',release:'Buông chấp',observe:'Quan sát',merge:'Dung hợp',meditate:'Tĩnh tâm',thunder:'Dẫn lôi'};
const def=(name,kind,minResolve,minMind,steps)=>({name,kind,minResolve,minMind,steps});
export const ASCENSION_TRIALS=Object.freeze({
 1:def('Tẩy Kinh Phạt Tủy','survival',8,0,[['Tẩy rửa kinh mạch','purify'],['Chịu đựng đau đớn','endure'],['Ổn định khí huyết','stabilize']]),
 2:def('Trúc Lập Đạo Cơ','foundation',16,0,[['Chuẩn bị đạo cơ','pill'],['Cố định nền tảng','stabilize'],['Tĩnh tọa củng cố','meditate']]),
 3:def('Ngưng Tụ Kim Đan','alchemy',22,8,[['Tích tụ chân nguyên','focus'],['Ngưng tụ linh lực','merge'],['Ổn định kim đan','stabilize']]),
 4:def('Phá Đan Thành Anh','rebirth',28,12,[['Quan sát vết nứt','observe'],['Phá đan tái sinh','endure'],['Ngưng thần định anh','focus']]),
 5:def('Khảo Nghiệm Thần Thức','mental',34,16,[['Phá huyễn chướng','observe'],['Buông sợ hãi','release'],['Giữ tâm sáng suốt','meditate']]),
 6:def('Lĩnh Ngộ Hư Không','void',40,20,[['Cảm nhận hư không','observe'],['Lĩnh ngộ vô thường','focus'],['Dung hợp đạo ý','merge']]),
 7:def('Dung Hợp Nguyên Thần','fusion',46,24,[['Tập trung nguyên thần','focus'],['Hợp nhất chân linh','merge'],['Ổn định tâm cảnh','stabilize']]),
 8:def('Hoàn Thiện Đạo Tâm','heart',52,28,[['Nhận ra chấp niệm','observe'],['Buông bỏ vọng tưởng','release'],['Kiên định đạo tâm','meditate']]),
 9:def('Thiên Lôi Khảo Nghiệm','thunder',60,32,[['Dẫn thiên lôi','thunder'],['Hộ thể vượt kiếp','guard'],['Ổn định sau lôi kiếp','stabilize']]),
 10:def('Đại Thiên Kiếp','final',70,36,[['Dẫn lôi khai kiếp','thunder'],['Chịu đựng đại kiếp','endure'],['Giữ vững đạo tâm','meditate']])
});
export const TRIAL_ACTIONS=ACTIONS;
const integer=(x,l,h)=>Number.isSafeInteger(x)&&x>=l&&x<=h;
export function ascentState(c){return c.dao.ascension??{completed:[],active:null,finalComplete:false};}
export function ascentInfo(c){
 const realm=STAGES[c.stage].realm,final=realm===10&&c.realmLevel===60;
 if(!realm||c.realmLevel!==60)return {available:false,done:false,reason:'Chưa đến đại bình cảnh.'};
 const cfg=ASCENSION_TRIALS[realm],state=ascentState(c),done=state.completed.includes(realm)||(final&&state.finalComplete);
 const d=c.dao;
 const ready=d.resolve>=cfg.minResolve&&d.mind>=cfg.minMind&&d.demons<=60;
 const phase=state.active?.realm===realm?state.active.step:0;
 const reason=ready?'':`Cần kiên định ${cfg.minResolve}, minh tâm ${cfg.minMind}, tâm ma không quá 60. Tĩnh tâm miễn phí tại Tu đạo tăng mỗi chỉ số ít nhất 2 và giảm 10 tâm ma sau 30 giây.`;
 return {available:true,realm,name:cfg.name,kind:cfg.kind,ready,reason,done,final,
  minResolve:cfg.minResolve,minMind:cfg.minMind,maxDemons:60,
  phase,step:cfg.steps[phase]??null,steps:cfg.steps.length};
}
function peaceful(c){return !c.battle&&!c.journey.farm.active&&!c.dao.study&&!c.trades?.mine&&currentJob(c)?.mode!=='active'}
export function startAscent(c){
 const a=ascentInfo(c);if(!a.available||a.done||!a.ready||!peaceful(c))throw Error(a.reason||'Chưa đủ điều kiện tham gia đại khảo nghiệm.');
 const s=c.dao.ascension??={completed:[],active:null,finalComplete:false};
 if(s.active?.realm===a.realm)throw Error('Đang có khảo nghiệm chưa kết thúc.');
 if(s.active){
  // Earlier Site rules could advance a Beta import past its unfinished trial.
  // Preserve that exact state as metadata only when a valid new trial starts;
  // reads and failed starts neither discard it nor award a completion.
  const history=s.supersededActiveTrials??[];
  if(!Array.isArray(history))throw Error('Lịch sử khảo nghiệm chưa tương thích. Hãy giữ bản lưu gốc.');
  s.supersededActiveTrials=[...history,structuredClone(s.active)];
 }
 s.active={realm:a.realm,step:0,mistakes:0};
 return s.active;
}
export function ascentChoice(c,action){
 const s=c.dao.ascension,a=s?.active,cfg=ASCENSION_TRIALS[a?.realm];
 if(!cfg||!peaceful(c))throw Error('Không có khảo nghiệm hợp lệ hoặc đang bận.');
 if(!Object.hasOwn(ACTIONS,action))throw Error('Thao tác khảo nghiệm không hợp lệ.');
 if(c.realmLevel!==60||STAGES[c.stage].realm!==a.realm)throw Error('Cảnh giới không còn phù hợp.');
 const [label,correct]=cfg.steps[a.step];
 if(action!==correct){
  a.mistakes++;const ward=masterBonus(c,'tribulation_resist');c.dao.demons=Math.min(100,c.dao.demons+Math.max(1,Math.round(2*(1-ward))));
  if(a.mistakes>=3){s.active=null;return {finished:true,success:false}}
  return {finished:false,success:false};
 }
 a.step++;
 if(a.step<cfg.steps.length)return {finished:false,success:true};
 s.completed.push(a.realm);s.active=null;
 if(a.realm===10)s.finalComplete=true;
 c.dao.resolve=Math.min(100,c.dao.resolve+1);
 return {finished:true,success:true};
}
export function validAscentExtension(d){
 const s=d.ascension;if(s===undefined)return true;
 if(!s||typeof s!=='object'||Array.isArray(s)||!Array.isArray(s.completed)||s.completed.length>10||new Set(s.completed).size!==s.completed.length||s.completed.some(k=>!integer(k,1,10))||typeof s.finalComplete!=='boolean')return false;
 if(s.finalComplete&&!s.completed.includes(10))return false;
 if(s.active!==null){const a=s.active;if(!a||typeof a!=='object'||Array.isArray(a)||!integer(a.realm,1,10)||s.completed.includes(a.realm)||!integer(a.step,0,2)||!integer(a.mistakes,0,2))return false;}
 // Validate fields used by this ruleset while retaining unknown extension
 // metadata from accepted Site saves. Never strip it during a read/upgrade.
 return true;
}
