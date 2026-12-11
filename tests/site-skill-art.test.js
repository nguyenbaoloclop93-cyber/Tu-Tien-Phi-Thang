import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {MASTER_SKILLS,MASTER_SKILL_BY_ID} from '../dist/game/site-master/skill-catalog.js';
import {skillQuote,performSkill,ownedSkillOwners} from '../dist/game/site-master/skill-state.js';
import {MASTER_ASSET_BINDINGS,artForMaster} from '../dist/ui/master-art.js';
import {ico,hasIcon} from '../dist/ui/icons.js';
import {masterSkillIcon,masterSkillView,masterSkillControls} from '../dist/ui/master-skill-views.js';
import {readSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {skillArtCharacter,skillArtDetailSample,SKILL_ART_TIME as T} from './helpers/skill-art-fixture.js';

const root=new URL('../',import.meta.url),baseline=JSON.parse(fs.readFileSync(new URL('tests/fixtures/skill-art-baseline.json',root),'utf8'));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const occurrences=(html,re)=>(html.match(re)||[]).length;
// This removes exactly the new decorative heading and retains the original
// h2/h3 bytes. Every other byte (including quotes, costs, gates, buttons, forms
// and labels) is checked against the immutable pre-change output hashes.
const priorMarkup=html=>html.replace(/<div class="leading master-skill-heading" style="flex:1;min-width:0"><span class="master-skill-icon" data-skill-art="[^"]*" style="display:inline-flex;flex:none" aria-hidden="true">[\s\S]*?<\/span><\/span><h([23]) style="min-width:0;overflow-wrap:anywhere">([\s\S]*?)<\/h\1><\/div>/g,'<h$1>$2</h$1>');

test('all600 current skill IDs render their existing14 verified glyph families without image requests or new IDs',()=>{
 assert.equal(MASTER_SKILLS.length,600);assert.deepEqual(Object.keys(MASTER_ASSET_BINDINGS.skill).sort(),MASTER_SKILLS.map(s=>s.id).sort());
 const glyphs={};for(const skill of MASTER_SKILLS){
  const art=artForMaster('skill',skill.id);assert.equal(art.type,'glyph',skill.id);assert.equal(art.logicalId,'skill:'+skill.id);assert(hasIcon(art.icon),skill.id);
  glyphs[art.icon]=(glyphs[art.icon]||0)+1;
  for(const size of [36,44]){
   const html=masterSkillIcon(skill.id,size);assert(html.includes('data-skill-art="'+skill.id+'"'));assert(html.includes(ico(art.icon,Math.round(size*.55))));
   assert.equal(occurrences(html,/<svg\b/g),1);assert.doesNotMatch(html,/<img\b|\s(?:src|href)=/);assert.match(html,/aria-hidden="true"/);
  }
 }
 assert.deepEqual(glyphs,baseline.glyph_families);assert.equal(Object.keys(glyphs).length,14);
});

test('the actual fresh library page changes18 text-only cards into18 glyph cards and preserves every previous control and label',()=>{
 const c=skillArtCharacter(),before=structuredClone(c),ctx={};const html=masterSkillView(c,ctx);
 assert.equal(baseline.first_page.articles,18);assert.equal(baseline.first_page.svg,0);
 assert.equal(occurrences(html,/<article\b/g),18);assert.equal(occurrences(html,/<svg\b/g),18);assert.equal(occurrences(html,/data-skill-art=/g),18);
 assert.equal(digest(priorMarkup(html)),baseline.first_page.sha256);assert.deepEqual(c,before);assert.deepEqual(ctx,{});assert.deepEqual(readSave(c),c);
 assert.equal(c.dao.masterSkills,undefined,'Reading art must not initialize a skill save namespace');assert.equal(c.saveVersion,8);assert.equal(DATABASE_VERSION,3);
});

test('all470 player-selectable records across30 real owner pages retain pagination, costs, actions and pure reads',()=>{
 const c=skillArtCharacter(true),before=structuredClone(c),seen=new Set();
 assert.deepEqual(ownedSkillOwners(c).map(o=>o.type),baseline.player_owner_types);assert.equal(baseline.owner_pages.length,30);
 for(const row of baseline.owner_pages){
  const ctx={masterSkillOwner:row.ownerId,masterSkillPage:row.page},oldCtx=structuredClone(ctx),html=masterSkillView(c,ctx);
  const ids=[...html.matchAll(/data-skill-art="([^"]+)"/g)].map(x=>x[1]);assert.deepEqual(ids,row.ids,row.ownerId+' page '+row.page);
  assert.equal(occurrences(html,/<svg\b/g),row.ids.length);assert.equal(digest(priorMarkup(html)),row.sha256,row.ownerId+' page '+row.page);
  for(const id of ids){assert(MASTER_SKILL_BY_ID[id].ownerTypes.includes(row.ownerType));seen.add(id);}
  assert.deepEqual(c,before);assert.deepEqual(ctx,oldCtx);
 }
 assert.equal(seen.size,470);assert.equal(baseline.player_selectable_ids,470);assert.deepEqual(readSave(c),c);
});

test('120 stratified detail samples retain exact pre-change markup except decorative art and cover every existing glyph family',async()=>{
 const c=skillArtCharacter(true),before=structuredClone(c),sample=skillArtDetailSample(),glyphs=new Set(),families=new Set(),categories=new Set();let writes=0,shown=0;
 assert.equal(sample.length,120);assert.deepEqual(sample,baseline.detail_sample.map(x=>x.id));
 for(const row of baseline.detail_sample){
  let html='';const ctx={preserve:1},controller=masterSkillControls({ctx,get:()=>c,show:(value,kind)=>{html=value;shown++;assert.equal(kind,'masterSkill');},mutate:async()=>{writes++;throw Error('Read attempted to mutate');},refresh:()=>{},notify:()=>{}});
  assert(await controller.handle('masterSkillDetail:'+row.owner+':'+row.id));assert(html.includes('data-skill-art="'+row.id+'"'));
  assert.equal(occurrences(html,/<svg\b/g),1);assert.equal(occurrences(html,/<img\b/g),0);assert.equal(digest(priorMarkup(html)),row.sha256,row.id);
  const skill=MASTER_SKILL_BY_ID[row.id];glyphs.add(artForMaster('skill',row.id).icon);families.add(skill.family);categories.add(skill.category);
  if(!row.ownerTypeAvailable){assert.match(html,/Kỹ năng không dành cho chủ thể này/);assert.match(html,/<button[^>]*data-act="masterSkillOp:[^"]+" disabled>/);}
  assert.deepEqual(ctx,{preserve:1});assert.deepEqual(c,before);
 }
 assert.equal(writes,0);assert.equal(shown,120);assert.equal(glyphs.size,14);assert.equal(families.size,9);assert.equal(categories.size,8);assert.deepEqual(readSave(c),c);
});

test('actual learn and equip controls keep canonical payment, save data and RNG while updating the icon detail',async()=>{
 const c=skillArtCharacter(true),id='v31.skill.character.01';let shown='',writes=0,refreshes=0;
 const controller=masterSkillControls({ctx:{},get:()=>c,show:value=>shown=value,mutate:async fn=>{writes++;const result=fn(c,T);readSave(c);return result;},refresh:()=>{refreshes++;},notify:()=>{}});
 for(const op of ['learn','equip']){
  const before=structuredClone(c),expected=structuredClone(c),quote=skillQuote(c,'character',id,op);assert.equal(quote.condition,'');
  const result=performSkill(expected,'character',id,op,'',T);assert(result.applied);
  assert(await controller.handle('masterSkillOp:character:'+id+':'+op+':'));
  assert.deepEqual(c,expected);assert.equal(c.rng,before.rng);assert.equal(BigInt(before.stones)-BigInt(c.stones),BigInt(quote.stones));
  for(const [item,n] of Object.entries(quote.items))assert.equal(before.inventory[item]-c.inventory[item],n);
  assert(shown.includes('data-skill-art="'+id+'"'));assert.equal(occurrences(shown,/<svg\b/g),1);assert.deepEqual(c.extensionForFuture,before.extensionForFuture);
 }
 assert.equal(writes,2);assert.equal(refreshes,2);assert(c.dao.masterSkills.owners.character.loadout.active.includes(id));assert.deepEqual(readSave(c),c);
});

test('unknown art IDs use the known fallback safely and an unknown detail does not mutate or present a different skill',async()=>{
 for(const id of [null,undefined,'missing','__proto__','constructor','../skill.svg','skill:slash','slash@4','x" onerror="bad','<script>bad</script>']){
  const html=masterSkillIcon(id,44);assert(html.includes(ico('sparkle',24)));assert.equal(occurrences(html,/<svg\b/g),1);
  assert.doesNotMatch(html,/<(?:img|script)\b|\s(?:src|href|onerror)="/);assert(!html.includes('Trảm Phong'));
 }
 assert.match(masterSkillIcon('x" onerror="bad'),/x&quot; onerror=&quot;bad/);
 const c=skillArtCharacter(),before=structuredClone(c);let shown=false,writes=0;
 const controller=masterSkillControls({ctx:{},get:()=>c,show:()=>{shown=true;},mutate:async()=>{writes++;},refresh:()=>{},notify:()=>{}});
 await assert.rejects(controller.handle('masterSkillDetail:character:no_such_skill'),/Không tìm thấy kỹ năng/);assert.equal(shown,false);assert.equal(writes,0);assert.deepEqual(c,before);
});

