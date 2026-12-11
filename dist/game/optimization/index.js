export * from './catalog.js';
export * from './state.js';
export * from './budget.js';
export * from './automation.js';
export * from './domicile.js';
export * from './events.js';
export * from './tower.js';
import {automationView} from './automation.js';
import {domicileView} from './domicile.js';
import {dailyEncounterView} from './events.js';
import {towerView} from './tower.js';
import {journalView} from './state.js';
export function optimizationView(c,now=c.lastAt){
 return {automation:automationView(c,now),domicile:domicileView(c,now),journal:journalView(c,now),encounters:dailyEncounterView(c,now),tower:towerView(c,now)};
}

export {startCompanionExpedition,claimCompanionExpedition,companionExpeditionView} from './adapter.js';
