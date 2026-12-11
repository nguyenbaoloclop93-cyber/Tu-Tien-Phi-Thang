import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advanceInfo,stats} from '../dist/game/engine.js';
import {performCompanion,BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS} from '../dist/game/companions.js';
import {GOODS} from '../dist/game/items.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {optimizationView,appendJournal,recordProgress,startCompanionExpedition} from '../dist/game/optimization/index.js';
import {tickCompanionExpedition} from '../dist/game/optimization/adapter.js';
import {OPT_PAGES,optimizationPage,optimizationOverview,automationActionDialog,automationFields,cultivationEstimate,cultivationInsights,combatDamageBreakdown,combatInsights,storageHealthPanel,performanceSettings,readOnlyBanner} from '../dist/ui/optimization-views.js';
import {optimizationControls,parseItemReserves,parseAllowedPurchases} from '../dist/ui/optimization-actions.js';

const T=Date.UTC(2026,11,10,3);
const make=()=>createCharacter({name:'Site Beta UI fixture',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'sites-beta-ui'},T);
function funded(stage=0){
  const c=make();c.stage=stage;c.realmLevel=migratedLevel(stage);c.stones='1000000';
  Object.assign(c.inventory,{mat01:1000,mat20:1000,beastCore:1000});
  c.hp=stats(c).hp;
  return c;
}
function installFormData(t){
  t.mock.method(globalThis,'FormData',function(form){return {
    get:key=>form.fields[key]??null,
    has:key=>Object.hasOwn(form.fields,key),
    getAll:key=>form.fields[key]==null?[]:Array.isArray(form.fields[key])?form.fields[key]:[form.fields[key]]
  };});
}
function controls(c,extra={}){
  const state={c,ctx:{},refreshes:0,notices:[],dialogs:[],routes:[]};
  state.ui=optimizationControls({ctx:state.ctx,get:()=>state.c,mutate:async fn=>fn(state.c,state.c.lastAt),refresh:()=>state.refreshes++,notify:text=>state.notices.push(text),show:html=>state.dialogs.push(html),close:()=>{},go:route=>state.routes.push(route),...extra});
  return state;
}
function selectValues(html,name){
  const select=html.match(new RegExp('<select name="'+name+'">([\\s\\S]*?)</select>'));
  assert.ok(select,'Rendered select '+name);
  return [...select[1].matchAll(/<option value="([^"]*)"/g)].map(x=>x[1]);
}
function buttonTag(html,command){
  return [...html.matchAll(/<button\b[^>]*>/g)].map(x=>x[0]).find(x=>x.includes('data-act="'+command+'"'));
}
const budgetFields={periodLimit:'500',reserveStones:'10',reservePercent:'25',itemLimit:'8',protectBreakthrough:'on',offline:'on',itemReserve:''};

test('all five OPT routes render live state and guest navigation without mutating saves or RNG',()=>{
  const c=make(),before=structuredClone(c);
  assert.equal(OPT_PAGES.length,5);
  for(const route of OPT_PAGES){
    const html=optimizationPage(route,c);
    assert.match(html,/<div class="opt-page">/);
    assert.match(html,/<h2>/);
    assert.doesNotMatch(html,/undefined|NaN/);
    assert.match(optimizationPage(route,null),/data-act="create"/);
    assert.match(optimizationPage(route,null),/data-act="slots"/);
  }
  const automation=optimizationPage('automation',c);
  assert.equal((automation.match(/role="switch"/g)||[]).length,24);
  assert.equal((automation.match(/data-act="o:strategy:/g)||[]).length,6);
  assert.match(automation,/data-act="o:master:1"/);
  assert.equal((optimizationPage('tower',c).match(/class="opt-floor /g)||[]).length,100);
  const overview=optimizationOverview(c);
  for(const route of OPT_PAGES)assert.ok(overview.includes('data-nav="'+route+'"'));
  assert.equal(optimizationPage('unknown',c),'');
  assert.deepEqual(c,before);
});

test('target dialogs use owned Site companions and supported Site upgrade modes',()=>{
  const c=funded(9),pet=Object.keys(BEAST_SPECIES)[0],puppet=Object.keys(PUPPET_SPECIES)[0],formation=Object.keys(BATTLE_FORMATIONS)[0],artifact=Object.keys(NATAL_ARTIFACTS)[0];
  performCompanion(c,'petUnlock',pet,T);
  performCompanion(c,'puppetUnlock',puppet,T);
  performCompanion(c,'formUnlock',formation,T);
  performCompanion(c,'artForge',artifact,T);
  const before=structuredClone(c);
  assert.deepEqual(selectValues(automationActionDialog(c,'AUTO-19'),'beast'),['',pet]);
  assert.deepEqual(selectValues(automationActionDialog(c,'AUTO-21'),'puppet'),['',puppet]);
  assert.deepEqual(selectValues(automationActionDialog(c,'AUTO-18'),'artifact'),['',artifact]);
  assert.deepEqual(selectValues(automationActionDialog(c,'AUTO-23'),'formation'),['',formation]);
  assert.deepEqual(selectValues(automationActionDialog(c,'AUTO-18'),'kind'),['level','awakening']);
  assert.deepEqual(selectValues(automationActionDialog(c,'AUTO-20'),'skill'),['strike','elemental','support']);
  assert.deepEqual(selectValues(automationActionDialog(c,'AUTO-23'),'index'),['0']);
  const action=id=>optimizationView(c).automation.actions.find(x=>x.id===id);
  for(const [id,max] of [['AUTO-18',30],['AUTO-20',10],['AUTO-22',60],['AUTO-23',10]])assert.equal(automationFields(action(id)).find(x=>x.key==='target').max,max);
  const awaken={...action('AUTO-18'),options:{...action('AUTO-18').options,kind:'awakening'}};
  assert.equal(automationFields(awaken).find(x=>x.key==='target').max,5);
  assert.deepEqual(c,before,'Rendering does not migrate or replace existing companions');
});

test('imported unavailable targets remain visible and unchanged until deliberately reconfigured',()=>{
  const c=make(),entry=c.optimization.automation.actions['AUTO-18'];
  entry.options={artifact:'old_beta_artifact',kind:'refine',target:20,limit:3};
  const before=structuredClone(c),html=automationActionDialog(c,'AUTO-18');
  assert.match(html,/Cấu hình đã lưu vẫn được giữ/);
  assert.match(html,/<option value="refine" selected>Tinh luyện · mục tiêu chưa khả dụng<\/option>/);
  assert.match(html,/<option value="old_beta_artifact" selected>/);
  assert.deepEqual(c,before);
});

test('budget form preserves exact large integers and resolves displayed item names',async t=>{
  installFormData(t);
  const state=controls(make()),huge='1234567890'.repeat(40);
  const fields={...budgetFields,periodLimit:huge,reserveStones:'9'.repeat(500),itemReserve:GOODS.hpPill.name+'=7\nmat01=4'};
  await state.ui.submit({id:'optimization-automation-form',fields})();
  const actual=state.c.optimization.automation.budget;
  assert.equal(actual.periodLimit,huge);assert.equal(actual.reserveStones,'9'.repeat(500));
  assert.deepEqual(actual.itemReserve,{hpPill:7,mat01:4});
  assert.equal(actual.protectBreakthrough,true);
  assert.equal(state.refreshes,1);
  assert.deepEqual(readSave(state.c).optimization,state.c.optimization);
  const html=optimizationPage('automation',state.c);
  assert.ok(html.includes(GOODS.hpPill.name+'=7'));
  assert.throws(()=>parseItemReserves('hpPill=1\n'+GOODS.hpPill.name+'=2'),/nhiều lần/);
  assert.throws(()=>parseItemReserves('__proto__=1'),/chưa hợp lệ/);
  assert.throws(()=>parseItemReserves('no-such-item=1'),/chưa hợp lệ/);
  assert.throws(()=>parseItemReserves('mat01=1.5'),/chưa hợp lệ/);
  assert.deepEqual(parseAllowedPurchases('hpPill\nmat01'),['hpPill','mat01']);
  assert.throws(()=>parseAllowedPurchases('hpPill hpPill'),/lặp/);
});

test('custom weights validate before writing and master/strategy/toggle controls update their real configuration',async t=>{
  installFormData(t);
  const state=controls(make());
  await state.ui.handle('o:master:1');assert.equal(state.c.optimization.automation.enabled,true);
  await state.ui.handle('o:strategy:custom');assert.equal(state.c.optimization.automation.strategy,'custom');
  await state.ui.handle('o:toggle:AUTO-06:1');assert.equal(state.c.optimization.automation.actions['AUTO-06'].enabled,true);
  const weights={weight_cultivation:'20',weight_combat:'20',weight_equipment:'20',weight_companions:'20',weight_reserve:'19'};
  const before=structuredClone(state.c);
  assert.throws(()=>state.ui.submit({id:'optimization-automation-form',fields:{...budgetFields,...weights}}),/bằng 100/);
  assert.deepEqual(state.c,before);
  await state.ui.submit({id:'optimization-automation-form',fields:{...budgetFields,...weights,weight_reserve:'20'}})();
  assert.deepEqual(state.c.optimization.automation.weights,{cultivation:20,combat:20,equipment:20,companions:20,reserve:20});
  assert.equal(await state.ui.handle('unrelated'),false);
});

test('target controls validate Site limits and reject stale modal or queued edits for another character',async t=>{
  installFormData(t);
  const state=controls(make());
  await state.ui.handle('o:configure:AUTO-18');
  const form={id:'optimization-targets-form',dataset:{optAction:'AUTO-18'},fields:{artifact:'',kind:'awakening',target:'5',limit:'3',enabled:'on'}};
  await state.ui.submit(form)();
  assert.deepEqual(state.c.optimization.automation.actions['AUTO-18'].options,{artifact:'',kind:'awakening',target:5,limit:3});
  await state.ui.handle('o:configure:AUTO-18');
  const before=structuredClone(state.c);
  assert.throws(()=>state.ui.submit({...form,fields:{...form.fields,target:'6'}}),/từ 1 đến 5/);
  assert.deepEqual(state.c,before);
  const pending=state.ui.submit({...form,fields:{...form.fields,target:'4'}});
  state.c=make();const replacement=structuredClone(state.c);
  await assert.rejects(pending,/Nhân vật đã thay đổi/);
  assert.deepEqual(state.c,replacement);
  assert.throws(()=>state.ui.submit(form),/mở lại điều kiện/);
});

test('read-only view and action guards prevent mutations including an old open form',async t=>{
  installFormData(t);
  const state=controls(make()),pending=state.ui.submit({id:'optimization-automation-form',fields:budgetFields});
  state.ctx.writerStatus={active:true,mine:false};
  const before=structuredClone(state.c),html=optimizationPage('automation',state.c,state.ctx);
  assert.match(buttonTag(html,'o:master:1'),/disabled/);
  assert.match(html,/<fieldset disabled>/);
  assert.match(html,/data-act="storageTakeover"/);
  await assert.rejects(()=>state.ui.handle('o:master:1'),/chỉ xem/);
  await assert.rejects(pending,/chỉ xem/);
  assert.deepEqual(state.c,before);
  assert.equal(readOnlyBanner({writerStatus:{active:true,mine:true}}),'');
});

test('rendered domicile actions charge once, refresh levels and prevent duplicate daily harvest',async()=>{
  const c=funded(),state=controls(c),beforeStones=BigInt(c.stones),beforeMats=c.inventory.mat01;
  assert.doesNotMatch(buttonTag(optimizationPage('domicile',c),'o:upgrade:field:0'),/disabled/);
  await state.ui.handle('o:upgrade:field:0');
  assert.equal(c.optimization.domicile.levels.field,1);
  assert.equal(BigInt(c.stones),beforeStones-20n);assert.equal(c.inventory.mat01,beforeMats-2);
  const after=structuredClone(c);
  await assert.rejects(()=>state.ui.handle('o:upgrade:field:0'),/thay đổi/);
  assert.deepEqual(c,after);
  const herbs=c.inventory.herb;
  assert.doesNotMatch(buttonTag(optimizationPage('domicile',c),'o:harvest'),/disabled/);
  await state.ui.handle('o:harvest');assert.equal(c.inventory.herb,herbs+1);
  assert.match(buttonTag(optimizationPage('domicile',c),'o:harvest'),/disabled/);
  const harvested=structuredClone(c);
  await assert.rejects(()=>state.ui.handle('o:harvest'));
  assert.deepEqual(c,harvested);
});

test('encounter controls commit exactly once and reject an offer from a previous day',async()=>{
  const c=funded(),state=controls(c),offer=optimizationView(c).encounters.offers[0],command='o:encounter:'+offer.id+':accept';
  assert.ok(buttonTag(optimizationPage('encounters',c),command));
  await state.ui.handle(command);
  assert.equal(optimizationView(c).encounters.remaining,2);
  assert.equal(buttonTag(optimizationPage('encounters',c),command),undefined);
  const once=structuredClone(c);
  await state.ui.handle(command);assert.deepEqual(c,once);
  c.lastAt+=86400000;
  const nextDay=structuredClone(c);
  await assert.rejects(()=>state.ui.handle(command),/đổi ngày/);
  assert.deepEqual(c,nextDay);
});

test('expedition UI displays the canonical pet and claims its reward only once',async()=>{
  const c=funded(1),pet=Object.keys(BEAST_SPECIES)[0],state=controls(c);
  performCompanion(c,'petUnlock',pet,T);performCompanion(c,'petDeploy',pet,T);
  startCompanionExpedition(c,pet,T);
  let html=optimizationPage('automation',c);
  assert.ok(html.includes(BEAST_SPECIES[pet].name));assert.match(html,/Còn khoảng 60 phút/);
  assert.equal(buttonTag(html,'o:expeditionClaim'),undefined);
  tickCompanionExpedition(c,3600000);c.lastAt+=3600000;
  html=optimizationPage('automation',c);assert.ok(buttonTag(html,'o:expeditionClaim'));
  const cores=c.inventory.beastCore,ids=Object.keys(c.companions.pets);
  await state.ui.handle('o:expeditionClaim');
  assert.equal(c.inventory.beastCore,cores+3);assert.equal(c.optimization.companionExpedition,null);
  assert.deepEqual(Object.keys(c.companions.pets),ids);
  const claimed=structuredClone(c);
  await assert.rejects(()=>state.ui.handle('o:expeditionClaim'),/chưa kết thúc/);
  assert.deepEqual(c,claimed);
});

test('tower buttons start and abandon a real battle and companion links resolve to existing Site tabs',async()=>{
  const c=funded(),state=controls(c);
  await state.ui.handle('o:companionTab:formations');
  assert.equal(state.ctx.compTab,'formations');assert.deepEqual(state.routes,['companions']);
  assert.doesNotMatch(optimizationPage('tower',c),/data-nav="formations"/);
  assert.ok(buttonTag(optimizationPage('tower',c),'o:towerStart:1'));
  const before=structuredClone(c);
  await assert.rejects(()=>state.ui.handle('o:towerStart:2'),/đã thay đổi/);
  assert.deepEqual(c,before);
  await state.ui.handle('o:towerStart:1');
  assert.ok(c.battle?.receipt);assert.equal(c.optimization.tower.active.receipt,c.battle.receipt);
  assert.equal(state.routes.at(-1),'combat');
  assert.ok(buttonTag(optimizationPage('tower',c),'o:towerAbandon'));
  await state.ui.handle('o:towerAbandon');
  assert.equal(c.battle,null);assert.equal(c.optimization.tower.active,null);assert.equal(c.optimization.tower.lastResult.result,'retreat');
});

test('journal pagination, date filters and totals use recorded progress and escape narrative text',async()=>{
  const c=make(),state=controls(c);
  for(let i=1;i<=70;i++)appendJournal(c,'system','Dấu mốc '+i,i===70?'<img src=x onerror=alert(1)>':'Chi tiết '+i,T+i);
  recordProgress(c,{elapsed:3600000,qiNet:'1500000',stonesNet:'-123',wins:2,battles:3},T);
  let html=optimizationPage('journal',c,state.ctx);
  assert.equal((html.match(/<li>/g)||[]).length,50);
  assert.match(html,/&lt;img src=x onerror=alert\(1\)&gt;/);assert.doesNotMatch(html,/<img src=x/);
  assert.match(html,/data-act="o:journalPage:2"/);
  assert.match(html,/2 \/ 3/);assert.match(html,/−123/);
  await state.ui.handle('o:journalPage:2');
  html=optimizationPage('journal',c,state.ctx);assert.equal((html.match(/<li>/g)||[]).length,20);
  assert.match(html,/Dấu mốc 1<\/h3>/);assert.doesNotMatch(html,/Dấu mốc 70<\/h3>/);
  await state.ui.handle('o:journalPeriod:monthly');assert.equal(state.ctx.journalPeriod,'monthly');
  assert.match(optimizationPage('journal',c,state.ctx),/data-act="o:journalPeriod:monthly" aria-pressed="true"/);
});

test('cultivation estimate uses the canonical rounded rate and exact remaining qi without modifying simulation',()=>{
  // Use a paid gate: novice ETA is now driven by material readiness instead.
  const c=funded(2),need=BigInt(advanceInfo(c).need);c.qi=String(need-123456n);
  const before=structuredClone(c),estimate=cultivationEstimate(c);
  // This fixture keeps raw stats unchanged. The engine rounds its base to
  // 3388 milli-Qi/s before the existing 5% chance / 50% bonus expectation.
  assert.equal(estimate.remaining,123456n);assert.equal(stats(c).rate,3.3882112);
  assert.equal(estimate.actualRate,3.388);assert.equal(estimate.expectedRate,3.4727);
  const rate=3473n; // Existing optimization ETA rounds the expected milli-rate.
  assert.equal(estimate.seconds,(123456n+rate-1n)/rate);
  assert.match(cultivationInsights(c),/Bạo kích 5% tạo thêm 50%/);
  assert.deepEqual(c,before);
  c.training=false;assert.equal(cultivationEstimate(c).eta,'Đang tạm dừng');
  c.qi='9'.repeat(500);assert.equal(cultivationEstimate(c).remaining,0n);assert.equal(cultivationEstimate(c).seconds,0n);
});

test('combat report uses measured seven-source damage or explicit legacy totals',()=>{
  const sources={basic:100,skills:70,artifact:20,synergy:10,beast:5,puppet:3,dot:2};
  const record={id:'<img src=x>',result:'win',elapsed:10000,damageDealt:210,damageTaken:9,damageSources:sources,actionCount:6};
  const breakdown=combatDamageBreakdown(record);
  assert.equal(breakdown.kind,'sources');assert.equal(breakdown.entries.length,7);
  assert.equal(breakdown.entries.reduce((sum,[,value])=>sum+value,0),210);
  const c=make();c.journey.lastFight=record;
  const before=structuredClone(c),html=combatInsights(c);
  assert.match(html,/Bảy nguồn sát thương/);assert.match(html,/&lt;img src=x&gt;/);assert.doesNotMatch(html,/<img src=x>/);
  assert.equal((html.match(/role="meter"/g)||[]).length,7);
  assert.deepEqual(c,before);
  assert.deepEqual(combatDamageBreakdown({damageDealt:100,allyDamage:20,cooperation:{damage:10}}).entries.map(([,value])=>value),[70,20,10]);
});

test('data health distinguishes unchecked and verified slots and rendering quality never changes game state',()=>{
  const c=make(),unchecked=storageHealthPanel(c),before=structuredClone(c);
  assert.match(unchecked,/Chưa kiểm tra bản lưu trong phiên này/);assert.doesNotMatch(unchecked,/Bản lưu hiện tại đọc được/);
  const checked=storageHealthPanel(c,{slotInspection:{currentValid:true,backupValid:true,revision:9,bytes:8192,lastAt:T,saveVersion:8,preserved:[]},writerStatus:{active:true,mine:false}});
  assert.match(checked,/Bản lưu hiện tại đọc được/);assert.match(checked,/data-act="storageTakeover"/);
  const own=storageHealthPanel(c,{slotInspection:{currentValid:true,backupValid:true,revision:9,bytes:8192,lastAt:T,preserved:[]},writerStatus:{active:true,mine:true}});
  assert.doesNotMatch(own,/data-act="storageTakeover"/);
  let savedMode;
  const state=controls(c,{setPerformance:value=>savedMode=value});
  assert.equal(state.ui.change({value:'economy',matches:selector=>selector==='[data-opt-performance]'}),true);
  assert.equal(savedMode,'economy');assert.equal(state.ctx.performance,'economy');
  assert.match(performanceSettings(state.ctx),/<option value="economy" selected>/);
  assert.deepEqual(c,before);
});
