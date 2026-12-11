import {statBucket} from './stat-runtime.js';
import {noteCombatCue} from '../combat-events.js';
export const MASTER_STATUSES=Object.freeze({silence:'Câm lặng',root:'Trói chân'});
export const ELEMENT_STAT_KEYS=Object.freeze({kim:'metal',moc:'wood',thuy:'water',hoa:'fire',tho:'earth',loi:'thunder',phong:'wind',bang:'ice',quang:'light',amDark:'dark',yin:'soul',yang:'blood',space:'space',time:'space',chaos:'chaos',poison:'poison'});
const min=(n,cap=.5)=>Math.min(cap,Math.max(0,n||0));
export function actorMasterStats(b,a){
 const base=a.s.masterStats||{},auras=b.masterRuntime?.auras;
 if(!auras?.length)return base;
 const out={...base},owner=a.ownerId||(a===b.p?'character':'enemy');
 for(const row of auras)if(row.ownerId===owner&&row.until>b.elapsed)out[row.statId]=(out[row.statId]||0)+row.value;
 return out;
}
export function masterDamageProfile(b,a,d,skill,cfg={}){
 const av=actorMasterStats(b,a),dv=actorMasterStats(b,d),path=skill?.path||cfg.path||(a===b.p?b.daoCombat?.path:null);
 const type=skill?.damageType||(['soul','yin','amDark'].includes(skill?.element)||path==='soul'?'soul':skill&&(['spell','array','demon'].includes(path)||skill.element&&skill.element!=='kim'||['burn','poison','freeze'].includes(skill.fx))?'magic':'physical');
 const elemental=skill?.fx==='poison'?'poison':path==='demon'?'blood':ELEMENT_STAT_KEYS[skill?.element||a.element]||'metal';
 const aoe=cfg.targetCount>1||cfg.area,ultimate=skill?.category==='ultimate'||skill?.kind==='ultimate',link=skill?.category==='link';
 const offensive=['final_damage',type+'_atk',aoe?'aoe_damage':'single_damage'];if(type==='soul')offensive.push('soul_power');
 if(skill)offensive.push(skill.category==='passive'||skill.category==='trigger'?'passive_power':ultimate?'ultimate_power':link?'link_power':'active_power');
 if(cfg.boss)offensive.push('boss_damage');if(d.hp<=d.s.hp*.25)offensive.push('execute_damage','killing_intent');
 if(cfg.kind)offensive.push(cfg.kind+'_damage');
 if(path==='sword'){offensive.push('sword_qi','sword_skill');if(cfg.kind==='combo')offensive.push('sword_momentum');if(aoe)offensive.push('sword_domain');}
 if(path==='body'){if((a.resources?.stamina??b.masterRuntime?.stamina??0)>=10)offensive.push('heavy_hit');if(a.hp<a.s.hp*.5)offensive.push('blood_burst');}
 if(path==='spell'||type==='magic'){offensive.push('spell_power','spell_amp');if(aoe)offensive.push('spell_domain');}
 if(type==='soul'){if(aoe)offensive.push('soul_domain');}
 if(path==='demon'||skill?.element==='yang')offensive.push('blood_power');
 if(skill?.element==='space'||skill?.element==='time')offensive.push('space_power','space_amp');
 if(['tho','moc','thuy'].includes(skill?.element||a.element))offensive.push('earth_power');
 if(link)offensive.push('team_link','blood_link','world_link','will_link','formation_link','bond_link');
 if(cfg.friendly&&a!==b.p)offensive.push('assist');
 if(a===b.p)offensive.push('vanguard');
 if(b.turns>=3)offensive.push('will_power');if(ultimate)offensive.push('will_burst');
 offensive.push('element_'+elemental+'_amp');
 const defense=[type+'_reduction'];
 if(type==='physical')defense.push('body_resist');if(path==='body')defense.push('body_guard','heavy_resist');
 if(type==='soul')defense.push('soul_resist');
 if(path==='sword')defense.push('sword_resist');
 if(cfg.attackerBoss)defense.push('boss_reduction');
 if(d.hp<=d.s.hp*.25)defense.push('execute_resist');
 
 defense.push('element_'+elemental+'_resist');
 const pierceKey=type==='physical'?'pierce':type+'_pierce',pierceResist=type==='physical'?'pierce_resist':type+'_pierce_resist';
 const pierceBonus=statBucket(av,[type==='physical'?'sword_pierce':pierceKey,'space_pierce'],.75);
 return {type,path,atk:0,def:d.s.def*min(dv[type+'_def']),
  damage:statBucket(av,offensive,.75),reduction:statBucket(dv,defense,.75),
  pierce:Math.max(-.75,pierceBonus-(dv[pierceResist]||0)),
  accuracy:0,dodge:statBucket(dv,['space_dodge'],.55),
  crit:-min(dv.crit_resist,.75),critDamage:path==='sword'?min(av.sword_intent):0,critReduction:min(dv.crit_reduction,.75),
  block:min(dv.block,.6),blockStrength:min(.25+(dv.block_strength||0),.75),
  leech:statBucket(av,[type==='magic'?'magic_leech':type==='physical'?'physical_leech':'unused'],.25),hitHeal:min(dv.hit_heal,.1)};
}
export function masterEffectProfile(b,source,target,id,value,life){
 const av=actorMasterStats(b,source),dv=actorMasterStats(b,target),buff=['regen','shield','power','guard'].includes(id);
 const bonus=statBucket(av,buff?['buff_power',...(id==='shield'?['shield_power','body_aura','soul_shield','world_guard','guardian','team_guard','bond_guard','array_def']:[])]:['debuff_power','sword_pressure','spell_pressure','blood_pressure','soul_pressure','world_pressure',...(id==='silence'?['spell_seal']:[]),...(['burn','poison'].includes(id)?['dot_damage','soul_wound','element_'+(id==='poison'?'poison':'fire')+'_amp']:[])],.5);
 const duration=statBucket(av,buff?['buff_duration',...(id==='shield'?['shield_duration']:[]),'blood_duration','will_duration','bond_duration']:['debuff_duration'],.5);
 const resist=buff?0:statBucket(dv,['status_'+id+'_resist',...(id==='stun'||id==='freeze'?['interrupt_resist','sword_heart','mind_stability','formation_stability','array_stability']:[]),...(id==='silence'?['spell_stability','mind_stability']:[]),...(id==='weak'?['resolve','world_resist','blood_resist','bond_resist']:[]),...(id==='root'?['space_lock_resist','space_stability']:[])],.8);
 return {value:id==='shield'?Math.min(target.s.hp*.5,value*(1+bonus)):value*(1+bonus)*(1-(['burn','poison'].includes(id)?statBucket(dv,['dot_reduction','element_'+(id==='poison'?'poison':'fire')+'_resist'],.75):0)),life:Math.round(life*(1+duration+(['stun','freeze','root','silence'].includes(id)?bonus:0))*(1-resist)),resist,chance:statBucket(av,['status_'+id+'_chance',...(id==='root'?['space_lock']:[])],.5)};
}
export function masterHeal(b,source,target,amount){
 const av=actorMasterStats(b,source),dv=actorMasterStats(b,target),boost=statBucket({...av,heal_received:dv.heal_received||0},['heal_power','heal_received','team_support',...(source!==target?['rear_support','reinforce']:[])],.5);
 const total=Math.max(0,Math.round(amount*(1+boost))),allies=[b.p,...Object.values(b.masterRuntime?.owners||{}).map(o=>o.actor)].filter(a=>a!==target&&a.hp>0&&a.hp<a.s.hp).sort((a,b)=>a.hp/a.s.hp-b.hp/b.s.hp),share=allies.length?Math.min(allies[0].s.hp-allies[0].hp,Math.floor(total*min(av.heal_share,.3))):0;
 if(share)allies[0].hp+=share;
 const applied=Math.min(target.s.hp-target.hp,total-share);target.hp+=applied;if(applied+share>0)noteCombatCue(b,'heal');return applied+share;
}
export function masterActionSpeed(b,a){const v=actorMasterStats(b,a),path=a===b.p?b.daoCombat?.path:null;return a.s.speed*(a.fx.root?.6:1)*(1+statBucket(v,['cast_speed',...(path==='sword'?['sword_speed']:path==='spell'?['spell_speed']:[])],.5));}
export function masterPulse(b,a){
 const v=actorMasterStats(b,a);if(!Object.keys(v).length)return;
 a.mp=Math.min(a.s.mana,a.mp+Math.floor(a.s.mana*min(v.mana_regen,.1)));
 if(a.resources){for(const [key,id] of [['stamina','stamina_regen'],['mind','mind_regen'],['blood','blood_regen'],['earth','earth_regen'],['bond','bond_regen']]){const max=key==='stamina'?100+(a.s.stamina||0):key==='mind'?100+(a.s.spirit||0):100;a.resources[key]=Math.min(max,a.resources[key]+max*min(v[id],.1));}}
 if(b.masterRuntime&&a===b.p){b.masterRuntime.stamina=a.resources?.stamina||0;b.masterRuntime.charge=Math.min(100+(v.rage_max||0),b.masterRuntime.charge+(100+(v.rage_max||0))*min(v.rage_regen,.1));}
}
export function masterDeath(b,a,source){
 if(a.hp>0)return false;const v=actorMasterStats(b,a),rt=b.masterRuntime;
 if(rt&&!rt.revived&&(v.revive_hp||0)>0){rt.revived=true;a.hp=Math.max(1,Math.round(a.s.hp*min(v.revive_hp,.5)));return true;}
 if(source){const sv=actorMasterStats(b,source);masterHeal(b,source,source,source.s.hp*min(sv.kill_heal,.1));source.mp=Math.min(source.s.mana,source.mp+Math.floor(source.s.mana*min(sv.kill_mana,.1)));}
 return false;
}
