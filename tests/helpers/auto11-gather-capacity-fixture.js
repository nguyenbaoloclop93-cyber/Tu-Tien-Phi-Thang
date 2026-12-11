import assert from 'node:assert/strict';
import {createCharacter,advance} from '../../dist/game/engine.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {stats} from '../../dist/game/stats.js';
import {readSave} from '../../dist/game/storage.js';
import {visit} from '../../dist/game/combat.js';
import {learnJob,sample,give,take,JOBS} from '../../dist/game/trades/state.js';
import {deposits,startGather} from '../../dist/game/trades/land.js';
import {configureAutomation,setAutomationAction} from '../../dist/game/optimization/state.js';
export const AUTO11_TIME=1796971200000;
export const AUTO11_STACK_CAP=999999999;
export function auto11GatherFixture({rare=true,rareFull=true,mainFull=false,offline=false,stage=1,advanceToEnd=true}={}){
 let seed;for(let i=0;i<10000;i++){const candidate='auto11-gather-capacity-'+i,roll=sample(candidate+'/gather/1');if(rare?roll<.025:roll>.5){seed=candidate;break;}}assert(seed);
 const c=createCharacter({name:'Thu hoạch kho đầy',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed},AUTO11_TIME);
 c.id='qa-auto11-gather-capacity';c.training=false;c.autoBreak=false;c.stage=stage;c.realmLevel=migratedLevel(stage);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.extensionForFuture={auto11:['keep',8,3]};
 c.optimization.automation.enabled=false;if(stage>=JOBS.garden[1])learnJob(c,'garden');if(stage===1)visit(c,'forest',c.lastAt);
 const item=deposits(c).find(x=>x.id.startsWith('herb')).id;startGather(c,item);const started=structuredClone(c.trades.mine);assert.equal(started.rare,rare);
 if(rareFull&&started.rareItem)give(c,started.rareItem,AUTO11_STACK_CAP);
 if(mainFull)give(c,item,AUTO11_STACK_CAP);
 const elapsed=advanceToEnd?(offline?Math.ceil(started.left*5/4):started.left):0;if(advanceToEnd)advance(c,AUTO11_TIME+elapsed,offline);
 // Completed pending harvests are obtained through actual elapsed settlement.
 // When both outputs fit, advance claims them automatically; callers that need
 // a positive pending control should start with a full stack and free space.
 for(const action of Object.values(c.optimization.automation.actions))action.enabled=false;
 setAutomationAction(c,'AUTO-11',true,{},c.lastAt);
 configureAutomation(c,{enabled:true,offline:true,budget:{reserveStones:'100000',periodLimit:'0',reservePercent:100,protectBreakthrough:true,itemLimit:0}},c.lastAt);
 return {c:readSave(c),item,rareItem:started.rareItem,started,elapsed};
}
export function auto11Gameplay(c){const result=structuredClone(c);delete result.optimization.automation;delete result.optimization.journal;return result;}
export function auto11IdleComparable(c){const result=structuredClone(c),a=result.optimization.automation.actions['AUTO-11'];a.enabled=false;a.reason='[only tested action option/reason normalized]';return result;}

export const AUTO11_NORMAL_CASES=Object.freeze(['rare-exact-space','nonrare-full-unawarded-treasure','no-eligible-rare-item','main-stack-full']);
export function auto11NormalFixture(kind){
 const f=auto11GatherFixture(kind==='nonrare-full-unawarded-treasure'?{rare:false,mainFull:true}:kind==='no-eligible-rare-item'?{stage:0,mainFull:true,rareFull:false}:kind==='main-stack-full'?{mainFull:true,rareFull:false}:{});
 assert(f.c.trades.mine);
 if(kind==='rare-exact-space')take(f.c,f.rareItem,1);
 else if(kind!=='main-stack-full')take(f.c,f.item,f.c.trades.mine.quantity);
 assert.deepEqual(readSave(f.c),f.c);return f;
}
