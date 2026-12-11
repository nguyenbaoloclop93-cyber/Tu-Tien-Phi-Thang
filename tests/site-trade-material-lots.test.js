import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob,stepJob,queueAction} from '../dist/game/trades/production.js';
import {tradeView,tradeScreen} from '../dist/ui/trade-views.js';
import {materialGradeSummary,tradeMaterialLots} from '../dist/ui/trade-materials.js';

const T=1796967600000,recipe=RECIPES.brew_essence,[herb,ore]=Object.keys(recipe.input);
function fixture(kind='mixed',stock=1){
 const c=createCharacter({name:'Lô nguyên liệu QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'material-quality-readonly'},T);
 c.stage=5;c.realmLevel=migratedLevel(5);c.training=false;c.stones='1000';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 learnJob(c,'alchemy');obtain(c,recipe.id);learn(c,recipe.id);
 for(const id of [herb,ore]){c.inventory[id]=0;delete c.trades.qualities[id];}
 if(kind==='mixed'){give(c,herb,2*stock);give(c,herb,stock,0);give(c,herb,stock,3);}
 if(kind==='graded'){give(c,herb,2*stock,1);give(c,herb,2*stock,3);}
 if(kind==='unknownFirst'){give(c,herb,4*stock);give(c,herb,2*stock,1);give(c,herb,2*stock,3);}
 give(c,ore,2*stock,2);c.extensionForFuture={keep:['input-lots',8,3]};assert.deepEqual(readSave(c),c);return c;
}
function render(c){return tradeView(c,{trade:{...tradeScreen(),tab:'craft',job:'alchemy',recipe:recipe.id,qty:2}});}
const details=html=>[...html.matchAll(/<details\b[^>]*data-trade-materials="([^"]+)"[^>]*>[\s\S]*?<\/details>/g)].map(m=>({id:m[1],html:m[0]}));

test('craft and queue rendering remain pure before and after canonical production and reader reload',()=>{
 const c=fixture(),beforeEmpty=structuredClone(c);render(c);assert.deepEqual(c,beforeEmpty);enqueueJob(c,recipe.id,2,'auto');
 const before=structuredClone(c);render(c);render(readSave(JSON.parse(JSON.stringify(c))));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 const job=c.trades.queue[0];stepJob(c,job.ms);queueAction(c,job.id,'claim');const paid=structuredClone(c);render(c);assert.deepEqual(c,paid);assert.deepEqual(readSave(c),paid);
 assert.throws(()=>queueAction(c,job.id,'claim'));assert.deepEqual(c,paid,'rendering cannot make a paid batch claimable again');
});

test('actual escrow displays known grade0 separately from unrecorded lots and preserves exact quantities',()=>{
 const c=fixture();enqueueJob(c,recipe.id,2,'auto');const before=structuredClone(c),rows=details(render(c));
 assert.equal(rows.length,1);assert.equal(rows[0].id,c.trades.queue[0].id);const html=rows[0].html;
 assert(html.includes('Nguyên liệu khi đặt mẻ'));assert(!/<details[^>]*\sopen(?:\s|>)/.test(html),'lot detail starts collapsed');
 assert(html.includes('data-material-id="'+herb+'"'));assert(html.includes('data-material-id="'+ore+'"'));
 assert(html.includes('data-material-grade="0">Phế phẩm ×1'));
 assert(html.includes('data-material-grade="3">Thượng phẩm ×1'));
 assert(html.includes('data-material-grade="ungraded">Chưa ghi phẩm ×2'));
 assert(html.includes('data-material-grade="2">Trung phẩm ×2'));
 assert(!/NaN|undefined|materialQualityBps/.test(html));
 assert(html.includes('data-material-known="4" data-material-total="6" data-material-mean-bps="17500"'));
 assert(html.includes('Phẩm trung bình đã ghi: 1,75 / 5.'));assert(html.includes('4 / 6 nguyên liệu có ghi phẩm · 2 chưa ghi phẩm'));
 assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('recorded input grades use quantity weights and distinguish unrecorded material from known grade zero',()=>{
 const rows=Object.freeze([Object.freeze([herb,2,1]),Object.freeze([herb,2,3])]);
 assert.deepEqual(materialGradeSummary(rows),{known:4,total:4,unknown:0,meanBps:20000});
 assert.deepEqual(materialGradeSummary([...rows,[ore,4,null]]),{known:4,total:8,unknown:4,meanBps:20000});
 assert.deepEqual(materialGradeSummary([...rows,[ore,4,0]]),{known:8,total:8,unknown:0,meanBps:10000});
 assert.deepEqual(materialGradeSummary([[herb,2,1],[herb,1,3]]),{known:3,total:3,unknown:0,meanBps:16666});
 assert.deepEqual(materialGradeSummary([[herb,4,null]]),{known:0,total:4,unknown:4,meanBps:null});
 assert.deepEqual(materialGradeSummary([[herb,4,0]]),{known:4,total:4,unknown:0,meanBps:0});
 assert.deepEqual(materialGradeSummary([]),{known:0,total:0,unknown:0,meanBps:null});
 const unknown=tradeMaterialLots({id:'unknown',escrow:[[herb,4,null]]});assert(unknown.includes('Chưa có phẩm nguyên liệu được ghi'));assert(!unknown.includes('data-material-mean-bps'));
 const waste=tradeMaterialLots({id:'waste',escrow:[[herb,4,0]]});assert(waste.includes('Phẩm trung bình đã ghi: 0 / 5.'));assert(waste.includes('data-material-grade="0">Phế phẩm ×4'));
});

test('the recorded grade statistic remains historical across bag changes, refunds and claims without changing output rolls',()=>{
 const c=fixture('graded');enqueueJob(c,recipe.id,2);const job=c.trades.queue[0],outcomes=structuredClone(job.outcomes),initial=structuredClone(c);
 assert.equal(materialGradeSummary(job.escrow).meanBps,20000);render(c);assert.deepEqual(c,initial);
 give(c,herb,20,5);const stocked=structuredClone(c);assert(details(render(c))[0].html.includes('Phẩm trung bình đã ghi: 2 / 5.'));assert.deepEqual(c,stocked);
 queueAction(c,job.id,'cancel');const cancelled=structuredClone(c);render(c);assert.deepEqual(c,cancelled);assert.deepEqual(job.outcomes,outcomes);assert.equal(materialGradeSummary(job.escrow).meanBps,20000);
 const completed=fixture('graded');enqueueJob(completed,recipe.id,2);const outputBefore=structuredClone(completed.trades.queue[0].outcomes);stepJob(completed,completed.trades.queue[0].ms);queueAction(completed,completed.trades.queue[0].id,'claim');
 const claimed=structuredClone(completed);render(completed);assert.deepEqual(completed,claimed);assert.deepEqual(completed.trades.queue[0].outcomes,outputBefore);assert.deepEqual(readSave(completed),completed);
});

test('queue labels follow the consumed snapshot rather than better grades still present in the bag',()=>{
 const c=fixture('unknownFirst');enqueueJob(c,recipe.id,2,'active');const before=structuredClone(c),html=details(render(c))[0]?.html||'';
 assert.deepEqual(c.trades.qualities[herb],{1:2,3:2});assert(html.includes('data-material-grade="ungraded">Chưa ghi phẩm ×4'));
 assert(!html.includes('data-material-grade="1"'));assert(!html.includes('data-material-grade="3"'));assert(html.includes('data-material-grade="2">Trung phẩm ×2'));
 assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('historical lot details retain controls and state through pause, resume, completion and both cancellation paths',()=>{
 const c=fixture('graded');enqueueJob(c,recipe.id,2,'auto');const id=c.trades.queue[0].id;
 const inspect=label=>{const before=structuredClone(c),html=render(c),rows=details(html);assert.equal(rows.length,1,label);assert(rows[0].html.includes('Nguyên liệu khi đặt mẻ'));assert.deepEqual(c,before,label);assert.deepEqual(readSave(c),before);return html;};
 assert(inspect('QUEUED').includes('Tạm dừng'));queueAction(c,id,'pause');assert(inspect('PAUSED').includes('Tiếp tục'));queueAction(c,id,'resume');stepJob(c,1);inspect('RUNNING');queueAction(c,id,'cancel');inspect('CANCELLED_STARTED');
 assert.equal(c.inventory[herb],0);assert.equal(c.inventory[ore],0,'started cancellation does not refund inputs');
 const refunded=fixture('graded'),inventoryBefore=structuredClone(refunded.inventory),gradesBefore=structuredClone(refunded.trades.qualities);enqueueJob(refunded,recipe.id,2);const oldLots=structuredClone(refunded.trades.queue[0].escrow);queueAction(refunded,refunded.trades.queue[0].id,'cancel');
 assert.deepEqual(refunded.inventory,inventoryBefore);assert.deepEqual(refunded.trades.qualities,gradesBefore);const saved=structuredClone(refunded),html=details(render(refunded))[0]?.html||'';
 assert(html.includes('Nguyên liệu khi đặt mẻ'));assert.deepEqual(refunded.trades.queue[0].escrow,oldLots);assert.deepEqual(refunded,saved);assert.deepEqual(readSave(refunded),saved);
 const completed=fixture('graded');enqueueJob(completed,recipe.id,2);stepJob(completed,completed.trades.queue[0].ms);assert.equal(completed.trades.queue[0].status,'COMPLETED');let view=render(completed);assert.equal(details(view).length,1);assert(view.includes('Nhận kết quả'));queueAction(completed,completed.trades.queue[0].id,'claim');view=render(completed);assert.equal(details(view).length,1);assert(!view.includes('>Nhận kết quả<'));assert.deepEqual(readSave(completed),completed);
});

test('eight real batches stay individually bounded and repeated equivalent escrow rows are grouped only for display',()=>{
 const c=fixture('graded',8);for(let i=0;i<8;i++)enqueueJob(c,recipe.id,2);
 const first=c.trades.queue[0],index=first.escrow.findIndex(([,n])=>n>=2),[id,n,q]=first.escrow[index];first.escrow.splice(index,1,[id,1,q],[id,n-1,q]);assert.deepEqual(readSave(c),c);
 const before=structuredClone(c),rows=details(render(c));assert.equal(rows.length,8);assert.deepEqual(rows.map(x=>x.id),c.trades.queue.map(x=>x.id));
 assert.equal((rows[0].html.match(new RegExp('data-material-grade="'+q+'"','g'))||[]).length,1,'same-grade tuple split is combined within its material group');
 assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});
