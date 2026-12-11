import {ENEMIES} from './world.js';
import {GEAR,GOODS} from './items.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS} from './companions.js';
import {log,addQi} from './adventure.js';
import {addStack} from './equipment.js';

const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;

export const CODEX_CATS=Object.freeze({
 enemies:   {id:'enemies',   name:'Yêu Thú & Đối Thủ', icon:'swords',    rewardStones:10,  milestones:[15,50,120,200,241], bonus:{atkMul:.03,crit:.008}},
 gear:      {id:'gear',      name:'Trang Bị & Pháp Bảo',icon:'shield',   rewardStones:14,  milestones:[15,35,65,95,112],  bonus:{hpMul:.03,defMul:.03}},
 goods:     {id:'goods',     name:'Đan Dược & Kỳ Vật',  icon:'lotus',    rewardStones:12,  milestones:[10,25,40,60],      bonus:{rateMul:.04,manaMul:.03}},
 beasts:    {id:'beasts',    name:'Linh Thú Đồ Giám',   icon:'beast',    rewardStones:25,  milestones:[5,15,30,44],       bonus:{hpMul:.04,rateMul:.03}},
 puppets:   {id:'puppets',   name:'Khôi Lỗi Đồ Giám',   icon:'puppet',   rewardStones:35,  milestones:[3,8,12,16],        bonus:{atkMul:.045,pierce:.01}},
 formations:{id:'formations',name:'Trận Pháp Đồ Giám',  icon:'formation',rewardStones:30,  milestones:[3,6,9,12],         bonus:{defMul:.04,resist:.01}},
 artifacts: {id:'artifacts', name:'Pháp Bảo Riêng',     icon:'natal',    rewardStones:45,  milestones:[2,4,6,8],          bonus:{atkMul:.05,rateMul:.04}}
});

export function codexCatalog(cat){
 if(cat==='enemies')return ENEMIES;
 if(cat==='gear')return GEAR;
 if(cat==='goods')return GOODS;
 if(cat==='beasts')return BEAST_SPECIES;
 if(cat==='puppets')return PUPPET_SPECIES;
 if(cat==='formations')return BATTLE_FORMATIONS;
 if(cat==='artifacts')return NATAL_ARTIFACTS;
 return {};
}

export function newCodex(){
 return {seen:{},claimed:{},milestones:{}};
}

export function ensureCodex(c){
 if(!c.codex)c.codex=newCodex();
 return c.codex;
}

export function syncCodex(c){
 const cx=c.codex||newCodex();
 const mark=(cat,id)=>{
  if(!id||!Object.hasOwn(codexCatalog(cat),id))return;
  if(!cx.seen[cat])cx.seen[cat]={};
  cx.seen[cat][id]=true;
 };
 if(c.journey){
  if(c.journey.lastFight?.id)mark('enemies',c.journey.lastFight.id);
  for(const eid of c.journey.lastFight?.enemies||[])mark('enemies',eid.id);
  for(const eid of Object.keys(c.journey.bosses||{}))mark('enemies',eid);
  for(const g of c.journey.gear||[])mark('gear',g.base);
  for(const [gid,at] of Object.entries(c.journey.received||{}))if(at)mark('goods',gid);
 }
 for(const [gid,n] of Object.entries(c.inventory||{}))if(n>0)mark('goods',gid);
 if(c.companions){
  for(const id of Object.keys(c.companions.pets||{}))mark('beasts',id);
  for(const id of Object.keys(c.companions.puppets||{}))mark('puppets',id);
  for(const id of Object.keys(c.companions.formations||{}))mark('formations',id);
  for(const id of Object.keys(c.companions.artifacts||{}))mark('artifacts',id);
 }
 return cx;
}

export function codexSummary(c){
 const cx=c.codex?syncCodex(c):newCodex();
 const cats={};
 let totalSeen=0,totalAll=0,claimableEntries=0;
 for(const [catId,meta] of Object.entries(CODEX_CATS)){
  const dict=codexCatalog(catId);
  const allIds=Object.keys(dict);
  const seenMap=cx.seen?.[catId]||{};
  const claimedMap=cx.claimed?.[catId]||{};
  const seenCount=allIds.filter(id=>seenMap[id]).length;
  const unclaimedCount=allIds.filter(id=>seenMap[id]&&!claimedMap[id]).length;
  totalSeen+=seenCount;totalAll+=allIds.length;claimableEntries+=unclaimedCount;
  const mDone=cx.milestones?.[catId]||{};
  cats[catId]={...meta,seen:seenCount,total:allIds.length,unclaimed:unclaimedCount,milestonesClaimed:mDone};
 }
 return {cats,totalSeen,totalAll,claimableEntries};
}

export function codexBonuses(c){
 const out={hpMul:0,atkMul:0,defMul:0,manaMul:0,rateMul:0,crit:0,pierce:0,resist:0};
 const cx=c.codex;
 if(!cx?.milestones)return out;
 for(const [catId,meta] of Object.entries(CODEX_CATS)){
  const claimed=cx.milestones[catId]||{};
  const steps=Object.values(claimed).filter(Boolean).length;
  if(steps>0){
   for(const [k,v] of Object.entries(meta.bonus))if(k in out)out[k]+=v*steps;
  }
 }
 return out;
}

export function claimCodexEntry(c,cat,id,now=Date.now()){
 if(!Object.hasOwn(CODEX_CATS,cat))throw Error('Mục Đồ Giám không hợp lệ.');
 const cx=ensureCodex(c);
 syncCodex(c);
 if(!cx.seen[cat]?.[id])throw Error('Chưa mở khóa mục này trong Đồ Giám.');
 if(!cx.claimed[cat])cx.claimed[cat]={};
 if(cx.claimed[cat][id])throw Error('Đã nhận thưởng mở khóa mục này.');
 cx.claimed[cat][id]=true;
 const stones=CODEX_CATS[cat].rewardStones;
 c.stones=String(BigInt(c.stones)+BigInt(stones));
 const dict=codexCatalog(cat);
 const msg='Đồ Giám · Mở khóa '+dict[id].name+' (+'+stones+' linh thạch).';
 log(c,'item',msg,now);
 return stones;
}

export function claimAllCodexEntries(c,cat='all',now=Date.now()){
 const cx=ensureCodex(c);
 syncCodex(c);
 const cats=cat==='all'?Object.keys(CODEX_CATS):[cat];
 let stones=0,count=0;
 for(const k of cats){
  if(!CODEX_CATS[k])continue;
  if(!cx.claimed[k])cx.claimed[k]={};
  for(const id of Object.keys(cx.seen[k]||{})){
   if(!cx.claimed[k][id]){
    cx.claimed[k][id]=true;
    stones+=CODEX_CATS[k].rewardStones;
    count++;
   }
  }
 }
 if(!count)throw Error('Không có mục Đồ Giám nào chờ nhận thưởng.');
 c.stones=String(BigInt(c.stones)+BigInt(stones));
 log(c,'item','Đồ Giám · Nhận nhanh '+count+' mục (+'+stones+' linh thạch).',now);
 return {count,stones};
}

export function claimCodexMilestone(c,cat,goal,now=Date.now()){
 const meta=CODEX_CATS[cat];if(!meta||!meta.milestones.includes(goal))throw Error('Mốc Đồ Giám không hợp lệ.');
 const cx=ensureCodex(c);
 syncCodex(c);
 const seenCount=Object.keys(cx.seen[cat]||{}).length;
 if(seenCount<goal)throw Error('Chưa đạt '+goal+' mục mở khóa.');
 if(!cx.milestones[cat])cx.milestones[cat]={};
 if(cx.milestones[cat][goal])throw Error('Đã nhận thưởng mốc này.');
 cx.milestones[cat][goal]=true;
 const stones=meta.rewardStones*Math.max(2,Math.round(goal/4));
 c.stones=String(BigInt(c.stones)+BigInt(stones));
 addStack(c,'mat01',Math.max(2,Math.floor(goal/5)),'Mốc Đồ Giám',now);
 addQi(c,BigInt(stones)*150n);
 const msg='Mốc Đồ Giám '+meta.name+' ('+goal+') · +'+stones+' LT & tăng vĩnh viễn thuộc tính!';
 log(c,'system',msg,now);
 return msg;
}

export function validCodex(cx){
 if(!obj(cx)||!obj(cx.seen)||!obj(cx.claimed)||!obj(cx.milestones))return false;
 for(const [cat,map] of Object.entries(cx.seen)){
  if(!Object.hasOwn(CODEX_CATS,cat)||!obj(map))return false;
  const dict=codexCatalog(cat);
  if(!Object.entries(map).every(([k,v])=>Object.hasOwn(dict,k)&&typeof v==='boolean'))return false;
 }
 for(const [cat,map] of Object.entries(cx.claimed)){
  if(!Object.hasOwn(CODEX_CATS,cat)||!obj(map))return false;
  const dict=codexCatalog(cat);
  if(!Object.entries(map).every(([k,v])=>Object.hasOwn(dict,k)&&typeof v==='boolean'))return false;
 }
 for(const [cat,map] of Object.entries(cx.milestones)){
  if(!Object.hasOwn(CODEX_CATS,cat)||!obj(map))return false;
  if(!Object.entries(map).every(([g,v])=>int(Number(g),1,1000)&&typeof v==='boolean'))return false;
 }
 return true;
}
