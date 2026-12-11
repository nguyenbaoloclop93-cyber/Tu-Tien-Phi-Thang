import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advance,attemptBreakthrough,breakthrough,prepareBreakthrough,stats} from '../dist/game/engine.js';
import {enhance,equip,unequipSlot,upgradeInfo,wornSlot} from '../dist/game/equipment.js';
import {readSave} from '../dist/game/storage.js';
import {consume} from '../dist/game/combat.js';
import {GOODS} from '../dist/game/items.js';
import {battleStatusStrip,combatView} from '../dist/ui/adventure-views.js';

const fixture=JSON.parse(readFileSync(new URL('./fixtures/ttpt-expansion-r22-active.json',import.meta.url)));
assert.equal(fixture.sourceSha,'876feed5a7ab2fcd8e00513ff536dab3f79fc4d0');
assert.equal(fixture.synthetic,true);

function timeline(battle){
 const {p,...other}=structuredClone(battle);
 delete p.s;
 return {p,...other};
}
const vitals=c=>[c.hp,c.journey.mp,c.battle.p.hp,c.battle.p.mp];

test('CT-01 a manual breakthrough on a round-tripped R22 battle preserves all underway fight progress and vitals',()=>{
 const c=readSave(structuredClone(fixture.slot));
 c.battle.p.s.originalStatExtension={tag:'present'};
 const before=structuredClone(c.battle),hpmp=vitals(c),stage=c.stage;
 assert.ok(before.actionCount>0);
 assert.throws(()=>breakthrough(c,c.lastAt),/kết thúc chiến đấu/);
 const prepared=prepareBreakthrough(c,{expectedRevision:0},c.lastAt);
 const request={transactionId:prepared.id,expectedRevision:prepared.revision};
 const receipt=attemptBreakthrough(c,request,c.lastAt);
 assert.equal(receipt.success,true);
 assert.equal(c.stage,stage+1);
 assert.deepEqual(timeline(c.battle),timeline(before),'round, timers, enemy, RNG, damage history, effects and battle receipts');
 assert.deepEqual(vitals(c),hpmp);
 assert.deepEqual(c.battle.p.s,{...stats(c),originalStatExtension:{tag:'present'}});
 assert.ok(c.battle.p.s.atk>before.p.s.atk);
 const loaded=readSave(JSON.parse(JSON.stringify(c)));
 assert.deepEqual(loaded.originalExtension,fixture.slot.originalExtension);
 const replay=attemptBreakthrough(loaded,request,loaded.lastAt);
 assert.equal(replay.replayed,true);
 assert.deepEqual(loaded,c);
 const delay=loaded.battle.nextP-loaded.battle.elapsed;
 advance(loaded,loaded.lastAt+delay);
 const next=loaded.battle??loaded.journey.lastFight;
 assert.ok((next.actionCount??next.actions)>before.actionCount);
 if(loaded.battle)assert.equal(loaded.battle.receipt,before.receipt);
});

test('CT-02/03/07 real equip and enhancement update existing actor stats without healing or rerolling the fight',()=>{
 const c=readSave(structuredClone(fixture.slot));
 const before=structuredClone(c.battle),hpmp=vitals(c);
 equip(c,fixture.gear.weapon);
 assert.ok(c.battle.p.s.atk>before.p.s.atk);
 assert.deepEqual(timeline(c.battle),timeline(before));
 assert.deepEqual(vitals(c),hpmp);

 const g=c.journey.gear.find(row=>row.uid===fixture.gear.weapon);
 const cost=upgradeInfo(c,g),stones=c.stones,accuracy=c.battle.p.s.accuracy;
 assert.equal(enhance(c,g.uid,0,c.lastAt),true);
 assert.equal(c.stones,String(BigInt(stones)-BigInt(cost.stones)));
 assert.ok(c.battle.p.s.accuracy>accuracy);
 assert.deepEqual(c.battle.p.s,stats(c));
 assert.deepEqual(timeline(c.battle),timeline(before));
 assert.deepEqual(vitals(c),hpmp);

 const slot=wornSlot(c,fixture.gear.armor);
 unequipSlot(c,slot);
 const capped=vitals(c);
 assert.ok(capped[0]<=hpmp[0]);
 assert.ok(capped[1]<=hpmp[1]);
 for(let i=0;i<5;i++){
  equip(c,fixture.gear.armor);
  assert.deepEqual(vitals(c),capped);
  unequipSlot(c,slot);
  assert.deepEqual(vitals(c),capped);
 }
 assert.equal(c.battle.receipt,before.receipt);
 assert.equal(c.battle.actionCount,before.actionCount);
 assert.ok(readSave(JSON.parse(JSON.stringify(c))).battle);
});

test('CT-06 using a pill during a saved fight changes only the legitimate combat vitals and consumes once',()=>{
 const c=readSave(structuredClone(fixture.slot));
 const b=c.battle;
 c.inventory.mpPill=2;
 c.journey.mp=b.p.mp=Math.min(10,b.p.s.mana-1);
 const mana=b.p.mp,count=b.pills,identity=b.receipt,turn=b.actionCount;
 const expected=Math.min(b.p.s.mana,mana+Math.ceil(b.p.s.mana*GOODS.mpPill.magnitude));
 consume(c,'mpPill',c.lastAt);
 assert.equal(c.inventory.mpPill,1);
 assert.equal(c.journey.mp,expected);
 assert.equal(b.p.mp,expected);
 assert.equal(b.pills,count+1);
 assert.equal(b.receipt,identity);
 assert.equal(b.actionCount,turn);
 assert.throws(()=>consume(c,'mpPill',c.lastAt),/hồi|giới hạn/);
 assert.equal(c.inventory.mpPill,1);
 assert.ok(readSave(JSON.parse(JSON.stringify(c))).battle);
});

test('compact battle display uses the saved actor, is observational and continues to expose the real fight page',()=>{
 const c=readSave(structuredClone(fixture.slot)),before=structuredClone(c);
 assert.equal(battleStatusStrip(c,'combat',{}),'');
 const strip=battleStatusStrip(c,'bag',{paused:false});
 assert.match(strip,/data-nav="combat"/);
 assert.match(strip,/data-act="pauseFeed"/);
 assert.match(strip,new RegExp('value="'+c.battle.p.hp+'" max="'+c.battle.p.s.hp+'"'));
 assert.doesNotMatch(battleStatusStrip(c,'cultivate',{paused:true}),/battle-strip-log/);
 assert.match(combatView(c,{speed:1}),/fighter-stats/);
 assert.deepEqual(c,before);
});
