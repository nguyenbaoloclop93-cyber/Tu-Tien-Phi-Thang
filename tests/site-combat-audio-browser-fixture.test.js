import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../dist/game/engine.js';
import * as s from '../dist/game/storage.js';
import * as levels from '../dist/game/realm-level.js';
import * as skills from '../dist/game/site-master/skill-state.js';
import * as companions from '../dist/game/companions.js';
import * as combat from '../dist/game/combat.js';
import {stats} from '../dist/game/stats.js';
import {validCombatEvents} from '../dist/game/combat-events.js';
import {createCombatAudio} from '../dist/ui/combat-audio.js';
import {combatAudioRig,trustedAudioClick} from './helpers/combat-audio-rig.js';
import {R16_COMBAT_AUDIO_CHECK_COUNT,createR16CombatAudioFixture} from '../qa/r16-combat-audio-browser.js';

const api={e,s,levels,skills,companions,combat,stats},T=Date.UTC(2026,11,11,10);
const fixture=kind=>createR16CombatAudioFixture(api,{kind,at:T,seed:'r16-fixture-preflight'});
const inspect=c=>{const record=c.battle||c.journey.lastFight;assert(validCombatEvents(record.combatEvents,record));assert.deepEqual(s.readSave(c),c);return record.combatEvents;};

test('R16 browser fixtures produce managed multi-root batches, preserved import owners and a final success root',()=>{
 assert.equal(R16_COMBAT_AUDIO_CHECK_COUNT,5);
 const c=fixture('squad');assert.deepEqual(s.readSave(c),c);assert.equal(c.battle.combatEvents,undefined);
 e.advance(c,T+1500);let journal=inspect(c);assert(journal.serial>=5);assert(journal.roots.length===journal.serial);
 assert.deepEqual(journal.roots.find(x=>x.kind==='action'&&x.ordinal===1).casts,[{ownerId:'character',skillId:'v31.skill.character.01'},{ownerId:'pet/bt_ex_0',skillId:'v31.skill.beast.01'}]);
 e.advance(c,T+2500);journal=inspect(c);const old=structuredClone(journal),imported=s.importCopy(JSON.stringify(c));
 assert.notEqual(imported.id,c.id);assert.deepEqual(imported.battle.combatEvents,old);e.advance(imported,T+3100);const retained=inspect(imported),fresh=retained.roots.filter(x=>x.serial>old.serial);
 assert(fresh.length>0&&fresh.every(x=>x.characterId===imported.id));assert(retained.roots.some(x=>x.characterId===c.id));assert.deepEqual(c.battle.combatEvents,old);
 const win=fixture('victory');e.advance(win,T+700);assert.equal(win.battle,null);assert.equal(win.journey.lastFight.result,'win');assert.equal(inspect(win).roots.length,1);
});

test('R16 browser mute and shared-pool schedule retains every newly observed root without an eviction gap',async()=>{
 let live=fixture('squad');const rig=combatAudioRig();await rig.audio.setCombatEnabled(true,trustedAudioClick());
 const observer=createCombatAudio({get:()=>live,audio:rig.audio,page:()=> 'combat',doc:rig.doc});observer.sync();
 e.advance(live,T+1500);rig.options.failOscillator=true;assert.equal(observer.sync().played,0);rig.options.failOscillator=false;assert.equal(observer.sync().played,0);
 e.advance(live,T+2100);assert(observer.sync().played>0);rig.audio.stop('combat');observer.sync();
 e.advance(live,T+2700);assert(observer.sync().played>0);await rig.audio.setCombatEnabled(false,trustedAudioClick());assert.equal(rig.audio.view().activeVoices,0);
 e.advance(live,T+3300);const baseline=inspect(live).serial;await rig.audio.setCombatEnabled(true,trustedAudioClick());assert.equal(observer.sync().played,0);
 const pending=structuredClone(live);e.advance(pending,T+4800);const journal=inspect(pending),fresh=journal.roots.filter(x=>x.serial>baseline);
 assert(fresh.length>=5);assert(journal.roots[0].serial<=baseline+1,'Browser shared-pool fixture would suppress a retained-history gap');
 await rig.audio.setEnabled(true,trustedAudioClick());assert.equal(rig.audio.view().activeVoices,1);live=pending;const out=observer.sync();
 assert.equal(out.observed,fresh.filter(x=>x.cues.length).length);assert(out.observed>=5);assert.equal(out.played,3);assert.equal(rig.audio.view().activeVoices,4);assert.equal(observer.sync().played,0);observer.dispose();rig.audio.dispose();
});
