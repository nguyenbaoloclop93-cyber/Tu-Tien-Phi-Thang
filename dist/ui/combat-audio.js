import {validCombatEvents} from '../game/combat-events.js';
import {combatAudioCue} from './combat-audio-tokens.js';

// UI freshness policy only. The normal app tick is one second; delayed/bulk
// settlements are baselined instead of turning an old simulation into a burst.
export const COMBAT_AUDIO_LIVE_SPAN_MS=1500;
const SEEN_ROOT_LIMIT=4096;
const quiet=fn=>{try{return fn();}catch{return undefined;}};
function snapshot(c){
 if(c?.saveVersion!==8||typeof c.id!=='string'||!c.id)return null;
 const record=c.battle||c.journey?.lastFight;
 if(!record||record.simulation||typeof record.receipt!=='string'||!record.receipt||c.battle&&record.model!==2)return null;
 if(!Number.isSafeInteger(record.elapsed)||record.elapsed<0||!validCombatEvents(record.combatEvents,record))return null;
 const journal=record.combatEvents;
 return {key:JSON.stringify([c.id,record.receipt]),characterId:c.id,elapsed:record.elapsed,serial:journal?.serial||0,roots:journal?.roots||[]};
}

// Only the app's successful selected-slot settlement calls observe(). A writer
// draft, render, raw-slot read or event producer never calls the audio consumer.
export function createCombatAudioObserver({play=()=>false,ready=()=>false,stop=()=>{}}={}){
 let current=null,epoch=0,disposed=false,seen=new Set();
 function baseline(next){current=next;seen=new Set(next?.roots.map(root=>root.id)||[]);}
 function reset(c){epoch++;baseline(quiet(()=>snapshot(c))||null);quiet(stop);}
 function checkpoint(){return epoch;}
 function observe(c,{checkpoint:stamp,live=false,elapsedMs=Infinity}={}){
  if(disposed)return {emitted:0,reason:'disposed'};
  try{
   const next=snapshot(c),previous=current;
   if(!next){reset();return {emitted:0,reason:'unavailable'};}
   // A restored/stale revision must not lower the high-water mark. Explicit
   // slot/load/import/recovery resets establish a new, silent baseline instead.
   if(previous?.key===next.key&&(next.serial<previous.serial||next.elapsed<previous.elapsed)){
    quiet(stop);return {emitted:0,reason:'stale'};
   }
   current=next;
   if(!previous||previous.key!==next.key){baseline(next);quiet(stop);return {emitted:0,reason:'baseline'};}
   const unheard=new Set(next.roots.filter(root=>!seen.has(root.id)).map(root=>root.id));
   for(const root of next.roots)if(seen.size<SEEN_ROOT_LIMIT)seen.add(root.id);
   if(seen.size>=SEEN_ROOT_LIMIT){quiet(stop);return {emitted:0,reason:'capacity'};}
   if(stamp!==epoch||!live||!ready()){
    quiet(stop);return {emitted:0,reason:'suppressed'};
   }
   if(!Number.isFinite(elapsedMs)||elapsedMs<0||elapsedMs>COMBAT_AUDIO_LIVE_SPAN_MS||next.elapsed-previous.elapsed>COMBAT_AUDIO_LIVE_SPAN_MS){
    quiet(stop);return {emitted:0,reason:'bulk'};
   }
   if(next.serial===previous.serial)return {emitted:0,reason:'unchanged'};
   const pending=next.roots.filter(root=>root.serial>previous.serial);
   const anchor=next.roots.find(root=>root.serial===previous.serial),oldAnchor=previous.roots.at(-1);
   if(pending.length!==next.serial-previous.serial||pending[0]?.serial!==previous.serial+1||oldAnchor&&anchor?.id!==oldAnchor.id){
    quiet(stop);return {emitted:0,reason:'gap'};
   }
   let emitted=0;
   for(const root of pending){
    // Imported histories may retain their original characterId. Such rows are
    // never relabelled or sounded as an event of the selected imported owner.
    if(root.characterId!==next.characterId||!unheard.has(root.id))continue;
    const cue=combatAudioCue(root);
    if(cue&&play(cue)===true)emitted++;
   }
   return {emitted,reason:'live',observed:pending.length};
  }catch{
   // Presentation failure cannot change the result of an already paid commit.
   reset(c);return {emitted:0,reason:'unavailable'};
  }
 }
 return Object.freeze({checkpoint,observe,reset,dispose(){if(disposed)return;reset();disposed=true;}});
}
