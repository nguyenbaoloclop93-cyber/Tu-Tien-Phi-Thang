import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {startBattle,startFarm} from '../dist/game/combat.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {normalizeVitals,stats} from '../dist/game/stats.js';
import {readSave,previewImport,importCopy,DATABASE_VERSION} from '../dist/game/storage.js';
import {OPT_VERSION} from '../dist/game/optimization/catalog.js';
import {makeGear,equip,findGear} from '../dist/game/equipment.js';
import {grantBook,perform,manageBuild} from '../dist/game/dao-play.js';
import {daoControls,newDaoScreen} from '../dist/ui/dao-actions.js';

const T=1796956800000;
function fixture(){
 const c=createCharacter({name:'Cấu hình nguyên vẹn',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'dao-build-atomic'},T);
 c.stage=13;c.realmLevel=migratedLevel(13);c.training=false;c.stones='100000';
 for(const id of ['sword1','sword2','spell1'])if(!c.dao.library[id]?.learned){grantBook(c,id);perform(c,'learn',id);}
 const ids=[makeGear(c,'kiemTruc',0,'QA target',T).uid,makeGear(c,'aoVai',0,'QA target',T).uid,makeGear(c,'kiemTruc',1,'QA current',T).uid,makeGear(c,'aoVai',1,'QA current',T).uid];
 equip(c,ids[0],false,'weapon');equip(c,ids[1],false,'armor');
 perform(c,'slot','sword1','heart');perform(c,'slot','spell1','training');perform(c,'focus','spell1');perform(c,'art','swordArt1');perform(c,'rule','swordArt1','lowHP');
 c.journey.tactic='attack';c.journey.strategy={...c.journey.strategy,retreat:11,priority:[...c.journey.strategy.priority].reverse()};manageBuild(c,'save','build5');
 const b=c.dao.builds.find(x=>x.id==='build5');b.opaque={checkpoint:'preserve',counter:7};
 equip(c,ids[2],false,'weapon');equip(c,ids[3],false,'armor');
 perform(c,'unslot','heart');perform(c,'unslot','training');perform(c,'focus','sword1');perform(c,'art','swordArt1');c.dao.auto.arts=false;c.dao.rules={};
 c.journey.tactic='defense';c.journey.strategy={...c.journey.strategy,retreat:22,priority:[...c.journey.strategy.priority].reverse()};
 normalizeVitals(c);assert.deepEqual(readSave(c),c);return {c,ids,b};
}
function snapshot(c){assert.deepEqual(readSave(c),c);return structuredClone(c);}
function rejected(c,fn){const before=snapshot(c);assert.throws(fn,/cấu hình|trang bị|ô|trận|săn|bế quan|Không thể|Kết thúc|Hãy kết thúc/i);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);}
function expectedApply(c,b){const out=structuredClone(c);out.dao.slots=structuredClone(b.slots);out.dao.arts=[...b.arts];out.dao.auto.arts=b.autoArts??(b.arts.length>0);out.dao.rules=structuredClone(b.rules);out.dao.focus=b.focus;out.journey.tactic=b.tactic;out.journey.strategy=structuredClone(b.strategy);out.journey.equipped=structuredClone(b.gear);return out;}

test('a readable historical preset missing one gear UID refuses the whole configuration without partial changes',()=>{
 const {c,ids}=fixture();c.journey.gear=c.journey.gear.filter(g=>g.uid!==ids[1]);
 rejected(c,()=>manageBuild(c,'apply','build5'));
});

test('an incompatible saved gear slot refuses all Dao and strategy changes before assigning any gear',()=>{
 const {c,ids,b}=fixture();b.gear.weapon=ids[1];delete b.gear.armor;
 rejected(c,()=>manageBuild(c,'apply','build5'));
});

test('duplicate historical gear references do not become a partially equipped build',()=>{
 const {c,ids,b}=fixture();b.gear.armor=ids[0];
 rejected(c,()=>manageBuild(c,'apply','build5'));
});

test('a known but realm-gated saved gear ref refuses the entire build with resources and RNG unchanged',()=>{
 const {c,b}=fixture(),late=makeGear(c,'kiemLangNguyet',0,'QA gated',T);b.gear.weapon=late.uid;
 rejected(c,()=>manageBuild(c,'apply','build5'));
});

test('a complete preset applies exactly the saved configuration and preserves every other field',()=>{
 const {c,b}=fixture(),expected=expectedApply(c,b),saved=structuredClone(b);
 assert.deepEqual(manageBuild(c,'apply','build5'),[]);assert.deepEqual(c,expected);assert.deepEqual(b,saved);assert.deepEqual(readSave(c),c);
 assert.notEqual(c.dao.slots,b.slots);assert.notEqual(c.dao.rules,b.rules);assert.notEqual(c.journey.strategy,b.strategy);assert.notEqual(c.journey.equipped,b.gear);
 const after=structuredClone(c);assert.deepEqual(manageBuild(c,'apply','build5'),[]);assert.deepEqual(c,after);
});

test('an explicitly empty saved gear configuration still clears current gear without deleting any items',()=>{
 const {c,b}=fixture();b.gear={};const expected=expectedApply(c,b);
 assert.deepEqual(manageBuild(c,'apply','build5'),[]);assert.deepEqual(c,expected);assert.deepEqual(c.journey.equipped,{});assert.deepEqual(readSave(c),c);
});

test('saved locked or favorite main items remain usable by an explicit preset apply',()=>{
 const {c,ids,b}=fixture();findGear(c,ids[0]).locked=true;c.journey.bagStars??={};c.journey.bagStars[ids[1]]=true;
 const expected=expectedApply(c,b);assert.deepEqual(manageBuild(c,'apply','build5'),[]);assert.deepEqual(c,expected);assert.deepEqual(readSave(c),c);
});

test('stale preset references and unknown metadata survive raw/envelope reads and copied imports unchanged',()=>{
 const {c,ids,b}=fixture();c.journey.gear=c.journey.gear.filter(g=>g.uid!==ids[1]);
 const raw=snapshot(c),envelope={id:c.id,current:structuredClone(c),backup:structuredClone(c),opaque:{retained:true}},before=structuredClone(envelope);
 assert.deepEqual(previewImport(envelope).character,c);assert.deepEqual(envelope,before);assert.deepEqual(c,raw);
 const copied=importCopy(c);assert.notEqual(copied.id,c.id);assert.deepEqual(copied.dao.builds,c.dao.builds);assert.deepEqual(c,raw);
 rejected(copied,()=>manageBuild(copied,'apply','build5'));assert.deepEqual(copied.dao.builds.find(x=>x.id==='build5').opaque,b.opaque);
 assert.equal(copied.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.equal(OPT_VERSION,6);
});

for(const activity of ['battle','farm','study'])test('preset apply refuses active '+activity+' without changing the existing activity',()=>{
 const {c}=fixture();if(activity==='battle'){c.hp=stats(c).hp;startBattle(c,'wolf',T);}else if(activity==='farm')startFarm(c,T);else perform(c,'calm');
 rejected(c,()=>manageBuild(c,'apply','build5'));
});

// This invokes the real Dao controller through a strict transaction double.
// The form-data adapter only supplies its input fields; no IndexedDB claim.
function writer(input){const store={current:readSave(input),backup:readSave(input),revision:1,writes:0};return {store,get:()=>store.current,mutate:async fn=>{const draft=readSave(store.current);const value=fn(draft,T);assert(!value?.then);const checked=readSave(draft);store.backup=store.current;store.current=checked;store.revision++;store.writes++;return value;}};}
function controller(w){const queued=[],notices=[],ctx={dao:newDaoScreen()},noop=()=>{};const ui=daoControls({ctx,get:w.get,show:noop,close:noop,mutate:w.mutate,refresh:noop,go:noop,notify:x=>notices.push(x),enqueue:f=>queued.push(f)});return {ui,queued,notices};}
function submitBuild(ui){const original=globalThis.FormData,button={disabled:false};globalThis.FormData=class {get(){return null;}};
 try {assert.equal(ui.submit({dataset:{daoForm:'confirmBuild'},querySelector:()=>button}),true);} finally {globalThis.FormData=original;}
 return button;
}

test('actual Dao confirmation rejects gear that disappeared after preview without a save or receipt commit',async()=>{
 const {c,ids}=fixture(),w=writer(c),{ui,queued,notices}=controller(w);await ui.handle('daoBuild:apply:build5');
 w.store.current.journey.gear=w.store.current.journey.gear.filter(g=>g.uid!==ids[1]);assert.deepEqual(readSave(w.store.current),w.store.current);
 const before=structuredClone(w.store),button=submitBuild(ui);assert.equal(queued.length,1);
 await assert.rejects(()=>queued.shift()());assert.deepEqual(w.store,before);assert.equal(button.disabled,false);assert.deepEqual(notices,[]);
});

test('actual Dao confirmation continues rejecting a changed preset record before applying anything',async()=>{
 const {c}=fixture(),w=writer(c),{ui,queued}=controller(w);await ui.handle('daoBuild:apply:build5');
 w.store.current.dao.builds.find(b=>b.id==='build5').name='Tên đã sửa';const before=structuredClone(w.store);submitBuild(ui);
 await assert.rejects(()=>queued.shift()(),/Cấu hình đã thay đổi/);assert.deepEqual(w.store,before);
});

test('actual Dao confirmation still applies a complete preset once with one receipt and no economic effect',async()=>{
 const {c}=fixture(),w=writer(c),{ui,queued,notices}=controller(w);await ui.handle('daoBuild:apply:build5');
 const previous=structuredClone(w.store.current),b=w.store.current.dao.builds.find(x=>x.id==='build5'),expected=expectedApply(previous,b);normalizeVitals(expected);const button=submitBuild(ui);
 await queued.shift()();assert.equal(w.store.writes,1);assert.equal(button.disabled,false);assert.equal(w.store.current.dao.receipts.length,previous.dao.receipts.length+1);
 expected.dao.receipts=structuredClone(w.store.current.dao.receipts);assert.deepEqual(w.store.current,expected);assert.deepEqual(w.store.backup,previous);assert.equal(notices.length,1);assert.deepEqual(readSave(w.store.current),w.store.current);
});
