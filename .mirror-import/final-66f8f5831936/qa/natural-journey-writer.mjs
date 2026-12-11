import {VERSION,SAVE_VERSION} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {syncCollections} from '../dist/game/expansion/codex.js';
import {syncGrades} from '../dist/game/trades/effects.js';
import {ensureOptimization} from '../dist/game/optimization/state.js';

// QA-only in-memory transaction adapter. It follows editSlot normalization and
// validates before adoption. It has no IndexedDB, writer lease or concurrency.
export function createNaturalJourneyWriter(initial) {
  let current=readSave(initial),backup=readSave(initial),revision=0,writes=0;
  const id=current.id;
  async function edit(slotId,change,options={}) {
    if(slotId!==id)throw Error('Unexpected synthetic character identity');
    if(typeof change!=='function')throw TypeError('Missing synchronous writer callback');
    if(options.operationId!==undefined)throw Error('Storage operation receipts are not modeled by this QA writer');
    if(options.expectedRevision!==undefined&&options.expectedRevision!==revision)throw Error('Stale synthetic writer revision');
    const before=current,draft=readSave(current);
    try {
      syncCollections(draft,draft.lastAt);
      const value=change(draft);
      if(value&&typeof value.then==='function') {
        Promise.resolve(value).catch(()=>{});
        throw Error('Synthetic writer callback must be synchronous');
      }
      const result=structuredClone(value);
      syncCollections(draft,draft.lastAt);
      if(draft.id!==id||draft.saveVersion!==SAVE_VERSION)throw Error('Synthetic action changed character identity or schema');
      draft.gameVersion=VERSION;
      syncGrades(draft);
      ensureOptimization(draft,draft.lastAt);
      const checked=readSave(draft);
      backup=before;current=checked;revision++;writes++;
      return {c:structuredClone(current),value:result,revision,recovered:false,duplicate:false};
    } catch(error) {
      error.qaWrite={before:structuredClone(before),draft:structuredClone(draft)};
      throw error;
    }
  }
  return Object.freeze({edit,get:()=>structuredClone(current),
    envelope:()=>({id,current:structuredClone(current),backup:structuredClone(backup),revision}),
    metrics:()=>({writes,revision,realIndexedDB:false,writerLease:false})});
}
