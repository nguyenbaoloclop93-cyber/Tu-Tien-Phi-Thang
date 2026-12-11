import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../dist/game/engine.js';
import * as s from '../dist/game/storage.js';
import {stats} from '../dist/game/stats.js';
import * as campaign from '../dist/game/site-master/campaign.js';
import * as catalog from '../dist/game/site-master/campaign-catalog.js';
import {seenNpcEntries} from '../dist/ui/npc-notebook.js';
import {R18_NPC_NOTEBOOK_GROUP_COUNT,createR18NpcNotebookFixture} from '../qa/r18-npc-notebook-browser.js';
const api={e,s,stats,campaign,catalog},now=1796876400000;

test('browser fresh and storyteller fixtures separate unseen from a real canonical talk without resources',()=>{
 const fresh=createR18NpcNotebookFixture('fresh',api,now),known=createR18NpcNotebookFixture('storyteller',api,now);
 assert.equal(R18_NPC_NOTEBOOK_GROUP_COUNT,3);assert.equal(fresh.missions.campaign,undefined);
 assert.deepEqual(seenNpcEntries(known).map(n=>n.id),['master.npc.village.storyteller']);
 for(const c of [fresh,known]){assert.deepEqual(s.readSave(c),c);assert.equal(c.stage,0);assert.equal(c.stones,'12');assert.equal(c.inventory.herb,1);assert.equal(c.training,false);}
 const raw=e.createCharacter({name:'raw',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r18-notebook-storyteller'},now);
 for(const key of ['rng','stones','qi','inventory','trades','dao'])assert.deepEqual(known[key],raw[key],key);
 assert.throws(()=>createR18NpcNotebookFixture('unknown',api,now));
});

test('browser capacity fixture uses every existing NPC talk while preserving resources and strict save acceptance',()=>{
 const c=createR18NpcNotebookFixture('capacity',api,now),raw=e.createCharacter({name:'raw',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r18-notebook-capacity'},now);
 assert.deepEqual(s.readSave(c),c);assert.equal(c.stage,40);assert.equal(c.realmLevel,60);assert.equal(c.journey.area,'village');
 assert.deepEqual(seenNpcEntries(c).map(n=>n.id).sort(),catalog.NPCS.map(n=>n.id).sort());
 for(const key of ['rng','stones','qi','inventory','trades','dao'])assert.deepEqual(c[key],raw[key],key);
 assert.equal(Object.keys(c.missions.campaign.claimed).length,0);assert.deepEqual(c.missions.campaign.notebookFixtureMetadata,{keep:'existing extension'});
});
