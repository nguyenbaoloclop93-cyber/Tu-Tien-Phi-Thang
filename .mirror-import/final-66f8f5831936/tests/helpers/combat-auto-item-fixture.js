import {combatEventCharacter,combatEventBattle,COMBAT_EVENT_TIME} from './combat-event-fixture.js';
import {readSave} from '../../dist/game/storage.js';
import {ensureOptimization} from '../../dist/game/optimization/state.js';
import {runAutomation} from '../../dist/game/optimization/automation.js';
import {advance} from '../../dist/game/engine.js';
import {consume} from '../../dist/game/combat.js';
import {stats} from '../../dist/game/stats.js';

export const AUTO_ITEM_TIME=COMBAT_EVENT_TIME;
export function autoItemFixture(action='AUTO-06',tag='scheduler-online',outside=false){
 const c=combatEventCharacter('r16-'+action+'-'+tag),b=outside?null:combatEventBattle(c),item=action==='AUTO-06'?'hpPill':'mpPill';
 c.inventory[item]=2;
 if(action==='AUTO-06'){c.hp=Math.floor((b?.p.s||stats(c)).hp*.25);if(b)b.p.hp=c.hp;}
 else {c.journey.mp=0;if(b)b.p.mp=0;}
 if(b){b.strategy.hp=0;b.strategy.mp=0;b.strategy.retreat=0;}
 const a=ensureOptimization(c,AUTO_ITEM_TIME).automation;a.enabled=true;a.offline=true;
 for(const row of Object.values(a.actions))row.enabled=false;
 a.actions[action].enabled=true;a.actions[action].options.item=item;a.actions[action].options.threshold=50;
 a.budget.reserveStones='0';a.budget.reservePercent=0;a.budget.protectBreakthrough=false;a.budget.itemLimit=999;
 return readSave(c);
}
export function autoItemCases(){
 const rows=[];
 for(const action of ['AUTO-06','AUTO-07'])for(const offline of [false,true])for(const owner of ['scheduler','engine']){
  const tag=owner+'-'+(offline?'offline':'online');
  rows.push({id:action+'-'+tag,action,offline,owner,create:()=>autoItemFixture(action,tag),run:c=>owner==='scheduler'?runAutomation(c,AUTO_ITEM_TIME,offline,{stats}):advance(c,AUTO_ITEM_TIME+1000,offline)});
 }
 rows.push({id:'nested-decision',create(){const c=autoItemFixture('AUTO-06','nested');c.optimization.automation.enabled=false;c.battle.strategy.hp=30;return readSave(c);},run:c=>advance(c,AUTO_ITEM_TIME+700)});
 rows.push({id:'manual-item',create:()=>autoItemFixture('AUTO-06','manual'),run:c=>consume(c,'hpPill',AUTO_ITEM_TIME)});
 rows.push({id:'outside-battle',create:()=>autoItemFixture('AUTO-06','outside',true),run:c=>runAutomation(c,AUTO_ITEM_TIME,false,{stats})});
 return rows;
}
