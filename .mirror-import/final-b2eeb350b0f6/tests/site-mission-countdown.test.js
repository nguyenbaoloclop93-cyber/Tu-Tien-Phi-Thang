import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {newMissions,ensureMissions,missionCycleSchedule,claimDailyMission} from '../dist/game/missions.js';
import {readSave} from '../dist/game/storage.js';
import {codexView} from '../dist/ui/codex-views.js';

const T=Date.UTC(2026,11,10,16,59,59);
const make=(at=T)=>createCharacter({name:'Lịch nhiệm vụ',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'countdown-recovery'},at);
function freeze(v){if(v&&typeof v==='object'){for(const x of Object.values(v))freeze(x);Object.freeze(v);}return v;}
const controls=(html,scope)=>[...html.matchAll(/<button\b[^>]*data-act="([^"]+)"[^>]*>/g)].filter(m=>m[1].startsWith('mission:'+scope+':')||m[1].startsWith('mission:chest:'+scope+':')).map(m=>m[0]);
const disabled=tag=>/\sdisabled(?:\s|>)/.test(tag);
function ready(c){c.missions.daily.progress={wins:3,cultSec:30,forge:2,pill:2,system:2};c.missions.daily.activity=100;c.missions.weekly.progress={wins:25,boss:3,forge:15,companion:5};c.missions.weekly.activity=120;return c;}

test('daily and Monday reset instants follow UTC+7 at midnight, year rollover and leap day',()=>{
 const cases=[
  [Date.UTC(2026,11,13,16,59,59),Date.UTC(2026,11,13,17),Date.UTC(2026,11,13,17)],
  [Date.UTC(2026,11,31,16,59,59),Date.UTC(2026,11,31,17),Date.UTC(2027,0,3,17)],
  [Date.UTC(2024,1,28,17),Date.UTC(2024,1,29,17),Date.UTC(2024,2,3,17)],
  [Date.UTC(2027,0,3,16,59,59),Date.UTC(2027,0,3,17),Date.UTC(2027,0,3,17)]
 ];
 for(const [at,day,week] of cases){const m=freeze(newMissions(at)),before=JSON.stringify(m),s=missionCycleSchedule(m);assert.deepEqual(s.daily,{current:true,resetAt:day,remainingMs:day-at});assert.deepEqual(s.weekly,{current:true,resetAt:week,remainingMs:week-at});assert.equal(JSON.stringify(m),before);}
});

test('at the exact Monday boundary the new cycles have one day and seven days remaining',()=>{
 const at=Date.UTC(2026,11,13,17),c=make(at),s=missionCycleSchedule(c.missions);
 assert.equal(s.daily.remainingMs,86400000);assert.equal(s.weekly.remainingMs,604800000);
 const html=codexView(c,{codexTab:'daily'});assert.match(html,/Làm mới sau 1 ngày 00:00:00 · UTC\+7\./);assert.match(html,/Làm mới sau 7 ngày 00:00:00 · UTC\+7\./);
});

test('countdown uses the saved monotonic mission clock even after a backward request',()=>{
 const c=make();ensureMissions(c,T+10000);const before=structuredClone(c);ensureMissions(c,T-10000);assert.deepEqual(c,before);
 const old=Date.now;try{Date.now=()=>{throw Error('Unexpected wall clock');};const s=missionCycleSchedule(freeze(structuredClone(c.missions)));assert.equal(s.daily.remainingMs,86391000);assert.match(codexView(freeze(structuredClone(c)),{codexTab:'daily'}),/23:59:51 · UTC\+7\./);}finally{Date.now=old;}
 assert.deepEqual(c,before);
});

test('legacy display projects clock adoption without changing raw save, claims or extension fields',()=>{
 const c=make();delete c.missions.clock;c.missions.day='2026-12-10';c.missions.week='2026-W50';c.missions.daily.claimed.d_fight=true;c.missions.daily.progress.wins=3;c.extensionForFuture={preserved:['clock',8,3]};readSave(c);
 const raw=JSON.stringify(c),old=Date.now;let html;try{Date.now=()=>{throw Error('Unexpected wall clock');};html=codexView(freeze(c),{codexTab:'daily'});}finally{Date.now=old;}
 assert.equal(JSON.stringify(c),raw);assert.equal(c.missions.clock,undefined);assert.match(html,/Làm mới sau 00:00:01 · UTC\+7\./);assert.match(html,/Làm mới sau 3 ngày 00:00:01 · UTC\+7\./);
 assert.ok(controls(html,'daily').find(x=>x.includes('mission:daily:d_fight')&&disabled(x)));assert.deepEqual(readSave(JSON.parse(raw)),c);
});

test('saved future daily bucket disables only its claims and chests until the same day arrives',()=>{
 const c=ready(make());c.missions.day='2026-12-12';readSave(c);const before=structuredClone(c),html=codexView(freeze(structuredClone(c)),{codexTab:'daily'}),s=missionCycleSchedule(c.missions);
 assert.deepEqual(s.daily,{current:false,resetAt:null,remainingMs:null});assert.ok(s.weekly.current);assert.equal(controls(html,'daily').length,8);assert.ok(controls(html,'daily').every(disabled));assert.equal(controls(html,'weekly').length,6);assert.ok(controls(html,'weekly').every(x=>!disabled(x)));assert.match(html,/Chưa đến kỳ nhiệm vụ đã lưu · UTC\+7\./);assert.deepEqual(c,before);
 const bucket=structuredClone(c.missions.daily);ensureMissions(c,Date.UTC(2026,11,11,17));assert.deepEqual(c.missions.daily,bucket);assert.ok(missionCycleSchedule(c.missions).daily.current);assert.ok(controls(codexView(c,{codexTab:'daily'}),'daily').every(x=>!disabled(x)));
});

test('saved future weekly bucket leaves current daily reward usable without inventing a reset estimate',()=>{
 const c=ready(make());c.missions.week='2026-W51';readSave(c);const before=structuredClone(c),s=missionCycleSchedule(c.missions),html=codexView(c,{codexTab:'daily'});
 assert.deepEqual(s.weekly,{current:false,resetAt:null,remainingMs:null});assert.ok(s.daily.current);assert.ok(controls(html,'weekly').every(disabled));assert.ok(controls(html,'daily').every(x=>!disabled(x)));assert.deepEqual(c,before);
 claimDailyMission(c,'d_fight',T);assert.equal(BigInt(c.stones)-BigInt(before.stones),25n);assert.deepEqual(c.missions.weekly,before.missions.weekly);assert.deepEqual(readSave(c),c);
});

test('pure helper rejects an absent or future clock policy instead of creating one',()=>{
 for(const m of [{}, {clock:{policy:'utc+7/future',at:T}}, {...newMissions(T),clock:{...newMissions(T).clock,at:-1}}]){const before=structuredClone(m);assert.throws(()=>missionCycleSchedule(freeze(m)),/lịch nhiệm vụ/);assert.deepEqual(m,before);}
});
