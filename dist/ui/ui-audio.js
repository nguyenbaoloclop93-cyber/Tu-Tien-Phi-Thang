import {ico} from './icons.js';
import {COMBAT_AUDIO_TOKENS,COMBAT_AUDIO_PREVIEW} from './combat-audio-tokens.js';

// Original procedural UI earcons. No recording, sample, network or game RNG.
export const UI_AUDIO_PREF_KEY='audio-v1';
export const R19_UI_AUDIO_PREF_KEY='ui-audio-v1';
export const UI_AUDIO_MAX_VOICES=4;
export const UI_AUDIO_MASTER_GAIN=.035;
export const UI_AUDIO_TOKENS=Object.freeze({
 navigation:Object.freeze({wave:'sine',from:660,to:880,duration:.085,attack:.006}),
 control:Object.freeze({wave:'triangle',from:440,to:520,duration:.055,attack:.004}),
 preview:Object.freeze({wave:'sine',from:523.25,to:783.99,duration:.12,attack:.008})
});
const MAX_RAW_LENGTH=2048;
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const quiet=fn=>{try{return fn();}catch{return undefined;}};

export function decodeUiAudioPreference(raw){
 if(raw===null||raw===undefined||raw==='')return {enabled:false,readOnly:false,reason:''};
 if(typeof raw!=='string'||raw.length>MAX_RAW_LENGTH)return {enabled:false,readOnly:true,reason:'unreadable'};
 let value;try{value=JSON.parse(raw);}catch{return {enabled:false,readOnly:true,reason:'unreadable'};}
 if(!value||typeof value!=='object'||Array.isArray(value))return {enabled:false,readOnly:true,reason:'unreadable'};
 if(Number.isInteger(value.version)&&value.version>1)return {enabled:false,readOnly:true,reason:'future'};
 if(value.version!==1||typeof value.enabled!=='boolean'||Object.keys(value).some(key=>key!=='version'&&key!=='enabled'))return {enabled:false,readOnly:true,reason:'unreadable'};
 return {enabled:value.enabled,readOnly:false,reason:''};
}

function browserContext(){
 const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
 return typeof Context==='function'?new Context({latencyHint:'interactive'}):null;
}

export function createUiAudio({read=()=>null,write=()=>{},readCombat=()=>null,writeCombat=()=>{},createContext=browserContext,isVisible=()=>globalThis.document?.hidden!==true,isAllowed=()=>true,onChange=()=>{}}={}){
 const voices=new Set(),seen=new WeakSet();
 const pendingChannels=new Set();
 let context=null,master=null,generation=0,pendingResume=false,disposed=false,combatEpoch=0;
 const readPolicy=reader=>{try{return decodeUiAudioPreference(reader());}catch{return {enabled:false,readOnly:true,reason:'storage'};}};
 const channel=(reader,writer)=>{const policy=readPolicy(reader);return {read:reader,write:writer,policy,enabled:policy.enabled,phase:policy.enabled?'gesture':'muted',armed:false,forcedMute:false};};
 const channels={ui:channel(read,write),combat:channel(readCombat,writeCombat)};
 function message({policy,enabled,phase},kind){
  if(policy.readOnly)return policy.reason==='future'?'Tùy chọn âm thanh thuộc phiên bản mới hơn. Dữ liệu được giữ nguyên.':policy.reason==='storage'?'Chưa đọc được tùy chọn âm thanh. Âm thanh đang tắt.':'Không đọc được tùy chọn âm thanh. Dữ liệu được giữ nguyên.';
  if(phase==='storage-error')return 'Chưa lưu được lựa chọn. Âm thanh đã tắt trong phiên này.';
  if(phase==='unavailable')return 'Trình duyệt chưa hỗ trợ âm thanh.';
  if(phase==='audio-error')return 'Chưa mở được âm thanh. Có thể thử lại bằng nút Nghe thử.';
  if(!enabled)return 'Đang tắt.';
  if(phase==='ready')return kind==='combat'?'Đã bật âm báo cho các diễn biến mới khi đang xem trận.':'Đã bật âm báo khi chọn mục hoặc nhấn nút.';
  if(phase==='starting')return 'Đang mở âm thanh. Không phát lại các thao tác trước.';
  return 'Đã bật. Nhấn Nghe thử hoặc chọn một mục để nghe âm báo.';
 }
 function view(kind){const c=channels[kind];return {enabled:c.enabled,readOnly:c.policy.readOnly,phase:c.phase,message:message(c,kind)};}
 function snapshot(){return Object.freeze({...view('ui'),activeVoices:voices.size,combat:Object.freeze({...view('combat'),ready:combatReady(),epoch:combatEpoch,activeVoices:[...voices].filter(v=>v.channel==='combat').length})});}
 function changed(){quiet(()=>onChange(snapshot()));}
 function retire(voice,stop=false){
  if(!voices.delete(voice))return;
  voice.oscillator.onended=null;
  if(stop)quiet(()=>voice.oscillator.stop());
  quiet(()=>voice.oscillator.disconnect());quiet(()=>voice.gain.disconnect());
 }
 function releaseContext(){
  generation++;combatEpoch++;pendingResume=false;pendingChannels.clear();
  for(const c of Object.values(channels))c.armed=false;
  for(const voice of [...voices])retire(voice,true);
  const previous=context,previousMaster=master;context=null;master=null;
  if(previous){quiet(()=>{previous.onstatechange=null;});quiet(()=>previousMaster?.disconnect());quiet(()=>Promise.resolve(previous.close()).catch(()=>{}));}
 }
 function stop(){releaseContext();for(const c of Object.values(channels))c.phase=c.enabled?'gesture':'muted';changed();}
 function stopCombat(){for(const voice of [...voices])if(voice.channel==='combat')retire(voice,true);}
 function fail(){releaseContext();for(const c of Object.values(channels))c.phase='audio-error';changed();}
 function disarm(kind){
  const c=channels[kind];c.armed=false;pendingChannels.delete(kind);if(kind==='combat')combatEpoch++;
  for(const voice of [...voices])if(voice.channel===kind)retire(voice,true);
  if(!Object.values(channels).some(value=>value.enabled))releaseContext();
 }
 function persist(kind,next){
  const c=channels[kind];
  // Re-read immediately before a synchronous write so newer/future settings
  // discovered since the last render cannot be overwritten by a stale button.
  c.policy=readPolicy(c.read);
  if(c.policy.readOnly){c.enabled=false;disarm(kind);changed();return false;}
  const encoded=JSON.stringify({version:1,enabled:next});
  try{
   c.write(encoded);
   if(c.read()!==encoded)throw Error('Preference write was not confirmed.');
  }catch{
   c.enabled=false;c.forcedMute=true;disarm(kind);c.phase='storage-error';changed();return false;
  }
  c.policy={enabled:next,readOnly:false,reason:''};c.enabled=next;c.forcedMute=false;c.phase=next?'gesture':'muted';
  disarm(kind);changed();return true;
 }
 function arm(kind){
  const c=channels[kind];
  if(disposed||!c.enabled||c.policy.readOnly||!isVisible()||!isAllowed())return false;
  const enable=key=>{const value=channels[key];if(key==='combat'&&!value.armed)combatEpoch++;value.armed=true;value.phase='ready';};
  try{
   if(context?.state==='closed')releaseContext();
   if(!context){
    context=createContext();
    if(!context){c.phase='unavailable';changed();return false;}
    master=context.createGain();master.gain.value=UI_AUDIO_MASTER_GAIN;master.connect(context.destination);
    const current=context;
    current.onstatechange=()=>{
     if(context!==current||current.state==='running')return;
     combatEpoch++;for(const value of Object.values(channels)){value.armed=false;value.phase=value.enabled?'gesture':'muted';}
     for(const voice of [...voices])retire(voice,true);
     changed();
    };
   }
   if(context.state==='running'){enable(kind);changed();return true;}
   pendingChannels.add(kind);c.phase='starting';
   if(pendingResume){changed();return false;}
   const current=context,stamp=generation;
   pendingResume=true;changed();
   // This call occurs in the trusted click stack. No sound is queued while
   // resume is pending; completing it only makes the next click eligible.
   Promise.resolve(current.resume()).then(()=>{
    if(disposed||generation!==stamp||context!==current)return;
    try{
     pendingResume=false;
     if(!isVisible()||!isAllowed()){stop();return;}
     for(const key of pendingChannels){const value=channels[key];if(value.enabled&&!value.policy.readOnly){if(current.state==='running')enable(key);else value.phase='gesture';}}
     pendingChannels.clear();changed();
    }catch{fail();}
   },()=>{if(!disposed&&generation===stamp&&context===current)fail();});
   return false;
  }catch{fail();return false;}
 }
 function combatReady(){const c=channels.combat;return quiet(()=>!disposed&&c.enabled&&c.armed&&!c.policy.readOnly&&context?.state==='running'&&isVisible()&&isAllowed())===true;}
 function play(token,kind='ui',preview=false){
  const c=channels[kind];
  if(!c.armed||!c.enabled||c.policy.readOnly||disposed||context?.state!=='running'||!isVisible()||!isAllowed()||voices.size>=UI_AUDIO_MAX_VOICES)return false;
  const tokens=kind==='ui'?UI_AUDIO_TOKENS:COMBAT_AUDIO_TOKENS;
  const definition=kind==='combat'&&preview?COMBAT_AUDIO_PREVIEW:Object.hasOwn(tokens,token)?tokens[token]:null;if(!definition)return false;
  let oscillator,gain,voice;
  try{
   const time=context.currentTime,end=time+definition.duration;
   oscillator=context.createOscillator();gain=context.createGain();voice={oscillator,gain,channel:kind};voices.add(voice);
   oscillator.type=definition.wave;oscillator.frequency.setValueAtTime(definition.from,time);oscillator.frequency.linearRampToValueAtTime(definition.to,end);
   gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(1,time+definition.attack);gain.gain.linearRampToValueAtTime(0,end);
   oscillator.connect(gain);gain.connect(master);oscillator.onended=()=>retire(voice);
   oscillator.start(time);oscillator.stop(end);return true;
  }catch{
   if(voice)retire(voice,true);else{quiet(()=>oscillator?.disconnect());quiet(()=>gain?.disconnect());}
   fail();return false;
  }
 }
 function handleClick(event){
  try{
   if(disposed||event?.type!=='click'||event.isTrusted!==true||event.defaultPrevented||event.button!==undefined&&event.button!==0||!isVisible()||!isAllowed())return false;
   const target=event.target?.closest?.('[data-ui-audio],[data-combat-audio],[data-nav],[data-act]');
   if(!target||target.disabled||target.getAttribute?.('aria-disabled')==='true')return false;
   const kind=target.dataset.combatAudio?'combat':'ui',command=target.dataset.combatAudio||target.dataset.uiAudio,own=command==='toggle'||command==='preview',c=channels[kind];
   if(command&&!own)return false;
   if(seen.has(event))return own;seen.add(event);
   if(command==='toggle'){
    if(c.enabled)persist(kind,false);
    else if(persist(kind,true)&&arm(kind))play('preview',kind,true);
    return true;
   }
   if(command==='preview'){if(c.enabled&&arm(kind))play('preview',kind,true);return true;}
   if(target.dataset.act==='signout'){stop();return false;}
   // A stored enabled preference is permission, not a gesture. Each channel
   // becomes armed only here (or its own explicit control) in this click stack.
   if(channels.combat.enabled&&!channels.combat.policy.readOnly)arm('combat');
   if(channels.ui.enabled&&!channels.ui.policy.readOnly&&arm('ui'))play(target.dataset.nav?'navigation':'control');
   return false;
  }catch{fail();return false;}
 }
 function syncPreference(){
  if(disposed)return;
  for(const c of Object.values(channels)){c.policy=readPolicy(c.read);c.enabled=c.policy.enabled&&!c.forcedMute;}
  releaseContext();for(const c of Object.values(channels))c.phase=c.enabled?'gesture':'muted';changed();
 }
 function dispose(){if(disposed)return;disposed=true;for(const c of Object.values(channels)){c.enabled=false;c.phase='muted';}releaseContext();changed();}
 return Object.freeze({snapshot,handleClick,stop,syncPreference,dispose,combatReady,stopCombat,playCombat:token=>play(token,'combat')});
}

export function uiAudioPanel(state={}){
 state=state&&typeof state==='object'?state:{};
 const enabled=state.enabled===true,blocked=state.readOnly===true;
 const combat=state.combat||{},combatEnabled=combat.enabled===true,combatBlocked=combat.readOnly===true;
 return '<section class="panel spaced" data-ui-audio-panel><h2>'+ico('volume',20)+' Âm thanh giao diện</h2><p>Âm báo ngắn khi chọn mục hoặc nhấn nút. Mặc định tắt.</p><div class="rowbuttons"><button type="button" class="btn '+(enabled?'secondary':'primary')+'" data-ui-audio="toggle" aria-pressed="'+enabled+'"'+(blocked?' disabled':'')+'>'+ico('volume')+(enabled?'Tắt âm thanh':'Bật âm thanh')+'</button><button type="button" class="btn secondary" data-ui-audio="preview"'+(!enabled||blocked?' disabled':'')+'>Nghe thử</button></div><p class="muted" role="status" data-ui-audio-state="'+esc(state.phase||'muted')+'">'+esc(state.message||'Đang tắt.')+'</p><div data-combat-audio-panel><h3>Âm thanh chiến đấu</h3><p>Âm báo nhẹ cho diễn biến mới khi đang xem trận. Bật riêng và mặc định tắt; không phát lại trận ngoại tuyến.</p><div class="rowbuttons"><button type="button" class="btn '+(combatEnabled?'secondary':'primary')+'" data-combat-audio="toggle" aria-pressed="'+combatEnabled+'"'+(combatBlocked?' disabled':'')+'>'+ico('volume')+(combatEnabled?'Tắt âm chiến đấu':'Bật âm chiến đấu')+'</button><button type="button" class="btn secondary" data-combat-audio="preview"'+(!combatEnabled||combatBlocked?' disabled':'')+'>Nghe thử âm chiến đấu</button></div><p class="muted" role="status" data-combat-audio-state="'+esc(combat.phase||'muted')+'">'+esc(combat.message||'Đang tắt.')+'</p></div></section>';
}
