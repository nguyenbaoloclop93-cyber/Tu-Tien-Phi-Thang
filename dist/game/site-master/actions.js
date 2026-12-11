import {ownedSkillOwners,skillBook,skillQuote,performSkill} from './skill-state.js';
import {stats,power,normalizeVitals} from '../stats.js';
import {combatPower} from './power.js';
import {ownerUpgradeCandidates,ownerGearCommand,ownerUpgradeQuote} from './owner-equipment.js';
import {resourceCostReason} from '../pham-gioi/resources.js';
const measurePower=c=>combatPower(c)??power(stats(c));
import {GEAR,GOODS} from '../items.js';
import {protectedStack} from '../bag.js';
import {findGear,enhance,upgradeInfo,refineGear,refineInfo,quickEquip} from '../equipment.js';
import {perform,offer} from '../dao-play.js';
import {performCompanion} from '../companions.js';
import {performSystem} from '../systems.js';
import {progressionCandidates} from './progression.js';
import {claimStoryQuest} from './story.js';
import {unlockBattleTier} from '../encounters.js';
import {trackMission} from '../missions.js';

const own=(o,k)=>Object.hasOwn(o||{},k);
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const safeKey=x=>typeof x==='string'&&x.length>0&&x.length<=160&&!['__proto__','prototype','constructor'].includes(x);
const integer=(x,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const amount=x=>typeof x==='string'&&/^(0|[1-9]\d{0,299})$/.test(x);
export const ACTION_MODES=Object.freeze(['manual','quick','auto','offline']);
export const newMasterOps=()=>({version:1,revision:0,receipts:[],runs:[],settings:{stoneReserve:'0',maxSpend:'100',itemReserve:0,maxSteps:10},auto:{enabled:false,spent:'0',nextAt:0},lastRun:null});
export const masterOps=c=>c.masterOps||newMasterOps();
const validCost=x=>obj(x)&&amount(x.stones)&&obj(x.items)&&Object.entries(x.items).every(([id,n])=>own(GOODS,id)&&integer(n,999999999));
const validReport=x=>obj(x)&&integer(x.attempts,100)&&amount(x.spent)&&Number.isSafeInteger(x.deltaPower)&&typeof x.reason==='string'&&x.reason.length<=512&&Array.isArray(x.actions)&&x.actions.length===x.attempts&&x.actions.every(a=>obj(a)&&safeKey(a.actionId)&&typeof a.targetId==='string'&&a.targetId.length<=160&&validCost(a.cost)&&Number.isSafeInteger(a.deltaPower));
const validResult=x=>obj(x)&&x.ok===true&&x.reason==='APPLIED'&&safeKey(x.actionId)&&typeof x.targetId==='string'&&x.targetId.length<=160&&validCost(x.cost)&&Number.isSafeInteger(x.deltaPower);
export function validMasterOps(c){
 const s=c.masterOps;if(s===undefined)return true;
 return obj(s)&&s.version===1&&integer(s.revision)&&Array.isArray(s.receipts)&&s.receipts.length<=64
  &&s.receipts.every(r=>obj(r)&&safeKey(r.id)&&integer(r.revision)&&r.revision<=s.revision&&typeof r.signature==='string'&&r.signature.length<=2048&&validResult(r.result))
  &&new Set(s.receipts.map(r=>r.id)).size===s.receipts.length
  &&(s.runs===undefined||Array.isArray(s.runs)&&s.runs.length<=64&&new Set(s.runs.map(r=>r.id)).size===s.runs.length&&s.runs.every(r=>obj(r)&&safeKey(r.id)&&typeof r.signature==='string'&&r.signature.length<=2048&&validReport(r.report)&&integer(r.revision)&&r.revision<=s.revision))
  &&(s.lastRun===null||validReport(s.lastRun))
  &&obj(s.settings)&&amount(s.settings.stoneReserve)&&amount(s.settings.maxSpend)&&integer(s.settings.itemReserve,999999999)&&integer(s.settings.maxSteps,100)&&s.settings.maxSteps>=1
  &&obj(s.auto)&&typeof s.auto.enabled==='boolean'&&amount(s.auto.spent)&&integer(s.auto.nextAt);
}
export function configureMasterOps(c,settings,enabled){
 const draft=structuredClone(c.masterOps||newMasterOps());
 if(!obj(settings)||Object.keys(settings).some(k=>!['stoneReserve','maxSpend','itemReserve','maxSteps'].includes(k)))throw Error('Thiết lập nâng nhanh không hợp lệ.');
 draft.settings={...draft.settings,...settings};
 if(enabled!==undefined){if(typeof enabled!=='boolean')throw Error('Thiết lập tự động không hợp lệ.');draft.auto={enabled,spent:'0',nextAt:c.lastAt};}
 draft.revision++;
 if(!validMasterOps({masterOps:draft}))throw Error('Ngân sách hoặc giới hạn không hợp lệ.');
 c.masterOps=draft;return draft.settings;
}
const safeCompanion=new Set(['petTrain','petSkill','petGear','puppetTrain','puppetSkill','puppetGear','formUpgrade','artRefine']);
const safeSystem=new Set(['spiritUpgrade']);
const safeDao=new Set(['upgrade','temper','channel','gift','node','base']);
function isQuickSafe(c,r){
 if(r.actionId==='skill')return ['level','train'].includes(r.op)&&!skillQuote(c,r.ownerId||'character',r.targetId,r.op,r.arg||'').condition;
 if(r.actionId==='owner.upgrade'){const q=ownerUpgradeQuote(c,r.request?.owner,r.request?.uid,r.request?.type,r.request?.options||{});return q.safe&&(q.chance??1)===1;}
 if(r.actionId==='gear.equip')return true;
 if(r.actionId==='gear.enhance'){const g=findGear(c,r.targetId);return !!g&&upgradeInfo(c,g).chance===1;}
 if(r.actionId==='gear.refine'){const g=findGear(c,r.targetId);return !!g&&refineInfo(c,g).chance===1;}
 if(r.actionId==='dao')return safeDao.has(r.op)&&offer(c,r.op,r.targetId,r.arg||'').chance===100;
 if(r.actionId==='companion')return safeCompanion.has(r.op);
 if(r.actionId==='system')return safeSystem.has(r.op);
 return false;
}
function apply(c,r,t){
 switch(r.actionId){
 case 'skill':return performSkill(c,r.ownerId||'character',r.targetId,r.op,r.arg||'',t);
 case 'owner.upgrade':return ownerGearCommand(c,r.request,'quick-owner/'+masterOps(c).revision+'/'+t,c.ownerEquipment?.revision||0,t);
 case 'gear.enhance':{const g=findGear(c,r.targetId);if(!g||g.locked||g.protected)throw Error('Trang bị đang khóa hoặc không còn trong túi.');const out=enhance(c,g.uid,g.plus,t);trackMission(c,'forge',1,t);return out;}
 case 'gear.refine':{const g=findGear(c,r.targetId);if(!g||g.locked||g.protected)throw Error('Trang bị đang khóa hoặc không còn trong túi.');const out=refineGear(c,g.uid,t);trackMission(c,'forge',1,t);return out;}
 case 'gear.equip':return quickEquip(c,0,r.targetId||'all');
 case 'dao':return perform(c,r.op,r.targetId,r.arg||'',t);
 case 'companion':return performCompanion(c,r.op,r.targetId,t);
 case 'system':return performSystem(c,r.op,r.targetId,t);
 case 'story.claim':return claimStoryQuest(c,r.targetId,t);
 case 'battle.unlock':return unlockBattleTier(c,Number(r.targetId));
 default:throw Error('Không tìm thấy thao tác.');
 }
}
function requestValid(r){return obj(r)&&safeKey(r.actionId)&&typeof r.targetId==='string'&&r.targetId.length<=160&&(!r.op||safeKey(r.op))&&(!r.arg||safeKey(r.arg));}
function costBetween(before,after){
 const stones=BigInt(before.stones)-BigInt(after.stones),items={};
 for(const [id,n] of Object.entries(before.inventory)){const used=n-(after.inventory[id]||0);if(used>0)items[id]=used;}
 return {stones:String(stones>0n?stones:0n),items};
}
function budgetCheck(c,draft,cost,{budget,mode}){
 const settings=masterOps(c).settings;
 const reserved=resourceCostReason(c,cost.stones,cost.items);if(reserved)throw Error(reserved);
 if(BigInt(cost.stones)>BigInt(budget??settings.maxSpend))throw Error('Đã chạm ngân sách cho lượt này.');
 if(BigInt(cost.stones)>0n&&BigInt(draft.stones)<BigInt(settings.stoneReserve))throw Error('Cần giữ lại linh thạch theo thiết lập.');
 for(const [id,n] of Object.entries(cost.items)){
  if(!integer(n,999999999)||protectedStack(c,id)||c.trades?.favorite?.[id])throw Error('Nguyên liệu đang khóa hoặc được bảo vệ.');
  if((draft.inventory[id]||0)<settings.itemReserve)throw Error('Cần giữ lại nguyên liệu theo thiết lập.');
 }
 if(mode!=='manual'&&BigInt(draft.qi)<BigInt(c.qi))throw Error('Nâng nhanh không tự tiêu hao tu vi.');
 if(BigInt(draft.stones)<0n||Object.values(draft.inventory).some(v=>!integer(v,999999999)))throw Error('Tài nguyên sau thao tác không hợp lệ.');
}
export function previewMasterAction(c,r,{mode='manual',budget}={}){
 if(!requestValid(r)||!ACTION_MODES.includes(mode))return {ok:false,reason:'INVALID_ACTION',message:'Thao tác không hợp lệ.'};
 if(!validMasterOps(c))return {ok:false,reason:'INVALID_STATE',message:'Thiết lập nâng nhanh cần khôi phục.'};
 try{
  if(mode!=='manual'&&!isQuickSafe(c,r))throw Error('Thao tác cần thực hiện thủ công.');
  const before=measurePower(c),draft=structuredClone(c),value=apply(draft,r,c.lastAt);
  normalizeVitals(draft);
  const cost=costBetween(c,draft);budgetCheck(c,draft,cost,{budget,mode});
  return {ok:true,reason:'READY',cost,deltaPower:measurePower(draft)-before,value,revision:masterOps(c).revision};
 }catch(e){return {ok:false,reason:'UNAVAILABLE',message:e.message};}
}
const actionSignature=r=>JSON.stringify([r.actionId,r.op||'',r.targetId,r.arg||'',r.ownerId||'',r.request?[r.request.op,r.request.owner,r.request.uid,r.request.type,r.request.options||{}]:null]);
export function executeMasterAction(c,r,{transactionId,expectedRevision,mode='manual',budget,now=c.lastAt}={}){
 if(!requestValid(r))return {ok:false,reason:'INVALID_ACTION',message:'Thao tác không hợp lệ.'};
 if(!safeKey(transactionId))return {ok:false,reason:'TRANSACTION_REQUIRED',message:'Thiếu mã thao tác.'};
 if(!validMasterOps(c))return {ok:false,reason:'INVALID_STATE',message:'Thiết lập nâng nhanh cần khôi phục.'};
 const current=masterOps(c),prior=current.receipts.find(x=>x.id===transactionId);
 if(prior)return prior.signature!==actionSignature(r)?{ok:false,reason:'TRANSACTION_COLLISION',message:'Mã thao tác đã dùng cho hành động khác.'}:{...structuredClone(prior.result),replayed:true};
 if(!integer(expectedRevision)||current.revision!==expectedRevision)return {ok:false,reason:'STALE_REVISION',message:'Dữ liệu đã thay đổi. Hãy thử lại.'};
 const quote=previewMasterAction(c,r,{mode,budget});if(!quote.ok)return quote;
 try{
  const draft=structuredClone(c),value=apply(draft,r,now);normalizeVitals(draft);
  const cost=costBetween(c,draft);budgetCheck(c,draft,cost,{budget,mode});
  const deltaPower=measurePower(draft)-measurePower(c);
  const result={ok:true,reason:'APPLIED',actionId:r.actionId,targetId:r.targetId,cost,deltaPower,value:value??null};
  const state=draft.masterOps??=newMasterOps();state.revision=current.revision+1;
  if(!Number.isSafeInteger(state.revision))throw Error('Mã thao tác vượt giới hạn.');
  state.receipts=[...current.receipts.slice(-63),{id:transactionId,signature:actionSignature(r),revision:state.revision,result:structuredClone(result)}];
  Object.assign(c,draft);return result;
 }catch(e){return {ok:false,reason:'REJECTED',message:e.message};}
}
export function quickCandidates(c,group='all'){
 const candidates=ownerUpgradeCandidates(c,group).filter(x=>x.chance===1).map(x=>({actionId:'owner.upgrade',targetId:x.uid,label:x.label,request:x.request,chance:x.chance}));
 if(c.battle)return candidates;
 if(['all','dao','companions'].includes(group))for(const owner of ownedSkillOwners(c)){if(group==='companions'&&owner.id==='character')continue;const book=skillBook(c,owner.id);for(const id of new Set(Object.values(book.loadout).flat())){const ready=skillQuote(c,owner.id,id,'level');candidates.push({actionId:'skill',ownerId:owner.id,targetId:id,op:ready.condition?'train':'level',label:'Nâng kỹ năng đang dùng'});}}
 if(['all','equipment','forge'].includes(group))for(const uid of Object.values(c.journey.equipped).filter(Boolean)){
  const g=findGear(c,uid);if(!g||g.locked||g.protected)continue;
  if(g.plus<50)candidates.push({actionId:'gear.enhance',targetId:uid,label:GEAR[g.base]?.name||'Trang bị'});
  if((g.refine||0)<25)candidates.push({actionId:'gear.refine',targetId:uid,label:GEAR[g.base]?.name||'Trang bị'});
 }
 if(['all','dao','cultivate'].includes(group))for(const id of new Set(Object.values(c.dao.slots).filter(Boolean))){
  if(c.dao.library[id]?.learned)candidates.push({actionId:'dao',op:'upgrade',targetId:id,label:'Nâng công pháp'});
 }
 for(const r of progressionCandidates(c)){
  if(group==='all'||r.actionId==='companion'&&group==='companions'||r.actionId==='system'&&group==='systems'||r.actionId==='dao'&&['dao','cultivate'].includes(group))candidates.push(r);
 }
 return candidates;
}
const running=new WeakSet();
function quickRun(c,{transactionId,expectedRevision,group='all',mode='quick',maxSteps,budget,shouldCancel,now=c.lastAt}={}){
 if(!safeKey(transactionId))throw Error('Thiếu mã nâng nhanh.');
 const settings=masterOps(c).settings,limit=Math.min(100,maxSteps??settings.maxSteps),maximum=BigInt(budget??settings.maxSpend);
 if(!ACTION_MODES.includes(mode)||!['all','equipment','forge','dao','cultivate','companions','systems','professions'].includes(group)||!integer(limit,100)||limit<1||maximum<0n)throw Error('Giới hạn lượt nâng không hợp lệ.');
 const signature=JSON.stringify([group,mode,limit,String(maximum)]),state=masterOps(c),prior=state.runs?.find(r=>r.id===transactionId);
 if(prior){if(prior.signature!==signature)throw Error('Mã lượt nâng đã dùng cho cấu hình khác.');return {...structuredClone(prior.report),replayed:true};}
 if(!integer(expectedRevision)||state.revision!==expectedRevision)throw Error('Dữ liệu đã thay đổi. Hãy tải lại trước khi nâng nhanh.');
 const startPower=measurePower(c);let spent=0n,reason='Không còn nâng cấp tăng lực chiến trong ngân sách.';
 const actions=[];
 for(let i=0;i<limit;i++){
  if(shouldCancel?.()){reason='Đã dừng theo yêu cầu.';break;}
  const remaining=String(maximum-spent),ranked=quickCandidates(c,group).map(r=>({request:r,quote:previewMasterAction(c,r,{mode,budget:remaining})})).filter(x=>x.quote.ok&&x.quote.deltaPower>0);
  ranked.sort((a,b)=>{
   const referenceCost=q=>BigInt(q.cost.stones)+Object.entries(q.cost.items).reduce((sum,[id,n])=>sum+BigInt(Math.max(1,Math.ceil(GOODS[id]?.price||1)))*BigInt(n),0n);
   const aCost=referenceCost(a.quote),bCost=referenceCost(b.quote);
   const aGain=BigInt(Math.max(1,a.quote.deltaPower)),bGain=BigInt(Math.max(1,b.quote.deltaPower));
   const score=aGain*(bCost||1n)-bGain*(aCost||1n);
   return score>0n?-1:score<0n?1:JSON.stringify(a.request).localeCompare(JSON.stringify(b.request));
  });
  if(!ranked.length)break;
  const result=executeMasterAction(c,ranked[0].request,{transactionId:transactionId+'/'+i,expectedRevision:masterOps(c).revision,mode,budget:remaining,now});
  if(!result.ok){reason=result.message;break;}
  if(result.replayed){reason='Lượt nâng này đã được xử lý.';break;}
  actions.push({actionId:result.actionId,targetId:result.targetId,cost:result.cost,deltaPower:result.deltaPower});spent+=BigInt(result.cost.stones);
  if(i===limit-1)reason='Đã đủ số bước trong lượt này.';
 }
 const report={attempts:actions.length,spent:String(spent),deltaPower:measurePower(c)-startPower,reason,actions};
 const saved=c.masterOps??=newMasterOps();saved.lastRun=report;saved.revision++;
 saved.runs=[...(saved.runs||[]).slice(-63),{id:transactionId,signature,revision:saved.revision,report:structuredClone(report)}];
 return report;
}
export function runQuickUpgrade(c,options={}){
 if(running.has(c))throw Error('Một lượt nâng nhanh đang chạy.');
 running.add(c);try{return quickRun(c,options);}finally{running.delete(c);}
}
export function nextMasterAuto(c,t){return c.masterOps?.auto.enabled?Math.max(0,c.masterOps.auto.nextAt-t):Infinity;}
export function tickMasterAuto(c,t,offline=false){
 const s=c.masterOps;if(!s?.auto.enabled||t<s.auto.nextAt)return null;
 s.auto.nextAt=t+30000;
 const remaining=BigInt(s.settings.maxSpend)-BigInt(s.auto.spent);
 if(remaining<=0n){s.auto.enabled=false;return null;}
 const result=runQuickUpgrade(c,{transactionId:'auto/'+s.revision+'/'+t,expectedRevision:s.revision,mode:offline?'offline':'auto',maxSteps:1,budget:String(remaining),now:t});
 c.masterOps.auto.spent=String(BigInt(c.masterOps.auto.spent)+BigInt(result.spent));
 if(BigInt(c.masterOps.auto.spent)>=BigInt(c.masterOps.settings.maxSpend))c.masterOps.auto.enabled=false;
 return result;
}
