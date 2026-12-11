import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,startBattle} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {playbackRates,playbackRate,turnState} from '../dist/game/turns.js';
import {stageForLevel} from '../dist/game/realm-level.js';
const make=()=>createCharacter({name:'Tu sĩ',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'speed'},1740000000000);
test('speed gates follow six realms; changing playback never advances the simulation',()=>{
 let reference;const initial=make();
 for(let i=0;i<6;i++)for(let k=0;k<6;k++)assert.equal(playbackRate({stage:stageForLevel(i,1)},playbackRates[k]),k<=i?playbackRates[k]:1);
 for(const speed of playbackRates){let c=structuredClone(initial);startBattle(c,'wolf',c.lastAt);advance(c,c.lastAt+1200);const before=JSON.stringify(c);turnState(c.battle);playbackRate(c,speed);assert.equal(JSON.stringify(c),before);c=readSave(c);advance(c,c.lastAt+91000);assert.ok(c.journey.lastFight.actions>0);if(reference)assert.deepEqual(c,reference);else reference=c}
});
