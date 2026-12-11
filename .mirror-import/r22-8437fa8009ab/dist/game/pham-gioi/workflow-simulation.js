import {advance,seedNumber} from '../engine.js';
import {makeWorkflow,startWorkflow} from './workflows.js';
import {readSave} from '../storage.js';

const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const extrema=(rows,key)=>{const values=rows.map(r=>BigInt(r[key])).sort((a,b)=>a<b?-1:a>b?1:0);return {minimum:String(values[0]),mean:String(values.reduce((a,b)=>a+b,0n)/BigInt(values.length)),maximum:String(values.at(-1))};};
/** Runs the real event engine against independent copies, never the live RNG,
 * clock, save or rewards. Only c.rng is varied. c.seed and already-created
 * receipts stay unchanged, preserving deterministic character/world contracts. */
export function simulateWorkflowPlan(c,definition,{horizonMs=300000,trials=3,seed='pham-gioi-plan',offline=false}={}){
 if(!int(horizonMs,5000,3600000)||!int(trials,1,4)||typeof seed!=='string'||seed.length>80||typeof offline!=='boolean')throw Error('Mô phỏng giới hạn 5 giây–60 phút, 1–4 lượt.');
 const plan=makeWorkflow(c,definition),rows=[];
 for(let i=0;i<trials;i++){
  const z=readSave(structuredClone(c)),at=c.lastAt,fromStones=BigInt(z.stones),fromQi=BigInt(z.qi),fromWins=z.wins;
  z.rng=seedNumber(seed+'|'+i); // only the isolated sample owns this stream
  if(z.phamGioi?.workflows?.active)z.phamGioi.workflows.active.status='cancelled';
  // Existing independent producers remain in the copied world and are stated
  // in warnings; every compared plan sees exactly the same initial state.
  startWorkflow(z,plan,at);let completedAt=null,error=null;
  try{for(let elapsed=0;elapsed<horizonMs;){elapsed=Math.min(horizonMs,elapsed+5000);advance(z,at+elapsed,offline);const p=z.phamGioi.workflows.active;if(p.status==='done'&&completedAt===null)completedAt=elapsed;}}
  catch(e){error=String(e.message||e).slice(0,180);}
  const p=z.phamGioi.workflows.active;
  rows.push({trial:i+1,status:p.status,reason:error||p.reason,completedAt,stonesNet:String(BigInt(z.stones)-fromStones),qiNet:String(BigInt(z.qi)-fromQi),wins:Math.max(0,z.wins-fromWins),actions:p.report?.actions||0,blocked:p.report?.blocked||0,failed:error!==null,steps:p.steps.map(s=>({id:s.id,name:s.name,status:s.status,runs:s.runs,fallbackRuns:s.fallbackRuns||0,reason:s.reason}))});
 }
 const completed=rows.filter(r=>r.completedAt!==null),warnings=[];
 if(c.phamGioi?.resources?.production?.enabled||c.phamGioi?.resources?.daoPlanner?.enabled||c.journey.farm.active||['waiting','battle'].includes(c.phamGioi?.challenges?.sweep?.phase))warnings.push('Mẫu có cả hoạt động độc lập đang bật; chênh lệch là kết quả toàn nhân vật trong cùng khoảng thời gian.');
 if(offline&&!plan.offline)warnings.push('Kế hoạch không được phép chạy ngoại tuyến; mô phỏng giữ quyền này.');
 return {definition:plan,horizonMs,trials,offline,rows,completed:completed.length,completionMs:completed.length?{minimum:Math.min(...completed.map(x=>x.completedAt)),maximum:Math.max(...completed.map(x=>x.completedAt))}:null,stones:extrema(rows,'stonesNet'),qi:extrema(rows,'qiNet'),warnings,randomness:{varied:'c.rng',preserved:['c.seed','existing receipts']},note:'Mẫu thử dùng engine thật, gồm thời gian chờ. Chênh lệch là ròng toàn nhân vật trong toàn bộ thời lượng thử, kể cả thời gian sau khi kế hoạch hoàn tất. Mỗi lượt chỉ thay chuỗi ngẫu nhiên chiến đấu/rèn; hạt giống nhân vật, kết quả nghề dẫn xuất từ nó và biên nhận đã tạo được giữ nguyên. Đây là mô phỏng có giới hạn, không bảo đảm kết quả sắp tới hoặc tài nguyên được nhận.'};
}
export function compareWorkflowPlans(c,plans,options={}){
 if(!Array.isArray(plans)||plans.length<2||plans.length>3)throw Error('Chọn 2–3 kế hoạch để so trong cùng điều kiện.');
 return {results:plans.map(p=>simulateWorkflowPlan(c,p,options)),horizonMs:options.horizonMs||300000,note:'Cùng nhân vật, ngân sách, thời lượng và chuỗi mẫu cho từng kế hoạch; không quy đổi tu vi, linh thạch và vật tư thành một điểm sức mạnh.'};
}
