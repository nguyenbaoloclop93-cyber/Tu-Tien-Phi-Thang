import {SKILLS} from '../adventure.js';
import {ARTS} from '../arts.js';
export const ROOT_EFFECT_LIMIT=32;
export const ROOT_DEPTH_LIMIT=4;
export function beginEffectRoot(b){b.effectRoot={count:0,seen:[]};return b.effectRoot}
export function admitEffect(b,key,depth=0){
 const root=b.effectRoot||beginEffectRoot(b);
 if(!Number.isSafeInteger(depth)||depth<0||depth>ROOT_DEPTH_LIMIT||root.count>=ROOT_EFFECT_LIMIT||root.seen.includes(key))return false;
 root.count++;root.seen.push(key);return true;
}
const boundedRate=(stats,key,cap)=>Number.isFinite(stats?.[key])?Math.max(0,Math.min(cap,stats[key])):0;
// Quotes are shared by selection and payment. Mana stays integral; a discount
// never turns a paid skill into a free action. Existing snapshots are unchanged.
export function skillManaCost(skill,stats,masterRules=false){
 const discount=masterRules?boundedRate(stats,'mana_cost',.3):0;
 return discount&&skill.mp>0?Math.max(1,Math.ceil(skill.mp*(1-discount))):skill.mp;
}
export function skillCooldown(skill,stats,masterRules=false){
 const reduction=masterRules?boundedRate(stats,'cooldown_reduction',.4):0;
 return reduction?Math.max(1000,Math.ceil(skill.cd*(1-reduction))):skill.cd;
}
export function canUseSkill(actor,skill,clock,masterRules=false){
 return !!(actor?.hp>0&&skill&&Number.isFinite(skill.mp)&&skill.mp>=0&&Number.isFinite(skill.cd)&&skill.cd>=0&&actor.mp>=skillManaCost(skill,actor.s,masterRules)&&(actor.cd?.[skill.id]||0)<=clock);
}
// A target snapshot is taken at cast start. All targets share one pre-mitigation
// budget; damage mitigation and hit/crit rolls still execute per target.
export function areaDamageScale(count){
 if(!Number.isSafeInteger(count)||count<1||count>20)throw Error('Số mục tiêu không hợp lệ.');
 return count**.65/count;
}
export function skillCatalog(skills,arts){
 return Object.freeze([...Object.entries(skills),...Object.entries(arts)].map(([id,s])=>Object.freeze({id,nameVi:s.name,ownerType:'character',target:s.self?'self':'enemy',resource:'mana',resourceCost:s.mp,cooldownMs:s.cd,coefficient:s.mul,mechanism:s.kind||(s.self?'support':s.fx?'status':'attack'),status:'runtime',source:s.kind?'arts':'basic'})));
}
export const SKILL_CATALOG=skillCatalog(SKILLS,ARTS);
