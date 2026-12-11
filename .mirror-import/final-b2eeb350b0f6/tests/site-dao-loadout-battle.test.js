import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {grantBook,perform,offer} from '../dist/game/dao-play.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {stats} from '../dist/game/stats.js';
import {startBattle,startFarm} from '../dist/game/combat.js';
import {daoControls,newDaoScreen} from '../dist/ui/dao-actions.js';

const T=1796956800000;
const operations=[['slot','sword4','art1'],['unslot','art1',''],['art','swordArt1',''],['first','swordArt2',''],['rule','swordArt1','lowHP']];
function fixture(battle=false){
 const c=createCharacter({name:'Cấu hình ngoài trận',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'dao-loadout-battle'},T);c.stage=13;c.realmLevel=migratedLevel(13);c.stones='100000';
 for(const id of ['sword1','sword2','sword4'])if(!c.dao.library[id]?.learned){grantBook(c,id);perform(c,'learn',id);}
 perform(c,'slot','sword1','heart');perform(c,'slot','sword2','art1');perform(c,'art','swordArt1');perform(c,'art','swordArt2');
 c.hp=Math.floor(stats(c).hp/2);c.journey.mp=Math.floor(stats(c).mana/2);assert.deepEqual(readSave(c),c);
 if(battle){startBattle(c,'wolf',T);assert.deepEqual(readSave(c),c);}return c;
}
function changedField(op){return ['slot','unslot'].includes(op)?'slots':op==='rule'?'rules':'arts';}
function applied(c,op){if(op==='slot')assert.equal(c.dao.slots.art1,'sword4');else if(op==='unslot')assert.equal(c.dao.slots.art1,undefined);else if(op==='art')assert.deepEqual(c.dao.arts,['swordArt2']);else if(op==='first')assert.deepEqual(c.dao.arts,['swordArt2','swordArt1']);else assert.equal(c.dao.rules.swordArt1,'lowHP');}

for(const args of operations)test('legacy Dao '+args[0]+' refuses during battle before state or snapshot changes',()=>{
 const c=fixture(true),before=structuredClone(c);assert.throws(()=>perform(c,...args),/kết thúc trận/i);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 const quote=offer(c,...args);assert.match(quote.condition,/kết thúc trận/i);assert.deepEqual(c,before);
});

for(const args of operations)test('legacy Dao '+args[0]+' remains available outside battle without changing cost, inventory or RNG',()=>{
 const c=fixture(),before=structuredClone(c),quote=offer(c,...args);assert.equal(quote.condition,'');assert.deepEqual(c,before);assert.equal(perform(c,...args),true);applied(c,args[0]);assert.deepEqual(readSave(c),c);
 const checked=structuredClone(c);checked.dao[changedField(args[0])]=structuredClone(before.dao[changedField(args[0])]);checked.logs=structuredClone(before.logs);assert.deepEqual(checked,before);
});

test('reloading a valid active battle does not reopen legacy loadout edits or alter its in-flight skill snapshot',()=>{
 const c=readSave(fixture(true)),before=structuredClone(c);
 for(const args of operations){assert.throws(()=>perform(c,...args),/kết thúc trận/i);assert.deepEqual(c,before);}
 assert.deepEqual(readSave(c),before);assert.deepEqual(c.battle.daoCombat.skills.map(x=>x.id),['swordArt1','swordArt2']);
});

test('between farm encounters with no active battle, legacy loadout edits retain the existing behavior',()=>{
 const c=fixture();startFarm(c,T);assert.equal(c.battle,null);assert.equal(c.journey.farm.active,true);assert.deepEqual(readSave(c),c);const farm=structuredClone(c.journey.farm);
 assert.equal(offer(c,'rule','swordArt1','lowHP').condition,'');perform(c,'rule','swordArt1','lowHP');assert.equal(c.dao.rules.swordArt1,'lowHP');assert.deepEqual(c.journey.farm,farm);assert.deepEqual(readSave(c),c);
});

test('cultivation focus, automation toggle and book favorite stay available during battle',()=>{
 const c=fixture(true),battle=structuredClone(c.battle),before=structuredClone(c);perform(c,'focus','sword4');perform(c,'auto','arts');perform(c,'favorite','sword2');
 assert.equal(c.dao.focus,'sword4');assert.equal(c.dao.auto.arts,!before.dao.auto.arts);assert.equal(c.dao.library.sword2.favorite,!before.dao.library.sword2.favorite);assert.deepEqual(c.battle,battle);assert.deepEqual(readSave(c),c);
 const checked=structuredClone(c);checked.dao.focus=before.dao.focus;checked.dao.auto.arts=before.dao.auto.arts;checked.dao.library.sword2.favorite=before.dao.library.sword2.favorite;checked.logs=before.logs;assert.deepEqual(checked,before);
});

// Real Dao dispatch with a strict transaction double; browser/IndexedDB are an integration gate.
function writer(c){const store={current:readSave(c),backup:readSave(c),revision:1,writes:0};return {store,get:()=>store.current,mutate:async fn=>{const draft=readSave(store.current),result=fn(draft,T);assert(!result?.then);const next=readSave(draft);store.backup=store.current;store.current=next;store.revision++;store.writes++;return result;}};}
function controls(w){const queued=[],notices=[],ctx={dao:newDaoScreen()},noop=()=>{};return {queued,notices,ui:daoControls({ctx,get:w.get,mutate:w.mutate,show:noop,close:noop,refresh:noop,go:noop,notify:m=>notices.push(m),enqueue:f=>queued.push(f)})};}

test('actual Dao confirmation opened before battle rejects the changed condition without a write or receipt',async()=>{
 const w=writer(fixture()),{ui,notices}=controls(w);assert.equal(await ui.handle('daoOp:art:swordArt1'),true);startBattle(w.store.current,'wolf',T);assert.deepEqual(readSave(w.store.current),w.store.current);const before=structuredClone(w.store);
 await assert.rejects(()=>ui.handle('daoConfirm'),/Điều kiện đã thay đổi|kết thúc trận/i);assert.deepEqual(w.store,before);assert.deepEqual(notices,[]);
});

test('actual Dao rule-selector dispatch refuses in battle without committing state or a receipt',async()=>{
 const w=writer(fixture(true)),{ui,queued,notices}=controls(w),before=structuredClone(w.store);
 assert.equal(ui.change({dataset:{daoField:'rule-swordArt1'},value:'lowHP'}),true);assert.equal(queued.length,1);await assert.rejects(()=>queued.shift()(),/kết thúc trận/i);assert.deepEqual(w.store,before);assert.deepEqual(notices,[]);
});

test('actual Dao confirmation outside battle still commits the requested art configuration once',async()=>{
 const w=writer(fixture()),{ui,notices}=controls(w),before=structuredClone(w.store);await ui.handle('daoOp:art:swordArt1');await ui.handle('daoConfirm');
 assert.equal(w.store.writes,1);assert.deepEqual(w.store.current.dao.arts,['swordArt2']);assert.equal(w.store.current.dao.receipts.length,before.current.dao.receipts.length+1);assert.deepEqual(w.store.backup,before.current);assert.deepEqual(readSave(w.store.current),w.store.current);assert.equal(notices.length,1);
 const after=structuredClone(w.store);await ui.handle('daoConfirm');assert.deepEqual(w.store,after);
});
