// Original, synthesized UI cues. No recordings, external downloads, game state,
// simulation clocks or random numbers are used by this presentation module.
export const AUDIO_PREF_KEY = 'ui-audio-v1';
export const SOUND_TOKENS = Object.freeze({
  click: Object.freeze({wave: 'sine', from: 660, to: 520, seconds: .055, gain: .035}),
  navigate: Object.freeze({wave: 'triangle', from: 523.25, to: 783.99, seconds: .09, gain: .025}),
  enabled: Object.freeze({wave: 'sine', from: 659.25, to: 880, seconds: .12, gain: .035})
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
  let prefs = audioPreferences(read(AUDIO_PREF_KEY)), context = null, epoch = 0, disposed = false;
  let unlocked = false, pending = null, lastError = null, persistenceFailed = false;
  const voices = new Set(), gestures = new WeakSet();
  const remove = voice => {voices.delete(voice); try {voice.oscillator.disconnect(); voice.gain.disconnect();} catch {}};
  const stop = () => {
    epoch++;
    for (const voice of [...voices]) {try {voice.oscillator.stop();} catch {} remove(voice);}
  };
  function persist() {
    const encoded = JSON.stringify(prefs);
    try {write(AUDIO_PREF_KEY, encoded); persistenceFailed = read(AUDIO_PREF_KEY) !== encoded;}
    catch {persistenceFailed = true;}
  }
  function play(token) {
    if (disposed || !prefs.enabled || !unlocked || !visible() || context?.state !== 'running' || voices.size >= 4 || !Object.hasOwn(SOUND_TOKENS, token)) return false;
    const cue = SOUND_TOKENS[token];
    let voice;
    try {
      const oscillator = context.createOscillator(), gain = context.createGain(), at = context.currentTime;
      voice = {oscillator, gain};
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
  function gesture(event, token = 'click') {
    if (disposed || !prefs.enabled || !visible() || !trustedGesture(event) || !Object.hasOwn(SOUND_TOKENS, token) || gestures.has(event)) return Promise.resolve(false);
    gestures.add(event);
    const requestedEpoch = epoch;
    try {
      if (!context || context.state === 'closed') {context = createContext(); unlocked = false;}
      if (!context) {lastError = 'unavailable'; return Promise.resolve(false);}
      // Called synchronously from the trusted user event. Game actions never
      // await this promise and a denied device/context cannot block them.
      if (!pending) {
        pending = Promise.resolve(context.resume()).then(() => {
          unlocked = context.state === 'running'; lastError = unlocked ? null : 'unavailable';
          return unlocked;
        }).catch(() => {unlocked = false; lastError = 'unavailable'; return false;})
          .finally(() => {pending = null;});
      }
      return pending.then(ok => ok && requestedEpoch === epoch ? play(token) : false);
    } catch {unlocked = false; lastError = 'unavailable'; return Promise.resolve(false);}
  }
  function setEnabled(enabled, event) {
    if (typeof enabled !== 'boolean' || disposed) return Promise.resolve(false);
    if (enabled && !trustedGesture(event)) return Promise.resolve(false);
    prefs = {version: 1, enabled};
    if (!enabled) stop();
    persist();
    return enabled ? gesture(event, 'enabled') : Promise.resolve(true);
  }
  function view() {return {enabled: prefs.enabled, activeVoices: voices.size, unlocked, unavailable: lastError === 'unavailable', persistenceFailed};}
  function dispose() {stop(); disposed = true; unlocked = false; try {context?.close()?.catch?.(() => {});} catch {}}
  return Object.freeze({gesture, setEnabled, view, stop, dispose});
}

export function audioSettings(state = {}) {
  return '<div class="settingline"><div><b>Âm thanh giao diện</b><small>Âm báo nhẹ khi chọn màn hình và nút điều khiển.</small></div><input type="checkbox" data-act="uiSound" aria-label="Âm thanh giao diện" ' + (state.enabled ? 'checked' : '') + '></div>' +
    (state.persistenceFailed ? '<p role="status" class="muted">Lựa chọn âm thanh hiện chỉ áp dụng trong phiên này vì chưa lưu được cài đặt.</p>' : '') +
    (state.unavailable ? '<p role="status" class="muted">Trình duyệt chưa phát được âm thanh. Bạn vẫn có thể tiếp tục chơi.</p>' : '');
}
