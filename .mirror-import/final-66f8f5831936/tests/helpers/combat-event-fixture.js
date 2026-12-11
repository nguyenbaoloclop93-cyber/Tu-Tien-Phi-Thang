import {createCharacter,advance} from '../../dist/game/engine.js';
import {stats} from '../../dist/game/stats.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {startBattle,consume} from '../../dist/game/combat.js';
import {performSkill} from '../../dist/game/site-master/skill-state.js';
import {performCompanion} from '../../dist/game/companions.js';
import {ENEMIES} from '../../dist/game/world.js';
import {readSave} from '../../dist/game/storage.js';

export const COMBAT_EVENT_TIME=Date.UTC(2026,11,11,10);
export function combatEventCharacter(seed='root-event-audit'){
 const c=createCharacter({name:'Kiểm chứng sự kiện trận',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed},COMBAT_EVENT_TIME);
 c.id='qa-combat-events-'+seed;c.training=false;c.stage=37;c.realmLevel=migratedLevel(c.stage);c.stones='100000000';c.inventory.scrollPage=10000;c.inventory.essence=10000;c.dao.insight=10000;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c;
}
export function learnCombatEventSkill(c,id,owner='character'){
 performSkill(c,owner,id,'learn','',COMBAT_EVENT_TIME);performSkill(c,owner,id,'equip','',COMBAT_EVENT_TIME);
}
export function combatEventBattle(c,{count=1,id='wolf',durable=true}={}){
 if(count>10)c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};
 if(['boss','hidden'].includes(ENEMIES[id].rank)){c.journey.area=ENEMIES[id].area;c.journey.visits[c.journey.area]=3;if(ENEMIES[id].rank==='hidden')c.journey.hidden[c.journey.area]=true;}
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;startBattle(c,id,COMBAT_EVENT_TIME,false,count);
 if(durable)for(const a of c.battle.squad?.map(u=>u.actor)||[c.battle.e]){a.s.hp=a.hp=1000000;a.s.atk=1;}
 return c.battle;
}
export function combatEventCases(){
 return [
  {id:'managed-owner-duel',run(){const c=combatEventCharacter('managed');performCompanion(c,'petUnlock','bt_ex_0',COMBAT_EVENT_TIME);learnCombatEventSkill(c,'v31.skill.character.01');learnCombatEventSkill(c,'v31.skill.beast.01','pet/bt_ex_0');combatEventBattle(c);advance(c,COMBAT_EVENT_TIME+5000);return readSave(c);}},
  {id:'domain-pulses',run(){const c=combatEventCharacter('domain');learnCombatEventSkill(c,'master.skill.character.008');combatEventBattle(c);advance(c,COMBAT_EVENT_TIME+5500);return readSave(c);}},
  {id:'summon-pulses',run(){const c=combatEventCharacter('summon');learnCombatEventSkill(c,'master.skill.character.009');combatEventBattle(c);advance(c,COMBAT_EVENT_TIME+5500);return readSave(c);}},
  {id:'manual-item-legacy-duel',run(){const c=combatEventCharacter('manual');c.inventory.hpPill=2;const b=combatEventBattle(c);b.p.hp=c.hp=Math.floor(b.p.s.hp*.6);consume(c,'hpPill',COMBAT_EVENT_TIME);advance(c,COMBAT_EVENT_TIME+3500);return readSave(c);}},
  {id:'support-reserve-boss-phase',run(){const c=combatEventCharacter('boss-squad'),enemy=Object.values(ENEMIES).find(e=>e.rank==='boss'&&e.phase==='heal');const b=combatEventBattle(c,{id:enemy.id,count:10});b.squad[0].actor.hp=400000;b.squad[1].role='healer';b.squad[1].actor.mp=b.squad[1].actor.s.mana=Math.max(20,b.squad[1].actor.s.mana);advance(c,COMBAT_EVENT_TIME+3500);return readSave(c);}},
  {id:'twenty-native-actors',run(){const c=combatEventCharacter('twenty');learnCombatEventSkill(c,'v31.skill.character.01');combatEventBattle(c,{count:20});advance(c,COMBAT_EVENT_TIME+5500);return readSave(c);}},
  {id:'real-victory-reward',run(){const c=combatEventCharacter('victory');learnCombatEventSkill(c,'v31.skill.character.01');combatEventBattle(c,{durable:false});advance(c,COMBAT_EVENT_TIME+3000);return readSave(c);}},
 ];
}
