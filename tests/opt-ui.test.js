import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advanceInfo} from '../dist/game/engine.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {ensureOptimization,optimizationView,appendJournal,recordProgress,selectAutomationStrategy,AUTO_CATALOG} from '../dist/game/optimization/index.js';
import {content,meter,mobileNav,navs} from '../dist/ui/views.js';
import {optimizationPage,automationActionDialog,cultivationEstimate,cultivationInsights,combatInsights,combatDamageBreakdown,storageHealthPanel,journalView} from '../dist/ui/optimization-views.js';
import {optimizationControls,parseItemReserves,parseAllowedPurchases} from '../dist/ui/optimization-actions.js';
import {bagView} from '../dist/ui/bag-view.js';
import {makeGear} from '../dist/game/equipment.js';
import {GEAR,GOODS} from '../dist/game/items.js';
import {itemText,ranked} from '../dist/ui/item-label.js';
import {ensurePage,renderPage,isPageReady} from '../dist/ui/page-loader.js';
import {newDaoScreen,tradeScreen} from '../dist/ui/state.js';
import {daoView} from '../dist/ui/dao-views.js';
import {tradeView} from '../dist/ui/trade-views.js';
import {tacticDialog,farmDialog} from '../dist/ui/adventure-views.js';

const now=Date.UTC(2026,11,10,3);
function character(){return createCharacter({name:'Thiên Cơ <img src=x onerror=alert(1)>',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'ui-opt-synthetic',difficulty:'normal'},now)}
const ctx=()=>({selected:new Set(),filter:'all',sessionLogs:[],offline:'Sẵn sàng ngoại tuyến',light:false,motion:false,performance:'balanced'});
const occurrences=(html,text)=>html.split(text).length-1;
test('OPT09/10: indexed item labels preserve literal longest-match, rarity, links and escaping across the complete catalog',()=>{
  const entries=Object.values({...GEAR,...GOODS}),byName=new Map(entries.map(x=>[x.name,x]));
  const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const label=(name,q=0)=>'<span class="rank-label" data-rank="'+(Number.isInteger(q)?q:0)+'"'+(byName.has(name)?' data-lookup="'+byName.get(name).id+'"':'')+'>'+escape(name)+'</span>';
  // Independent compatibility oracle: the former regexp renderer. This checks
  // matching semantics rather than duplicating the new prefix-index algorithm.
  const pattern=new RegExp([...byName.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu');
  function legacy(value){const s=String(value);let at=0,html='';for(const m of s.matchAll(pattern)){html+=escape(s.slice(at,m.index))+label(m[0],byName.get(m[0]).rarity??0);at=m.index+m[0].length}return html+escape(s.slice(at))}
  const cases=[null,undefined,0,'','<img src=x onerror=1>','&<>"\'','🔥🗡️ & lt','__proto__',entries.map(x=>x.name).join('')];
  for(const x of entries){
    cases.push(x.name,'Nhận '+x.name+' ×2; '+x.name+' &',x.name+'-'+x.name,'<b>'+x.name+'</b>');
    for(const q of [undefined,0,1,6,-2,1.1,NaN])assert.equal(ranked(x.name,q),label(x.name,q));
  }
  let seed=17;const next=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return seed>>>0};
  for(let i=0;i<2000;i++)cases.push(Array.from({length:2+next()%6},()=>entries[next()%entries.length].name).join([' ',' ×2; ','<script>','🔥',''][next()%5]));
  for(const value of cases)assert.equal(itemText(value),legacy(value),String(value));
  assert.equal(ranked('<script>'),'<span class="rank-label" data-rank="0">&lt;script&gt;</span>');
});
function budgetForm(extra={}){
  return {id:'optimization-automation-form',dataset:{},fields:{periodLimit:'100',reserveStones:'25',reservePercent:'20',itemLimit:'9',protectBreakthrough:'on',offline:'on',itemReserve:'hpPill=4\nmpPill=2',weight_cultivation:'30',weight_combat:'20',weight_equipment:'20',weight_companions:'20',weight_reserve:'10',...extra}};
}
function installFormData(t){
  t.mock.method(globalThis,'FormData',function(form){return {get:key=>form.fields[key]??null,has:key=>Object.hasOwn(form.fields,key),getAll:key=>form.fields[key]==null?[]:Array.isArray(form.fields[key])?form.fields[key]:[form.fields[key]]}});
}
function controls(get,context=ctx()){
  return optimizationControls({ctx:context,get,mutate:async fn=>fn(get(),get().lastAt),refresh(){},notify(){},show(){},close(){},go(){}});
}

test('OPT09/10: asynchronous route loading preserves all synchronous player and guest pages exactly',async()=>{
  const c=character(),before=structuredClone(c),context={...ctx(),dao:newDaoScreen(),trade:tradeScreen()};
  for(const page of Object.keys(navs)){
    const [first,second]=await Promise.all([ensurePage(page),ensurePage(page)]);
    assert.equal(first,second,'overlapping navigation uses one ready factory');assert.equal(isPageReady(page),true);
    for(const player of [c,null])assert.equal(renderPage(page,player,context),content(page,player,context),page+' preserves controls and displayed data');
  }
  assert.deepEqual(c,before);await assert.rejects(ensurePage('missing-route'),/không tồn tại/);
});

test('OPT10: five new routes render real state without changing save, RNG or ledgers',()=>{
  const c=character(),before=structuredClone(c),context=ctx();
  for(const page of ['automation','domicile','journal','encounters','tower']){
    const html=content(page,c,context);
    assert.match(html,/<h1>/);assert(!html.includes('undefined'));assert(!html.includes('NaN'));assert(html.length>1000);
  }
  assert.deepEqual(c,before);
  assert.equal(Object.keys(navs).filter(x=>['automation','domicile','journal','encounters','tower'].includes(x)).length,5);
  assert.equal(occurrences(mobileNav('tower'),'<button'),5,'mobile keeps five navigation controls');
  const html=optimizationPage('automation',c,context);
  assert.equal(occurrences(html,'role="switch"'),24);
  assert.equal(occurrences(html,'class="opt-profile"'),6);
  for(const id of Object.keys(AUTO_CATALOG))assert(html.includes('data-auto-id="'+id+'"'));
});

test('OPT10: active Thiên Cơ explains legacy automation priority without changing preferences or manual controls',()=>{
  const c=character();ensureOptimization(c);c.autoBreak=true;c.dao.auto.practice=true;c.dao.auto.mastery=true;c.dao.auto.pages=true;c.trades.auto.enabled=true;
  const context={...ctx(),dao:{...newDaoScreen(),tab:'study'},trade:{...tradeScreen(),market:'auto'}};
  const screens=()=>[content('cultivate',c,context),daoView(c,context),tradeView(c,context,true),tacticDialog(c),farmDialog(c)];
  const inactiveBefore=structuredClone(c);for(const html of screens())assert(!html.includes('automation-priority-note'));
  assert.deepEqual(c,inactiveBefore);
  c.optimization.automation.enabled=true;const before=structuredClone(c),enabled=screens();
  for(const html of enabled){assert.match(html,/Thiên Cơ đang điều phối/);assert.match(html,/data-nav="automation"/)}
  assert.match(enabled[0],/AUTO-02/);assert.match(enabled[0],/lựa chọn dùng đan hỗ trợ vẫn được giữ/);
  assert.match(enabled[0],/data-field="autoBreak" checked/);
  const train=enabled[0].match(/<button[^>]*data-act="train"[^>]*>/)?.[0];assert(train&&!train.includes('disabled'));
  assert.match(enabled[1],/Tu tập, rèn thuần thục và dùng thần thông vẫn theo lựa chọn/);
  assert.match(enabled[1],/data-dao-toggle="practice" checked/);assert.match(enabled[1],/data-dao-toggle="pages" checked/);
  assert.match(enabled[2],/Thiết lập tự động nghề nghiệp ở đây tạm ngưng/);
  for(const html of enabled.slice(3)){assert.match(html,/AUTO-06\/07/);assert.match(html,/rút lui và kỹ năng giữ hiệu lực/)}
  assert.deepEqual(c,before);
});

test('OPT10: all action editors match the catalog and retain chosen targets',()=>{
  const c=character();ensureOptimization(c);
  for(const [id,spec] of Object.entries(AUTO_CATALOG)){
    const html=automationActionDialog(c,id);
    for(const field of spec.fields)assert(html.includes('name="'+field.key+'"'),id+' '+field.key);
    assert(html.includes('data-opt-action="'+id+'"'));
  }
  const purchase=automationActionDialog(c,'AUTO-24');
  assert.equal(occurrences(purchase,'name="allowlist"'),5);
  assert.match(purchase,/value="hpPill" checked/);
  const area=automationActionDialog(c,'AUTO-08');
  assert.match(area,/<option value="" selected>Khu vực hiện tại/);
  assert(!area.includes('undefined'));
  c.optimization.automation.actions['AUTO-09'].options.enemy='<img src=x>';
  const unavailable=automationActionDialog(c,'AUTO-09');
  assert.match(unavailable,/<option value="&lt;img src=x&gt;" selected>/);
  assert.match(unavailable,/mục tiêu chưa khả dụng/);assert(!unavailable.includes('<img src=x>'));
});

test('OPT10: read-only ownership disables new mutations and preserves available inspection',()=>{
  const c=character();ensureOptimization(c);
  const html=optimizationPage('automation',c,{...ctx(),readonly:true,writerStatus:{active:true,mine:false}});
  assert.match(html,/Thẻ này đang ở chế độ chỉ xem/);
  assert.equal(occurrences(html,'role="switch"'),24);
  for(const button of html.matchAll(/<button[^>]*role="switch"[^>]*>/g))assert(button[0].includes('disabled'));
  assert.match(html,/<fieldset disabled>/);
  const health=storageHealthPanel(c,{slotInspection:{saveVersion:8,currentValid:true,backupValid:true,bytes:2048,revision:7,lastAt:now,preserved:[{id:'a'}],writer:{active:true,mine:false}}});
  assert.match(health,/Bản lưu hiện tại đọc được/);assert.match(health,/2 KB/);assert.match(health,/storageTakeover/);
  assert.match(storageHealthPanel(c,{}),/Chưa kiểm tra bản lưu trong phiên này/);
  assert(!storageHealthPanel(c,{}).includes('Bản lưu hiện tại đọc được'));
});

test('OPT10: default strategy budget form saves without unsupported custom weights and keeps 500-digit values exact',async t=>{
  installFormData(t);const c=character(),ui=controls(()=>c),value='9'.repeat(500);
  const save=ui.submit(budgetForm({periodLimit:value,reserveStones:value}));await save();
  assert.equal(c.optimization.automation.strategy,'balanced');
  assert.equal(c.optimization.automation.budget.periodLimit,value);
  assert.equal(c.optimization.automation.budget.reserveStones,value);
  assert.deepEqual(c.optimization.automation.budget.itemReserve,{hpPill:4,mpPill:2});
  const before=structuredClone(c);
  assert.throws(()=>ui.submit(budgetForm({periodLimit:'9'.repeat(501)})),/500/);
  assert.deepEqual(c,before);
});

test('OPT10: custom weights validate their total before mutation; captured forms cannot write another character',async t=>{
  installFormData(t);let c=character();selectAutomationStrategy(c,'custom');const ui=controls(()=>c),before=structuredClone(c);
  assert.throws(()=>ui.submit(budgetForm({weight_reserve:'99'})),/bằng 100/);assert.deepEqual(c,before);
  await ui.submit(budgetForm())();assert.equal(c.optimization.automation.weights.cultivation,30);
  const pending=ui.submit(budgetForm({periodLimit:'222'}));c=character();const second=structuredClone(c);
  await assert.rejects(pending(),/Nhân vật đã thay đổi/);assert.deepEqual(c,second);
});

test('OPT10: target editors persist named options; protected purchase allowlist rejects absent, duplicate and unknown targets',async t=>{
  installFormData(t);const c=character(),ui=controls(()=>c);
  await ui.handle('o:configure:AUTO-24');
  await ui.submit({id:'optimization-targets-form',dataset:{optAction:'AUTO-24'},fields:{allowlist:['hpPill','herb'],stock:'6',limit:'4',enabled:'on'}})();
  assert.deepEqual(c.optimization.automation.actions['AUTO-24'].options,{allowlist:['hpPill','herb'],stock:6,limit:4});
  assert.throws(()=>parseAllowedPurchases(''),/ít nhất/);
  assert.throws(()=>parseAllowedPurchases('hpPill,hpPill'),/lặp/);
  assert.throws(()=>parseAllowedPurchases('rareArtifact'),/Chỉ tự mua/);
  assert.throws(()=>parseItemReserves('__proto__=2'),/chưa hợp lệ/);
  assert.throws(()=>parseItemReserves('hpPill=-1'),/chưa hợp lệ/);
  assert.throws(()=>parseItemReserves('hpPill=1\nhpPill=2'),/nhiều lần/);
});

test('OPT10: encounter commands keep the full dated receipt and reject a stale day',async()=>{
  const c=character(),ui=controls(()=>c),offer=optimizationView(c).encounters.offers[0];
  await ui.handle('o:encounter:'+offer.id+':decline');
  assert.equal(c.optimization.encounters.offers[0].claimed,true);assert.equal(c.optimization.encounters.offers[0].choice,'decline');
  const first=structuredClone(c);await ui.handle('o:encounter:'+offer.id+':accept');
  assert.deepEqual(c,first,'second click cannot change a previously recorded choice');
  c.lastAt+=86400000;const before=structuredClone(c);
  await assert.rejects(ui.handle('o:encounter:'+offer.id+':accept'),/đổi ngày/);assert.deepEqual(c,before);
});

test('OPT10: progress meters stay bounded and cultivation ETA uses milli-Qi units and actual critical chance',()=>{
  for(const [value,max] of [[10,0],[Infinity,2],[200,100],[-1,100]]){
    const html=meter(value,max);assert(!/NaN|Infinity/.test(html));const p=Number(/aria-valuenow="(\d+)"/.exec(html)[1]);assert(p>=0&&p<=100);
  }
  const c=character();c.stage=stageForLevel(1,11);c.realmLevel=11;c.qi='0';
  const estimate=cultivationEstimate(c),need=advanceInfo(c).need;
  assert.equal(estimate.remaining,need);
  const perSecond=BigInt(Math.round(estimate.expectedRate*1000));assert.equal(estimate.seconds,(need+perSecond-1n)/perSecond);
  assert(estimate.expectedRate>estimate.actualRate);
  assert.match(cultivationInsights(c),/ước tính khi điều kiện không đổi/);
  c.training=false;assert.equal(cultivationEstimate(c).eta,'Đang tạm dừng');
});

test('OPT10: damage report displays recorded totals, never invents missing protagonist damage',()=>{
  const c=character();assert.match(combatInsights(c),/Chưa có chiến báo/);
  c.journey.lastFight={id:'qa-enemy',result:'win',elapsed:2000,damageDealt:24,damageTaken:7,actions:3,allyDamage:5,cooperation:{damage:2,shielding:4},loot:{stones:6,qi:'1200',items:['<img src=x>']}};
  const html=combatInsights(c);assert.match(html,/>17<\/b>/);assert.match(html,/>5<\/b>/);assert.match(html,/>12<\/strong>/);assert.match(html,/&lt;img src=x&gt;/);assert(!html.includes('<img src=x>'));
  assert.equal(combatDamageBreakdown(c.journey.lastFight).entries.reduce((sum,[,value])=>sum+value,0),24);
  c.journey.lastFight.damageSources={basic:10,skills:5,artifact:1,synergy:1,beast:2,puppet:3,dot:2};
  const source=combatDamageBreakdown(c.journey.lastFight);assert.equal(source.kind,'sources');assert.equal(source.entries.length,7);assert.equal(source.entries.reduce((sum,[,value])=>sum+value,0),24);
  assert.match(combatInsights(c),/Bảy nguồn sát thương/);delete c.journey.lastFight.damageSources;
  delete c.journey.lastFight.damageDealt;assert(!combatInsights(c).includes('>Nhân vật và hiệu ứng</span>'));
});

test('OPT10: journal and legacy log are windowed, escaped, and reflect signed real period totals',()=>{
  const c=character();ensureOptimization(c);
  for(let i=0;i<120;i++)appendJournal(c,'automation','Mốc '+i,'<img src=x onerror=1>',now+i);
  recordProgress(c,{qiNet:'-1000',stonesNet:'-4',elapsed:1000,wins:1,battles:2},now+2000);c.lastAt=now+2000;
  const before=structuredClone(c),first=journalView(c,{journalPage:1}),last=journalView(c,{journalPage:3});
  assert.equal(occurrences(first,'<li>'),50);assert.equal(occurrences(last,'<li>'),20);
  assert.match(first,/Mốc 119/);assert(!first.includes('Mốc 0</h3>'));
  assert.match(first,/−1<\/strong>/);assert.match(first,/−4<\/strong>/);
  assert.match(first,/&lt;img src=x onerror=1&gt;/);assert(!first.includes('<img src=x'));
  assert.deepEqual(c,before);
  c.logs=Array.from({length:120},(_,i)=>({at:now+i,type:'system',text:'Dấu '+i}));
  const log=content('log',c,{...ctx(),logPage:3});assert.equal(occurrences(log,'class="logrow"'),20);assert.match(log,/Trang 3 \/ 3/);
});

test('OPT10: bag keeps 48-row window and filters, renders actual equipment comparison without mutating selection',()=>{
  const c=character(),base=Object.keys(GEAR)[0];
  for(let i=0;i<100;i++)makeGear(c,base,0,'UI fixture',now+i);
  const selected=new Set([c.journey.gear[0].uid]),before=structuredClone(c);
  const html=bagView(c,{...ctx(),cat:'all',selected,bagPage:2});
  assert.equal(occurrences(html,'class="inventoryrow quality-item"'),48);
  assert.match(html,/điểm ở ô trống/);assert.match(html,/<strong>1<\/strong> đã chọn/);
  assert.deepEqual(c,before);assert.equal(selected.size,1);
  const empty=bagView(c,{...ctx(),search:'Không có vật phẩm này 831290'});assert.match(empty,/Chưa tìm thấy vật phẩm phù hợp/);assert.match(empty,/data-act="batchSell" disabled/);
});
