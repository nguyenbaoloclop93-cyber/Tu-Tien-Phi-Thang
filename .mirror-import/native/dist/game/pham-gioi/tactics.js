// R3 adapters reuse the live combat engine. Practice runs never commit their clone.
import {BALANCE,skillList,SKILLS} from '../adventure.js';
import {AREAS,ENEMIES} from '../world.js';
import {stats} from '../stats.js';
import {difficulty,STAGES} from '../data.js';
import {gate,foeStats,startBattle,battleSlice,nextBattleEvent,startFarm} from '../combat.js';
import {huntDefaults,estimatedWin} from '../hunt.js';
import {priorities,packCap} from '../encounters.js';
import {GOODS} from '../items.js';
import {availableGear} from '../equipment.js';
import {requirePeace} from '../optimization/resources.js';
import {reconcileState} from '../optimization/state.js';
import {stableHash} from '../optimization/deterministic.js';

export const TACTICAL_PROFILES=Object.freeze({
 attack:{name:'Công kích',tactic:'attack',hp:35,mp:20,retreat:0,maxPills:2,guard:30,target:'weak'},
 balanced:{name:'Cân bằng',tactic:'balanced',hp:42,mp:22,retreat:0,maxPills:2,guard:55,target:'weak'},
 defense:{name:'Phòng thủ',tactic:'defense',hp:65,mp:35,retreat:15,maxPills:3,guard:80,target:'danger'},
 economy:{name:'Tiết kiệm',tactic:'custom',hp:0,mp:0,retreat:25,maxPills:0,guard:65,target:'weak'},
 survival:{name:'Sinh tồn',tactic:'defense',hp:75,mp:45,retreat:20,maxPills:4,guard:85,target:'support'}
});
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;

export function configureTacticalProfile(c,id){
 requirePeace(c);
 if(!own(TACTICAL_PROFILES,id))throw Error('Phương án chiến đấu không hợp lệ.');
 const p=TACTICAL_PROFILES[id],skills=skillList(c);
 const preferred=id==='economy'?['shield','mend','slash']:id==='survival'||id==='defense'?['shield','mend']:['slash'];
 const priority=[...preferred.filter(k=>skills.includes(k)),...skills.filter(k=>!preferred.includes(k))];
 c.journey.tactic=p.tactic;c.journey.targetPriority=p.target;
 c.journey.strategy={priority,hp:p.hp,mp:p.mp,retreat:p.retreat,maxPills:p.maxPills,guard:p.guard};
 return {id,name:p.name,tactic:p.tactic,strategy:structuredClone(c.journey.strategy),target:p.target};
}

export function combatReadiness(c,enemyId,options={}){
 const e=own(ENEMIES,enemyId)?ENEMIES[enemyId]:null,s=stats(c),checks=[];
 const add=(id,label,met,current,target)=>checks.push({id,label,met,current,target});
 const busy=!!(c.battle||c.journey.farm.active||c.dao.study||c.trades.mine||c.trades.queue.some(x=>x.mode==='active'&&['QUEUED','RUNNING'].includes(x.status)));
 add('idle','Kết thúc hoạt động chủ động',!busy,busy?1:0,0);
 const message=gate(c,e,c.lastAt);
 add('opponent',message||'Đối thủ có thể khiêu chiến',!message,Number(!message),1);
 const minHp=options.minHp??25,minMp=options.minMp??0,minPills=options.minPills??0;
 if(!int(minHp,25,100)||!int(minMp,0,100)||!int(minPills,0,99))throw Error('Ngưỡng chuẩn bị chiến đấu không hợp lệ.');
 add('hp','Sinh mệnh dự trữ',c.hp>=Math.ceil(s.hp*minHp/100),c.hp,Math.ceil(s.hp*minHp/100));
 add('mp','Linh lực dự trữ',c.journey.mp>=Math.ceil(s.mana*minMp/100),c.journey.mp,Math.ceil(s.mana*minMp/100));
 add('bag','Chỗ trống trang bị',availableGear(c)>0,availableGear(c),1);
 const usablePills=c.journey.locked.hpPill?0:c.inventory.hpPill||0;
 add('pills','Hồi Xuân Đan khả dụng',usablePills>=minPills,usablePills,minPills);
 if(e&&['boss','hidden'].includes(e.rank))add('bossConsent','Cho phép khiêu chiến Boss',options.allowBoss===true,Number(options.allowBoss===true),1);
 return {ready:checks.every(x=>x.met),checks,blockers:checks.filter(x=>!x.met),enemy:enemyId};
}

export function enemyAnalysis(c,enemyId){
 if(!own(ENEMIES,enemyId))throw Error('Không tìm thấy đối thủ.');
 const e=ENEMIES[enemyId],foe=foeStats(c,enemyId),hero=stats(c),factor=difficulty(c);
 const loot=e.loot.filter(row=>!row.condition||row.condition==='win'||row.condition===e.rank).map(row=>{
  const effectiveChance=row.chance>=1?1:Math.min(.95,Math.max(0,row.chance*Math.sqrt(factor.reward)*(c.talent==='duyen'?1.12:1)));
  return {id:row.id,catalogChance:row.chance,effectiveChance,min:row.min,max:row.max,expectedOnVictory:effectiveChance*(row.min+row.max)/2};
 });
 return {id:enemyId,name:e.name,area:e.area,rank:e.rank,element:e.element,role:e.role||'attack',stats:foe,
  skills:e.skills.map(id=>({id,...SKILLS[id]})),phase:e.phase||null,
  phaseThreshold:['boss','hidden'].includes(e.rank)?.5:null,
  warningThreshold:['boss','hidden'].includes(e.rank)?.7:null,
  estimatedWin:estimatedWin(c,hero,foe,1),estimateIsGuarantee:false,loot,
  mitigationFraction:1-(25*(1+.12*c.stage))/(25*(1+.12*c.stage)+Math.max(0,hero.def*(1-foe.pierce))),
  readiness:combatReadiness(c,enemyId,{allowBoss:true})};
}

// Read-only practice uses independently derived seeds, not the next live roll.
// No time advance, cultivation, automation, live reward or live receipt is returned.
export function simulateCombat(c,enemyId,options={}){
 const trials=options.trials??3,size=options.size??1,profile=options.profile??null;
 if(!int(trials,1,8)||!int(size,1,packCap(STAGES[c.stage].realm))||profile!==null&&!own(TACTICAL_PROFILES,profile))throw Error('Thiết lập đấu thử không hợp lệ.');
 requirePeace(c);
 const readiness=combatReadiness(c,enemyId,{allowBoss:true});
 if(!readiness.ready)throw Error(readiness.blockers.map(x=>x.label).join(' · '));
 const rows=[];
 for(let i=0;i<trials;i++){
  const copy=structuredClone(c);if(profile)configureTacticalProfile(copy,profile);
  copy.rng=stableHash(c.seed+'/r3-practice/'+enemyId+'/'+i);
  const inventory={...copy.inventory},beforeStones=BigInt(copy.stones);
  startBattle(copy,enemyId,c.lastAt,false,size);
  const b=copy.battle;let events=0,clock=c.lastAt;
  while(copy.battle&&events<4096){
   const part=Math.max(0,nextBattleEvent(copy.battle)-copy.battle.elapsed);
   battleSlice(copy,part,clock);clock+=part;events++;
  }
  if(copy.battle)throw Error('Đấu thử vượt giới hạn xử lý; nhân vật thật không thay đổi.');
  const last=copy.journey.lastFight;
  const consumed=Object.fromEntries(Object.keys(inventory).map(id=>[id,Math.max(0,inventory[id]-(copy.inventory[id]||0))]).filter(([,n])=>n>0));
  const consumableValue=Object.entries(consumed).reduce((sum,[id,n])=>sum+BigInt(GOODS[id]?.buy??GOODS[id]?.price??0)*BigInt(n),0n);
  rows.push({result:last.result,elapsed:last.elapsed,actions:last.actions||0,pills:b.pills,hpRemaining:b.p.hp,hpMax:b.p.s.hp,
   damageDealt:last.damageDealt||0,damageTaken:last.damageTaken||0,damageSources:last.damageSources||{},
   consumed,estimatedNetStones:String(BigInt(copy.stones)-beforeStones-consumableValue),
   lines:structuredClone(last.lines),events});
 }
 return {enemy:enemyId,trials,size,profile,practice:true,liveRewards:false,usesLiveNextRng:false,
  wins:rows.filter(x=>x.result==='win').length,losses:rows.filter(x=>x.result==='loss').length,
  retreat:rows.filter(x=>x.result==='retreat').length,meanElapsed:rows.reduce((n,x)=>n+x.elapsed,0)/trials,
  meanPills:rows.reduce((n,x)=>n+x.pills,0)/trials,
  meanNetStones:String(rows.reduce((n,x)=>n+BigInt(x.estimatedNetStones),0n)/BigInt(trials)),rows};
}

export function configureTargetHunt(c,options={}){
 requirePeace(c);
 const p={...huntDefaults,...options};
 if(!['normal','elite','boss','material','stones','safe','challenge','adaptive'].includes(p.mode)||!int(p.size,1,packCap(STAGES[c.stage].realm))||
  !int(p.minHp,25,100)||!int(p.minMp,0,100)||!int(p.reserve,0,9999)||!int(p.minWin,0,100)||
  !int(p.minutes,0,525600)||!int(p.killGoal,0,100000)||!int(p.stoneGoal,0,999999999)||!int(p.itemGoal,0,99999999)||
  !(p.item===''||own(GOODS,p.item)))throw Error('Mục tiêu săn không hợp lệ.');
 if(p.mode==='boss'&&options.allowBoss!==true)throw Error('Cần bật quyền khiêu chiến Boss cho mục tiêu này.');
 if(p.mode==='material'&&(!p.item||!AREAS[c.journey.area].enemies.some(id=>ENEMIES[id].loot.some(x=>x.id===p.item))))throw Error('Khu vực hiện tại không có nguồn vật phẩm săn đã chọn.');
 if(options.maxBattles!==undefined&&!int(options.maxBattles,1,BALANCE.maxHunts))throw Error('Số trận tối đa không hợp lệ.');
 const policy=Object.fromEntries(Object.keys(huntDefaults).map(k=>[k,p[k]]));
 c.journey.farm.policy=policy;
 if(options.maxBattles!==undefined)c.journey.farm.max=options.maxBattles;
 return structuredClone(policy);
}

export function startTargetHunt(c,options={}){
 const copy=structuredClone(c);const policy=configureTargetHunt(copy,options);startFarm(copy,c.lastAt);reconcileState(c,copy);return policy;
}

export function combatHistoryView(c){
 const fight=c.journey.lastFight,session=c.journey.farm.session;
 return {lastFight:fight?structuredClone(fight):null,session:structuredClone(session),
  winRate:session.battles?session.wins/session.battles:null,
  netStones:String(BigInt(session.stones)-BigInt(session.spent)),
  hourlyNetStones:session.elapsed?String((BigInt(session.stones)-BigInt(session.spent))*3600000n/BigInt(session.elapsed)):null,
  profitExcludesConsumableReplacement:true,
  historyCoverage:'Trận gần nhất và phiên săn hiện tại; không suy đoán các trận chưa ghi.'};
}
