// Original procedural earcons for the existing typed observations. These are
// presentation hints, not hit/damage/target/death assertions or sampled music.
export const COMBAT_AUDIO_PREF_KEY='combat-audio-v1';
export const COMBAT_AUDIO_TOKENS=Object.freeze({
 strike:Object.freeze({wave:'triangle',from:260,to:180,duration:.045,attack:.004}),
 critical:Object.freeze({wave:'triangle',from:480,to:720,duration:.075,attack:.006}),
 skill:Object.freeze({wave:'sine',from:390,to:590,duration:.08,attack:.007}),
 status:Object.freeze({wave:'sine',from:340,to:290,duration:.065,attack:.006}),
 heal:Object.freeze({wave:'sine',from:440,to:660,duration:.09,attack:.008}),
 dot:Object.freeze({wave:'triangle',from:190,to:150,duration:.04,attack:.004}),
 item:Object.freeze({wave:'sine',from:560,to:740,duration:.06,attack:.005}),
 phase:Object.freeze({wave:'triangle',from:220,to:330,duration:.10,attack:.008}),
 spawn:Object.freeze({wave:'sine',from:300,to:450,duration:.085,attack:.007})
});
export const COMBAT_AUDIO_PREVIEW=Object.freeze({wave:'triangle',from:330,to:440,duration:.08,attack:.006});
// One neutral cue per completed root, even when several effects were observed.
export const COMBAT_AUDIO_CUE_PRIORITY=Object.freeze(['critical','skill','item','phase','spawn','heal','status','dot','strike']);
export function combatAudioCue(root){
 return Array.isArray(root?.cues)?COMBAT_AUDIO_CUE_PRIORITY.find(cue=>root.cues.includes(cue))||null:null;
}
