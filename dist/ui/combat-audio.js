import {validCombatEvents} from '../game/combat-events.js';
import {AUDIO_VOICE_LIMIT} from './audio-ui.js';

const safely=fn=>{try{return fn();}catch{return undefined;}};
export function combatRootSound(root){
 if(!root?.cues?.length)return null;
 if(root.cues.includes('phase')||root.cues.includes('spawn'))return 'phase';
 if(root.cues.includes('skill'))return 'skill';
 if(root.cues.includes('strike')||root.cues.includes('dot'))return 'strike';
 return root.cues.some(x=>['heal','status','item'].includes(x))?'ward':null;
}
function snapshot(c){
 if(c?.saveVersion!==8||typeof c.id!=='string'||!c.id||c.id.length>100||!Number.isSafeInteger(c.lastAt))return null;
 const sources=new Map();
 // A completion precedes the next active battle. An active-to-completed move
 // retains the same cursor; no counter delta or translated log invents a root.
 for(const record of [c.journey?.lastFight,c.battle]){
  if(!record||typeof record.receipt!=='string'||!record.receipt)continue;
  const journal=record.combatEvents;if(!validCombatEvents(journal,record))return null;
  sources.set(record.receipt,{serial:journal?.serial||0,roots:journal?.roots||[]});
 }
 return {id:c.id,at:c.lastAt,sources};
}

// Observe only the application's committed character. All cursor/queue state is
// ephemeral UI state. A failed or muted playback is consumed, never retried.
export function createCombatAudio({get,audio,context=()=>({}),page=()=>'',doc=globalThis.document}){
 let key=null,marks=new Map(),lastAt=0,epoch=null,audible=false,disposed=false;
 const audioState=()=>audio.view();
 function silence(){if(audioState().combatActiveVoices>0)audio.stop('combat');}
 function baseline(current,eligible=false){
  key=current?.id??null;marks=new Map([...(current?.sources||[])].map(([id,value])=>[id,value.serial]));lastAt=current?.at??0;epoch=audioState().combatEpoch;audible=eligible;
 }
 function reset(){safely(()=>audio.stop('combat'));key=null;marks=new Map();lastAt=0;epoch=null;audible=false;}
 const result=(played=0,observed=0)=>({played,observed,active:audioState().combatActiveVoices});
 function sync({offline=false}={}){
  if(disposed)return {played:0,observed:0,active:0};
  try{
   const current=snapshot(get()),state=audioState(),settings=context();
   const eligible=!!current&&state.combatEnabled&&state.unlocked&&!doc?.hidden&&page()==='combat'&&!settings.paused&&!settings.readonly&&!offline;
   if(!eligible){silence();baseline(current);return result();}
   if(!audible||key!==current.id||epoch!==state.combatEpoch||current.at<lastAt||current.at-lastAt>15000){silence();baseline(current,true);return result();}
   const fresh=[];let gap=false;
   for(const [id,source]of current.sources){
    const previous=marks.get(id)||0;
    if(source.serial<previous||source.serial>previous&&(source.roots[0]?.serial||0)>previous+1){gap=true;continue;}
    for(const root of source.roots)if(root.serial>previous&&root.characterId===current.id){const token=combatRootSound(root);if(token)fresh.push({id:root.id,token});}
   }
   // Mark all committed roots before attempting playback. Voice pressure, mute,
   // missing devices and retained-history gaps can never become an audio queue.
   baseline(current,true);
   if(gap){silence();baseline(current,true);return result();}
   let played=0;const seen=new Set();
   for(const root of fresh.slice(-AUDIO_VOICE_LIMIT))if(!seen.has(root.id)){seen.add(root.id);if(audio.playCombat(root.token))played++;}
   return result(played,fresh.length);
  }catch{reset();return {played:0,observed:0,active:0};}
 }
 const hidden=()=>{if(doc.hidden)reset();};
 safely(()=>doc?.addEventListener?.('visibilitychange',hidden));
 safely(()=>doc?.defaultView?.addEventListener?.('pagehide',reset));
 return Object.freeze({sync,reset,dispose(){reset();disposed=true;safely(()=>doc?.removeEventListener?.('visibilitychange',hidden));safely(()=>doc?.defaultView?.removeEventListener?.('pagehide',reset));}});
}
