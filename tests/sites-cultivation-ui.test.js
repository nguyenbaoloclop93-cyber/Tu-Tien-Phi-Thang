import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,advanceInfo,stats,breakthrough,startBattle} from '../dist/game/engine.js';
import {combatView} from '../dist/ui/adventure-views.js';
import {cultivation} from '../dist/ui/cultivate-view.js';
import {cultivationControls} from '../dist/ui/cultivation-actions.js';
import {content} from '../dist/ui/views.js';
import {readSave} from '../dist/game/storage.js';
import {ASCENSION_TRIALS} from '../dist/game/ascension-trials.js';
import {cultivationEstimate} from '../dist/ui/optimization-views.js';

const T=Date.UTC(2026,11,10,3);
const make=()=>createCharacter({name:'Tu luyện Site QA',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'beta-cultivation-ui'},T);
const tag=(html,command)=>[...html.matchAll(/<button\b[^>]*>/g)].map(x=>x[0]).find(x=>x.includes('data-act="'+command+'"'));
function controls(c,extra={}){
  const state={c,ctx:{dao:{}},routes:[],sources:[],notices:[],refreshes:0};
  state.ui=cultivationControls({ctx:state.ctx,get:()=>state.c,mutate:async fn=>fn(state.c,state.c.lastAt),refresh:()=>state.refreshes++,go:r=>state.routes.push(r),notify:n=>state.notices.push(n),showSource:async id=>state.sources.push(id),...extra});
  return state;
}
function major(){const c=make();c.stage=4;c.realmLevel=60;c.qi=String(advanceInfo(c).need);c.stones='10000';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c;}

test('Beta novice screen shows actual materials, variable critical chance and no legacy free-minor or midcombat claims',()=>{
  const c=make(),before=structuredClone(c),html=cultivation(c);
  assert.match(html,/data-novice-materials/);
  assert.match(html,/Không tiêu hao tu vi và linh thạch/);
  assert.match(html,/data-act="codexItem:goods:herb"/);
  assert.match(html,/5% · \+50% khi bạo kích/);
  assert.match(html,/data-plan="qiReserve"/);
  assert.doesNotMatch(html,/10% mỗi giây · ×2|Có thể đột phá mọi lúc/);
  assert.equal(cultivationEstimate(c).eta,'Thu thập nguyên liệu');
  assert.deepEqual(c,before,'Rendering must not spend, roll, migrate or change a character');
  assert.match(cultivation(null),/data-act="create"/);
});

test('major gate UI exposes every missing prerequisite and reachable free preparation',async()=>{
  const c=major();c.dao.resolve=0;c.dao.mind=0;c.dao.demons=70;
  const html=cultivation(c),s=controls(c);
  assert.match(html,/Đại khảo nghiệm/);
  assert.match(tag(html,'ascStart'),/disabled/);
  assert.match(html,/data-act="preparationSource:resolve"/);
  assert.match(html,/data-act="preparationCalm"/);
  assert.match(html,/phiên \/ .* giây/);
  await s.ui.handle('preparationSource:resolve');
  assert.equal(s.ctx.dao.tab,'roots');assert.deepEqual(s.routes,['dao']);
  await s.ui.handle('preparationMode');assert.equal(s.ctx.dao.tab,'roots');
  assert.equal(await s.ui.handle('unknown'),false);
});

test('free preparation uses engine transaction and completes before perfect breakthrough is available',async()=>{
  const c=major();c.dao.foundationMode='perfect';c.dao.resolve=8;c.dao.demons=10;
  const s=controls(c),beforeStones=c.stones,beforeInventory=structuredClone(c.inventory);
  await s.ui.handle('preparationCalm');
  assert.equal(c.dao.study.type,'calm');
  assert.equal(c.stones,beforeStones);assert.deepEqual(c.inventory,beforeInventory);
  assert.match(tag(cultivation(c),'preparationCalm'),/disabled/);
  assert.match(tag(cultivation(c),'break'),/disabled/);
  advance(c,T+30000);
  assert.equal(c.dao.study,null);assert.equal(c.dao.perfectStage,c.stage);
  assert.equal(c.dao.resolve,10);assert.equal(c.dao.demons,0);
  assert.equal(readSave(c).dao.perfectStage,c.stage);
});

test('trial buttons execute the real three-step Beta trial and persist a single completion',async()=>{
  const c=major();c.dao.resolve=8;c.dao.mind=0;
  const s=controls(c),realm=advanceInfo(c).ascent.realm;
  await s.ui.handle('ascStart');
  for(const [label,choice] of ASCENSION_TRIALS[realm].steps){
    const html=cultivation(c);assert.ok(html.includes(label));assert.ok(tag(html,'ascChoice:'+choice));
    await s.ui.handle('ascChoice:'+choice);
  }
  assert.deepEqual(c.dao.ascension.completed,[realm]);assert.equal(c.dao.ascension.active,null);
  assert.equal(advanceInfo(c).ready,true);assert.doesNotMatch(tag(cultivation(c),'break'),/disabled/);
  assert.deepEqual(readSave(c).dao.ascension.completed,[realm]);
  await assert.rejects(s.ui.handle('ascChoice:stabilize'));
  assert.deepEqual(c.dao.ascension.completed,[realm]);
  assert.equal(breakthrough(c,T),true);
  assert.equal(c.realmLevel,1);
});

test('busy and read-only screens disable breakthrough and trial actions',()=>{
  const c=major();c.dao.resolve=100;c.dao.mind=100;c.journey.farm.active=true;
  let html=cultivation(c);assert.match(tag(html,'break'),/disabled/);assert.match(tag(html,'ascStart'),/disabled/);
  assert.match(html,/kết thúc chiến đấu/);
  c.journey.farm.active=false;
  html=content('cultivate',c,{readonly:true,writerStatus:{mine:false,active:true},sessionLogs:[]});
  assert.match(tag(html,'ascStart'),/disabled/);
  assert.match(tag(html,'preparationCalm'),/disabled/);
});

test('source links use the selected gate and delayed preparation cannot target another character',async()=>{
  const c=make(),s=controls(c);c.inventory.herb=0;
  await s.ui.handle('preparationSource:herb');assert.deepEqual(s.sources,['herb']);
  const another=make();let writes=0;
  const guarded=controls(c,{mutate:async fn=>{writes++;return fn(another,T);}});
  await assert.rejects(guarded.ui.handle('preparationCalm'),/Nhân vật đã thay đổi/);
  assert.equal(writes,1);assert.equal(another.dao.study,null);
});

test('combat screen offers validated manual breakthrough during a live fight and retains study and writer gates',()=>{
  const c=make(),ctx={speed:1};c.inventory.herb=3;
  let html=combatView(c,ctx);
  assert.doesNotMatch(html,/Đột phá trong trận/);
  assert.doesNotMatch(tag(html,'break'),/disabled/);
  c.dao.study={type:'calm',target:'calm',left:30000};
  html=combatView(c,ctx);
  for(const command of ['break','fight:wolf','farmStart'])assert.match(tag(html,command),/disabled/);
  assert.match(html,/Hãy kết thúc bế quan trước/);
  c.dao.study=null;startBattle(c,'wolf',T);html=combatView(c,ctx);
  assert.doesNotMatch(tag(html,'break'),/disabled/);
  assert.match(html,/Đột phá trong trận/);
  c.battle=null;html=combatView(c,{...ctx,readonly:true});
  for(const command of ['break','train','fight:wolf','farmStart'])assert.match(tag(html,command),/disabled/);
});
