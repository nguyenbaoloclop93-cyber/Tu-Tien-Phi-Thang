import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCharacter,advanceInfo,breakthrough,advance,cultivationCriticalInfo,stats} from '../dist/game/engine.js';
import {readSave,NewerSave} from '../dist/game/storage.js';
import {noviceRequirements,isNoviceGate,sourceLocations,materialName} from '../dist/game/novice-progression.js';
import {stageForLevel,cultivationTarget} from '../dist/game/realm-level.js';
import {AREAS} from '../dist/game/world.js';
import {startBattle,battleSlice,nextBattleEvent,skipBattle,startFarm,stopFarm} from '../dist/game/combat.js';
import {packCap} from '../dist/game/encounters.js';
import {content} from '../dist/ui/views.js';
import {materialGuide,combatView,combatResultView} from '../dist/ui/adventure-views.js';
import {GUIDE,guideHtml} from '../dist/ui/guide.js';
import {newDaoScreen} from '../dist/ui/dao-actions.js';
import {tradeScreen} from '../dist/ui/trade-views.js';
import {VERSION,SAVE_VERSION,STAGES} from '../dist/game/data.js';
const T=1740000000000;
function character(seed='xianlu'){
 const c=createCharacter({name:'Tiên Lộ',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed},T);
 return c;
}
const ctx={speed:1,paused:false,enemy:null,offline:'',filter:'all',install:null,selected:new Set(),storeCat:'pill',dao:newDaoScreen(),trade:tradeScreen()};

test('UX002: novice levels 1–10 need ONLY accessible materials; carry Qi and stones unchanged',()=>{
 const c=character();c.qi='770000000';c.stones='12345';const originalQi=c.qi,originalStones=c.stones;
 for(let step=1;step<=10;step++){
  assert(isNoviceGate(c),`level ${step}`);
  const a=advanceInfo(c);
  assert.equal(a.novice,true);assert(a.materials.length>=1);
  for(const req of a.materials){assert(sourceLocations(req.id).some(x=>x.areaId==='village'&&x.rank==='normal'),`source ${req.id}`);c.inventory[req.id]=req.count-1;}
  assert.equal(advanceInfo(c).ready,false,'cannot spend without enough materials');
  assert.throws(()=>breakthrough(c,T),/đủ điều kiện/);
  for(const req of a.materials)c.inventory[req.id]=req.count;
  assert.equal(advanceInfo(c).ready,true);
  assert.equal(breakthrough(c,T),true);
  assert.equal(c.realmLevel,step);
  assert.equal(c.qi,originalQi);assert.equal(c.stones,originalStones);
  for(const req of a.materials)assert.equal(c.inventory[req.id],0);
  assert.equal(readSave(c).realmLevel,step);
 }
 assert.equal(isNoviceGate(c),false);
 assert.equal(advanceInfo(c).novice,false);
});

test('UX002: material locator offers truthful drop location, rank, chance and accessible buttons',()=>{
 const c=character();c.inventory.herb=0;
 assert.equal(materialName('herb'),'Linh thảo');
 const listed=sourceLocations('herb');
 assert(listed.some(x=>x.areaId==='village'&&x.enemyId==='wolf'&&x.rate>0));
 const html=materialGuide(c,'herb');
 assert.match(html,/sourceEnemy:wolf/);assert.match(html,/Thanh Vân Thôn/);assert.match(html,/xác suất cơ bản/);
 const cultivation=content('cultivate',c,ctx);
 assert.match(cultivation,/locateMaterial:herb/);assert.match(cultivation,/Tìm nguồn/);
});

test('UX002: realm cultivation critical grows exactly by stage; no all-realm 10% x2',()=>{
 const chance=[5,6,7,8,9,10,11,12,13,15],bonus=[50,55,60,65,70,75,80,85,90,100];
 const c=character();
 for(let r=1;r<=10;r++){
  c.stage=stageForLevel(r,1);c.realmLevel=1;
  assert.deepEqual(cultivationCriticalInfo(c),{chance:chance[r-1],bonus:bonus[r-1],realm:r});
 }
});

test('UX002: offline one chunk and many slices have identical Qi and carry across crit boundaries',()=>{
 const initial=character('time-slices');initial.stage=stageForLevel(5,1);initial.realmLevel=1;
 initial.hp=stats(initial).hp;initial.journey.mp=stats(initial).mana;initial.qi=String(cultivationTarget(initial));
 const bulk=structuredClone(initial),split=structuredClone(initial),end=T+360100;
 advance(bulk,end,true);
 for(let t=T+125;t<end;t+=125)advance(split,t,true);
 advance(split,end,true);
 assert.equal(split.qi,bulk.qi);assert.equal(split.carry,bulk.carry);assert.equal(split.lastAt,bulk.lastAt);
 assert.equal(readSave(split).qi,bulk.qi);
});

test('UX002: V6 save migrates carry precision without changing resources; newer V8 is blocked',()=>{
 const before=character('migrate-v6');const v6={...structuredClone(before),saveVersion:6,gameVersion:'0.4.1-rc.4',carry:527};
 const out=readSave(v6);
 assert.equal(out.saveVersion,7);assert.equal(out.carry,52700);
 assert.equal(out.qi,v6.qi);assert.equal(out.stones,v6.stones);assert.deepEqual(out.inventory,v6.inventory);
 assert.equal(v6.saveVersion,6);assert.equal(v6.carry,527);
 assert.deepEqual(readSave(out),out);
 assert.throws(()=>readSave({...out,saveVersion:8}),NewerSave);
});

test('UX002: enemy pack unlocks from Luyen The to Dai Thua, capped at ten',()=>{
 assert.equal(packCap(0),2);
 for(let realm=1;realm<=8;realm++)assert.equal(packCap(realm),realm+1);
 assert.equal(packCap(9),10);assert.equal(packCap(10),10);
 const c=character();let html=combatView(c,ctx);
 assert.match(html,/value="3" disabled/);assert.match(html,/pickEnemy:wolf/);
 assert.match(html,/enemy-card normal/);assert.match(html,/enemy-card elite/);assert.match(html,/enemy-card boss/);
 c.stage=stageForLevel(5,1);c.realmLevel=1;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 html=combatView(c,ctx);assert.match(html,/Bỏ qua diễn biến mở từ Nguyên Anh/);
});

test('UX002: actual skip battle has same state and receipt as natural battleSlice, no duplicate rewards',()=>{
 const c=character('skip-encounter');c.stage=stageForLevel(5,1);c.realmLevel=1;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 startBattle(c,'wolf',T,false,1);
 const simulated=structuredClone(c),skipped=structuredClone(c);
 for(let i=0;i<5000 && simulated.battle;i++){
  const b=simulated.battle;
  battleSlice(simulated,Math.max(0,nextBattleEvent(b)-b.elapsed),T);
 }
 const result=skipBattle(skipped,T);
 assert.equal(skipped.battle,null);
 assert.deepEqual(result,simulated.journey.lastFight);
 assert.equal(skipped.stones,simulated.stones);
 assert.equal(skipped.qi,simulated.qi);
 assert.deepEqual(skipped.inventory,simulated.inventory);
 assert.deepEqual(skipped.journey.gear,simulated.journey.gear);
 assert.equal(readSave(skipped).journey.lastFight.receipt,result.receipt);
 assert.throws(()=>skipBattle(skipped,T),/Chỉ bỏ qua/);
 const popup=combatResultView(result);
 assert.match(popup,/Chiến lợi phẩm/);assert.match(popup,/Tu vi/);
});

test('UX002: skip battle is level-gated and cannot jump ahead of Nguyên Anh',()=>{
 const c=character('skip-locked');startBattle(c,'wolf',T,false,1);
 const before=structuredClone(c);
 assert.throws(()=>skipBattle(c,T),/Nguyên Anh/);
 assert.deepEqual(c,before);
});

test('UX002: pack size increases actual Qi/stone rewards while combat still computes real damage',()=>{
 const base=character('multi-drop');base.stage=stageForLevel(5,1);base.realmLevel=1;
 base.hp=stats(base).hp;base.journey.mp=stats(base).mana;
 const single=structuredClone(base),multi=structuredClone(base);
 startBattle(single,'wolf',T,false,1);startBattle(multi,'wolf',T,false,4);
 skipBattle(single,T);skipBattle(multi,T);
 assert.equal(single.journey.lastFight.result,'win');assert.equal(multi.journey.lastFight.result,'win');
 assert(BigInt(multi.journey.lastFight.loot.qi)>=BigInt(single.journey.lastFight.loot.qi));
 assert(multi.journey.lastFight.loot.stones>=single.journey.lastFight.loot.stones);
 assert.equal(multi.journey.lastFight.kills,4);
});

test('UX002: continuous hunt status persists and other screens remain usable',()=>{
 const c=character();startFarm(c,T);
 assert.equal(c.journey.farm.active,true);
 for(const page of ['overview','cultivate','character','bag','dao','combat'])assert(content(page,c,ctx).length>100,page);
 assert.match(content('combat',c,ctx),/Săn liên tục/);
 stopFarm(c,'Kiểm thử',T);
 assert.equal(readSave(c).journey.farm.active,false);
});

test('UX002: guide offers seven meaningful steps and quick navigation with close or finish',()=>{
 assert.equal(GUIDE.length,7);
 for(let i=0;i<GUIDE.length;i++){
  const html=guideHtml(i);
  assert.match(html,new RegExp(`${i+1}/7`));
  assert.match(html,/guideGo:/);
  assert.match(html,i===6?/guideFinish/:/guideNext/);
 }
});

test('UX002: PWA and build keep lightweight deployment contract',()=>{
 const sw=fs.readFileSync('dist/sw.js','utf8');
 assert.match(sw,/0[.]4[.]2-beta[.]1-xianlu/);
 for(const asset of ['game/novice-progression.js','ui/guide.js','game/engine.js','game/storage.js'])assert(sw.includes(asset),asset);
 assert.equal(VERSION,'0.4.2-beta.1');assert.equal(SAVE_VERSION,7);
 const css=fs.statSync('dist/style.css').size+fs.statSync('dist/adventure.css').size;
 assert(css<100000,'CSS should remain lightweight');
});
