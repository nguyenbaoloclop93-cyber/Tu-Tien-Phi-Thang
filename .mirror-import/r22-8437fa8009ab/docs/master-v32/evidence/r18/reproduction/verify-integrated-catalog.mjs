import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const root='/workspace/scratch/1f6a0ee39d00';
const load=(repo,p)=>import(pathToFileURL(root+'/'+repo+'/'+p));
const b=await load('site-compatible-r17','dist/game/site-master/campaign-catalog.js');
const a=await load('site-compatible-r18','dist/game/site-master/campaign-catalog.js');
const bs=await load('site-compatible-r17','dist/game/site-master/story.js');
const as=await load('site-compatible-r18','dist/game/site-master/story.js');
const bw=await load('site-compatible-r17','dist/game/world.js');
const aw=await load('site-compatible-r18','dist/game/world.js');
const proof=JSON.parse(fs.readFileSync(root+'/site-compatible-r18/tests/fixtures/r18-regional-side-baseline.json','utf8'));
const text={};let regions=0;
for(const region of ['glacier','shadow','sea','battlefield','abyss','altar']){
 const p='dist/game/site-master/'+region+'-side-story-copy.js';
 if(!fs.existsSync(root+'/site-compatible-r18/'+p))continue;
 assert.equal(createHash('sha256').update(fs.readFileSync(root+'/site-compatible-r18/'+p)).digest('hex'),proof.reviewed_module_sha256[region]);
 Object.assign(text,(await load('site-compatible-r18',p))[region.toUpperCase()+'_SIDE_QUEST_TEXT']);regions++;
}
const expected=[...bs.STORY_QUESTS,...b.CAMPAIGN_QUESTS].map(q=>Object.hasOwn(text,q.id)?{...q,...text[q.id]}:q);
const current=[...as.STORY_QUESTS,...a.CAMPAIGN_QUESTS];
assert.deepEqual(current,expected);
for(const key of ['NPCS','WORLD_TRIALS','CAMPAIGN_COUNTS'])assert.deepEqual(a[key],b[key]);
for(const key of ['AREAS','ENEMIES'])assert.deepEqual(aw[key],bw[key]);
assert.equal(current.length,550);assert.equal(current.filter(q=>q.kind==='side'&&q.desc).length,150+30*regions);
console.log(JSON.stringify({exact550Records:true,regionsIntegrated:regions,authoredSide:150+30*regions,npc200Unchanged:true,trials110Unchanged:true,areas55Unchanged:true,enemies300Unchanged:true}));
