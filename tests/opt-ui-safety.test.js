import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {ensureOptimization,configureAutomation,validOptimization} from '../dist/game/optimization/index.js';
import {GEAR,GOODS} from '../dist/game/items.js';
import {content,preparePage} from '../dist/ui/views.js';
import {optimizationPage,automationActionDialog,calmSetupDialog} from '../dist/ui/optimization-views.js';
import {optimizationControls} from '../dist/ui/optimization-actions.js';
import {itemText,ranked} from '../dist/ui/item-label.js';
import {newDaoScreen,tradeScreen} from '../dist/ui/screen-state.js';
import {daoView} from '../dist/ui/dao-views.js';
import {tradeView} from '../dist/ui/trade-views.js';
import {tacticDialog,farmDialog} from '../dist/ui/adventure-views.js';

const now=Date.UTC(2026,11,10,3);
function character(){return createCharacter({name:'Thiên Cơ <img src=x onerror=1>',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'ui-opt-safety',difficulty:'normal'},now)}
const ctx=()=>({selected:new Set(),filter:'all',sessionLogs:[],offline:'Sẵn sàng ngoại tuyến',light:false,motion:false,performance:'balanced'});

function formData(t){t.mock.method(globalThis,'FormData',function(form){const fields={...form.fields};return {get:key=>fields[key]??null,has:key=>Object.hasOwn(fields,key),getAll:key=>fields[key]==null?[]:[fields[key]]}});}
function calmHarness(initial=character(),context=ctx()){
  let c=initial,html='',mutationCount=0,hook=null;
  const ui=optimizationControls({ctx:context,get:()=>c,show:value=>{html=value},close(){},refresh(){},notify(){},go(){},mutate:async fn=>{
    mutationCount++;if(hook)hook();
    const draft=structuredClone(c),result=await fn(draft,draft.lastAt);c=draft;return result;
  }});
  return {ui,context,get c(){return c},set c(value){c=value},get html(){return html},get mutationCount(){return mutationCount},set beforeMutation(fn){hook=fn},form(){
    const token=/data-opt-calm-token="([^"]+)"/.exec(html)?.[1];assert(token);
    return {id:'optimization-calm-form',dataset:{optCalmToken:token},fields:{}};
  }};
}

test('OPT UI safety: unavailable saved targets remain selected and escaped',()=>{
  const c=character();ensureOptimization(c);c.optimization.automation.actions['AUTO-09'].options.enemy='<img src=x>';
  const html=automationActionDialog(c,'AUTO-09');
  assert.match(html,/<option value="&lt;img src=x&gt;" selected>/);
  assert.match(html,/mục tiêu chưa khả dụng/);assert(!html.includes('<img src=x>'));
});

test('calm setup: explicit confirmation preserves saved options, budgets, weights and offline preferences',async t=>{
  formData(t);const c=character();ensureOptimization(c);
  configureAutomation(c,{offline:false,strategy:'custom',weights:{cultivation:31,combat:17,equipment:13,companions:19,reserve:20},budget:{periodLimit:'9'.repeat(500),reserveStones:'1234',itemReserve:{hpPill:7,mpPill:4}}},now);
  for(const action of Object.values(c.optimization.automation.actions)){action.enabled=true;action.count=2;action.lastAt=now-5000;}
  c.optimization.automation.actions['AUTO-03'].options.target=83;
  c.optimization.automation.actions['AUTO-24'].options.allowlist=['hpPill','herb','essence'];
  c.autoBreak=true;c.dao.auto.practice=true;c.trades.auto.enabled=true;c.unknownProgress={preserved:'yes'};
  const h=calmHarness(c),before=structuredClone(c);
  await h.ui.handle('o:calmSetup');
  assert.deepEqual(h.c,before);assert.equal(h.mutationCount,0);
  assert.match(h.html,/83 \/ 100/);assert.match(h.html,/30 giây/);assert.match(h.html,/không tiêu linh thạch hoặc vật phẩm/);
  assert.match(h.html,/Tắt cả 23/);assert.match(h.html,/Tùy chỉnh/);assert.match(h.html,/Giữ tắt/);
  assert.match(h.html,/&lt;img src=x onerror=1&gt;/);assert(!h.html.includes('<img src=x'));
  const form=h.form(),run=h.ui.submit(form);
  assert.throws(()=>h.ui.submit(form),/hết hiệu lực/);assert.deepEqual(h.c,before);
  await run();assert.equal(h.mutationCount,1);
  const a=h.c.optimization.automation,b=before.optimization.automation;
  assert.equal(a.enabled,true);assert.equal(a.strategy,'custom');assert.deepEqual(a.weights,b.weights);
  assert.deepEqual(a.budget,b.budget);assert.equal(a.offline,b.offline);assert.deepEqual(a.ledger,b.ledger);
  for(const [id,value] of Object.entries(a.actions)){
    assert.equal(value.enabled,id==='AUTO-03',id);assert.deepEqual(value.options,b.actions[id].options,id);
    assert.equal(value.count,b.actions[id].count);assert.equal(value.lastAt,b.actions[id].lastAt);
  }
  for(const key of ['qi','stones','inventory','dao','trades','journey','expansion','sect','autoBreak','worldMs','lastAt','unknownProgress'])assert.deepEqual(h.c[key],before[key],key+' unchanged at confirmation');
  assert.equal(h.c.dao.study,null,'configuration does not grant or fast-forward a calm session');assert(validOptimization(h.c));
  const committed=structuredClone(h.c);await assert.rejects(run(),/hết hiệu lực/);assert.deepEqual(h.c,committed);
});

test('calm setup: a standard strategy becomes custom without resetting its existing weights',async t=>{
  formData(t);const c=character();ensureOptimization(c);configureAutomation(c,{strategy:'cultivation'},now);
  const weights=structuredClone(c.optimization.automation.weights),h=calmHarness(c);
  await h.ui.handle('o:calmSetup');await h.ui.submit(h.form())();
  assert.equal(h.c.optimization.automation.strategy,'custom');assert.deepEqual(h.c.optimization.automation.weights,weights);
});

test('calm setup: changed settings are rejected both before queueing and inside the mutation',async t=>{
  formData(t);const h=calmHarness();await h.ui.handle('o:calmSetup');const form=h.form();
  ensureOptimization(h.c);h.c.optimization.automation.actions['AUTO-03'].options.target=91;
  const changed=structuredClone(h.c);assert.throws(()=>h.ui.submit(form),/Cấu hình Thiên Cơ đã thay đổi/);assert.deepEqual(h.c,changed);assert.equal(h.mutationCount,0);
  const queued=calmHarness();await queued.ui.handle('o:calmSetup');const run=queued.ui.submit(queued.form());
  ensureOptimization(queued.c);queued.c.optimization.automation.budget.reserveStones='99';
  const revised=structuredClone(queued.c);await assert.rejects(run(),/Cấu hình Thiên Cơ đã thay đổi/);assert.deepEqual(queued.c,revised);
  const raced=calmHarness();await raced.ui.handle('o:calmSetup');const pending=raced.ui.submit(raced.form());
  raced.beforeMutation=()=>{ensureOptimization(raced.c);raced.c.optimization.automation.offline=false};
  await assert.rejects(pending(),/Cấu hình Thiên Cơ đã thay đổi/);assert.equal(raced.c.optimization.automation.enabled,false);assert.equal(raced.c.optimization.automation.offline,false);
});

test('calm setup: changed characters and cancelled or replaced dialogs cannot apply stale confirmations',async t=>{
  formData(t);const h=calmHarness();await h.ui.handle('o:calmSetup');const original=h.form();
  await h.ui.handle('o:calmSetup');assert.throws(()=>h.ui.submit(original),/hết hiệu lực/);
  const cancelled=h.form();h.ui.cancel();assert.throws(()=>h.ui.submit(cancelled),/hết hiệu lực/);
  await h.ui.handle('o:calmSetup');const replaced=h.form();await h.ui.handle('o:configure:AUTO-03');assert.throws(()=>h.ui.submit(replaced),/hết hiệu lực/);
  await h.ui.handle('o:calmSetup');const run=h.ui.submit(h.form());h.c=character();const other=structuredClone(h.c);
  await assert.rejects(run(),/Nhân vật đã thay đổi/);assert.deepEqual(h.c,other);
  const raced=calmHarness();await raced.ui.handle('o:calmSetup');const pending=raced.ui.submit(raced.form()),replacement=character();
  raced.beforeMutation=()=>{raced.c=replacement};await assert.rejects(pending(),/Nhân vật đã thay đổi/);assert.deepEqual(raced.c,replacement);
});

test('calm setup: read-only buttons and every confirmation boundary respect writer ownership',async t=>{
  formData(t);
  for(const context of [{readonly:true},{writerStatus:{active:true,mine:false}},{slotInspection:{writer:{active:true,mine:false}}}]){
    const h=calmHarness(character(),context),before=structuredClone(h.c);
    const page=optimizationPage('automation',h.c,context),control=/<button[^>]*data-act="o:calmSetup"[^>]*>/.exec(page)?.[0];
    assert(control?.includes('disabled'));
    assert.match(calmSetupDialog(h.c,'test-token',context),/<button type="submit"[^>]* disabled>/);
    await assert.rejects(h.ui.handle('o:calmSetup'),/chỉ xem/);assert.deepEqual(h.c,before);assert.equal(h.mutationCount,0);
  }
  const h=calmHarness();await h.ui.handle('o:calmSetup');const form=h.form();h.context.readonly=true;
  assert.throws(()=>h.ui.submit(form),/chỉ xem/);assert.equal(h.mutationCount,0);
  const queued=calmHarness();await queued.ui.handle('o:calmSetup');const run=queued.ui.submit(queued.form());queued.context.readonly=true;
  await assert.rejects(run(),/chỉ xem/);assert.equal(queued.mutationCount,0);
  const raced=calmHarness();await raced.ui.handle('o:calmSetup');const pending=raced.ui.submit(raced.form()),before=structuredClone(raced.c);
  raced.beforeMutation=()=>{raced.context.writerStatus={active:true,mine:false}};
  await assert.rejects(pending(),/chỉ xem/);assert.deepEqual(raced.c,before);
});

test('calm setup: ordinary elapsed progress is accepted, while a failed transaction publishes no partial configuration',async t=>{
  formData(t);const c=character();ensureOptimization(c);const h=calmHarness(c);
  await h.ui.handle('o:calmSetup');const run=h.ui.submit(h.form());
  h.c.lastAt+=5000;h.c.optimization.automation.clock+=5000;h.c.optimization.automation.actions['AUTO-03'].count=7;
  await run();assert.equal(h.c.lastAt,now+5000);assert.equal(h.c.optimization.automation.actions['AUTO-03'].count,7);
  const full=character();ensureOptimization(full);full.optimization.journal.serial=Number.MAX_SAFE_INTEGER;
  const blocked=calmHarness(full),before=structuredClone(full);await blocked.ui.handle('o:calmSetup');
  await assert.rejects(blocked.ui.submit(blocked.form())(),/Nhật ký/);assert.deepEqual(blocked.c,before);assert.equal(blocked.mutationCount,1);
});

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

test('OPT10: active Thiên Cơ explains legacy automation priority without changing preferences or manual controls',async()=>{
  const c=character();ensureOptimization(c);c.autoBreak=true;c.dao.auto.practice=true;c.dao.auto.mastery=true;c.dao.auto.pages=true;c.trades.auto.enabled=true;
  const context={...ctx(),dao:{...newDaoScreen(),tab:'study'},trade:{...tradeScreen(),market:'auto'}};
  await preparePage('cultivate',c);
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

