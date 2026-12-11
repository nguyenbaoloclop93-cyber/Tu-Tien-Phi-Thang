import test from 'node:test';
import assert from 'node:assert/strict';
import {advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {combatEventCharacter,combatEventBattle,learnCombatEventSkill,COMBAT_EVENT_TIME as T} from './helpers/combat-event-fixture.js';
import {click,deferred,flush} from './helpers/ui-audio-mock.js';
import {mountCombatAudioApp} from './helpers/combat-audio-app.js';

function fixture(seed='audio-app'){
 const c=combatEventCharacter(seed);learnCombatEventSkill(c,'v31.skill.character.01');combatEventBattle(c);c.extensionForFuture={keep:['app-audio',8,3]};return readSave(c);
}
const soundCount=h=>h.mock.contexts.reduce((n,c)=>n+c.oscillators.length,0);
const gesture=h=>h.emit('document','click',click('navigation',{preventDefault(){}}));
async function canonical(c,now,offline=false,fn){
 const result=await settleSlot(async(id,action)=>{const draft=readSave(structuredClone(c)),value=await action(draft);c=readSave(draft);return {c:structuredClone(c),value};},c.id,now,offline,fn);return result.c;
}

test('actual app emits only after a successful canonical commit and rejected drafts remain completely silent',async()=>{
 const initial=fixture(),h=mountCombatAudioApp(initial);gesture(h);assert.equal(soundCount(h),0);h.now(T+1000);
 const baseline=h.stored();let draftHadRoots=false;h.beforeCommit(({draft})=>{draftHadRoots=!!draft.battle.combatEvents;throw Error('Synthetic late writer abort');});
 await assert.rejects(()=>h.sandbox.mutate(),/late writer abort/);assert(draftHadRoots);assert.deepEqual(h.stored(),baseline);assert.equal(h.observations.length,0);assert.equal(soundCount(h),0);
 h.beforeCommit(null);await h.sandbox.mutate();assert(h.observations.at(-1).result.emitted>0);assert(h.observations.at(-1).revision>0);assert.deepEqual(h.stored().current,await canonical(initial,T+1000));assert.deepEqual(h.sandbox.character,h.stored().current);
 const count=soundCount(h),saved=h.stored().current;await h.sandbox.mutate();assert.equal(soundCount(h),count);assert.deepEqual(h.stored().current,saved);assert.deepEqual(readSave(h.stored().current),saved);h.owners.uiAudio.dispose();
});

test('actual app slot selection and same-slot takeover baseline histories, then later live commits can sound',async()=>{
 const initial=fixture('audio-selection'),h=mountCombatAudioApp(initial);gesture(h);h.now(T+1000);await h.sandbox.selectSlot(initial.id,{takeover:true});assert.equal(soundCount(h),0);assert.equal(h.observations.length,0);
 assert.deepEqual(h.stored().current,await canonical(initial,T+1000,true));h.now(T+1500);await h.sandbox.mutate();assert(h.observations.at(-1).result.emitted>0);
 const before=h.stored().current;h.endVoices();await h.sandbox.selectSlot(initial.id);assert.deepEqual(h.stored().current,before);assert.equal(h.owners.uiAudio.snapshot().activeVoices,0);
 const count=soundCount(h);await h.sandbox.mutate();assert.equal(soundCount(h),count);h.now(T+2000);await h.sandbox.mutate();assert(soundCount(h)>count);h.owners.uiAudio.dispose();
});

test('actual app suppresses implicit/forced offline, backward clock and delayed settlements without replay',async()=>{
 for(const [kind,elapsed,offline] of [['delayed',5000,false],['implicit-offline',20000,false],['forced-offline',1000,true],['backward',-1000,false]]){
  const initial=fixture('audio-'+kind),h=mountCombatAudioApp(initial);gesture(h);h.now(T+elapsed);await h.sandbox.mutate(null,offline);assert.equal(soundCount(h),0,kind);assert.deepEqual(h.stored().current,await canonical(initial,T+elapsed,offline),kind);
  const baseline=h.stored().current,count=soundCount(h);h.now(baseline.lastAt);await h.sandbox.mutate();assert.equal(soundCount(h),count,kind);h.now(baseline.lastAt+1000);await h.sandbox.mutate();assert.deepEqual(h.stored().current,await canonical(baseline,baseline.lastAt+1000),kind);h.owners.uiAudio.dispose();
 }
});

test('actual route change during an in-flight writer invalidates its audio checkpoint',async()=>{
 const h=mountCombatAudioApp(fixture('audio-route'));gesture(h);h.now(T+1000);const gate=deferred();let entered;const reached=new Promise(resolve=>{entered=resolve;});
 h.beforeCommit(async()=>{entered();await gate.promise;});const pending=h.sandbox.mutate();await reached;
 h.sandbox.go('settings');h.sandbox.location.hash='#settings';h.emit('window','hashchange');h.sandbox.go('combat');h.sandbox.location.hash='#combat';h.emit('window','hashchange');gate.resolve();await pending;
 assert.equal(soundCount(h),0);assert.equal(h.observations.at(-1).result.reason,'suppressed');h.beforeCommit(null);h.now(T+1500);await h.sandbox.mutate();assert(h.observations.at(-1).result.emitted>0);h.owners.uiAudio.dispose();
});

test('actual recovery/import handoffs preserve receipts and old roots without sounding restored history',async()=>{
 const initial=fixture('audio-restore'),h=mountCombatAudioApp(initial);gesture(h);h.now(T+1000);await h.sandbox.mutate();h.endVoices();const beforeImport=h.stored(),count=soundCount(h);
 h.sandbox.recoveryPreview={id:initial.id,source:'backup',revision:beforeImport.revision};await h.sandbox.doAct('recoverConfirm');assert.equal(soundCount(h),count);assert.equal(h.stored().current.battle.combatEvents,undefined);
 h.now(T);await h.sandbox.mutate();assert.equal(soundCount(h),count);h.now(T+1000);await h.sandbox.mutate();assert(soundCount(h)>count,'Fresh restored execution is allowed after explicit silent recovery reset');assert.deepEqual(h.stored().current,await canonical(initial,T+1000));h.endVoices();
 const source=h.stored(),oldId=h.sandbox.character.id;h.sandbox.importPreview=JSON.stringify(source);await h.sandbox.doAct('importConfirm');assert.notEqual(h.sandbox.character.id,oldId);assert.equal(h.sandbox.page,'overview');assert.deepEqual(h.stored().current.battle.combatEvents,source.current.battle.combatEvents);assert.deepEqual(h.stored(oldId),source);
 const after=soundCount(h);h.sandbox.location.hash='#combat';h.emit('window','hashchange');h.now(T+1500);await h.sandbox.mutate();assert(soundCount(h)>after);const roots=h.stored().current.battle.combatEvents.roots;assert(roots.some(root=>root.characterId===oldId));assert(roots.some(root=>root.characterId===h.sandbox.character.id));assert.deepEqual(readSave(h.stored().current),h.stored().current);h.owners.uiAudio.dispose();
});

test('actual readonly/raw observation and writer loss never produce combat sound',async()=>{
 const h=mountCombatAudioApp(fixture('audio-readonly'));gesture(h);h.now(T+1000);await h.sandbox.mutate();const count=soundCount(h);h.storage({type:'writer-lost',id:h.sandbox.character.id});assert.equal(h.owners.uiAudio.snapshot().activeVoices,0);assert.equal(h.sandbox.ctx.readonly,true);
 await assert.rejects(()=>h.sandbox.mutate());const raw=structuredClone(h.stored().current);advance(raw,T+2000);h.sandbox.remember({c:readSave(raw),recovered:false});assert.equal(soundCount(h),count);assert.equal(h.observations.length,1);
 h.readOnlyNext();await h.sandbox.selectSlot(h.sandbox.character.id);assert.equal(h.sandbox.ctx.readonly,true);assert.equal(soundCount(h),count);h.owners.uiAudio.dispose();
});

test('actual hidden/pagehide/freeze lifecycle stops shared voices and requires a fresh trusted gesture',async()=>{
 for(const [kind,type] of [['document','visibilitychange'],['window','pagehide'],['document','freeze']]){
  const h=mountCombatAudioApp(fixture('audio-'+type));gesture(h);h.now(T+1000);await h.sandbox.mutate();assert(soundCount(h)>0);const context=h.mock.contexts[0],count=soundCount(h);
  if(type==='visibilitychange')h.sandbox.document.hidden=true;h.emit(kind,type);await h.drain();assert.equal(h.owners.uiAudio.snapshot().activeVoices,0);assert.equal(context.closeCalls,1);
  h.sandbox.document.hidden=false;h.now(T+1500);await h.sandbox.mutate();assert.equal(soundCount(h),count);h.emit('document','click',click('navigation',{isTrusted:false,preventDefault(){}}));assert.equal(h.mock.contexts.length,1);
  gesture(h);h.now(T+2000);await h.sandbox.mutate();assert(soundCount(h)>count);assert.equal(h.mock.contexts.length,2);h.owners.uiAudio.dispose();
 }
});

test('actual pending-resume callback baselines commits that occurred before the context became ready',async()=>{
 const gate=deferred(),h=mountCombatAudioApp(fixture('audio-pending'),{audioOptions:{state:'suspended',resumeGate:gate}});gesture(h);const context=h.mock.contexts[0];h.now(T+1000);await h.sandbox.mutate();assert.equal(soundCount(h),0);
 context.state='running';gate.resolve();await flush();assert.equal(h.owners.uiAudio.combatReady(),true);assert.equal(soundCount(h),0);await h.sandbox.mutate();assert.equal(soundCount(h),0);
 h.now(T+1500);await h.sandbox.mutate();assert(soundCount(h)>0);h.owners.uiAudio.dispose();
});

test('actual app audio enabled and muted paths retain identical full saved states, RNG and receipts',async()=>{
 const initial=fixture('audio-app-parity'),enabled=mountCombatAudioApp(initial),muted=mountCombatAudioApp(initial,{combatEnabled:false});gesture(enabled);gesture(muted);
 for(const ms of [1000,1500,2000,2500,3000,20000]){
  enabled.now(T+ms);muted.now(T+ms);await enabled.sandbox.mutate();await muted.sandbox.mutate();assert.deepEqual(enabled.stored(),muted.stored());assert.deepEqual(enabled.sandbox.character,muted.sandbox.character);assert.deepEqual(readSave(enabled.stored().current),muted.stored().current);enabled.endVoices();
 }
 assert(soundCount(enabled)>0);assert.equal(soundCount(muted),0);assert.deepEqual(enabled.prefWrites,muted.prefWrites);enabled.owners.uiAudio.dispose();muted.owners.uiAudio.dispose();
});
