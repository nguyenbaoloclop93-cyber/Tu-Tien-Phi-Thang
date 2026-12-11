import {createCharacter} from '../../dist/game/engine.js';
import {readSave} from '../../dist/game/storage.js';
import {stats} from '../../dist/game/stats.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {startBattle} from '../../dist/game/combat.js';
import {STORY_QUESTS,reconcileStory,claimStoryQuest} from '../../dist/game/site-master/story.js';

export const MAP_PIN_TIME=Date.UTC(2026,11,11,4);
export const MAP_PIN_CASES=['fresh','entryClaimed','legacyNoStory','all55LegacyClaims','battle','farm'];
export function mapPinFixture(kind='entryClaimed'){
 const c=createCharacter({name:'Dấu Sơn Hà',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'map-pins-'+kind},MAP_PIN_TIME);
 c.id='qa-map-pins-'+kind;
 c.extensionForFuture={keep:['map-pins',8,3]};
 if(kind==='entryClaimed'){
  reconcileStory(c,MAP_PIN_TIME);
  claimStoryQuest(c,'v31.quest.00.01',MAP_PIN_TIME);
 }
 if(kind==='legacyNoStory'){delete c.missions.story;delete c.missions.campaign;}
 if(kind==='all55LegacyClaims'){
  // Synthetic, reader-valid retained entitlement fixture; not a claim that
  // this test earned 44 story rewards or unlocked all regions by gameplay.
  c.stage=40;c.realmLevel=migratedLevel(c.stage);
  c.missions.story={version:1,progress:Object.fromEntries(STORY_QUESTS.map(q=>[q.id,q.goal])),claimed:Object.fromEntries(STORY_QUESTS.map(q=>[q.id,true])),lastReceipt:null,lastFightNumber:-1,oldExtension:{kept:true}};
  c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 }
 if(kind==='battle')startBattle(c,'wolf',MAP_PIN_TIME);
 if(kind==='farm')c.journey.farm.active=true; // UI-only valid busy fixture.
 return readSave(c);
}
