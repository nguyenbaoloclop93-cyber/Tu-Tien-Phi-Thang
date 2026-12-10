import {GEAR,GOODS} from '../items-store.js';
import {rng} from '../adventure.js';
import {gearLimits,realmOf,GEM_TYPES,SETS,GEAR_RESONANCE} from './catalog-core.js';
import {debit,credit,requirePeace,countExpansion,discover} from './state.js';
const find=(c,uid)=>c.journey.gear.find(g=>g.uid===uid);
export const gearRealm=g=>GEAR[g.base].stage?Math.floor((GEAR[g.base].stage-1)/4)+1:0;
export const gearSet=g=>GEAR[g.base].set||Object.keys(SETS)[gearRealm(g)%5];
export function assignedCompanion(c,uid){const p=c.expansion?.companions;return !!p&&[...Object.values(p.beasts),...Object.values(p.puppets)].some(x=>Object.values(x.equipped||{}).includes(uid))}
export function gearProtected(c,g){return !g||g.locked||g.protected||c.journey.bagStars?.[g.uid]||Object.values(c.journey.equipped).includes(g.uid)||c.trades?.relic?.uid===g.uid||assignedCompanion(c,g.uid)}
export function enhancementExtras(g){
 const out={},tier=Math.min(25,g.refine||0),scale=1.12**GEAR[g.base].stage;
 for(const [key,value] of Object.entries(GEAR[g.base].base))out[key]=value*tier*.018;
 for(const id of g.gems||[]){const gem=GOODS[id]?.gem;if(!gem)continue;const spec=GEM_TYPES[gem.type];const value=spec.base*(1+(gem.level-1)*.85)*(spec.stat==='crit'?1:scale);out[spec.stat]=(out[spec.stat]||0)+value;}
 return out;
}
function eligible(c,uid){requirePeace(c);const g=find(c,uid);if(!g)throw Error('Trang bị không còn trong túi.');if(assignedCompanion(c,uid))throw Error('Hãy tháo trang bị đồng hành trước khi rèn.');return g}
export function refineInfo(c,g){const next=(g.refine||0)+1;return {next,cap:gearLimits(c).refine,stones:10+next*5,materials:{refineDust:1+Math.floor(next/5),mat01:1+Math.floor(next/3)}}}
export function refineGear(c,uid,expected){const g=eligible(c,uid),x=refineInfo(c,g);if((g.refine||0)!==expected||x.next>x.cap)throw Error('Chưa mở cấp tinh luyện hoặc trang bị đã thay đổi.');debit(c,x.stones,x.materials);g.refine=x.next;countExpansion(c,'refine');return g.refine}
const affixKeys=['crit','pierce','accuracy','statusResist','leech'];
export function rerollInfo(g,locks=[]){if(!Array.isArray(locks)||new Set(locks).size!==locks.length||locks.length>2||locks.some(k=>!Object.hasOwn(g.affix,k)))throw Error('Chỉ khóa tối đa hai thuộc tính đang có.');return {stones:15+g.rarity*5,materials:{washStone:1+locks.length*2},locks}}
export function previewReroll(c,uid,locks=[]){const g=eligible(c,uid);if(g.locked||g.protected)throw Error('Hãy mở khóa trang bị trước khi tẩy luyện.');if(g.rerollCandidate)throw Error('Hãy chấp nhận hoặc bỏ bản tẩy luyện trước.');const quote=rerollInfo(g,locks);debit(c,quote.stones,quote.materials);
 const affix=Object.fromEntries(locks.map(k=>[k,g.affix[k]])),count=Math.min(3,1+Math.floor(g.rarity/3));
 const available=affixKeys.filter(k=>!locks.includes(k));while(Object.keys(affix).length<Math.max(count,locks.length)){const key=available.splice(Math.floor(rng(c)*available.length),1)[0];affix[key]=Math.round((.008+.004*g.rarity+rng(c)*.025)*1000)/1000;}
 g.rerollCandidate={affix,revision:(g.rerolls||0)+1};g.rerolls=(g.rerolls||0)+1;countExpansion(c,'reroll');return structuredClone(g.rerollCandidate);
}
export function acceptReroll(c,uid,revision,accept){const g=eligible(c,uid);if(!g.rerollCandidate||g.rerollCandidate.revision!==revision||typeof accept!=='boolean')throw Error('Thuộc tính ứng viên đã thay đổi.');if(accept)g.affix=g.rerollCandidate.affix;delete g.rerollCandidate;return g.affix}
export function gemInfo(id){return GOODS[id]?.gem||null}
export function socketGem(c,uid,index,id){const g=eligible(c,uid);if(!Number.isInteger(index)||index<0||index>=gearLimits(c).sockets)throw Error('Lỗ khảm chưa mở.');if(id!==null&&!gemInfo(id))throw Error('Ngọc không hợp lệ.');const old=g.gems?.[index]||null;if(id===old)return false;
 if(id!==null)debit(c,0,{[id]:1});if(old)credit(c,old,1);g.gems??=[];while(g.gems.length<=index)g.gems.push(null);g.gems[index]=id;while(g.gems.length&&g.gems.at(-1)===null)g.gems.pop();if(id)countExpansion(c,'socket');return true;
}
export function fuseGem(c,id){requirePeace(c);const gem=gemInfo(id);if(!gem||gem.level>=10)throw Error('Ngọc đã đạt cấp10 hoặc không hợp lệ.');const output=`gem_${gem.type}_${gem.level+1}`;debit(c,gem.level*4,{[id]:3});credit(c,output,1);return output}
export function fusionInfo(c,ids){if(!Array.isArray(ids)||ids.length!==3||new Set(ids).size!==3)throw Error('Chọn ba trang bị khác nhau.');const gears=ids.map(id=>find(c,id));if(gears.some(g=>gearProtected(c,g)||g.rerollCandidate))throw Error('Trang bị đang dùng, khóa, yêu thích hoặc đang tẩy luyện không thể dung hợp.');const g=gears[0];
 if(g.rarity>=9||gears.some(x=>GEAR[x.base].slot!==GEAR[g.base].slot||x.rarity!==g.rarity||gearRealm(x)!==gearRealm(g)))throw Error('Cần cùng loại ô, cùng phẩm chất và cùng đại cảnh giới.');
 if(g.rarity+1>Math.min(9,realmOf(c)+2))throw Error('Phẩm chất mới chưa mở theo cảnh giới.');
 return {gears,output:g.base,rarity:g.rarity+1,plus:Math.max(...gears.map(x=>x.plus)),refine:Math.max(...gears.map(x=>x.refine||0)),stones:50*(g.rarity+1),materials:{fusionSeal:g.rarity+1,mat01:5*(g.rarity+1)},refundGems:gears.slice(1).flatMap(x=>[...(x.gems||[]),x.artisan?.gem]).filter(Boolean)};
}
export function fuseGear(c,ids){requirePeace(c);const x=fusionInfo(c,ids);debit(c,x.stones,x.materials);const target=x.gears[0];target.rarity=x.rarity;target.plus=x.plus;target.refine=x.refine;for(const id of x.refundGems)credit(c,id,1);const consumed=new Set(ids.slice(1));c.journey.gear=c.journey.gear.filter(g=>!consumed.has(g.uid));for(const key of ['bagStars','bagPins'])if(c.journey[key])for(const id of consumed)delete c.journey[key][id];c.journey.bestRarity=Math.max(c.journey.bestRarity,x.rarity);countExpansion(c,'fusion');discover(c,'gear:'+target.base);return target}
export function transferGear(c,fromUid,toUid){requirePeace(c);const a=find(c,fromUid),b=find(c,toUid);if(fromUid===toUid||gearProtected(c,a)||gearProtected(c,b)||GEAR[a.base].slot!==GEAR[b.base].slot||gearRealm(b)<gearRealm(a)||b.plus||b.refine||(b.gems||[]).some(Boolean)||a.rerollCandidate||b.rerollCandidate)throw Error('Kế thừa cần hai trang bị cùng loại, đích chưa nâng cấp và không có bảo vệ.');debit(c,20,{fusionSeal:1});b.plus=a.plus;b.refine=a.refine||0;b.gems=[...(a.gems||[])];a.plus=0;a.refine=0;a.gems=[];return b}
export function resonance(c){const gear=Object.values(c.journey.equipped).map(id=>find(c,id)).filter(Boolean),sets={},quality={};let enhance=0,refine=0,gems=0;
 for(const g of gear){enhance+=g.plus;refine+=g.refine||0;gems+=(g.gems||[]).reduce((n,id)=>n+(gemInfo(id)?.level||0),0);sets[gearSet(g)]=(sets[gearSet(g)]||0)+1;for(let q=1;q<=g.rarity;q++)quality[q]=(quality[q]||0)+1;}
 const tiers={enhance:GEAR_RESONANCE.enhance.filter(n=>enhance>=n).length,refine:GEAR_RESONANCE.refine.filter(n=>refine>=n).length,gems:GEAR_RESONANCE.gems.filter(n=>gems>=n).length,quality:Math.max(0,...Object.entries(quality).map(([q,n])=>GEAR_RESONANCE.quality.filter(v=>n>=v).length*Math.min(3,Number(q))))};
 const bonuses={atk:Math.min(.18,tiers.enhance*.02+tiers.quality*.005),hp:Math.min(.22,tiers.refine*.025+tiers.quality*.005),def:Math.min(.15,tiers.gems*.02)},active=[];
 for(const [key,n] of Object.entries(sets)){const tier=GEAR_RESONANCE.set.filter(v=>n>=v).length;if(tier){const s=SETS[key];bonuses[s.stat]=(bonuses[s.stat]||0)+tier*.015;active.push({id:key,name:s.name,count:n,tier});}}
 for(const k of Object.keys(bonuses))bonuses[k]=Math.min(.25,bonuses[k]);
 return {totals:{enhance,refine,gems,quality},tiers,sets:active,bonuses};
}
export function validGearExtras(g){const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(g.refine!==undefined&&!whole(g.refine,25)||g.rerolls!==undefined&&!whole(g.rerolls,1000000)||g.enhanceFails!==undefined&&!whole(g.enhanceFails,12))return false;
 if(g.gems!==undefined&&(!Array.isArray(g.gems)||g.gems.length>5||g.gems.some(id=>id!==null&&!gemInfo(id))))return false;
 const p=g.rerollCandidate;if(p!==undefined&&(!p||!whole(p.revision,1000000)||p.revision!==g.rerolls||!p.affix||Array.isArray(p.affix)||Object.entries(p.affix).some(([k,v])=>!affixKeys.includes(k)||!Number.isFinite(v)||v<0||v>.25)||Object.keys(p.affix).length>3))return false;return true;
}
