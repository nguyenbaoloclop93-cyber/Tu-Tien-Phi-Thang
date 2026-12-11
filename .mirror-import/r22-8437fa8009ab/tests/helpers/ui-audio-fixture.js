import {createCharacter} from '../../dist/game/engine.js';
import {readSave} from '../../dist/game/storage.js';
import {startBattle} from '../../dist/game/combat.js';

export const UI_AUDIO_TIME=Date.UTC(2026,11,11,4);
export const UI_AUDIO_CASES=['guest','fresh','legacy','battle','readonly'];
export function uiAudioFixture(kind='fresh'){
 const ctx={light:false,motion:false,performance:'balanced',offline:'Không có tiến trình ngoại tuyến.',install:null,readonly:kind==='readonly',writerStatus:null};
 if(kind==='guest')return {c:null,ctx};
 const c=createCharacter({name:'Âm Ngọc QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'ui-audio-'+kind},UI_AUDIO_TIME);
 c.id='qa-ui-audio-'+kind;c.extensionForFuture={keep:['audio-presentation',8,3]};
 if(kind==='legacy'){delete c.missions.story;delete c.missions.campaign;}
 if(kind==='battle')startBattle(c,'wolf',UI_AUDIO_TIME);
 return {c:readSave(c),ctx};
}
