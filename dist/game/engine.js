import {runProductionGoals,nextProductionGoalAt,runDaoPlan,nextDaoPlanAt} from './pham-gioi/resources.js';
import {economicFrame,recordEconomicTransition} from './pham-gioi/economy-observations.js';
import {observeWorkflowProgress,guardWorkflowSamples,quarantineWorkflowSamples,rebaseWorkflowObservation} from './pham-gioi/workflow-policy.js';
import {recordCultivationSlice,snapshotBreakthrough,recordBreakthroughResult} from './pham-gioi/cultivation-records.js';
import {breakthroughReceiptState,prepareBreakthroughReceipt,replayBreakthroughReceipt,beginBreakthroughReceipt,finishBreakthroughReceipt,stabilizeBreakthroughReceipt} from './breakthrough-receipts.js';
export {stabilizeBreakthroughReceipt as stabilizeBreakthrough};
import {settleChallenges,runTowerSweep,nextTowerSweepEvent} from './pham-gioi/challenges.js';
import {settleProgress} from './pham-gioi/progress.js';
import {newOptimization,ensureOptimization,recordProgress,runAutomation,nextAutomationAt,settleTower,DAY_MS,DAY_OFFSET} from './optimization/index.js';
import {tickCompanionExpedition} from './optimization/adapter.js';
import {breakthroughRules,spendGatePill,autoPermitted} from './breakthrough-rules.js';
import {newExpansion,countExpansion} from './expansion/state.js';
import {ascentInfo} from './ascension-trials.js';
import {cultivationPracticeGuide} from './heart-trials.js';
import {gainQi,spendQi,loseGateQi,MAX_QI} from './qi-ledger.js';
import {isNoviceGate,noviceRequirements,noviceCanPay,spendNoviceMaterials} from './novice-progression.js';
import {cultivationTarget} from './realm-level.js';
import {reconcileStory} from './site-master/story.js';
import {masterBonuses,masterBonus,statBucket,setMasterClock,clearMasterClock} from './site-master/stat-runtime.js';
import {nextOwnerBoundary} from './site-master/companion-development.js';
import {rewardsHeld} from './bag-space.js';
import {nextModifierBoundary} from './site-master/modifiers.js';
import {nextMasterAuto,tickMasterAuto} from './site-master/actions.js';
import {CULTIVATION_PILL_BY_ID} from './cultivation-pill-catalog.js';
import {syncCultivationPills,cultivationPillFrame,cultivationPillIncome,cultivationPillTimeToTarget,tickCultivationPills,autoCultivationPill,useCultivationPill,cultivationPillGradeCount} from './cultivation-pills.js';
import {tradeBonus} from './trades/effects.js';
import {boundary,tickTrades} from './trades/time.js';
import {currentJob} from './trades/production.js';
import {newTrades} from './trades/state.js';
import {autoNext,tickIdleDao} from './dao-time.js';
import {chargeCost} from './dao-rules.js';
import {newDao,realmCredit} from './dao-state.js';
import {stopFarm,retreat,consume,startBattle,foeStats,battleSlice,nextBattleEvent,farmEncounter} from './combat.js';
import {newSystems,tickSystems,expeditionLeft} from './systems.js';
import {newCompanions,tickCompanions} from './companions.js';
import {newCodex,syncCodex} from './codex.js';
import {newMissions,ensureMissions,trackMission,trackCultivationMission} from './missions.js';
import {sellStack} from './equipment.js';
import {GOODS} from './items.js';
import {AREAS} from './world.js';
export {startBattle,foeStats};
import {nextLevel,levelTitle} from './realm-level.js';
import {stats,hasLiveBattle,refreshBattlePlayer} from './stats.js';
import {rng as random,log,newJourney} from './adventure.js';
export {log,stats};
import {VERSION, SAVE_VERSION, RULES, STAGES, ROOTS, ORIGINS, TALENTS, BODIES, QUALITIES, DIFFICULTIES, ITEMS, MONSTERS, difficulty, qiN} from './data.js';
const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
const minBig = (a, b) => a < b?a: b;
export function seedNumber(seed) {
  let h = 2166136261;
  for (const ch of seed)h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0
}
export function createCharacter(o, now = Date.now()) {
  const origin = ORIGINS[o.origin];
  const seed = o.seed.trim() || crypto.randomUUID().slice(0, 8);
  const c = {
    saveVersion: SAVE_VERSION,
    gameVersion: VERSION,
    id: crypto.randomUUID(),
    name: o.name.trim(),
    avatar: o.avatar,
    gender: o.gender,
    origin: o.origin,
    root: o.root,
    body: o.body,
    talent: o.talent,
    difficulty: o.difficulty,
    seed,
    custom: {...DIFFICULTIES.custom, ...o.custom},
    rng: seedNumber(seed),
    createdAt: now,
    lastAt: now,
    worldMs: 0,
    stage: 0,
    realmLevel: 0,
    qi: '0',
    carry: 0,
    stones: String(origin.stones),
    inventory: {herb: origin.herbs, essence: 0},
    quality: 'ha',
    hp: 1,
    training: true,
    autoBreak: false,
    threshold: 90,
    failures: 0,
    wins: 0,
    battle: null,
    logs: [],
    clockWarn: false,
    healCarry: 0
  };
  c.journey=newJourney(c);
  c.dao=newDao(c);
  c.trades=newTrades();
  c.systems=newSystems();
  c.companions=newCompanions();
  c.codex=newCodex();
  c.missions=newMissions(now);
  c.expansion=newExpansion(c);
  c.optimization=newOptimization(c,now);
  syncCodex(c);
  const roll = random(c);
  c.quality = roll < .2?'thuong': roll < .75?'trung': 'ha';
  c.hp = stats(c).hp;
  log(c, 'system', 'Khởi tạo nhân vật. Đặt chân đến Thanh Vân Sơn.', now);
  return c;
}
export function advanceInfo(c, minGrade = 1) {
  const s = STAGES[c.stage];
  const d=c.dao, mode=d?.foundationMode||'quick';
  const premium=mode==='perfect'?12:mode==='steady'?5:0;
  const minor = c.stage > 0 && c.realmLevel % 10 !== 0;
  const next = nextLevel(c);
  const legacyCost=minor ? Math.max(1,Math.ceil(s.cost*(.12+.015*((c.realmLevel-1)%10)))) : s.cost+(premium||d?.primary==='chaos'?chargeCost(c,premium+(d.primary==='chaos'?5:0)):0);
  const discount=Math.min(.3,masterBonus(c,'break_cost')),cost=discount?Math.max(1,Math.ceil(legacyCost*(1-discount))):legacyCost;
  const rules = breakthroughRules(c,premium,minGrade);
  const novice=isNoviceGate(c), materials=novice?noviceRequirements(c):[];
  // Foundation and Dao-heart enhance small breakthroughs; they no longer
  // create an unexplained hard wall at levels 4 or 7 of every ten-level phase.
  // Major trials remain explicit, with a deterministic free preparation path.
  const foundationReady = true, preparationReady = true;
  const ascent=ascentInfo(c);
  const trialReady=!ascent.available || ascent.done;
  const info = {
    ...rules,
    chance: novice||minor ? 100 : rules.chance,
    novice, materials,
    minor, next, foundationReady, preparationReady, trialReady, ascent,
    cost,
    need: cultivationTarget(c),
    final: !next,
    prepared:minor||mode!=='perfect'||d.perfectStage===c.stage,
    ready: !!next && (novice ? noviceCanPay(c) : trialReady && (minor||mode!=='perfect'||d.perfectStage===c.stage) && (!rules.required || rules.grade>0) && BigInt(c.qi) >= cultivationTarget(c) && BigInt(c.stones) >= BigInt(cost))
  };
  const checklist=[];
  const add=(id,label,met,current,target,source)=>checklist.push({id,label,kind:'hard',met,current,target,source});
  if(next){
    if(novice){
      for(const material of materials){
        const locked=!!c.journey?.locked?.[material.id];
        add(material.id,locked?'Nguyên liệu khởi đầu đã khóa':'Nguyên liệu khởi đầu',!locked&&(c.inventory[material.id]||0)>=material.count,c.inventory[material.id]||0,material.count,locked?{tab:'bag',label:'Mở khóa nguyên liệu trong Túi đồ'}:{tab:'adventure',item:material.id,label:'Xem nguồn nguyên liệu'});
      }
    }else{
      add('qi','Tu vi',BigInt(c.qi)>=info.need,c.qi,String(info.need),{tab:'cultivate',action:'training',label:'Bật tu luyện — tích lũy cả khi vượt nhu cầu'});
      add('stones','Linh thạch',BigInt(c.stones)>=BigInt(cost),c.stones,String(cost),{tab:'adventure',label:'Lịch luyện hoặc bán vật liệu dư'});
      if(!info.prepared)add('perfect','Chuẩn bị hoàn mỹ',false,0,1,{tab:'dao',section:'channels',action:'calm',label:'Tĩnh tâm miễn phí 30 giây hoặc hoàn thành ngộ đạo'});
      if(rules.required)add('pill',rules.name||'Đan vượt cảnh',rules.grade>0,rules.usable,1,{tab:'trades',section:'market',item:rules.id,label:'Mua tại hội quán phù hợp cảnh giới hoặc luyện đan'});
      if(ascent.available){
        add('trial',ascent.name,ascent.done,Number(ascent.done),1,{tab:'dao',section:'heart',action:'ascent',label:'Thực hiện đại khảo nghiệm'});
        if(!ascent.done){
          add('resolve','Kiên định',d.resolve>=ascent.minResolve,d.resolve,ascent.minResolve,{tab:'dao',section:'channels',action:'calm',label:'Tĩnh tâm miễn phí 30 giây'});
          add('mind','Minh tâm',d.mind>=ascent.minMind,d.mind,ascent.minMind,{tab:'dao',section:'channels',action:'calm',label:'Tĩnh tâm miễn phí 30 giây'});
          add('demons','Tâm ma tối đa',d.demons<=ascent.maxDemons,d.demons,ascent.maxDemons,{tab:'dao',section:'channels',action:'calm',label:'Tĩnh tâm để giảm ít nhất 10 tâm ma'});
        }
      }
    }
  }
  const practice=cultivationPracticeGuide(c);
  const sessions=ascent.available&&!ascent.done?Math.max(0,Math.ceil((ascent.minResolve-d.resolve)/practice.resolveGain),Math.ceil((ascent.minMind-d.mind)/practice.mindGain),Math.ceil((d.demons-ascent.maxDemons)/practice.demonReduction)):0;
  info.guidance={checklist,practice,preparationSessions:sessions,preparationSeconds:sessions*30,
    recommendations:[{id:'foundation',label:'Căn cơ nâng chỉ số và cơ hội đột phá',kind:'soft',current:d.foundation,target:practice.foundation.target},
      {id:'heart',label:'Đạo tâm và minh tâm giúp chuẩn bị đại khảo nghiệm',kind:'soft',current:d.resolve}],
    mode:{id:mode,loss:info.loss,description:mode==='steady'?'Củng cố: tăng cơ hội, giảm một nửa tu vi mất khi thất bại.':mode==='perfect'?'Hoàn mỹ: cần một phiên tĩnh tâm hoặc ngộ đạo; thành công tăng căn cơ.':'Nhanh: dùng điều kiện cơ bản, giữ đầy đủ tu vi dư sau thành công.'},
    pity:{failures:c.failures,guaranteedAfter:10,remaining:Math.max(0,10-c.failures)}};
  info.blockers=checklist.filter(x=>!x.met);
  return info;
}
export function breakthroughBusy(c) {
  return !!(c.trades?.mine||currentJob(c)?.mode==='active'||c.dao.study||(!hasLiveBattle(c)&&(c.battle||c.journey.farm.active)));
}
function assertBreakthroughReady(c,a,{manual=false}={}) {
  if (breakthroughBusy(c)||(!manual&&c.battle))throw Error('Hãy kết thúc chiến đấu, săn quái hoặc bế quan trước khi đột phá.');
  if (!a.novice && !a.prepared)throw Error('Tĩnh tâm miễn phí 30 giây hoặc hoàn tất một phiên ngộ đạo để chuẩn bị đột phá hoàn mỹ.');
  if (!a.ready)throw Error(a.final?'Đã đạt giới hạn Phàm Giới.':'Chưa đủ điều kiện: '+a.blockers.map(x=>x.label+' ('+x.current+'/'+x.target+') — '+x.source.label).join('; '));
}
export function prepareBreakthrough(c,{expectedRevision,minGrade=1},now=Date.now()) {
  const a=advanceInfo(c,minGrade);assertBreakthroughReady(c,a,{manual:true});
  return prepareBreakthroughReceipt(c,a,{expectedRevision,minGrade},now);
}
function recordedBreakthrough(c,now,minGrade,request=null) {
  const a=advanceInfo(c,minGrade);assertBreakthroughReady(c,a,{manual:!!request});
  const attempt=beginBreakthroughReceipt(c,a,{now,minGrade,request});
  const success=applyBreakthrough(c,now,a);
  refreshBattlePlayer(c,now);
  return finishBreakthroughReceipt(c,attempt,success);
}
export function attemptBreakthrough(c,request,now=Date.now()) {
  const replay=replayBreakthroughReceipt(c,request);if(replay)return replay;
  const prepared=breakthroughReceiptState(c).prepared;
  if(!prepared)throw Error('Hãy chuẩn bị lần đột phá trước.');
  return recordedBreakthrough(c,now,prepared.minGrade,request);
}
export function breakthrough(c, now = Date.now(), minGrade = 1) {
  return recordedBreakthrough(c,now,minGrade).success;
}
function applyBreakthrough(c,now,a) {
  const observedBefore=c.phamGioi?snapshotBreakthrough(c):null;
  const observedResult=success=>{if(observedBefore)recordBreakthroughResult(c,observedBefore,{success,now});return success;};
  const live=hasLiveBattle(c);
  if (a.novice) {
    const entering=c.stage===0;
    spendNoviceMaterials(c);
    const before=stats(c);
    Object.assign(c,a.next);
    const after=stats(c);
    if(!live){
      c.hp=Math.min(after.hp,c.hp+after.hp-before.hp);
      c.journey.mp=Math.min(after.mana,c.journey.mp+after.mana-before.mana);
    }
    c.failures=0;
    if(entering)trackMission(c,'breakthrough',1,now);
    log(c,'breakthrough','Đột phá thành công · '+levelTitle(c)+' · đã dùng nguyên liệu khởi đầu.',now);
    return observedResult(true);
  }
  if (a.minor) {
    c.stones = String(BigInt(c.stones) - BigInt(a.cost));
    const before = stats(c);
    Object.assign(c, a.next);
    const after = stats(c);
    if(!live){
      c.hp = Math.min(after.hp, c.hp + after.hp - before.hp);
      c.journey.mp = Math.min(after.mana, c.journey.mp + after.mana - before.mana);
    }
    spendQi(c,a.need);
    c.failures = 0;
    log(c, 'cultivation', levelTitle(c), now);
    return observedResult(true);
  }
  if(c.dao.foundationMode==='perfect')delete c.dao.perfectStage;
  spendGatePill(c,a);
  c.stones = String(BigInt(c.stones) - BigInt(a.cost));
  if (random(c) * 100 < a.chance) {
    const previousStage = c.stage;
    Object.assign(c, a.next);
    realmCredit(c);
    if(c.dao.foundationMode==='perfect')c.dao.foundation=Math.min(5,c.dao.foundation+1);
    if(c.dao.foundationMode==='steady')c.dao.resolve=Math.min(100,c.dao.resolve+2);
    const area=Object.values(AREAS).find(a=>a.stage===c.stage);
    if(area && previousStage !== c.stage)log(c,'system','Đã mở khu vực '+area.name+'.',now);
    if(!live)c.journey.mp=stats(c).mana;
    spendQi(c,a.need);
    c.failures = 0;
    if(!live)c.hp=stats(c).hp;
    trackMission(c, 'breakthrough', 1, now);
    log(c, 'breakthrough', 'Đột phá thành công · ' + levelTitle(c), now);
    return observedResult(true)
  }
  loseGateQi(c,a.need,a.loss);
  c.failures++;
  if(c.stage>=5)c.dao.demons=Math.min(100,c.dao.demons+2);
  log(c, 'breakthrough', 'Đột phá thất bại. Bảo hiểm tăng 2 điểm %, tối đa 20. ', now);
  return observedResult(false);
}
export function setTraining(c, now) {
  c.training = !c.training;
  log(c, 'cultivation', c.training?'Đã bật tu luyện.': 'Tạm dừng tu luyện.', now)
}
// Realm-specific critical cultivation, deterministic per wall-clock second.
// 5..15% chance, +50..100% bonus; no reroll from reloading or slicing ticks.
const critChances=[5,6,7,8,9,10,11,12,13,15];
const critBonuses=[50,55,60,65,70,75,80,85,90,100];
export function cultivationCriticalInfo(c){
 const realm=Math.max(1,Math.min(10,STAGES[c.stage].realm));
 const b=masterBonuses(c);
 const chance=Math.min(50,critChances[realm-1]+Math.floor((b.qi_crit||0)*100)),bonus=Math.min(150,critBonuses[realm-1]+Math.floor((b.qi_crit_mult||0)*100));
 return {chance,bonus,realm,...(b.qi_crit||b.qi_crit_mult?{effectKey:'master:'+chance+':'+bonus}:{})};
}
let lastCultivationSeed,lastCultivationSecond,lastCultivationRealm,lastCultivationRoll,lastCultivationChance,lastCultivationBonus,seedHash=0;
function cultivationMultiplier(c,second){
 const {chance,bonus,realm}=cultivationCriticalInfo(c);
 if(c.seed===lastCultivationSeed&&second===lastCultivationSecond&&realm===lastCultivationRealm&&chance===lastCultivationChance&&bonus===lastCultivationBonus)return lastCultivationRoll;
 if(c.seed!==lastCultivationSeed)seedHash=seedNumber(c.seed);
 // O(1) seeded roll per full second: no variable-length strings or cross-frame RNG.
 const lo=second|0,hi=Math.floor(second/4294967296);
 let hash=(seedHash^Math.imul(lo,0x9e3779b1)^Math.imul(hi,0x85ebca6b))>>>0;
 hash=Math.imul(hash^(hash>>>16),0x7feb352d);
 hash=Math.imul(hash^(hash>>>15),0x846ca68b);
 hash=(hash^(hash>>>16))>>>0;
 lastCultivationSeed=c.seed;lastCultivationSecond=second;lastCultivationRealm=realm;lastCultivationChance=chance;lastCultivationBonus=bonus;
 return lastCultivationRoll=hash<chance/100*4294967296?100+bonus:100;
}
// Count every seeded roll using only 32-bit arithmetic. The caller bounds
// each segment before a high-word change and keeps integer totals exact.
function cultivationCriticalCount(mixedSeed,low,count,threshold){
  let hits=0;
  for(let i=0;i<count;i++,low=(low+1)|0){
    let hash=(mixedSeed^Math.imul(low,0x9e3779b1))>>>0;
    hash=Math.imul(hash^(hash>>>16),0x7feb352d);
    hash=Math.imul(hash^(hash>>>15),0x846ca68b);
    hash=(hash^(hash>>>16))>>>0;
    if(hash<threshold)hits++;
  }
  return hits;
}
// Exact bulk path: sum the original seeded per-second roll, but defer
// expensive BigInt transactions until the end. No approximation or new RNG.
function settleCultivationQi(c,raw){
  // Existing Site saves may exceed the Beta technical cap. Keep their exact
  // balance and fractional carry until legitimate spending brings them below it.
  const before=BigInt(c.qi),carry=c.carry,added=gainQi(c,raw/100000n);
  c.carry=before>=MAX_QI?carry:BigInt(c.qi)===MAX_QI?0:Number(raw%100000n);
  return added;
}
export function masterCultivationRate(c,offline){
 const b=masterBonuses(c),bonus=statBucket(b,['root_affinity','absorb','world_qi','world_absorb'],.3);
 const efficiency=offline?Math.min(1,RULES.offlineEfficiency+(b.offline_eff||0)):1;
 return BigInt(Math.max(1,Math.round(stats(c).rate*(1+bonus)*efficiency*1000)));
}
function bulkCultivation(c,ms,offline,now) {
  const rate=masterCultivationRate(c,offline);
  const start=now-ms,end=now;
  let t=start,weighted=0,total=0n,criticalMs=0,criticalRolls=0;
  if(t%1000){const part=Math.min(end-t,1000-t%1000);const multiplier=cultivationMultiplier(c,Math.floor(t/1000));weighted+=part*multiplier;if(multiplier>100){criticalMs+=part;criticalRolls++;}t+=part;}
  const seconds=Math.floor((end-t)/1000);
  let first=Math.floor(t/1000),remaining=seconds;
  const seed=seedNumber(c.seed),crit=cultivationCriticalInfo(c),threshold=crit.chance/100*4294967296;
  // At most 2e11 weighted units per segment, below the exact-integer limit.
  // Splitting at 2^32 seconds preserves the original low/high-word hash.
  while(remaining>0){
    const count=Math.min(remaining,1000000,4294967296-(first>>>0));
    const mixedSeed=seed^Math.imul(Math.floor(first/4294967296),0x85ebca6b);
    const hits=cultivationCriticalCount(mixedSeed,first|0,count,threshold);
    total+=BigInt(count*100000+hits*crit.bonus*1000);criticalMs+=hits*1000;criticalRolls+=hits;
    first+=count;remaining-=count;
  }
  t+=seconds*1000;
  if(t<end){const multiplier=cultivationMultiplier(c,Math.floor(t/1000));weighted+=(end-t)*multiplier;if(multiplier>100){criticalMs+=end-t;criticalRolls++;}}
  const carryBefore=c.carry,raw=rate*(total+BigInt(weighted))+BigInt(c.carry);
  const added=settleCultivationQi(c,raw);
  if(c.phamGioi)recordCultivationSlice(c,{ms,criticalMs,gainedQi:String(added),now,detail:{baseNumerator:String(rate*BigInt(ms)*100n),bonusNumerator:String(rate*BigInt(criticalMs)*BigInt(crit.bonus)),carryBefore,carryAfter:c.carry,rolls:{firstSecond:Math.floor(start/1000),lastSecond:Math.floor((end-1)/1000),count:Math.floor((end-1)/1000)-Math.floor(start/1000)+1,critical:criticalRolls,firstCritical:cultivationMultiplier(c,Math.floor(start/1000))>100,lastCritical:cultivationMultiplier(c,Math.floor((end-1)/1000))>100,realm:crit.realm,...(crit.effectKey?{effectKey:crit.effectKey}:{})}}});
  return added;
}
function automaticGateCanBecomeReady(c) {
  if(c.masterOps?.auto.enabled||c.optimization?.automation.enabled||c.phamGioi?.resources?.production?.enabled||c.phamGioi?.resources?.daoPlanner?.enabled)return false;
  if(!c.autoBreak || !nextLevel(c))return false;
  if(isNoviceGate(c))return autoPermitted(c,advanceInfo(c,c.breakPlan?.minGrade??1));
  const target=cultivationTarget(c)+BigInt(c.breakPlan?.qiReserve??0);
  if(target>MAX_QI&&BigInt(c.qi)<target)return false;
  const candidate=BigInt(c.qi)>=target?c:{...c,qi:String(target)};
  return autoPermitted(candidate,advanceInfo(candidate,c.breakPlan?.minGrade??1));
}
function cultivateLegacy(c, ms, offline, now, allowBreak = true) {
  if (!c.training || !ms)return 0n;
  if (!allowBreak || !automaticGateCanBecomeReady(c) || c.autoRetryAt >= now)return bulkCultivation(c,ms,offline,now);
  let gain = 0n, baseRate = 0n;
  // Work on deterministic wall-clock boundaries. If the Qi threshold is crossed
  // mid-second, stop precisely at that millisecond before trying any auto gate.
  // This keeps one 20-second advance equivalent to 200 advances of 100 ms.
  while (ms > 0) {
    const start = now - ms;
    const canAttempt = allowBreak && c.autoBreak && (!c.autoRetryAt || start >= c.autoRetryAt);
    if (canAttempt) {
      for (let count=0;count<601;count++) {
        const minGrade=c.breakPlan?.minGrade??1;
        const info=advanceInfo(c,minGrade);
        if (!autoPermitted(c,info))break;
        if (breakthrough(c,start,minGrade)){delete c.autoRetryAt;baseRate=0n;}
        else {c.autoRetryAt=start+1000;break;}
      }
    }
    if (!baseRate)baseRate=masterCultivationRate(c,offline);
    const multiplier=cultivationMultiplier(c,Math.floor(start/1000)),scale=baseRate*BigInt(multiplier);
    let part=Math.min(ms,1000-start%1000);
    if (allowBreak && c.autoBreak) {
      if (c.autoRetryAt>start)part=Math.min(part,c.autoRetryAt-start);
      // Threshold includes the owner's automatic reserve. No advanced state
      // fields change until the actual breakthrough transaction succeeds.
      const threshold=isNoviceGate(c)?0n:cultivationTarget(c)+BigInt(c.breakPlan?.qiReserve??0);
      const needed=threshold-BigInt(c.qi);
      if (needed>0n && BigInt(c.qi)<MAX_QI) {
        const delta=needed*100000n-BigInt(c.carry);
        const until=Math.max(1,Number((delta+scale-1n)/scale));
        part=Math.min(part,until);
      }
    }
    const carryBefore=c.carry,raw=BigInt(part)*scale+BigInt(c.carry);
    const added=settleCultivationQi(c,raw);
    gain+=added;
    if(c.phamGioi)recordCultivationSlice(c,{ms:part,criticalMs:multiplier>100?part:0,gainedQi:String(added),now:start+part,detail:{baseNumerator:String(baseRate*BigInt(part)*100n),bonusNumerator:String(baseRate*BigInt(part)*BigInt(multiplier-100)),carryBefore,carryAfter:c.carry,rolls:{firstSecond:Math.floor(start/1000),lastSecond:Math.floor(start/1000),count:1,critical:Number(multiplier>100),firstCritical:multiplier>100,lastCritical:multiplier>100,realm:cultivationCriticalInfo(c).realm,...(cultivationCriticalInfo(c).effectKey?{effectKey:cultivationCriticalInfo(c).effectKey}:{})}}});
    ms-=part;
  }
  // Preserve an immediate attempt when accumulation completed exactly at the
  // end of the clock slice; do not defer it until the next external tick.
  if (allowBreak && c.autoBreak && (!c.autoRetryAt || now>=c.autoRetryAt)) {
    for(let count=0;count<601;count++){
      const minGrade=c.breakPlan?.minGrade??1,info=advanceInfo(c,minGrade);
      if(!autoPermitted(c,info))break;
      if(breakthrough(c,now,minGrade))delete c.autoRetryAt;
      else {c.autoRetryAt=now+1000;break;}
    }
  }
  return gain;
}
// Use the same wall-second hash as the frozen cultivation contract. Pills
// change the threshold/multiplier, never consume battle RNG or reroll a tick.
function cultivationUnitRoll(c,second){
  const lo=second|0,hi=Math.floor(second/4294967296);
  let hash=(seedNumber(c.seed)^Math.imul(lo,0x9e3779b1)^Math.imul(hi,0x85ebca6b))>>>0;
  hash=Math.imul(hash^(hash>>>16),0x7feb352d);
  hash=Math.imul(hash^(hash>>>15),0x846ca68b);
  return ((hash^(hash>>>16))>>>0)/4294967296;
}
function cultivateWithPills(c,ms,offline,now,allowBreak){
  let gain=0n;
  const mayBreak=allowBreak&&!c.masterOps?.auto.enabled&&!c.optimization?.automation.enabled&&!c.phamGioi?.resources?.production?.enabled&&!c.phamGioi?.resources?.daoPlanner?.enabled;
  const attempt=t=>{
    if(!mayBreak||!c.autoBreak||c.autoRetryAt>t)return;
    for(let count=0;count<601;count++){
      const minGrade=c.breakPlan?.minGrade??1,info=advanceInfo(c,minGrade);
      if(!autoPermitted(c,info))break;
      if(breakthrough(c,t,minGrade)){delete c.autoRetryAt;syncCultivationPills(c);}
      else {c.autoRetryAt=t+1000;break;}
    }
  };
  while(ms>0){
    const start=now-ms,second=Math.floor(start/1000),s=c.cultivationPills;
    syncCultivationPills(c);
    if(s.auto.enabled&&(s.auto.lastSecond==null||s.auto.lastSecond<second)){
      s.auto.lastSecond=second;
      const used=autoCultivationPill(c,'auto-pill:'+second,start);
      if(used?.ok)gain+=BigInt(used.gain||'0');
    }
    attempt(start);
    const baseRate=masterCultivationRate(c,offline);
    const crit=cultivationCriticalInfo(c),roll=cultivationUnitRoll(c,second);
    const frame=cultivationPillFrame(c,roll,crit.chance*100,(100+crit.bonus)*100);
    let part=Math.min(ms,1000-start%1000,frame.nextBoundaryMs);
    if(mayBreak&&c.autoBreak){
      if(c.autoRetryAt>start)part=Math.min(part,c.autoRetryAt-start);
      const target=isNoviceGate(c)?0n:cultivationTarget(c)+BigInt(c.breakPlan?.qiReserve??0),needed=target-BigInt(c.qi);
      if(needed>0n&&BigInt(c.qi)<MAX_QI)part=Math.min(part,cultivationPillTimeToTarget(c,baseRate,needed,roll,crit.chance*100,(100+crit.bonus)*100));
    }
    const before=BigInt(c.qi),carryBefore=c.carry,remainderBefore=s.qiRemainder;
    const produced=cultivationPillIncome(c,baseRate,part,roll,crit.chance*100,(100+crit.bonus)*100);
    const raw=produced*100000n+BigInt(c.carry)-BigInt(carryBefore),base=baseRate*BigInt(part)*100n;
    const added=gainQi(c,produced);gain+=added;
    if(before>=MAX_QI){c.carry=carryBefore;s.qiRemainder=remainderBefore;}
    else if(BigInt(c.qi)===MAX_QI){c.carry=0;s.qiRemainder='0';}
    if(c.phamGioi){
      const critical=frame.yieldMultBps>10000,effectKey=frame.critChanceBps===crit.chance*100&&frame.critMultBps===(100+crit.bonus)*100?crit.effectKey:'pill:'+frame.critChanceBps+':'+frame.critMultBps;
      recordCultivationSlice(c,{ms:part,criticalMs:critical?part:0,gainedQi:String(added),now:start+part,detail:{baseNumerator:String(base),bonusNumerator:String(raw>base?raw-base:0n),carryBefore,carryAfter:c.carry,rolls:{firstSecond:second,lastSecond:second,count:1,critical:Number(critical),firstCritical:critical,lastCritical:critical,realm:crit.realm,...(effectKey?{effectKey}:{})}}});
    }
    tickCultivationPills(c,part);ms-=part;
  }
  attempt(now);
  return gain;
}
function cultivate(c,ms,offline,now,allowBreak=true){
  if(!c.training||!ms)return 0n;
  if(c.expansion){const before=Math.floor(c.expansion.cultivationMs/60000);c.expansion.cultivationMs=Math.min(Number.MAX_SAFE_INTEGER,c.expansion.cultivationMs+ms);countExpansion(c,'cultivate',Math.floor(c.expansion.cultivationMs/60000)-before);}
  syncCultivationPills(c);
  const s=c.cultivationPills;
  let gain;
  if(s&&(s.rateBuff||s.critBuff||s.auto.enabled))gain=cultivateWithPills(c,ms,offline,now,allowBreak);
  else {gain=cultivateLegacy(c,ms,offline,now,allowBreak);tickCultivationPills(c,ms);syncCultivationPills(c);}
  trackCultivationMission(c,now-ms,now);
  return gain;
}
function round(c, now) {
  const b = c.battle, s = stats(c), m = MONSTERS[b.id];
  b.round++;
  const hit = (atk, def, crit) => Math.max(1, Math.round(atk * (.9 + random(c) * .2) * (random(c) < crit?1.6: 1) * (25 / (25 + def))));
  const attack = () => {
    const d = hit(s.atk * (b.round === 1 && c.body === 'duong'?1.3: 1), b.enemyDef, s.crit);
    b.hp = Math.max(0, b.hp - d);
    return d
  };
  const defend = () => {
    const d = hit(b.enemyAtk, s.def, .06);
    c.hp = Math.max(0, c.hp - d);
    return d
  };
  let a = 0, d = 0;
  if (s.speed >= m.speed) {
    a = attack();
    if (b.hp)d = defend()
  } else {
    d = defend();
    if (c.hp)a = attack()
  }
  b.last = 'Hiệp ' + b.round + ' · Gây ' + a + ' sát thương, nhận ' + d + '.';
  if (b.hp === 0) {
    c.wins++;
    c.stones = String(BigInt(c.stones) + BigInt(b.reward));
    c.journey.earned=String(BigInt(c.journey.earned)+BigInt(b.reward));
    c.journey.visits.village=(c.journey.visits.village||0)+1;
    const drop = random(c) < .25?'essence': 'herb';
    c.inventory[drop] = Math.min(999999999, c.inventory[drop] + 1);
    log(c, 'combat', 'Thắng ' + m.name + ' sau ' + b.round + ' hiệp · +' + b.reward + ' linh thạch, +1 ' + ITEMS[drop].name + '.', now);
    c.battle = null
  }
  else if (c.hp === 0 || b.round >= RULES.maxRounds) {
    log(c, 'combat', 'Rút lui khỏi trận gặp ' + m.name + '. Nghỉ ngơi để hồi phục.', now);
    c.battle = null
  }
}
export function advance(c,now=Date.now(),offline=false,reportSlice=false){
 setMasterClock(c,c.lastAt);
 try{return advanceInternal(c,now,offline,reportSlice);}finally{clearMasterClock(c);}
}
function advanceInternal(c, now = Date.now(), offline = false, reportSlice = false) {
  now = Math.trunc(now);
  if(!Number.isSafeInteger(now)||now<0)throw Error('Mốc thời gian không hợp lệ.');
  if (now < c.lastAt) {
    if (!c.clockWarn) {
      log(c, 'system', 'Đồng hồ đang lùi. Tiến trình sẽ tiếp tục từ mốc đã lưu.', now);
      c.clockWarn = true
    }
    return null
  }
  const elapsed = now - c.lastAt;
  ensureMissions(c,c.lastAt);
  if (!elapsed)return null;
  const ms = offline?Math.min(elapsed, difficulty(c).hours * 3600000): elapsed;
  if(ms<elapsed)rebaseWorkflowObservation(c,now-ms,'Khoảng vượt trần ngoại tuyến không được quan sát');
  ensureOptimization(c, c.lastAt);
  const before = BigInt(c.stones);
  const items = {...c.inventory};
  c.lastAt = now;
  c.clockWarn = false;
  if (elapsed > RULES.clockJumpMs && offline)log(c, 'system', 'Khoảng vắng mặt dài. Đã áp dụng giới hạn ngoại tuyến.', now);
  let rest=ms,gain=0n;
  const j=c.journey, startingWins=c.wins, startingScore=BigInt(j.earned), startingBattleQi=BigInt(j.rewardQi), initialGear=j.serial;
  const beforeDao=offline?{insight:c.dao.insight,uses:c.dao.uses,points:c.dao.points,base:c.dao.foundation,xp:Object.values(c.dao.library).reduce((sum,b)=>sum+b.xp,0),channels:Object.values(c.dao.channels).reduce((sum,n)=>sum+n,0)}:null;
  const wasHunting=j.farm.active || !!c.battle?.farming;
  const wasSweeping=['waiting','battle'].includes(c.phamGioi?.challenges?.sweep?.phase);
  let battles=0, pills=0, drops=0, spent=0n;
  function restVitals(part){
    const healEvery=c.body==='pham'?Math.floor(RULES.healMs*.75):RULES.healMs;
    const hpTime=c.healCarry+part,mpTime=j.mpCarry+part,s=stats(c),manaInterval=Math.max(800,Math.round(1250/(1+tradeBonus(c,'mana')*.01)));
    c.hp=Math.min(s.hp,c.hp+Math.floor(hpTime/healEvery));
    j.mp=Math.min(s.mana,j.mp+Math.floor(mpTime/manaInterval));
    c.healCarry=hpTime%healEvery;j.mpCarry=mpTime%manaInterval;
  }
  const hooks={advanceInfo,breakthrough,setTraining,stats};
  const snapshot=()=>({qi:BigInt(c.qi),stones:BigInt(c.stones),wins:c.wins,battle:c.battle,economy:c.phamGioi?.resources?.economy?economicFrame(c):null,source:c.battle?'combat':c.trades.mine?'gather':currentJob(c)?'craft':'settlement'});
  const journal=(before,t,elapsed=0,source=before.source,external=false)=>{recordProgress(c,{qiNet:String(BigInt(c.qi)-before.qi),stonesNet:String(BigInt(c.stones)-before.stones),wins:c.wins-before.wins,battles:Number(!!before.battle&&!c.battle),elapsed},t);if(before.economy)recordEconomicTransition(c,before.economy,{source,now:t,elapsedMs:elapsed});observeWorkflowProgress(c,t,{offline,external});};
  const automate=t=>{const before=snapshot();const result=runAutomation(c,t,offline,hooks);if(result.ran)journal(before,t,0,'automation');return result;};
  const production=t=>{const before=snapshot(),savedAt=c.lastAt;c.lastAt=t;try{if(c.phamGioi?.resources?.production?.enabled)quarantineWorkflowSamples(c,'Sản xuất độc lập đang bật',t);const result=runProductionGoals(c,t,{offline});if(result.ran)journal(before,t,0,'craft',true);return result;}finally{c.lastAt=savedAt}};
  const daoPlan=t=>{const before=snapshot(),savedAt=c.lastAt;c.lastAt=t;try{if(c.phamGioi?.resources?.daoPlanner?.enabled)quarantineWorkflowSamples(c,'Kế hoạch Tiên Đạo Các đang chạy',t);const result=runDaoPlan(c,t,{offline});if(result)journal(before,t,0,'systems',true);return result;}finally{c.lastAt=savedAt}};
  const masterAuto=t=>{const before=snapshot(),saved=c.lastAt;c.lastAt=t;try{const result=tickMasterAuto(c,t,offline);if(result?.attempts)journal(before,t,0,'automation',true);return result;}finally{c.lastAt=saved}};
  const sweep=t=>{const before=snapshot(),savedAt=c.lastAt;c.lastAt=t;try{if(['waiting','battle'].includes(c.phamGioi?.challenges?.sweep?.phase))quarantineWorkflowSamples(c,'Chuỗi thí luyện độc lập đang chạy',t);const started=runTowerSweep(c,t,offline);if(started)journal(before,t,0,'combat',true);return started;}finally{c.lastAt=savedAt}};
  // Legacy paid automation yields to the shared budget while the manager runs.
  // The player's stored switches are preserved for when they turn it off again.
  function managedTick(fn){
    if(!rewardsHeld(c)&&!c.masterOps?.auto.enabled&&!c.optimization.automation.enabled&&!c.phamGioi?.resources?.production?.enabled&&!c.phamGioi?.resources?.daoPlanner?.enabled)return fn();
    const auto=c.dao.auto,keys=['pages','meridian','foundation','calm','insight'],saved=Object.fromEntries(keys.map(k=>[k,auto[k]])),tradeEnabled=c.trades.auto.enabled;
    for(const k of keys)auto[k]=false;c.trades.auto.enabled=false;
    try{return fn();}finally{Object.assign(auto,saved);c.trades.auto.enabled=tradeEnabled;}
  }
  while(rest>0){
    const held=rewardsHeld(c);
    const t=now-rest,f=j.farm,autoAt=held?Infinity:nextAutomationAt(c,t,offline),
      productionAt=held?Infinity:nextProductionGoalAt(c,t,offline),
      daoAt=held?Infinity:nextDaoPlanAt(c,t,offline),
      sweepAt=held?Infinity:nextTowerSweepEvent(c,t,offline)??Infinity;
    setMasterClock(c,t);
    const masterAt=held?Infinity:nextMasterAuto(c,t);
    if(masterAt<=0){masterAuto(t);continue;}
    if(autoAt<=t){automate(t);continue;}
    if(productionAt<=t){production(t);continue;}
    if(daoAt<=t){daoPlan(t);continue;}
    if(sweepAt<=t){sweep(t);continue;}
    const nextDay=(Math.floor((t+DAY_OFFSET)/DAY_MS)+1)*DAY_MS-DAY_OFFSET;
    // AUTO pills share a wall-second boundary with trade poison/crafting so
    // one offline settlement and many online ticks consume the same stock.
    const pillBoundary=c.training&&c.cultivationPills?.auto.enabled?1000-t%1000:Infinity;
    let window=Math.min(rest,masterAt,nextModifierBoundary(c,t),nextOwnerBoundary(c),boundary(c,offline),expeditionLeft(c),autoAt-t,productionAt-t,daoAt-t,sweepAt-t,nextDay-t,pillBoundary,c.optimization.companionExpedition?.remaining||Infinity);let part;
    guardWorkflowSamples(c,t);const sliceBefore=snapshot();
    if(f.active&&f.policy?.minutes){const left=f.policy.minutes*60000-f.session.elapsed;if(left<=0){stopFarm(c,'Đủ thời lượng săn',t);if(c.battle?.farming)retreat(c,t);continue}window=Math.min(window,left)}
    if(c.battle?.model===2){
      const battle=c.battle, oldPills=battle.pills;
      const daoBound=battle.turnRules?(c.dao.study?.left??autoNext(c)):Infinity;
      part=Math.min(window,Math.max(0,nextBattleEvent(battle)-battle.elapsed),daoBound);
      gain+=cultivate(c,part,offline,t+part,false);
      battleSlice(c,part,t);
      c.dao.inspiration=Math.max(0,c.dao.inspiration-part);
      if(battle.turnRules)managedTick(()=>tickIdleDao(c,part,t+part));
      if(battle.farming&&!battle.paused)j.farm.session.elapsed+=part;
      if(offline) {
        pills+=battle.pills-oldPills;
        if(!c.battle) {
          battles++;
          drops+=j.lastFight.loot.count;
          if(j.lastFight.result==='loss')spent+=BigInt(j.lastFight.lost||0);
        }
      }
    }else if(c.battle){
      // Finish saved V0.1 battles with the original combat/RNG contract.
      part=Math.min(window,c.battle.left);gain+=cultivate(c,part,offline,t+part,false);
      c.battle.left-=part;
      if(!c.battle.left){
        const prior=BigInt(c.stones);
        round(c,t+part);
        if(c.battle)c.battle.left=RULES.roundMs;
        else if(offline){battles++;const delta=BigInt(c.stones)-prior;if(delta<0n)spent-=delta}
      }
    }else if(j.farm.active){
      // Accepted older Site saves can contain a farm and Dao study together.
      // Finish that saved study before launching the next encounter; do not
      // discard either activity or let the new entry guard block settlement.
      if(j.farm.wait<=0&&!c.dao.study){farmEncounter(c,t);continue}
      part=Math.min(window,j.farm.wait>0?j.farm.wait:Infinity,c.dao.study?.left??autoNext(c));
      gain+=cultivate(c,part,offline,t+part,false);
      j.farm.wait=Math.max(0,j.farm.wait-part);c.dao.inspiration=Math.max(0,c.dao.inspiration-part);j.farm.session.elapsed+=part;restVitals(part);
      managedTick(()=>tickIdleDao(c,part,t+part));
    }else{
      part=Math.min(window,c.dao.study?.left??autoNext(c));
      restVitals(part);
      if(!c.trades.mine && currentJob(c)?.mode!=='active')gain+=cultivate(c,part,offline,t+part,!c.dao.study);
      c.dao.inspiration=Math.max(0,c.dao.inspiration-part);
      managedTick(()=>tickIdleDao(c,part,t+part));
    }
    setMasterClock(c,t+part);
    tickSystems(c,part,t+part);
    tickCompanions(c,part);
    const tradeBefore=c.phamGioi?.resources?.economy?economicFrame(c):null;
    managedTick(()=>tickTrades(c,part,offline));
    if(tradeBefore)recordEconomicTransition(c,tradeBefore,{source:tradeBefore.mine?'gather':'craft',now:t+part});
    tickCompanionExpedition(c,part);
    settleTower(c,t+part);
    journal(sliceBefore,t+part,part);
    rest-=part;
  }
  ensureMissions(c,now);
  c.worldMs += ms;
  setMasterClock(c,now);
  if(!rewardsHeld(c)){
    masterAuto(now);
    automate(now);
    production(now);
    daoPlan(now);
  }
  settleTower(c,now);
  settleChallenges(c,now);
  if(!rewardsHeld(c))sweep(now);
  settleProgress(c,now);
  if(c.missions?.story)reconcileStory(c,now);
  observeWorkflowProgress(c,now,{offline});
  if (stats(c).age >= stats(c).life - 3 && !c.lifeWarning) {
    c.lifeWarning = true;
    log(c, 'system', 'Thọ nguyên sắp cạn. Đột phá đại cảnh giới để kéo dài tuổi thọ.', now);
  } else if (stats(c).age < stats(c).life - 3) {
    c.lifeWarning = false
  }
  if (offline && (reportSlice || elapsed >= RULES.offlineReportMs)) {
    const stones = BigInt(c.stones) - before;
    const loot = Object.keys(c.inventory).filter(id=>c.inventory[id]>(items[id]||0)).map(id=>'+'+(c.inventory[id]-(items[id]||0))+' '+(GOODS[id]?.name||id));
    if(j.serial>initialGear)loot.push('+'+(j.serial-initialGear)+' trang bị');
    gain+=BigInt(j.rewardQi)-startingBattleQi;
    if(!reportSlice)log(c, 'offline', 'Trở về sau ' + (elapsed < 60000?Math.floor(elapsed / 1000) + ' giây': Math.floor(elapsed / 60000) + ' phút') + ' · +' + qiN(gain) + ' tu vi.', now);
    const dao={insight:c.dao.insight-beforeDao.insight,uses:c.dao.uses-beforeDao.uses,points:c.dao.points-beforeDao.points,base:c.dao.foundation-beforeDao.base,xp:Object.values(c.dao.library).reduce((sum,b)=>sum+b.xp,0)-beforeDao.xp,channels:Object.values(c.dao.channels).reduce((sum,n)=>sum+n,0)-beforeDao.channels};
    return {dao,elapsed, ms, gain: String(gain), stones: String(stones), loot, wins:c.wins-startingWins,battles,pills,earned:String(BigInt(j.earned)-startingScore),spent:String(spent),drops,reason:wasHunting?j.farm.session.reason:wasSweeping?(c.phamGioi.challenges.sweep.reason||''):''}
  }
  return null
}
export function useItem(c,id,sell=false,now=Date.now()){
  if(sell)return sellStack(c,id,1,now);
  if(Object.hasOwn(CULTIVATION_PILL_BY_ID,id)){
    const grade=[0,1,2,3,4,5].find(g=>cultivationPillGradeCount(c,id,g)>0);
    if(grade===undefined)throw Error('Linh đan chưa có phẩm chất hợp lệ.');
    const revision=c.cultivationPills?.revision??0;
    const result=useCultivationPill(c,id,grade,{mode:'manual',transactionId:'bag-pill:'+now+':'+revision,expectedRevision:revision,now});
    if(!result.ok)throw Error(result.message);
    log(c,'cultivation','Đã dùng '+CULTIVATION_PILL_BY_ID[id].name+'.',now);
    return result;
  }
  return consume(c,id,now);
}
