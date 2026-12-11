import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {NPCS,CAMPAIGN_QUESTS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
const BASE='3e2439111e1a1b553eff0924642a6793af61d1c9',hash=x=>createHash('sha256').update(x).digest('hex');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
function clean(){assert.equal(git('rev-parse','HEAD'),BASE);assert.equal(git('diff','--name-only',BASE,'--','dist'),'');assert.equal(git('ls-files','--others','--exclude-standard','--','dist'),'');}
clean();assert.equal(NPCS.length,200);const quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS];assert.equal(STORY_QUESTS.length,44);assert.equal(CAMPAIGN_QUESTS.length,506);assert.equal(quests.length,550);
const sourceFiles=['dist/game/site-master/campaign-catalog.js','dist/game/site-master/story.js','dist/game/site-master/world-catalog.js','dist/game/world.js'];
const sourceHashes=Object.fromEntries(sourceFiles.map(path=>[path,hash(fs.readFileSync(path))]));
const original=fs.readFileSync('tests/fixtures/site-village-npc-dialogue-baseline.json');assert.equal(hash(original),'d86bd4e80695d28948484739d36e190d85df8ab1a2e4b07fe2dabb69f6ef28ec');
const old=JSON.parse(original);const diffs=[];for(let i=0;i<200;i++){const a=old.npcs[i],b=NPCS[i];assert.deepEqual({...a,dialogue:b.dialogue},b);for(let j=0;j<2;j++)if(a.dialogue[j]!==b.dialogue[j])diffs.push(a.id+'.dialogue.'+j);}
assert.equal(diffs.length,8);assert.deepEqual([...new Set(diffs.map(x=>x.replace(/\.dialogue\.\d$/,'')))],old.scopeIds);
const before={source:BASE,sourceTree:git('rev-parse',BASE+'^{tree}'),sourceHashes,npcs:NPCS,quests,areas:AREAS,enemies:ENEMIES,trials:WORLD_TRIALS,counts:CAMPAIGN_COUNTS,originalR19FixtureSHA256:hash(original),existingR19DialogueLeaves:diffs};
const payload=Buffer.from(JSON.stringify(before)),gzip=gzipSync(payload,{level:9});clean();
fs.writeFileSync('tests/fixtures/r20-npc-union-before.json.gz',gzip,{flag:'wx'});
const manifest={source:BASE,sourceTree:before.sourceTree,sourceHashes,payloadSHA256:hash(payload),payloadBytes:payload.length,gzipSHA256:hash(gzip),gzipBytes:gzip.length,counts:{npcs:200,story:44,campaign:506,quests:550,areas:Object.keys(AREAS).length,enemies:Object.keys(ENEMIES).length,trials:WORLD_TRIALS.length},existingR19DialogueLeaves:diffs,method:'Independent complete catalogs captured from clean immutable R19 before any of the four R20 component cherry-picks; no gameplay or player state.'};
fs.writeFileSync('tests/fixtures/r20-npc-union-baseline.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(manifest,null,2));
