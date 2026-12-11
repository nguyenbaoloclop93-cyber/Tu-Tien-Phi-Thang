import {achievedValue, achievements} from '../game/adventure.js';
import {breakthroughPhase} from '../game/breakthrough-receipts.js';
import {codexSummary} from '../game/codex.js';
import {advanceInfo,breakthroughBusy} from '../game/engine.js';
import {
  DAILY_CHESTS, DAILY_MISSIONS, EXTRA_ACHIEVEMENTS, MAIN_QUESTS, WEEKLY_CHESTS,
  WEEKLY_MISSIONS, ensureMissions, missionCycleSchedule
} from '../game/missions.js';
import {canManageDomicile,domicileHarvestInfo} from '../game/optimization/domicile.js';
import {peaceful} from '../game/optimization/resources.js';
import {fieldHarvestInfo} from '../game/trades/land.js';
import {currentJob, queueClaimReason} from '../game/trades/production.js';
import {TROPHIES} from '../game/trades/catalog.js';

export const READY_ACTION_PREF = 'ready-action-dots';

export function canHarvestDomicile(c, harvest = domicileHarvestInfo(c)) {
  return harvest.ready && canManageDomicile(c) && (c.inventory[harvest.item] || 0) + harvest.quantity <= 999999999;
}

export function canClaimExpedition(c, expedition = c.optimization?.companionExpedition) {
  if (expedition?.remaining !== 0 || !peaceful(c) || !c.companions.pets[expedition.id]) return false;
  const {item = 'beastCore', quantity = 3} = expedition.development || {};
  return (c.inventory[item] || 0) + quantity <= 999999999;
}

// Calculate from the committed character. Only the disposable mission and
// codex records may be normalized by their existing read helpers.
export function readyActions(c, {readyActionDots = true, readonly, writerStatus} = {}) {
  const routes = new Map(), controls = new Map();
  if (!readyActionDots || !c || readonly || writerStatus?.mine === false) return {routes, controls};

  const add = (route, description, ...commands) => {
    if (!routes.has(route)) routes.set(route, new Set());
    routes.get(route).add(description);
    for (const command of commands) controls.set(command, description);
  };

  const quote = advanceInfo(c, c.dao.breakthroughs?.prepared?.minGrade ?? 1);
  const phase = breakthroughPhase(c, quote);
  const idle = !c.battle && !c.journey.farm.active && !c.dao.study &&
    !c.trades.mine && currentJob(c)?.mode !== 'active';
  if (phase.phase === 'stabilize') {
    add('cultivate', 'Có kết quả đột phá cần ổn định', 'breakStabilize');
  } else if (!breakthroughBusy(c) && quote.ready) {
    add('cultivate', 'Đủ điều kiện đột phá', phase.phase === 'attempt' ? 'breakAttempt' : 'break');
  } else if (idle && quote.ascent.available && !quote.ascent.done &&
    (quote.ascent.ready || c.dao.ascension?.active?.realm === quote.ascent.realm)) {
    add('cultivate', 'Có thể thực hiện đại khảo nghiệm', 'ascStart', 'ascChoice');
  }

  const projection = {...c, codex: structuredClone(c.codex), missions: structuredClone(c.missions)};
  const summary = codexSummary(projection);
  for (const [id, category] of Object.entries(summary.cats)) {
    if (category.unclaimed || category.milestones.some(goal => category.seen >= goal && !category.milestonesClaimed[goal])) {
      add('codex', 'Có thưởng Đồ Giám', 'codexTab:codex', 'codexCat:' + id, 'codex:claim:' + id, 'codex:milestone:' + id);
    }
  }
  if (summary.claimableEntries) controls.set('codex:claimAll:all', 'Có thể nhận thưởng Đồ Giám');

  const missions = ensureMissions(projection, c.lastAt);
  const cycles = missionCycleSchedule(missions);
  for (const [scope, tasks, chests] of [['daily', DAILY_MISSIONS, DAILY_CHESTS], ['weekly', WEEKLY_MISSIONS, WEEKLY_CHESTS]]) {
    if (!cycles[scope].current) continue;
    const bucket = missions[scope];
    for (const task of tasks) {
      if (!bucket.claimed[task.id] && (bucket.progress[task.event] || 0) >= task.goal) {
        add('codex', 'Có thưởng nhiệm vụ ngày hoặc tuần', 'codexTab:daily', 'mission:' + scope + ':' + task.id);
      }
    }
    for (const chest of chests) {
      if (!bucket.chests[chest.need] && bucket.activity >= chest.need) {
        add('codex', 'Có rương năng động', 'codexTab:daily', 'mission:chest:' + scope + ':' + chest.need);
      }
    }
  }
  for (const quest of MAIN_QUESTS) {
    if (!missions.main.claimed[quest.id] && quest.check(projection)) {
      add('codex', 'Có thưởng chính tuyến', 'codexTab:main', 'mission:main:' + quest.id);
    }
  }
  for (const achievement of EXTRA_ACHIEVEMENTS) {
    if (!missions.extra.claimed[achievement.id] && achievement.val(projection) >= achievement.goal) {
      add('codex', 'Có thưởng thành tựu mở rộng', 'codexTab:main', 'mission:extra:' + achievement.id);
    }
  }
  for (const achievement of achievements) {
    if (!c.journey.claimed.includes(achievement.id) && achievedValue(c, achievement.key) >= achievement.goal) {
      add('achievements', 'Có thưởng thành tựu', 'claim:' + achievement.id);
    }
  }
  for (const trophy of TROPHIES) {
    if (!c.trades.claimed[trophy.id] && (c.trades.counts[trophy.counter] || 0) >= trophy.target) {
      add('achievements', 'Có thưởng thành tựu Bách Nghệ', 'trade:trophy:' + trophy.id);
    }
  }
  for (const job of c.trades.queue) {
    if (!queueClaimReason(c, job)) {
      add('professions', 'Có mẻ đã xong', 'tab:craft', 'trade:queueAction:' + job.id + ':claim');
    }
  }
  for (const [index] of c.trades.field.entries()) {
    if (fieldHarvestInfo(c, index).ready) {
      add('professions', 'Có cây đã chín', 'tab:garden', 'trade:field:' + index + ':harvest');
    }
  }

  if (canHarvestDomicile(c)) {
    add('domicile', 'Có thể thu hoạch linh điền', 'o:harvest');
  }
  if (canClaimExpedition(c)) {
    add('automation', 'Linh thú đã trở về', 'o:expeditionClaim');
  }
  return {routes, controls};
}

// These are the four routes exposed as dedicated mobile buttons.
export const MOBILE_PRIMARY_ROUTES = ['cultivate', 'combat', 'world', 'professions'];
const commandSelectors = ['break', 'asc', 'claim:', 'codex:', 'codexTab:', 'codexCat:', 'mission:', 'o:harvest', 'o:expeditionClaim'];
const selector = [
  'button[data-ready-route]', 'button[data-ttab]', 'button[data-ready-control]',
  ...commandSelectors.map(prefix => `button[data-act^="${prefix}"]`)
].join(',');
export function markReadyActions(root, {routes, controls}) {
  const moreReady = [...routes.keys()].some(route => !MOBILE_PRIMARY_ROUTES.includes(route));
  for (const button of root.querySelectorAll(selector)) {
    const {readyRoute, readyControl, act, ttab} = button.dataset;
    const command = readyControl ?? ttab ?? act;
    let description;
    if (!button.disabled && button.getAttribute('aria-disabled') !== 'true') {
      if (readyRoute === 'more') {
        if (moreReady) description = 'Có thao tác sẵn sàng trong menu';
      } else if (readyRoute) {
        description = [...(routes.get(readyRoute) || [])].join('. ');
      } else if (command) {
        const parts = command.split(':');
        const group = parts[0] === 'codex' ? parts.slice(0, 3).join(':') : parts[0];
        description = controls.get(command) ?? controls.get(group);
      }
    }
    const marked = button.hasAttribute('data-action-ready');
    if (description) {
      if (button.getAttribute('aria-description') !== description) button.setAttribute('aria-description', description);
      if (!marked) button.setAttribute('data-action-ready', '');
    } else if (marked) {
      button.removeAttribute('data-action-ready');
      button.removeAttribute('aria-description');
    }
  }
}
