// One elapsed gameplay hour per region and difficulty, using ordinary starting
// equipment, actual drops, consumables, death penalties and merchant prices.
import {createCharacter,advance,advanceInfo,stats} from '../dist/game/engine.js';
import {startFarm} from '../dist/game/combat.js';
import {AREAS} from '../dist/game/world.js';
import {DIFFICULTIES} from '../dist/game/data.js';
import {huntDefaults} from '../dist/game/hunt.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {quote} from '../dist/game/trades/market.js';
import {readSave} from '../dist/game/storage.js';
import assert from 'node:assert/strict';
const runs=[];
for(const a of Object.values(AREAS))for(const difficulty of Object.keys(DIFFICULTIES)){
 const t=1740000000000,c=createCharacter({name:'Kiểm thử',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty,seed:'income-'+a.id},t);
 c.stage=stageForLevel(a.realm,a.realm?60:0);c.realmLevel=a.realm?60:0;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area=a.id;c.training=false;
 const f=c.journey.farm;f.policy={...huntDefaults,mode:'safe',minHp:55};f.max=10000;
 startFarm(c,t);advance(c,t+3600000,true);readSave(c);
 const info=advanceInfo(c),q=info.id?quote(c,'thanhVan',info.id):null;
 assert.ok(BigInt(c.stones)>=0n&&f.session.battles===f.session.losses+f.session.wins+f.session.retreats);
 runs.push({area:a.id,difficulty,battles:f.session.battles,wins:f.session.wins,gross:f.session.stones,loss:f.session.spent,pills:f.session.pills,retailPillValue:f.session.pillValue||0,stop:f.session.reason,gatePill:info.id||null,gatePrice:q?.cost??null,affordable:q?Math.floor(Number(c.stones)/q.cost):null});
}
console.log(JSON.stringify(runs));
