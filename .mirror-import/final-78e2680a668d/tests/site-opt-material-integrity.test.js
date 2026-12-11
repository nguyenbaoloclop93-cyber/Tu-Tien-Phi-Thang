import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {stats} from '../dist/game/stats.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {performCompanion} from '../dist/game/companions.js';
import {give,take} from '../dist/game/trades/state.js';
import {debit} from '../dist/game/optimization/resources.js';
import {feedCompanion} from '../dist/game/optimization/adapter.js';
import {configureAutomation,setAutomationAction} from '../dist/game/optimization/state.js';
import {executeBudgeted} from '../dist/game/optimization/budget.js';
import {runAutomation,previewAutomationAction} from '../dist/game/optimization/automation.js';
import {companionUpgradeQuote,executeCompanionUpgrade} from '../dist/game/pham-gioi/companions.js';

const T=Date.UTC(2026,11,11,2),food='herb04_hoi_xuan';
const hooks={advanceInfo,breakthrough};
function make(){
 const c=createCharacter({name:'Phẩm chất vật tư',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'opt-material-integrity'},T);
 c.stage=37;c.realmLevel=migratedLevel(37);c.stones='100000';c.training=false;
 performCompanion(c,'petUnlock','bt_01',T);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.inventory[food]=0;return readSave(c);
}
function only(c,id,options={}){
 for(const x of Object.values(c.optimization.automation.actions))x.enabled=false;
 setAutomationAction(c,id,true,options,T);
 const category=id==='AUTO-02'?'cultivation':'companions';
 configureAutomation(c,{enabled:true,offline:true,strategy:'custom',weights:{cultivation:0,combat:0,equipment:0,companions:0,reserve:0,[category]:100},budget:{periodLimit:'100000',reserveStones:'0',reservePercent:0,protectBreakthrough:false,itemLimit:999}},T);
}
function economy(c){return structuredClone({stones:c.stones,inventory:c.inventory,qualities:c.trades.qualities,marks:c.trades.marks,rng:c.rng,companions:c.companions,missions:c.missions});}
function gate(minGrade,grade){
 const c=make();c.stage=8;c.realmLevel=60;c.dao.ascension={completed:[2],active:null,finalComplete:false};
 c.qi=String(advanceInfo(c).need);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.rng=1960;
 const id=advanceInfo(c).id;give(c,id,1,grade);only(c,'AUTO-02',{minGrade,minChance:0});return {c,id};
}

for(const grade of [null,0,1,2,3,4,5])test('manual OPT food consumes canonical lots and leaves a readable save: '+grade,()=>{
 const c=make();give(c,food,2,grade);const before=structuredClone(c),expected=structuredClone(c);
 take(expected,food,2);const quote=companionUpgradeQuote(c,{op:'feed',id:'bt_01'});assert(quote.available);assert.deepEqual(c,before);
 executeCompanionUpgrade(c,{op:'feed',id:'bt_01'},quote.token,T);
 assert.equal(c.inventory[food],0);assert.deepEqual(c.trades.qualities,expected.trades.qualities);assert.deepEqual(c.trades.marks,expected.trades.marks);
 assert.equal(c.companions.pets.bt_01.qi,50);assert.equal(BigInt(c.stones),BigInt(before.stones)-2n);
 assert.equal(c.rng,before.rng);assert.deepEqual(readSave(c),c);assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
});

test('OPT material debit follows canonical ungraded/low-quality ordering and pill mark trimming',()=>{
 const c=make();give(c,food,1);give(c,food,2,1);give(c,food,2,4);give(c,food,2,5);
 give(c,'hpPill',2,2,4);give(c,'hpPill',1,3,7);const expected=structuredClone(c);
 take(expected,food,2);take(expected,'hpPill',1);debit(c,3,{[food]:2,hpPill:1});
 assert.deepEqual(c.inventory,expected.inventory);assert.deepEqual(c.trades.qualities,expected.trades.qualities);assert.deepEqual(c.trades.marks,expected.trades.marks);
 assert.equal(c.trades.qualities[food][4],2);assert.equal(c.trades.qualities[food][5],2);assert.deepEqual(c.trades.marks.hpPill,{2:{4:1},3:{7:1}});readSave(c);
});

test('OPT debit preflights every material and protection before changing currency or any lot',()=>{
 for(const variant of ['insufficient','negative','locked','favorite','star','stones']){
  const c=make();give(c,food,3,2);give(c,'hpPill',1,3,5);
  if(variant==='locked')c.journey.locked.hpPill=true;
  if(variant==='favorite')c.trades.favorite.hpPill=true;
  if(variant==='star')(c.journey.bagStars??={}).hpPill=true;
  const before=structuredClone(c),n=variant==='insufficient'?2:variant==='negative'?-1:1;
  assert.throws(()=>debit(c,variant==='stones'?1000000:2,{[food]:2,hpPill:n}));assert.deepEqual(c,before,variant);
 }
 const c=make(),before=structuredClone(c);debit(c,0,{[food]:0,unusedZeroQuantity:0});assert.deepEqual(c,before);readSave(c);
});

test('graded food succeeds through the strict settlement boundary and a subsequent save reload',async()=>{
 const c=make();give(c,food,2,2);c.extensionForFuture={preserved:[3,'food']};let stored=structuredClone(c),commits=0;
 const edit=async(id,change)=>{assert.equal(id,c.id);const draft=readSave(structuredClone(stored)),value=change(draft);stored=structuredClone(readSave(draft));return {c:structuredClone(stored),value,revision:++commits};};
 await settleSlot(edit,c.id,T,false,draft=>feedCompanion(draft,'bt_01',T));
 assert.equal(commits,1);assert.equal(stored.inventory[food],0);assert.equal(stored.companions.pets.bt_01.qi,50);
 assert.deepEqual(stored.trades.qualities[food],{});assert.deepEqual(stored.extensionForFuture,c.extensionForFuture);assert.equal(stored.saveVersion,8);
 assert.deepEqual(readSave(JSON.parse(JSON.stringify(stored))),stored);
});

test('OPT AUTO food accepts ordinary lots, retains rare lots and records one real payment online or offline',()=>{
 for(const offline of [false,true])for(const grade of [null,0,1,2,3]){
  const c=make();give(c,food,2,grade);give(c,food,1,4);give(c,food,1,5);only(c,'AUTO-19',{beast:'bt_01'});
  const before=BigInt(c.stones),result=runAutomation(c,T,offline,hooks);assert.equal(result.executed,1,c.optimization.automation.actions['AUTO-19'].reason);
  assert.equal(c.companions.pets.bt_01.qi,50);assert.equal(c.inventory[food],2);assert.deepEqual(c.trades.qualities[food],{4:1,5:1});
  assert.equal(BigInt(c.stones),before-2n);assert.equal(c.optimization.automation.ledger.items[food],2);assert.equal(c.optimization.automation.ledger.spent,'2');
  const once=structuredClone(c);assert.equal(runAutomation(c,T,offline,hooks).ran,false);assert.deepEqual(c,once);readSave(c);
 }
});

test('OPT AUTO refuses rare food atomically while explicit manual feeding remains available',()=>{
 for(const grade of [4,5])for(const ordinary of [0,1]){
  const c=make();give(c,food,2,grade);if(ordinary)give(c,food,ordinary,2);only(c,'AUTO-19',{beast:'bt_01'});
  const before=structuredClone(c),result=executeBudgeted(c,'AUTO-19',{stones:2,items:{[food]:2}},x=>feedCompanion(x,'bt_01',T),T,hooks);
  assert.equal(result.ok,false);assert.match(result.reason,/phẩm chất|phẩm quý/);assert.deepEqual(c,before);
  const auto=runAutomation(c,T,true,hooks);assert.equal(auto.executed,0);assert.deepEqual(economy(c),economy(before));
  assert.equal(c.optimization.automation.actions['AUTO-19'].count,0);assert.equal(c.optimization.automation.ledger.spent,'0');
  feedCompanion(c,'bt_01',T);assert.equal(c.companions.pets.bt_01.qi,50);assert.equal(c.inventory[food],ordinary);readSave(c);
 }
});

test('AUTO breakthrough rare opt-in is bound to its selected gate pill and minimum grade',()=>{
 for(const [minGrade,grade,allowed] of [[1,4,false],[3,5,false],[4,4,true],[4,5,true],[5,5,true]]){
  const {c,id}=gate(minGrade,grade),before=structuredClone(c),manual=structuredClone(c);assert(advanceInfo(c,minGrade).ready);
  manual.autoBreak=false;breakthrough(manual,T,minGrade);
  const result=runAutomation(c,T,false,hooks);assert.equal(result.executed,Number(allowed),c.optimization.automation.actions['AUTO-02'].reason);
  if(allowed){for(const key of ['rng','stage','realmLevel','qi','stones','inventory'])assert.deepEqual(c[key],manual[key],key);assert.deepEqual(c.trades.qualities,manual.trades.qualities);assert.equal(c.trades.qualities[id]?.[grade]||0,0);}
  else{assert.deepEqual(economy(c),economy(before));assert.equal(c.qi,before.qi);assert.equal(c.stage,before.stage);}
  readSave(c);
 }
});

test('allowing one rare gate pill never authorizes other rare materials or a second pill',()=>{
 for(const variant of ['extra-material','second-pill','wrong-action','no-hook']){
  const {c,id}=gate(4,4);give(c,food,1,4);if(variant==='second-pill')give(c,id,1,4);
  if(variant==='wrong-action')configureAutomation(c,{weights:{cultivation:50,combat:0,equipment:0,companions:50,reserve:0}},T);
  const before=structuredClone(c),q=previewAutomationAction(c,'AUTO-02',c.optimization.automation.actions['AUTO-02'].options,T,hooks);
  const items={...q.items,...(variant==='extra-material'?{[food]:1}:{}),...(variant==='second-pill'?{[id]:2}:{})};
  const result=executeBudgeted(c,variant==='wrong-action'?'AUTO-19':'AUTO-02',{stones:q.stones,items},draft=>{
   if(variant==='extra-material')take(draft,food,1);if(variant==='second-pill')take(draft,id,1);draft.autoBreak=false;return breakthrough(draft,T,4);
  },T,variant==='no-hook'?{}:hooks,true);
  assert.equal(result.ok,false,variant);assert.match(result.reason,/phẩm chất|phẩm quý/,variant);assert.deepEqual(c,before,variant);
 }
});

test('AUTO preview refuses a rare selected gate pill even when a lower ineligible grade is present',()=>{
 const {c,id}=gate(3,4);give(c,id,1,2);const before=structuredClone(c);
 const q=previewAutomationAction(c,'AUTO-02',c.optimization.automation.actions['AUTO-02'].options,T,hooks);
 assert.equal(q.ready,false);assert.match(q.reason,/phẩm chất/);assert.deepEqual(c,before);
});

test('AUTO post-action validation rejects rare consumption hidden by an otherwise affordable quote',()=>{
 const c=make();give(c,food,2,2);give(c,food,1,4);only(c,'AUTO-19',{beast:'bt_01'});const before=structuredClone(c);let called=0;
 const result=executeBudgeted(c,'AUTO-19',{stones:0,items:{[food]:1}},draft=>{called++;take(draft,food,1,4);draft.rng++;},T,hooks);
 assert.equal(called,1);assert.equal(result.ok,false);assert.match(result.reason,/phẩm chất/);assert.deepEqual(c,before);
});

test('a rare gate minimum never allows rare novice materials and uses current workflow options',()=>{
 const c=createCharacter({name:'Nguyên liệu nhập môn',root:'kim',avatar:'son',body:'pham',origin:'pham',gender:'Nam',talent:'kiem',seed:'novice-opt',difficulty:'normal'},T);
 c.stones='10000';c.training=false;only(c,'AUTO-02',{minGrade:4,minChance:0});
 const gateInfo=advanceInfo(c,4);assert(gateInfo.novice);for(const row of gateInfo.materials){c.inventory[row.id]=0;give(c,row.id,row.count,4);}
 const before=economy(c),result=runAutomation(c,T,false,hooks);assert.equal(result.executed,0);assert.deepEqual(economy(c),before);assert.equal(c.realmLevel,0);
 const major=gate(1,4),a=major.c.optimization.automation.actions['AUTO-02'];a.enabled=false;a.options.minGrade=4;
 const selected=advanceInfo(major.c,4),quote={stones:selected.cost,items:{[major.id]:1}};
 const applied=executeBudgeted(major.c,'AUTO-02',quote,draft=>breakthrough(draft,T,4),T,hooks,true);
 assert.equal(applied.ok,true,applied.reason);assert.equal(major.c.inventory[major.id],0);readSave(major.c);
});

test('existing optional phase pills retain the same narrow explicit AUTO grade opt-in',()=>{
 for(const [stage,realmLevel,realm] of [[4,60,1],[20,50,5]])for(const minGrade of [1,4]){
  const c=createCharacter({name:'Đan tự chọn',root:'kim',avatar:'son',body:'pham',origin:'pham',gender:'Nam',talent:'kiem',seed:'optional-opt',difficulty:'normal'},T);
  c.stage=stage;c.realmLevel=realmLevel;c.stones='100000';c.training=false;c.breakPlan={optionalPill:true};
  c.dao.ascension={completed:[realm],active:null,finalComplete:false};c.qi=String(advanceInfo(c,4).need);
  const id=advanceInfo(c,4).id;give(c,id,1,4);only(c,'AUTO-02',{minGrade,minChance:0});readSave(c);
  const info=advanceInfo(c,minGrade);assert(info.ready&&!info.required&&!info.novice&&!info.minor);
  const before=structuredClone(c),manual=structuredClone(c);manual.autoBreak=false;breakthrough(manual,T,minGrade);
  const result=runAutomation(c,T,false,hooks);assert.equal(result.executed,Number(minGrade===4));
  if(minGrade===4){for(const key of ['rng','stage','realmLevel','qi','stones','inventory'])assert.deepEqual(c[key],manual[key],key);assert.deepEqual(c.trades.qualities,manual.trades.qualities);}
  else assert.deepEqual(economy(c),economy(before));readSave(c);
 }
});
