import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {renderCodexArt,renderArt,renderItemArt} from '../dist/ui/art.js';
import {artForMaster} from '../dist/ui/master-art.js';
import {CODEX_CATS,codexCatalog,claimCodexEntry} from '../dist/game/codex.js';
import {normalizeVitals} from '../dist/game/stats.js';
import {readSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {codexView,codexItemDialog,codexControls} from '../dist/ui/codex-views.js';
import {codexArtCharacter,CODEX_ART_TARGETS,CODEX_ART_TIME as T} from './helpers/codex-art-fixture.js';
import {assertBlackwolfkingPreservation} from './helpers/blackwolfking-art-contract.js';

const baseline=JSON.parse(fs.readFileSync(new URL('./fixtures/codex-art-baseline.json',import.meta.url),'utf8'));
const digest=x=>createHash('sha256').update(x).digest('hex');
// Remove only the new image layer and its surrounding frame. The previous
// complete emblem, quality ring and badge remain in the baseline comparison.
const oldMarkup=html=>html.replace(/<div class="master-art-frame" data-entity-art="[^"]+"[^>]*>(<div class="art-emblem\b[\s\S]*?<\/div>)<img class="master-art-image"[^>]+><\/div>/g,'$1');

test('six existing exact entity images reach the codex with their original quality frame and claim badge',()=>{
 for(const row of CODEX_ART_TARGETS){
  const entry=codexCatalog(row.category)[row.id],icon=entry.icon||CODEX_CATS[row.category].icon;
  for(const size of [42,48]){
   const html=renderCodexArt(row.category,entry,icon,4,size,'✓');
   assert(html.includes('src="'+row.path+'"'),row.kind+':'+row.id);
   assert(html.includes('data-entity-art="'+row.kind+':'+row.id+'"'));
   assert.equal((html.match(/<img\b/g)||[]).length,1);assert.match(html,/alt=""/);
   assert.match(html,/loading="lazy" decoding="async"/);assert.match(html,/data-rank="4"/);
   assert.match(html,/art-corner">✓<\/span>/);assert.match(html,/art-glyph/);
   assert.equal(oldMarkup(html),renderArt(icon,4,size,'✓'));
  }
 }
});

test('all1637 codex records keep category identity, existing item art and exact glyph fallback for unillustrated entities',()=>{
 assertBlackwolfkingPreservation();
 const kinds={enemies:'enemy',beasts:'beast',puppets:'puppet'};let count=0,entities=0,itemImages=0;
 for(const [category,meta] of Object.entries(CODEX_CATS))for(const entry of Object.values(codexCatalog(category))){
  count++;const icon=entry.icon||meta.icon,rank=entry.rarity??1,html=renderCodexArt(category,entry,icon,rank,42);
  if(category==='gear'||category==='goods'){
   assert.equal(html,renderItemArt(entry.id,icon,rank,42),category+':'+entry.id);
   if(html.includes('<img'))itemImages++;continue;
  }
  const art=kinds[category]?artForMaster(kinds[category],entry.id):null,display=art?.preferredImage||art;
  if(display?.type==='image'){
   entities++;assert(html.includes('src="'+display.path+'"'),category+':'+entry.id);
   assert.equal(oldMarkup(html),renderArt(icon,rank,42));
  }else assert.equal(html,renderArt(icon,rank,42),category+':'+entry.id);
 }
 assert.equal(count,1637);assert.equal(entities,8);assert.equal(itemImages,377);
});

test('unknown or cross-category IDs cannot select another entity image or introduce a path',()=>{
 for(const category of ['enemies','beasts','puppets','formations','artifacts','constructor','__proto__']){
  for(const id of [null,undefined,'missing','constructor','__proto__','../rootboar','rootboar@4','kiemTruc','x" onerror="bad']){
   const html=renderCodexArt(category,{id},'sparkle',2,42,'<script>');
   assert.equal(html,renderArt('sparkle',2,42,'<script>'));
   assert.doesNotMatch(html,/<(?:img|script)\b|onerror=/);
  }
 }
 for(const [category,id]of [['beasts','rootboar'],['puppets','bt_ex_0'],['enemies','pp_01'],['gear','ascensionkeeper']])
  assert.doesNotMatch(renderCodexArt(category,{id},'sparkle',1,42),/<img\b/);
});

test('36 real list/detail states retain every previous title, gate, source link and action without character writes',()=>{
 assert.equal(baseline.rows.length,36);assert.equal(baseline.sourceSHA,'639bf1bb33b389aabd010ee3496f1664efd57bc2');
 for(const row of baseline.rows){
  const c=codexArtCharacter(row.mode),before=structuredClone(c),entry=codexCatalog(row.category)[row.id];
  const html=row.page==='list'?codexView(c,{codexTab:'codex',codexCat:row.category,codexQuery:entry.name}):codexItemDialog(c,row.category,row.id);
  assert(html.includes('data-entity-art='),row.mode+':'+row.category+':'+row.id+':'+row.page);
  assert.equal(digest(oldMarkup(html)),row.sha256,row.mode+':'+row.category+':'+row.id+':'+row.page);
  assert.deepEqual([...html.matchAll(/data-act="([^"]+)"/g)].map(m=>m[1]),row.controls);
  assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);assert.equal(c.saveVersion,8);
 }
 assert.equal(DATABASE_VERSION,3);
});

test('actual codex detail and reward controllers preserve canonical rewards and refuse a repeated claim',async()=>{
 const oldDocument=globalThis.document;globalThis.document={querySelector:()=>null};
 try{for(const row of CODEX_ART_TARGETS){
  const c=codexArtCharacter('seen'),before=structuredClone(c);let shown='',writes=0,refreshes=0;
  const controller=codexControls({ctx:{},get:()=>c,show:html=>{shown=html;},close(){},refresh(){refreshes++;},notify(){},mutate:async fn=>{writes++;const result=fn(c,T);readSave(c);return result;}});
  assert(await controller.handle('codexItem:'+row.category+':'+row.id));
  assert(shown.includes('src="'+row.path+'"'));assert.equal(writes,0);assert.deepEqual(c,before);
  const expected=structuredClone(c),reward=claimCodexEntry(expected,row.category,row.id,T);normalizeVitals(expected);
  assert(await controller.handle('codex:claim:'+row.category+':'+row.id));
  assert.deepEqual(c,expected);assert.equal(BigInt(c.stones)-BigInt(before.stones),BigInt(reward));assert.equal(c.rng,before.rng);
  assert.equal(writes,1);assert.equal(refreshes,1);assert.deepEqual(readSave(c),c);
  const claimed=structuredClone(c);await assert.rejects(controller.handle('codex:claim:'+row.category+':'+row.id),/Đã nhận thưởng/);assert.deepEqual(c,claimed);
 }}finally{if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;}
});
