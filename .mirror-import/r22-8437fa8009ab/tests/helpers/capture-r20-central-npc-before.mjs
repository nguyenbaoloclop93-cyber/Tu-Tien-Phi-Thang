import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {NPCS,CAMPAIGN_QUESTS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {CENTRAL_IDS,centralTrace} from './r20-central-npc-fixture.js';

const source='f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1';
const clean=()=>{
 assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),source);
 assert.equal(execFileSync('git',['diff','--name-only',source,'--','dist'],{encoding:'utf8'}).trim(),'');
 assert.equal(execFileSync('git',['ls-files','--others','--exclude-standard','--','dist'],{encoding:'utf8'}).trim(),'');
};
clean();
const sha=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
const traces=[];for(const id of CENTRAL_IDS)traces.push(await centralTrace(id));
clean();const allQuests=[...STORY_QUESTS,...CAMPAIGN_QUESTS];assert.equal(NPCS.length,200);assert.equal(allQuests.length,550);assert.equal(traces.length,72);
const data={source,capture:'Before runtime edits; actual campaign controls plus settleSlot with strict synchronous readSave writer model. Stage/prior objective setup provisioned; not actual IndexedDB or naturally earned progression.',ids:CENTRAL_IDS,npcs:NPCS,quests:allQuests,trials:WORLD_TRIALS,areas:AREAS,enemies:ENEMIES,counts:CAMPAIGN_COUNTS,traces};
const bytes=Buffer.from(JSON.stringify(data)),gzip=gzipSync(bytes,{level:9});
await fs.writeFile('tests/fixtures/r20-central-npc-before.json.gz',gzip,{flag:'wx'});
const manifest={source,gzipSha256:sha(gzip),payloadSha256:sha(bytes),gzipBytes:gzip.length,payloadBytes:bytes.length,npcCount:NPCS.length,questCount:allQuests.length,trialCount:WORLD_TRIALS.length,ids:CENTRAL_IDS,traces:traces.length,states:traces.reduce((n,t)=>n+t.states.length,0),npcsSHA256:sha(NPCS),npcMetadataSHA256:sha(NPCS.map(({dialogue,...n})=>n)),outside128SHA256:sha(NPCS.filter(n=>!CENTRAL_IDS.includes(n.id))),questsSHA256:sha(allQuests),trialsSHA256:sha(WORLD_TRIALS),areasSHA256:sha(AREAS),enemiesSHA256:sha(ENEMIES),counts:CAMPAIGN_COUNTS};
await fs.writeFile('tests/fixtures/r20-central-npc-baseline.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({source,traces:manifest.traces,states:manifest.states,gzipBytes:gzip.length,gzipSha256:manifest.gzipSha256,payloadSha256:manifest.payloadSha256}));
