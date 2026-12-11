// Observations of completed combat owners, not a second combat scheduler.
// No pending scope, preference, playback clock or presentation acknowledgement
// is serialized. The surrounding slot transaction commits these with gameplay.
import {BALANCE} from './adventure.js';
import {MASTER_SKILL_BY_ID} from './site-master/skill-catalog.js';

export const COMBAT_EVENT_VERSION=1;
export const COMBAT_EVENT_LIMIT=64;
export const COMBAT_CAST_LIMIT=32;
export const COMBAT_CUES=Object.freeze(['strike','critical','skill','status','heal','dot','item','phase','spawn']);
const scopes=new WeakMap();
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const text=(x,max)=>typeof x==='string'&&x.length>0&&x.length<=max;
const rootId=(characterId,battleId,kind,ordinal)=>JSON.stringify([characterId,battleId,kind,ordinal]);
const hostile=actor=>typeof actor==='string'&&/^hostile:(0|[1-9]\d?)$/.test(actor);
const stamp=row=>row.kind+'/'+row.ordinal;

function descriptorValid(row){
 if(!obj(row)||!int(row.at,0,BALANCE.timeout))return false;
 if(row.kind==='action')return int(row.ordinal,1,1000)&&(row.actor==='character'||hostile(row.actor));
 if(row.kind==='pulse')return int(row.ordinal,1,BALANCE.timeout)&&row.ordinal===row.at&&row.at%BALANCE.pulse===0&&row.actor==='field';
 if(row.kind==='item')return int(row.ordinal,1,1000)&&row.actor==='character';
 return ['phase','spawn'].includes(row.kind)&&int(row.ordinal,row.kind==='spawn'?1:0,99)&&row.actor==='hostile:'+row.ordinal;
}
function castValid(cast){return obj(cast)&&text(cast.ownerId,180)&&text(cast.skillId,100)&&Object.hasOwn(MASTER_SKILL_BY_ID,cast.skillId);}
export function validCombatEvents(value,record){
 if(value===undefined)return true;
 if(!obj(value)||!obj(record)||!int(record.elapsed,0,BALANCE.timeout)||value.version!==COMBAT_EVENT_VERSION||!text(value.battleId,200)||value.battleId!==record.receipt||!int(value.serial,1)||!int(value.sourcePills,0,1000)||!Array.isArray(value.roots)||value.roots.length!==Math.min(value.serial,COMBAT_EVENT_LIMIT))return false;
 // Master1 completed fights did not retain a pill counter. Keep this bound
 // self-contained; an older reader may also have advanced the actual counter
 // while preserving an earlier optional observation unchanged.
 if(record.pills!==undefined&&(!int(record.pills,0,1000)||value.sourcePills>record.pills))return false;
 if(record.squad!==undefined&&!Array.isArray(record.squad)||record.enemies!==undefined&&!Array.isArray(record.enemies))return false;
 const seen=new Set(),ordinals={};let at=0;
 for(let i=0;i<value.roots.length;i++){
  const row=value.roots[i];
  if(!descriptorValid(row)||!text(row.characterId,100)||row.id!==rootId(row.characterId,value.battleId,row.kind,row.ordinal)||row.serial!==value.serial-value.roots.length+i+1||row.at<at||row.at>record.elapsed||seen.has(stamp(row)))return false;
  const index=hostile(row.actor)?Number(row.actor.slice(8)):null;
  if(index!==null&&(record.squad?record.squad[index]?.slot!==index:record.enemies?!record.enemies.some(x=>x?.slot===index):index!==0))return false;
  if(row.kind==='action'&&(!int(record.actionCount??record.actions,1)||row.ordinal>(record.actionCount??record.actions))||row.kind==='item'&&row.ordinal>value.sourcePills)return false;
  if(['action','pulse','item'].includes(row.kind)&&row.ordinal<=(ordinals[row.kind]||0))return false;
  if(!Array.isArray(row.cues)||row.cues.length>COMBAT_CUES.length||!row.cues.every(x=>COMBAT_CUES.includes(x))||new Set(row.cues).size!==row.cues.length||!Array.isArray(row.casts)||row.casts.length>COMBAT_CAST_LIMIT||!row.casts.every(castValid)||new Set(row.casts.map(x=>JSON.stringify([x.ownerId,x.skillId]))).size!==row.casts.length||row.casts.length>0&&!row.cues.includes('skill'))return false;
  seen.add(stamp(row));ordinals[row.kind]=row.ordinal;at=row.at;
 }
 return true;
}

export function combatActorId(b,actor){if(actor===b.p)return 'character';if(!b.squad)return actor===b.e?'hostile:0':null;const unit=b.squad.find(u=>u.actor===actor);return unit?'hostile:'+unit.slot:null;}
export function noteCombatCue(b,cue){const scope=scopes.get(b);if(scope&&COMBAT_CUES.includes(cue))scope.cues.add(cue);}
export function noteCombatCast(b,ownerId,skillId){
 const scope=scopes.get(b);if(!scope)return;
 const cast={ownerId,skillId};if(!castValid(cast))return;
 scope.cues.add('skill');
 if(scope.casts.length<COMBAT_CAST_LIMIT&&!scope.casts.some(x=>x.ownerId===ownerId&&x.skillId===skillId))scope.casts.push(cast);
}

export function withCombatRoot(c,b,descriptor,work){
 // Older/preview battles still execute exactly their original owner. A root
 // never depends on audio being enabled or on a page observing the result.
 if(!b?.turnRules||b.model!==2||b.simulation||!text(b.receipt,200)||!text(c.id,100)||scopes.has(b))return work();
 const row={...descriptor,at:b.elapsed};
 if(!descriptorValid(row)||b.combatEvents!==undefined&&(!validCombatEvents(b.combatEvents,b)||b.combatEvents.serial===Number.MAX_SAFE_INTEGER))return work();
 const beforeFight=c.journey.lastFight,scope={cues:new Set(),casts:[]};let result;
 scopes.set(b,scope);
 try{result=work();}catch(error){scopes.delete(b);throw error;}
 scopes.delete(b);
 // A rejected/duplicate settlement must not rewrite an earlier paid fight.
 const finished=c.battle!==b&&c.journey.lastFight!==beforeFight&&c.journey.lastFight?.receipt===b.receipt;
 if(c.battle!==b&&!finished)return result;
 const previous=b.combatEvents||{version:COMBAT_EVENT_VERSION,battleId:b.receipt,serial:0,sourcePills:0,roots:[]};
 if(previous.roots.some(x=>stamp(x)===stamp(row)))return result;
 const serial=previous.serial+1,event={id:rootId(c.id,b.receipt,row.kind,row.ordinal),characterId:c.id,serial,...row,cues:COMBAT_CUES.filter(x=>scope.cues.has(x)),casts:scope.casts};
 b.combatEvents={...previous,serial,sourcePills:b.pills,roots:[...previous.roots,event].slice(-COMBAT_EVENT_LIMIT)};
 if(finished)c.journey.lastFight.combatEvents=b.combatEvents;
 return result;
}
