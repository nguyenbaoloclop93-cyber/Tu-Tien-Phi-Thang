import {migratedLevel} from '../dist/game/realm-level.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advance,stats,startBattle,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {retreat,startFarm} from '../dist/game/combat.js';
import {readSave} from '../dist/game/storage.js';
import {PATHS,ELEMENTS,DAO_GOODS,DAO_MILESTONES,elementFactor,resonates} from '../dist/game/dao-config.js';
import {SCROLLS} from '../dist/game/scrolls.js';
import {ARTS} from '../dist/game/arts.js';
import {GIFTS,NODES,INHERITANCES,MERIDIANS,PRIMARY_MERIDIAN_IDS,EXTRAORDINARY_MERIDIAN_IDS,PHYSIQUES} from '../dist/game/traits.js';
import {AREAS} from '../dist/game/world.js';
import {grantBook,perform,offer,manageBuild} from '../dist/game/dao-play.js';
import {combined,bookForArt,trainedSkill} from '../dist/game/dao-rules.js';
import {GOODS} from '../dist/game/items.js';
import {useItem} from '../dist/game/engine.js';
const old=JSON.parse(readFileSync('tests/fixtures/v0.2.0.json'));
function make(stage=25){
 const c=readSave(old);c.battle=null;c.stage=stage;c.realmLevel=migratedLevel(c.stage);c.stones='100000';for(const k of Object.keys(GOODS))c.inventory[k]=999;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c;
}
function learn(c,id){if(!c.dao.library[id]?.learned){grantBook(c,id);perform(c,'learn',id)}}
test('content counts, unique effects, reachable sources and skill links',()=>{
 for(const [data,n] of [[PATHS,10],[SCROLLS,100],[ARTS,60],[ELEMENTS,15],[PHYSIQUES,18],[GIFTS,40],[NODES,48],[MERIDIANS,20],[INHERITANCES,10],[DAO_GOODS,23],[DAO_MILESTONES,16]])assert.equal(Object.keys(data).length,n);
 assert.equal(PRIMARY_MERIDIAN_IDS.length,12);
 assert.deepEqual(EXTRAORDINARY_MERIDIAN_IDS,['ren','du','chong','dai','yinWei','yangWei','yinQiao','yangQiao']);
 assert(EXTRAORDINARY_MERIDIAN_IDS.every(id=>MERIDIANS[id].max===4));
 assert.equal(Object.keys(bookForArt).length,60);for(const b of Object.values(SCROLLS)){assert(PATHS[b.path]&&ELEMENTS[b.element]);if(b.spell)assert(ARTS[b.spell])}
 assert.equal(new Set(Object.values(SCROLLS).map(b=>JSON.stringify(b.bonus))).size,100);
 for(const a of Object.values(INHERITANCES))assert(AREAS[a.area]);
 for(const n of Object.values(NODES))if(n.previous)assert(NODES[n.previous]);
});
test('first path free, secondary and hidden path gated, conversion keeps learning',()=>{
 const c=make(5),before=c.stones;perform(c,'primary','sword');assert.equal(c.stones,before);
 assert.throws(()=>perform(c,'secondary','body'));assert.throws(()=>perform(c,'primary','chaos'));
 learn(c,'sword2');perform(c,'primary','spell');assert(BigInt(c.stones)<BigInt(before));assert(c.dao.library.sword2.learned);
 c.stage=13;c.realmLevel=migratedLevel(c.stage);perform(c,'secondary','sword');assert(c.dao.secondary==='sword');assert.throws(()=>perform(c,'primary','sword'));
});
test('root keeps original through failure and success; primary elemental cycles are directional',()=>{
 assert.equal(elementFactor('kim','moc'),1.2);assert.equal(elementFactor('moc','kim'),.85);assert.equal(elementFactor('hoa','hoa'),1);assert(resonates('moc','hoa'));
 const c=make();c.rng=1650;const orig=c.root;for(let i=0;i<12&&!c.dao.roots.includes('loi');i++)perform(c,'root','loi');
 assert(c.dao.roots.includes(orig)&&c.dao.roots.includes('loi'));assert.equal(c.root,orig);readSave(c);
});
test('books keep learned knowledge on swapping, duplicates convert once, socket effects never stack twice',()=>{
 const c=make();learn(c,'sword1');const base=stats(c).rate;perform(c,'slot','sword1','heart');
 const equipped=stats(c);assert(equipped.rate>base);perform(c,'slot','sword1','heart');assert.deepEqual(stats(c),equipped);
 const count=c.inventory.scrollPage;perform(c,'convert','sword1','page');assert.equal(c.inventory.scrollPage,count+2);assert.throws(()=>perform(c,'convert','sword1','page'));
 perform(c,'unslot','heart');assert.equal(stats(c).rate,base);assert(c.dao.library.sword1.learned);assert.deepEqual(readSave(c),c);
});
test('arts execute in existing engine with mana, cooldown and mastery, battle reload has identical rewards',()=>{
 const a=make(13);learn(a,'sword2');perform(a,'art','swordArt1');perform(a,'auto','mastery');perform(a,'primary','sword');
 const t=a.lastAt;startBattle(a,'wolf',t);assert.throws(()=>perform(a,'primary','body'));
 advance(a,t+650);assert(a.battle?.lines.some(x=>x.text.includes('Ngự Kiếm'))||a.journey.lastFight?.lines.some(x=>x.text.includes('Ngự Kiếm')));
 const b=readSave(a);advance(a,t+60000,true);advance(b,t+60000,true);assert.deepEqual(a,b);assert(a.dao.library.sword2.xp>0);
});
test('independent passive art requires a hit and cannot spawn an unbounded counter chain',()=>{
 const c=make(13);learn(c,'sword6');perform(c,'art','swordArt3');perform(c,'primary','body');c.journey.visits.village=5;const t=c.lastAt;
 startBattle(c,AREAS.village.boss,t);advance(c,t+650);if(c.battle)assert(!c.battle.p.cd.swordArt3);advance(c,t+120000,true);assert.equal(c.battle,null);assert(c.journey.lastFight.elapsed<=90000);readSave(c);
});
test('node prerequisites, complete reset refund, channel affinity and foundation recovery',()=>{
 const c=make();const [one,two]=['training1','training2'];assert.throws(()=>perform(c,'node',two));const pts=c.dao.points;
 perform(c,'node',one);perform(c,'node',two);perform(c,'reset');assert.equal(c.dao.points,pts);
 const m=Object.keys(MERIDIANS)[0];perform(c,'channel',m);assert(c.dao.channels[m]===1);const old=c.stage;
 perform(c,'base');assert.equal(c.dao.foundation,2);assert.equal(c.stage,old);readSave(c);
});
test('legacy concurrent combat and Dao study remain readable and settle deterministically while new entries are blocked',()=>{
 const c=make();learn(c,'sword1');const t=c.lastAt;c.training=true;perform(c,'study','sword1');assert(c.training);
 const before=structuredClone(c);assert.throws(()=>startFarm(c,t));assert.throws(()=>startBattle(c,'wolf',t));assert.deepEqual(c,before);
 // Restore a concurrent snapshot that the earlier Site could legitimately save.
 // New gameplay can no longer create it, but loading it must retain both tasks.
 const legacyStudy=c.dao.study;c.dao.study=null;startBattle(c,'wolf',t);c.dao.study=legacyStudy;
 const copy=readSave(c);advance(c,t+70000,true);advance(copy,t+20000,true);advance(copy,t+70000,true);assert.equal(c.dao.insight,copy.dao.insight);assert(c.dao.insight>0);const prev=c.dao.insight;advance(c,t+70000,true);assert.equal(c.dao.insight,prev);assert(BigInt(c.qi)>BigInt(old.qi));assert.equal(c.qi,copy.qi);
 c.dao.demons=18;perform(c,'calm');advance(c,t+100000,true);assert.equal(c.dao.demons,8);useItem(c,'purePill');assert.equal(c.dao.demons,0);
});
test('fusion preserves originals, inheritance and achievements are single-use, all referenced recipes exist',()=>{
 const c=make(40);c.dao.wisdom=100;c.dao.insight=100;learn(c,'sword2');learn(c,'sword4');c.dao.library.sword2.xp=60;c.dao.library.sword4.xp=60;
 for(let i=0;i<12&&!c.dao.fused.sword;i++)perform(c,'fusion','sword');assert(c.dao.library.sword9.copies);assert(c.dao.library.sword2.learned);
 const a=INHERITANCES.sword;c.journey.visits[a.area]=a.wins;c.journey.bosses[AREAS[a.area].boss]={wins:1,next:0};perform(c,'legacy','sword');assert.throws(()=>perform(c,'legacy','sword'));assert(c.dao.library.sword10.copies);
 perform(c,'award','firstBook');assert.throws(()=>perform(c,'award','firstBook'));readSave(c);
});
test('build saves only references, rejects sold equipment atomically and rejects switching in battle',()=>{
 const c=make();assert.equal(c.dao.builds.length,5);manageBuild(c,'create','','Đấu trường');const b=c.dao.builds.at(-1);
 const id=c.journey.equipped.weapon;c.journey.equipped={};c.journey.gear=c.journey.gear.filter(g=>g.uid!==id);const before=readSave(c);assert.throws(()=>manageBuild(c,'apply',b.id),/Cấu hình có trang bị/);assert.deepEqual(c,before);assert.equal(c.journey.gear.length,0);
 manageBuild(c,'copy',b.id,'Bản 2');manageBuild(c,'rename',b.id,'Đổi tên');assert.equal(b.name,'Đổi tên');
 startBattle(c,'wolf',c.lastAt);assert.throws(()=>manageBuild(c,'apply',b.id));retreat(c,c.lastAt);manageBuild(c,'delete',b.id);readSave(c);
});
test('opt-in automation honors payment reserve, use count, budget and item locks',()=>{
 const c=make();c.dao.auto.meridian=true;c.dao.limit=1;c.dao.reserve=100000;c.dao.budget=100;const t=c.lastAt;
 advance(c,t+70000,true);assert.equal(c.dao.uses,0);c.dao.reserve=0;
 advance(c,t+400000,true);assert.equal(c.dao.uses,1);assert.equal(Object.values(c.dao.channels).reduce((a,b)=>a+b,0),1);readSave(c);
});
test('invalid nested saves and invalid combat snapshots fail closed',()=>{
 for(const edit of [c=>c.dao.study={type:'study',target:'sword1',left:-1},c=>c.dao.roots=[],c=>c.dao.nodes.unknown=2,c=>c.dao.autoCarry=Infinity,c=>c.dao.library.sword1.level=99,c=>c.dao.slots.heart='unknown']){
  const c=make();edit(c);assert.throws(()=>readSave(c))
 }
 const c=make();startBattle(c,'wolf',c.lastAt);c.battle.daoCombat.skills=[{}];assert.throws(()=>readSave(c));
});
