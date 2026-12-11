import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import * as missions from '../dist/game/missions.js';
import {codexView} from '../dist/ui/codex-views.js';
import {startGather} from '../dist/game/trades/land.js';
import {HERBS} from '../dist/game/trades/catalog.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob} from '../dist/game/trades/production.js';
import {settleSlot} from '../dist/game/settle.js';

const T=Date.UTC(2026,11,10,10),DAY=86400000;
function make(at=T){return createCharacter({name:'Mission calendar QA',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'mission-clock'},at);}
function utcDay(at){return new Date(at).toISOString().slice(0,10);}
function utcWeek(at){const d=new Date(at);d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()+4-(d.getUTCDay()||7));return d.getUTCFullYear()+'-W'+String(Math.ceil(((d-Date.UTC(d.getUTCFullYear(),0,1))/DAY+1)/7)).padStart(2,'0');}
function oldSave(at=T){const c=make(at);delete c.missions.clock;c.missions.day=utcDay(at);c.missions.week=utcWeek(at);return c;}
function credited(c){return {day:c.missions.day,week:c.missions.week,daily:c.missions.daily,weekly:c.missions.weekly,clock:c.missions.clock};}
function claimFixture(c){c.missions.daily={progress:{wins:3,forge:2},claimed:{d_fight:true},chests:{25:true},activity:25};c.missions.weekly={progress:{wins:25,forge:15},claimed:{w_wins:true},chests:{60:true},activity:60};c.missions.main.claimed.mq_1=true;c.missions.extra.claimed.xa_wins2500=true;}
function craftReady(c){c.stage=9;c.realmLevel=migratedLevel(9);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.stones='100000';learnJob(c,'smith');const r=RECIPES.forge_kiemTruc;for(const [id,n] of Object.entries(r.input))give(c,id,n*3);obtain(c,r.id);learn(c,r.id);return r;}

test('missions use UTC+7 midnight and ISO Monday boundaries across year transitions',()=>{
 assert.equal(missions.dayKey(Date.UTC(2026,11,10,16,59,59,999)),'2026-12-10');
 assert.equal(missions.dayKey(Date.UTC(2026,11,10,17)),'2026-12-11');
 assert.equal(missions.weekKey(Date.UTC(2026,11,13,16,59,59,999)),'2026-W50');
 assert.equal(missions.weekKey(Date.UTC(2026,11,13,17)),'2026-W51');
 assert.equal(missions.weekKey(Date.UTC(2026,11,31,17)),'2026-W53');
 assert.equal(missions.weekKey(Date.UTC(2027,0,3,17)),'2027-W01');
});

test('opening every codex tab is pure even when wall clock is days beyond saved lastAt',()=>{
 const c=oldSave(T);claimFixture(c);c.codex.seen={};c.unknownMissionTest={retained:true};const before=structuredClone(c);
 const savedNow=Date.now;Date.now=()=>T+9*DAY;
 try{for(const codexTab of ['daily','main','codex']){const html=codexView(c,{codexTab});assert.equal(typeof html,'string');assert(!/NaN|undefined/.test(html));assert.deepEqual(c,before,codexTab);}}
 finally{Date.now=savedNow;}
});

test('UTC adoption retains already earned daily, weekly, chest and permanent claims without replay',()=>{
 const at=Date.UTC(2026,11,13,18),c=oldSave(at);claimFixture(c);const prior=structuredClone(c.missions),money=c.stones,bag=structuredClone(c.inventory);
 missions.ensureMissions(c,at);
 assert.equal(c.missions.day,'2026-12-14');assert.equal(c.missions.week,'2026-W51');
 for(const key of ['daily','weekly','main','extra'])assert.deepEqual(c.missions[key],prior[key],key);
 assert.throws(()=>missions.claimDailyMission(c,'d_fight',at));assert.throws(()=>missions.claimWeeklyMission(c,'w_wins',at));assert.throws(()=>missions.claimActivityChest(c,'daily',25,at));assert.throws(()=>missions.claimActivityChest(c,'weekly',60,at));
 assert.equal(c.stones,money);assert.deepEqual(c.inventory,bag);assert.equal(c.lastAt,at);readSave(c);
});

test('monotonic mission clock cannot restore a completed prior period on a backward event',()=>{
 const c=make(T);missions.trackMission(c,'wins',3,T);missions.claimDailyMission(c,'d_fight',T);
 missions.ensureMissions(c,T+DAY);missions.trackMission(c,'wins',3,T+DAY);missions.claimDailyMission(c,'d_fight',T+DAY);
 const before=structuredClone(c.missions);missions.ensureMissions(c,T);assert.deepEqual(c.missions,before);
 const money=c.stones;assert.throws(()=>missions.claimDailyMission(c,'d_fight',T));assert.equal(c.stones,money);
});

test('one offline span and sixty one-second advances assign only actual new-day cultivation to today',()=>{
 const at=Date.UTC(2026,11,10,16,59,30),a=make(at),b=structuredClone(a);
 advance(a,at+60000,true);for(let i=1;i<=60;i++)advance(b,at+i*1000,true);
 assert.equal(a.missions.daily.progress.cultSec,30);assert.deepEqual(credited(a),credited(b));
 assert.equal(a.qi,b.qi);assert.equal(a.rng,b.rng);assert.equal(a.lastAt,at+60000);readSave(a);readSave(b);
});

test('the interval immediately before Monday is not credited into the new week',()=>{
 const at=Date.UTC(2026,11,13,16,59,30),a=make(at),b=structuredClone(a);
 advance(a,at+60000,true);for(let i=1;i<=60;i++)advance(b,at+i*1000,true);
 assert.equal(a.missions.week,'2026-W51');assert.equal(a.missions.weekly.progress.cultSec,30);assert.deepEqual(credited(a),credited(b));readSave(a);
});

test('mining and active crafting do not count as cultivation, while passive crafting still does',()=>{
 for(const mode of ['mine','active','auto']){
  const c=make();if(mode==='mine')startGather(c,HERBS[0].id);else{const r=craftReady(c);enqueueJob(c,r.id,1,mode);}
  const qi=c.qi;advance(c,T+2000,true);
  assert.equal(c.missions.daily.progress.cultSec||0,mode==='auto'?2:0,mode);assert.equal(c.qi===qi,mode!=='auto',mode);readSave(c);
 }
});

test('subsecond cultivation carry survives save reload and a training pause without crediting idle time',()=>{
 const c=make();advance(c,T+400,true);c.training=false;advance(c,T+9400,true);c.training=true;
 const loaded=readSave(JSON.parse(JSON.stringify(c)));advance(loaded,T+10000,true);
 assert.equal(loaded.missions.daily.progress.cultSec,1);assert.equal(loaded.missions.weekly.progress.cultSec,1);assert.equal(loaded.missions.clock.dailyCarryMs,0);assert.equal(loaded.missions.clock.weeklyCarryMs,0);readSave(loaded);
});

test('fractional cultivation is partition invariant at midnight with independent daily and weekly carries',()=>{
 const at=Date.UTC(2026,11,10,16,59,59,250),a=make(at),b=structuredClone(a);
 advance(a,at+1750,true);for(const delta of [1,16,217,566,750,999,1201,1750])advance(b,at+delta,true);
 assert.deepEqual(credited(a),credited(b));assert.equal(a.missions.daily.progress.cultSec,1);assert.equal(a.missions.clock.dailyCarryMs,0);
 assert.equal(a.missions.weekly.progress.cultSec,1);assert.equal(a.missions.clock.weeklyCarryMs,750);assert.equal(a.qi,b.qi);readSave(a);
});

test('exact midnight enters an empty day while the preceding second remains in its still-open week',()=>{
 const at=Date.UTC(2026,11,10,16,59,59),c=make(at);advance(c,at+1000,true);
 assert.equal(c.missions.day,'2026-12-11');assert.deepEqual(c.missions.daily.progress,{});assert.equal(c.missions.weekly.progress.cultSec,1);
 assert.equal(c.missions.clock.at,at+1000);assert.equal(c.missions.clock.dailyCarryMs,0);readSave(c);
});

test('daily and weekly fractional carry both reset at the exact Monday boundary',()=>{
 const at=Date.UTC(2026,11,13,16,59,59,800),c=make(at);advance(c,at+100,true);assert.equal(c.missions.clock.weeklyCarryMs,100);
 advance(c,at+200,true);assert.deepEqual(c.missions.daily.progress,{});assert.deepEqual(c.missions.weekly.progress,{});
 assert.equal(c.missions.clock.dailyCarryMs,0);assert.equal(c.missions.clock.weeklyCarryMs,0);
 advance(c,at+1200,true);assert.equal(c.missions.daily.progress.cultSec,1);assert.equal(c.missions.weekly.progress.cultSec,1);readSave(c);
});

test('cultivation cursor prevents the same or overlapping elapsed interval being credited twice',()=>{
 const c=make();missions.trackCultivationMission(c,T,T+1500);const once=structuredClone(c.missions);
 missions.trackCultivationMission(c,T,T+1500);assert.deepEqual(c.missions,once);
 missions.trackCultivationMission(c,T+1000,T+2000);assert.equal(c.missions.daily.progress.cultSec,2);assert.equal(c.missions.clock.dailyCarryMs,0);
 const twice=structuredClone(c.missions);missions.trackCultivationMission(c,T,T+1000);assert.deepEqual(c.missions,twice);readSave(c);
});

test('legacy unclaimed eligible reward remains claimable exactly once after migration with unchanged payout',()=>{
 const at=Date.UTC(2026,11,10,18),c=oldSave(at);c.missions.daily.progress.wins=3;
 const before=BigInt(c.stones),rng=c.rng;missions.claimDailyMission(c,'d_fight',at);
 assert.equal(BigInt(c.stones)-before,25n);assert.equal(c.inventory.mat01,2);assert.equal(c.missions.daily.activity,25);assert.equal(c.rng,rng);
 const once=structuredClone(c);assert.throws(()=>missions.claimDailyMission(c,'d_fight',at));assert.deepEqual(c,once);readSave(c);
});

test('migration is idempotent and later reset follows the next UTC+7 boundary, not the old UTC midnight',()=>{
 const at=Date.UTC(2026,11,10,18),c=oldSave(at);claimFixture(c);missions.ensureMissions(c,at);
 const once=structuredClone(c.missions);missions.ensureMissions(c,at);assert.deepEqual(c.missions,once);
 missions.ensureMissions(c,Date.UTC(2026,11,11,0));assert.equal(c.missions.daily.claimed.d_fight,true);
 missions.ensureMissions(c,Date.UTC(2026,11,11,17));assert.equal(c.missions.daily.claimed.d_fight,undefined);assert.equal(c.missions.weekly.claimed.w_wins,true);
 assert.equal(c.missions.main.claimed.mq_1,true);assert.equal(c.missions.extra.claimed.xa_wins2500,true);readSave(c);
});

test('an already expired legacy period resets without erasing its permanent quest receipts',()=>{
 const c=oldSave();claimFixture(c);c.missions.day='2026-12-08';c.missions.week='2026-W49';missions.ensureMissions(c,T);
 assert.deepEqual(c.missions.daily.claimed,{});assert.deepEqual(c.missions.weekly.claimed,{});assert.equal(c.missions.main.claimed.mq_1,true);assert.equal(c.missions.extra.claimed.xa_wins2500,true);readSave(c);
});

test('a legacy future period is retained, not rewound or newly credited before its clock arrives',()=>{
 const c=oldSave();claimFixture(c);c.missions.day='2026-12-12';const before=structuredClone(c.missions.daily);
 missions.ensureMissions(c,T);missions.trackMission(c,'forge',1,T);assert.deepEqual(c.missions.daily,before);
 assert.throws(()=>missions.claimDailyMission(c,'d_forge',T));assert.deepEqual(c.missions.daily,before);
 missions.ensureMissions(c,Date.UTC(2026,11,11,17));assert.deepEqual(c.missions.daily,before);missions.claimDailyMission(c,'d_forge',Date.UTC(2026,11,11,17));readSave(c);
});

test('legacy raw save and envelope previews do not adopt the clock or overwrite any source field',async()=>{
 const {previewImport,importCopy,selectCopy,DATABASE_VERSION}=await import('../dist/game/storage.js');
 const c=oldSave(Date.UTC(2026,11,10,18));claimFixture(c);c.extension={keep:['legacy',42]};c.missions.extension={keep:'mission'};
 const raw={id:c.id,current:c,backup:structuredClone(c),revision:7,externalEnvelope:{keep:true}},before=structuredClone(raw);
 const loaded=readSave(c),preview=previewImport(raw),selected=selectCopy(raw),copy=importCopy(raw);
 assert.equal(loaded.missions.clock,undefined);assert.equal(preview.character.missions.clock,undefined);assert.equal(selected.recovered,false);assert.equal(copy.missions.clock,undefined);
 assert.equal(DATABASE_VERSION,3);assert.equal(copy.saveVersion,8);assert.notEqual(copy.id,c.id);assert.deepEqual(raw,before);
 missions.ensureMissions(loaded,loaded.lastAt);assert.deepEqual(raw,before);assert.deepEqual(loaded.extension,c.extension);assert.deepEqual(loaded.missions.extension,c.missions.extension);readSave(loaded);
});

test('future mission clock policy fences read, import, and current-to-backup recovery without touching raw data',async()=>{
 const {previewImport,selectCopy,NewerSave}=await import('../dist/game/storage.js');
 for(const beta of [false,true]){
  const good=make(),future=structuredClone(good);future.missions.clock.policy='utc+7/future';if(beta)future.gameVersion='0.4.5-beta.1';
  const row={id:good.id,current:future,backup:good,revision:8,unknown:'keep'},before=structuredClone(row);
  for(const action of [()=>readSave(row.current),()=>selectCopy(row),()=>previewImport(row),()=>previewImport(row.current)])assert.throws(action,NewerSave);
  assert.deepEqual(row,before);
 }
});

test('future policy in a recovery candidate is refused and both raw copies stay unchanged',async()=>{
 const {selectCopy,NewerSave}=await import('../dist/game/storage.js');
 const c=make();c.missions.clock.policy='future/calendar';const row={id:c.id,current:{saveVersion:8},backup:c},before=structuredClone(row);
 assert.throws(()=>selectCopy(row),NewerSave);assert.deepEqual(row,before);
});

test('clock validator rejects malformed policy, cursor, period and fractional data while preserving legacy compatibility',()=>{
 for(const mutate of [m=>m.clock=null,m=>delete m.clock.policy,m=>m.clock.at=-1,m=>m.clock.at=Infinity,m=>m.clock.at+=.5,m=>m.clock.cultivatedAt=m.clock.at+1,m=>m.clock.dailyCarryMs=1000,m=>m.clock.weeklyCarryMs=-1,m=>m.clock.weeklyCarryMs=.1,m=>m.clock.unexpected=true,m=>m.day='2026-02-30',m=>m.week='2026-W54',m=>m.day='2026-01-01']){
  const c=make();mutate(c.missions);assert.equal(missions.validMissions(c.missions),false);assert.throws(()=>readSave(c));
 }
 const c=oldSave();assert.equal(missions.validMissions(c.missions),true);assert.equal(readSave(c).missions.clock,undefined);
});

test('zero-time migration and backwards advance do not move saved lastAt or award anything',()=>{
 const c=oldSave();claimFixture(c);const before=structuredClone(c);advance(c,T,true);
 assert.equal(c.lastAt,T);assert.equal(c.stones,before.stones);assert.deepEqual(c.inventory,before.inventory);assert.deepEqual(c.missions.daily,before.missions.daily);assert(c.missions.clock);
 const missionsBefore=structuredClone(c.missions);advance(c,T-1000,true);assert.equal(c.lastAt,T);assert.deepEqual(c.missions,missionsBefore);readSave(c);
});

test('online and offline missions count the same actual training duration across a local boundary',()=>{
 const at=Date.UTC(2026,11,10,16,59,57,333),online=make(at),offline=structuredClone(online);
 advance(online,at+8123,false);advance(offline,at+8123,true);assert.deepEqual(credited(online),credited(offline));
 assert.equal(online.missions.daily.progress.cultSec,5);assert.equal(online.missions.clock.dailyCarryMs,456);readSave(online);readSave(offline);
});

test('legacy migration retains the original anchor before capped multi-transaction offline settlement shifts lastAt',async()=>{
 const at=Date.UTC(2026,11,10,10),c=oldSave(at);claimFixture(c);c.training=false;c.difficulty='custom';c.custom.hours=6;
 c.optimization.automation.enabled=true;for(const a of Object.values(c.optimization.automation.actions))a.enabled=false;
 let stored=structuredClone(c),commits=0;const raw=structuredClone(c);
 const edit=async(id,change)=>{const draft=readSave(stored),value=change(draft);stored=readSave(draft);commits++;return {c:structuredClone(stored),value,revision:commits};};
 const end=Date.UTC(2026,11,11,2);await settleSlot(edit,c.id,end,true);
 assert(commits>1);assert.equal(stored.lastAt,end);assert.equal(stored.missions.day,'2026-12-11');
 assert.deepEqual(stored.missions.daily.claimed,{});assert.equal(stored.missions.weekly.claimed.w_wins,true);
 assert.deepEqual(c,raw);assert.equal(c.missions.clock,undefined);assert.equal(stored.missions.daily.progress.cultSec,undefined);readSave(stored);
});

test('a multi-transaction settleSlot crossing midnight matches direct offline elapsed missions',async()=>{
 const at=Date.UTC(2026,11,10,16,58),c=make(at);c.optimization.automation.enabled=true;for(const a of Object.values(c.optimization.automation.actions))a.enabled=false;
 const direct=structuredClone(c),end=at+12*60000;advance(direct,end,true);let stored=structuredClone(c),commits=0;
 const edit=async(id,change)=>{const draft=readSave(stored),value=change(draft);stored=readSave(draft);return {c:structuredClone(stored),value,revision:++commits};};
 await settleSlot(edit,c.id,end,true);assert.equal(commits,3);assert.deepEqual(credited(stored),credited(direct));assert.equal(stored.qi,direct.qi);assert.equal(stored.rng,direct.rng);readSave(stored);
});
