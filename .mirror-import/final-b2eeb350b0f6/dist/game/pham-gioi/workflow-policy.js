import {AUTO_CATALOG,DAY_OFFSET} from '../optimization/catalog.js';
import {validActionOptions,validTime,decimal} from '../optimization/state.js';

const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=(x,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const signed=x=>typeof x==='string'&&/^-?(0|[1-9]\d{0,500})$/.test(x);
const bounded=n=>Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,n));
export const WORKFLOW_POLICY_DEFAULTS=Object.freeze({version:1,priority:'fixed',schedule:null,performance:{enabled:false,metric:'stones',minimumMs:60000,minimumActions:3,dwellMs:60000,switchPercent:20,maxLosses:3}});
export function workflowPolicy(input){
 const p=structuredClone(WORKFLOW_POLICY_DEFAULTS);
 if(input!==undefined){if(!obj(input))throw Error('Thiết lập điều phối không hợp lệ.');Object.assign(p,input);p.performance={...WORKFLOW_POLICY_DEFAULTS.performance,...input.performance};}
 if(!validWorkflowPolicy(p))throw Error('Lịch hoặc giới hạn điều phối không hợp lệ.');
 return p;
}
export function validWorkflowPolicy(p){
 if(p===undefined)return true;
 if(!obj(p)||p.version!==1||!['fixed','needs'].includes(p.priority))return false;
 const s=p.schedule;
 if(s!==null&&(!obj(s)||!Array.isArray(s.days)||!s.days.length||s.days.length>7||new Set(s.days).size!==s.days.length||!s.days.every(d=>int(d,0,6))||!int(s.start,0,1439)||!int(s.end,0,1439)||s.start===s.end))return false;
 const q=p.performance;
 return obj(q)&&typeof q.enabled==='boolean'&&['stones','wins'].includes(q.metric)&&int(q.minimumMs,30000,3600000)&&int(q.minimumActions,2,50)&&int(q.dwellMs,30000,3600000)&&int(q.switchPercent,5,100)&&int(q.maxLosses,1,20);
}
export function validFallback(s){
 const f=s.fallback;if(f===undefined)return true;
 return obj(f)&&Object.hasOwn(AUTO_CATALOG,f.action)&&validActionOptions(f.action,f.options)&&int(f.afterBlocked,1,20)&&int(f.maxRuns,1,100)&&(!Object.hasOwn(s,'fallbackRuns')||int(s.fallbackRuns,0,100))&&(!Object.hasOwn(s,'blockedCount')||int(s.blockedCount,0,100000));
}
export function normalizeFallback(input){
 if(input===undefined)return undefined;
 const spec=AUTO_CATALOG[input?.action];if(!spec)throw Error('Tác vụ dự phòng không được phép.');
 const f={...structuredClone(input),options:{...structuredClone(spec.options),...structuredClone(input.options||{})},afterBlocked:input.afterBlocked??2,maxRuns:input.maxRuns??5};
 if(!validFallback({fallback:f}))throw Error('Giới hạn tác vụ dự phòng không hợp lệ.');return f;
}
export function scheduleAllows(policy,now){
 const s=policy?.schedule;if(!s)return true;
 const d=new Date(now+DAY_OFFSET),minute=d.getUTCHours()*60+d.getUTCMinutes(),day=d.getUTCDay();
 if(s.start<s.end)return s.days.includes(day)&&minute>=s.start&&minute<s.end;
 return minute>=s.start?s.days.includes(day):minute<s.end&&s.days.includes((day+6)%7);
}
const stamp=(c,now)=>({at:now,stones:c.stones,qi:c.qi,wins:c.wins,fights:Math.max(0,(c.journey.fights||0)-(c.battle?1:0))});
const emptyRow=()=>({ms:0,actions:0,blocked:0,stonesNet:'0',wins:0,losses:0});
const emptySamples=()=>({version:1,epoch:0,quarantined:false,reason:'',rows:{}});
function samplesFor(p){
 // A legacy report is historical evidence, not a clean efficiency sample.
 p.report.samples??=emptySamples();p.measure.owner??=null;return p.report.samples;
}
export function initializeWorkflowReport(c,p,now){
 p.report={version:1,startedAt:now,observedMs:0,stonesNet:'0',qiNet:'0',wins:0,losses:0,actions:0,blocked:0,fallbacks:0,steps:{},decisions:[],samples:emptySamples()};
 p.measure={...stamp(c,now),step:'',selected:'',switchedAt:now,owner:null};
}
const rowFor=(p,id)=>p.report.steps[id]??=emptyRow();
const sampleFor=(p,id)=>samplesFor(p).rows[id]??=emptyRow();
const studyKey=c=>c.dao.study?c.dao.study.type+'|'+c.dao.study.target:'';
function ownerRunning(c,owner){
 if(!owner)return false;
 return owner.kind==='battle'?c.battle?.receipt===owner.receipt:owner.kind==='study'?studyKey(c)===owner.receipt:false;
}
function ownerFinished(c,owner){
 if(!owner)return false;
 return owner.kind==='battle'?!c.battle&&c.journey.lastFight?.receipt===owner.receipt:owner.kind==='study'?!c.dao.study:false;
}
export function workflowSampleBlocker(c,p=c.phamGioi?.workflows?.active,now=c.lastAt){
 if(!p?.measure)return null;
 if(!c.optimization?.automation.enabled)return 'Thiên Cơ không mở điều phối';
 if(c.phamGioi?.resources?.production?.enabled)return 'Sản xuất độc lập đang bật';
 if(c.phamGioi?.resources?.daoPlanner?.enabled)return 'Kế hoạch Tiên Đạo Các đang chạy';
 if(c.journey.farm.active)return 'Phiên săn độc lập đang chạy';
 if(['waiting','battle'].includes(c.phamGioi?.challenges?.sweep?.phase)||c.phamGioi?.challenges?.active||c.phamGioi?.challenges?.pendingEncounter)return 'Chuỗi thí luyện hoặc cơ duyên độc lập';
 if(c.battle&&!(p.measure.owner?.kind==='battle'&&ownerRunning(c,p.measure.owner)))return 'Trận không thuộc bước điều phối này';
 if(c.optimization?.tower?.active&&c.optimization.tower.active.receipt!==p.measure.owner?.receipt)return 'Biên nhận thưởng tháp không thuộc bước';
 if(c.dao.study&&!(p.measure.owner?.kind==='study'&&ownerRunning(c,p.measure.owner)))return 'Phiên tĩnh tâm hoặc bế quan độc lập';
 if(c.trades.mine||c.trades.queue.some(x=>!['CLAIMED','CANCELLED'].includes(x.status)))return 'Biên nhận nghề hoặc thu thập độc lập';
 if(c.systems.expedition.active||c.systems.expedition.readyChests>0||c.optimization?.companionExpedition)return 'Thám hiểm còn hoạt động hoặc phần chờ nhận';
 if(!scheduleAllows(p.policy,now))return 'Ngoài lịch mở tác vụ';
 return null;
}
export function quarantineWorkflowSamples(c,reason,now=c.lastAt){
 const p=c.phamGioi?.workflows?.active;if(!p?.report||!p.measure||p.status!=='running')return false;
 const s=samplesFor(p),message=String(reason||'Có hoạt động khác').slice(0,180);
 if(!s.quarantined||Object.keys(s.rows).length){s.rows={};s.epoch=bounded(s.epoch+1);}
 s.quarantined=true;s.reason=message;p.measure.selected='';p.measure.switchedAt=Math.max(p.measure.switchedAt,now);
 if(p.measure.owner)p.measure.owner.sampleEligible=false;else p.measure.step='';
 return true;
}
export function guardWorkflowSamples(c,now=c.lastAt){
 const p=c.phamGioi?.workflows?.active;if(p?.status!=='running'||!p.report)return null;
 const reason=workflowSampleBlocker(c,p,now);if(reason)quarantineWorkflowSamples(c,reason,now);return reason;
}
export function rebaseWorkflowObservation(c,now=c.lastAt,reason='Khoảng không được quan sát'){
 const p=c.phamGioi?.workflows?.active;if(!p?.report||!p.measure||p.status!=='running')return;
 quarantineWorkflowSamples(c,reason,now);Object.assign(p.measure,stamp(c,now));
 if(p.measure.owner&&!ownerRunning(c,p.measure.owner)){p.measure.owner=null;p.measure.step='';}
}
function addObservation(row,elapsed,stones,wins,losses){
 row.ms=bounded(row.ms+elapsed);row.stonesNet=String(BigInt(row.stonesNet)+stones);row.wins=bounded(row.wins+wins);row.losses=bounded(row.losses+losses);
}
export function observeWorkflowProgress(c,now=c.lastAt,{offline=false,external=false,actionStep=null}={}){
 const p=c.phamGioi?.workflows?.active;if(!p?.report||!p.measure||p.status!=='running'||now<p.measure.at)return;
 if(offline&&!p.offline){rebaseWorkflowObservation(c,now,'Kế hoạch không cho chạy ngoại tuyến');return;}
 const r=p.report,m=p.measure,samples=samplesFor(p),wasQuarantined=samples.quarantined;
 const reason=external?'Thao tác không thuộc kế hoạch':workflowSampleBlocker(c,p,now);
 if(reason)quarantineWorkflowSamples(c,reason,now);
 const elapsed=now-m.at,stones=BigInt(c.stones)-BigInt(m.stones),qi=BigInt(c.qi)-BigInt(m.qi),wins=Math.max(0,c.wins-m.wins),fights=Math.max(0,(c.journey.fights||0)-(c.battle?1:0)-m.fights),losses=Math.max(0,fights-wins);
 r.observedMs=bounded(r.observedMs+elapsed);r.stonesNet=String(BigInt(r.stonesNet)+stones);r.qiNet=String(BigInt(r.qiNet)+qi);r.wins=bounded(r.wins+wins);r.losses=bounded(r.losses+losses);
 const owner=m.owner,owned=owner&&(ownerRunning(c,owner)||ownerFinished(c,owner));
 const historyId=external?null:actionStep||owned&&owner.step||(!reason&&!wasQuarantined?m.step:null);
 if(historyId)addObservation(rowFor(p,historyId),elapsed,stones,wins,losses);
 // An interrupted battle can still be attributed in history by its receipt,
 // but its tail cannot become a fresh, artificially profitable sample.
 const clean=!reason&&!wasQuarantined&&(!owner||owner.sampleEligible)&&(!samples.quarantined);
 const sampleId=clean?(owned?owner.step:actionStep||m.step):null;
 if(sampleId)addObservation(sampleFor(p,sampleId),elapsed,stones,wins,losses);
 if(!reason&&wasQuarantined){samples.quarantined=false;samples.reason='Bắt đầu cửa sổ sạch sau hoạt động độc lập';}
 if(owner&&!ownerRunning(c,owner)){m.owner=null;if(!owner.sampleEligible&&m.step===owner.step)m.step='';}
 Object.assign(m,stamp(c,now));
}
// Called before an attempt to flush the old owner. It does not transfer
// ownership: a blocked candidate is not an executed activity.
export function workflowDispatch(c,step,now){
 const p=c.phamGioi?.workflows?.active;if(!p?.report)return null;
 observeWorkflowProgress(c,now);
 return {battle:c.battle?.receipt||null,study:studyKey(c)};
}
export function workflowDispatchResult(c,step,result,now,fallback=false,attempt=null){
 const p=c.phamGioi?.workflows?.active;if(!p?.report)return;
 const row=rowFor(p,step.id),m=p.measure;
 if(result.ok){
  const priorOwner=m.owner;
  if(priorOwner&&ownerRunning(c,priorOwner)&&priorOwner.step!==step.id)quarantineWorkflowSamples(c,'Bước khác xen vào hoạt động đang chạy',now);
  if(c.battle?.receipt&&c.battle.receipt!==attempt?.battle)m.owner={kind:'battle',receipt:c.battle.receipt,step:step.id,sampleEligible:!samplesFor(p).quarantined&&!fallback};
  else if(studyKey(c)&&studyKey(c)!==attempt?.study)m.owner={kind:'study',receipt:studyKey(c),step:step.id,sampleEligible:!samplesFor(p).quarantined&&!fallback};
  // An interleaved support command keeps its historical action row. Its battle
  // receipt remains owned, but the mixed window is not an efficiency sample.
  if(fallback)quarantineWorkflowSamples(c,'Thực hiện tác vụ dự phòng',now);
  observeWorkflowProgress(c,now,{actionStep:step.id});
  m.step=m.owner?.step||(!samplesFor(p).quarantined&&!fallback?step.id:'');
  p.report.actions=bounded(p.report.actions+1);row.actions=bounded(row.actions+1);
  if(fallback)p.report.fallbacks=bounded(p.report.fallbacks+1);
  const clean=!samplesFor(p).quarantined&&!workflowSampleBlocker(c,p,now)&&!fallback&&(!m.owner||m.owner.sampleEligible);
  if(clean){const sample=sampleFor(p,step.id);sample.actions=bounded(sample.actions+1);}
 }else{
  observeWorkflowProgress(c,now);p.report.blocked=bounded(p.report.blocked+1);row.blocked=bounded(row.blocked+1);
  if(!samplesFor(p).quarantined){const sample=sampleFor(p,step.id);sample.blocked=bounded(sample.blocked+1);}
 }
}
export function rankWorkflowSteps(c,p,steps,now,condition,preview){
 const policy=p.policy;if(!policy)return steps;
 const scored=steps.map((s,i)=>{const q=condition(c,s),n=Number(q.current),t=Number(q.target);let missing=Number.isFinite(n)&&Number.isFinite(t)&&t>0?Math.max(0,Math.min(1,1-n/t)):1;
  if(decimal(q.current)&&decimal(q.target)&&BigInt(q.target)>0n)missing=Number((BigInt(q.target)>BigInt(q.current)?BigInt(q.target)-BigInt(q.current):0n)*10000n/BigInt(q.target))/10000;
  const urgency=policy.priority==='needs'?Math.round(missing*30):0;
  const ready=(s.runs||0)<s.maxRuns&&(preview?preview(s).ready:true);return {s,i,score:s.priority+urgency,ready};});
 scored.sort((a,b)=>((policy.priority==='needs'||policy.performance?.enabled)?Number(b.ready)-Number(a.ready):0)||b.score-a.score||a.i-b.i);
 const perf=policy.performance;if(!perf?.enabled||!p.report||!p.measure)return scored.map(x=>x.s);
 const samples=samplesFor(p),blocker=guardWorkflowSamples(c,now);
 // Keep the battle owner first even when it has lower base priority. Blocked
 // candidates cannot steal the receipt or its eventual reward attribution.
 if(c.battle){const owner=p.measure.owner,keep=owner?.kind==='battle'&&ownerRunning(c,owner)?steps.find(s=>s.id===owner.step):null,support=scored.find(x=>x.ready&&['AUTO-06','AUTO-07'].includes(x.s.action))?.s,first=support||keep;return first?[first,...scored.map(x=>x.s).filter(s=>s.id!==first.id)]:scored.map(x=>x.s);}
 if(blocker){p.reason='So hiệu suất đang chờ: '+blocker;return scored.map(x=>x.s);}
 // A quarantined window is only reopened at an observation boundary. It is
 // never ranked using historical report.steps or discarded sample rows.
 if(samples.quarantined)return scored.map(x=>x.s);
 const ready=scored.filter(x=>x.ready);if(ready.length<2)return scored.map(x=>x.s);
 const rows=ready.map(x=>({s:x.s,r:samples.rows[x.s.id]||emptyRow()}));
 const demand=x=>Math.max(1,Math.min(perf.minimumActions,x.r.actions+Math.max(0,x.s.maxRuns-(x.s.runs||0))));
 const probe=rows.find(x=>x.r.ms<perf.minimumMs||x.r.actions<demand(x));
 let selected;
 if(probe)selected=probe.s;
 else{
  const rate=x=>(perf.metric==='wins'?BigInt(x.r.wins):BigInt(x.r.stonesNet))*3600000000n/BigInt(Math.max(1,x.r.ms));
  const sorted=[...rows].sort((a,b)=>rate(b)>rate(a)?1:rate(b)<rate(a)?-1:0),current=rows.find(x=>x.s.id===p.measure.selected),best=sorted[0];
  selected=current?.s||best.s;
  const currentRate=current?rate(current):0n,margin=(currentRate<0n?-currentRate:currentRate)||1000n;
  if(!current||now-p.measure.switchedAt>=perf.dwellMs&&(rate(best)-currentRate)*100n>margin*BigInt(perf.switchPercent))selected=best.s;
 }
 if(selected&&selected.id!==p.measure.selected){
  if(p.measure.selected&&now-p.measure.switchedAt<perf.dwellMs){const keep=rows.find(x=>x.s.id===p.measure.selected);if(keep)selected=keep.s;}
  if(selected.id!==p.measure.selected){p.measure.selected=selected.id;p.measure.switchedAt=now;p.report.decisions.unshift({at:now,step:selected.id,reason:probe?'Lấy mẫu sạch theo khả năng bước':'Chênh lệch mẫu sạch vượt ngưỡng đã đặt'});p.report.decisions.length=Math.min(40,p.report.decisions.length);}
 }
 return selected?[selected,...scored.map(x=>x.s).filter(s=>s.id!==selected.id)]:scored.map(x=>x.s);
}
export function validWorkflowReport(p){
 if(p.report===undefined&&p.measure===undefined)return true;
 const r=p.report,m=p.measure;if(!obj(r)||r.version!==1||!validTime(r.startedAt)||!int(r.observedMs)||!signed(r.stonesNet)||!signed(r.qiNet)||!['wins','losses','actions','blocked','fallbacks'].every(k=>int(r[k]))||!obj(r.steps)||Object.keys(r.steps).length>16||!Array.isArray(r.decisions)||r.decisions.length>40)return false;
 const ids=new Set(p.steps.map(s=>s.id));
 const validRows=rows=>obj(rows)&&Object.keys(rows).length<=16&&Object.entries(rows).every(([id,s])=>ids.has(id)&&obj(s)&&['ms','actions','blocked','wins','losses'].every(k=>int(s[k]))&&signed(s.stonesNet));
 if(!validRows(r.steps))return false;
 if(r.samples!==undefined&&(!obj(r.samples)||r.samples.version!==1||!int(r.samples.epoch)||typeof r.samples.quarantined!=='boolean'||typeof r.samples.reason!=='string'||r.samples.reason.length>180||!validRows(r.samples.rows)))return false;
 if(!r.decisions.every(x=>obj(x)&&validTime(x.at)&&ids.has(x.step)&&typeof x.reason==='string'&&x.reason.length<=180))return false;
 if(!obj(m)||!validTime(m.at)||!decimal(m.stones)||!decimal(m.qi)||!int(m.wins)||!int(m.fights)||m.step&&!ids.has(m.step)||m.selected&&!ids.has(m.selected)||!validTime(m.switchedAt))return false;
 const owner=m.owner;return owner===undefined||owner===null||obj(owner)&&['battle','study'].includes(owner.kind)&&typeof owner.receipt==='string'&&owner.receipt.length>0&&owner.receipt.length<=180&&ids.has(owner.step)&&typeof owner.sampleEligible==='boolean';
}
