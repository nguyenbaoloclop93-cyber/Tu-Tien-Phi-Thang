import {ARTIFACTS,FORMATIONS,SETS,ELEMENTS,ELEMENT_NAMES} from './catalog-core.js';
import {BEASTS,PUPPETS} from './companion-core.js';
import {gearSet,gemInfo} from './gear.js';
import {formationBonus,explorationBonus} from './artifacts.js';
import {expansion,requirePeace,credit,countExpansion,discover} from './state.js';
import {rng} from '../adventure.js';
import {realmOf} from './catalog-core.js';

const elementStat={kim:'atk',moc:'hp',thuy:'mana',hoa:'atk',tho:'def'};
const elementPath={kim:'sword',moc:'beast',thuy:'soul',hoa:'spell',tho:'body'};
const setFor=element=>Object.keys(SETS).find(k=>SETS[k].element===element);
const requirement=(label,met)=>({label,met:!!met});
const proc=(kind,power,element,cooldown=8000)=>({kind,power,element,cooldown});
function context(c){
 const e=c.expansion,a=e?.artifacts,f=e?.formations,p=e?.companions;
 const gear=Object.values(c.journey.equipped).map(id=>c.journey.gear.find(g=>g.uid===id)).filter(Boolean);
 const sets={},gems={};let enhance=0,refine=0;
 for(const g of gear){sets[gearSet(g)]=(sets[gearSet(g)]||0)+1;enhance+=g.plus;refine+=g.refine||0;for(const id of g.gems||[]){const gem=gemInfo(id);if(gem){const element={ruby:'hoa',jade:'moc',sapphire:'thuy',topaz:'tho',diamond:'kim'}[gem.type];gems[element]=(gems[element]||0)+gem.level;}}}
 const artifacts=Object.entries(a?.slots||{}).filter(([,id])=>a?.owned[id]&&ARTIFACTS[id]).map(([role,id])=>({...ARTIFACTS[id],role,state:a.owned[id]}));
 const formations=[f?.combat,f?.utility].filter(id=>f?.owned[id]&&FORMATIONS[id]).map(id=>({...FORMATIONS[id],state:f.owned[id]}));
 return {c,gear,sets,gems,enhance,refine,artifacts,formations,
  beast:p?.activeBeast&&p.beasts[p.activeBeast]?BEASTS[p.activeBeast]:null,
  puppet:p?.activePuppet&&p.puppets[p.activePuppet]?PUPPETS[p.activePuppet]:null};
}
const byElement=(rows,element)=>rows.some(x=>x.element===element);
const definitions=ELEMENTS.flatMap(element=>{
 const label=ELEMENT_NAMES[element],set=setFor(element),stat=elementStat[element];
 return [
  {id:'root_set_'+element,name:label+' Mạch Đồng Nguyên',bonuses:{[stat]:.02},requirements:x=>[
   requirement('Linh căn '+label,x.c.dao.roots.includes(element)),requirement('Hai món bộ '+SETS[set].name,(x.sets[set]||0)>=2)]},
  {id:'beast_artifact_'+element,name:label+' Linh Hộ Bảo',bonuses:{atk:.02},proc:proc('damage',.10,element),requirements:x=>[
   requirement('Linh thú xuất chiến hệ '+label,x.beast?.element===element),requirement('Pháp bảo đã gắn hệ '+label,byElement(x.artifacts,element))]},
  {id:'puppet_formation_'+element,name:label+' Cơ Trấn Trận',bonuses:{def:.025},proc:proc('shield',.025,element,10000),requirements:x=>[
   requirement('Khôi lỗi xuất chiến hệ '+label,x.puppet?.element===element),requirement('Chiến trận hệ '+label,x.formations.some(f=>f.kind==='combat'&&f.element===element))]},
  {id:'gem_cultivation_'+element,name:label+' Ngọc Dưỡng Chân',bonuses:{mana:.02,rate:.015},requirements:x=>[
   requirement('Tổng cấp ngọc hệ '+label+' từ 8',(x.gems[element]||0)>=8),requirement('Pháp bảo tu luyện hệ '+label,x.artifacts.some(a=>a.role==='cultivation'&&a.element===element))]},
  {id:'foundation_set_'+element,name:label+' Tâm Luyện Cốt',bonuses:{hp:.02,def:.015},requirements:x=>[
   requirement('Căn cơ từ bậc 3',x.c.dao.foundation>=3),requirement('Bốn món bộ '+SETS[set].name,(x.sets[set]||0)>=4),requirement('Tổng tinh luyện từ 25',x.refine>=25)]},
  {id:'dao_link_'+element,name:label+' Pháp Liên Tâm',bonuses:{[stat]:.025},proc:proc(element==='moc'||element==='thuy'?'heal':element==='tho'?'shield':'damage',element==='moc'||element==='thuy'?.02:element==='tho'?.03:.12,element),requirements:x=>[
   requirement('Chủ tu hoặc phụ tu tương hợp',x.c.dao.primary===elementPath[element]||x.c.dao.secondary===elementPath[element]),requirement('Đồng hành hệ '+label,x.beast?.element===element||x.puppet?.element===element),requirement('Pháp bảo hệ '+label,byElement(x.artifacts,element))]}
 ];
});
definitions.push(
 {id:'fourfold_concord',name:'Vạn Pháp Cùng Về',bonuses:{atk:.025,hp:.025,def:.025},proc:proc('damage',.18,'kim',10000),requirements:x=>[
  requirement('Linh thú và khôi lỗi cùng hệ',x.beast&&x.puppet&&x.beast.element===x.puppet.element),requirement('Chiến trận cùng hệ đồng hành',x.beast&&x.formations.some(f=>f.kind==='combat'&&f.element===x.beast.element)),requirement('Pháp bảo cùng hệ đồng hành',x.beast&&byElement(x.artifacts,x.beast.element))]},
 {id:'five_element_cycle',name:'Ngũ Hành Luân Chuyển',bonuses:{rate:.03,mana:.03},requirements:x=>[
  requirement('Trang bị ít nhất một món của cả năm bộ',Object.keys(SETS).every(k=>(x.sets[k]||0)>0)),requirement('Pháp bảo bao phủ ít nhất ba hệ',new Set(x.artifacts.map(a=>a.element)).size>=3)]},
 {id:'wood_feeds_fire',name:'Tinh Hỏa Tương Sinh',bonuses:{atk:.025,rate:.01},proc:proc('damage',.11,'hoa'),requirements:x=>[
  requirement('Linh thú Mộc xuất chiến',x.beast?.element==='moc'),requirement('Pháp bảo Hỏa chiến đấu',x.artifacts.some(a=>a.role==='combat'&&a.element==='hoa'))]},
 {id:'water_nourishes_wood',name:'Thủy Mộc Sinh Cơ',bonuses:{hp:.03},proc:proc('heal',.025,'moc',10000),requirements:x=>[
  requirement('Linh thú Thủy xuất chiến',x.beast?.element==='thuy'),requirement('Pháp bảo bản mệnh Mộc',x.artifacts.some(a=>a.role==='bound'&&a.element==='moc'))]},
 {id:'forge_heart',name:'Khí Tâm Tương Ứng',bonuses:{atk:.015,def:.025},requirements:x=>[
  requirement('Tổng cường hóa từ 100',x.enhance>=100),requirement('Tổng tinh luyện từ 50',x.refine>=50),requirement('Kiên định từ 30',x.c.dao.resolve>=30)]},
 {id:'four_artifacts',name:'Bách Bảo Triều Tông',bonuses:{rate:.03,mana:.025},requirements:x=>[
  requirement('Gắn đủ bốn pháp bảo khác nhau',x.artifacts.length===4),requirement('Mỗi pháp bảo đạt cấp 10',x.artifacts.length===4&&x.artifacts.every(a=>a.state.level>=10))]},
 {id:'gem_formation',name:'Ngọc Trận Hợp Nhất',bonuses:{mana:.025,def:.02},proc:proc('shield',.03,'tho',10000),requirements:x=>[
  requirement('Tổng cấp ngọc từ 100',Object.values(x.gems).reduce((n,v)=>n+v,0)>=100),requirement('Tâm chiến trận từ cấp 10',x.formations.some(f=>f.kind==='combat'&&f.state.core>=10))]}
);
export const SYNERGY_IDS=Object.freeze(definitions.map(x=>x.id));
export const SYNERGIES=Object.freeze(Object.fromEntries(definitions.map(({id,name,bonuses,proc:p})=>[id,{id,name,bonuses:{...bonuses},...(p?{proc:{...p}}:{}),desc:'Cơ duyên phối hợp căn cơ, hệ ngũ hành, trang bị, pháp bảo, đồng hành hoặc trận pháp. Xem Cộng hưởng để biết từng điều kiện; tổng tăng mỗi chỉ số tối đa 12%, kỹ năng dùng hồi chiêu chung.'}])));
export function synergies(c){const x=context(c);return definitions.map(def=>{const requirements=def.requirements(x);return {id:def.id,name:def.name,requirements,active:requirements.every(r=>r.met),bonuses:{...def.bonuses},...(def.proc?{proc:{...def.proc}}:{})};});}
// Every current synergy requires equipment, an active artifact, a formation,
// or an active companion. Unloaded/empty support slots cannot yield a bonus.
export function activeSynergies(c){
 const e=c.expansion;
 if(!Object.values(c.journey.equipped).some(Boolean)&&!Object.values(e?.artifacts?.slots||{}).some(Boolean)&&!e?.formations?.combat&&!e?.formations?.utility&&!e?.companions?.activeBeast&&!e?.companions?.activePuppet)return [];
 return synergies(c).filter(s=>s.active);
}
export function synergyBonuses(c){const out={};for(const s of activeSynergies(c))for(const [stat,value] of Object.entries(s.bonuses))out[stat]=Math.min(.12,(out[stat]||0)+value);return out;}
export function synergyCombatPlan(c){return activeSynergies(c).filter(s=>s.proc).map(({id,name,proc:p})=>({id,name,...p}));}

export function createCombatExpansion(c){
 const a=c.expansion?.artifacts,f=c.expansion?.formations,id=a?.slots.combat,spec=ARTIFACTS[id],owned=a?.owned[id],formationId=f?.combat;
 const artifact=spec&&owned?{id,element:spec.element,kind:spec.kind,level:owned.level,power:Math.min(.55,.18+owned.level*.004+owned.refine*.003+owned.awakening*.012+owned.spirit*.004),cooldown:8000,next:1600}:null;
 const formation=FORMATIONS[formationId]&&f.owned[formationId]?{id:formationId,power:formationBonus(c,'combat')}:null;
 const active=activeSynergies(c),combinations=active.filter(s=>s.proc).map(({id,name,proc:p})=>({id,name,...p}));
 if(!artifact&&!formation&&!active.length)return undefined;
 return {version:1,artifact,formation,active:active.map(s=>s.id),synergies:combinations,synergyAt:2200,synergyCursor:0,damage:0,healing:0,shielding:0};
}
export function encounterAfterBattle(c,b){
 // Legacy in-flight battles have no expansion snapshot and preserve their
 // original reward/RNG contract. Only an actual active combination can roll.
 if(!b.expansionCombat?.active?.length)return null;
 const e=expansion(c),pool=b.expansionCombat.active.filter(id=>SYNERGIES[id]&&!e.encounters.found.includes(id));
 if(!pool.length)return null;
 e.encounters.pity=Math.min(20,e.encounters.pity+1);
 if(e.encounters.pity<20&&rng(b)>=.05+explorationBonus(c))return null;
 const id=pool[Math.min(pool.length-1,Math.floor(rng(b)*pool.length))];
 e.encounters.found.push(id);e.encounters.pity=0;discover(c,'synergy:'+id);return id;
}
export function claimEncounter(c,id){
 requirePeace(c);const e=expansion(c);
 if(!Object.hasOwn(SYNERGIES,id)||!e.encounters.found.includes(id)||e.encounters.claimed.includes(id))throw Error('Cơ duyên chưa được phát hiện hoặc đã nhận thưởng.');
 const stones=5*Math.max(1,realmOf(c));
 credit(c,'spiritEssence',2);c.stones=String(BigInt(c.stones)+BigInt(stones));e.encounters.claimed.push(id);countExpansion(c,'synergy');
 return {stones,items:{spiritEssence:2}};
}
export function nextExpansionCombatEvent(b){const x=b.expansionCombat;return x?Math.min(x.artifact?.next??Infinity,x.synergies.length?x.synergyAt:Infinity):Infinity;}
export function validCombatExpansion(b,c){
 const x=b.expansionCombat;if(x===undefined)return true;
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 if(!obj(x)||x.version!==1||!Array.isArray(x.active)||x.active.length>SYNERGY_IDS.length||new Set(x.active).size!==x.active.length||x.active.some(id=>!SYNERGY_IDS.includes(id))||!Array.isArray(x.synergies)||x.synergies.length>SYNERGY_IDS.length||new Set(x.synergies.map(s=>s?.id)).size!==x.synergies.length||!int(x.synergyAt,0,120000)||!int(x.synergyCursor,0,1000)||!['damage','healing','shielding'].every(k=>int(x[k],0,Number.MAX_SAFE_INTEGER)))return false;
 for(const s of x.synergies){const def=definitions.find(d=>d.id===s?.id);if(!def?.proc||s.name!==def.name||Object.entries(def.proc).some(([k,v])=>s[k]!==v))return false;}
 if(x.artifact!==null){const a=x.artifact,s=ARTIFACTS[a?.id];if(!s||a.kind!==s.kind||a.element!==s.element||!int(a.level,1,50)||!Number.isFinite(a.power)||a.power<.18||a.power>.55||a.cooldown!==8000||!int(a.next,b.elapsed+1,120000))return false;}
 if(x.formation!==null){const f=x.formation;if(!obj(f)||FORMATIONS[f.id]?.kind!=='combat'||!Number.isFinite(f.power)||f.power<0||f.power>.12)return false;}
 if(x.synergies.length&&x.synergyAt<=b.elapsed)return false;
 // Current loadout is immutable during combat; reject forged extra proc slots.
 if(c){const expected=createCombatExpansion(c);if(!expected||x.artifact?.id!==expected.artifact?.id||x.formation?.id!==expected.formation?.id||JSON.stringify(x.active)!==JSON.stringify(expected.active)||JSON.stringify(x.synergies)!==JSON.stringify(expected.synergies))return false;
  if(x.artifact&&['id','kind','element','level','power','cooldown'].some(k=>x.artifact[k]!==expected.artifact[k]))return false;
  if(x.formation&&x.formation.power!==expected.formation.power)return false;
 }
 return true;
}
