import {createCharacter,stats,log} from './engine.js';
import {REALMS,AVATARS,ORIGINS,ROOTS,BODIES,TALENTS,DIFFICULTIES,ITEMS} from './data.js';
import {stageForLevel,cultivationTarget} from './realm-level.js';
import {realmCredit} from './dao-state.js';
import {readSave} from './storage.js';
const first=o=>Object.keys(o)[0];
export function sandboxCharacter(realm=10,level=60,now=Date.now()){
 if(!Number.isInteger(realm)||realm<0||realm>=REALMS.length||!Number.isInteger(level)||level<1||level>60)throw Error('Cảnh giới hoặc cấp không hợp lệ.');
 const c=createCharacter({name:'Sandbox Thiên Đạo',avatar:first(AVATARS),gender:'Nam',origin:first(ORIGINS),root:first(ROOTS),body:first(BODIES),talent:first(TALENTS),difficulty:first(DIFFICULTIES),seed:'sandbox-v1'},now);
 c.stage=stageForLevel(realm,level);c.realmLevel=realm?level:0;
 realmCredit(c);c.stones='1000000000000000000';c.qi=String(cultivationTarget(c));c.training=false;
 for(const key of Object.keys(ITEMS))c.inventory[key]=1000;
 const s=stats(c);c.hp=s.hp;c.journey.mp=s.mana;
 log(c,'system','SANDBOX: nhân vật thử nghiệm, không dùng để đánh giá cân bằng.',now);
 return readSave(c);
}
