import assert from 'node:assert/strict';
import {VERSION} from '../../dist/game/data.js';

// Historical fixtures include the writer version in whole-character hashes.
// Require the current writer first. Only project that field on a separate
// object, so old hashes, saved envelopes and every gameplay field stay pinned.
export function asR22(character){
 assert.equal(VERSION,'0.4.28');
 assert.equal(character.gameVersion,VERSION);
 assert.equal(character.saveVersion,8);
 return {...character,gameVersion:'0.4.27'};
}

export function asR22Trace(trace){
 return {...trace,states:trace.states.map(({row,...state})=>({
  ...state,row:{...row,current:asR22(row.current),backup:asR22(row.backup)}
 }))};
}
