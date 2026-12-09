import {REALMS, PHASES, STAGES} from './data.js';

export const REALM_PHASES = [...PHASES, 'Đỉnh phong', 'Chí tôn'];

// Keep the four existing unlock IDs per realm for items, maps and saved encounters.
export function stageForLevel(realm, level) {
  if (!realm) return 0;
  return 1 + (realm - 1) * 4 + Math.min(3, Math.floor((level - 1) / 10));
}

// Unlock IDs stay integral. The final legacy anchor is level 60 of Độ Kiếp.
export function statPosition(stage, level) {
  const realm = STAGES[stage].realm;
  if (!realm || !level || stageForLevel(realm, level) !== stage) return stage;
  const first = stageForLevel(realm, 1);
  if (realm === REALMS.length - 1 && level >= 21) return first + 2 + (level - 21) / 39;
  return first + (level <= 31 ? (level - 1) / 10 : 3 + (level - 31) / 30);
}

export function referenceRate(position) {
  const lower = Math.floor(position), fraction = position - lower;
  const rate = STAGES[lower].baseRate;
  return fraction ? rate * (STAGES[lower + 1].baseRate / rate) ** fraction : rate;
}

export function migratedLevel(stage) {
  if (stage === 0) return 0;
  if (stage === STAGES.length - 1) return 60;
  return 1 + ((stage - 1) % 4) * 10;
}

export function levelTitle(c) {
  const realm = STAGES[c.stage].realm;
  if (!realm) return REALMS[0];
  const level = c.realmLevel;
  return REALMS[realm] + ' · ' + REALM_PHASES[Math.floor((level - 1) / 10)] + ' · Cấp ' + (1 + (level - 1) % 10);
}

export function nextLevel(c) {
  const realm = STAGES[c.stage].realm;
  if (realm === REALMS.length - 1 && c.realmLevel === 60) return null;
  const enter = !realm || c.realmLevel === 60;
  const realmLevel = enter ? 1 : c.realmLevel + 1;
  return {stage: stageForLevel(realm + Number(enter), realmLevel), realmLevel};
}

export const REALM_HOURS = [0,2,6,18,48,96,168,288,480,720,1080];
const shares = [.09,.12,.15,.18,.21,.25];
const costs = REALM_HOURS.map((hours, realm) => Array.from({length:60}, (_, index) => {
  if (!realm) return STAGES[0].target;
  const phase = Math.floor(index / 10);
  const weights = Array.from({length:10}, (_, j) => (1 + .045*j) * (j === 9 ? (phase === 5 ? 1.8 : 1.5) : 1));
  const stage = STAGES[stageForLevel(realm,index+1)];
  const seconds = hours * 3600 * shares[phase] * weights[index%10] / weights.reduce((a,b)=>a+b,0);
  // Reference income includes the existing 10% double-yield roll.
  const target = BigInt(Math.round(seconds * Math.max(stage.baseRate, referenceRate(statPosition(stageForLevel(realm,index+1),index+1))) * 1100 * 1.171));
  return target > stage.target ? target : stage.target;
}));

export function cultivationTarget(c) {
  return c.stage ? costs[STAGES[c.stage].realm][c.realmLevel-1] : STAGES[0].target;
}

// Information only: ignores pills, trials, odds and other required materials.
export function potentialLevelsByQi(c) {
  let budget=BigInt(c.qi),steps=0;
  const state={stage:c.stage,realmLevel:c.realmLevel};
  while (steps<600) {
    const next=nextLevel(state);
    if(!next)break;
    const need=cultivationTarget(state);
    if (budget<need)break;
    budget-=need;
    Object.assign(state,next);
    steps++;
  }
  return steps;
}
