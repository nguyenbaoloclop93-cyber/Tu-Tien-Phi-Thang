import {advanceInfo,cultivationCriticalInfo} from '../engine.js';
import {stats,innate} from '../stats.js';
import {cultivationQuote,expectedCultivationQi,cultivationEtaSeconds} from '../cultivation-quote.js';
import {RULES,STAGES,difficulty} from '../data.js';
import {referenceRate,statPosition,levelTitle} from '../realm-level.js';
import {allBonuses} from '../equipment.js';
import {combined} from '../dao-rules.js';
import {tradeBonus} from '../trades/effects.js';
import {currentJob} from '../trades/production.js';
import {systemsBonuses} from '../systems.js';
import {companionsBonuses} from '../companions.js';
import {synergyBonuses} from '../synergy.js';
import {codexBonuses} from '../codex.js';
import {domicileBonuses,domicileUpgradeInfo} from '../optimization/domicile.js';
import {requirePeace} from '../optimization/resources.js';
import {reconcileState} from '../optimization/state.js';
import {cultivationPracticeGuide,chooseHeartPath} from '../heart-trials.js';
import {ascentInfo} from '../ascension-trials.js';
import {perform} from '../dao-play.js';
import {MAX_QI} from '../qi-ledger.js';
import * as resourceDevelopment from './resources.js';
import {resourceCostReason,resourcePolicy,buildingPlan} from './resources.js';
import {GOODS,GEAR} from '../items.js';
import {ENEMIES,AREAS} from '../world.js';
import {areaOpen} from '../combat.js';
import {BALANCE} from '../adventure.js';
import {GUILDS} from '../trades/catalog.js';
import {offerList,quote as marketQuote} from '../trades/market.js';
import {shopPrice} from '../equipment.js';
import {gearUpgradeRanking} from './equipment.js';
import {companionUpgradeQuote,previewCompanionLoadout,recommendCompanionLoadout} from './companions.js';
import {CAVE_CHAMBERS} from '../systems.js';
import {DOMICILE_BUILDINGS,ESSENTIAL_ITEMS} from '../optimization/catalog.js';
import {makeWorkflow} from './workflows.js';
import {offer} from '../dao-play.js';
import {MERIDIANS,GIFTS} from '../traits.js';
import {SCROLLS} from '../scrolls.js';
export {validCultivationRecords,newCultivationRecords,recordCultivationSlice,snapshotBreakthrough,recordBreakthroughResult} from './cultivation-records.js';

const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const decimal=n=>typeof n==='string'&&/^(0|[1-9]\d{0,499})$/.test(n);
const jsonCopy=v=>JSON.parse(JSON.stringify(v,(_,x)=>typeof x==='bigint'?String(x):x));
const positive=n=>n>0n?n:0n;
function projectedUnits(rate,critical,ms,offline=false){
 const milliRate=BigInt(Math.max(1,Math.round(rate*(offline?RULES.offlineEfficiency:1)*1000)));
 const expectedBps=10000n+BigInt(critical.chance*critical.bonus);
 return milliRate*BigInt(ms)*expectedBps/10000000n;
}

export const CULTIVATION_APPROACHES=Object.freeze({
 quick:{name:'Tiến nhanh',description:'Dùng quy tắc đột phá nhanh hiện có; giữ tu vi dư sau thành công.'},
 steady:{name:'Củng cố',description:'Dùng chế độ củng cố; cơ hội và mức tổn thất lấy trực tiếp từ bộ luật Beta.'},
 perfect:{name:'Hoàn mỹ',description:'Chuẩn bị tĩnh tâm trước đại đột phá; thành công tăng căn cơ trong giới hạn hiện có.'}
});

export function cultivationOverview(c){
 const live=stats(c),base=innate(c),rateQuote=cultivationQuote(c),crit=rateQuote.critical,a=advanceInfo(c),practice=cultivationPracticeGuide(c);
 const gear=allBonuses(c),dao=combined(c),sys=systemsBonuses(c),comp=companionsBonuses(c),syn=synergyBonuses(c).bonuses,codex=codexBonuses(c),home=domicileBonuses(c);
 const assetSources={systems:sys.rateMul||0,companions:comp.rateMul||0,synergy:syn.rateMul||0,codex:codex.rateMul||0,domicile:home.rate||0};
 const rawAssetBonus=Object.values(assetSources).reduce((n,x)=>n+x,0),appliedAssetBonus=Math.min(.45,Math.max(0,rawAssetBonus));
 const factors={gear:1+(gear.rate||0),dao:1+(dao.rate||0),trade:1+tradeBonus(c,'rate')*.01,
  poison:1-Math.min(.3,c.trades.poison/300),merit:1+Math.min(.15,(c.trades.merit.root||0)*.002+(c.trades.merit.channel||0)*.001),assets:1+appliedAssetBonus};
 const uncapped=Object.values(factors).reduce((n,x)=>n*x,base.rate);
 const reference=referenceRate(Math.max(c.legacyStatFloor||0,statPosition(c.stage,c.realmLevel)));
 const pausedReason=!c.training?'Chưa bật tu luyện':c.trades.mine?'Đang thu thập chủ động':currentJob(c)?.mode==='active'?'Đang chế tác chủ động':BigInt(c.qi)>=MAX_QI?'Đã chạm giới hạn tích lũy kỹ thuật':null;
 const expectedPerSecond=expectedCultivationQi(rateQuote,1000),missing=a.novice?0n:positive(a.need-BigInt(c.qi));
 const eta=cultivationEtaSeconds(missing,expectedPerSecond,!!pausedReason);
 const records=c.phamGioi?.cultivation;
 return {level:levelTitle(c),training:c.training,pausedReason,rate:live.rate,innateRate:base.rate,factors,assetSources,rawAssetBonus,appliedAssetBonus,assetBonusCap:.45,
  uncappedRate:uncapped,referenceRate:reference,rateFloor:c.stage?reference*.4:null,rateCap:c.stage?reference*2.25:null,
  critical:crit,rateQuote,expectedQiPerSecond:String(expectedPerSecond),expectedQiPerMinute:String(expectedCultivationQi(rateQuote,60000)),expectedQiPerHour:String(expectedCultivationQi(rateQuote,3600000)),expectedQiPerDay:String(expectedCultivationQi(rateQuote,86400000)),
  etaQiSeconds:eta===null?null:String(eta),etaIsExpectation:true,qiCap:String(MAX_QI),qi:c.qi,remainingQi:String(missing),
  breakthrough:jsonCopy(a),practice,trial:ascentInfo(c),
  observed:records?{ms:records.observedMs,criticalMs:records.criticalMs,criticalExposure:records.observedMs?records.criticalMs/records.observedMs:null,
   gainedQi:records.gainedQi,successes:records.successes,failures:records.failures,history:structuredClone(records.history)}:null,
  attributionNote:'Các hệ số nhân áp dụng theo thứ tự; nhóm tài sản cộng trước khi chặn 45%. Không cộng các mức tăng sau cùng thành một tỷ lệ mới.'};
}

export function forecastGates(c,count=10){
 if(!int(count,1,60))throw Error('Số cấp dự kiến phải từ 1 đến 60.');
 const copy=structuredClone(c),rows=[],materials={};let qi=0n,stones=0n;
 for(let i=0;i<count;i++){
  const a=advanceInfo(copy);if(a.final)break;
  const gateQi=a.novice?0n:a.need,gateStones=a.novice?0n:BigInt(a.cost);
  const items=a.novice?Object.fromEntries(a.materials.map(x=>[x.id,x.count])):a.id&&(a.required||a.grade>0)?{[a.id]:1}:{};
  for(const [id,n] of Object.entries(items))materials[id]=(materials[id]||0)+n;
  rows.push({index:i+1,from:levelTitle(copy),next:{...a.next},kind:a.novice?'novice':a.minor?'minor':copy.realmLevel===60?'major':'phase',qi:String(gateQi),stones:String(gateStones),items,
   chance:a.chance,requiresTrial:a.ascent.available&&!a.ascent.done,requiresPreparation:!a.prepared});
  qi+=gateQi;stones+=gateStones;Object.assign(copy,a.next);
 }
 return {rows,count:rows.length,requested:count,reachesRealmLimit:advanceInfo(copy).final,
  minimumQi:String(qi),minimumStones:String(stones),materials,
  shortage:{qi:String(positive(qi-BigInt(c.qi))),stones:String(positive(stones-BigInt(c.stones))),items:Object.fromEntries(Object.entries(materials).map(([id,n])=>[id,Math.max(0,n-(c.inventory[id]||0))]).filter(([,n])=>n))},
  guaranteed:false,assumptions:'Mọi lần đột phá đều thành công; giữ nguyên phương châm và mức chuẩn bị hiện tại. Chưa cộng chi phí thất bại, tĩnh tâm, đan độc hoặc lợi ích tăng căn cơ.'};
}

export function forecastCultivation(c,{days=1,onlineHoursPerDay=1,visitsPerDay=1}={}){
 if(![1,7,30].includes(days)||typeof onlineHoursPerDay!=='number'||!Number.isFinite(onlineHoursPerDay)||onlineHoursPerDay<0||onlineHoursPerDay>24||!int(visitsPerDay,1,24))throw Error('Thời lượng dự kiến không hợp lệ.');
 const onlineMs=Math.round(onlineHoursPerDay*3600000),offlineMs=Math.min(86400000-onlineMs,visitsPerDay*difficulty(c).hours*3600000),s=stats(c),crit=cultivationCriticalInfo(c);
 const online=projectedUnits(s.rate,crit,onlineMs)*BigInt(days),offline=projectedUnits(s.rate,crit,offlineMs,true)*BigInt(days),sum=online+offline;
 const room=positive(MAX_QI-BigInt(c.qi));
 return {days,onlineHoursPerDay,visitsPerDay,offlineHoursPerDay:offlineMs/3600000,offlineEfficiency:RULES.offlineEfficiency,
  onlineQi:String(online),offlineQi:String(offline),grossQi:String(sum),qiAtCurrentCap:String(sum>room?room:sum),
  assumptions:'Giả định mỗi ngày đăng nhập đúng số phiên, bật tu luyện liên tục, không đào mỏ/chế tác chủ động, không thay cấu hình và không tự đột phá. Đây là dự báo kỳ vọng, không phải phần thưởng đã nhận.'};
}

export function cultivationBottlenecks(c){
 const a=advanceInfo(c),overview=cultivationOverview(c);
 return {final:a.final,ready:a.ready,qiEtaSeconds:overview.etaQiSeconds,hard:jsonCopy(a.blockers),
  preparationSessions:a.guidance.preparationSessions,preparationSeconds:a.guidance.preparationSeconds,
  recommendations:jsonCopy(a.guidance.recommendations),next:jsonCopy(a.next),
  finalGoals:a.final?['Hoàn thành Đại Thiên Kiếp','Hoàn thiện 30 ô trang bị','Chinh phục 100 tầng Vấn Đạo Tháp','Hoàn thành đồ giám và cấu hình hiện có']:[]};
}

export function chooseCultivationApproach(c,mode,now=c.lastAt){
 requirePeace(c);if(!int(now,0,8640000000000000))throw Error('Mốc thời gian không hợp lệ.');if(!Object.hasOwn(CULTIVATION_APPROACHES,mode))throw Error('Phương châm tu luyện không hợp lệ.');
 perform(c,'mode',mode,'',now);return cultivationOverview(c).breakthrough.guidance.mode;
}
export function prepareCultivation(c,{mode=null,heartPath=null}={},now=c.lastAt){
 requirePeace(c);if(!int(now,0,8640000000000000))throw Error('Mốc thời gian không hợp lệ.');const copy=structuredClone(c);
 if(mode!==null)chooseCultivationApproach(copy,mode,now);
 if(heartPath!==null){
  if(copy.dao.heartPath&&copy.dao.heartPath!==heartPath){const reason=resourceCostReason(copy,'10',{});if(reason)throw Error(reason);}
  chooseHeartPath(copy,heartPath,now);
 }
 perform(copy,'calm','','',now);reconcileState(c,copy);return {left:30000,practice:cultivationPracticeGuide(c)};
}

export function domicileCultivationInvestment(c){
 const info=domicileUpgradeInfo(c,'meditation'),before=stats(c).rate;
 if(!info.available)return {...info,before,after:before,gain:0,expectedQiPerStonePerHour:0};
 const copy=structuredClone(c);copy.optimization.domicile.levels.meditation=info.next;const after=stats(copy).rate;
 return {...info,before,after,gain:after-before,expectedQiPerStonePerHour:(after-before)*(1+cultivationCriticalInfo(c).chance*cultivationCriticalInfo(c).bonus/10000)*3600000/info.cost.stones,
  limitedByCurrentRateCap:after===before,meaning:'Lợi ích tăng thêm ở cấu hình hiện tại; không bảo đảm hoàn vốn bằng linh thạch.'};
}

export function cultivationGoalDefinition(c,{kind='qi',target=null}={}){
 const a=advanceInfo(c);
 if(!['qi','ready','preparation'].includes(kind))throw Error('Loại mục tiêu tu luyện không hợp lệ.');
 const chosen=target===null?String(a.need):String(target);
 if(kind==='qi'&&!decimal(chosen))throw Error('Mức tu vi mục tiêu không hợp lệ.');
 return {kind,target:kind==='qi'?chosen:null,complete:kind==='qi'?BigInt(c.qi)>=BigInt(chosen):kind==='ready'?a.ready:a.guidance.preparationSessions===0&&a.prepared,
  recommendedAction:kind==='preparation'?'calm':kind==='ready'&&a.blockers.some(x=>['resolve','mind','demons','perfect'].includes(x.id))?'calm':'training',
  realm:c.stage,realmLevel:c.realmLevel,changesRealm:false};
}

// Forecast the missing supplies from prices and measured fights. Unknown recovery,
// manual trial choices and unseen opponents stay explicit instead of becoming ETA 0.
export function forecastBreakthrough(c,{minSamples=5}={}){
 if(!int(minSamples,1,100))throw Error('Số trận mẫu phải từ 1 đến 100.');
 const gate=advanceInfo(c),overview=cultivationOverview(c),policy=resourcePolicy(c,{protectBreakthrough:false}),observed=c.phamGioi?.combat?.enemies||{},d=difficulty(c);
 const rows=[],farmCandidates=[];
 for(const [id,data] of Object.entries(observed)){
  const enemy=ENEMIES[id];if(!enemy||['boss','hidden'].includes(enemy.rank)||!areaOpen(c,AREAS[enemy.area])||data.battles<minSamples||!data.elapsed)continue;
  const cycleMs=data.elapsed/data.battles+BALANCE.delay,winRate=data.wins/data.battles,net=BigInt(data.stonesEarned)-BigInt(data.stonesLost)-BigInt(data.consumableReferenceValue);
  const safeNet=net>0n?Number(net<=BigInt(Number.MAX_SAFE_INTEGER)?net:BigInt(Number.MAX_SAFE_INTEGER))/data.battles:0;
  farmCandidates.push({id,name:enemy.name,battles:data.battles,cycleMs,winRate,stonePerSecond:safeNet/(cycleMs/1000),enemy});
 }
 const requirements=gate.novice?Object.fromEntries(gate.materials.map(x=>[x.id,x.count])):gate.required&&gate.id?{[gate.id]:1}:{};
 let purchaseStones=0n,materialSeconds=0;
 for(const [item,required] of Object.entries(requirements)){
  const held=gate.id===item&&!gate.novice?gate.usable||0:c.inventory[item]||0,missing=Math.max(0,required-held);
  if(!missing){rows.push({item,name:GOODS[item]?.name||item,required,held,missing:0,method:'held',seconds:0,stones:'0'});continue;}
  const purchases=[];
  if(GOODS[item]?.buy!==null&&GOODS[item]?.buy!==undefined)purchases.push({source:'Thương nhân',price:shopPrice(item),available:missing});
  for(const [guild,g] of Object.entries(GUILDS)){
   if(g.stage>c.stage)continue;
   try{if(offerList(c,guild).some(x=>x.id===item)){const q=marketQuote(c,guild,item);if(q.stock>=missing)purchases.push({source:g.name,price:q.cost,available:q.stock});}}catch{}
  }
  purchases.sort((a,b)=>a.price-b.price);
  if(purchases.length){const best=purchases[0],cost=BigInt(best.price)*BigInt(missing);purchaseStones+=cost;rows.push({item,name:GOODS[item]?.name||item,required,held,missing,method:'purchase',source:best.source,seconds:0,stones:String(cost),priceNow:best.price});continue;}
  const farms=farmCandidates.map(x=>{
   const expected=x.enemy.loot.filter(r=>r.id===item&&(!r.condition||r.condition==='win'||r.condition===x.enemy.rank)).reduce((sum,r)=>sum+(r.chance>=1?1:Math.min(.95,r.chance*Math.sqrt(d.reward)*(c.talent==='duyen'?1.12:1)))*(r.min+r.max)/2,0);
   return {...x,expectedPerBattle:expected*x.winRate,seconds:expected*x.winRate>0?Math.ceil(missing/(expected*x.winRate)*x.cycleMs/1000):null};
  }).filter(x=>x.seconds!==null).sort((a,b)=>a.seconds-b.seconds);
  if(farms.length){const f=farms[0];materialSeconds+=f.seconds;rows.push({item,name:GOODS[item]?.name||item,required,held,missing,method:'farm',source:f.name,enemy:f.id,seconds:f.seconds,stones:'0',samples:f.battles,expectedPerBattle:f.expectedPerBattle});}
  else rows.push({item,name:GOODS[item]?.name||item,required,held,missing,method:'unknown',seconds:null,stones:'0',reason:'Chưa có nguồn mua đang mở hoặc đủ trận mẫu ở nguồn rơi phù hợp.'});
 }
 const gateStones=gate.novice||gate.final?0n:BigInt(gate.cost),funding=positive(gateStones+purchaseStones-BigInt(policy.availableStones));
 const bestIncome=[...farmCandidates].filter(x=>x.stonePerSecond>0).sort((a,b)=>b.stonePerSecond-a.stonePerSecond)[0];
 const stoneSeconds=funding===0n?0:bestIncome&&funding<=BigInt(Number.MAX_SAFE_INTEGER)?Math.ceil(Number(funding)/bestIncome.stonePerSecond):null;
 const prepSeconds=Math.max(gate.guidance.preparationSeconds,gate.prepared?0:30),manualTrial=gate.ascent.available&&!gate.ascent.done;
 const known=rows.every(x=>x.seconds!==null)&&stoneSeconds!==null&&overview.etaQiSeconds!==null;
 const qiSeconds=overview.etaQiSeconds===null?null:BigInt(overview.etaQiSeconds);
 const supplySeconds=known?BigInt(materialSeconds)+BigInt(stoneSeconds)+BigInt(prepSeconds):null;
 return {final:gate.final,ready:gate.ready,rows,gateStones:String(gateStones),purchaseStones:String(purchaseStones),fundingMissing:String(funding),stoneSeconds,incomeSource:bestIncome?{id:bestIncome.id,name:bestIncome.name,samples:bestIncome.battles}:null,
  qiSeconds:overview.etaQiSeconds,preparationSeconds:prepSeconds,manualTrial,
  expectedReadySeconds:known&&!manualTrial?String((qiSeconds>supplySeconds?qiSeconds:supplySeconds)):null,
  supplySeconds:supplySeconds===null?null:String(supplySeconds),minSamples,
  assumptions:['Dự báo một lần thử theo giá và cấu hình hiện tại; thất bại đột phá sẽ cần bổ sung tiếp.',
   'Săn nguyên liệu, kiếm linh thạch và tĩnh tâm được xếp nối tiếp; tu luyện chạy song song nếu đang bật.',
   'Thời gian săn gồm thời gian trận đã đo và khoảng chờ chuẩn; chưa dự đoán hồi phục, di chuyển hoặc quyết định khảo nghiệm.',
   'Nguồn thu trừ giá thay thế đan tham chiếu. Đây là thời gian hoạt động kỳ vọng, không cam kết thời gian lịch hoặc tỷ lệ thắng.']};
}

// Compare independent one-step investments using a cost vector. Rare materials
// are never silently converted to currency; a Pareto frontier remains reviewable.
export function cultivationInvestmentFrontier(c){
 const before=stats(c).rate,critical=cultivationCriticalInfo(c),rows=[],blocked=[];
 const funded=()=>{const w=structuredClone(c);w.stones='1000000000000';for(const id of Object.keys(GOODS))w.inventory[id]=Math.max(w.inventory[id]||0,1000000);return w;};
 const add=(id,name,family,after,stones,items={},extra={})=>{
  const gain=Math.max(0,after-before),hourly=projectedUnits(after,critical,3600000)-projectedUnits(before,critical,3600000),reason=resourceCostReason(c,String(stones),items);
  rows.push({id,name,family,before,after,gain,extraQiPerHour:String(hourly>0n?hourly:0n),stones:String(stones),items:structuredClone(items),available:!reason,reason:reason||'',limitedByCurrentRateCap:gain===0,extraCosts:{},...extra});
 };
 for(const r of gearUpgradeRanking(c,'rate')){const chance=r.quote.steps[0]?.chance||1;add('gear:'+r.uid+':'+r.kind,r.name+' · '+(r.kind==='refine'?'Tinh luyện':'Cường hóa'),'gear',before+r.gain,String(r.expectedStoneCost),Object.fromEntries(Object.entries(r.quote.minimumCost.items).map(([k,n])=>[k,Math.ceil(n/chance)])),{request:{uid:r.uid,kind:r.kind},chance,expectedCost:true});}
 for(const [kind,catalog,levels] of [['domicile',DOMICILE_BUILDINGS,c.optimization?.domicile?.levels||{}],['cave',CAVE_CHAMBERS,c.systems.cave.chambers]]){
  for(const [id,spec] of Object.entries(catalog)){
   const request=[{kind,id,target:(levels[id]||0)+1}];if(request[0].target>10)continue;
   try{const q=buildingPlan(funded(),request);if(q.available)add(kind+':'+id,spec.name,'building',q.after.rate,q.stones,q.items,{request});else blocked.push({id:kind+':'+id,reason:q.blocked[0]?.reason||'Chưa mở'});}catch(error){blocked.push({id:kind+':'+id,reason:error.message});}
  }
 }
 const comp=c.companions,requests=[];
 if(comp.activePet)for(const op of ['petTrain','petBreak','petRarity'])requests.push({op,id:comp.activePet});
 if(comp.activePuppet)for(const op of ['puppetTrain','puppetTier','puppetRarity'])requests.push({op,id:comp.activePuppet});
 if(comp.activeFormation)requests.push({op:'formUpgrade',id:comp.activeFormation});
 if(comp.activeArtifact)for(const op of ['artRefine','artAwaken'])requests.push({op,id:comp.activeArtifact});
 for(const request of requests){try{const q=companionUpgradeQuote(funded(),request);if(q.available)add('companion:'+request.op+':'+request.id,q.label+' · '+q.name,'companion',q.after.rate,q.stones,q.items,{request});else blocked.push({id:request.op+':'+request.id,reason:q.reasons[0]});}catch(error){blocked.push({id:request.op+':'+request.id,reason:error.message});}}
 try{const rec=recommendCompanionLoadout(c,'cultivation'),q=previewCompanionLoadout(c,rec.loadout);add('loadout:cultivation','Đội hình trợ tu đang sở hữu','loadout',q.after.rate,'0',{}, {request:rec.loadout});}catch{}
 const daoCandidates=[...new Set(Object.values(c.dao.slots).filter(Boolean))].map(id=>({op:'upgrade',id,name:SCROLLS[id]?.name||id}));
 for(const [id,m] of Object.entries(MERIDIANS))daoCandidates.push({op:'channel',id,name:m.name});
 for(const [id,m] of Object.entries(GIFTS))daoCandidates.push({op:'gift',id,name:m.name});
 daoCandidates.push({op:'base',id:'',name:'Căn cơ'});
 for(const r of daoCandidates){const q=offer(c,r.op,r.id);if(q.condition){blocked.push({id:'dao:'+r.op+':'+r.id,reason:q.condition});continue;}try{const w=funded();perform(w,r.op,r.id,'',c.lastAt);add('dao:'+r.op+':'+r.id,r.name,'dao',stats(w).rate,String(q.stones),q.items,{request:r,extraCosts:{insight:q.insight||0,points:q.points||0},chance:q.chance/100});}catch(error){blocked.push({id:r.id,reason:error.message});}}
 if(typeof resourceDevelopment.daoActionCatalog==='function'&&typeof resourceDevelopment.daoActionQuote==='function'){
  for(const entry of resourceDevelopment.daoActionCatalog(c)){
   const request=entry.request||{op:entry.op,arg:entry.arg||'',runs:1};
   if(request.op==='caveUpgrade')continue;
   try{const q=resourceDevelopment.daoActionQuote(c,request);if(q.available&&q.after?.rate!==undefined)add('systems:'+request.op+':'+request.arg,entry.name||entry.label||request.op,'systems',q.after.rate,q.stones,q.items,{request,extraCosts:q.extraCosts||{},comparable:!['sectPromote','sealEngrave'].includes(request.op)||!!q.extraCosts});else blocked.push({id:'systems:'+request.op+':'+request.arg,reason:q.reason||'Chưa thể thực hiện'});}catch{}
  }
 }
 const costs=r=>({stones:BigInt(r.stones),...Object.fromEntries(Object.entries(r.items).map(([k,n])=>['item:'+k,BigInt(n)])),...Object.fromEntries(Object.entries(r.extraCosts).map(([k,n])=>['extra:'+k,BigInt(n)]))});
 for(const row of rows){const a=costs(row);row.dominated=rows.some(other=>{if(other===row||other.gain<row.gain||other.comparable===false||row.comparable===false)return false;const b=costs(other),keys=new Set([...Object.keys(a),...Object.keys(b)]);return [...keys].every(k=>(b[k]||0n)<=(a[k]||0n))&&(other.gain>row.gain||[...keys].some(k=>(b[k]||0n)<(a[k]||0n)));});}
 rows.sort((a,b)=>Number(b.gain>0)-Number(a.gain>0)||Number(a.dominated)-Number(b.dominated)||b.gain-a.gain||a.id.localeCompare(b.id));
 return {rows,blocked,before,scope:['Trang bị đang mặc','Công trình đang mở','Đồng hành đang dùng và đội hình sở hữu','Công pháp đang mặc, kinh mạch, thiên phú, căn cơ','Tiên Đạo Các'],
  method:'So sánh các bước nâng độc lập; một phương án bị lấn át khi phương án khác tăng tốc ít nhất bằng và dùng không nhiều hơn từng loại tài nguyên.',
  note:'Không phải nghiệm tối ưu cho chuỗi nâng dài. Chi phí rèn là kỳ vọng; chi phí vật tư được giữ riêng, không gán giá chắc chắn cho vật phẩm hiếm. Mọi tăng tốc đều dùng stats thật và giới hạn đang áp dụng.'};
}

export function cultivationStopPlan(c,{target,next='pause',nextTarget=60,item='hpPill',offline=false,durationMs=3600000}={}){
 if(!decimal(String(target))||BigInt(target)>MAX_QI||!['pause','calm','supplies','equipment'].includes(next))throw Error('Điểm dừng tu luyện hoặc hoạt động kế tiếp không hợp lệ.');
 const steps=[{id:'save-qi',name:'Tích lũy đủ tu vi',action:'AUTO-01',options:{mode:c.dao.foundationMode||'quick'},until:{kind:'qi',target:String(target)},maxRuns:1}];
 if(next==='calm'){if(!int(nextTarget,1,100))throw Error('Mức đạo tâm phải từ 1 đến 100.');steps.push({id:'after-qi',name:'Tĩnh tâm sau tích lũy',action:'AUTO-03',options:{target:nextTarget},until:{kind:'heart',target:nextTarget},after:['save-qi'],maxRuns:100});}
 if(next==='supplies'){if(!ESSENTIAL_ITEMS.includes(item)||!int(nextTarget,1,99))throw Error('Vật tư hoặc mức tồn kho không hợp lệ.');steps.push({id:'after-qi',name:'Bổ sung vật tư sau tích lũy',action:'AUTO-24',options:{allowlist:[item],stock:nextTarget,limit:99},until:{kind:'inventory',item,target:nextTarget},after:['save-qi'],maxRuns:99});}
 if(next==='equipment'){if(!int(nextTarget,1,50))throw Error('Mức cường hóa phải từ 1 đến 50.');steps.push({id:'after-qi',name:'Rèn đồ sau tích lũy',action:'AUTO-15',options:{target:nextTarget,limit:50},until:{kind:'gearPlus',target:nextTarget},after:['save-qi'],maxRuns:1000});}
 return makeWorkflow(c,{name:'Tích lũy có điểm dừng',offline,finish:'pause',durationMs,maxFailures:3,steps});
}
