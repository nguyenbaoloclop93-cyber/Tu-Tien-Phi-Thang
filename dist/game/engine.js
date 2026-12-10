import {breakthroughRules,spendGatePill,autoPermitted} from './breakthrough-rules.js';
import {cultivationTarget} from './realm-level.js';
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
import {newMissions,trackMission} from './missions.js';
import {sellStack} from './equipment.js';
import {GOODS} from './items.js';
import {AREAS} from './world.js';
export {startBattle,foeStats};
import {nextLevel,levelTitle} from './realm-level.js';
import {stats} from './stats.js';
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
  const cost=minor ? 0 : s.cost+(premium||d?.primary==='chaos'?chargeCost(c,premium+(d.primary==='chaos'?5:0)):0);
  const rules = breakthroughRules(c,premium,minGrade);
  return {
    ...rules,
    chance: minor ? 100 : rules.chance,
    minor, next,
    cost,
    need: cultivationTarget(c),
    final: !next,
    prepared:minor||mode!=='perfect'||d.perfectStage===c.stage,
    ready: (minor||mode!=='perfect'||d.perfectStage===c.stage)&&!!next && (!rules.required || rules.grade>0) && BigInt(c.qi) >= cultivationTarget(c) && BigInt(c.stones) >= BigInt(cost)
  }
}
function syncBattleBreakthrough(c){
  if(c.battle?.model===2){
    c.battle.p.s=stats(c);
    c.battle.p.hp=c.hp;
    c.battle.p.mp=c.journey.mp;
    if(c.battle.daoCombat)c.battle.daoCombat.enabled=c.stage>=5;
  }
}
export function breakthrough(c, now = Date.now(), minGrade = 1) {
  const a = advanceInfo(c,minGrade);
  if (!a.prepared)throw Error('Hoàn tất một phiên ngộ đạo ở cảnh giới này để chuẩn bị đột phá hoàn mỹ.');
  if (!a.ready)throw Error('Chưa đủ điều kiện đột phá.');
  if (a.minor) {
    const before = stats(c);
    Object.assign(c, a.next);
    const after = stats(c);
    c.hp = Math.min(after.hp, c.hp + after.hp - before.hp);
    c.journey.mp = Math.min(after.mana, c.journey.mp + after.mana - before.mana);
    c.qi = String(BigInt(c.qi) - a.need);
    c.failures = 0;
    syncBattleBreakthrough(c);
    log(c, 'cultivation', levelTitle(c), now);
    return true;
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
    c.journey.mp=stats(c).mana;
    c.qi = String(BigInt(c.qi) - a.need);
    c.failures = 0;
    c.hp = stats(c).hp;
    syncBattleBreakthrough(c);
    trackMission(c, 'breakthrough', 1, now);
    log(c, 'breakthrough', 'Đột phá thành công · ' + levelTitle(c), now);
    return true
  }
  const keep = a.need * BigInt(Math.round((1 - a.loss) * 100)) / 100n;
  const excess = BigInt(c.qi) > a.need ? BigInt(c.qi) - a.need : 0n;
  c.qi = String(keep + excess);
  c.failures++;
  if(c.stage>=5)c.dao.demons=Math.min(100,c.dao.demons+2);
  log(c, 'breakthrough', 'Đột phá thất bại. Bảo hiểm tăng 2 điểm %, tối đa 20. ', now);
  return false;
}
export function setTraining(c, now) {
  c.training = !c.training;
  log(c, 'cultivation', c.training?'Đã bật tu luyện.': 'Tạm dừng tu luyện.', now)
}
function cultivationMultiplier(seed, second) {
  const hash = seedNumber(seed + '/' + second);
  const mixed = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  return ((mixed ^ (mixed >>> 13)) >>> 0) < 0.1 * 4294967296 ? 2 : 1;
}
function cultivate(c, ms, offline, now, allowBreak = true) {
  if (!c.training || !ms)return 0n;
  let gain = 0n, baseRate = 0;
  // The seed and wall-clock second also reproduce a partial second after reload.
  while (ms > 0) {
    const target = cultivationTarget(c);
    const curQi = BigInt(c.qi);
    const minGrade = c.breakPlan?.minGrade ?? 1;
    const info = allowBreak && c.autoBreak ? advanceInfo(c, minGrade) : null;
    const canAuto = !!(info && autoPermitted(c, info));
    if (curQi >= target && canAuto) {
      const attempt = now - ms;
      if (c.autoRetryAt > attempt) {
        let wait = Math.min(ms, c.autoRetryAt - attempt);
        while (wait > 0) {
          if (!baseRate)baseRate = Math.max(1, Math.round(stats(c).rate * (offline ? RULES.offlineEfficiency : 1) * 1000));
          const start = now - ms;
          const scale = BigInt(baseRate * cultivationMultiplier(c.seed, Math.floor(start / 1000)));
          const part = Math.min(wait, 1000 - start % 1000);
          const raw = BigInt(part) * scale + BigInt(c.carry);
          const got = raw / 1000n;
          c.carry = Number(raw % 1000n);
          c.qi = String(BigInt(c.qi) + got);
          gain += got;
          ms -= part;
          wait -= part;
        }
        if (ms <= 0) break;
      }
      if (breakthrough(c, now - ms, minGrade)) delete c.autoRetryAt;
      else c.autoRetryAt = now - ms + 1000;
      baseRate = 0;
      continue;
    }
    if (!baseRate)baseRate = Math.max(1, Math.round(stats(c).rate * (offline ? RULES.offlineEfficiency : 1) * 1000));
    const start = now - ms;
    const scale = BigInt(baseRate * cultivationMultiplier(c.seed, Math.floor(start / 1000)));
    const carry = BigInt(c.carry);
    let part = Math.min(ms, 1000 - start % 1000);
    if (curQi < target && canAuto) {
      const left = target - curQi;
      const untilCap = Number((left * 1000n - carry + scale - 1n) / scale);
      part = Math.min(part, Math.max(1, untilCap));
    }
    const raw = BigInt(part) * scale + carry;
    const got = raw / 1000n;
    c.carry = Number(raw % 1000n);
    c.qi = String(curQi + got);
    gain += got;
    ms -= part;
  }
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
export function advance(c, now = Date.now(), offline = false, reportSlice = false) {
  now = Math.trunc(now);
  if (now < c.lastAt) {
    if (!c.clockWarn) {
      log(c, 'system', 'Đồng hồ đang lùi. Tiến trình sẽ tiếp tục từ mốc đã lưu.', now);
      c.clockWarn = true
    }
    return null
  }
  const elapsed = now - c.lastAt;
  if (!elapsed)return null;
  const ms = offline?Math.min(elapsed, difficulty(c).hours * 3600000): elapsed;
  const before = BigInt(c.stones);
  const items = {...c.inventory};
  c.lastAt = now;
  c.clockWarn = false;
  if (elapsed > RULES.clockJumpMs && offline)log(c, 'system', 'Khoảng vắng mặt dài. Đã áp dụng giới hạn ngoại tuyến.', now);
  let rest=ms,gain=0n;
  const j=c.journey, startingWins=c.wins, startingScore=BigInt(j.earned), startingBattleQi=BigInt(j.rewardQi), initialGear=j.serial;
  const beforeDao=offline?{insight:c.dao.insight,uses:c.dao.uses,points:c.dao.points,base:c.dao.foundation,xp:Object.values(c.dao.library).reduce((sum,b)=>sum+b.xp,0),channels:Object.values(c.dao.channels).reduce((sum,n)=>sum+n,0)}:null;
  const wasHunting=j.farm.active || !!c.battle?.farming;
  let battles=0, pills=0, drops=0, spent=0n;
  function restVitals(part){
    const healEvery=c.body==='pham'?Math.floor(RULES.healMs*.75):RULES.healMs;
    const hpTime=c.healCarry+part,mpTime=j.mpCarry+part,s=stats(c),manaInterval=Math.max(800,Math.round(1250/(1+tradeBonus(c,'mana')*.01)));
    c.hp=Math.min(s.hp,c.hp+Math.floor(hpTime/healEvery));
    j.mp=Math.min(s.mana,j.mp+Math.floor(mpTime/manaInterval));
    c.healCarry=hpTime%healEvery;j.mpCarry=mpTime%manaInterval;
  }
  while(rest>0){
    const t=now-rest,f=j.farm;let window=Math.min(rest,boundary(c,offline),expeditionLeft(c));let part;
    if(f.active&&f.policy?.minutes){const left=f.policy.minutes*60000-f.session.elapsed;if(left<=0){stopFarm(c,'Đủ thời lượng săn',t);if(c.battle?.farming)retreat(c,t);continue}window=Math.min(window,left)}
    if(c.battle?.model===2){
      const battle=c.battle, oldPills=battle.pills;
      const daoBound=battle.turnRules?(c.dao.study?.left??autoNext(c)):Infinity;
      part=Math.min(window,Math.max(0,nextBattleEvent(battle)-battle.elapsed),daoBound);
      gain+=cultivate(c,part,offline,t+part,true);
      battleSlice(c,part,t);
      c.dao.inspiration=Math.max(0,c.dao.inspiration-part);
      if(battle.turnRules)tickIdleDao(c,part,t+part);
      if(battle.farming)j.farm.session.elapsed+=part;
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
      part=Math.min(window,c.battle.left);gain+=cultivate(c,part,offline,t+part,true);
      c.battle.left-=part;
      if(!c.battle.left){
        const prior=BigInt(c.stones);
        round(c,t+part);
        if(c.battle)c.battle.left=RULES.roundMs;
        else if(offline){battles++;const delta=BigInt(c.stones)-prior;if(delta<0n)spent-=delta}
      }
    }else if(j.farm.active){
      if(j.farm.wait<=0){farmEncounter(c,t);continue}
      part=Math.min(window,j.farm.wait,c.dao.study?.left??autoNext(c));
      gain+=cultivate(c,part,offline,t+part,true);
      j.farm.wait-=part;c.dao.inspiration=Math.max(0,c.dao.inspiration-part);j.farm.session.elapsed+=part;restVitals(part);
      tickIdleDao(c,part,t+part);
    }else{
      part=Math.min(window,c.dao.study?.left??autoNext(c));
      restVitals(part);
      gain+=cultivate(c,part,offline,t+part,true);
      c.dao.inspiration=Math.max(0,c.dao.inspiration-part);
      tickIdleDao(c,part,t+part);
    }
    tickSystems(c,part,t+part);
    tickCompanions(c,part);
    tickTrades(c,part,offline);
    rest-=part;
  }
  if(c.training&&c.missions){
   const secDelta=Math.floor((c.worldMs+ms)/1000)-Math.floor(c.worldMs/1000);
   if(secDelta>0)trackMission(c,'cultSec',secDelta,now);
  }
  c.worldMs += ms;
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
    log(c, 'offline', 'Trở về sau ' + (elapsed < 60000?Math.floor(elapsed / 1000) + ' giây': Math.floor(elapsed / 60000) + ' phút') + ' · +' + qiN(gain) + ' tu vi.', now);
    const dao={insight:c.dao.insight-beforeDao.insight,uses:c.dao.uses-beforeDao.uses,points:c.dao.points-beforeDao.points,base:c.dao.foundation-beforeDao.base,xp:Object.values(c.dao.library).reduce((sum,b)=>sum+b.xp,0)-beforeDao.xp,channels:Object.values(c.dao.channels).reduce((sum,n)=>sum+n,0)-beforeDao.channels};
    return {dao,elapsed, ms, gain: String(gain), stones: String(stones), loot, wins:c.wins-startingWins,battles,pills,earned:String(BigInt(j.earned)-startingScore),spent:String(spent),drops,reason:wasHunting?j.farm.session.reason:''}
  }
  return null
}
export function useItem(c,id,sell=false,now=Date.now()){
  if(sell)return sellStack(c,id,1,now);
  return consume(c,id,now);
}
