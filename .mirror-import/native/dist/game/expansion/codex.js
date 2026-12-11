import {expansion,countExpansion,credit} from './state.js';
import {codexCatalog,CODEX_CATEGORIES} from './sources.js';
import {syncQuests,validQuests} from './quests.js';
import {realmOf} from './catalog.js';
import {synergies} from './synergy.js';
import {skillList} from '../adventure.js';
export const CODEX_MILESTONES=[10,25,50,100,200,400,700];
const own=(v,k)=>Object.hasOwn(v,k);
export function syncCollections(c,now=c.lastAt){
 const e=expansion(c),catalog=codexCatalog();
 const seen=key=>{if(own(catalog,key))e.codex.seen[key]=true};
 for(const [id,n] of Object.entries(c.inventory))if(n>0)seen('item:'+id);
 for(const id of Object.keys(c.journey.received||{}))seen('item:'+id);
 for(const g of c.journey.gear){seen('gear:'+g.base);for(const gem of g.gems||[])if(gem)seen('item:'+gem)}
 seen('area:'+c.journey.area);for(const [id,count] of Object.entries(c.journey.visits))if(count>0)seen('area:'+id);
 for(let realm=0;realm<=realmOf(c);realm++)seen('realm:'+realm);
 if(c.battle){seen('monster:'+c.battle.id);for(const unit of c.battle.squad||[])seen('monster:'+unit.id)}
 if(c.journey.lastFight){seen('monster:'+c.journey.lastFight.id);for(const unit of c.journey.lastFight.enemies||[])seen('monster:'+unit.id)}
 for(const id of Object.keys(c.journey.bosses))seen('monster:'+id);
 for(const [id,v] of Object.entries(c.dao.library))if(v.copies>0||v.learned)seen('book:'+id);
 for(const id of c.dao.arts)seen('art:'+id);
 for(const [id,v] of Object.entries(c.dao.artLevels||{}))if(v>0)seen('art:'+id);
 seen('physique:'+c.dao.physique);
 for(const [id,v] of Object.entries(c.dao.gifts))if(v>0)seen('gift:'+id);
 for(const [id,v] of Object.entries(c.dao.channels))if(v>0)seen('meridian:'+id);
 for(const id of Object.keys(c.dao.legacies))seen('inheritance:'+id);
 for(const id of [...Object.keys(c.trades.learned),...Object.keys(c.trades.plans)])seen('recipe:'+id);
 for(const id of Object.keys(c.trades.furnaces||{}))seen('furnace:'+id);
 for(const id of Object.keys(c.trades.fires||{}))seen('flame:'+id);
 for(const id of Object.keys(e.artifacts.owned))seen('artifact:'+id);
 for(const id of Object.keys(e.formations.owned))seen('formation:'+id);
 for(const id of Object.keys(e.companions.beasts))seen('beast:'+id);
 for(const id of Object.keys(e.companions.puppets))seen('puppet:'+id);
 for(const id of skillList(c))seen('skill:'+id);
 for(const synergy of synergies(c))if(synergy.active)seen('synergy:'+synergy.id);
 syncQuests(c,now);return e.codex;
}
export function codexProgress(c,category=null){
 const entries=Object.values(codexCatalog()).filter(x=>!category||x.category===category),data=c.expansion?.codex||{seen:{},research:{}};
 return {total:entries.length,seen:entries.filter(x=>data.seen[x.key]).length,research:entries.reduce((n,x)=>n+(data.research[x.key]||0),0)};
}
export function discoveryReward(){return {stones:2,items:{}}}
export function claimDiscovery(c,key){
 const e=expansion(c);
 if(!own(codexCatalog(),key)||!e.codex.seen[key]||e.codex.claimed.includes(key))throw Error('Mục đồ giám chưa mở hoặc đã nhận thưởng.');
 c.stones=String(BigInt(c.stones)+2n);e.codex.claimed.push(key);return discoveryReward();
}
export function codexMilestoneReward(goal){return {stones:goal,items:{mat01:Math.max(1,Math.floor(goal/25)),spiritEssence:Math.max(1,Math.floor(goal/50))}}}
export function claimCodexMilestone(c,goal){
 const e=expansion(c),id='milestone:'+goal;
 if(!CODEX_MILESTONES.includes(goal)||codexProgress(c).seen<goal||e.codex.claimed.includes(id))throw Error('Mốc sưu tầm chưa đạt hoặc đã nhận.');
 const reward=codexMilestoneReward(goal);
 if(Object.entries(reward.items).some(([id,n])=>(c.inventory[id]||0)+n>999999999))throw Error('Túi vật phẩm đã đầy.');
 c.stones=String(BigInt(c.stones)+BigInt(reward.stones));for(const [item,n] of Object.entries(reward.items))credit(c,item,n);
 e.codex.claimed.push(id);return reward;
}
export function researchInfo(c,key){
 const entry=codexCatalog()[key];if(!entry)throw Error('Mục đồ giám không tồn tại.');
 const level=c.expansion?.codex.research[key]||0,next=level+1;
 return {entry,level,next,stones:3*next,material:next>1?'refineDust':null,count:next>1?next-1:0,
   available:!!c.expansion?.codex.seen[key]&&level<3&&c.stage>=entry.stage};
}
export function researchEntry(c,key){
 const e=expansion(c),q=researchInfo(c,key);
 if(!q.available)throw Error('Cần mở đồ giám, đủ cảnh giới và chưa đạt nghiên cứu III.');
 if(BigInt(c.stones)<BigInt(q.stones)||q.material&&((c.inventory[q.material]||0)<q.count||c.journey.locked[q.material]||c.journey.bagStars?.[q.material]))
  throw Error('Thiếu linh thạch hoặc Tinh Luyện Sa khả dụng.');
 c.stones=String(BigInt(c.stones)-BigInt(q.stones));
 if(q.material)c.inventory[q.material]-=q.count;
 e.codex.research[key]=q.next;countExpansion(c,'research');return q.next;
}
export function codexBonuses(c){
 // Permanent research is capped globally, preventing catalog size from multiplying power.
 const total=Object.values(c.expansion?.codex.research||{}).reduce((n,v)=>n+v,0);
 return {hp:Math.min(.02,total*.0002),rate:Math.min(.02,total*.0002)};
}
export function validCollections(e){
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),catalog=codexCatalog(),d=e.codex;
 if(!obj(d)||!obj(d.seen)||!obj(d.research)||!Array.isArray(d.claimed)||new Set(d.claimed).size!==d.claimed.length)return false;
 if(Object.entries(d.seen).some(([key,v])=>!own(catalog,key)||v!==true))return false;
 if(Object.entries(d.research).some(([key,v])=>!own(catalog,key)||!d.seen[key]||!Number.isSafeInteger(v)||v<1||v>3))return false;
 if(d.claimed.length>Object.keys(catalog).length+CODEX_MILESTONES.length||d.claimed.some(key=>!own(catalog,key)&&!CODEX_MILESTONES.some(n=>key==='milestone:'+n)))return false;
 return validQuests(e.quests);
}
export {CODEX_CATEGORIES};

