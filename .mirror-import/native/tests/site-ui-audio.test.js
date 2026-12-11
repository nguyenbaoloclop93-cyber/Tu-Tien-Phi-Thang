import test from 'node:test';
import assert from 'node:assert/strict';
import {AUDIO_PREF_KEY, SOUND_TOKENS, audioPreferences, createUiAudio, audioSettings} from '../dist/ui/audio-ui.js';
import {createCharacter, advance} from '../dist/game/engine.js';

const click = () => ({type: 'click', isTrusted: true});
function rig(initial = null, options = {}) {
  const stored = new Map(initial === null ? [] : [[AUDIO_PREF_KEY, initial]]), nodes = [];
  let created = 0, resumes = 0, hidden = false;
  const param = () => ({setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}});
  const ctx = {state: 'suspended', currentTime: 10, destination: {},
    resume() {resumes++; if (options.resume) return options.resume(ctx); ctx.state = 'running'; return Promise.resolve();},
    createOscillator() {const node = {frequency: param(), connect() {}, disconnect() {}, start() {node.started = true;}, stop(at) {node.stopAt = at; if (at === undefined) node.stopped = true;}}; nodes.push(node); return node;},
    createGain() {return {gain: param(), connect() {}, disconnect() {}};},
    close() {ctx.state = 'closed'; return Promise.resolve();}};
  const audio = createUiAudio({read: k => stored.get(k), write(k,v) {if (options.quota) throw Error('quota'); stored.set(k,v);}, visible: () => !hidden,
    createContext() {created++; if (options.contextError) throw Error('device unavailable'); return options.unsupported ? null : ctx;}});
  return {audio, stored, nodes, ctx, get created() {return created;}, get resumes() {return resumes;}, hide(value = true) {hidden = value; audio.stop();}};
}
test('sound is opt-in; reads, invalid preferences and synthetic events never create a context', async () => {
  for (const raw of [null, 'invalid', '{}', '{"version":2,"enabled":true}', '{"version":1,"enabled":"true"}']) {
    assert.deepEqual(audioPreferences(raw), {version:1,enabled:false});
    const r = rig(raw); assert.equal(await r.audio.gesture(click()), false); assert.equal(r.created,0);
  }
  const r = rig('{"version":1,"enabled":true}');
  assert.equal(r.created,0);
  assert.equal(await r.audio.gesture({type:'click',isTrusted:false}), false);
  assert.equal(await r.audio.setEnabled(true, {type:'click',isTrusted:false}),false);
  assert.equal(r.created,0);
  assert.equal(await r.audio.gesture(click()),true); assert.equal(r.created,1);
});
test('trusted opt-in persists only the UI preference and one event cannot sound twice', async () => {
  const r = rig(), event = click(); assert.equal(await r.audio.setEnabled(true,event),true);
  assert.equal(r.stored.get(AUDIO_PREF_KEY),' {"version":1,"enabled":true}'.trim());
  assert.equal(await r.audio.gesture(event),false); assert.equal(r.nodes.length,1);
  assert.deepEqual([...r.stored.keys()],[AUDIO_PREF_KEY]);
  assert.equal(await r.audio.setEnabled(false),true); assert.equal(r.nodes[0].stopped,true);
  assert.equal(await r.audio.gesture(click()),false); assert.equal(r.audio.view().activeVoices,0);
});
test('mute and hidden-page transitions cancel a pending unlock without delayed playback', async () => {
  for (const mode of ['mute','hide','dispose']) {
    let resolve; const r = rig(null,{resume:ctx=>new Promise(done=>{resolve=()=>{ctx.state='running';done();};})});
    const pending = r.audio.setEnabled(true,click());
    if(mode==='mute') await r.audio.setEnabled(false); else if(mode==='hide')r.hide(); else r.audio.dispose();
    resolve(); assert.equal(await pending,false); assert.equal(r.nodes.length,0);
  }
});
test('four short voices are bounded, ended voices are released, unknown tokens are silent', async () => {
  const r = rig(); await r.audio.setEnabled(true,click());
  for(let i=0;i<8;i++)await r.audio.gesture(click(),'navigate');
  assert.equal(r.nodes.length,4); assert.equal(r.audio.view().activeVoices,4);
  r.nodes[0].onended(); assert.equal(r.audio.view().activeVoices,3);
  assert.equal(await r.audio.gesture(click(),'unknown'),false);
  assert.equal(await r.audio.gesture(click()),true); assert.equal(r.nodes.length,5);
  for(const cue of Object.values(SOUND_TOKENS)){assert.ok(cue.seconds<=.12); assert.ok(cue.gain<=.035);}
});
test('device refusal, absent API and preference quota failure remain presentation-only', async () => {
  for(const options of [{contextError:true},{unsupported:true},{resume:()=>Promise.reject(Error('denied'))}]){
    const r=rig(null,options); assert.equal(await r.audio.setEnabled(true,click()),false); assert.equal(r.audio.view().unavailable,true);
    assert.equal(await r.audio.setEnabled(false),true); assert.equal(r.audio.view().enabled,false);
  }
  const r=rig(null,{quota:true}); await r.audio.setEnabled(true,click()); assert.equal(r.audio.view().persistenceFailed,true);
  await r.audio.setEnabled(false); assert.equal(r.audio.view().activeVoices,0); assert.match(audioSettings(r.audio.view()),/phiên này/);
});
test('UI sound on/off retains identical seeded game progression and render is pure', async () => {
  const start=1796967600000, c=createCharacter({name:'QA audio',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'ui-audio-parity'},start);
  const a=structuredClone(c),b=structuredClone(c),r=rig(); await r.audio.setEnabled(true,click());
  for(let i=1;i<=4;i++){advance(a,start+i*1000);await r.audio.gesture(click());advance(b,start+i*1000);}
  assert.deepEqual(a,b); const before=JSON.stringify(a); audioSettings(r.audio.view()); assert.equal(JSON.stringify(a),before);
  r.audio.dispose(); assert.equal(await r.audio.gesture(click()),false);
});
