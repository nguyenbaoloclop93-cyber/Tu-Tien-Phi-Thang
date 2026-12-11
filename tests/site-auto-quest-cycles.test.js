import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {dayKey,weekKey,claimDailyMission,claimWeeklyMission,claimActivityChest,claimMainQuest} from '../dist/game/missions.js';
import {AUTO_CATALOG,AUTOMATION_INTERVAL} from '../dist/game/optimization/catalog.js';
import {configureAutomation,setAutomationAction} from '../dist/game/optimization/state.js';
import {previewAutomationAction,runAutomation} from '../dist/game/optimization/automation.js';

const T=Date.parse('2026-12-11T02:00:00.000Z'),DAY=86400000;
function make(){
 const c=createCharacter({name:'Kỳ nhiệm vụ tự động',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'auto-quest-cycle'},T);
 c.training=false;c.extensionForFuture={keep:['quest-cycle',83]};return readSave(c);
}
function only(c){
 for(const a of Object.values(c.optimization.automation.actions))a.enabled=false;
 setAutomationAction(c,'AUTO-12',true,{},T);configureAutomation(c,{enabled:true,offline:true},T);return readSave(c);
}
// Compare every gameplay field with the same existing manual claim. Only the
// scheduler's own control/receipt counters and its action journal differ.
function gameplay(c){const result=structuredClone(c);delete result.optimization.automation;delete result.optimization.journal;return result;}
const scenarios=[
 {name:'future daily quest does not starve a current weekly quest',scope:'daily',prepare(c){c.missions.day=dayKey(T+DAY);c.missions.daily.progress.wins=3;c.missions.weekly.progress.wins=25;},claim:c=>claimWeeklyMission(c,'w_wins',T)},
 {name:'future weekly quest does not starve a current daily chest',scope:'weekly',prepare(c){c.missions.week=weekKey(T+7*DAY);c.missions.weekly.progress.wins=25;c.missions.daily.activity=25;},claim:c=>claimActivityChest(c,'daily',25,T)},
 {name:'future daily chest does not starve a current weekly chest',scope:'daily',prepare(c){c.missions.day=dayKey(T+DAY);c.missions.daily.activity=25;c.missions.weekly.activity=60;},claim:c=>claimActivityChest(c,'weekly',60,T)},
 {name:'future weekly chest does not starve an eligible legacy main claim',scope:'weekly',prepare(c){c.missions.week=weekKey(T+7*DAY);c.missions.weekly.activity=60;c.stage=1;c.realmLevel=1;c.wins=1;},claim:c=>claimMainQuest(c,'mq_1',T)}
];

for(const scenario of scenarios)for(const offline of [false,true])test(`${scenario.name} ${offline?'offline':'online'}`,()=>{
 let c=make();scenario.prepare(c);c=only(c);const before=structuredClone(c),manual=structuredClone(c),preview=previewAutomationAction(c,'AUTO-12',{},T);
 assert.equal(preview.ready,true);assert.deepEqual(c,before,'Preview must be pure');scenario.claim(manual);
 const result=runAutomation(c,T,offline);assert.equal(result.executed,1,c.optimization.automation.actions['AUTO-12'].reason);
 assert.deepEqual(gameplay(c),gameplay(manual));assert.deepEqual(c.missions[scenario.scope],before.missions[scenario.scope]);
 assert.equal(c.optimization.automation.actions['AUTO-12'].count,1);assert.equal(c.optimization.automation.ledger.counts['AUTO-12'],1);
 assert.equal(c.optimization.automation.ledger.spent,'0');assert.equal(c.rng,before.rng);assert.deepEqual(readSave(c),c);
 c=readSave(JSON.parse(JSON.stringify(c)));const once=structuredClone(c);
 assert.equal(runAutomation(c,T,offline).ran,false);assert.equal(runAutomation(c,T-1,offline).ran,false);assert.deepEqual(c,once);
});

for(const scope of ['daily','weekly'])test(`a future-only ${scope} completion has an unavailable pure preview and no reward`,()=>{
 let c=make();if(scope==='daily')c.missions.day=dayKey(T+DAY);else c.missions.week=weekKey(T+7*DAY);
 c.missions[scope].progress.wins=scope==='daily'?3:25;c.missions[scope].activity=120;c=only(c);
 const before=structuredClone(c),preview=previewAutomationAction(c,'AUTO-12',{},T);
 assert.equal(preview.ready,false);assert.equal(typeof preview.reason,'string');assert.deepEqual(c,before);
 assert.equal(runAutomation(c,T,true).executed,0);assert.deepEqual(gameplay(c),gameplay(before));
 assert.equal(c.optimization.automation.actions['AUTO-12'].count,0);assert.deepEqual(c.optimization.automation.ledger.counts,{});assert.deepEqual(readSave(c),c);
});

test('existing eligible priority remains daily quest, weekly quest, daily chest, weekly chest and legacy main',()=>{
 let c=make();c.stage=1;c.realmLevel=1;c.wins=1;c.missions.daily.progress.wins=3;c.missions.weekly.progress.wins=25;c.missions.weekly.activity=60;c=only(c);
 const actions=[
  (x,t)=>claimDailyMission(x,'d_fight',t),(x,t)=>claimWeeklyMission(x,'w_wins',t),
  (x,t)=>claimActivityChest(x,'daily',25,t),(x,t)=>claimActivityChest(x,'weekly',60,t),(x,t)=>claimMainQuest(x,'mq_1',t)
 ];
 for(const [index,claim] of actions.entries()){
  const now=T+index*AUTOMATION_INTERVAL,manual=structuredClone(c);claim(manual,now);
  assert.equal(runAutomation(c,now,false).executed,1);assert.deepEqual(gameplay(c),gameplay(manual));
  assert.equal(c.optimization.automation.actions['AUTO-12'].count,index+1);readSave(c);
 }
 // An idle candidate may adopt the later clock and discover existing inventory
 // in the legacy main-quest check. Neither is a second reward or claim.
 const claimsAndRewards=x=>structuredClone({stones:x.stones,inventory:x.inventory,qi:x.qi,rng:x.rng,logs:x.logs,daily:x.missions.daily,weekly:x.missions.weekly,main:x.missions.main,extra:x.missions.extra});
 const before=claimsAndRewards(c);assert.equal(runAutomation(c,T+actions.length*AUTOMATION_INTERVAL,false).executed,0);assert.deepEqual(claimsAndRewards(c),before);
});

test('future progress becomes claimable when the existing monotonic mission period catches up',()=>{
 let c=make();c.missions.day=dayKey(T+DAY);c.missions.daily.progress.wins=3;c=only(c);
 const before=structuredClone(c);assert.equal(previewAutomationAction(c,'AUTO-12',{},T).ready,false);assert.deepEqual(c,before);
 assert.equal(runAutomation(c,T,false).executed,0);assert.deepEqual(c.missions.daily,before.missions.daily);
 const now=T+DAY;assert.equal(previewAutomationAction(c,'AUTO-12',{},now).ready,true);
 assert.equal(runAutomation(c,now,true).executed,1);assert.equal(c.missions.daily.claimed.d_fight,true);
 assert.equal(BigInt(c.stones),BigInt(before.stones)+25n);assert.equal(c.optimization.automation.actions['AUTO-12'].count,1);
 c=readSave(JSON.parse(JSON.stringify(c)));const once=structuredClone(c);
 assert.equal(runAutomation(c,now,true).ran,false);assert.equal(runAutomation(c,T,true).ran,false);assert.deepEqual(c,once);
});

test('the existing master/action/offline permission controls and defaults are unchanged',()=>{
 const original=make();original.missions.daily.progress.wins=3;const before=structuredClone(original);
 assert.equal(original.optimization.automation.enabled,false);assert.equal(original.optimization.automation.actions['AUTO-12'].enabled,AUTO_CATALOG['AUTO-12'].defaultEnabled);
 assert.equal(runAutomation(original,T,false).ran,false);assert.deepEqual(original,before);
 for(const permission of ['action','offline']){
  const c=only(structuredClone(original));if(permission==='action')setAutomationAction(c,'AUTO-12',false,{},T);else configureAutomation(c,{offline:false},T);
  const snapshot=structuredClone(c);assert.equal(runAutomation(c,T,true).executed,0);assert.deepEqual(gameplay(c),gameplay(snapshot));assert.equal(c.missions.daily.claimed.d_fight,undefined);readSave(c);
 }
 const c=structuredClone(original);for(const [id,a]of Object.entries(c.optimization.automation.actions))if(id!=='AUTO-12')a.enabled=false;
 configureAutomation(c,{enabled:true},T);assert.equal(runAutomation(c,T,false).executed,1);assert.equal(c.missions.daily.claimed.d_fight,true);readSave(c);
});

for(const offline of [false,true])test(`actual ${offline?'offline':'online'} settlement claims the current period once and preserves the future bucket`,async()=>{
 let initial=make();scenarios[0].prepare(initial);initial=only(initial);let stored=structuredClone(initial),commits=0;
 const edit=async(id,change)=>{assert.equal(id,stored.id);const draft=readSave(stored),value=change(draft);stored=readSave(draft);return {c:structuredClone(stored),value,revision:++commits};};
 await settleSlot(edit,initial.id,T+7500,offline);assert.equal(stored.missions.weekly.claimed.w_wins,true);
 assert.deepEqual(stored.missions.daily,initial.missions.daily);assert.equal(BigInt(stored.stones),BigInt(initial.stones)+140n);
 assert.equal(stored.optimization.automation.actions['AUTO-12'].count,1);assert.deepEqual(stored.extensionForFuture,initial.extensionForFuture);
 const once=structuredClone(stored);await settleSlot(edit,initial.id,T+7500,offline);assert.deepEqual(stored,once);assert.deepEqual(readSave(JSON.parse(JSON.stringify(stored))),stored);
});
