// Standalone synthetic QA, imported only by the isolated dashboard route.
// The runtime module and the Web Audio implementation are real. Buttons must
// receive native browser input; script-generated events cannot unlock audio.
const cfg=JSON.parse(document.querySelector('#qa-config').textContent),qaVersion=cfg.qaVersion||'R13';
const start=await(await fetch('/_qa/metadata')).json();
const {createUiAudio,audioSettings,AUDIO_PREF_KEY,COMBAT_AUDIO_PREF_KEY}=await import(cfg.base+'ui/audio-ui.js');
const status=document.querySelector('#status'),holder=document.querySelector('#settings');
const key='ttpt-'+qaVersion.toLowerCase()+'-audio-qa:'+cfg.runId,events=[];
let contexts=0,oscillators=0,started=0,navigation=false,enabled=false;
const read=prefKey=>localStorage.getItem(key+':'+prefKey),write=(prefKey,value)=>localStorage.setItem(key+':'+prefKey,value);
for(const prefKey of [AUDIO_PREF_KEY,COMBAT_AUDIO_PREF_KEY])localStorage.removeItem(key+':'+prefKey);
const mixer=createUiAudio({read,write,createContext(){
 contexts++;const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return null;const context=new Context(),original=context.createOscillator.bind(context);
 context.createOscillator=()=>{oscillators++;const oscillator=original(),play=oscillator.start.bind(oscillator);oscillator.start=(...args)=>{started++;return play(...args);};return oscillator;};
 return context;
}});
const draw=()=>{holder.innerHTML=audioSettings(mixer.view());document.querySelector('#view').textContent=JSON.stringify({state:mixer.view(),contexts,oscillators,started,events},null,2);};
const assert=(condition,message)=>{if(!condition)throw Error(message);};
assert(!mixer.view().enabled&&!mixer.view().combatEnabled&&contexts===0,'Fresh settings must be silent');
assert(await mixer.setEnabled(true,new MouseEvent('click'))===false,'Synthetic click enabled audio');
assert(contexts===0&&!mixer.view().enabled,'Synthetic event created context');
events.push({step:'default-off-and-synthetic-refusal',contexts,passed:true});draw();
status.textContent='Ready — enable, navigate, then mute with real browser clicks.';
holder.addEventListener('click',async event=>{
 const checkbox=event.target.closest('[data-act="uiSound"]');if(!checkbox)return;
 try{
  const next=checkbox.checked,result=await mixer.setEnabled(next,event),state=mixer.view();
  assert(event.isTrusted,'Untrusted QA interaction');
  assert(!state.combatEnabled&&read(COMBAT_AUDIO_PREF_KEY)===null,'UI toggle changed the independent combat preference');
  if(next){assert(result&&state.enabled&&state.unlocked&&contexts===1&&started>=1,'Native AudioContext did not play the enabled cue');enabled=true;
   const previous=contexts,reopened=createUiAudio({read,write,createContext(){contexts++;throw Error('Reopened preferences must stay silent');}});assert(reopened.view().enabled&&!reopened.view().combatEnabled&&contexts===previous,'Stored UI opt-in autoplayed or enabled combat');reopened.dispose();
  }else{assert(result&&!state.enabled&&state.activeVoices===0,'Mute retained active voices');assert(!state.persistenceFailed,'Mute preference was not saved');const reopened=createUiAudio({read,write});assert(!reopened.view().enabled,'Saved preference replayed audio after mute');reopened.dispose();}
  events.push({step:next?'trusted-enable':'trusted-mute',isTrusted:event.isTrusted,eventType:event.type,result,state,contexts,oscillators,started});draw();
  if(!next&&enabled&&navigation){
   const end=await(await fetch('/_qa/metadata')).json(),same=start.gitHead===end.gitHead&&start.source.sha256===end.source.sha256&&start.audioHarnessSHA256===end.audioHarnessSHA256&&start.harnessSHA256===end.harnessSHA256&&start.nativeAudioProbeSHA256===end.nativeAudioProbeSHA256;
   assert(same,'Source changed during audio QA');
   const report={kind:'SITE_'+qaVersion+'_TRUSTED_BROWSER_AUDIO_QA',status:'PASS',syntheticOnly:true,runId:cfg.runId,runtimePrefix:cfg.base,sourceStart:start,sourceEnd:end,events,userAgent:navigator.userAgent,realWebAudioAPI:true,actualTrustedClicks:true,preferenceStorage:'isolated synthetic localStorage prefix, distinct UI and combat preference keys',independentCombatPreferenceUnchanged:true,playerSaveAccess:false,limitations:['API start calls and context state verified; acoustic output was not heard or measured.','The rendered audio settings and exact runtime module were tested in an isolated page; this does not certify combat event audio.']};
   const response=await fetch('/_qa/audio-result',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(report)}),ack=await response.json().catch(()=>({}));assert(response.ok&&ack.saved===true,'UI audio report was not accepted');status.textContent='PASS — trusted enable, navigation, and mute saved.';
  }else status.textContent=next?'Enabled — click Navigate, then turn the checkbox off.':'Muted — no active voices.';
 }catch(error){status.textContent='FAIL — '+error.message;draw();}
});
document.querySelector('#navigate').addEventListener('click',async event=>{
 try{assert(enabled&&mixer.view().enabled,'Enable audio first');const previous=started,played=await mixer.gesture(event,'navigate'),duplicate=await mixer.gesture(event,'navigate');assert(event.isTrusted&&played&&!duplicate&&started===previous+1,'Navigation duplicated or did not start');navigation=true;events.push({step:'trusted-navigation',isTrusted:event.isTrusted,played,duplicate,started});status.textContent='Navigation played once — turn the checkbox off to finish.';draw();}
 catch(error){status.textContent='FAIL — '+error.message;}
});
window.addEventListener('pagehide',()=>mixer.dispose());
