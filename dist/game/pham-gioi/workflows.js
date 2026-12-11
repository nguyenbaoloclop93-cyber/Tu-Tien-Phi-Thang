import {AUTO_CATALOG,ESSENTIAL_ITEMS} from '../optimization/catalog.js';
import {ensureOptimization,validActionOptions,validTime,decimal,reconcileState} from '../optimization/state.js';
import {GOODS} from '../items.js';
import {STAGES} from '../data.js';
import {peaceful} from '../optimization/resources.js';
import {workflowPolicy,validWorkflowPolicy,validFallback,normalizeFallback,scheduleAllows,initializeWorkflowReport,observeWorkflowProgress,rebaseWorkflowObservation,rankWorkflowSteps,validWorkflowReport} from './workflow-policy.js';

const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const safe=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const text=(x,max=100)=>typeof x==='string'&&x.length>0&&x.length<=max&&!/[\u0000-\u001f]/.test(x);
export const WORKFLOW_LIMITS=Object.freeze({steps:16,library:8,history:40,stockRules:5,maxDuration:30*86400000});
export const WORKFLOW_TEMPLATES=Object.freeze({
 preparation:{id:'preparation',name:'Chuẩn bị và đột phá',description:'Tĩnh tâm rồi thử đột phá một lần khi đủ điều kiện.'},
 cultivation:{id:'cultivation',name:'Bế quan đến mục tiêu',description:'Tu luyện đến lượng tu vi đã đặt; giữ nguyên tu vi dư.'},
 supplies:{id:'supplies',name:'Bổ sung vật tư',description:'Mua vật tư được cho phép đến mức tồn kho; vẫn giữ mọi dự trữ.'},
 equipment:{id:'equipment',name:'Hoàn thiện cường hóa',description:'Cường hóa trang bị đang mặc đến cấp đã chọn.'},
 refinement:{id:'refinement',name:'Hoàn thiện tinh luyện',description:'Tinh luyện trang bị đang mặc trong hạn mức hiện tại.'},
 hunt:{id:'hunt',name:'Săn theo mục tiêu',description:'Săn quái thường đến số trận thắng đã đặt, không tự chọn Boss.'},
 companion:{id:'companion',name:'Nuôi dưỡng linh thú',description:'Cho linh thú đã chọn ăn đến cấp mục tiêu.'},
 foundation:{id:'foundation',name:'Củng cố căn cơ',description:'Tĩnh tâm theo điều kiện Phàm Giới hiện tại.'}
});
const fresh=()=>({version:1,serial:0,active:null,library:[],history:[],stockRules:[]});
export const workflowSnapshot=c=>c.phamGioi?.workflows||fresh();
export function ensureWorkflows(c){
 if(c.phamGioi===undefined)c.phamGioi={version:1};
 if(c.phamGioi.version!==1)throw Error('Kế hoạch tu hành thuộc phiên bản mới hơn.');
 return c.phamGioi.workflows??=fresh();
}
function validCondition(q){
 if(!obj(q)||!text(q.kind,24))return false;
 switch(q.kind){
 case 'actions':return int(q.target,1,10000);
 case 'inventory':return Object.hasOwn(GOODS,q.item)&&int(q.target,0,999999999);
 case 'qi':case 'stones':return decimal(q.target);
 case 'wins':return int(q.target,0);
 case 'heart':return int(q.target,0,100);
 case 'foundation':return int(q.target,1,5);
 case 'gearPlus':return int(q.target,0,50);
 case 'gearRefine':return int(q.target,0,25);
 case 'petLevel':return safe(q.id)&&int(q.target,1,60);
 case 'realmRank':return int(q.target,0,600);
 case 'idle':case 'breakthroughReady':return true;
 default:return false;
 }
}
function validSteps(steps,active=false){
 if(!Array.isArray(steps)||!steps.length||steps.length>WORKFLOW_LIMITS.steps)return false;
 const ids=new Set(steps.map(s=>s?.id));if(ids.size!==steps.length)return false;
 for(const s of steps){
  if(!obj(s)||!safe(s.id)||!text(s.name,80)||!Object.hasOwn(AUTO_CATALOG,s.action)||!validActionOptions(s.action,s.options)||!validCondition(s.until)||!int(s.priority,0,100)||!int(s.maxRuns,1,10000)||!Array.isArray(s.after)||s.after.length>16||new Set(s.after).size!==s.after.length||s.after.some(id=>!ids.has(id)||id===s.id))return false;
  if(!validFallback(s))return false;
  if(active&&(!['pending','running','done','skipped'].includes(s.status)||!int(s.runs,0,10000)||!validTime(s.completedAt)||typeof s.reason!=='string'||s.reason.length>180))return false;
 }
 const visited=new Set(),visiting=new Set(),byId=new Map(steps.map(s=>[s.id,s]));
 const visit=id=>{if(visiting.has(id))return false;if(visited.has(id))return true;visiting.add(id);if(!byId.get(id).after.every(visit))return false;visiting.delete(id);visited.add(id);return true};
 return steps.every(s=>visit(s.id));
}
function validDefinition(p){return obj(p)&&text(p.name,80)&&typeof p.offline==='boolean'&&['pause','continue'].includes(p.finish)&&int(p.durationMs,5000,WORKFLOW_LIMITS.maxDuration)&&int(p.maxFailures,1,100)&&validSteps(p.steps)&&validWorkflowPolicy(p.policy)}
export function validateWorkflows(c){
 const w=c.phamGioi?.workflows;if(w===undefined)return true;
 if(!obj(w)||w.version!==1||!int(w.serial)||!Array.isArray(w.library)||w.library.length>8||!Array.isArray(w.history)||w.history.length>40||!Array.isArray(w.stockRules)||w.stockRules.length>5)return false;
 if(!w.library.every(p=>safe(p.id)&&validDefinition(p))||new Set(w.library.map(p=>p.id)).size!==w.library.length)return false;
 if(!w.history.every(e=>obj(e)&&safe(e.id)&&text(e.name,80)&&['done','paused','cancelled'].includes(e.status)&&validTime(e.at)&&typeof e.reason==='string'&&e.reason.length<=180))return false;
 if(!w.stockRules.every(r=>obj(r)&&ESSENTIAL_ITEMS.includes(r.item)&&int(r.low,0,98)&&int(r.high,r.low+1,99)&&typeof r.enabled==='boolean'&&typeof r.active==='boolean')||new Set(w.stockRules.map(r=>r.item)).size!==w.stockRules.length)return false;
 const p=w.active;if(p===null)return true;
 return validDefinition(p)&&safe(p.id)&&validSteps(p.steps,true)&&['running','paused','done','cancelled'].includes(p.status)&&validTime(p.startedAt)&&validTime(p.deadline)&&p.deadline>=p.startedAt&&int(p.failureStart)&&typeof p.reason==='string'&&p.reason.length<=180&&validWorkflowReport(p);
}
export function makeWorkflow(c,input){
 if(!obj(input))throw Error('Thiếu cấu hình kế hoạch.');
 const definition={name:String(input.name||'Kế hoạch tu hành'),offline:input.offline===true,finish:input.finish||'pause',durationMs:input.durationMs??3600000,maxFailures:input.maxFailures??3,steps:[]};
 if(input.policy!==undefined)definition.policy=workflowPolicy(input.policy);
 if(!Array.isArray(input.steps)||input.steps.length>16)throw Error('Kế hoạch chỉ chứa tối đa 16 bước.');
 definition.steps=input.steps.map((s,i)=>{
  const spec=AUTO_CATALOG[s.action];if(!spec)throw Error('Tác vụ không có trong Thiên Cơ.');
  const fallback=normalizeFallback(s.fallback);
  return {id:s.id||'step-'+(i+1),name:s.name||spec.name,action:s.action,options:{...structuredClone(spec.options),...structuredClone(s.options||{})},until:structuredClone(s.until||{kind:'actions',target:1}),after:[...(s.after||[])],priority:s.priority??50,maxRuns:s.maxRuns??100,...(fallback?{fallback}:{})};
 });
 if(!validDefinition(definition))throw Error('Kế hoạch không hợp lệ: kiểm tra giới hạn, điều kiện hoặc vòng phụ thuộc.');
 return definition;
}
export function workflowFromTemplate(c,id,options={}){
 if(!Object.hasOwn(WORKFLOW_TEMPLATES,id))throw Error('Không có mẫu kế hoạch này.');
 const target=options.target;
 let steps;
 switch(id){
 case 'preparation':steps=[{id:'heart',action:'AUTO-03',options:{target:Number(target??60)},until:{kind:'heart',target:Number(target??60)}},{id:'gate',action:'AUTO-02',after:['heart'],options:{minChance:90,minGrade:1},until:{kind:'actions',target:1},maxRuns:1}];break;
 case 'cultivation':steps=[{action:'AUTO-01',options:{mode:options.mode||'steady'},until:{kind:'qi',target:String(target??c.qi)},maxRuns:1}];break;
 case 'supplies':steps=[{action:'AUTO-24',options:{allowlist:[options.item||'hpPill'],stock:Number(target??5),limit:99},until:{kind:'inventory',item:options.item||'hpPill',target:Number(target??5)},maxRuns:99}];break;
 case 'equipment':case 'refinement':steps=[{action:id==='equipment'?'AUTO-15':'AUTO-16',options:{target:Number(target??5),limit:50},until:{kind:id==='equipment'?'gearPlus':'gearRefine',target:Number(target??5)},maxRuns:1000}];break;
 case 'hunt':steps=[{action:'AUTO-08',options:{area:options.area||c.journey.area,maxBattles:Number(target??10)},until:{kind:'wins',target:c.wins+Number(target??10)},maxRuns:Number(target??10)}];break;
 case 'companion':{const pet=options.pet||c.companions.activePet;if(!pet)throw Error('Chọn linh thú cần nuôi dưỡng trước.');steps=[{action:'AUTO-19',options:{beast:pet,limit:99},until:{kind:'petLevel',id:pet,target:Number(target??5)},maxRuns:999}];break;}
 case 'foundation':steps=[{action:'AUTO-04',options:{target:Number(target??3)},until:{kind:'foundation',target:Number(target??3)},maxRuns:1000}];break;
 }
 return makeWorkflow(c,{name:options.name||WORKFLOW_TEMPLATES[id].name,offline:!!options.offline,finish:'pause',durationMs:options.durationMs??3600000,maxFailures:options.maxFailures??3,steps});
}
export function workflowCondition(c,step,hooks={}){
 const q=step.until;let current;
 switch(q.kind){
 case 'actions':current=step.runs||0;break;
 case 'inventory':current=c.inventory[q.item]||0;break;
 case 'qi':case 'stones':return {met:BigInt(c[q.kind])>=BigInt(q.target),current:c[q.kind],target:q.target};
 case 'wins':current=c.wins;break;
 case 'heart':current=Math.min(c.dao.resolve,c.dao.mind);return {met:current>=q.target&&c.dao.demons<=20,current,target:q.target,demons:c.dao.demons};
 case 'foundation':current=c.dao.foundation;break;
 case 'gearPlus':case 'gearRefine':{const all=[...new Set(Object.values(c.journey.equipped))].filter(Boolean).map(id=>c.journey.gear.find(g=>g.uid===id)).filter(Boolean);current=all.length?Math.min(...all.map(g=>q.kind==='gearPlus'?g.plus:g.refine||0)):0;return {met:all.length>0&&current>=q.target,current,target:q.target};}
 case 'petLevel':current=c.companions.pets[q.id]?.level||0;break;
 case 'realmRank':current=c.stage?(STAGES[c.stage].realm-1)*60+c.realmLevel:0;break;
 case 'idle':return {met:peaceful(c),current:Number(peaceful(c)),target:1};
 case 'breakthroughReady':return {met:!!hooks.advanceInfo?.(c).ready,current:Number(!!hooks.advanceInfo?.(c).ready),target:1};
 default:return {met:false,current:0,target:0};
 }
 return {met:current>=q.target,current,target:q.target};
}
function history(w,p,now){w.history.unshift({id:p.id,name:p.name,status:p.status,at:now,reason:p.reason,...(p.report?{summary:structuredClone(p.report)}:{})});if(w.history.length>40)w.history.length=40}
export function startWorkflow(c,input,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thời gian kế hoạch không hợp lệ.');
 const definition=makeWorkflow(c,input),working=structuredClone(c),w=ensureWorkflows(working);
 if(w.active?.status==='running')throw Error('Tạm dừng hoặc kết thúc kế hoạch hiện tại trước.');
 if(w.serial>=Number.MAX_SAFE_INTEGER)throw Error('Đã đạt giới hạn số kế hoạch.');
 if(now+definition.durationMs>8640000000000000)throw Error('Thời hạn kế hoạch vượt giới hạn.');
 const p={...definition,id:'plan-'+(++w.serial),startedAt:now,deadline:now+definition.durationMs,failureStart:c.phamGioi?.cultivation?.failures||0,status:'running',reason:'Đang chờ chu kỳ Thiên Cơ',steps:definition.steps.map(s=>({...s,status:'pending',runs:0,completedAt:0,reason:''}))};
 w.active=p;
 initializeWorkflowReport(working,p,now);
 const a=ensureOptimization(working,now).automation;
 a.enabled=true;a.nextAt=Math.max(now,a.clock);if(definition.offline)a.offline=true;
 reconcileState(c,working);return structuredClone(p);
}
export function controlWorkflow(c,command,now=c.lastAt){
 if(!['pause','resume','cancel'].includes(command)||!validTime(now))throw Error('Lệnh kế hoạch không hợp lệ.');
 const w=ensureWorkflows(c),p=w.active;if(!p)throw Error('Chưa có kế hoạch.');
 observeWorkflowProgress(c,now);
 if(command==='resume'){
  if(p.status!=='paused'||now>=p.deadline)throw Error('Kế hoạch đã kết thúc hoặc hết thời hạn. Hãy tạo kế hoạch mới.');
  p.status='running';p.reason='Tiếp tục từ bước đã lưu';rebaseWorkflowObservation(c,now,'Tiếp tục sau khoảng tạm dừng');const a=ensureOptimization(c,now).automation;a.enabled=true;a.nextAt=Math.max(now,a.clock);return;
 }
 if(['done','cancelled'].includes(p.status))return;
 p.status=command==='pause'?'paused':'cancelled';p.reason=command==='pause'?'Đã tạm dừng theo yêu cầu':'Đã kết thúc theo yêu cầu';
 ensureOptimization(c,now).automation.enabled=false;history(w,p,now);
}
export function saveWorkflowTemplate(c,input,id){
 const definition=makeWorkflow(c,input),w=ensureWorkflows(c);
 if(id!==undefined&&!safe(id))throw Error('Mã mẫu không hợp lệ.');
 const found=id&&w.library.find(x=>x.id===id);
 if(found){Object.assign(found,definition);return found.id}
 if(w.library.length>=8)throw Error('Thư viện đã đủ 8 kế hoạch.');
 if(!id&&w.serial>=Number.MAX_SAFE_INTEGER)throw Error('Đã đạt giới hạn số kế hoạch.');
 const key=id||'custom-'+(++w.serial);if(w.library.some(x=>x.id===key))throw Error('Mã kế hoạch đã tồn tại.');
 w.library.push({id:key,...definition});return key;
}
export function removeWorkflowTemplate(c,id){const w=ensureWorkflows(c),i=w.library.findIndex(x=>x.id===id);if(i<0)throw Error('Không có kế hoạch này.');w.library.splice(i,1)}
export function configureStockRule(c,input){
 if(!obj(input)||!ESSENTIAL_ITEMS.includes(input.item)||!int(input.low,0,98)||!int(input.high,input.low+1,99)||typeof input.enabled!=='boolean')throw Error('Tồn kho phải nằm trong 0–99 và mức mua phải cao hơn ngưỡng kích hoạt.');
 const w=ensureWorkflows(c),old=w.stockRules.find(r=>r.item===input.item),row={item:input.item,low:input.low,high:input.high,enabled:input.enabled,active:old?.active||false};
 if(old)Object.assign(old,row);else {if(w.stockRules.length>=5)throw Error('Chỉ hỗ trợ năm loại vật tư thiết yếu.');w.stockRules.push(row)}
 return row;
}
// Called at the existing five-second automation boundary. Only one dependency
// step may dispatch per boundary. Reads/rendering never call this function.
export function selectWorkflowStep(c,now,offline=false,hooks={}){
 const w=c.phamGioi?.workflows,p=w?.active;
 if(!p||p.status!=='running')return {managed:false};
 if(offline&&!p.offline)return {managed:true,reason:'Kế hoạch chỉ chạy khi đang chơi'};
 observeWorkflowProgress(c,now);
 if(now>=p.deadline||(c.phamGioi?.cultivation?.failures||0)-p.failureStart>=p.maxFailures){
  p.status='paused';p.reason=now>=p.deadline?'Đạt thời hạn đã đặt':'Đạt giới hạn thất bại đột phá';c.optimization.automation.enabled=false;history(w,p,now);return {managed:true,reason:p.reason};
 }
 if(p.policy?.performance?.enabled&&(p.report?.losses||0)>=p.policy.performance.maxLosses){p.status='paused';p.reason='Đạt giới hạn trận thua hoặc rút của bộ điều phối';c.optimization.automation.enabled=false;history(w,p,now);return {managed:true,reason:p.reason};}
 if(!scheduleAllows(p.policy,now)){p.reason='Ngoài khung giờ đã chọn (giờ Việt Nam)';return {managed:true,reason:p.reason};}
 for(let pass=0;pass<p.steps.length;pass++){
  let changed=false;
  for(const s of p.steps){
   if(['done','skipped'].includes(s.status)||!s.after.every(id=>['done','skipped'].includes(p.steps.find(x=>x.id===id).status)))continue;
   if(workflowCondition(c,s,hooks).met){completeStep(c,s,now,hooks);changed=true;}
  }
  if(!changed)break;
 }
 if(p.steps.every(s=>['done','skipped'].includes(s.status))){p.status='done';p.reason='Hoàn tất mọi mục tiêu';if(p.finish==='pause')c.optimization.automation.enabled=false;history(w,p,now);return {managed:true,reason:p.reason};}
 let eligible=p.steps.filter(s=>!['done','skipped'].includes(s.status)&&s.after.every(id=>['done','skipped'].includes(p.steps.find(x=>x.id===id).status))).sort((a,b)=>b.priority-a.priority||p.steps.indexOf(a)-p.steps.indexOf(b));
 eligible=rankWorkflowSteps(c,p,eligible,now,(v,s)=>workflowCondition(v,s,hooks),hooks.previewStep);
 const step=eligible[0];if(!step)return {managed:true,reason:'Chờ bước phụ thuộc'};
 if(step.runs>=step.maxRuns&&step.until.kind!=='qi'&&step.until.kind!=='heart'&&step.until.kind!=='foundation'&&step.until.kind!=='petLevel'){
  p.status='paused';p.reason='Đạt số lần thực hiện của '+step.name;c.optimization.automation.enabled=false;history(w,p,now);return {managed:true,reason:p.reason};
 }
 step.status='running';
 const fallback=step.fallback&&(step.blockedCount||0)>=step.fallback.afterBlocked&&(step.fallbackRuns||0)<step.fallback.maxRuns&&!hooks.previewStep?.(step).ready;
 return {managed:true,step:structuredClone(fallback?{...step,action:step.fallback.action,options:step.fallback.options}:step),fallback:!!fallback,waitOnly:!fallback&&step.runs>=step.maxRuns};
}
export function recordWorkflowStep(c,id,result,now,hooks={},fallback=false){
 const p=c.phamGioi?.workflows?.active,s=p?.steps.find(x=>x.id===id);if(!s||p.status!=='running')return;
 s.reason=String(result.ok?'Đã thực hiện':result.reason||'Chờ điều kiện').slice(0,180);p.reason=s.reason;
 if(fallback){s.fallbackRuns=(s.fallbackRuns||0)+1;s.blockedCount=0;s.reason=('Dự phòng: '+s.reason).slice(0,180);}
 else if(result.ok){s.runs++;s.blockedCount=0;}else s.blockedCount=Math.min(100000,(s.blockedCount||0)+1);
 if(workflowCondition(c,s,hooks).met)completeStep(c,s,now,hooks);
 // Complete at the same boundary; this cannot dispatch a second paid action.
 selectWorkflowStep(c,now,false,hooks);
}
function completeStep(c,s,now,hooks){
 s.status='done';s.completedAt=now;s.reason='Đã đạt mục tiêu';
 const m=c.phamGioi?.workflows?.active?.measure;if(m?.step===s.id&&!m.owner)m.step='';
 if(s.action==='AUTO-01'&&s.until.kind==='qi'&&c.training){
  if(typeof hooks.setTraining==='function')hooks.setTraining(c,now);else c.training=false;
 }
}
export function stockRuleOptions(c){
 const rules=c.phamGioi?.workflows?.stockRules;if(!rules?.some(r=>r.enabled))return null;
 for(const r of rules){if(!r.enabled)continue;const count=c.inventory[r.item]||0;if(count>=r.high)r.active=false;else if(count<=r.low)r.active=true;}
 const r=rules.find(r=>r.enabled&&r.active);return r?{allowlist:[r.item],stock:r.high,limit:c.optimization.automation.actions['AUTO-24'].options.limit}:false;
}
export function workflowView(c,hooks={}){
 const w=structuredClone(workflowSnapshot(c));
 if(w.active)for(const step of w.active.steps)step.progress=workflowCondition(c,step,hooks);
 return {...w,templates:Object.values(WORKFLOW_TEMPLATES),limits:WORKFLOW_LIMITS};
}
