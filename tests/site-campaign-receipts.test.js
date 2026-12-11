import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {readSave} from '../dist/game/storage.js';
import {startBattle} from '../dist/game/combat.js';
import {ENEMIES} from '../dist/game/world.js';
import {reconcileStory,claimStoryQuest} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,ensureCampaign,reconcileCampaign,claimCampaignQuest} from '../dist/game/site-master/campaign.js';

const T=1796876400451,QUEST='master.quest.00.side.03';
function make(){
 const c=createCharacter({name:'Biên nhận Sơn Hà',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'site-campaign-receipt'},T);
 c.stage=40;c.realmLevel=60;
 c.master={version:2,modifiers:['atk','hp'].map(statId=>({sourceId:'qa:receipt:'+statId,targetId:'character',statId,value:1000000,operation:'add',scope:'permanent',origin:'master'}))};
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;reconcileStory(c,T);claimStoryQuest(c,'v31.quest.00.01',T);ensureCampaign(c);
 // Existing prerequisite receipts isolate the two-wolf objective under test.
 for(const q of CAMPAIGN_QUESTS.filter(q=>['master.quest.00.side.01','master.quest.00.side.02'].includes(q.id))){c.missions.campaign.progress[q.id]=q.goal;c.missions.campaign.claimed[q.id]=true;}
 return c;
}
function start(c,id='wolf'){
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area=ENEMIES[id].area;c.journey.visits[c.journey.area]=3;
 startBattle(c,id,c.lastAt);
}
function win(c,id='wolf'){
 start(c,id);advance(c,c.lastAt+90000);assert.equal(c.journey.lastFight.result,'win');return c.journey.lastFight.receipt;
}
function historicalReceiptlessCompletion(c){
 // This fixture models a completed record written before canonical receipts.
 // That writer cannot emit the R15 journal bound to a canonical fight receipt.
 // Keep all gameplay fields and campaign fallback counters untouched.
 assert.equal(c.journey.lastFight.combatEvents.battleId,c.journey.lastFight.receipt);
 delete c.journey.lastFight.receipt;delete c.journey.lastFight.combatEvents;
}

test('starting another battle cannot replay a completed campaign event or unlock its reward early',()=>{
 const c=make();win(c);assert.equal(c.missions.campaign.progress[QUEST],1);
 start(c,'fieldrat');const before=structuredClone(c.missions.campaign),coins=c.stones;
 reconcileCampaign(c,c.lastAt);assert.deepEqual(c.missions.campaign,before);
 advance(c,c.lastAt+100,true);assert(c.battle);assert.deepEqual(c.missions.campaign,before);
 const raw=structuredClone(c);assert.throws(()=>claimCampaignQuest(c,QUEST,c.lastAt));assert.deepEqual(c,raw);assert.equal(c.stones,coins);
 const loaded=readSave(c);reconcileCampaign(loaded,loaded.lastAt);assert.deepEqual(loaded.missions.campaign,before);
 advance(loaded,loaded.lastAt+90000,true);assert.equal(loaded.journey.lastFight.id,'fieldrat');assert.equal(loaded.missions.campaign.progress[QUEST],1);
 win(loaded);assert.equal(loaded.missions.campaign.progress[QUEST],2);assert.equal(claimCampaignQuest(loaded,QUEST,loaded.lastAt).claimed,true);
 const paid=structuredClone(loaded);assert.equal(claimCampaignQuest(loaded,QUEST,loaded.lastAt).claimed,false);assert.deepEqual(loaded,paid);
});

test('the same completed receipt remains a no-op after reload and a genuinely new receipt counts once',()=>{
 const c=make(),first=win(c),loaded=readSave(c),before=structuredClone(loaded);
 reconcileCampaign(loaded,loaded.lastAt);reconcileCampaign(loaded,loaded.lastAt+1);assert.deepEqual(loaded,before);
 const second=win(loaded);assert.notEqual(first,second);assert.equal(loaded.missions.campaign.progress[QUEST],2);
 const once=structuredClone(loaded);reconcileCampaign(loaded,loaded.lastAt);assert.deepEqual(loaded,once);assert.deepEqual(readSave(loaded),loaded);
});

test('historical receipt-less fights retain their prior fallback marker across the next active battle',()=>{
 const c=make();win(c);historicalReceiptlessCompletion(c);
 c.missions.campaign.lastReceipt=`legacy:${c.journey.fights}:${c.journey.lastFight.at}`;
 const old=structuredClone(c);assert.deepEqual(readSave(c),old);
 start(c,'fieldrat');const before=structuredClone(c.missions.campaign);reconcileCampaign(c,c.lastAt);assert.deepEqual(c.missions.campaign,before);
 advance(c,c.lastAt+100,true);assert.deepEqual(c.missions.campaign,before);
});

test('a new legacy completion without a receipt is accepted once using its completed fight identity',()=>{
 const c=make();win(c);historicalReceiptlessCompletion(c);
 c.missions.campaign.lastReceipt=`legacy:${c.journey.fights}:${c.journey.lastFight.at}`;
 const prior=structuredClone(c.missions.campaign);win(c);
 // Recreate an older writer's completed-but-unreconciled event using actual battle output.
 historicalReceiptlessCompletion(c);c.missions.campaign=prior;assert(readSave(c));
 reconcileCampaign(c,c.lastAt);assert.equal(c.missions.campaign.progress[QUEST],2);
 const once=structuredClone(c);reconcileCampaign(c,c.lastAt);assert.deepEqual(c,once);assert.deepEqual(readSave(c),c);
});

test('a current combat journal cannot lose or replace its parent receipt; historical absence changes no gameplay fields',()=>{
 const c=make();win(c);const before=structuredClone(c);
 for(const replace of [false,true]){
  const invalid=structuredClone(c);if(replace)invalid.journey.lastFight.receipt+='-other';else delete invalid.journey.lastFight.receipt;
  assert.throws(()=>readSave(invalid));
 }
 assert.deepEqual(c,before);historicalReceiptlessCompletion(c);
 const expected=structuredClone(before);delete expected.journey.lastFight.receipt;delete expected.journey.lastFight.combatEvents;
 assert.deepEqual(c,expected);assert.deepEqual(readSave(c),c);
});

test('a fresh completed receipt survives an old counter advanced prematurely by the preceding active battle',()=>{
 const c=make(),first=win(c);start(c);
 c.missions.campaign.lastFightNumber=c.journey.fights;
 assert.equal(c.missions.campaign.lastReceipt,first);advance(c,c.lastAt+90000,true);
 assert.notEqual(c.journey.lastFight.receipt,first);assert.equal(c.missions.campaign.progress[QUEST],2);
 const once=structuredClone(c.missions.campaign);reconcileCampaign(c,c.lastAt);assert.deepEqual(c.missions.campaign,once);
});

test('uneven offline advancement cannot turn the preceding wolf into a second quest kill',()=>{
 const c=make();win(c);start(c,'fieldrat');const whole=structuredClone(c),parts=structuredClone(c),from=c.lastAt;
 advance(whole,from+90000,true);
 for(const ms of [17,91,143,593,777,1201,7333,60001,90000])advance(parts,from+ms,true);
 assert.equal(whole.missions.campaign.progress[QUEST],1);assert.equal(parts.missions.campaign.progress[QUEST],1);
 assert.deepEqual(parts.missions.campaign,whole.missions.campaign);assert.equal(parts.journey.lastFight.receipt,whole.journey.lastFight.receipt);
 assert.equal(parts.stones,whole.stones);assert.equal(parts.wins,whole.wins);assert.deepEqual(readSave(parts),parts);
});
