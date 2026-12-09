import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {GOODS,GEAR} from '../dist/game/items.js';
import {ENEMIES} from '../dist/game/world.js';
import {codexCatalog,CODEX_CATEGORIES,describeItem,itemSources} from '../dist/game/expansion/sources.js';
import {syncCollections,codexProgress,claimDiscovery,researchEntry,codexBonuses,claimCodexMilestone,validCollections} from '../dist/game/expansion/codex.js';
import {QUEST_GROUPS,questPeriods,syncQuests,questBoard,claimQuest,claimPermanentQuest} from '../dist/game/expansion/quests.js';
import {collectionView,collectionItemView,questsView} from '../dist/ui/collection-views.js';
import {collectionControls} from '../dist/ui/collection-actions.js';
const T=Date.UTC(2026,11,9,12);
const make=()=>createCharacter({name:'Đồ Giám QA',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'collections'},T);

test('EXP002 collection: 20 populated categories and all inventory/gear items have real sources',()=>{
 const c=make(),catalog=codexCatalog();
 assert.equal(Object.keys(CODEX_CATEGORIES).length,20);
 for(const id of Object.keys(CODEX_CATEGORIES))assert(Object.values(catalog).some(x=>x.category===id),id);
 for(const id of [...Object.keys(GOODS),...Object.keys(GEAR)]){
  assert(describeItem(c,id),id);assert(itemSources(c,id).length>0,id);
 }
 assert.equal(Object.values(catalog).filter(x=>x.category==='beasts').length,40);
 assert.equal(Object.values(catalog).filter(x=>x.category==='puppets').length,20);
});

test('EXP002 collection: drop sources are derived from real loot and viewing never grants discovery',()=>{
 const c=make(),before=structuredClone(c),sources=itemSources(c,'herb');
 for(const source of sources.filter(x=>x.kind==='enemy')){
  const row=ENEMIES[source.enemy].loot.find(x=>x.id==='herb');assert(row);
  assert.equal(source.chance,row.chance);
 }
 assert(sources.some(x=>x.enemy==='wolf'&&x.available));
 const html=collectionItemView(c,'herb');assert.match(html,/Nguồn có thể nhận/);assert.match(html,/collectionSource:/);
 assert.deepEqual(c,before);
 assert.deepEqual(itemSources(c,'does-not-exist'),[]);
});

test('EXP002 collection: sources retain locked realm and hidden encounter explanations',()=>{
 const c=make();
 const boss=itemSources(c,'monster:starloom').find(x=>x.kind==='enemy');
 assert.equal(boss.available,false);assert(boss.reason);
 const hidden=itemSources(c,'monster:wellspirit')[0];assert.equal(hidden.available,false);
 c.stage=4;c.realmLevel=31;c.journey.hidden.village=true;
 assert.equal(itemSources(c,'monster:wellspirit')[0].available,true);
});

test('EXP002 collection: retro-discovery preserves earned records without automatic rewards',()=>{
 const c=make(),money=c.stones;
 c.inventory.herb=3;syncCollections(c,T);
 assert(c.expansion.codex.seen['item:herb']);assert.equal(c.stones,money);
 c.inventory.herb=0;syncCollections(c,T+1000);
 assert(c.expansion.codex.seen['item:herb']);
 claimDiscovery(c,'item:herb');const after=c.stones;
 assert.equal(BigInt(after),BigInt(money)+2n);
 assert.throws(()=>claimDiscovery(c,'item:herb'));assert.equal(c.stones,after);
 assert(readSave(c));
});

test('EXP002 collection: research charges exact costs, caps at III and protects locked inputs',()=>{
 const c=make();c.stones='100';c.inventory.refineDust=3;syncCollections(c,T);
 const key='item:herb';assert(c.expansion.codex.seen[key]);
 assert.equal(researchEntry(c,key),1);assert.equal(c.stones,'97');
 c.journey.locked.refineDust=true;const held=structuredClone(c);
 assert.throws(()=>researchEntry(c,key));assert.deepEqual(c,held);
 c.journey.locked.refineDust=false;
 assert.equal(researchEntry(c,key),2);assert.equal(researchEntry(c,key),3);
 assert.equal(c.stones,'82');assert.equal(c.inventory.refineDust,0);
 const maxed=structuredClone(c);assert.throws(()=>researchEntry(c,key));assert.deepEqual(c,maxed);
 assert.equal(c.expansion.counters.research,3);
 for(const k of Object.keys(codexCatalog())){c.expansion.codex.seen[k]=true;c.expansion.codex.research[k]=3;}
 assert.deepEqual(codexBonuses(c),{hp:.02,rate:.02});
});

test('EXP002 collection: collection milestones cannot be replayed or partially credited into full inventory',()=>{
 const c=make();syncCollections(c,T);assert(codexProgress(c).seen>=10);
 c.inventory.mat01=999999999;const full=structuredClone(c);
 assert.throws(()=>claimCodexMilestone(c,10));assert.deepEqual(c,full);
 c.inventory.mat01=0;claimCodexMilestone(c,10);const paid=structuredClone(c);
 assert.throws(()=>claimCodexMilestone(c,10));assert.deepEqual(c,paid);
 assert(readSave(c));
});

test('EXP002 quests: UTC+7 midnight and Monday boundaries are deterministic',()=>{
 const before=Date.UTC(2026,11,13,16,59,59),after=Date.UTC(2026,11,13,17);
 assert.equal(questPeriods(after).daily,questPeriods(before).daily+1);
 assert.equal(questPeriods(after).weekly,questPeriods(before).weekly+1);
 assert.equal(questPeriods(after+3600000).weekly,questPeriods(after).weekly);
});

test('EXP002 quests: daily/weekly progress is earned after snapshot and rewards exactly once',()=>{
 const c=make();syncCollections(c,T);
 const day=c.expansion.quests.daily.period;
 c.wins+=3;
 assert(questBoard(c,'daily').find(x=>x.id==='battle').ready);
 const money=BigInt(c.stones);claimQuest(c,'daily','battle',day,T);
 assert.equal(BigInt(c.stones),money+8n);
 const paid=structuredClone(c);assert.throws(()=>claimQuest(c,'daily','battle',day,T));assert.deepEqual(c,paid);
 assert.equal(questBoard(c,'weekly').find(x=>x.id==='battle').ready,false);
 c.wins+=12;const week=c.expansion.quests.weekly.period;
 claimQuest(c,'weekly','battle',week,T);
 assert.throws(()=>claimQuest(c,'weekly','battle',week,T));
 assert(readSave(c));
});

test('EXP002 quests: stale claim tokens and clock rollback cannot reopen previously paid cycles',()=>{
 const c=make();syncCollections(c,T);
 const initial=c.expansion.quests.daily.period;c.wins=3;claimQuest(c,'daily','battle',initial,T);
 syncQuests(c,T+86400000);const current=c.expansion.quests.daily.period;
 assert.equal(current,initial+1);assert.equal(questBoard(c,'daily').find(x=>x.id==='battle').progress,0);
 c.wins=6;assert.throws(()=>claimQuest(c,'daily','battle',initial,T+86400000));
 claimQuest(c,'daily','battle',current,T+86400000);
 const paid=c.stones;syncQuests(c,T);
 assert.equal(c.expansion.quests.daily.period,current);
 assert.throws(()=>claimQuest(c,'daily','battle',current,T));
 assert.equal(c.stones,paid);
});

test('EXP002 quests: unlocked activities adapt without resetting prior claims or baselines',()=>{
 const c=make();syncCollections(c,T);
 assert.equal(QUEST_GROUPS.length,12);
 assert(!c.expansion.quests.daily.tasks.includes('puppet'));
 c.wins=3;claimQuest(c,'daily','battle',c.expansion.quests.daily.period,T);
 c.stage=9;c.realmLevel=1;c.trades.jobs.alchemy={xp:0,tool:1,done:0,failed:0};
 syncQuests(c,T+1000);
 assert(c.expansion.quests.daily.tasks.includes('puppet'));
 assert(c.expansion.quests.daily.tasks.includes('crafting'));
 assert(c.expansion.quests.daily.claimed.includes('battle'));
 assert.equal(c.expansion.quests.daily.baseline.battle,0);
});

test('EXP002 quests: story and achievement rewards are permanent independent once-only claims',()=>{
 const c=make();syncCollections(c,T);c.wins=3;
 claimPermanentQuest(c,'story','story_battle');claimPermanentQuest(c,'achievement','achievement_battle_1');
 const paid=structuredClone(c);assert.throws(()=>claimPermanentQuest(c,'story','story_battle'));assert.throws(()=>claimPermanentQuest(c,'achievement','achievement_battle_1'));assert.deepEqual(c,paid);
 assert(readSave(c));
});

test('EXP002 quests: paused time cannot complete cultivation missions',()=>{
 const c=make();syncCollections(c,T);c.training=false;advance(c,T+600000,true);
 assert.equal(c.expansion.counters.cultivate,0);
 c.training=true;advance(c,c.lastAt+300000,true);
 assert.equal(c.expansion.counters.cultivate,5);
 assert(questBoard(c,'daily').find(x=>x.id==='cultivation').ready);
});

test('EXP002 collection: schema rejects invented codex keys, excessive research and duplicate reward claims',()=>{
 const c=make();syncCollections(c,T);assert(validCollections(c.expansion));
 const a=structuredClone(c.expansion);a.codex.seen['invented:key']=true;assert.equal(validCollections(a),false);
 const b=structuredClone(c.expansion);b.codex.research['item:herb']=4;assert.equal(validCollections(b),false);
 const d=structuredClone(c.expansion);d.codex.claimed=['item:herb','item:herb'];assert.equal(validCollections(d),false);
});

test('EXP002 collection UI: info, trackers and source navigation operate without starting combat',async()=>{
 const c=make();syncCollections(c,T);const ctx={trade:{},dao:{}},routes=[],shown=[];
 const controls=collectionControls({get:()=>c,ctx,show:html=>shown.push(html),close:()=>{},mutate:async fn=>fn(c,T),refresh:()=>{},go:id=>routes.push(id),notify:()=>{}});
 await controls.handle('collectionItem',encodeURIComponent('item:herb'));assert.match(shown.at(-1),/Thanh Lang/);
 await controls.handle('collectionTrack',encodeURIComponent('item:herb'));assert.equal(c.expansion.tracked,'item:herb');
 await controls.handle('collectionSource',encodeURIComponent('item:herb')+'~enemy_wolf');
 assert.equal(routes.at(-1),'combat');assert.equal(ctx.enemy,'wolf');assert.equal(c.battle,null);
 assert.match(collectionView(c,ctx),/20 nhóm/);assert.match(questsView(c,ctx),/giờ Việt Nam/);
});

