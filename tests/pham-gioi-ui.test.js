import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {PG_TABS,phamGioiPage} from '../dist/ui/pham-gioi-views.js';
import {navs,content,sidebar} from '../dist/ui/views.js';
import {phamGioiControls} from '../dist/ui/pham-gioi-actions.js';
import {configureProductionGoals,saveProductionGoal} from '../dist/game/pham-gioi/resources.js';
import {configureAutomation} from '../dist/game/optimization/state.js';
import {RECIPES} from '../dist/game/trades/production.js';
import {configureResourceReserves} from '../dist/game/pham-gioi/resources.js';
import {consume,startBattle} from '../dist/game/combat.js';
import {HERBS} from '../dist/game/trades/catalog.js';
import {ENEMIES} from '../dist/game/world.js';
import {learnJob} from '../dist/game/trades/state.js';
import {newTrades} from '../dist/game/trades/state.js';
import {createPersonalGoal} from '../dist/game/pham-gioi/progress.js';

const T=1740000000000;
const make=()=>createCharacter({name:'<img src=x onerror=1>',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'r3-ui'},T);
test('all eight R3 views render current saves without changing state, time, RNG or metadata',()=>{
 const c=make(),before=structuredClone(c);
 for(const tab of Object.keys(PG_TABS)){const html=phamGioiPage(c,{pgTab:tab});assert.ok(html.length>500,tab);assert.ok(!html.includes('undefined'),tab);assert.deepEqual(c,before,tab);}
 assert.ok(Object.hasOwn(navs,'phamgioi'));assert.match(sidebar('phamgioi',c),/data-nav="phamgioi"/);
 assert.match(content('phamgioi',c,{pgTab:'plans'}),/pg-workflow/);
});
test('goal names are escaped and readonly pages disable all gameplay forms',()=>{
 const c=make();createPersonalGoal(c,{name:'<img src=x onerror=1>',kind:'wins',target:3},T);
 const html=phamGioiPage(c,{pgTab:'goals',readonly:true});
 assert.ok(html.includes('&lt;img src=x onerror=1&gt;'));assert.ok(!html.includes('<img src=x onerror=1>'));
 assert.match(html,/<fieldset class="pg-content" disabled>/);
});
test('readonly controls and invalid tab requests never reach the mutation hook',async()=>{
 const c=make();let writes=0;
 const ui=phamGioiControls({ctx:{readonly:true},get:()=>c,mutate:async()=>{writes++},refresh(){},notify(){},show(){},close(){},go(){}});
 await assert.rejects(ui.handle('pg:track'),/chỉ xem/);
 await assert.rejects(ui.handle('pg:tab:unknown'),/không tồn tại/);assert.equal(writes,0);
 assert.equal(await ui.handle('unrelated'),false);
});
test('telemetry and malformed battle observations cannot poison a reload',()=>{
 const c=make();c.phamGioi={version:1};advance(c,T+10000);assert.deepEqual(readSave(c),c);
 c.phamGioi.cultivation.criticalMs=c.phamGioi.cultivation.observedMs+1;assert.throws(()=>readSave(c),/không hợp lệ/);
});

test('pause all stops production as well as existing automation and leaves paid queue intact',async()=>{
 const c=make();configureProductionGoals(c,{enabled:true,offline:true},T);configureAutomation(c,{enabled:true,offline:true},T);c.autoBreak=true;c.trades.auto.enabled=true;
 const before=structuredClone(c.trades.queue);
 const ui=phamGioiControls({ctx:{},get:()=>c,mutate:async fn=>fn(c,T),refresh(){},notify(){},show(){},close(){},go(){}});
 await ui.handle('pg:pauseAll');
 assert.equal(c.phamGioi.resources.production.enabled,false);assert.equal(c.optimization.automation.enabled,false);assert.equal(c.autoBreak,false);assert.equal(c.trades.auto.enabled,false);assert.deepEqual(c.trades.queue,before);readSave(c);
});
test('new goal forms use keyed gear targets and stock search permits an empty query',()=>{
 const c=make(),html=phamGioiPage(c,{pgTab:'goals'});
 assert.match(html,/name="kindKey8"/);assert.doesNotMatch(html,/value="gear_plus\|"/);
 const query=html.match(/<input name="query"[^>]*>/)?.[0];assert(query);assert(!query.includes('required'));
 assert.match(phamGioiPage(c,{pgTab:'resources'}),/pg-productionConfig/);
 assert.match(phamGioiPage(c,{pgTab:'tower'}),/20/);
});
test('a purpose reserve blocks manual and battle automatic pill use without stopping combat time',()=>{
 const c=make();c.inventory.hpPill=3;configureResourceReserves(c,{stones:'0',items:{hpPill:3}},T);
 c.hp=1;assert.throws(()=>consume(c,'hpPill',T),/dự trữ/);assert.equal(c.inventory.hpPill,3);
 const enemy=Object.values(ENEMIES).find(x=>x.area===c.journey.area&&x.rank==='normal');assert(enemy);
 c.hp=100;startBattle(c,enemy.id,T);c.battle.strategy.hp=100;c.battle.strategy.retreat=0;c.battle.p.hp=1;c.hp=1;
 const now=readSave(c);assert.doesNotThrow(()=>advance(now,T+5000));assert.equal(now.inventory.hpPill,3);assert(now.lastAt>T);
});

test('harvest UI explains a blocked full-bag reward and keeps its original pending field',async()=>{
 const c=make(),id=HERBS[0].id;c.stage=9;c.realmLevel=1;learnJob(c,'garden');c.trades.field[0]={id,age:60000,ms:60000,water:false,fertilizer:false};c.inventory[id]=999999999;
 const field=structuredClone(c.trades.field[0]);let modal='';
 const ui=phamGioiControls({ctx:{},get:()=>c,mutate:async fn=>fn(c,T),refresh(){},notify(){},show(html){modal=html},close(){},go(){}});
 await ui.handle('pg:harvest');assert.match(modal,/Phần còn chờ/);assert.match(modal,/đầy|giới hạn/);assert.deepEqual(c.trades.field[0],field);assert.equal(c.inventory[id],999999999);readSave(c);
});
