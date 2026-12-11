import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ico,hasIcon,ICON_IDS} from '../dist/ui/icons.js';
import {BANNER_ART,ENTITY_ART,AREA_ART,EFFECT_ART,entityImage,areaImage,effectAppearance} from '../dist/ui/asset-studio.js';
import {renderArt,renderEntityArt,bannerCard,regionBanner,effectChip} from '../dist/ui/art.js';
import {BEAST_SPECIES,PUPPET_SPECIES} from '../dist/game/companions.js';
import {EFFECTS} from '../dist/game/adventure.js';
import {AREAS} from '../dist/game/world.js';
import {GOODS,GEAR} from '../dist/game/items.js';
import {CULTIVATION_PILLS} from '../dist/game/cultivation-pill-catalog.js';
import {createCharacter} from '../dist/game/engine.js';
import {companionsView} from '../dist/ui/companions-views.js';
import {worldView,changesView} from '../dist/ui/adventure-views.js';

const root=new URL('../',import.meta.url);
const readJSON=async name=>JSON.parse(await fs.readFile(new URL(name,root),'utf8'));
const make=()=>createCharacter({name:'Asset QA',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'assets-r1'},Date.UTC(2026,11,10,3));

test('previously missing UI symbols have distinct real glyphs and safe fallback',()=>{
  const ids=['beast','puppet','formation','crown','hammer','codex','natal','mirror','cauldron','socket','synergy','quest','pill','frost','poison','lightning','brokenShield','weaken','close'];
  for(const id of ids){assert.equal(hasIcon(id),true,id);assert.notEqual(ico(id),ico('sparkle'),id);}
  assert.equal(new Set(ids.map(id=>ico(id))).size,ids.length);
  assert.equal(ICON_IDS.length,new Set(ICON_IDS).size);
  for(const id of ['__proto__','constructor','missing',null]){assert.equal(hasIcon(id),false);assert.equal(ico(id),ico('sparkle'));}
  assert.match(ico('beast','" onload="bad'),/width="20"/);
  assert.match(ico('beast',1e9),/width="512"/);
});

test('every portrait and region mapping refers to a live catalog ID',()=>{
  const catalogs={beast:BEAST_SPECIES,puppet:PUPPET_SPECIES};
  for(const key of Object.keys(ENTITY_ART)){
    const [kind,id]=key.split(':');
    assert.equal(catalogs[kind][id].id,id);
    assert.equal(entityImage(kind,id),ENTITY_ART[key]);
  }
  for(const id of Object.keys(AREA_ART))assert.equal(AREAS[id].id,id);
  assert.equal(entityImage('beast','bt_ex_0').id,'portrait-bt-ex-0-r1');
  assert.equal(entityImage('puppet','pp_01').id,'portrait-pp-01-r1');
  assert.equal(entityImage('beast','pp_01'),null);
  assert.equal(areaImage('__proto__'),null);
  assert.equal(entityImage('constructor','prototype'),null);
});

test('all generated runtime files and masters match provenance hashes and size budgets',async()=>{
  const manifest=await readJSON('docs/ASSET_STUDIO_MANIFEST.json');
  assert.equal(manifest.target,'SITE');
  assert.equal(manifest.assets.length,6);
  let total=0;
  for(const a of manifest.assets){
    const b=await fs.readFile(new URL(a.path,root));
    assert.equal(b.length,a.bytes,a.id);
    assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256,a.id);
    assert.equal(b.toString('ascii',0,4),'RIFF');
    assert.equal(b.toString('ascii',8,12),'WEBP');
    assert.ok(a.bytes<150000,a.id+' exceeds runtime budget');
    assert.deepEqual([a.width,a.height],a.kind==='portrait'?[192,192]:[1440,480]);
    total+=a.bytes;
  }
  for(const a of Object.values(manifest.masters)){
    const b=await fs.readFile(new URL(a.path,root));
    assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);
    assert.ok(!a.path.startsWith('dist/'),'source master must stay out of runtime payload');
  }
  assert.equal(total,manifest.totals.runtimeBytes);
  assert.ok(total<400000);
});

test('catalog audit includes actual items, equipment, all 30 cultivation pill IDs and glyph coverage',async()=>{
  const audit=await readJSON('docs/ASSET_STUDIO_AUDIT.json');
  assert.deepEqual(audit.missingGlyphs,[]);
  assert.deepEqual(audit.unmappedEffects,[]);
  assert.equal(audit.recordCount,audit.records.length);
  for(const [category,catalog] of Object.entries({goods:GOODS,gear:GEAR,cultivationPills:CULTIVATION_PILLS})){
    const actual=new Set(Object.entries(catalog).map(([key,entry])=>entry.id??key));
    const audited=new Set(audit.records.filter(r=>r.category===category).map(r=>r.id));
    assert.deepEqual(audited,actual,category);
  }
  assert.equal(audit.activeCatalogs.cultivationPills,30);
  for(const record of audit.records)if(record.icon)assert.equal(hasIcon(record.icon),true,record.category+':'+record.id);
});

test('portrait rendering preserves a glyph fallback and escapes dynamic text',()=>{
  const html=renderEntityArt('beast','bt_ex_0','beast',4,54,'<img src=x>');
  assert.match(html,/data-asset-id="portrait-bt-ex-0-r1"/);
  assert.match(html,/art-glyph/);
  assert.match(html,/background-image:url/);
  assert.match(html,/&lt;img src=x&gt;/);
  assert.doesNotMatch(html,/<img src=x>/);
  assert.equal(renderEntityArt('beast','unknown','beast',1,50),renderArt('beast',1,50));
  assert.match(bannerCard('pet','<h1>','A & B'),/&lt;h1&gt;/);
  assert.match(bannerCard('pet','<h1>','A & B'),/A &amp; B/);
  assert.doesNotMatch(renderArt('beast',2)+renderArt('beast',2),/id="ag/);
  assert.match(regionBanner('unknown','<svg>',''),/class="area-banner"/);
  assert.doesNotMatch(regionBanner('unknown','<svg>',''),/<svg>/);
});

test('all ten battle effects retain text labels and distinct icon semantics',async()=>{
  assert.deepEqual(Object.keys(EFFECT_ART).sort(),Object.keys(EFFECTS).sort());
  for(const [id,label] of Object.entries(EFFECTS)){
    const a=effectAppearance(id),html=effectChip(id,label,2);
    assert.equal(hasIcon(a.icon),true,id);
    assert.notEqual(a.icon,'sparkle',id);
    assert.ok(html.includes(label+' ×2'));
    assert.ok(html.includes('data-effect="'+id+'"'));
  }
  assert.deepEqual(effectAppearance('constructor'),{icon:'sparkle',color:'purple'});
  assert.doesNotMatch(effectChip('burn','<script>',Infinity),/<script>|Infinity/);
  const css=await fs.readFile(new URL('dist/asset-studio.css',root),'utf8');
  assert.match(css,/prefers-reduced-motion:reduce/);
  assert.match(css,/data-ui-motion="reduce"/);
});

test('real companion and world views use the right images without altering character state',()=>{
  const c=make();
  c.journey.area='forest';
  const before=structuredClone(c);
  const pets=companionsView(c,{compTab:'pets'});
  assert.ok(pets.includes(BANNER_ART.pet.path));
  assert.ok(pets.includes('portrait-bt-ex-0-r1'));
  assert.ok(!pets.includes('portrait-pp-01-r1'));
  const puppets=companionsView(c,{compTab:'puppets'});
  assert.ok(puppets.includes(BANNER_ART.puppet.path));
  assert.ok(puppets.includes('portrait-pp-01-r1'));
  assert.ok(companionsView(c,{compTab:'formations'}).includes(BANNER_ART.formation.path));
  assert.ok(worldView(c).includes(AREA_ART.forest.path));
  assert.deepEqual(c,before);
  assert.match(changesView(),/V0\.4\.25/);
});
