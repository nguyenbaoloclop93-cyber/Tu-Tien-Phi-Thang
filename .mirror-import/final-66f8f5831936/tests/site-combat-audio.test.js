import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {AUDIO_PREF_KEY,COMBAT_AUDIO_PREF_KEY,COMBAT_SOUND_TOKENS,audioSettings} from '../dist/ui/audio-ui.js';
import {createCombatAudio} from '../dist/ui/combat-audio.js';
import {advance} from '../dist/game/engine.js';
import {readSave,importCopy} from '../dist/game/storage.js';
import {performCompanion} from '../dist/game/companions.js';
import {combatEventCharacter,combatEventBattle,learnCombatEventSkill,COMBAT_EVENT_TIME as T} from './helpers/combat-event-fixture.js';
import {combatAudioRig,trustedAudioClick as click} from './helpers/combat-audio-rig.js';
const hash=c=>createHash('sha256').update(JSON.stringify(c)).digest('hex');
function fight(seed='audio',count=1,managed=false,durable=true){const c=combatEventCharacter(seed);if(managed){performCompanion(c,'petUnlock','bt_ex_0',T);learnCombatEventSkill(c,'v31.skill.character.01');learnCombatEventSkill(c,'v31.skill.beast.01','pet/bt_ex_0');}combatEventBattle(c,{count,durable});return c;}
async function observer(c,options={}){
 const r=combatAudioRig(options),state={current:c,route:'combat',ctx:{}};
 assert.equal(await r.audio.setCombatEnabled(true,click()),!options.unsupported);
 const sound=createCombatAudio({get:()=>state.current,audio:r.audio,context:()=>state.ctx,page:()=>state.route,doc:r.doc});assert.equal(sound.sync().played,0);
 return {...r,rig:r,state,sound};
}

test('combat opt-in is independent, UI-local, gesture gated and shares the existing context',async()=>{
 const r=combatAudioRig();assert.equal(r.audio.view().combatEnabled,false);assert.equal(r.audio.playCombat('strike'),false);assert.equal(r.contexts,0);
 assert.equal(await r.audio.setCombatEnabled(true,{type:'click',isTrusted:false}),false);assert.equal(r.contexts,0);
 assert.equal(await r.audio.setCombatEnabled(true,click()),true);assert.equal(r.contexts,1);assert.equal(r.nodes.length,0,'Unlock must not invent a combat cue');assert.equal(r.audio.view().enabled,false);
 assert.deepEqual([...r.stored.keys()],[COMBAT_AUDIO_PREF_KEY]);assert.equal(r.stored.get(COMBAT_AUDIO_PREF_KEY),' {"version":1,"enabled":true}'.trim());
 assert(r.audio.playCombat('strike'));assert.equal(await r.audio.gesture(click()),true);assert.equal(r.nodes.length,1,'UI mute keeps click feedback silent');
 await r.audio.setEnabled(true,click());assert.equal(r.contexts,1);assert.equal(r.audio.view().activeVoices,2);await r.audio.setEnabled(false);assert.equal(r.audio.view().combatActiveVoices,1);assert(r.audio.view().combatEnabled);
 await r.audio.setCombatEnabled(false);assert.equal(r.audio.view().activeVoices,0);assert.equal(r.stored.get(AUDIO_PREF_KEY),' {"version":1,"enabled":false}'.trim());
 assert.match(audioSettings(r.audio.view()),/data-act="combatSound"/);assert.equal(r.audio.playCombat('unknown'),false);
 for(const cue of Object.values(COMBAT_SOUND_TOKENS)){assert(cue.seconds<=.12&&cue.gain<=.035);assert(['sine','triangle'].includes(cue.wave));}
});

test('two real managed casts in one root play one cue after commit and never replay on rerender',async()=>{
 const c=fight('managed-audio',1,true),control=structuredClone(c),r=await observer(c);
 advance(c,T+700);advance(control,T+700);assert.equal(c.battle.combatEvents.roots[0].casts.length,2);
 const before=hash(c),first=r.sound.sync();assert.equal(first.played,1);assert.equal(first.observed,1);assert.equal(r.sound.sync().played,0);assert.equal(hash(c),before);assert.deepEqual(c,control);
 r.end();advance(c,T+1000);advance(control,T+1000);assert.equal(r.sound.sync().played,1);assert.equal(r.sound.sync().played,0);assert.deepEqual(c,control);assert.deepEqual(readSave(c),c);
});

test('five or more actual concurrent roots admit at most four voices and dropped roots are not queued',async()=>{
 const c=fight('voice-cap',20),control=structuredClone(c),r=await observer(c);advance(c,T+1500);advance(control,T+1500);
 const out=r.sound.sync();assert(out.observed>=5);assert.equal(out.played,4);assert.equal(r.audio.view().activeVoices,4);assert.equal(r.audio.view().combatActiveVoices,4);assert.equal(r.sound.sync().played,0);assert.deepEqual(c,control);
 r.end();assert.equal(r.sound.sync().played,0);assert.equal(r.nodes.length,4);assert.deepEqual(c,control);
 const shared=fight('shared-voice-cap',20),mixed=await observer(shared);await mixed.audio.setEnabled(true,click());await mixed.audio.gesture(click());await mixed.audio.gesture(click());assert.equal(mixed.audio.view().activeVoices,3);
 advance(shared,T+1500);assert.equal(mixed.sound.sync().played,1);assert.equal(mixed.audio.view().activeVoices,4);assert.equal(mixed.rig.contexts,1);
});

test('final committed roots survive active-to-lastFight transition without replay on route, reset or import',async()=>{
 const c=fight('end-audio',1,true,false),r=await observer(c);advance(c,T+700);assert.equal(c.battle,null);assert.equal(r.sound.sync().played,1);
 r.state.route='bag';assert.equal(r.sound.sync().active,0);r.state.route='combat';assert.equal(r.sound.sync().played,0);r.sound.reset();assert.equal(r.sound.sync().played,0);
 const imported=importCopy(JSON.stringify(c));r.state.current=imported;assert.equal(r.sound.sync().played,0);assert(imported.journey.lastFight.combatEvents.roots.every(x=>x.characterId!==imported.id));
 combatEventBattle(imported,{durable:false});assert.equal(r.sound.sync().played,0);advance(imported,imported.lastAt+700);assert.equal(r.sound.sync().played,1);assert.equal(r.sound.sync().played,0);assert.deepEqual(readSave(imported),imported);
});

test('mute then re-enable baselines roots even if no observer ran while muted',async()=>{
 const c=fight('mute-audio'),r=await observer(c);advance(c,T+700);assert.equal(r.sound.sync().played,1);await r.audio.setCombatEnabled(false);advance(c,T+1000);
 await r.audio.setCombatEnabled(true,click());assert.equal(r.sound.sync().played,0);assert.equal(r.sound.sync().played,0);r.end();advance(c,T+1500);assert(r.sound.sync().played>0);
});

test('route, pause, readonly, hidden and pagehide stop voices and baseline history before resuming',async()=>{
 for(const mode of ['route','pause','readonly','hidden','pagehide']){
  const c=fight('suppress-'+mode),r=await observer(c);advance(c,T+700);assert.equal(r.sound.sync().played,1);
  if(mode==='route')r.state.route='bag';if(mode==='pause')r.state.ctx.paused=true;if(mode==='readonly')r.state.ctx.readonly=true;if(mode==='hidden')r.hide();if(mode==='pagehide')r.doc.defaultView.emit('pagehide');
  if(mode!=='pagehide')assert.equal(r.sound.sync().active,0);else assert.equal(r.audio.view().activeVoices,0);
  advance(c,T+1000);r.state.route='combat';r.state.ctx={};r.hide(false);assert.equal(r.sound.sync().played,0,mode);assert.equal(r.sound.sync().played,0,mode);
  advance(c,T+1500);assert(r.sound.sync().played>0,mode);r.sound.dispose();assert.equal(r.audio.view().activeVoices,0);assert.equal(r.sound.sync().played,0);
 }
});

test('explicit offline, long time gaps and evicted root gaps never become a playback backlog',async()=>{
 for(const mode of ['offline','time-gap','journal-gap']){
  const c=fight('gap-'+mode,mode==='journal-gap'?20:1),r=await observer(c);advance(c,T+(mode==='time-gap'?20000:5000));
  if(mode==='journal-gap')assert(c.battle.combatEvents.serial>64);assert.equal(r.sound.sync({offline:mode==='offline'}).played,0,mode);assert.equal(r.sound.sync().played,0,mode);assert.equal(r.nodes.length,0,mode);
 }
});

test('remembered opt-in and resumed unlock do not autoplay loaded or pending roots',async()=>{
 const c=fight('reload-audio');advance(c,T+1000);let done;
 const r=combatAudioRig({initial:{[COMBAT_AUDIO_PREF_KEY]:'{"version":1,"enabled":true}'},resume:ctx=>new Promise(resolve=>{done=()=>{ctx.state='running';resolve();};})});
 const fx=createCombatAudio({get:()=>c,audio:r.audio,page:()=> 'combat',doc:r.doc});assert.equal(fx.sync().played,0);assert.equal(r.contexts,0);
 const pending=r.audio.gesture(click());advance(c,T+1500);assert.equal(fx.sync().played,0);done();assert(await pending);assert.equal(fx.sync().played,0);assert.equal(r.nodes.length,0);
 advance(c,T+2200);assert(fx.sync().played>0);fx.dispose();
});

test('combat mute, hidden page and disposal cancel pending unlock without a delayed cue',async()=>{
 for(const mode of ['mute','hidden','dispose']){
  let resolve;const r=combatAudioRig({resume:ctx=>new Promise(done=>{resolve=()=>{ctx.state='running';done();};})}),pending=r.audio.setCombatEnabled(true,click());
  if(mode==='mute')await r.audio.setCombatEnabled(false);if(mode==='hidden'){r.doc.hidden=true;r.audio.stop();}if(mode==='dispose')r.audio.dispose();
  resolve();assert.equal(await pending,false);assert.equal(r.nodes.length,0);assert.equal(r.audio.playCombat('strike'),false);if(mode==='dispose')assert.equal(r.audio.view().unlocked,false);
 }
});

test('an imported active battle baselines old owners and plays only its newly committed current-owner roots',async()=>{
 const source=fight('mixed-import',1,true);advance(source,T+700);const imported=importCopy(JSON.stringify(source)),history=structuredClone(imported.battle.combatEvents.roots),r=await observer(imported);
 assert.equal(r.sound.sync().played,0);advance(imported,T+1000);const before=hash(imported),out=r.sound.sync();assert.equal(out.played,1);assert.equal(hash(imported),before);
 assert.deepEqual(imported.battle.combatEvents.roots.slice(0,history.length),history);assert.equal(history[0].characterId,source.id);assert(imported.battle.combatEvents.roots.slice(history.length).every(x=>x.characterId===imported.id));assert.equal(r.sound.sync().played,0);assert.deepEqual(readSave(imported),imported);
});

test('device or storage failures stay presentation-only and failed playback is not retried',async()=>{
 for(const options of [{unsupported:true},{quota:true},{readFailure:true}]){
  const c=fight('failure-'+Object.keys(options)[0]),control=structuredClone(c),r=await observer(c,options);advance(c,T+1000);advance(control,T+1000);const before=hash(c);r.sound.sync();assert.equal(hash(c),before);assert.deepEqual(c,control);assert.deepEqual(readSave(c),c);
  if(options.quota||options.readFailure)assert(r.audio.view().combatPersistenceFailed);await r.audio.setCombatEnabled(false);assert.equal(r.audio.view().activeVoices,0);
 }
 const c=fight('playback-refused'),r=await observer(c,{failOscillator:true});advance(c,T+700);assert.equal(r.sound.sync().played,0);assert.equal(r.rig.attempts,1);r.options.failOscillator=false;assert.equal(r.sound.sync().played,0);assert.equal(r.rig.attempts,1);advance(c,T+1000);assert(r.sound.sync().played>0);
});

test('combat audio does not couple playback or settings to complete seeded game state, RNG or save bytes',async()=>{
 const a=fight('audio-parity',10,true),b=structuredClone(a),r=await observer(a);
 for(const elapsed of [700,1000,1500,2000,2500,3000]){advance(a,T+elapsed);advance(b,T+elapsed);r.sound.sync();audioSettings(r.audio.view());r.end();assert.equal(hash(a),hash(b));assert.deepEqual(readSave(a),a);}
 assert.equal(Object.keys(a).includes(COMBAT_AUDIO_PREF_KEY),false);assert.equal(r.stored.size,1);r.sound.dispose();r.audio.dispose();assert.equal(r.audio.playCombat('strike'),false);
});
