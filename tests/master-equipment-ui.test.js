import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {GOODS} from '../dist/game/items.js';
import {makeGear,findGear,enhance,enhanceQuick,refineGear,refineQuick,temperGear,socketGem,transferEnhancement,enhancementTransferInfo} from '../dist/game/equipment.js';
import {enhancementTransferTargets,enhancementTransferDialog,itemDialog} from '../dist/ui/adventure-views.js';
import {adventureControls} from '../dist/ui/adventure-actions.js';

const T=1760000000000;
function ready(){
 const c=createCharacter({name:'Kiểm tra lò rèn',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'equipment-qa'},T);
 c.stage=40;c.realmLevel=migratedLevel(40);c.stones='99999999';
 for(const key of Object.keys(GOODS))c.inventory[key]=10000;
 return c;
}
function pair(){const c=ready(),source=makeGear(c,'kiemTruc',0,'QA',T),target=makeGear(c,'kiemTruc',1,'QA',T);source.plus=10;target.plus=2;return {c,source,target};}

test('quick enhancement/refinement count requested attempts even near their caps',()=>{
 const c=ready(),g=makeGear(c,'kiemTruc',0,'QA',T);g.plus=48;g.refine=24;
 c.rng=1000;const upgrade=enhanceQuick(c,g.uid,5,T);
 assert.deepEqual(upgrade,{attempts:5,gained:0,from:48,to:48});
 c.rng=1000;const refine=refineQuick(c,g.uid,5,T);
 assert.deepEqual(refine,{attempts:5,gained:0,from:24,to:24});
 c.rng=2000;assert.equal(enhanceQuick(c,g.uid,1,T).to,49);
 c.rng=2000;assert.equal(enhanceQuick(c,g.uid,100,T).attempts,1);assert.equal(g.plus,50);
 c.rng=2000;assert.equal(refineQuick(c,g.uid,100,T).attempts,1);assert.equal(g.refine,25);
 const before=structuredClone(c);assert.throws(()=>enhanceQuick(c,g.uid,1,T),/tối đa/);assert.throws(()=>refineQuick(c,g.uid,1,T),/tối đa/);assert.deepEqual(c,before);
 const other=makeGear(c,'kiemTruc',0,'QA',T);c.rng=1000;
 assert.equal(enhanceQuick(c,other.uid,10000,T).attempts,100);
});

test('forge resource debits preserve quality lots and marks on both success and failure',()=>{
 for(const quick of [false,true]){
  const c=ready(),g=makeGear(c,'kiemTruc',0,'QA',T);g.plus=48;c.rng=1000;
  c.inventory.mat01=21;c.inventory.mat20=12;
  c.trades.qualities.mat01={3:21};c.trades.qualities.mat20={2:12};
  c.trades.marks.mat01={3:{4:21}};c.trades.marks.mat20={2:{3:12}};
  if(quick)enhanceQuick(c,g.uid,1,T);else assert.equal(enhance(c,g.uid,48,T),false);
  assert.equal(g.plus,48);assert.equal(c.inventory.mat01,4);assert.equal(c.inventory.mat20,4);
  assert.deepEqual(c.trades.qualities.mat01,{3:4});assert.deepEqual(c.trades.qualities.mat20,{2:4});
  assert.deepEqual(c.trades.marks.mat01,{3:{4:4}});assert.deepEqual(c.trades.marks.mat20,{2:{3:4}});
 }
 const {c,source,target}=pair();c.inventory.mat01=3;c.trades.qualities.mat01={5:3};c.trades.marks.mat01={5:{2:3}};
 transferEnhancement(c,source.uid,target.uid,enhancementTransferInfo(c,source.uid,target.uid),T);
 assert.equal(c.inventory.mat01,1);assert.deepEqual(c.trades.qualities.mat01,{5:1});assert.deepEqual(c.trades.marks.mat01,{5:{2:1}});
});

test('all forge spending paths respect locked and favorite material stacks before debiting',()=>{
 const operations=[
  (c,g)=>enhance(c,g.uid,g.plus,T),(c,g)=>enhanceQuick(c,g.uid,5,T),
  (c,g)=>refineGear(c,g.uid,T),(c,g)=>refineQuick(c,g.uid,5,T),
  (c,g)=>temperGear(c,g.uid,null,T),(c,g)=>socketGem(c,g.uid,0,'ruby',1,T)
 ];
 for(const protection of ['locked','favorite'])for(const run of operations){
  const c=ready(),g=makeGear(c,'kiemTruc',0,'QA',T);
  if(protection==='locked')c.journey.locked.mat01=true;else c.trades.favorite.mat01=true;
  const before=structuredClone(c);assert.throws(()=>run(c,g));assert.deepEqual(c,before);
 }
});

test('transfer UI lists eligible destinations and renders a pure, explicit price quote',()=>{
 const {c,source,target}=pair(),blocked=makeGear(c,'kiemTruc',1,'QA',T);blocked.locked=true;
 const before=structuredClone(c),html=enhancementTransferTargets(c,source.uid),quote=enhancementTransferInfo(c,source.uid,target.uid);
 assert(html.includes('transferQuote:'+source.uid+':'+target.uid));assert(!html.includes('transferQuote:'+source.uid+':'+blocked.uid));
 assert(itemDialog(c,source.uid).includes('transferOpen:'+source.uid));
 const dialog=enhancementTransferDialog(c,quote);assert(dialog.includes(source.uid));assert(dialog.includes(target.uid));assert(dialog.includes('+10 → +0'));assert(dialog.includes('+2 → +10'));assert(dialog.includes('100 / có'));assert(dialog.includes('không cộng dồn'));
 assert.deepEqual(c,before);
 c.trades.relic={uid:target.uid};assert(enhancementTransferInfo(c,source.uid,target.uid).condition);
});

function controls(initial){
 let current=initial,lastHTML='';
 const api={ctx:{selected:new Set()},get:()=>current,show:html=>{lastHTML=html},close(){},render(){},refresh(){},go(){},notify(){},download(){},enqueue:fn=>fn(),mutate:async fn=>{const draft=structuredClone(current);const result=fn(draft,T);current=draft;return result;}};
 return {ui:adventureControls(api),get:()=>current,set:c=>{current=c},html:()=>lastHTML};
}
async function confirmedRun(ui){
 const NativeFormData=globalThis.FormData;
 try{globalThis.FormData=class extends Map{constructor(){super()}};return ui.submit({id:'transferEnhancementForm'});}finally{globalThis.FormData=NativeFormData;}
}

test('transfer confirmation binds both UIDs and an idempotent receipt to one character slot',async()=>{
 const {c,source,target}=pair(),screen=controls(c),stones=BigInt(c.stones),materials=c.inventory.mat01;
 await screen.ui.handle('transferQuote',source.uid+':'+target.uid);assert(screen.html().includes('transferEnhancementForm'));
 const submit=await confirmedRun(screen.ui);await submit();
 const saved=structuredClone(screen.get());assert.equal(findGear(saved,source.uid).plus,0);assert.equal(findGear(saved,target.uid).plus,10);assert.equal(BigInt(saved.stones),stones-100n);assert.equal(saved.inventory.mat01,materials-2);assert.equal(saved.journey.receipts.length,1);
 await submit();assert.deepEqual(screen.get(),saved);
 const second=pair(),other=controls(second.c);await other.ui.handle('transferQuote',second.source.uid+':'+second.target.uid);const wrongSlot=await confirmedRun(other.ui);const swapped=structuredClone(other.get());swapped.id='different-slot';other.set(swapped);
 await assert.rejects(wrongSlot,/mở lại/);assert.deepEqual(other.get(),swapped);
});

test('transfer confirmation rejects a stale price, newly protected gear, and locked materials',async()=>{
 for(const mutate of [(c,a,b)=>{findGear(c,a).plus=11},(c,a,b)=>{findGear(c,b).locked=true},c=>{c.journey.locked.mat01=true}]){
  const {c,source,target}=pair(),screen=controls(c);await screen.ui.handle('transferQuote',source.uid+':'+target.uid);const submit=await confirmedRun(screen.ui);
  const updated=structuredClone(screen.get());mutate(updated,source.uid,target.uid);screen.set(updated);
  await assert.rejects(submit);assert.deepEqual(screen.get(),updated);
 }
});
