// Plans and loadouts for the existing 44/16/12/8 companion catalogs.
// No second companion engine, additional realm or duplicate combat bonus.
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS,PET_SLOTS,PUPPET_SLOTS,getCompanions,petStats,puppetStats,petQiTarget,performCompanion} from '../companions.js';
import {evaluateSynergies} from '../synergy.js';
import {stats,power,normalizeVitals} from '../stats.js';
import {feedCompanion,chargePuppet,startCompanionExpedition,claimCompanionExpedition,companionExpeditionView} from '../optimization/adapter.js';
import {requirePeace} from '../optimization/resources.js';
import {integer,validTime,reconcileState} from '../optimization/state.js';
import {syncCodex} from '../codex.js';
import {trackMission} from '../missions.js';
import {resourceCostReason,resourcePolicy} from './resources.js';
import {GOODS} from '../items.js';
import {validCompanionOperations,PUPPET_POWER} from './companion-operations.js';

const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o||{},k);
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const text=(x,n=80)=>typeof x==='string'&&x.length>0&&x.length<=n&&!/[\u0000-\u001f]/.test(x);
const defaults=()=>({version:1,presets:[],history:[],serial:0});
const snapshot=c=>c.phamGioi?.companions||defaults();
const catalogs={get pet(){return BEAST_SPECIES},get puppet(){return PUPPET_SPECIES},get formation(){return BATTLE_FORMATIONS},get artifact(){return NATAL_ARTIFACTS}};
const ownedFields={pet:'pets',puppet:'puppets',formation:'formations',artifact:'artifacts'};
const activeFields={pet:'activePet',puppet:'activePuppet',formation:'activeFormation',artifact:'activeArtifact'};
const OP_KIND=Object.freeze({petUnlock:'pet',petTrain:'pet',petBreak:'pet',petRarity:'pet',petSkill:'pet',petGear:'pet',feed:'pet',expedition:'pet',puppetUnlock:'puppet',puppetTrain:'puppet',puppetTier:'puppet',puppetRarity:'puppet',puppetSkill:'puppet',puppetGear:'puppet',charge:'puppet',formUnlock:'formation',formUpgrade:'formation',artForge:'artifact',artRefine:'artifact',artAwaken:'artifact'});
export const COMPANION_OPERATIONS=Object.freeze({petUnlock:'Thu phục',petTrain:'Bồi dưỡng',petBreak:'Đột phá linh thú',petRarity:'Tiến hóa huyết mạch',petSkill:'Nâng kỹ năng linh thú',petGear:'Nâng thú trang',feed:'Cho ăn',expedition:'Phái thám hiểm',puppetUnlock:'Chế tạo khôi lỗi',puppetTrain:'Huấn luyện khôi lỗi',puppetTier:'Tiến giai',puppetRarity:'Tinh luyện khôi lỗi',puppetSkill:'Nâng kỹ năng khôi lỗi',puppetGear:'Nâng cấu kiện',charge:'Tiếp đầy năng lượng',formUnlock:'Lĩnh ngộ trận pháp',formUpgrade:'Nâng trận pháp',artForge:'Tế luyện pháp bảo',artRefine:'Ôn dưỡng pháp bảo',artAwaken:'Thức tỉnh khí linh'});
const validLoadout=l=>object(l)&&Object.keys(l).length===4&&Object.keys(catalogs).every(k=>l[k]===null||own(catalogs[k],l[k]));

export function ensureCompanionDevelopment(c){
 c.phamGioi??={version:1};need(object(c.phamGioi)&&c.phamGioi.version===1,'Dữ liệu Phàm Giới thuộc phiên bản khác.');c.phamGioi.companions??=defaults();need(validCompanionDevelopment(c),'Sổ đồng hành Phàm Giới không hợp lệ.');return c.phamGioi.companions;
}
export function validCompanionDevelopment(c){
 const s=c.phamGioi?.companions;if(s===undefined)return validCompanionOperations(c);
 return validCompanionOperations(c)&&object(s)&&s.version===1&&integer(s.serial)&&Array.isArray(s.presets)&&s.presets.length<=12&&new Set(s.presets.map(x=>x.id)).size===s.presets.length&&s.presets.every(x=>object(x)&&/^party[1-9]\d*$/.test(x.id)&&text(x.name)&&validLoadout(x.loadout)&&validTime(x.at))&&
  Array.isArray(s.history)&&s.history.length<=96&&s.history.every(x=>object(x)&&integer(x.id,1,s.serial)&&validTime(x.at)&&text(x.type,30)&&text(x.label,160)&&typeof x.stones==='string'&&/^-?\d{1,500}$/.test(x.stones)&&object(x.items)&&Object.entries(x.items).every(([id,n])=>own(GOODS,id)&&integer(n,0,999999999)));
}
function record(c,type,label,before,now){
 const s=ensureCompanionDevelopment(c);need(s.serial<Number.MAX_SAFE_INTEGER,'Sổ đồng hành đã đạt giới hạn.');
 const items={};for(const [id,n] of Object.entries(before.inventory)){const consumed=n-(c.inventory[id]||0);if(consumed>0)items[id]=consumed;}
 s.history.unshift({id:++s.serial,at:now,type,label,stones:String(BigInt(before.stones)-BigInt(c.stones)),items});s.history.length=Math.min(96,s.history.length);
}
function validateRequest(r){
 need(object(r)&&own(OP_KIND,r.op)&&own(catalogs[OP_KIND[r.op]],r.id)&&integer(r.steps??1,1,50),'Yêu cầu đồng hành không hợp lệ.');
 if(['petSkill','puppetSkill'].includes(r.op))need(integer(r.sub,0,2),'Chọn một trong ba kỹ năng đang có.');
 else if(r.op==='petGear')need(own(PET_SLOTS,r.sub),'Thú trang không hợp lệ.');
 else if(r.op==='puppetGear')need(own(PUPPET_SLOTS,r.sub),'Cấu kiện không hợp lệ.');
 else need(r.sub===undefined||r.sub===null||r.sub==='','Thao tác này không có ô phụ.');
 return {op:r.op,id:r.id,sub:r.sub??null,steps:r.steps??1};
}
function perform(c,r,now){
 requirePeace(c);
 if(OP_KIND[r.op]==='pet'&&c.optimization?.companionExpedition?.id===r.id)throw Error('Linh thú đang thám hiểm; nhận kết quả trước khi đổi hoặc bồi dưỡng.');
 if(r.op==='feed')return feedCompanion(c,r.id,now);
 if(r.op==='charge')return chargePuppet(c,r.id,now);
 if(r.op==='expedition')return startCompanionExpedition(c,r.id,now);
 const out=performCompanion(c,r.op,r.id+(r.sub===null?'':':'+r.sub),now);trackMission(c,'companion',1,now);return out;
}
// A quote evaluates the authoritative command on an isolated, funded fixture.
// Its wallet is never returned or committed. This avoids copying price formulas
// while still reporting full costs when the player cannot currently afford it.
function stepCost(c,r){
 const w=structuredClone(c),funds='1000000000000',supplied=['mat01','mat20','beastCore','essence','herb04_hoi_xuan'];
 w.stones=funds;for(const id of supplied)w.inventory[id]=1000000;
 const old={...w.inventory};perform(w,r,c.lastAt);
 return {stones:String(BigInt(funds)-BigInt(w.stones)),items:Object.fromEntries(Object.keys(old).map(id=>[id,old[id]-(w.inventory[id]||0)]).filter(([,n])=>n>0))};
}
function changedStats(before,after){return Object.fromEntries(Object.keys(before).filter(k=>typeof before[k]==='number'&&Number.isFinite(before[k])&&typeof after[k]==='number').map(k=>[k,after[k]-before[k]]));}
function companionConfiguration(c){
 const state=structuredClone(getCompanions(c));
 // Passive practice may accrue Qi/energy between preview and the writer's
 // settlement. Neither field changes a loadout's stats by itself. Upgrade
 // quotes bind their resulting levels, prices and stats separately below.
 for(const pet of Object.values(state.pets)){delete pet.qi;delete pet.qiCarry;}
 for(const puppet of Object.values(state.puppets)){delete puppet.energy;delete puppet.energyCarry;}
 if(state.master){for(const s of Object.values(state.master.spirits)){delete s.soul;delete s.soulCarry;}for(const type of ['artifacts','formations'])for(const s of Object.values(state.master[type]))delete s.fuel;}
 return state;
}
function expeditionConfiguration(c){
 const expedition=c.optimization?.companionExpedition;
 // The receipt continues to occupy its pet after its countdown reaches zero.
 // Only changing/claiming that receipt changes loadout or upgrade eligibility.
 return expedition?{id:expedition.id,realm:expedition.realm}:null;
}
function requestToken(c,r,q,result){return JSON.stringify([r,c.stones,c.inventory,companionConfiguration(c),expeditionConfiguration(c),resourcePolicy(c),c.journey.locked,c.journey.bagStars,c.trades.favorite,q.steps,q.fullCost,q.before,q.after,companionConfiguration(result)]);}
export function companionUpgradeQuote(c,request){
 const r=validateRequest(request),w=structuredClone(c),steps=[],fullSteps=[],reasons=[];let stones=0n,fullStones=0n;const items={},fullItems={};
 // The full plan stops at original catalog caps, never invents extra levels.
 const plan=structuredClone(c);plan.stones='1000000000000';for(const id of ['mat01','mat20','beastCore','essence','herb04_hoi_xuan'])plan.inventory[id]=1000000;
 for(let i=0;i<r.steps;i++){
  try{const q=stepCost(plan,r);perform(plan,r,c.lastAt);fullSteps.push(q);fullStones+=BigInt(q.stones);for(const [id,n] of Object.entries(q.items))fullItems[id]=(fullItems[id]||0)+n;}catch(e){reasons.push(e.message);break;}
 }
 for(const q of fullSteps){
  const reason=resourceCostReason(w,q.stones,q.items);if(reason){reasons.push(reason);break;}
  try{perform(w,r,c.lastAt);}catch(e){reasons.push(e.message);break;}
  steps.push(q);stones+=BigInt(q.stones);for(const [id,n] of Object.entries(q.items))items[id]=(items[id]||0)+n;
 }
 if(steps.length)syncCodex(w);
 const before=stats(c),after=stats(w);
 const q={request:r,name:catalogs[OP_KIND[r.op]][r.id].name,label:COMPANION_OPERATIONS[r.op],requestedSteps:r.steps,plannedSteps:fullSteps.length,steps,stones:String(stones),items,fullCost:{stones:String(fullStones),items:fullItems},available:steps.length>0,complete:steps.length===r.steps,reasons:[...new Set(reasons)],before,after,delta:changedStats(before,after),powerDelta:power(after)-power(before)};
 q.token=requestToken(c,r,q,w);return q;
}
export function executeCompanionUpgrade(c,request,expectedQuote,now=c.lastAt){
 need(validTime(now),'Thời gian đồng hành không hợp lệ.');const q=companionUpgradeQuote(c,request);need(q.token===expectedQuote,'Đồng hành hoặc ngân sách đã đổi; hãy xem lại báo giá.');need(q.available,q.reasons[0]||'Chưa thể nâng đồng hành.');
 const w=structuredClone(c);for(const unused of q.steps)perform(w,q.request,now);syncCodex(w);normalizeVitals(w);record(w,'upgrade',q.label+' · '+q.name+' ×'+q.steps.length,c,now);reconcileState(c,w);return q;
}
export function currentCompanionLoadout(c){const p=getCompanions(c);return Object.fromEntries(Object.entries(activeFields).map(([k,v])=>[k,p[v]||null]));}
function loadoutCandidate(c,loadout){
 need(validLoadout(loadout),'Cấu hình đồng hành không hợp lệ.');requirePeace(c);
 const w=structuredClone(c),p=getCompanions(w);
 for(const [k,id] of Object.entries(loadout)){
  need(id===null||own(p[ownedFields[k]],id),'Cấu hình dùng đồng hành chưa sở hữu.');
  if(k==='pet')need(!id||c.optimization?.companionExpedition?.id!==id,'Linh thú đang thám hiểm.');
  p[activeFields[k]]=id;
 }
 w.companions=p;normalizeVitals(w);return w;
}
export function previewCompanionLoadout(c,loadout){
 const w=loadoutCandidate(c,loadout),before=stats(c),after=stats(w),old=evaluateSynergies(c),next=evaluateSynergies(w);
 return {loadout:structuredClone(loadout),before,after,delta:changedStats(before,after),powerDelta:power(after)-power(before),gained:next.filter(s=>s.active&&!old.find(x=>x.id===s.id)?.active).map(s=>({id:s.id,name:s.name,effect:s.effect})),lost:old.filter(s=>s.active&&!next.find(x=>x.id===s.id)?.active).map(s=>({id:s.id,name:s.name,effect:s.effect})),active:next.filter(s=>s.active).map(s=>({id:s.id,name:s.name,effect:s.effect})),token:JSON.stringify([loadout,companionConfiguration(c),expeditionConfiguration(c),c.journey.equipped,c.stage,c.realmLevel,before,after])};
}
export function applyCompanionLoadout(c,loadout,now=c.lastAt,token=null){
 need(validTime(now),'Thời gian không hợp lệ.');const q=previewCompanionLoadout(c,loadout);if(token!==null)need(q.token===token,'Cấu hình đã thay đổi; xem lại hiệu quả trước khi áp dụng.');
 const w=loadoutCandidate(c,loadout);record(w,'loadout','Đổi cấu hình đồng hành',c,now);reconcileState(c,w);return q;
}
export function saveCompanionPreset(c,{id=null,name,loadout=currentCompanionLoadout(c)},now=c.lastAt){
 need(validTime(now)&&text(name)&&validLoadout(loadout),'Tên hoặc cấu hình không hợp lệ.');
 const p=getCompanions(c);for(const [k,key] of Object.entries(loadout))need(key===null||own(p[ownedFields[k]],key),'Chỉ lưu đồng hành đã sở hữu.');
 const w=structuredClone(c),s=ensureCompanionDevelopment(w);let row=id?s.presets.find(x=>x.id===id):null;
 if(id)need(row,'Không tìm thấy cấu hình.');else{need(s.presets.length<12,'Tối đa 12 cấu hình đồng hành.');id='party'+(s.serial+1);row={id};s.presets.push(row);}
 Object.assign(row,{name,loadout:structuredClone(loadout),at:now});record(w,'preset',name,c,now);reconcileState(c,w);return structuredClone(row);
}
export function removeCompanionPreset(c,id,now=c.lastAt){
 need(validTime(now),'Thời gian không hợp lệ.');const w=structuredClone(c),s=ensureCompanionDevelopment(w);need(s.presets.some(x=>x.id===id),'Không tìm thấy cấu hình.');s.presets=s.presets.filter(x=>x.id!==id);record(w,'preset','Xóa cấu hình đồng hành',c,now);reconcileState(c,w);
}
// Recommendations evaluate real capped character stats, so a rate bonus that
// is already capped has zero marginal cultivation value.
export function recommendCompanionLoadout(c,goal='balanced'){
 need(['balanced','attack','defense','cultivation','speed'].includes(goal),'Mục tiêu cấu hình không hợp lệ.');
 const score=s=>goal==='attack'?s.atk*(1+s.crit*(s.critDamage-1))*(1+s.pierce):goal==='defense'?s.hp*(1+s.resist)+s.def*4:goal==='cultivation'?s.rate:goal==='speed'?s.speed:power(s);
 let result=currentCompanionLoadout(c),working=structuredClone(c),initial=score(stats(c));const choices=[];
 // Coordinate search is bounded: at most two passes across owned catalogs.
 // It is a recommendation, not a claim of global optimum over all combinations.
 for(let pass=0;pass<2;pass++)for(const kind of Object.keys(catalogs)){
  const p=getCompanions(c),ids=[null,...Object.keys(p[ownedFields[kind]])].filter(id=>kind!=='pet'||!id||c.optimization?.companionExpedition?.id!==id);let best=result[kind],bestScore=score(stats(working));
  for(const id of ids){const candidate={...result,[kind]:id};let copy;try{copy=loadoutCandidate(working,candidate);}catch{continue;}const value=score(stats(copy));if(value>bestScore+1e-9){best=id;bestScore=value;}}
  if(best!==result[kind]){result={...result,[kind]:best};working=loadoutCandidate(c,result);choices.push({kind,id:best});}
 }
 return {goal,loadout:result,scoreBefore:initial,scoreAfter:score(stats(working)),choices,method:'Tìm theo từng vị trí, tối đa hai lượt; không bảo đảm tổ hợp tối ưu toàn cục.',preview:previewCompanionLoadout(c,result)};
}
export function companionOverview(c){
 const p=getCompanions(c),exp=companionExpeditionView(c),s=snapshot(c),synergy=evaluateSynergies(c);
 const pets=Object.values(BEAST_SPECIES).map(x=>{const v=p.pets[x.id];return {id:x.id,name:x.name,element:x.element,exclusive:x.exclusive,minStage:x.minStage,unlocked:c.stage>=x.minStage,owned:!!v,active:p.activePet===x.id,away:exp?.id===x.id,stats:v?petStats(c,x.id):null,state:v?structuredClone(v):null,qiTarget:v?petQiTarget(v):null,skills:x.skills,cost:x.cost,roles:['Chiến đấu','Trợ tu','Thám hiểm'],max:{level:60,realm:10,rarity:9,skill:10,gear:50}};});
 const puppets=Object.values(PUPPET_SPECIES).map(x=>{const v=p.puppets[x.id],mode=s.operations?.puppets[x.id]?.mode||'legacy',power=PUPPET_POWER[mode];return {id:x.id,name:x.name,element:x.element,minStage:x.minStage,unlocked:c.stage>=x.minStage,owned:!!v,active:p.activePuppet===x.id,stats:v?puppetStats(c,x.id):null,state:v?structuredClone(v):null,skills:x.skills,cost:x.cost,max:{level:60,tier:10,rarity:9,skill:10,gear:50,energy:1000},energyPolicy:power.energy?'Mỗi lượt trợ chiến dùng '+power.energy+' năng lượng; uy lực '+Math.round(power.scale*100)+'%. Hết pin dừng trợ chiến.':'Giữ vận hành cũ, chưa bật tiêu năng lượng. Có thể chọn công suất trong bảng điều hành.'};});
 const formations=Object.values(BATTLE_FORMATIONS).map(x=>({...x,owned:!!p.formations[x.id],level:p.formations[x.id]||0,active:p.activeFormation===x.id,max:10}));
 const artifacts=Object.values(NATAL_ARTIFACTS).map(x=>({...x,owned:!!p.artifacts[x.id],state:p.artifacts[x.id]?structuredClone(p.artifacts[x.id]):null,active:p.activeArtifact===x.id,max:{level:30,awaken:5,bond:100}}));
 return {pets,puppets,formations,artifacts,loadout:currentCompanionLoadout(c),presets:structuredClone(s.presets),history:structuredClone(s.history),expedition:exp,mechanics:companionMechanics(c),synergies:synergy.map(x=>({id:x.id,name:x.name,active:x.active,desc:x.desc,effect:x.effect})),complete:{pets:pets.filter(x=>x.owned).length,puppets:puppets.filter(x=>x.owned).length,formations:formations.filter(x=>x.owned).length,artifacts:artifacts.filter(x=>x.owned).length},totals:{pets:pets.length,puppets:puppets.length,formations:formations.length,artifacts:artifacts.length}};
}
export function companionMechanics(c){
 const p=getCompanions(c),hero=stats(c),pet=p.pets[p.activePet],puppet=p.puppets[p.activePuppet],formation=BATTLE_FORMATIONS[p.activeFormation],artifact=NATAL_ARTIFACTS[p.activeArtifact],art=p.artifacts[p.activeArtifact];
 const beastStats=pet?petStats(c,p.activePet):null,puppetValues=puppet?puppetStats(c,p.activePuppet):null;
 const beast=pet?{id:p.activePet,skills:BEAST_SPECIES[p.activePet].skills.map((name,i)=>({name,index:i,level:pet.skills[i],firstTurn:[6,2,4][i],repeatTurns:6,multiplier:(.75+pet.skills[i]*.08)*Math.max(.35,Math.min(2.2,beastStats.atk/Math.max(1,hero.atk))),effect:i===2?'power':null})),description:'Linh thú hành động ở lượt chẵn của chủ nhân; hiệu ứng dùng luật chiến đấu hiện có.'}:null;
 const machine=puppet?{id:p.activePuppet,energy:puppet.energy,energyConsumedPerBattle:0,skills:PUPPET_SPECIES[p.activePuppet].skills.map((name,i)=>({name,index:i,level:puppet.skills[i],firstTurn:1+i*2,repeatTurns:6,multiplier:(.9+puppet.skills[i]*.1)*Math.max(.5,Math.min(2.8,puppetValues.atk/Math.max(1,hero.atk))),effect:i===1?'break':'pierce'})),shield:{firstTurn:1,repeatTurns:4,value:Math.max(5,Math.round(puppetValues.hp*.25)),durationMs:4200,condition:'Chỉ tạo khi chủ nhân chưa có khiên.'}}:null;
 const fm=formation?{id:formation.id,intervalTurns:3,effect:formation.fx,level:p.formations[formation.id],multiplier:formation.pulseMul*(1+(p.formations[formation.id]-1)*.18),maintenanceCost:0}:null;
 const relic=artifact&&art?{id:artifact.id,name:artifact.skillName,intervalTurns:evaluateSynergies(c).some(s=>s.id==='syn_puppet_art'&&s.active)?3:4,effect:artifact.fx,multiplier:artifact.mul*(1+(art.level-1)*.06+(art.awaken-1)*.22)}:null;
 const observed=c.journey.lastFight?{at:c.journey.lastFight.at??null,source:'Trận gần nhất được lưu',damage:structuredClone(c.journey.lastFight.damageSources||{}),countsAvailable:false}:null;
 return {beast,puppet:machine,formation:fm,artifact:relic,observed,description:'Hệ số kỹ năng là dữ liệu trước phòng ngự, chính xác, bạo kích và hiệu ứng của trận; không phải sát thương bảo đảm.'};
}
export function dispatchCompanionAction(c,action,now=c.lastAt){
 need(object(action)&&typeof action.id==='string','Thao tác đồng hành không hợp lệ.');const p=action.params||{};
 switch(action.id){
  case 'companion.upgrade':return executeCompanionUpgrade(c,p.request,p.token,now);
  case 'companion.loadout':return applyCompanionLoadout(c,p.loadout,now,p.token??null);
  case 'companion.preset':return saveCompanionPreset(c,p,now);
  case 'companion.presetRemove':return removeCompanionPreset(c,p.id,now);
  case 'companion.presetApply':{const row=snapshot(c).presets.find(x=>x.id===p.id);need(row,'Cấu hình không tồn tại.');return applyCompanionLoadout(c,row.loadout,now,p.token??null);}
  case 'companion.expeditionClaim':{need(validTime(now),'Thời gian không hợp lệ.');const w=structuredClone(c),result=claimCompanionExpedition(w,now);record(w,'expedition','Nhận kết quả thám hiểm',c,now);reconcileState(c,w);return result;}
  default:throw Error('Thao tác đồng hành chưa được hỗ trợ.');
 }
}
export const COMPANION_ACTIONS=Object.freeze([
 {id:'companion.upgrade',label:'Nâng cấp theo báo giá và ngân sách'},
 {id:'companion.loadout',label:'Chuyển đồng thời linh thú, khôi lỗi, trận và pháp bảo'},
 {id:'companion.preset',label:'Lưu cấu hình đồng hành'},
 {id:'companion.presetApply',label:'Áp dụng cấu hình đã lưu'},
 {id:'companion.expeditionClaim',label:'Nhận kết quả thám hiểm đã hoàn tất'}
]);
