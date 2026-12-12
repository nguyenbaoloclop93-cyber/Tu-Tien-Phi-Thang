import {asR22} from './helpers/r22-version.js';
import test from 'node:test';
import {ENEMY_PORTRAITS} from '../dist/ui/enemy-portrait-map.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {stats} from '../dist/game/engine.js';
import {startBattle,battleSlice,nextBattleEvent} from '../dist/game/combat.js';
import {ENEMIES} from '../dist/game/world.js';
import {STAGES} from '../dist/game/data.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {masterCombatGrid,masterEnemyDetail,masterSkillControls} from '../dist/ui/master-skill-views.js';
import {combatView} from '../dist/ui/adventure-views.js';
import {artForMaster} from '../dist/ui/master-art.js';
import {ico} from '../dist/ui/icons.js';
import {enemyArtCharacter,enemyArtBattle,ENEMY_ART_CASES,ENEMY_ART_BOSSES,ENEMY_ART_TIME as T} from './helpers/enemy-art-fixture.js';
import {assertBlackwolfkingPreservation} from './helpers/blackwolfking-art-contract.js';

const baseline=JSON.parse(fs.readFileSync(new URL('./fixtures/enemy-art-baseline.json',import.meta.url),'utf8'));
const hash=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const count=(text,re)=>(text.match(re)||[]).length;
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const duel=html=>html.slice(html.indexOf('<div class="duel">'),html.indexOf('<div class="arena-details">'));
const groupOf=c=>c.battle.squad||[{slot:0,id:c.battle.id,actor:c.battle.e,role:ENEMIES[c.battle.id].role||'attack',boss:['boss','hidden'].includes(ENEMIES[c.battle.id].rank),dormant:false}];

function priorDetail(html){
 return html.replace(/<div class="leading master-enemy-heading" style="flex:1;min-width:0"><span class="master-enemy-art" data-master-enemy-art="[^"]*" style="display:inline-flex;flex:none" aria-hidden="true">[\s\S]*?<\/span><\/span><h2 style="min-width:0;overflow-wrap:anywhere">([\s\S]*?)<\/h2><\/div>/g,'<h2>$1</h2>');
}
function priorGrid(html,c){
 const group=groupOf(c);let n=0;
 const old=html.replace(/ data-enemy-id="[^"]*" aria-label="[^"]*"/g,'').replace(/<span class="master-enemy-portrait"[^>]*>[\s\S]*?<\/span>(?=<span style="display:block;font-size:\.65rem;)/g,()=>{
  const u=group[n++];return '<span aria-hidden="true">'+ico(u.boss?'crown':ENEMIES[u.id].icon||'beast',22)+'</span>';
 });
 assert.equal(n,group.length,'Projection removes exactly one added portrait wrapper per actual enemy');return old;
}
function controller(c,options={}){
 return masterSkillControls({ctx:{},get:()=>c,show:options.show||(()=>{}),mutate:async fn=>{const draft=structuredClone(c),value=fn(draft,T);readSave(draft);Object.assign(c,draft);options.committed?.();return value;},refresh:options.refresh||(()=>{}),notify:()=>{}});
}

test('actual squad focus shows the focused actor name, stage and art instead of the opening boss portrait',async()=>{
 for(const id of ENEMY_ART_BOSSES){
  const c=enemyArtBattle(id,2),ui=controller(c),row=baseline.cases.find(x=>x.id===id&&x.count===2);await ui.handle('masterFocus:1');
  assert.equal(hash(asR22(c)),row.focus.stateSHA256);const before=structuredClone(c),target=ENEMIES[c.battle.squad[1].id],html=duel(combatView(c,{enemy:id,speed:1})),art=artForMaster('enemy',target.id),display=art.preferredImage||art;
  assert(html.includes('<h3>'+escape(target.name)+'</h3><small>'+STAGES[target.stage].title+'</small>'));
  assert(html.includes(ico(art.icon,35)),target.id+' retains its own fallback glyph');
  const bossPath=baseline.details.find(x=>x.id===id).imagePath;assert(!html.includes(bossPath),'Focused ordinary actor must not be labelled with the opening boss image');
  if(display.type==='image')assert(html.includes(display.path));else assert.equal(count(html,/<img\b/g),0);
  assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
 }
});

test('all 300 real enemy details add exact art while preserving every prior title, stat, skill and action byte',()=>{
 assertBlackwolfkingPreservation();
 assert.equal(baseline.details.length,300);assert.equal(baseline.sourceSHA,'8d8a4bb6a5f874facdd50518735f49f93656770a');
 let images=0;
 for(const row of baseline.details){
  const c=enemyArtBattle(row.id),before=structuredClone(c),html=masterEnemyDetail(c,0);
  assert(html.includes('data-master-enemy-art="'+row.id+'"'));assert(html.includes('width:64px;height:64px'));assert(html.includes(ico(row.glyph,35)));
  const imagePath=['hydra','blackwolfking'].includes(row.id)?ENEMY_PORTRAITS[row.id].path:row.imagePath;
  assert.equal(count(html,/<img\b/g),imagePath?1:0,row.id);if(imagePath){assert(html.includes('src="'+imagePath+'"'));images++;}
  assert.equal(hash(priorDetail(html)),row.htmlSHA256,row.id);assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
 }
 assert.equal(images,6);
});

test('single, paired and 20-opponent grids retain controls and state while adding bounded art and accessible labels',()=>{
 assert.equal(ENEMY_ART_CASES.length,14);
 for(const row of baseline.cases){
  const c=enemyArtBattle(row.id,row.count),before=structuredClone(c),html=masterCombatGrid(c),group=groupOf(c);
  assert.equal(hash(asR22(c)),row.beforeRenderStateSHA256);assert.equal(count(html,/data-master-enemy-art=/g),group.length);
  assert.equal(count(html,/width:32px;height:32px/g),group.length);assert.equal(count(html,/class="master-enemy-boss-marker"/g),group.filter(x=>x.boss).length);
  for(const u of group){
   assert(html.includes('data-enemy-id="'+u.id+'" aria-label="Xem chi tiết '+escape(ENEMIES[u.id].name)));
   assert(html.includes('Sinh mệnh '+u.actor.hp+' / '+u.actor.s.hp));
  }
  assert.deepEqual([...html.matchAll(/data-act="([^"]+)"/g)].map(x=>x[1]),row.detailActions);
  assert.equal(hash(priorGrid(html,c)),row.gridHtmlSHA256,row.id+' count '+row.count);assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
 }
});

test('actual detail and focus controller actions preserve the complete pre-change state including RNG and extension data',async()=>{
 for(const row of baseline.cases.filter(x=>x.focus)){
  const c=enemyArtBattle(row.id,row.count),before=structuredClone(c);let shown='',writes=0,refreshes=0;
  const ui=controller(c,{show:html=>shown=html,committed:()=>writes++,refresh:()=>refreshes++});
  assert(await ui.handle('masterEnemyDetail:0'));assert(shown.includes('data-master-enemy-art="'+row.id+'"'));assert.equal(writes,0);assert.deepEqual(c,before);
  assert(await ui.handle('masterFocus:1'));assert.equal(hash(asR22(c)),row.focus.stateSHA256,row.id+' count '+row.count);assert.equal(c.rng,before.rng);assert.equal(c.battle.rng,before.battle.rng);
  assert.equal(c.battle.focus,1);assert.equal(c.battle.manualFocus,1);assert.equal(c.battle.e,c.battle.squad[1].actor);assert.equal(writes,1);assert.equal(refreshes,1);
  const stable=structuredClone(c);masterEnemyDetail(c,1);masterCombatGrid(c);combatView(c,{enemy:row.id,speed:1});assert.deepEqual(c,stable);assert.deepEqual(readSave(c),c);
 }
});

test('real boss phase transitions continue using the same existing base portrait and retained glyph',()=>{
 for(const id of ENEMY_ART_BOSSES){
  const c=enemyArtCharacter(id);c.stage=ENEMIES[id].stage;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;startBattle(c,id,T);
  // Valid low-HP snapshot, followed by the real scheduled phase handler.
  c.battle.e.hp=Math.floor(c.battle.e.s.hp*.45);readSave(c);battleSlice(c,nextBattleEvent(c.battle),T);assert.equal(c.battle.phase,2);readSave(c);
  const before=structuredClone(c),row=baseline.details.find(x=>x.id===id),html=masterEnemyDetail(c,0),grid=masterCombatGrid(c);
  for(const markup of [html,grid]){assert(markup.includes('src="'+row.imagePath+'"'));assert.equal(count(markup,/<img\b/g),1);assert.match(markup,/<svg\b/);assert.doesNotMatch(markup,/src="[^"]*phase/);}
  assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
 }
});

test('idle combat, legacy rendering and unavailable detail/focus actions retain their existing contract',async()=>{
 for(const row of baseline.cases){const c=enemyArtCharacter(row.id,row.count),before=structuredClone(c);assert.equal(hash(beforeCombatExpansion(combatView(c,{enemy:row.id,speed:1}),c)),row.idleHtmlSHA256);assert.deepEqual(c,before);}
 const c=enemyArtBattle('ascensionkeeper',20),before=structuredClone(c),ui=controller(c);for(const slot of [-1,20,NaN,1.5])assert.throws(()=>masterEnemyDetail(c,slot));
 const dormant=c.battle.squad.find(x=>x.dormant);assert(dormant);const detail=masterEnemyDetail(c,dormant.slot);assert(detail.includes('data-act="masterFocus:'+dormant.slot+'" disabled'));
 await assert.rejects(ui.handle('masterFocus:'+dormant.slot),/không thể chọn/);assert.deepEqual(c,before);
 for(const rules of [undefined,1]){
  const old=enemyArtBattle('wolf',2);delete old.battle.masterRuntime;if(rules===undefined)delete old.battle.masterRules;else old.battle.masterRules=rules;assert.deepEqual(readSave(old),old);
  const saved=structuredClone(old);assert.equal(masterCombatGrid(old),'');assert.throws(()=>masterEnemyDetail(old,0),/Đội hình đã thay đổi/);combatView(old,{enemy:'wolf',speed:1});assert.deepEqual(old,saved);assert.deepEqual(readSave(old),old);
 }
 assert.equal(c.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.deepEqual(readSave(c),c);
});
import {beforeCombatExpansion} from './helpers/combat-expansion-view.js';
