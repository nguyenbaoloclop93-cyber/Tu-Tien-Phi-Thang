// Preflight only: real constructors, readers, owners and writer canonicalization.
// This file does not run a browser, IndexedDB, layout, animation or native audio.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as e from '../dist/game/engine.js';
import * as s from '../dist/game/storage.js';
import * as levels from '../dist/game/realm-level.js';
import * as battle from '../dist/game/combat.js';
import * as skills from '../dist/game/site-master/skill-state.js';
import * as story from '../dist/game/site-master/story.js';
import * as campaign from '../dist/game/site-master/campaign.js';
import * as trade from '../dist/game/trades/state.js';
import * as receipts from '../dist/game/breakthrough-receipts.js';
import {stats,normalizeVitals} from '../dist/game/stats.js';
import {VERSION} from '../dist/game/data.js';
import {ENEMIES} from '../dist/game/world.js';
import {NPC_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {settleSlot} from '../dist/game/settle.js';
import {syncCollections} from '../dist/game/expansion/codex.js';
import {syncGrades} from '../dist/game/trades/effects.js';
import {ensureOptimization} from '../dist/game/optimization/state.js';
import {syncCodex,claimCodexEntry} from '../dist/game/codex.js';
import {campaignPanel,campaignControls} from '../dist/ui/campaign-views.js';
import {storyPanel} from '../dist/ui/site-master-views.js';
import {combatView} from '../dist/ui/adventure-views.js';
import {masterCombatGrid,masterEnemyDetail,masterSkillControls} from '../dist/ui/master-skill-views.js';
import {codexView,codexItemDialog} from '../dist/ui/codex-views.js';
import {cultivation} from '../dist/ui/cultivate-view.js';
import {artForMaster} from '../dist/ui/master-art.js';
import {R15_STORY_CHAPTERS,r15StoryBrowserManifest,createR15StoryBrowserFixture,createR15SkillFxBrowserFixture,createR15BearBrowserFixture} from '../qa/r15-browser-fixtures.js';
import {R14_BREAKTHROUGH_GROUP_COUNT,createR14BreakthroughFixture,normalizeR14FixtureOwner} from '../qa/r14-breakthrough-browser.js';
import {assertSevenChapterPreservation,SEVEN_CHAPTERS} from './helpers/seven-chapter-contract.js';

const T=1796967600000,api={e,s,levels,trade,stats,story,campaign,skills,battle};
function writer(initial){
 let row={current:s.readSave(structuredClone(initial)),backup:structuredClone(initial),revision:1};
 return {get row(){return structuredClone(row);},async edit(id,change){
  assert.equal(id,row.current.id);const before=structuredClone(row.current),c=s.readSave(row.current);syncCollections(c,c.lastAt);const value=change(c);assert(!value?.then);
  syncCollections(c,c.lastAt);c.gameVersion=VERSION;syncGrades(c);ensureOptimization(c,c.lastAt);row={current:s.readSave(c),backup:before,revision:row.revision+1};return {c:structuredClone(row.current),value,revision:row.revision};
 }};
}
function claimPrior(c,realm){for(let r=0;r<realm;r++){
 for(const q of story.STORY_QUESTS.filter(q=>q.realm===r)){c.missions.story.progress[q.id]=q.goal;assert(story.claimStoryQuest(c,q.id,T).claimed);}
 for(const q of campaign.CAMPAIGN_QUESTS.filter(q=>q.realm===r&&q.kind==='main')){c.missions.campaign.progress[q.id]=q.goal;assert(campaign.claimCampaignQuest(c,q.id,T).claimed);}
}}

test('R15 main and helper programs parse without executing a server or a browser',()=>{
 const main=fs.readFileSync(new URL('../qa/site-r4-browser.mjs',import.meta.url),'utf8'),start=main.indexOf('async function browserSuite(cfg){'),end=main.indexOf('\nfunction html()',start);
 assert(start>0&&end>start);assert.doesNotThrow(()=>new vm.Script(main.slice(start,end)));
 assert.equal(R14_BREAKTHROUGH_GROUP_COUNT,5);assert.equal(R15_STORY_CHAPTERS.length,7);
 assertSevenChapterPreservation();assert.deepEqual(R15_STORY_CHAPTERS,SEVEN_CHAPTERS.map(({realm,areaId,reward})=>({realm,areaId,rewardStones:reward})));
});

for(const realm of [4,5,6,7,8,9,10])test('R15 browser chapter fixture '+realm+' preserves exact140 scope and canonical claim/visit/talk state',async()=>{
 const chapter=r15StoryBrowserManifest(story,campaign).chapters.find(q=>q.realm===realm),initial=createR15StoryBrowserFixture(chapter,api,T),w=writer(initial),id=initial.id;
 assert.deepEqual(s.readSave(initial),initial);await w.edit(id,c=>claimPrior(c,realm));let live=w.row.current;const stones=BigInt(live.stones),before=structuredClone(live);
 const legacy=story.STORY_QUESTS.filter(q=>q.realm===realm),rows=campaign.CAMPAIGN_QUESTS.filter(q=>q.realm===realm&&q.kind==='main');assert.deepEqual([...legacy,...rows].map(q=>q.id),chapter.questIds);
 assert(storyPanel(live).includes(legacy[0].desc));assert.deepEqual(live,before);
 for(const q of legacy)await w.edit(id,c=>{c.missions.story.progress[q.id]=q.goal;return story.claimStoryQuest(c,q.id,T);});live=w.row.current;assert.equal(story.storyChapterComplete(live,realm),false);
 let shown='';const ctx={masterRealm:realm},ui=campaignControls({ctx,get:()=>live,mutate:async fn=>{const out=await settleSlot(w.edit,id,T,false,fn);live=out.c;return out.value.result;},refresh(){},show:html=>{shown=html;},notify(){},go(){}});
 const first=rows[0],npc=NPC_BY_ID[first.targetId];assert(campaignPanel(live,ctx).includes('campaignVisit:'+npc.areaId));
 await ui.handle('campaignVisit:'+npc.areaId);assert.equal(live.journey.area,npc.areaId);await ui.handle('campaignTalk:'+npc.id);assert(shown.includes(npc.nameVi));await ui.handle('campaignClaim:'+first.id);
 for(const q of rows.slice(1)){await w.edit(id,c=>{c.missions.campaign.progress[q.id]=q.goal;});live=w.row.current;await ui.handle('campaignClaim:'+q.id);assert.deepEqual(s.readSave(live),live);}
 assert(story.storyChapterComplete(live,realm));assert.equal(live.missions.story.completedChapters[realm],chapter.endingId);assert.equal(BigInt(live.stones)-stones,BigInt(chapter.rewardStones));assert.deepEqual(live.extensionForFuture,{chapter:realm,untouched:true});
 const html=storyPanel(live)+campaignPanel(live,ctx);for(const q of [...legacy,...rows])assert.equal(html.split(q.desc).length-1,1);
 const paid=w.row.current;await ui.handle('campaignClaim:'+chapter.endingId);assert.deepEqual(w.row.current,paid);for(let r=0;r<realm;r++)assert(story.storyChapterComplete(live,r));
});

test('R15 bear browser fixture supports20 opponents, exact32/64 identity and valid codex claim states',async()=>{
 const c=createR15BearBrowserFixture(api,T),id=c.id,w=writer(c);assert.equal(ENEMIES.blackwolfking.name,'Hắc Hùng Bá Chủ');assert.equal(c.journey.area,'forest');assert.deepEqual(s.readSave(c),c);
 await w.edit(id,()=>{});await w.edit(id,x=>battle.startBattle(x,'blackwolfking',T,false,20));let live=w.row.current;assert.equal(live.battle.squad.length,20);assert.equal(live.battle.squad[0].id,'blackwolfking');
 for(const html of [combatView(live,{enemy:'blackwolfking',speed:1,paused:true}),masterCombatGrid(live),masterEnemyDetail(live,0)])assert(html.includes('data-enemy-art="blackwolfking"')&&html.includes('./assets/enemies/blackwolfking-v1.webp'));
 const ui=masterSkillControls({ctx:{},get:()=>live,show(){},close(){},refresh(){},notify(){},mutate:async fn=>{const result=await settleSlot(w.edit,id,T,false,fn);live=result.c;return result.value.result;}});await ui.handle('masterFocus:1');assert.equal(live.battle.focus,1);assert.equal(live.battle.squad[1].boss,false);assert.notEqual(live.battle.squad[1].id,'blackwolfking');assert.deepEqual(s.readSave(live),live);
 for(const mode of ['unseen','seen','claimed']){const q=e.createCharacter({name:'QA Bear '+mode,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r4-browser-qa'},T);q.training=false;q.extensionForFuture={keep:['blackwolfking-codex',8,3]};if(mode!=='unseen'){(q.codex.seen.enemies??={}).blackwolfking=true;if(mode==='claimed')(q.codex.claimed.enemies??={}).blackwolfking=true;}syncCodex(q);assert.deepEqual(s.readSave(q),q);
  for(const html of [codexView(q,{codexTab:'codex',codexCat:'enemies',codexQuery:ENEMIES.blackwolfking.name}),codexItemDialog(q,'enemies','blackwolfking')])assert(html.includes('data-entity-art="enemy:blackwolfking"')&&html.includes('./assets/enemies/blackwolfking-v1.webp'));
  if(mode==='seen'){const before=BigInt(q.stones),rng=q.rng;claimCodexEntry(q,'enemies','blackwolfking',T);normalizeVitals(q);assert.equal(BigInt(q.stones)-before,10n);assert.equal(q.rng,rng);assert.deepEqual(s.readSave(q),q);}
 }
 assert.equal(artForMaster('enemy','blackwolfking').icon,'swords');
});

test('R15 skill FX fixture survives writer canonicalization, cast commit and pure reload',async()=>{
 const c=createR15SkillFxBrowserFixture(api,T),w=writer(c);assert.deepEqual(s.readSave(c),c);await w.edit(c.id,()=>{});const before=w.row.current;
 await w.edit(c.id,x=>{while(x.battle.elapsed<700){const b=x.battle,ms=Math.min(700-b.elapsed,Math.max(1,battle.nextBattleEvent(b)-b.elapsed));battle.battleSlice(x,ms,T+b.elapsed);}});
 const row=w.row;assert.equal(row.current.battle.masterRuntime.casts['v31.skill.character.01'],1);assert.deepEqual(row.backup,before);assert.deepEqual(s.selectCopy(row).c,row.current);assert.deepEqual(s.readSave(row.current),row.current);assert.deepEqual(row.current.extensionForFuture,c.extensionForFuture);
 const imported=s.importCopy(JSON.stringify(row.current));assert.notEqual(imported.id,c.id);assert.deepEqual(imported.battle,row.current.battle);assert.deepEqual(s.readSave(imported),imported);
});

const economic=c=>({stage:c.stage,level:c.realmLevel,qi:c.qi,stones:c.stones,inventory:c.inventory,qualities:c.trades.qualities,marks:c.trades.marks,rng:c.rng,failures:c.failures});
for(const kind of ['novice','minor','gate-success','gate-failure'])test('audited receipt browser fixture '+kind+' satisfies current reader and canonical economic result',async()=>{
 const c=createR14BreakthroughFixture(kind,api,T),w=writer(c);assert.deepEqual(s.readSave(c),c);await w.edit(c.id,()=>{});const initial=w.row.current,expected=structuredClone(initial),expectedSuccess=e.breakthrough(expected,T);
 assert.equal(expectedSuccess,kind!=='gate-failure');const prepared=await w.edit(c.id,x=>e.prepareBreakthrough(x,{expectedRevision:0,minGrade:3},T)),request={transactionId:prepared.value.id,expectedRevision:prepared.value.revision};
 assert(cultivation(prepared.c,{}).includes('data-breakthrough-phase="attempt"'));const committed=await w.edit(c.id,x=>e.attemptBreakthrough(x,request,T));assert.equal(committed.value.success,expectedSuccess);assert.deepEqual(economic(committed.c),economic(expected));assert.deepEqual(s.readSave(committed.c),committed.c);
 const paid=w.row.current,repeated=await w.edit(c.id,x=>e.attemptBreakthrough(x,request,T));assert(repeated.value.replayed);assert.deepEqual(w.row.current,paid);
 await w.edit(c.id,x=>e.stabilizeBreakthrough(x,{transactionId:committed.value.id,expectedRevision:x.dao.breakthroughs.revision}));assert.equal(receipts.breakthroughPhase(w.row.current,e.advanceInfo(w.row.current)).phase,'prepare');
});

test('audited receipt browser partition and future-primary fixtures retain full state through current writer hooks',async()=>{
 const base=createR14BreakthroughFixture('novice',api,T);base.training=true;base.autoBreak=true;base.inventory.herb=3;base.inventory.mat01=0;const split=structuredClone(base);split.id='qa-r15-partition';
 for(const c of [base,split])e.prepareBreakthrough(c,{expectedRevision:0},T);const whole=writer(base),parts=writer(split);await whole.edit(base.id,c=>e.advance(c,T+1000));for(const elapsed of [1,137,500,1000])await parts.edit(split.id,c=>e.advance(c,T+elapsed));
 assert.deepEqual(normalizeR14FixtureOwner(whole.row.current),normalizeR14FixtureOwner(parts.row.current));const current=whole.row.current;assert.equal(current.dao.breakthroughs.serial,3);assert(current.dao.breakthroughs.receipts.every(r=>r.at===T&&r.success&&r.spent.items.herb===1));
 const future=structuredClone(whole.row);future.current.dao.breakthroughs.version=2;const before=structuredClone(future);for(const run of [()=>s.readSave(future.current),()=>s.selectCopy(future),()=>s.previewImport(JSON.stringify(future)),()=>s.importCopy(JSON.stringify(future))])assert.throws(run,s.NewerSave);assert.deepEqual(future,before);
});
