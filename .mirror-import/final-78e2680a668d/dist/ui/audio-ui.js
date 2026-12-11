// Original, synthesized UI cues. No recordings, external downloads, game state,
// simulation clocks or random numbers are used by this presentation module.
export const AUDIO_PREF_KEY = 'ui-audio-v1';
export const COMBAT_AUDIO_PREF_KEY = 'combat-audio-v1';
export const AUDIO_VOICE_LIMIT = 4;
export const SOUND_TOKENS = Object.freeze({
  click: Object.freeze({wave: 'sine', from: 660, to: 520, seconds: .055, gain: .035}),
  navigate: Object.freeze({wave: 'triangle', from: 523.25, to: 783.99, seconds: .09, gain: .025}),
  enabled: Object.freeze({wave: 'sine', from: 659.25, to: 880, seconds: .12, gain: .035})
});
export const COMBAT_SOUND_TOKENS = Object.freeze({
  strike: Object.freeze({wave: 'triangle', from: 196, to: 98, seconds: .07, gain: .025}),
  skill: Object.freeze({wave: 'sine', from: 440, to: 659.25, seconds: .10, gain: .03}),
  ward: Object.freeze({wave: 'sine', from: 329.63, to: 261.63, seconds: .09, gain: .02}),
  phase: Object.freeze({wave: 'triangle', from: 220, to: 440, seconds: .12, gain: .025})
});
export function audioPreferences(raw) {
  let value;
  try { value = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { value = null; }
  return {version: 1, enabled: value?.version === 1 && value.enabled === true};
}
const trustedGesture = event => event?.isTrusted === true && ['click', 'pointerdown', 'keydown'].includes(event.type);

export function createUiAudio({read = () => null, write = () => {},
  createContext = () => {const Context = globalThis.AudioContext || globalThis.webkitAudioContext; return Context ? new Context() : null;},
  visible = () => globalThis.document?.hidden !== true} = {}) {
  const readPrefs = key => {try {return audioPreferences(read(key));} catch {return audioPreferences(null);}};
  let prefs = readPrefs(AUDIO_PREF_KEY), combatPrefs = readPrefs(COMBAT_AUDIO_PREF_KEY), context = null, disposed = false;
  let unlocked = false, pending = null, lastError = null, persistenceFailed = false, combatPersistenceFailed = false;
  const epochs = {ui: 0, combat: 0};
  const voices = new Set(), gestures = new WeakSet();
  const remove = voice => {voices.delete(voice); try {voice.oscillator.disconnect(); voice.gain.disconnect();} catch {}};
  const stop = channel => {
    const channels = ['ui', 'combat'].includes(channel) ? [channel] : ['ui', 'combat'];
    for (const kind of channels) epochs[kind]++;
    for (const voice of [...voices]) if (channels.includes(voice.channel)) {try {voice.oscillator.stop();} catch {} remove(voice);}
  };
  const enabled = channel => channel === 'ui' ? prefs.enabled : combatPrefs.enabled;
  function persist(channel) {
    const key = channel === 'ui' ? AUDIO_PREF_KEY : COMBAT_AUDIO_PREF_KEY, encoded = JSON.stringify(channel === 'ui' ? prefs : combatPrefs);
    let failed = false;
    try {write(key, encoded); failed = read(key) !== encoded;} catch {failed = true;}
    if (channel === 'ui') persistenceFailed = failed; else combatPersistenceFailed = failed;
  }
  function play(channel, token) {
    const tokens = channel === 'ui' ? SOUND_TOKENS : COMBAT_SOUND_TOKENS;
    if (disposed || !enabled(channel) || !unlocked || !visible() || context?.state !== 'running' || voices.size >= AUDIO_VOICE_LIMIT || !Object.hasOwn(tokens, token)) return false;
    const cue = tokens[token];
    let voice;
    try {
      const oscillator = context.createOscillator(), gain = context.createGain(), at = context.currentTime;
      voice = {oscillator, gain, channel};
      oscillator.type = cue.wave;
      oscillator.frequency.setValueAtTime(cue.from, at);
      oscillator.frequency.exponentialRampToValueAtTime(cue.to, at + cue.seconds);
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(cue.gain, at + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, at + cue.seconds);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.onended = () => remove(voice);
      voices.add(voice);
      oscillator.start(at); oscillator.stop(at + cue.seconds + .01);
      return true;
    } catch {
      if (voice) {try {voice.oscillator.stop();} catch {} remove(voice);}
      lastError = 'unavailable'; return false;
    }
  }
  function unlock(event, channel, token = null) {
    if (disposed || !enabled(channel) || !visible() || !trustedGesture(event) || gestures.has(event)) return Promise.resolve(false);
    gestures.add(event);
    const requestedEpoch = epochs[channel];
    try {
      if (!context || context.state === 'closed') {context = createContext(); unlocked = false;}
      if (!context) {lastError = 'unavailable'; return Promise.resolve(false);}
      // Called synchronously from the trusted user event. Game actions never
      // await this promise and a denied device/context cannot block them.
      if (!pending) {
        const requestedContext = context;
        const resume = Promise.resolve(context.resume()).then(() => {
          unlocked = !disposed && requestedContext === context && context.state === 'running'; lastError = unlocked ? null : 'unavailable';
          return unlocked;
        }).catch(() => {unlocked = false; lastError = 'unavailable'; return false;})
          .finally(() => {if (pending === resume) pending = null;});
        pending = resume;
      }
      return pending.then(ok => ok && !disposed && enabled(channel) && visible() && requestedEpoch === epochs[channel] ? token === null || play(channel, token) : false);
    } catch {unlocked = false; lastError = 'unavailable'; return Promise.resolve(false);}
  }
  function gesture(event, token = 'click') {
    if (!Object.hasOwn(SOUND_TOKENS, token)) return Promise.resolve(false);
    return prefs.enabled ? unlock(event, 'ui', token) : combatPrefs.enabled ? unlock(event, 'combat') : Promise.resolve(false);
  }
  function setEnabled(enabled, event) {
    if (typeof enabled !== 'boolean' || disposed) return Promise.resolve(false);
    if (enabled && !trustedGesture(event)) return Promise.resolve(false);
    prefs = {version: 1, enabled};
    if (!enabled) stop('ui'); else epochs.ui++;
    persist('ui');
    return enabled ? unlock(event, 'ui', 'enabled') : Promise.resolve(true);
  }
  function setCombatEnabled(enabled, event) {
    if (typeof enabled !== 'boolean' || disposed || enabled && !trustedGesture(event)) return Promise.resolve(false);
    combatPrefs = {version: 1, enabled};
    if (!enabled) stop('combat'); else epochs.combat++;
    persist('combat');
    // Enabling unlocks the shared device, without fabricating a combat event.
    return enabled ? unlock(event, 'combat') : Promise.resolve(true);
  }
  function view() {return {enabled: prefs.enabled, combatEnabled: combatPrefs.enabled, activeVoices: voices.size, combatActiveVoices: [...voices].filter(v => v.channel === 'combat').length, combatEpoch: epochs.combat, unlocked: unlocked && context?.state === 'running', unavailable: lastError === 'unavailable', persistenceFailed, combatPersistenceFailed};}
  function dispose() {stop(); disposed = true; unlocked = false; try {context?.close()?.catch?.(() => {});} catch {}}
  return Object.freeze({gesture, setEnabled, setCombatEnabled, playCombat: token => play('combat', token), view, stop, dispose});
}

export function audioSettings(state = {}) {
  return '<div class="settingline"><div><b>Âm thanh giao diện</b><small>Âm báo nhẹ khi chọn màn hình và nút điều khiển.</small></div><input type="checkbox" data-act="uiSound" aria-label="Âm thanh giao diện" ' + (state.enabled ? 'checked' : '') + '></div>' +
    '<div class="settingline"><div><b>Âm thanh chiến đấu</b><small>Âm báo theo hành động trong trận đang xem.</small></div><input type="checkbox" data-act="combatSound" aria-label="Âm thanh chiến đấu" ' + (state.combatEnabled ? 'checked' : '') + '></div>' +
    (state.persistenceFailed || state.combatPersistenceFailed ? '<p role="status" class="muted">Lựa chọn âm thanh hiện chỉ áp dụng trong phiên này vì chưa lưu được cài đặt.</p>' : '') +
    (state.unavailable ? '<p role="status" class="muted">Trình duyệt chưa phát được âm thanh. Bạn vẫn có thể tiếp tục chơi.</p>' : '');
}
