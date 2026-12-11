import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createCharacter} from '../dist/game/engine.js';
import {STORY_NPCS} from '../dist/game/master/story.js';
import {NPC_ASSETS, npcAsset, renderNpcArt} from '../dist/ui/npc-art.js';
import {masterPanel} from '../dist/ui/master-views.js';

const npcId = 'v32.npc.00.01';
const root = new URL('../', import.meta.url);

test('portrait manifest resolves one existing NPC and the exact WebP bytes', () => {
  assert.ok(Object.isFrozen(NPC_ASSETS));
  const manifest = JSON.parse(fs.readFileSync(new URL('docs/ultimate-r4/assets/NPC_001_MANIFEST.json', root), 'utf8'));
  assert.equal(manifest.assets.length, 1);
  assert.equal(Object.keys(NPC_ASSETS).length, 1);
  assert.equal(STORY_NPCS.find(n => n.id === npcId)?.name, 'Hứa An Nhiên');
  const asset = manifest.assets[0], bytes = fs.readFileSync(new URL(asset.path, root));
  assert.equal(npcAsset(npcId), './' + asset.path.slice(5));
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  assert.equal(bytes.length, asset.bytes);
  assert.ok(bytes.length < 16000);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256);
});

test('portrait renderer preserves text-only NPCs and rejects unknown or hostile IDs', () => {
  for (const id of [null, undefined, '__proto__', 'constructor', '../x', 'v32.npc.00.01" onerror="x']) {
    assert.equal(npcAsset(id), null);
    assert.equal(renderNpcArt(id), '');
  }
  assert.equal(STORY_NPCS.filter(n => renderNpcArt(n.id)).length, 1);
  const html = renderNpcArt(npcId);
  assert.ok(html.includes('item-art-fallback'));
  assert.ok(html.includes('class="item-art-image"'));
  assert.ok(html.includes('width:64px;height:64px'));
  assert.ok(html.includes('loading="lazy"'));
});

test('world and codex NPC cards show the portrait without changing save state', () => {
  const c = createCharacter({name: 'NPC QA', avatar: 'kiem', gender: 'Nam', root: 'kim', body: 'pham', origin: 'pham', talent: 'kiem', difficulty: 'normal', seed: 'npc-art-qa'}, 1760000000000);
  const before = structuredClone(c);
  for (const page of ['world', 'codex']) {
    const html = masterPanel(c, page);
    assert.ok(html.includes('data-npc-art="' + npcId + '"'));
    assert.ok(html.includes('masterNpc:' + npcId));
  }
  assert.deepEqual(c, before);
});
