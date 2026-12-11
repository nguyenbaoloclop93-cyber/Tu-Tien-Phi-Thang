import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {bindAccount,accountPref} from '../dist/scope.js';
import {STORY_QUESTS,reconcileStory,storyProgress,claimStoryQuest} from '../dist/game/site-master/story.js';
import {ensureCampaign,campaignProgress} from '../dist/game/site-master/campaign.js';
import {CAMPAIGN_QUESTS} from '../dist/game/site-master/campaign-catalog.js';
import {normalizeQuestPins,questPinRows,createQuestPinStore,questPinStore,questPinsPanel,questPinButton} from '../dist/ui/quest-pins.js';
import {storyPanel,siteMasterControls} from '../dist/ui/site-master-views.js';
import {campaignPanel,campaignControls} from '../dist/ui/campaign-views.js';
import {assertMountainQuestPreservation,beforeMountainText} from './helpers/mountain-story-contract.js';

const T=1796967600000,first='v31.quest.00.01',story='v31.quest.00.02';
const sides=['master.quest.00.side.01','master.quest.00.side.07','master.quest.00.side.13'];
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
function make({open=true,at=T}={}){
 const c=createCharacter({name:'Theo dõi',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'quest-pins'},at);
 reconcileStory(c,at);ensureCampaign(c);if(open)claimStoryQuest(c,first,at);
 c.extensionForFuture={keep:['pins',8,3]};return readSave(c);
}
function memory(){const data=new Map(),writes=[];const io={read:(k,f)=>data.get(k)??f,write:(k,v)=>{data.set(k,v);writes.push([k,v]);}};return {data,writes,io,store:createQuestPinStore(io)};}
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);for(const x of Object.values(o))freeze(x);}return o;};
const tag=(html,id)=>[...html.matchAll(/<button\b[^>]*>/g)].map(x=>x[0]).find(x=>x.includes('data-quest-pin="'+id+'"'));

test('pin preference parser bounds and validates the known ID list without accepting arbitrary keys',()=>{
 for(const bad of [null,'{',{},[],{version:2,ids:[story]},{version:1,ids:'bad'},' '.repeat(5000)])assert.deepEqual(normalizeQuestPins(bad),[]);
 const raw={version:1,ids:['__proto__','unknown',story,story,...sides,'v31.quest.01.01']};
 assert.deepEqual(normalizeQuestPins(JSON.stringify(raw)),[story,sides[0],sides[1]]);assert.equal({}.polluted,undefined);
});

test('legacy and current render read pins without initializing missions, writing preferences or touching save state',()=>{
 const m=memory(),c=make(),legacy=structuredClone(c);delete legacy.missions.story;delete legacy.missions.campaign;
 for(const value of [legacy,c]){const before=structuredClone(value);freeze(value);questPinRows(value,[first,...sides]);storyPanel(value,{pinStore:m.store});campaignPanel(value,{questPinStore:m.store});questPinsPanel(value,{store:m.store});assert.deepEqual(value,before);}
 assert.equal(m.writes.length,0);assert.deepEqual(m.store.ids(legacy),[]);
});

test('three current objectives persist as UI preferences; a fourth is refused without eviction or save mutation',()=>{
 const m=memory(),c=make(),before=structuredClone(c);for(const id of [story,sides[0],sides[1]])assert(m.store.toggle(c,id).pinned);
 assert.deepEqual(m.store.ids(c),[story,sides[0],sides[1]]);assert.deepEqual(createQuestPinStore(m.io).ids(c),m.store.ids(c));
 const stored=[...m.data];assert.throws(()=>m.store.toggle(c,sides[2]),/đủ 3/);assert.deepEqual([...m.data],stored);assert.equal(m.writes.length,3);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 assert.match(tag(questPinButton(sides[2],m.store.ids(c),'campaignPin'),sides[2]),/disabled/);assert.doesNotMatch(tag(questPinButton(story,m.store.ids(c)),story),/disabled/);
});

test('unknown, future, uninitialized and newly completed quest IDs cannot be pinned',()=>{
 const m=memory(),c=make(),before=structuredClone(c);
 for(const id of ['unknown','__proto__','v31.quest.01.01',first])assert.throws(()=>m.store.toggle(c,id),/đang mở/);
 const legacy=structuredClone(c);delete legacy.missions.story;delete legacy.missions.campaign;assert.throws(()=>m.store.toggle(legacy,story),/đang mở/);
 assert.equal(m.writes.length,0);assert.deepEqual(c,before);
});

test('a completed pinned objective remains removable without replaying its canonical reward',()=>{
 const m=memory(),c=make({open:false});m.store.toggle(c,first);const reward=claimStoryQuest(c,first,T);assert(reward.claimed);const afterReward=structuredClone(c);
 assert.equal(m.store.rows(c)[0].claimed,true);assert.match(questPinsPanel(c,{store:m.store}),/Đã hoàn tất/);
 const removed=m.store.toggle(c,first);assert.equal(removed.pinned,false);assert.deepEqual(removed.ids,[]);assert.deepEqual(c,afterReward);assert.deepEqual(readSave(c),afterReward);assert.throws(()=>m.store.toggle(c,first),/đang mở/);
});

test('actual scoped preference owner keeps character and account keys separate',()=>{
 const previous=globalThis.localStorage,data=new Map(),scope='7'.repeat(64),foreign='8'.repeat(64);
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))};
 try{
  assert(bindAccount({site:'tu-tien-phi-thang',scope,legacy:false}));const c=make(),other=make({at:T+1});assert.notEqual(c.id,other.id);
  const foreignKey='ttpt.tu-tien-phi-thang-'+foreign+'.quest-pins-v1:'+c.id;data.set(foreignKey,JSON.stringify({version:1,ids:[sides[0]]}));
  assert.deepEqual(questPinStore.ids(c),[]);questPinStore.toggle(c,story);assert.deepEqual(questPinStore.ids(c),[story]);assert.deepEqual(questPinStore.ids(other),[]);
  const key=accountPref('quest-pins-v1:'+c.id);assert(key.includes(scope));assert.deepEqual(JSON.parse(data.get(key)).ids,[story]);assert.deepEqual(JSON.parse(data.get(foreignKey)).ids,[sides[0]]);
 }finally{if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous;}
});

test('a blocked preference write is reported and never changes gameplay or pretends to persist',()=>{
 const c=make(),before=structuredClone(c),silent=createQuestPinStore({read:()=>'',write(){}}),throws=createQuestPinStore({read:()=>'',write(){throw Error('quota');}});
 assert.throws(()=>silent.toggle(c,story),/Chưa lưu/);assert.throws(()=>throws.toggle(c,story),/quota/);assert.deepEqual(c,before);assert.deepEqual(silent.ids(c),[]);
});

test('corrupt or now-locked preferences are ignored on read and repaired only by an explicit pin action',()=>{
 const m=memory(),c=make(),key='quest-pins-v1:'+c.id;m.data.set(key,'{');storyPanel(c,{pinStore:m.store});assert.equal(m.data.get(key),'{');assert.equal(m.writes.length,0);
 m.data.set(key,JSON.stringify({version:1,ids:['v31.quest.01.01',story]}));assert.deepEqual(m.store.ids(c),[story]);assert.equal(m.writes.length,0);
 m.store.toggle(c,sides[0]);assert.deepEqual(JSON.parse(m.data.get(key)).ids,[story,sides[0]]);assert.equal(m.writes.length,1);
});

test('pinned progress is derived from the latest committed character without claiming rewards on read',()=>{
 const m=memory(),c=make();m.store.toggle(c,story);assert.equal(m.store.rows(c)[0].progress,0);
 // Synthetic reader-valid progress update; this is not a natural progression claim.
 c.missions.story.progress[story]=1;readSave(c);const before=structuredClone(c),writes=m.writes.length,rows=m.store.rows(c);assert.equal(rows[0].progress,1);assert.equal(rows[0].ready,true);assert.equal(rows[0].claimed,false);
 assert.match(questPinsPanel(c,{rows}),/Có thể hoàn tất/);assert.deepEqual(c,before);assert.equal(m.writes.length,writes);
});

test('story pin controller refreshes only the already-open story dialog and never invokes save mutation',async()=>{
 const m=memory(),c=make(),before=structuredClone(c),events={refresh:0,shows:[],notices:[]};let dialog=false;
 const ui=siteMasterControls({get:()=>c,pinStore:m.store,isDialogOpen:()=>dialog,mutate:()=>{throw Error('Unexpected gameplay write');},refresh:()=>events.refresh++,show:(html,name)=>events.shows.push({html,name}),notify:x=>events.notices.push(x)});
 assert(await ui.handle('siteStoryPin',story));assert.equal(events.shows.length,0);assert.equal(events.refresh,1);
 dialog=true;assert(await ui.handle('siteStoryPin',story));assert.equal(events.shows.length,1);assert.equal(events.shows[0].name,'siteStory');assert.match(events.shows[0].html,/data-quest-pins/);assert.equal(events.refresh,2);assert.deepEqual(m.store.ids(c),[]);assert.deepEqual(c,before);
 await assert.rejects(ui.handle('siteStoryPin','v31.quest.01.01'));assert.equal(events.refresh,2);assert.equal(await ui.handle('unknown',''),false);
});

test('campaign pin controller uses the selected slot and the same three-objective store without navigation or save writes',async()=>{
 const m=memory(),firstChar=make(),second=make({at:T+1}),before1=structuredClone(firstChar),before2=structuredClone(second);let current=firstChar,refresh=0;
 const ui=campaignControls({ctx:{},get:()=>current,pinStore:m.store,mutate:()=>{throw Error('Unexpected gameplay write');},refresh:()=>refresh++,show:()=>{throw Error('Unexpected dialog');},notify(){},go:()=>{throw Error('Unexpected navigation');}});
 assert(await ui.handle('campaignPin:'+sides[0]));current=second;assert(await ui.handle('campaignPin:'+sides[1]));assert.deepEqual(m.store.ids(firstChar),[sides[0]]);assert.deepEqual(m.store.ids(second),[sides[1]]);assert.equal(refresh,2);assert.deepEqual(firstChar,before1);assert.deepEqual(second,before2);assert.equal(await ui.handle('notCampaign'),false);
});

test('actual story/campaign controls expose capped pins and preserve the original550 entries apart from verified mountain/valley prose',()=>{
 const m=memory(),c=make();for(const id of [story,sides[0],sides[1]])m.store.toggle(c,id);const before=structuredClone(c);
 const html=storyPanel(c,{pinStore:m.store})+campaignPanel(c,{masterRealm:0,questPinStore:m.store});assert.equal((html.match(/data-quest-pins /g)||[]).length,1);assert.equal((html.match(/data-pinned-quest=/g)||[]).length,3);assert.match(tag(html,story),/aria-pressed="true"/);assert.match(tag(html,sides[2]),/disabled/);assert(!/NaN|undefined/.test(html));assert.deepEqual(c,before);
 assertMountainQuestPreservation();
 const baseline=JSON.parse(fs.readFileSync(new URL('../docs/master-v32/SITE_QUEST_PINS_BASELINE.json',import.meta.url),'utf8'));assert.equal(baseline.catalog_count,550);assert.equal(hash(beforeMountainText([...STORY_QUESTS,...CAMPAIGN_QUESTS])),baseline.catalog_sha256);assert.equal(storyProgress(c).length+campaignProgress(c).length,550);
});
