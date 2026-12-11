import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {advance,createCharacter,stats} from '../dist/game/engine.js';
import {startFarm} from '../dist/game/combat.js';
import {readSave} from '../dist/game/storage.js';
import {BAG_TIERS,bagCapacity,bagQuote,enrollBag,expandBag,pendingLoot} from '../dist/game/bag-space.js';
import {BALANCE} from '../dist/game/adventure.js';
import {setCombatDifficulty} from '../dist/game/monster-profiles.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {bindAccount} from '../dist/scope.js';
Object.defineProperty(globalThis,'location',{value:{search:'?save=expansion'}});
bindAccount({site:'tu-tien-phi-thang',scope:'a'.repeat(64),legacy:true});
const t=Date.UTC(2026,11,11),start=performance.now();
let c=createCharacter({name:'Săn kéo dài',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'farm-stress'},t);
c.stage=9;c.realmLevel=migratedLevel(9);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.training=false;c.stones='100000000';
enrollBag(c,BALANCE.gearLimit);
for(let i=2;i<BAG_TIERS.length;i++){const quote=bagQuote(c,'tier');expandBag(c,'tier',quote.key);}
assert.equal(bagCapacity(c),2000);
setCombatDifficulty(c,'novice');
c.journey.farm.max=10000;c.journey.farm.rest=true;c.journey.farm.needPills=false;
startFarm(c,t);
for(let i=1;i<=96;i++){
 advance(c,t+i*300_000);
 c=readSave(JSON.parse(JSON.stringify(c)));
 assert.equal(c.lastAt,t+i*300_000);
}
const session=c.journey.farm.session;
assert.ok(session.battles>500);
assert.equal(c.journey.journal.total.wins,session.wins);
assert.equal(c.journey.journal.total.losses,session.losses);
console.log(JSON.stringify({virtualHours:8,realMs:Math.round(performance.now()-start),battles:session.battles,wins:session.wins,losses:session.losses,retreats:session.retreats,drops:session.drops,pending:pendingLoot(c).length,gear:c.journey.gear.length,reason:session.reason,stillHunting:c.journey.farm.active}));
