import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {give} from '../dist/game/trades/state.js';
import {sectViewModel,performSectAction,validSect} from '../dist/game/sect/index.js';
import {sectView} from '../dist/ui/sect-views.js';
import {sectControls} from '../dist/ui/sect-actions.js';
import {content,registerSectView} from '../dist/ui/views.js';

const T=Date.UTC(2026,11,10,3);
function player(stage=5){const c=createCharacter({name:'Tông môn UI',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'sect-ui-synthetic',difficulty:'normal'},T);c.stage=stage;c.stones='10000';return c;}
function command(c,kind,args={}){return performSectAction(c,kind,args,{expectedRevision:sectViewModel(c).revision,requestId:crypto.randomUUID(),now:c.lastAt});}
function member(){const c=player();command(c,'join',{sectId:'thanhvan'});return c;}
function founder(name='Thanh Vân UI'){const c=player(13);give(c,'ore04_thiet',30);give(c,'herb04_tu_linh',30);command(c,'found',{name});return c;}
function formData(t){t.mock.method(globalThis,'FormData',function(form){return {get:key=>form.fields?.[key]??null,has:key=>Object.hasOwn(form.fields||{},key)}});}
function harness(initial){
  let c=initial,html='',closes=0,mutationHook=null;
  const ui=sectControls({get:()=>c,show:value=>{html=value},close:()=>{closes++},refresh(){},notify(){},mutate:async fn=>{if(mutationHook)mutationHook();return fn(c,c.lastAt)}});
  return {ui,get c(){return c},set c(value){c=value},get html(){return html},get closes(){return closes},set beforeMutation(fn){mutationHook=fn},form(fields={}){const id=/<form id="([^"]+)"/.exec(html)?.[1],token=/data-sect-token="([^"]+)"/.exec(html)?.[1];assert(id&&token,'dialog exposes a bound form');return {id,dataset:{sectToken:token},fields}}};
}

test('sect UI is pure for new, member and founded states, and keeps section navigation within the app route',()=>{
  for(const c of [player(0),member(),founder()]){
    const before=structuredClone(c),first=sectView(c,c.lastAt),second=sectView(c,c.lastAt);
    assert.equal(first,second);assert.deepEqual(c,before);
    assert.match(first,/Khai Tông Lập Phái/);assert(!/undefined|NaN|Infinity/.test(first));
    assert.match(first,/data-act="sect:scroll:sect-options"/);assert(!/href="#sect-/.test(first));
    assert.match(first,/aria-label="Các mục tông môn"/);
  }
  const c=player(0),html=sectView(c);assert.equal(c.sect,undefined);
  assert.match(html,/<button[^>]+data-act="sect:join:thanhvan"[^>]*disabled/);
  assert.match(html,/Luyện Khí/);assert.match(html,/Kim Đan/);
});

test('sect task screen shows counted receipts, actual progress, daily cap and accessible bounds',()=>{
  const c=member();command(c,'acceptTask',{taskId:'hunt'});c.wins+=3;
  let html=sectView(c);assert.match(html,/aria-label="Tiến độ nhiệm vụ" aria-valuemin="0" aria-valuemax="3" aria-valuenow="3"/);
  command(c,'claimTask');html=sectView(c);
  assert.match(html,/1 \/ 3 thưởng hôm nay/);assert(!html.includes('hunt / 3'));
  assert.match(html,/Đã nhận thưởng/);assert.match(html,/Cống hiến có thể dùng/);
});

test('sect read-only views disable every mutation while preserving navigation and writer takeover',()=>{
  const joining=player(13);give(joining,'ore04_thiet',20);give(joining,'herb04_tu_linh',20);
  const joined=member();joined.stage=13;joined.sect.memberships.thanhvan.contribution=100;joined.sect.memberships.thanhvan.merit=100;
  give(joined,'ore04_thiet',20);
  const claiming=structuredClone(joined);command(claiming,'acceptTask',{taskId:'hunt'});claiming.wins+=3;
  const home=founder();command(home,'recruit',{roleId:'herb'});command(home,'recruit',{roleId:'miner'});
  command(home,'assign',{discipleId:'disciple2',assignmentId:'ore'});home.lastAt+=60*60000;
  const returning=structuredClone(home);command(returning,'leave',{confirm:true});returning.lastAt=sectViewModel(returning).switchReadyAt;
  const allButtons=html=>[...html.matchAll(/<button\b[^>]*>/g)].map(match=>match[0]);
  const mutation=html=>allButtons(html).filter(button=>/data-act="sect:/.test(button)&&!/data-act="sect:scroll:/.test(button));
  const tested=new Set();
  for(const c of [joining,joined,claiming,home,returning]){
    const before=structuredClone(c),editable=sectView(c),enabled=mutation(editable).filter(button=>!button.includes(' disabled'));
    assert(enabled.length>0,'fixture has real available mutations');
    for(const button of enabled)tested.add(/data-act="sect:([^:"]+)/.exec(button)[1]);
    for(const ctx of [{readonly:true},{readonly:false,writerStatus:{active:true,mine:false}},{slotInspection:{writer:{active:true,mine:false}}}]){
      const html=sectView(c,c.lastAt,ctx);
      assert.match(html,/data-sect-readonly/);
      for(const button of mutation(html))assert(button.includes(' disabled'),button);
      for(const button of allButtons(html).filter(button=>/data-act="sect:scroll:|data-nav=/.test(button)))assert(!button.includes(' disabled'),button);
      assert.equal(mutation(html).length,mutation(editable).length,'read-only retains the actual action explanations');
    }
    assert.equal(sectView(c,c.lastAt,{writerStatus:{active:true,mine:true}}),editable);
    assert.equal(sectView(c,c.lastAt,{writerStatus:{active:false,mine:false}}),editable);
    assert.deepEqual(c,before);
  }
  for(const kind of ['join','found','promote','stipend','leave','acceptTask','claimTask','donate','buy','upgradeBuilding','recruit','assign','claimAssignment'])assert(tested.has(kind),'an available '+kind+' action was exercised');
  registerSectView(sectView);
  const html=content('sect',claiming,{readonly:true,writerStatus:{active:true,mine:false}});
  const takeover=allButtons(html).find(button=>button.includes('data-act="storageTakeover"'));
  assert(takeover&&!takeover.includes(' disabled'),'the existing shell takeover action remains available');
  assert.match(html,/data-nav="combat"/);
});

test('sect names and disciple names are escaped in all rendered text and pure dialog previews',async()=>{
  const c=founder('<svg onload=alert(1)>');command(c,'recruit',{roleId:'herb'});c.sect.founded.disciples[0].name='<img src=x onerror=1>';
  const before=structuredClone(c),html=sectView(c);
  assert.match(html,/&lt;svg onload=alert\(1\)&gt;/);assert.match(html,/&lt;img src=x onerror=1&gt;/);
  assert(!html.includes('<svg onload='));assert(!html.includes('<img src=x'));assert.deepEqual(c,before);
  const h=harness(c);await h.ui.handle('sect:assign:disciple1:herbs');
  assert.match(h.html,/&lt;img src=x onerror=1&gt;/);assert(!h.html.includes('<img src=x'));assert.deepEqual(c,before);
});

test('membership confirmation requires the displayed nonce and consumes it before a second submit can queue',async t=>{
  formData(t);const h=harness(player());await h.ui.handle('sect:join:thanhvan');
  const form=h.form(),before=structuredClone(h.c);
  assert.throws(()=>h.ui.submit({...form,dataset:{sectToken:'forged'}}),/hết hiệu lực/);assert.deepEqual(h.c,before);
  const run=h.ui.submit(form);assert.throws(()=>h.ui.submit(form),/hết hiệu lực/);await run();
  assert.equal(h.c.sect.activeId,'thanhvan');assert.equal(h.c.sect.revision,1);assert.equal(h.closes,1);assert(validSect(h.c));
  const after=structuredClone(h.c);await assert.rejects(run(),/hết hiệu lực/);assert.deepEqual(h.c,after);
});

test('queued membership action rejects a changed character both before and inside the save callback',async t=>{
  formData(t);const h=harness(player());await h.ui.handle('sect:join:thanhvan');const run=h.ui.submit(h.form());
  h.c=player();const before=structuredClone(h.c);await assert.rejects(run(),/Nhân vật đã thay đổi/);assert.deepEqual(h.c,before);
  const next=harness(player());await next.ui.handle('sect:join:thanhvan');const queued=next.ui.submit(next.form()),replacement=player();
  next.beforeMutation=()=>{next.c=replacement};const other=structuredClone(replacement);
  await assert.rejects(queued(),/Nhân vật đã thay đổi/);assert.deepEqual(next.c,other);
});

test('dialog replacement, cancel, revision changes and day rollover invalidate pending submissions',async t=>{
  formData(t);
  const h=harness(player());await h.ui.handle('sect:join:thanhvan');const old=h.form();await h.ui.handle('sect:join:linhduoc');
  assert.throws(()=>h.ui.submit(old),/hết hiệu lực/);const fresh=h.form();await h.ui.handle('sect:cancel');assert.throws(()=>h.ui.submit(fresh),/hết hiệu lực/);
  const m=harness(member());await m.ui.handle('sect:leave');const leave=m.form({acknowledge:'on'});command(m.c,'stipend');
  const before=structuredClone(m.c);assert.throws(()=>m.ui.submit(leave),/Tông môn đã thay đổi/);assert.deepEqual(m.c,before);
  const day=harness(member());await day.ui.handle('sect:leave');const form=day.form({acknowledge:'on'});day.c.lastAt+=86400000;
  assert.throws(()=>day.ui.submit(form),/sang ngày mới/);
});

test('donation editor previews exact quantities without spending, then atomically confirms the displayed offer',async t=>{
  formData(t);const c=member();give(c,'ore04_thiet',20);const h=harness(c),before=structuredClone(c);
  await h.ui.handle('sect:donate:ore04_thiet');assert.match(h.html,/step="2"/);
  assert.throws(()=>h.ui.submit(h.form({quantity:'3'})),/bội số/);assert.deepEqual(c,before);
  await h.ui.submit(h.form({quantity:'10'}))();assert.deepEqual(c,before);assert.match(h.html,/10/);
  await h.ui.submit(h.form())();assert.equal(c.inventory.ore04_thiet,10);assert.equal(c.sect.memberships.thanhvan.contribution,5);assert.equal(c.sect.memberships.thanhvan.merit,5);
  assert(validSect(c));
});

test('a protected item added after the preview prevents a donation without changing balances',async t=>{
  formData(t);const c=member();give(c,'ore04_thiet',20);const h=harness(c);
  await h.ui.handle('sect:donate:ore04_thiet');await h.ui.submit(h.form({quantity:'2'}))();const run=h.ui.submit(h.form());
  c.journey.locked.ore04_thiet=true;const before=structuredClone(c);
  await assert.rejects(run(),/bảo vệ|khóa/);assert.deepEqual(c,before);
});

test('founding validates a bounded name and confirms it separately, leave requires explicit acknowledgement',async t=>{
  formData(t);const c=player(13);give(c,'ore04_thiet',10);give(c,'herb04_tu_linh',10);const h=harness(c),before=structuredClone(c);
  await h.ui.handle('sect:found');assert.match(h.html,/maxlength="32"/);
  assert.throws(()=>h.ui.submit(h.form({name:'x'.repeat(33)})),/32/);assert.deepEqual(c,before);
  await h.ui.submit(h.form({name:'  Tông môn <b>  '}))();assert.match(h.html,/Tông môn &lt;b&gt;/);assert.deepEqual(c,before);
  await h.ui.submit(h.form())();assert.equal(c.sect.founded.name,'Tông môn <b>');assert.equal(c.stones,'9500');
  await h.ui.handle('sect:leave');assert.throws(()=>h.ui.submit(h.form()),/xác nhận/);
  await h.ui.submit(h.form({acknowledge:'on'}))();assert.equal(c.sect.activeId,null);assert.equal(c.sect.founded.name,'Tông môn <b>');
});

test('disciple assignments remain explicit timed work and claims update the actual slot once',async t=>{
  formData(t);const c=founder();command(c,'recruit',{roleId:'herb'});const h=harness(c),beforeItem=c.inventory.herb04_hoi_xuan||0;
  await h.ui.handle('sect:assign:disciple1:herbs');assert.match(h.html,/30 phút/);await h.ui.submit(h.form())();
  assert.equal(c.inventory.herb04_hoi_xuan||0,beforeItem);assert.match(sectView(c),/Còn 30 phút/);
  c.lastAt+=30*60000;assert.match(sectView(c),/Đã trở về/);await h.ui.handle('sect:claimAssignment:disciple1');
  assert.equal(c.inventory.herb04_hoi_xuan,beforeItem+1);const after=structuredClone(c);
  await assert.rejects(h.ui.handle('sect:claimAssignment:disciple1'),/chưa có kết quả/);assert.deepEqual(c,after);
});
