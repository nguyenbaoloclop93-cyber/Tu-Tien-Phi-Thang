import {ENEMIES} from '../world.js';
import {MASTER_SKILLS,MASTER_SKILL_BY_ID} from './skill-catalog.js';
import {noteCombatCast} from '../combat-events.js';
import {skillBook,trainedMasterSkill,grantMasterSkillXp} from './skill-state.js';
import {ownerCombatTriggers,ownerTriggerQuote,commitOwnerTrigger,ownerSupportProfile,validOwnerBattleRuntime} from './companion-development.js';
import {petStats,puppetStats} from '../companions.js';
import {areaDamageScale,admitEffect} from './skill-contract.js';
import {actorMasterStats,masterHeal,masterEffectProfile,masterPulse} from './combat-stats.js';
import {statBucket} from './stat-runtime.js';
import {rng} from '../adventure.js';
const types=['pet','puppet','spirit','artifact','formation'];
const adverse=['burn','poison','freeze','stun','weak','break','silence','root'];
const own=(o,k)=>Object.hasOwn(o||{},k);
const ownerName=(a,b)=>a.ownerId||(a===b.p?'character':'enemy');
const resources=s=>({stamina:100+(s.stamina||0),mind:100+(s.spirit||0),blood:100,earth:100,bond:100});
function baseActor(raw,element,ownerId){const s={...raw};for(const key of ['hp','mana','atk','def','speed'])s[key]=Math.max(['mana','def'].includes(key)?0:1,Math.round(s[key]||0));return {s,resources:resources(s),hp:s.hp,mp:s.mana,element,ownerId,fx:{},cd:{},charge:0};}
function managed(c,type,id){return !!(c.dao.masterSkills?.owners?.[type+'/'+id]||c.ownerEquipment?.loadouts?.[type+'/'+id]||c.companions?.master?.[{pet:'pets',puppet:'puppets',spirit:'spirits',artifact:'artifacts',formation:'formations'}[type]]?.[id]);}
export function masterOwnerManaged(c,b,type){return !!b.masterRuntime?.owners?.[type];}
export function beginMasterSkills(c,b,enemies){
 if(b.masterRules!==2)return;
 const descriptors=ownerCombatTriggers(c).filter(d=>managed(c,d.type,d.id));
 const hosts=b.squad?.map(u=>({a:u.actor,id:u.id,slot:u.slot}))||[{a:b.e,id:b.id,slot:0}];
 const needed=c.dao.masterSkills||descriptors.length||hosts.some(u=>enemies[u.id].masterSkillIds)||Object.values(b.p.s.masterStats||{}).some(Boolean);
 if(!needed)return;
 b.masterRuntime={version:1,owners:{},auras:[],pulses:[],summons:[],serial:0,charge:0,stamina:100+(b.p.s.stamina||0),linkReady:0,revived:false,casts:{},effects:0};b.p.ownerId='character';b.p.resources=resources(b.p.s);
 for(const h of hosts){h.a.ownerId='enemy/'+h.id+'/'+h.slot;h.a.resources=resources(h.a.s);for(const id of enemies[h.id].masterSkillIds||[]){const s=MASTER_SKILL_BY_ID[id];if(s?.category==='passive'||s?.category==='talent')for(const fx of s.effects)if(fx.type==='stat'){h.a.s.masterStats??={};h.a.s.masterStats[fx.statId]=(h.a.s.masterStats[fx.statId]||0)+fx.value;}}}
 for(const d of descriptors){
  const common={...b.p.s,hp:Math.round(b.p.s.hp*.4),atk:Math.round(b.p.s.atk*.5),def:Math.round(b.p.s.def*.4),mana:Math.max(30,b.p.s.mana),leech:0,regen:0,masterStats:undefined};
  const raw=d.type==='pet'?petStats(c,d.id):d.type==='puppet'?puppetStats(c,d.id):ownerSupportProfile(c,d.type,d.id,common);
  const s={...common,...raw},actor=baseActor(s,b[d.type]?.element||c.root,d.ownerId);
  b.masterRuntime.owners[d.type]={id:d.id,ownerId:d.ownerId,type:d.type,actor,skillScale:d.skillScale,readyAt:0};
 }
}
function actorByOwner(b,id){if(id==='character')return b.p;return Object.values(b.masterRuntime?.owners||{}).find(x=>x.ownerId===id)?.actor||b.squad?.find(u=>u.actor.ownerId===id)?.actor||(b.e.ownerId===id?b.e:null)||b.masterRuntime?.summons.find(u=>u.actor.ownerId===id)?.actor;}
function allFriends(b){return [b.p,...Object.values(b.masterRuntime?.owners||{}).map(x=>x.actor),...(b.masterRuntime?.summons||[]).filter(x=>x.friendly).map(x=>x.actor)].filter(a=>a.hp>0);}
function allEnemies(b){return [...(b.squad?b.squad.filter(u=>!u.dormant).map(u=>u.actor):[b.e]),...(b.masterRuntime?.summons||[]).filter(x=>!x.friendly).map(x=>x.actor)].filter(a=>a.hp>0);}
const friendly=(b,a)=>a===b.p||!!Object.values(b.masterRuntime?.owners||{}).find(x=>x.actor===a)||!!b.masterRuntime?.summons.find(x=>x.actor===a&&x.friendly);
// Reservations only live during a synchronous cast. They are not save data;
// nested effects see occupied slots before the outer cast pays or spawns.
const summonReservations=new WeakMap();
const requiredSummons=s=>s.effects.filter(e=>e.type==='summon').length;
function canReserveSummons(b,a,count){
 if(!count)return true;
 const rt=b.masterRuntime,isFriend=friendly(b,a),pending=summonReservations.get(b)||{friendly:0,hostile:0,total:0};
 const living=isFriend?allFriends(b).length:(b.squad?b.squad.filter(u=>u.actor.hp>0).length:Number(b.e.hp>0))+rt.summons.filter(u=>!u.friendly&&u.actor.hp>0).length;
 const cap=isFriend?20:Math.min(20,b.capSnapshot??20),side=isFriend?'friendly':'hostile';
 return rt.summons.length+pending.total+count<=8&&living+pending[side]+count<=cap;
}
function reserveSummons(b,a,count){
 if(!count)return null;
 const pending=summonReservations.get(b)||{friendly:0,hostile:0,total:0},side=friendly(b,a)?'friendly':'hostile';
 pending[side]+=count;pending.total+=count;summonReservations.set(b,pending);let remaining=count;
 const releaseOne=()=>{if(!remaining)return false;remaining--;pending[side]--;pending.total--;if(!pending.total)summonReservations.delete(b);return true;};
 return {consume:releaseOne,release:()=>{while(remaining>0)releaseOne();}};
}
function runtimeSkills(c,b,a,enemyDef){
 const id=ownerName(a,b),book=skillBook(c,id),selected=[...(book.loadout.active||[]),...(book.loadout.ultimate||[])];
 if(selected.length)return selected.map(key=>trainedMasterSkill(c,id,key)).filter(Boolean);
 if(a===b.p)return [];
 const summon=b.masterRuntime?.summons.find(s=>s.actor===a);if(summon)return (summon.skillIds||[summon.skillId]).map(id=>MASTER_SKILL_BY_ID[id]);
 enemyDef??=id.startsWith('enemy/')?ENEMIES[id.split('/')[1]]:null;
 if(enemyDef)return (enemyDef.masterSkillIds||[]).map(id=>MASTER_SKILL_BY_ID[id]).filter(s=>s&&!['passive','talent'].includes(s.category));
 const type=id.split('/')[0],realm=Math.max(1,Math.ceil(c.stage/4));
 return MASTER_SKILLS.filter(s=>s.family===type&&s.category==='active'&&s.requiredRealm<=realm).slice(0,2);
}
function targetSnapshot(b,a,skill,dst){
 const isFriend=friendly(b,a),allies=isFriend?allFriends(b):allEnemies(b),foes=isFriend?allEnemies(b):allFriends(b);
 let pool=skill.targeting.side==='ally'?allies:foes;
 if(skill.targeting.selection==='self')pool=[a];
 else if(skill.targeting.side==='ally')pool.sort((x,y)=>x.hp/x.s.hp-y.hp/y.s.hp);
 else if(dst?.hp>0)pool=[dst,...pool.filter(x=>x!==dst)];
 return pool.slice(0,Math.max(1,Math.min(20,skill.targeting.count)));
}
const cost=(a,s)=>s.resourceCost.resource==='energy'?0:Math.max(0,Math.ceil((s.resourceCost.flat||0)+a.s.mana*(s.resourceCost.percent||0)));
function usable(b,a,s,event){
 if(a.hp<=0||a.fx.stun||a.fx.freeze||a.fx.silence||!s||['passive','talent'].includes(s.category)||(a.cd[s.id]||0)>b.elapsed||a.mp<cost(a,s))return false;
 if(s.resourceCost.secondary&&(a.resources?.[s.resourceCost.secondary.resource]||0)<s.resourceCost.secondary.flat)return false;
 if(!canReserveSummons(b,a,requiredSummons(s)))return false;
 if(s.category==='trigger'&&event!==s.trigger||s.category!=='trigger'&&event)return false;
 if(s.category==='ultimate'&&(a===b.p?b.masterRuntime.charge:a.charge||0)<100)return false;
 if(s.category==='link'&&(b.masterRuntime.linkReady>b.elapsed||Object.values(b.masterRuntime.owners).filter(o=>o.actor.hp>0).length<1))return false;
 if(s.aiRules.condition==='lowHP'&&!(friendly(b,a)?allFriends(b):allEnemies(b)).some(x=>x.hp/x.s.hp<.92)&&!s.effects.some(e=>e.type==='shield'&&!a.fx.shield))return false;
 return true;
}
function sourceTag(id){return id==='character'?'skills':id.startsWith('pet/')?'beast':id.startsWith('puppet/')?'puppet':id.startsWith('artifact/')?'artifact':'synergy';}
function emitEffects(c,b,a,skill,targets,hooks,depth=0,pulse=false,reservation=null){
 const isFriend=friendly(b,a),id=ownerName(a,b),scale=areaDamageScale(targets.length),rt=b.masterRuntime;let fired=false;
 for(const effect of skill.effects){
  if(pulse&&!['damage','regeneration','heal'].includes(effect.type))continue;
  if(effect.type==='damage')for(const dst of targets){
   if(dst.hp<=0)continue;
   fired=hooks.strike(b,a,dst,{name:skill.nameVi,mul:effect.coefficient*scale,element:skill.element,path:skill.path,category:skill.category,damageType:effect.damageType},{stage:c.stage,first:1,source:sourceTag(id),friendly:isFriend,targetCount:targets.length,depth,boss:hooks.isBoss?.(dst)},skill.nameVi)||fired;
  }else if(effect.type==='status')for(const dst of targets){
   if(dst.hp<=0)continue;const positive=['power','guard','regen','shield'].includes(effect.status),ep=masterEffectProfile(b,a,dst,effect.status,effect.status==='burn'?a.s.atk*.12:effect.status==='poison'?a.s.atk*.07:effect.coefficient,effect.durationMs||3000);
   if(!positive&&rng(b)<Math.max(0,(dst.s.statusResist||0)+ep.resist-ep.chance))continue;
   fired=hooks.applyFx(b,dst,effect.status,skill.nameVi,(['power','guard'].includes(effect.status)?ep.value:Math.max(1,Math.round(ep.value))),ep.life,b.elapsed)!==false||fired;
  }else if(effect.type==='heal'||effect.type==='regeneration'){
   const healed=skill.targeting.side==='ally'?targets:[a];for(const dst of healed){
    if(effect.type==='heal'){masterHeal(b,a,dst,dst.s.hp*effect.coefficient);fired=true;}
    else {const ep=masterEffectProfile(b,a,dst,'regen',dst.s.hp*effect.coefficient,effect.durationMs||5000);hooks.applyFx(b,dst,'regen',skill.nameVi,Math.max(1,Math.round(ep.value)),ep.life,b.elapsed);fired=true;}
   }
  }else if(effect.type==='shield'){
   for(const dst of skill.targeting.side==='ally'?targets:[a]){const ep=masterEffectProfile(b,a,dst,'shield',dst.s.hp*effect.coefficient,effect.durationMs||5000);hooks.applyFx(b,dst,'shield',skill.nameVi,Math.max(1,Math.round(ep.value)),ep.life,b.elapsed);fired=true;}
  }else if(effect.type==='cleanse'){
   const v=actorMasterStats(b,a);for(const dst of targets){for(const key of adverse.filter(k=>dst.fx[k]).slice(0,(effect.count||1)+Math.floor(statBucket(v,['dispel'],1)*3))){delete dst.fx[key];fired=true;}}
  }else if(effect.type==='domain'){
   const v=actorMasterStats(b,a);rt.auras=rt.auras.filter(x=>!(x.ownerId===id&&x.source===skill.id));
   rt.auras.push({ownerId:id,source:skill.id,statId:effect.statId,value:effect.value,until:b.elapsed+Math.round(effect.durationMs*(1+statBucket(v,['buff_duration'],.5)))});fired=true;
  }else if(effect.type==='summon'){
   if(!reservation?.consume())continue;
   const n=++rt.serial,s={...a.s,hp:Math.max(1,Math.round(a.s.hp*.3)),atk:Math.max(1,Math.round(a.s.atk*effect.coefficient)),def:Math.round(a.s.def*.4),mana:Math.max(20,Math.round(a.s.mana*.4)),masterStats:{...a.s.masterStats}},unit=baseActor(s,skill.element,'summon/'+n);
   const defs=MASTER_SKILLS.filter(s=>s.family==='summon'&&s.element===skill.element);const actives=defs.filter(s=>s.category==='active'),def=actives[(n-1)%Math.max(1,actives.length)]||MASTER_SKILLS.find(s=>s.family==='summon'&&s.category==='active'),trigger=defs.find(s=>s.category==='trigger');
   for(const passive of defs.filter(s=>['passive','talent'].includes(s.category)))for(const fx of passive.effects)if(fx.type==='stat')unit.s.masterStats[fx.statId]=(unit.s.masterStats[fx.statId]||0)+fx.value;
   rt.summons.push({id:'summon/'+n,ownerId:id,friendly:isFriend,actor:unit,skillId:def.id,skillIds:[def.id,...(trigger?[trigger.id]:[])],until:b.elapsed+(effect.durationMs||10000),readyAt:b.elapsed+1000});fired=true;
  }
 }
 return fired;
}
function cast(c,b,a,s,dst,hooks,depth=0){
 const id=ownerName(a,b),targets=targetSnapshot(b,a,s,dst),required=requiredSummons(s);
 if(!targets.length||!canReserveSummons(b,a,required))return false;
 const reservation=reserveSummons(b,a,required);
 try{
 if(!admitEffect(b,'cast|'+id+'|'+s.id,depth))return false;
 a.mp-=cost(a,s);if(s.resourceCost.secondary)a.resources[s.resourceCost.secondary.resource]-=s.resourceCost.secondary.flat;a.cd[s.id]=b.elapsed+s.cooldownMs;
 if(s.category==='ultimate'){if(a===b.p)b.masterRuntime.charge-=100;else a.charge-=100;}
 if(s.category==='link')b.masterRuntime.linkReady=b.elapsed+Math.max(8000,s.cooldownMs);
 const fired=emitEffects(c,b,a,s,targets,hooks,depth,false,reservation);
 if(['domain','sustain'].includes(s.category)){
  const duration=Math.max(...s.effects.map(e=>e.durationMs||0),5000);
  b.masterRuntime.pulses=b.masterRuntime.pulses.filter(p=>!(p.ownerId===id&&p.skillId===s.id));
  b.masterRuntime.pulses.push({ownerId:id,skillId:s.id,until:b.elapsed+duration,nextAt:b.elapsed+1000,kind:s.category});
 }
 b.masterRuntime.casts[s.id]=(b.masterRuntime.casts[s.id]||0)+1;noteCombatCast(b,id,s.id);grantMasterSkillXp(c,id,s.id,2);
 hooks.record(b,s.nameVi+' · '+s.category+'.');return {id:s.id,fired:true,hit:fired};
 }finally{reservation?.release();}
}
export function tryMasterAction(c,b,a,dst,enemyDef,hooks,event=null,depth=0){
 if(b.masterRules!==2||!b.masterRuntime)return null;if(a!==b.p&&!event)a.charge=Math.min(100+(actorMasterStats(b,a).rage_max||0),(a.charge||0)+18);
 const list=runtimeSkills(c,b,a,enemyDef).filter(s=>usable(b,a,s,event)).sort((x,y)=>y.aiRules.priority-x.aiRules.priority);
 if(!list.length)return null;
 return cast(c,b,a,list[0],dst,hooks,depth);
}
export function manualMasterOptions(c,b){
 if(b.masterRules!==2||!b.masterRuntime)return [];
 const a=b.p;
 return runtimeSkills(c,b,a,null).filter(s=>!['passive','talent','trigger'].includes(s.category)).map(s=>({
  key:'master.'+s.id,name:s.nameVi,mana:cost(a,s),ready:usable(b,a,s,null),
  cooldown:Math.max(0,(a.cd[s.id]||0)-b.elapsed)
 }));
}
export function castManualMaster(c,b,key,target,hooks){
 const a=b.p;
 const skill=runtimeSkills(c,b,a,null).find(s=>s.id===key);
 return usable(b,a,skill,null)?cast(c,b,a,skill,target,hooks):null;
}
export function masterAfterHit(c,b,a,dst,hooks,depth=0){
 if(!b.masterRuntime||depth>=4)return;
 if(dst.hp>0)tryMasterAction(c,b,dst,a,null,hooks,'afterHit',depth+1);
}
export function masterOwnerActions(c,b,dst,hooks){
 if(!b.masterRuntime)return;
 const v=actorMasterStats(b,b.p);b.masterRuntime.charge=Math.min(100+(v.rage_max||0),b.masterRuntime.charge+18*(1+statBucket(v,['ultimate_charge','will_charge'],1)));
 for(const row of Object.values(b.masterRuntime.owners)){
  if(row.actor.hp<=0||row.readyAt>b.elapsed||dst.hp<=0)continue;
  const selected=runtimeSkills(c,b,row.actor,null).filter(s=>usable(b,row.actor,s,null)).sort((a,b)=>b.aiRules.priority-a.aiRules.priority)[0];if(!selected)continue;
  const quote=ownerTriggerQuote(c,b,row.type,b.started+'/'+(b.actionCount||0),selected.resourceCost.resource==='energy'?selected.resourceCost:null);if(!quote)continue;
  const out=cast(c,b,row.actor,selected,dst,hooks);
  if(out&&commitOwnerTrigger(c,b,quote))row.readyAt=b.elapsed+1500;
 }
}
export function masterSkillPulse(c,b,hooks){
 const rt=b.masterRuntime;if(!rt)return;
 rt.auras=rt.auras.filter(row=>row.until>b.elapsed);
 for(const row of rt.pulses){
  if(row.until<=b.elapsed||row.nextAt>b.elapsed)continue;
  const a=actorByOwner(b,row.ownerId),s=MASTER_SKILL_BY_ID[row.skillId];if(!a?.hp||!s){row.until=0;continue;}
  row.nextAt+=1000;
  if(row.kind==='sustain'){if(a.mp<1){row.until=0;continue;}a.mp--;}
  if(row.kind==='domain')emitEffects(c,b,a,s,targetSnapshot(b,a,s,b.e),hooks,1,true);
 }
 rt.pulses=rt.pulses.filter(row=>row.until>b.elapsed);
 rt.summons=rt.summons.filter(row=>row.until>b.elapsed&&row.actor.hp>0&&actorByOwner(b,row.ownerId)?.hp>0);
 for(const row of rt.summons){
  if(row.readyAt>b.elapsed)continue;row.readyAt=b.elapsed+2000;
  const s=MASTER_SKILL_BY_ID[row.skillId],targets=targetSnapshot(b,row.actor,s,row.friendly?b.e:b.p);if(targets.length)emitEffects(c,b,row.actor,s,targets,hooks,1);
 }
 for(const row of Object.values(rt.owners)){masterPulse(b,row.actor);row.actor.mp=Math.min(row.actor.s.mana,row.actor.mp+1);row.actor.charge=Math.min(100,(row.actor.charge||0)+10);for(const [id,effect] of Object.entries(row.actor.fx))if(effect.until<=b.elapsed)delete row.actor.fx[id];}
}
export function validMasterSkillBattle(b,c,actorValid){
 const rt=b.masterRuntime;if(rt===undefined)return validOwnerBattleRuntime(b);
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),int=(n,max=100000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max,finite=n=>Number.isFinite(n)&&n>=0&&n<=10000000;
 if(b.masterRules!==2||!obj(rt)||rt.version!==1||!obj(rt.owners)||Object.keys(rt.owners).length>5||!Array.isArray(rt.auras)||rt.auras.length>32||!Array.isArray(rt.pulses)||rt.pulses.length>32||!Array.isArray(rt.summons)||rt.summons.length>8||!int(rt.serial)||!finite(rt.charge)||!finite(rt.stamina)||!int(rt.linkReady)||typeof rt.revived!=='boolean'||!obj(rt.casts)||!Object.entries(rt.casts).every(([id,n])=>own(MASTER_SKILL_BY_ID,id)&&int(n,1000))||!validOwnerBattleRuntime(b))return false;
 for(const [type,o] of Object.entries(rt.owners))if(!types.includes(type)||!obj(o)||o.type!==type||o.ownerId!==type+'/'+o.id||!actorValid(o.actor)||!int(o.readyAt)||!finite(o.skillScale))return false;
 for(const a of rt.auras)if(!obj(a)||typeof a.ownerId!=='string'||!own(MASTER_SKILL_BY_ID,a.source)||!finite(a.value)||!int(a.until)||typeof a.statId!=='string'||!MASTER_SKILL_BY_ID[a.source].effects.some(f=>f.statId===a.statId))return false;
 for(const p of rt.pulses)if(!obj(p)||!actorByOwner(b,p.ownerId)||!own(MASTER_SKILL_BY_ID,p.skillId)||!int(p.until)||!int(p.nextAt)||!['domain','sustain'].includes(p.kind))return false;
 for(const s of rt.summons)if(!obj(s)||!actorValid(s.actor)||!own(MASTER_SKILL_BY_ID,s.skillId)||MASTER_SKILL_BY_ID[s.skillId].family!=='summon'||typeof s.friendly!=='boolean'||!int(s.until)||!int(s.readyAt))return false;
 if((b.squad?.filter(u=>u.actor.hp>0).length||1)+rt.summons.filter(s=>!s.friendly&&s.actor.hp>0).length>20||1+Object.keys(rt.owners).length+rt.summons.filter(s=>s.friendly&&s.actor.hp>0).length>20)return false;
 return true;
}
