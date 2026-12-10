import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {readSave,NewerSave} from '../dist/game/storage.js';
import {addQi} from '../dist/game/adventure.js';
import {MAX_QI,gainQi,loseGateQi,qiProgress} from '../dist/game/qi-ledger.js';
import {cultivationTarget,potentialLevelsByQi,stageForLevel} from '../dist/game/realm-level.js';
import {autoPermitted} from '../dist/game/breakthrough-rules.js';
import {content,preparePage} from '../dist/ui/views.js';
import {SAVE_VERSION,VERSION} from '../dist/game/data.js';
function character(seed='exp001'){
 const c=createCharacter({name:'Tích Lũy',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed,difficulty:'normal'},1733000000000);
 c.stones='1000000000';c.dao.resolve=30;
 return c;
}
test('EXP001: all generic Qi income remains after the current gate becomes full',()=>{
 const c=character();const n=cultivationTarget(c);
 c.qi=String(n);
 const added=addQi(c,8000n);
 assert.equal(added,8000n);
 assert.equal(BigInt(c.qi),n+8000n);
 assert.equal(readSave(c).qi,c.qi);
});
test('EXP001: natural gain beyond a full gate is persistent across reload, with no duplicate offline reward',()=>{
 const c=character();c.qi=String(cultivationTarget(c));c.training=true;
 const t=c.lastAt;advance(c,t+190000,true);
 assert(BigInt(c.qi)>cultivationTarget(c));
 const saved=readSave(c);const old=saved.qi;
 advance(saved,saved.lastAt,true);
 assert.equal(saved.qi,old,'repeated receipt must not earn Qi');
 assert.equal(readSave(saved).qi,old);
});
test('EXP001: a minor step debits exactly the gate requirement and retains all surplus',()=>{
 const c=character();c.realmLevel=11;c.stage=stageForLevel(1,c.realmLevel);
 const need=advanceInfo(c).need;c.qi=String(need+1234567n);c.carry=750;
 assert.equal(breakthrough(c,c.lastAt),true);
 assert.equal(c.qi,'1234567');assert.equal(c.carry,750);
 assert.equal(c.realmLevel,12);assert.equal(readSave(c).qi,c.qi);
});
test('EXP001: major gate debit keeps surplus and never skips pill/trial requirements',()=>{
 const c=character();c.stage=1;c.realmLevel=10;c.failures=10;
 const need=advanceInfo(c).need;c.qi=String(need+543210n);
 assert.equal(breakthrough(c,c.lastAt),true);
 assert.equal(c.qi,'543210');assert.equal(c.realmLevel,11);
});
test('EXP001: failed gate charges only the current threshold fraction, not the bank',()=>{
 const c=character('fail001');c.stage=1;c.realmLevel=10;c.qi=String(advanceInfo(c).need+9876543n);
 const info=advanceInfo(c);const before=BigInt(c.qi),stones=BigInt(c.stones);
 // Retry deterministic RNG seeds to get a legitimate chance failure.
 let failed=false;
 for(let i=0;i<500 && !failed;i++){
   const copy=structuredClone(c);copy.rng=i*7919;
   if(!breakthrough(copy,copy.lastAt)){
     assert.equal(BigInt(copy.qi),before-(info.need*500n/10000n));
     assert.equal(BigInt(copy.stones),stones-BigInt(info.cost));
     assert.equal(copy.failures,1);assert.equal(readSave(copy).qi,copy.qi);failed=true;
   }
 }
 assert(failed,'must exercise actual failure path');
});
test('EXP001: automatic reserve stops when remaining bank would fall below owner minimum',()=>{
 const c=character();c.realmLevel=11;c.stage=stageForLevel(1,c.realmLevel);c.threshold=20;
 const n=advanceInfo(c).need;c.qi=String(n+5000n);
 c.breakPlan={qiReserve:5001};assert.equal(autoPermitted(c,advanceInfo(c)),false);
 c.breakPlan.qiReserve=5000;assert.equal(autoPermitted(c,advanceInfo(c)),true);
 const stage=c.realmLevel;assert.equal(breakthrough(c,c.lastAt),true);
 assert.equal(c.realmLevel,stage+1,'manual breakthrough may ignore automatic reserve');
});
test('EXP001: automatic breakthroughs chain across levels with exact charges and stop gate',()=>{
 const c=character('chain');c.realmLevel=11;c.stage=stageForLevel(1,c.realmLevel);c.threshold=20;c.autoBreak=true;
 const first=cultivationTarget(c);const next={...c,realmLevel:12};const second=cultivationTarget(next);
 c.qi=String(first+second+789n);
 c.breakPlan={stopRank:13};
 advance(c,c.lastAt+1000);
 assert.equal(c.realmLevel,13);
 assert(BigInt(c.qi)>=789n);
 assert.equal(c.breakPlan.stopRank,13);
 assert.equal(readSave(c).realmLevel,13);
});
test('EXP001: online ticks and one offline interval produce identical split state',()=>{
 const initial=character('partition');initial.qi=String(cultivationTarget(initial)+1000n);initial.autoBreak=true;initial.threshold=20;
 const split=structuredClone(initial),bulk=structuredClone(initial),start=initial.lastAt;
 for(let t=start+100;t<=start+19900;t+=100)advance(split,t,true);
 advance(split,start+20000,true);
 advance(bulk,start+20000,true);
 for(const key of ['qi','carry','stage','realmLevel','stones','rng','failures'])assert.deepEqual(split[key],bulk[key],key);
});
test('EXP001: huge BigInt and final level are safe and old saves remain valid',()=>{
 const c=character();c.qi=String(MAX_QI-1n);gainQi(c,123n);
 assert.equal(BigInt(c.qi),MAX_QI);assert.equal(readSave(c).qi,c.qi);
 c.qi=String(MAX_QI+1n);assert.throws(()=>readSave(c));
 c.qi='0';c.stage=40;c.realmLevel=60;c.training=true;
 const t=c.lastAt;advance(c,t+10000,true);
 assert(BigInt(c.qi)>0n);assert.equal(readSave(c).stage,40);
});
test('EXP001: UI explains surplus, reserve, rate and expected level count without Number overflow',async()=>{
 const c=character();c.qi=String(MAX_QI);
 assert.equal(qiProgress(c,cultivationTarget(c)),100);
 assert(potentialLevelsByQi(c)>0);
 await preparePage('cultivate',c);
 const html=content('cultivate',c,{offline:'',install:false});
 for(const word of ['Tu vi tích lũy','Tu vi còn sau thành công','Tu vi giữ lại khi tự đột phá','Số cấp đủ tu vi'])assert(html.includes(word),word);
 assert(!html.includes('Infinity%')&&!html.includes('NaN%'));
});

test('EXP001: old V5 save preserves exact Qi and rejects a future schema',()=>{
 const c=character('migrate');const original=structuredClone(c);
 const old={...structuredClone(c),saveVersion:5,gameVersion:'0.4.1-rc.3'};
 old.qi='987654321';
 const newer=readSave(old);
 assert.equal(newer.saveVersion,SAVE_VERSION);
 assert.equal(newer.qi,old.qi);
 assert.equal(newer.gameVersion,VERSION);
 assert.equal(original.qi,c.qi);
 assert.equal(old.saveVersion,5,'migration must not mutate input');
 assert.throws(()=>readSave({...newer,saveVersion:SAVE_VERSION+1}),NewerSave);
});
