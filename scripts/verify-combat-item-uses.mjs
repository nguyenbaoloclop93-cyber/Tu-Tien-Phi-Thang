import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {GEAR} from '../dist/game/items.js';
import {enhance,makeGear,upgradeInfo} from '../dist/game/equipment.js';
import {offer,perform} from '../dist/game/dao-play.js';
import {bookForArt} from '../dist/game/dao-rules.js';
import {GIFTS,INHERITANCES,MERIDIANS,PHYSIQUES} from '../dist/game/traits.js';
import {AREAS} from '../dist/game/world.js';
import {HERBS,PETS,FORMATIONS,TALISMANS,TREASURES} from '../dist/game/trades/catalog.js';
import {charmEffect} from '../dist/game/trades/effects.js';
import {give,learnJob} from '../dist/game/trades/state.js';
import {antique,beast,divine,formation,plant,useTreasure} from '../dist/game/trades/land.js';
import {outfit} from '../dist/game/trades/artisan.js';
import {quote,trade} from '../dist/game/trades/market.js';
import {BEAST_SPECIES,performCompanion} from '../dist/game/companions.js';

const at=Date.UTC(2026,11,12),verified=[];
function fixture(){
 const c=createCharacter({name:'Vật phẩm QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',
  talent:'kiem',difficulty:'normal',seed:'combat-expansion-item-uses'},at);
 c.stage=40;c.realmLevel=60;c.stones='10000';c.training=false;
 return c;
}
function verify(id,action){
 const c=fixture();
 give(c,id,1);
 action(c);
 assert.equal(c.inventory[id]??0,0,id);
 assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c,id);
 verified.push(id);
}

for(const row of PETS)verify('egg_'+row.id,c=>{
 learnJob(c,'beast');beast(c,row.id,'egg');
 assert.equal(c.trades.egg.id,row.id);
 assert.equal(c.stones,'10000');
});
for(const row of FORMATIONS)verify(row.id,c=>{
 learnJob(c,'formation');formation(c,row.id,'place');
 formation(c,row.id,'fuel');formation(c,row.id,'toggle');
 assert.equal(c.trades.array.id,row.id);
 assert.equal(c.trades.array.active,true);
 assert.ok(c.trades.array.fuel>0);
});
for(const row of TALISMANS)verify(row.id,c=>{
 charmEffect(c,row.id);
 assert.equal(c.trades.charm.id,row.id);
 assert.ok(c.trades.boosts[row.kind]?.power>0);
});
for(const row of TREASURES)verify(row.id,c=>{
 if(row.kind==='relic'){
  const base=Object.values(GEAR).find(gear=>gear.slot==='relic'&&!gear.ownerType);
  outfit(c,'bond',makeGear(c,base.id,0,'QA',at).uid);
 }
 if(row.kind==='mastery'){
  Object.assign(c.dao.library.sword1,{copies:0,learned:true,level:1});
  c.dao.focus='sword1';
 }
 const before=structuredClone({dao:c.dao,trades:c.trades.merit,relic:c.trades.relic});
 useTreasure(c,row.id);
 assert.notDeepEqual({dao:c.dao,trades:c.trades.merit,relic:c.trades.relic},before);
});
verify('seed04',c=>{
 learnJob(c,'garden');give(c,HERBS[0].id,1);plant(c,0,HERBS[0].id);
 assert.equal(c.trades.field[0].ms,40000);
});
verify('feed04',c=>{
 learnJob(c,'beast');const pet=PETS[0].id;
 beast(c,pet,'egg');beast(c,pet,'identify');beast(c,pet,'incubate');
 advance(c,at+120000);beast(c,pet,'tame');
 beast(c,pet,'feed');
 assert.equal(c.trades.pet.bond,11);
});
verify('lens04',c=>{
 learnJob(c,'appraise');antique(c,'find');antique(c,'reveal');
 assert.equal(c.trades.sealed,null);
 assert.equal(c.trades.counts.appraise,1);
});
verify('ink04',c=>{
 learnJob(c,'divine');divine(c,'resource');
 assert.ok(c.trades.forecast);
 assert.equal(c.trades.counts.divine,1);
});
verify('beastCore',c=>{
 const pet=Object.values(BEAST_SPECIES)[0].id;
 performCompanion(c,'petUnlock',pet,at);
 for(let i=0;i<4;i++)performCompanion(c,'petTrain',pet,at);
 performCompanion(c,'petBreak',pet,at);
 assert.equal(c.companions.pets[pet].realm,1);
});

for(let i=1;i<=20;i++){
 const id='mat'+String(i).padStart(2,'0');
 verify(id,c=>{
  const next=i===1?1:i===20?10:4;
  const item=Object.values(GEAR).find(g=>i===1||i===20||2+(g.stage+1+next)%18===i);
  const gear=makeGear(c,item.id,0,'QA',at);
  gear.plus=next-1;
  const {cost}=upgradeInfo(c,gear);
  assert.ok(cost[id]>0,id);
  for(const [material,n] of Object.entries(cost)){
   const needed=n-(material===id?1:0);
   if(needed>0)give(c,material,needed);
  }
  enhance(c,gear.uid,next-1,at);
 });
}

function learned(c,id,xp=0){
 c.dao.library[id]={copies:0,learned:true,level:1,xp,favorite:false,locked:false};
}
function verifyDao(ids,op,id,prepare=()=>{}){
 const c=fixture();
 prepare(c);
 const action=offer(c,op,id);
 assert.equal(action.condition,'');
 for(const key of ids)assert.ok(action.items[key]>0,key);
 for(const [key,n] of Object.entries(action.items))give(c,key,n);
 c.dao.insight=action.insight;
 perform(c,op,id);
 for(const key of ids)assert.equal(c.inventory[key]??0,0,key);
 assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
 verified.push(...ids);
}
verifyDao(['scrollPage'],'upgrade','sword1',c=>learned(c,'sword1'));
const art=Object.keys(bookForArt)[0];
verifyDao(['artPage'],'temper',art,c=>learned(c,bookForArt[art]));
verifyDao(['insightStone'],'study','kim');
verifyDao(['rootEssence','elementCrystal'],'root','kim');
verifyDao(['bodyEssence','lotusSeed'],'physique',Object.keys(PHYSIQUES)[0]);
verifyDao(['giftEssence'],'gift',Object.keys(GIFTS)[0]);
verifyDao(['channelEssence'],'channel',Object.values(MERIDIANS).find(row=>!row.previous).id);
verifyDao(['mindStone'],'base','');
for(const [path,ids] of [['sword',['ink','swordEssence']],['demon',['bloodCrystal']]])verifyDao(ids,'fusion',path,c=>{
 c.dao.wisdom=3;
 for(const suffix of [2,4])learned(c,path+suffix,600);
});
verifyDao(['soulCrystal','legacySeal'],'legacy','soul',c=>{
 const legacy=INHERITANCES.soul;
 c.journey.visits[legacy.area]=legacy.wins;
 if(legacy.boss)c.journey.bosses[AREAS[legacy.area].boss]={wins:1,next:0};
});

for(const id of ['ore04_dai_ngoc','ref04_thanh_dai'])verify(id,c=>{
 const price=quote(c,'thanhVan',id);
 trade(c,'thanhVan',id,1,true,price.day);
 assert.equal(BigInt(c.stones),10_000n+BigInt(price.bid));
});

assert.equal(new Set(verified).size,verified.length);
const auditPath=fileURLToPath(new URL('./audit-item-registry.mjs',import.meta.url));
const {goodsNeedingUseReview}=JSON.parse(execFileSync(process.execPath,[auditPath],{encoding:'utf8'}));
assert.deepEqual(goodsNeedingUseReview.filter(id=>!verified.includes(id)),[]);
console.log(JSON.stringify({verified:verified.length,ids:verified}));
