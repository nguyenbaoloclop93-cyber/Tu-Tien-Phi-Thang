import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {VERSION,SAVE_VERSION} from '../dist/game/data.js';
import {playbackRates,playbackOptions,playbackRate} from '../dist/game/turns.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {changesView} from '../dist/ui/adventure-views.js';
test('G7: version, cache and PWA manifest coherent without save schema increment',()=>{
 assert.equal(VERSION,'0.4.1-rc.4');assert.equal(SAVE_VERSION,6);
 assert.equal(JSON.parse(fs.readFileSync('package.json')).version,VERSION);
 assert.match(fs.readFileSync('dist/index.html','utf8'),/app-version" content="0[.]4[.]1-rc[.]4/);
 assert.match(fs.readFileSync('dist/sw.js','utf8'),/0[.]4[.]1-rc[.]4-qi-cumulative/);
 assert.match(changesView(),/V0[.]4[.]1 RC4/);
 const manifest=JSON.parse(fs.readFileSync('dist/manifest.webmanifest','utf8'));
 assert(manifest.icons.length>=2);assert.equal(manifest.display,'standalone');
});
test('G7: six playback options and unlock rules, no simulation mutation',()=>{
 assert.deepEqual(playbackRates,[1,2,3,4,5,10]);
 for(let realm=0;realm<=10;realm++){
  const c={stage:stageForLevel(Math.min(realm,10),1)},before=structuredClone(c),html=playbackOptions(c,10);
  assert.equal((html.match(/<option/g)||[]).length,6);
  for(const [i,rate] of playbackRates.entries()){
   assert.match(html,new RegExp('value="'+rate+'"'));
   assert.equal(playbackRate(c,rate),realm>=i?rate:1);
  }
  assert.deepEqual(c,before);
 }
});
