import {BEASTS,PUPPETS,BEAST_SLOTS,PUPPET_SLOTS,COMPANION_SKILLS,COMPANION_STRATEGIES} from './companion-core.js';
import {expansion,requirePeace,debit,credit,discover,countExpansion} from './state.js';
import {realmOf} from './catalog-core.js';
import {GEAR} from '../items-store.js';
import {findGear,gearValues} from '../equipment.js';
import {stageForLevel} from '../realm-level.js';
import {actionDelay} from '../turns.js';
import {AREAS,ENEMIES} from '../world-store.js';
import {rng} from '../adventure.js';

const int=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const dict=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const collection=(c,kind)=>expansion(c).companions[kind==='beast'?'beasts':'puppets'];
const catalog=kind=>kind==='beast'?BEASTS:kind==='puppet'?PUPPETS:null;
const slotCatalog=kind=>kind==='beast'?BEAST_SLOTS:PUPPET_SLOTS;
const activeKey=kind=>kind==='beast'?'activeBeast':'activePuppet';
const MAX_COMPANION_QI=10n**100n-1n;
function gainCompanionQi(p,n){const next=BigInt(p.qi)+BigInt(n);p.qi=String(next>MAX_COMPANION_QI?MAX_COMPANION_QI:next)}
export const companionLevelCap=c=>realmOf(c)?(realmOf(c)-1)*60+(c.realmLevel||1):0;
export const companionQiNeed=p=>100+30*p.level;
function spec(kind,id){const all=catalog(kind);if(!all||!own(all,id))throw Error('Đồng hành không tồn tại.');return all[id]}
function owned(c,kind,id){spec(kind,id);const p=collection(c,kind)[id];if(!p)throw Error('Chưa sở hữu đồng hành này.');return p}
function newCompanion(c,kind,id){const x=spec(kind,id);return {
 id,level:Math.min(companionLevelCap(c),1+(x.realm-1)*60),qi:'0',xp:0,quality:1,evolution:0,bond:1,
 health:10000,mana:10000,energy:100,carry:0,skills:{strike:1,elemental:0,support:0,ultimate:0},equipped:{},strategy:'balanced',legacy:null
}}
export function companionGearOwner(c,uid){
 const s=c.expansion?.companions;if(!s)return null;
 for(const kind of ['beast','puppet'])for(const [id,p] of Object.entries(s[kind==='beast'?'beasts':'puppets']||{}))for(const [slot,gear] of Object.entries(p.equipped||{}))if(gear===uid)return {kind,id,slot};
 return null;
}
export function adoptLegacyCompanion(c){
 const old=c.trades?.pet;if(!old||!own(BEASTS,old.id))return null;
 const s=expansion(c).companions;if(s.beasts[old.id])return s.beasts[old.id];
 const p=newCompanion(c,'beast',old.id);
 p.level=Math.max(1,Math.min(companionLevelCap(c),Math.max(1,(BEASTS[old.id].realm-1)*60+old.level)));
 p.quality=clamp(old.quality,1,6);p.bond=clamp(old.bond,0,100);p.xp=clamp(old.xp,0,1000000000);
 p.legacy={uid:old.uid,level:old.level,quality:old.quality,bond:old.bond,xp:old.xp};
 s.beasts[p.id]=p;if(!s.activeBeast)s.activeBeast=p.id;discover(c,'beast:'+p.id);return p;
}
export function acquireBeast(c,id,mode='egg'){
 requirePeace(c);const x=spec('beast',id),s=expansion(c).companions;
 if(realmOf(c)<x.realm||s.beasts[id]||s.egg)throw Error('Chưa đủ cảnh giới, đã sở hữu hoặc đang ấp một trứng.');
 if(mode==='capture'){
  const last=c.journey.lastFight,e=last&&ENEMIES[last.id],area=e&&AREAS[e.area];
  if(!last||last.result!=='win'||last.companionCaptured||!area||area.realm!==x.realm||x.exclusiveRealm&&!['boss','hidden'].includes(e.rank))throw Error('Cần thắng tại đúng vùng; linh thú độc quyền cần chiến thắng Boss. Mỗi trận chỉ thuần phục một lần.');
  debit(c,Math.ceil(x.price*.6),{'herb04_hoi_xuan':2});s.beasts[id]=newCompanion(c,'beast',id);last.companionCaptured=true;
  discover(c,'beast:'+id);countExpansion(c,'beast');return s.beasts[id];
 }
 if(mode!=='egg')throw Error('Phương thức thuần dưỡng không hợp lệ.');
 const egg='egg_'+id;
 if(x.legacy&&(c.inventory[egg]||0)>0)debit(c,0,{[egg]:1});else debit(c,x.price);
 s.egg={id,remaining:60000+x.realm*10000,identified:false};return s.egg;
}
export function identifyCompanionEgg(c){requirePeace(c);const egg=expansion(c).companions.egg;if(!egg||egg.identified)throw Error('Không có trứng cần giám định.');debit(c,3);egg.identified=true;return egg}
export function hatchCompanion(c){
 requirePeace(c);const s=expansion(c).companions,egg=s.egg;
 if(!egg||!egg.identified||egg.remaining!==0||s.beasts[egg.id])throw Error('Trứng chưa sẵn sàng hoặc đã sở hữu.');
 const p=newCompanion(c,'beast',egg.id);s.beasts[p.id]=p;s.egg=null;discover(c,'beast:'+p.id);countExpansion(c,'beast');return p;
}
export function craftPuppet(c,id){
 requirePeace(c);const x=spec('puppet',id),s=expansion(c).companions;
 if(realmOf(c)<x.realm||s.puppets[id])throw Error('Khôi lỗi chưa mở hoặc đã chế tạo.');
 debit(c,x.price,{puppetCore:2+x.realm});const p=newCompanion(c,'puppet',id);s.puppets[id]=p;discover(c,'puppet:'+id);countExpansion(c,'puppet');return p;
}
export function deployCompanion(c,kind,id){
 requirePeace(c);const s=expansion(c).companions,k=activeKey(kind);if(!catalog(kind))throw Error('Loại đồng hành không hợp lệ.');
 if(id===null){s[k]=null;return}
 const p=owned(c,kind,id);if(p.health<=0||kind==='puppet'&&p.energy<=0||kind==='beast'&&s.expedition?.id===id)throw Error('Cần hồi phục, tiếp năng hoặc chờ thám hiểm kết thúc.');
 s[k]=id;return p;
}
export function setCompanionStrategy(c,kind,id,strategy){requirePeace(c);const p=owned(c,kind,id);if(!own(COMPANION_STRATEGIES,strategy))throw Error('Chiến lược không hợp lệ.');p.strategy=strategy}
export function equipCompanion(c,kind,id,uid,remove=false){
 requirePeace(c);const p=owned(c,kind,id),g=findGear(c,uid),x=g&&GEAR[g.base],slots=slotCatalog(kind);
 if(!g||!x||!own(slots,x.slot))throw Error('Trang bị không phù hợp với ô đồng hành.');
 if(remove){if(p.equipped[x.slot]!==uid)throw Error('Trang bị đã thay đổi.');delete p.equipped[x.slot];return}
 const owner=companionGearOwner(c,uid),realm=Math.floor((p.level-1)/60)+1,stage=stageForLevel(realm,(p.level-1)%60+1);
 if(x.stage>Math.min(c.stage,stage)||Object.values(c.journey.equipped).includes(uid)||c.trades?.relic?.uid===uid||owner&&(owner.kind!==kind||owner.id!==id))throw Error('Chưa đủ tu vi hoặc món này đang thuộc nhân vật/đồng hành khác.');
 p.equipped[x.slot]=uid;
}
export function trainCompanion(c,kind,id,steps=1){
 requirePeace(c);const p=owned(c,kind,id);if(!int(steps,1,20))throw Error('Mỗi lần nâng từ 1 đến 20 cấp.');
 const count=Math.min(steps,companionLevelCap(c)-p.level);if(count<=0)throw Error('Đồng hành không thể vượt cấp tu vi của chủ nhân.');
 let qi=0;for(let n=0;n<count;n++)qi+=companionQiNeed({level:p.level+n});
 if(BigInt(p.qi)<BigInt(qi))throw Error('Chưa đủ tu vi đồng hành. Xuất chiến, cho ăn hoặc cùng tu luyện để tích lũy.');
 debit(c,Math.ceil(count*(5+p.level*.12)));p.qi=String(BigInt(p.qi)-BigInt(qi));p.level+=count;countExpansion(c,kind);return count;
}
export function feedCompanion(c,kind,id){
 requirePeace(c);const p=owned(c,kind,id);
 if(kind==='beast'){debit(c,2,{herb04_hoi_xuan:2});p.bond=Math.min(100,p.bond+5);gainCompanionQi(p,50);}
 else debit(c,5,{mat01:1});
 p.health=Math.min(10000,p.health+2500);p.mana=Math.min(10000,p.mana+2500);countExpansion(c,kind);return p;
}
export function chargePuppet(c,id){requirePeace(c);const p=owned(c,'puppet',id);if(p.energy===100)throw Error('Năng lượng đã đầy.');debit(c,5,{puppetCore:1});p.energy=100;return p}
export function refineCompanionSkill(c,kind,id,skill){
 requirePeace(c);const p=owned(c,kind,id),s=own(COMPANION_SKILLS,skill)&&COMPANION_SKILLS[skill];
 if(!s||p.level<s.level||p.skills[skill]>=5)throw Error('Kỹ năng chưa mở hoặc đã đạt cấp 5.');
 const next=p.skills[skill]+1;debit(c,10+next*10,{spiritEssence:next});p.skills[skill]=next;countExpansion(c,kind);return next;
}
export function evolveCompanion(c,kind,id){
 requirePeace(c);const p=owned(c,kind,id),next=p.evolution+1;
 if(next>4||p.level<next*15||kind==='beast'&&p.bond<next*20)throw Error('Tiến hóa cần tu vi, thân mật và chưa đạt hình thái thứ năm.');
 debit(c,40*next,kind==='beast'?{spiritEssence:5*next,fusionSeal:1}:{puppetCore:3*next,refineDust:3*next});
 p.evolution=next;p.quality=Math.min(6,p.quality+1);countExpansion(c,kind);return p;
}
export function startCompanionExpedition(c,id){
 requirePeace(c);const p=owned(c,'beast',id),s=expansion(c).companions;
 if(s.expedition||s.activeBeast===id||p.health<2500)throw Error('Chỉ linh thú nghỉ chiến khỏe mạnh được thám hiểm; tối đa một chuyến.');
 debit(c,5);s.expedition={id,remaining:3600000,realm:realmOf(c)};return s.expedition;
}
export function claimCompanionExpedition(c){
 requirePeace(c);const s=expansion(c).companions,x=s.expedition;if(!x||x.remaining!==0)throw Error('Chuyến thám hiểm chưa kết thúc.');
 const p=s.beasts[x.id];credit(c,'spiritEssence',3);gainCompanionQi(p,60*x.realm);p.bond=Math.min(100,p.bond+2);s.expedition=null;countExpansion(c,'explore');return 3;
}
export function advanceCompanions(c,ms,wasCombat=!!c.battle){
 if(!int(ms))throw Error('Thời gian đồng hành không hợp lệ.');
 const s=expansion(c).companions;adoptLegacyCompanion(c);
 if(s.egg?.identified)s.egg.remaining=Math.max(0,s.egg.remaining-ms);
 if(s.expedition)s.expedition.remaining=Math.max(0,s.expedition.remaining-ms);
 if(wasCombat)return;
 for(const [kind,id] of [['beast',s.activeBeast],['puppet',s.activePuppet]]){
  if(!id)continue;const p=collection(c,kind)[id];if(!p)continue;
  const all=p.carry+ms,seconds=Math.floor(all/1000);p.carry=all%1000;
  if(!seconds)continue;
  gainCompanionQi(p,seconds*(c.training?2:1));
  p.health=Math.min(10000,p.health+seconds*8);p.mana=Math.min(10000,p.mana+seconds*12);
 }
}
export function companionStats(c,kind,id,hero){
 const p=owned(c,kind,id),x=spec(kind,id),puppet=kind==='puppet';
 const ratio=Math.min(1,p.level/Math.max(1,companionLevelCap(c))),growth=(.35+.65*ratio)*(1+(p.quality-1)*.035+p.evolution*.045+p.bond*.0006);
 const fraction=puppet?.18:.12,cap=puppet?.24:.16;
 const out={hp:Math.round(hero.hp*(puppet?.60:.42)*growth),mana:Math.round(hero.mana*.45*growth),atk:Math.round(hero.atk*fraction*growth),def:Math.round(hero.def*(puppet?.55:.35)*growth),speed:Math.round(hero.speed*(puppet?.85:.8)),crit:.08,critDamage:1.4,accuracy:.94,dodge:.025,pierce:.02,resist:.02,leech:0,regen:0,statusResist:.08,elemental:.04};
 for(const uid of Object.values(p.equipped)){const g=findGear(c,uid);if(g)for(const [key,value] of Object.entries(gearValues(g)))if(key in out)out[key]+=value*.2}
 out.atk=Math.max(1,Math.min(Math.floor(hero.atk*cap),Math.round(out.atk)));
 out.hp=Math.max(1,Math.min(Math.round(hero.hp*(puppet?.9:.7)),Math.round(out.hp)));out.mana=Math.max(15,Math.min(Math.round(hero.mana*.7),Math.round(out.mana)));
 out.def=Math.max(0,Math.min(Math.round(hero.def*.8),Math.round(out.def)));out.speed=Math.max(1,Math.min(Math.round(hero.speed),Math.round(out.speed)));
 for(const k of ['accuracy','dodge','pierce','resist','crit','statusResist','elemental','leech'])out[k]=clamp(out[k],0,k==='accuracy'?1.2:.25);
 out.critDamage=clamp(out.critDamage,1,1.6);out.regen=Math.max(0,Math.min(5,out.regen));return out;
}
export function createBattleAllies(c,heroStats){
 adoptLegacyCompanion(c);const s=expansion(c).companions;
 return [['beast',s.activeBeast],['puppet',s.activePuppet]].flatMap(([kind,id])=>{
  if(!id)return [];const p=owned(c,kind,id);if(p.health<=0||kind==='puppet'&&p.energy<=0)return [];
  const x=spec(kind,id),st=companionStats(c,kind,id,heroStats);
  return [{id,kind,name:x.name,s:st,hp:Math.max(1,Math.round(st.hp*p.health/10000)),mp:Math.round(st.mana*p.mana/10000),element:x.element,fx:{},cd:{},ready:800,pulseAt:1000,energy:p.energy,strategy:p.strategy,skills:{...p.skills},actions:0}];
 });
}
export function nextAllyEvent(b){const events=(b.allies||[]).filter(a=>a.hp>0).flatMap(a=>[a.pulseAt,...(a.kind==='beast'||a.energy>0?[a.ready]:[])]);return events.length?Math.min(...events):Infinity}
const emit=(b,record,text)=>{if(record)record(b,text);else {b.last=text;b.lines??=[];b.lines.push({ms:b.elapsed,text});if(b.lines.length>90)b.lines.shift()}};
const beats={kim:'moc',moc:'tho',tho:'thuy',thuy:'hoa',hoa:'kim'};
function allyAttack(c,b,a,target,skill,record){
 const level=a.skills[skill]||1,s=COMPANION_SKILLS[skill],mul=skill==='ultimate'?1.5+level*.02:skill==='elemental'?1.25+level*.025:skill==='strike'?1.15+level*.025:1;
 const affinity=beats[a.element]===target.element?1.12:beats[target.element]===a.element?.92:1;
 const combo=skill==='ultimate'&&(b.allies||[]).some(x=>x!==a&&x.hp>0&&x.element===a.element)?1.05:1;
 const k=25*(1+.12*c.stage),crit=rng(b)<a.s.crit;
 let amount=Math.max(1,Math.round(a.s.atk*mul*affinity*combo*k/(k+Math.max(0,target.s.def*(1-a.s.pierce)))*(1-target.s.resist)*(crit?a.s.critDamage:1)));
 if(rng(b)>clamp(a.s.accuracy-target.s.dodge,.4,.985)){emit(b,record,a.name+' · mục tiêu né tránh.');return}
 if(target.fx?.shield){const blocked=Math.min(amount,target.fx.shield.value);amount-=blocked;target.fx.shield.value-=blocked;if(target.fx.shield.value<=0)delete target.fx.shield;}
 const applied=Math.min(target.hp,amount);target.hp-=applied;b.damageDealt=(b.damageDealt||0)+applied;b.allyDamage=(b.allyDamage||0)+applied;if(b.damageSources)b.damageSources[a.kind]+=applied;
 emit(b,record,a.name+' · '+(s?.name||'Đánh thường')+' '+applied+(crit?' · Bạo kích!':''));
}
export function tickAllies(c,b,record){
 for(const a of b.allies||[]){
  if(a.hp<=0)continue;
  for(const [key,f] of Object.entries(a.fx))if(f.until<=b.elapsed)delete a.fx[key];
  if(a.pulseAt<=b.elapsed){const count=1+Math.floor((b.elapsed-a.pulseAt)/1000);a.mp=Math.min(a.s.mana,a.mp+count);a.hp=Math.min(a.s.hp,a.hp+Math.floor(a.s.regen)*count);a.pulseAt+=count*1000;}
  if(a.ready>b.elapsed||a.kind==='puppet'&&a.energy<=0)continue;
  a.ready=b.elapsed+actionDelay(a.s.speed)+300;
  if(a.fx.stun||a.fx.freeze||a.actions>=300)continue;
  const targets=b.squad?b.squad.filter(u=>u.actor.hp>0&&!u.dormant).map(u=>u.actor):(b.e?.hp>0?[b.e]:[]);if(!targets.length||!b.p.hp)continue;
  const target=targets.reduce((best,x)=>x.hp/x.s.hp<best.hp/best.s.hp?x:best,targets[0]);
  const support=a.skills.support>0&&(a.cd.support||0)<=b.elapsed&&a.mp>=COMPANION_SKILLS.support.mp&&(b.p.hp<b.p.s.hp*.65||a.strategy==='defense'&&!b.p.fx.shield);
  const skill=support?'support':['ultimate','elemental','strike'].find(id=>a.skills[id]>0&&(a.cd[id]||0)<=b.elapsed&&a.mp>=COMPANION_SKILLS[id].mp);
  if(skill){a.mp-=COMPANION_SKILLS[skill].mp;a.cd[skill]=b.elapsed+COMPANION_SKILLS[skill].cd;}
  if(a.kind==='puppet'){const cost=skill==='ultimate'?3:skill?2:1;if(a.energy<cost){a.energy=0;emit(b,record,a.name+' cạn năng lượng, chờ tiếp năng sau trận.');continue}a.energy-=cost;}
  a.actions++;
  if(support){const amount=Math.max(1,Math.round(a.s.hp*(.06+a.skills.support*.01)));
   if(a.strategy==='defense'){b.p.fx.shield={source:a.name,value:Math.min(Math.round(b.p.s.hp*.2),amount),until:b.elapsed+5000,stacks:1};emit(b,record,a.name+' dựng hộ thuẫn cho chủ nhân.');}
   else {const before=b.p.hp;b.p.hp=Math.min(b.p.s.hp,b.p.hp+amount);emit(b,record,a.name+' hồi '+(b.p.hp-before)+' sinh lực cho chủ nhân.');}
  }else allyAttack(c,b,a,target,skill,record);
 }
}
export function absorbAllyDamage(c,b,damage,record){
 if(!int(damage)||damage===0)return damage;
 const allies=(b.allies||[]).filter(a=>a.hp>0&&(a.kind==='beast'||a.energy>0)).sort((a,z)=>(z.strategy==='defense'?2:0)+(z.kind==='puppet'?1:0)-(a.strategy==='defense'?2:0)-(a.kind==='puppet'?1:0));
 let taken=0;const budget=Math.floor(damage*.4);
 for(const a of allies){const rate=a.strategy==='defense'?.24:a.strategy==='balanced'?.1:.04,n=Math.min(a.hp,budget-taken,Math.floor(damage*rate));if(n<=0)continue;a.hp-=n;taken+=n;b.allyDamageTaken=(b.allyDamageTaken||0)+n;emit(b,record,a.name+' hộ chủ, chịu '+n+' sát thương.'+(a.hp===0?' Tạm thời mất khả năng chiến đấu.':''));}
 return damage-taken;
}
export function finishAllies(c,b,result){
 if(b.alliesSettled)return;b.alliesSettled=true;
 for(const a of b.allies||[]){const p=collection(c,a.kind)[a.id];if(!p)continue;
  p.health=clamp(Math.round(a.hp/a.s.hp*10000),0,10000);p.mana=clamp(Math.round(a.mp/a.s.mana*10000),0,10000);p.energy=a.energy;
  if(result==='win'){const gain=8+realmOf(c)*2;p.xp=Math.min(1000000000,p.xp+gain);gainCompanionQi(p,gain*3);p.bond=Math.min(100,p.bond+1);}
 }
}
export function validCompanions(c){
 const s=c.expansion?.companions;if(!dict(s)||!dict(s.beasts)||!dict(s.puppets)||Object.keys(s.beasts).length>40||Object.keys(s.puppets).length>20)return false;
 const used=new Set(Object.values(c.journey.equipped));
 for(const kind of ['beast','puppet']){
  const all=catalog(kind),rows=s[kind==='beast'?'beasts':'puppets'];
  for(const [id,p] of Object.entries(rows)){
   if(!own(all,id)||!dict(p)||p.id!==id||!int(p.level,1,600)||p.level>Math.max(1,companionLevelCap(c))||typeof p.qi!=='string'||!/^(0|[1-9]\d{0,99})$/.test(p.qi)||!int(p.xp,0,1000000000)||!int(p.quality,1,6)||!int(p.evolution,0,4)||!int(p.bond,0,100)||!int(p.health,0,10000)||!int(p.mana,0,10000)||!int(p.energy,0,100)||!int(p.carry,0,999)||!own(COMPANION_STRATEGIES,p.strategy)||!dict(p.skills)||Object.keys(p.skills).length!==4||!Object.entries(COMPANION_SKILLS).every(([id,x])=>int(p.skills[id],id==='strike'?1:0,p.level<x.level?0:5))||!dict(p.equipped))return false;
   const legacy=kind==='beast'&&all[id].legacy&&dict(p.legacy)&&c.trades?.pet?.id===id&&p.legacy.uid===c.trades.pet.uid;
   if(!legacy&&(all[id].realm>realmOf(c)||p.level<1+(all[id].realm-1)*60))return false;
   const stage=stageForLevel(Math.floor((p.level-1)/60)+1,(p.level-1)%60+1);
   for(const [slot,uid] of Object.entries(p.equipped)){const g=findGear(c,uid);if(!own(slotCatalog(kind),slot)||!g||GEAR[g.base].slot!==slot||GEAR[g.base].stage>Math.min(c.stage,stage)||used.has(uid))return false;used.add(uid)}
   if(p.legacy!==null&&(!legacy||typeof p.legacy.uid!=='string'||p.legacy.uid.length>80||!int(p.legacy.level,1,10)||!int(p.legacy.quality,1,5)||!int(p.legacy.bond,0,100)||!int(p.legacy.xp)))return false;
  }
  const active=s[activeKey(kind)];if(active!==null&&!own(rows,active))return false;
 }
 if(s.egg!==null&&(!dict(s.egg)||!own(BEASTS,s.egg.id)||BEASTS[s.egg.id].realm>realmOf(c)||own(s.beasts,s.egg.id)||!int(s.egg.remaining,0,60000+BEASTS[s.egg.id].realm*10000)||typeof s.egg.identified!=='boolean'))return false;
 if(s.expedition!==null&&(!dict(s.expedition)||!own(s.beasts,s.expedition.id)||s.expedition.id===s.activeBeast||!int(s.expedition.remaining,0,3600000)||!int(s.expedition.realm,1,realmOf(c))))return false;
 return true;
}
export function validBattleAllies(b,c){
 if(b.allies===undefined)return true;
 if(!Array.isArray(b.allies)||b.allies.length>2)return false;const kinds=new Set();
 return b.allies.every(a=>{
  if(!dict(a)||!catalog(a.kind)||!own(catalog(a.kind),a.id)||kinds.has(a.kind)||!c.expansion?.companions?.[a.kind==='beast'?'beasts':'puppets']?.[a.id]||c.expansion.companions[activeKey(a.kind)]!==a.id||!dict(a.s)||!dict(a.fx)||!dict(a.cd)||!dict(a.skills)||!own(COMPANION_STRATEGIES,a.strategy))return false;kinds.add(a.kind);
  if(!['hp','mana','atk','def','speed','crit','critDamage','accuracy','dodge','pierce','resist','leech','regen','statusResist','elemental'].every(k=>Number.isFinite(a.s[k])&&a.s[k]>=0&&a.s[k]<=10000000)||!int(a.hp,0,a.s.hp)||!int(a.mp,0,a.s.mana)||a.s.hp<1||a.s.mana<1||a.s.atk>Math.max(1,Math.floor(b.p.s.atk*(a.kind==='puppet'?.24:.16)))||!int(a.energy,0,100)||!int(a.ready,0,150000)||!int(a.pulseAt,0,150000)||a.hp>0&&a.pulseAt<=b.elapsed||!int(a.actions,0,300)||a.element!==catalog(a.kind)[a.id].element)return false;
  if(a.hp>0&&(a.kind==='beast'||a.energy>0)&&a.ready<=b.elapsed)return false;
  const p=c.expansion.companions[a.kind==='beast'?'beasts':'puppets'][a.id],expected=companionStats(c,a.kind,a.id,b.p.s);
  if(a.name!==catalog(a.kind)[a.id].name||a.strategy!==p.strategy||a.energy>p.energy||Object.keys(a.s).length!==Object.keys(expected).length||Object.entries(expected).some(([k,v])=>a.s[k]!==v)||Object.entries(p.skills).some(([k,v])=>a.skills[k]!==v))return false;
  return Object.entries(a.cd).every(([k,v])=>own(COMPANION_SKILLS,k)&&a.skills[k]>0&&int(v,0,150000))&&Object.keys(a.skills).length===4&&Object.entries(COMPANION_SKILLS).every(([k])=>int(a.skills[k],k==='strike'?1:0,5))&&Object.entries(a.fx).every(([k,v])=>['stun','freeze','shield','power','guard','weak','burn','poison'].includes(k)&&dict(v)&&int(v.until,0,200000)&&Number.isFinite(v.value)&&v.value>=0&&v.value<=1000000&&int(v.stacks,1,3));
 });
}
