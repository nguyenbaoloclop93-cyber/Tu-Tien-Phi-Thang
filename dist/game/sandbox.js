import {createCharacter,stats,log} from './engine.js';
import {REALMS,AVATARS,ORIGINS,ROOTS,BODIES,TALENTS,DIFFICULTIES,ITEMS} from './data.js';
import {stageForLevel,cultivationTarget} from './realm-level.js';
import {realmCredit} from './dao-state.js';
import {readSave} from './storage.js';
import {GOODS,GEAR} from './items.js';
import {makeGear} from './equipment.js';
import {SCROLLS} from './scrolls.js';
import {JOBS,learnJob} from './trades/state.js';
import {RECIPES} from './trades/production.js';
import {BALANCE} from './adventure.js';
const first=o=>Object.keys(o)[0];
export function sandboxCharacter(realm=10,level=60,now=Date.now()){
 if(!Number.isInteger(realm)||realm<0||realm>=REALMS.length||!Number.isInteger(level)||level<1||level>60)throw Error('Cảnh giới hoặc cấp không hợp lệ.');
 const c=createCharacter({name:'Sandbox Thiên Đạo',avatar:first(AVATARS),gender:'Nam',origin:first(ORIGINS),root:first(ROOTS),body:first(BODIES),talent:first(TALENTS),difficulty:first(DIFFICULTIES),seed:'sandbox-v1'},now);
 c.stage=stageForLevel(realm,level);c.realmLevel=realm?level:0;
 realmCredit(c);c.stones='1000000000000000000';c.qi=String(cultivationTarget(c));c.training=false;
 for(const key of new Set([...Object.keys(ITEMS),...Object.keys(GOODS)]))c.inventory[key]=1000;
 c.dao.points=1000;c.dao.insight=100000;
 for(const [id,book] of Object.entries(SCROLLS))if(book.stage<=c.stage)c.dao.library[id]={copies:10,learned:true,level:1,xp:0,favorite:false,locked:false};
 for(const [id,job] of Object.entries(JOBS))if(job[1]<=c.stage){learnJob(c,id);c.trades.jobs[id].xp=6000;c.trades.jobs[id].tool=9;}
 for(const [id,recipe] of Object.entries(RECIPES))if(recipe.stage<=c.stage&&c.trades.jobs[recipe.job])c.trades.learned[id]=true;
 for(const [id,gear] of Object.entries(GEAR))if(gear.stage<=c.stage&&c.journey.gear.length<BALANCE.gearLimit)makeGear(c,id,3,'Sandbox',now);
 const s=stats(c);c.hp=s.hp;c.journey.mp=s.mana;
 log(c,'system','SANDBOX: nhân vật thử nghiệm, không dùng để đánh giá cân bằng.',now);
 return readSave(c);
}
