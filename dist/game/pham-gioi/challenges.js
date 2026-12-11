import {startBattle,visit,retreat} from '../combat.js';
import {startTowerChallenge,towerFloorInfo} from '../optimization/tower.js';
import {towerDefinition,stableHash} from '../optimization/deterministic.js';
import {dailyEncounterView,chooseDailyEncounter} from '../optimization/events.js';
import {requirePeace,credit} from '../optimization/resources.js';
import {feedCompanion} from '../optimization/adapter.js';
import {BATTLE_FORMATIONS,BEAST_SPECIES} from '../companions.js';
import {AREAS,ENEMIES} from '../world.js';
import {addQi,BALANCE} from '../adventure.js';
import {stats} from '../stats.js';
import {equipmentCompletion} from './equipment.js';
import {validTime,integer,dict,reconcileState,appendJournal,dayAt} from '../optimization/state.js';

// These are rules over the existing 100-floor tower. They never add a floor,
// enemy, currency or repeat the tower's first-clear reward.
export const CHALLENGE_MODES=Object.freeze({
 standard:{id:'standard',name:'Ôn luyện vượt tháp',length:1,description:'Thắng một trận với đối thủ của tầng đã mở.'},
 no_pills:{id:'no_pills',name:'Không dùng đan',length:1,maxPills:0,description:'Thắng mà không dùng đan dược trong trận.'},
 light_gear:{id:'light_gear',name:'Khinh trang',length:1,maxGear:12,description:'Chỉ trang bị tối đa 12 ô trong suốt trận.'},
 fixed:{id:'fixed',name:'Nhất quán đạo lộ',length:3,fixed:true,description:'Thắng 3 tầng liên tiếp, giữ nguyên cấu hình và chiến thuật.'},
 endurance:{id:'endurance',name:'Tiết chế đan dược',length:3,maxPills:2,description:'Thắng 3 tầng liên tiếp, dùng tối đa 2 đan trong các trận thử thách.'},
 variety:{id:'variety',name:'Tam thức biến hóa',length:3,variety:true,description:'Thắng 3 tầng liên tiếp bằng 3 cấu hình khác nhau về trang bị, đồng hành hoặc chiến thuật.'},
 perfect:{id:'perfect',name:'Vượt tháp hoàn mỹ',length:1,maxPills:0,minHp:80,maxActions:40,description:'Thắng trong tối đa 40 hành động tổng, không dùng đan và còn ít nhất 80% HP.'},
 weekly:{id:'weekly',name:'Thí luyện luân phiên',length:1,description:'Mỗi tuần luân phiên Không dùng đan, Khinh trang hoặc Hoàn mỹ; giữ nguyên tiến trình tháp.'},
 masterwork:{id:'masterwork',name:'Thần binh hoàn thiện',length:1,masterwork:true,description:'Thắng bằng cấu hình có ít nhất một món đang mặc đạt +50, 25 sao và 3 ngọc cấp 5.'}
});
const RECENT_LIMIT=60,ENCOUNTER_HISTORY=90;
const text=(s,n=200)=>typeof s==='string'&&s.length<=n&&!/[\u0000-\u001f]/.test(s);
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const safeKey=s=>text(s,100)&&s.length>0&&!['__proto__','prototype','constructor'].includes(s);
const canonical=v=>Array.isArray(v)?v.map(canonical):dict(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;

// Compare the meaning of a configuration, not preset names or item instance IDs.
export function challengeConfiguration(c){
 const gear=Object.entries(c.journey.equipped).sort(([a],[b])=>a.localeCompare(b)).map(([slot,uid])=>{
  const g=c.journey.gear.find(x=>x.uid===uid);
  return [slot,g?{base:g.base,rarity:g.rarity,plus:g.plus,refine:g.refine||0,gems:g.gems||[],affix:g.affix||{}}:null];
 });
 const co=c.companions||{},active={};
 for(const [name,map] of [['Pet','pets'],['Puppet','puppets'],['Formation','formations'],['Artifact','artifacts']]){
  const id=co['active'+name];
  const state=id?structuredClone(co[map]?.[id]??null):null;
  // Energy and accumulated Qi change naturally during an otherwise fixed build.
  if(dict(state)){delete state.energy;delete state.qi;delete state.age;}
  active[name]=id?{id,state}:null;
 }
 return JSON.stringify(canonical({gear,active,tactic:c.journey.tactic,strategy:c.journey.strategy,targetPriority:c.journey.targetPriority||'weak',arts:c.dao?.arts||[],path:c.dao?.primary||null}));
}
export function newChallenges(){return {active:null,history:[],records:{},medals:{},encounters:[],encounterChain:{lastDay:-1,streak:0,kinds:[]},pendingEncounter:null,trail:null,stories:[],trailCompletions:0,sweep:null,sweepDay:{day:-1,started:0}};}
export function ensureChallenges(c){
 if(!c.phamGioi)c.phamGioi={version:1};
 if(c.phamGioi.version!==1)throw Error('Dữ liệu Phàm Giới thuộc phiên bản chưa được hỗ trợ.');
 if(!c.phamGioi.challenges)c.phamGioi.challenges=newChallenges();
 for(const [k,v] of Object.entries({pendingEncounter:null,trail:null,stories:[],trailCompletions:0,sweep:null,sweepDay:{day:-1,started:0}}))if(c.phamGioi.challenges[k]===undefined)c.phamGioi.challenges[k]=v;
 return c.phamGioi.challenges;
}
const current=c=>c.phamGioi?.challenges||newChallenges();
function ruleFor(mode,now){return mode==='weekly'?['no_pills','light_gear','perfect'][Math.floor(dayAt(now)/7)%3]:mode;}
function allowedFloor(c,floor,now){
 const info=towerFloorInfo(c,floor,now);
 if(!info||floor>(c.optimization?.tower.cleared||0)+1)throw Error('Chỉ chọn tầng đã vượt hoặc tầng kế tiếp trong 100 tầng.');
 if(!info.available)throw Error(info.reason);
 return info;
}
function beginRound(c,a,now){
 requirePeace(c);
 const floor=a.floor+a.completed,info=allowedFloor(c,floor,now),rule=CHALLENGE_MODES[a.rule],build=challengeConfiguration(c);
 if(rule.maxGear!==undefined&&Object.keys(c.journey.equipped).length>rule.maxGear)throw Error('Thử thách này chỉ cho phép tối đa '+rule.maxGear+' ô trang bị.');
 if(rule.masterwork&&equipmentCompletion(c).completed<1)throw Error('Cần ít nhất một món đang mặc đạt +50, 25 sao và 3 ngọc cấp 5.');
 if(rule.fixed&&a.builds.length&&build!==a.builds[0])throw Error('Cấu hình đã đổi; hãy khôi phục cấu hình ban đầu hoặc dừng thử thách.');
 if(rule.variety&&a.builds.includes(build))throw Error('Cần cấu hình khác về trang bị, đồng hành hoặc chiến thuật; đổi tên bộ không được tính.');
 if(c.optimization?.tower.active)throw Error('Hãy hoàn tất hoặc nhận thưởng trận tháp trước.');
 if(floor===(c.optimization?.tower.cleared||0)+1)startTowerChallenge(c,now);
 else{visit(c,info.area,now);startBattle(c,info.enemy,now,false,1);}
 // startTowerChallenge reconciles the character, so re-acquire the active state.
 const live=ensureChallenges(c).active;
 live.receipt=c.battle.receipt;live.enemy=info.enemy;live.roundStarted=now;live.currentBuild=build;live.waiting=false;
 live.startEvidence={hp:c.battle.p.hp,hpMax:c.battle.p.s.hp,mana:c.battle.p.mp,manaMax:c.battle.p.s.mana};
 return live;
}
export function startChallenge(c,input={},now=c.lastAt){
 if(!validTime(now)||!dict(input)||!own(CHALLENGE_MODES,input.mode||'standard'))throw Error('Thiết lập thí luyện không hợp lệ.');
 if(current(c).active)throw Error('Đang có thí luyện; hãy tiếp tục hoặc dừng trước.');
 if(['battle','waiting'].includes(current(c).sweep?.phase))throw Error('Hãy dừng chuỗi quét tháp trước khi bắt đầu thử thách.');
 requirePeace(c);
 const mode=input.mode||'standard',rule=ruleFor(mode,now),length=CHALLENGE_MODES[mode].length,floor=input.floor??Math.min(100,(c.optimization?.tower.cleared||0)+1);
 if(!integer(floor,1,100)||floor+length-1>100)throw Error('Chuỗi thử thách phải nằm trong 100 tầng hiện có.');
 const work=structuredClone(c),s=ensureChallenges(work);
 s.active={mode,rule,floor,length,completed:0,pills:0,started:now,roundStarted:now,receipt:null,enemy:null,currentBuild:'',builds:[],waiting:true};
 beginRound(work,s.active,now);
 appendJournal(work,'challenge',CHALLENGE_MODES[mode].name,'Tầng '+floor+' · '+length+' trận · huy chương không cộng thuộc tính',now);
 reconcileState(c,work);return structuredClone(c.phamGioi.challenges.active);
}
export function continueChallenge(c,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thời gian không hợp lệ.');
 const a=current(c).active;if(!a||!a.waiting)throw Error('Không có lượt thí luyện chờ tiếp tục.');
 const work=structuredClone(c);beginRound(work,work.phamGioi.challenges.active,now);reconcileState(c,work);return structuredClone(c.phamGioi.challenges.active);
}
function finishChallenge(c,a,result,reason,now){
 const s=ensureChallenges(c),row={mode:a.mode,rule:a.rule,floor:a.floor,length:a.length,completed:a.completed,pills:a.pills,result,reason,at:now};
 if(['failed','interrupted'].includes(result))row.analysis=analyzeChallengeFailure(c,a,reason);
 s.history.unshift(row);s.history.length=Math.min(RECENT_LIMIT,s.history.length);s.active=null;
 appendJournal(c,'challenge',CHALLENGE_MODES[a.mode].name,reason,now);return row;
}
export function cancelChallenge(c,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thời gian không hợp lệ.');
 const a=current(c).active;if(!a)return false;
 // Clear ownership before retreat: the ordinary battle still settles its own result once.
 finishChallenge(c,a,'cancelled','Đã dừng; chiến lợi phẩm và tầng đã vượt được giữ nguyên.',now);
 if(c.battle?.receipt===a.receipt)retreat(c,now);return true;
}
export function settleChallenges(c,now=c.lastAt){
 if(!validTime(now))return false;
 const encounterChanged=settleEncounterBranches(c,now);
 const sweepChanged=settleTowerSweep(c,now);
 const s=c.phamGioi?.challenges,a=s?.active;
 if(!a||a.waiting||c.battle?.receipt===a.receipt)return encounterChanged||sweepChanged;
 const f=c.journey.lastFight;
 if(!f||f.receipt!==a.receipt||f.id!==a.enemy||f.at<a.roundStarted){finishChallenge(c,a,'interrupted','Không tìm thấy kết quả khớp biên nhận trận thử thách.',now);return true;}
 const rule=CHALLENGE_MODES[a.rule],build=challengeConfiguration(c);
 let reason=f.result==='win'?'':f.result==='loss'?'Thất bại trong trận.':'Đã rút lui khỏi trận.';
 if(!reason&&build!==a.currentBuild)reason='Cấu hình thay đổi trong trận; không ghi huy chương.';
 if(!reason&&rule.maxGear!==undefined&&Object.keys(c.journey.equipped).length>rule.maxGear)reason='Vượt giới hạn trang bị.';
 if(!reason&&rule.maxPills!==undefined&&!integer(f.pills,0,1000))reason='Trận cũ thiếu thống kê đan dược; hãy thử lại bằng phiên bản hiện tại.';
 if(!reason&&rule.maxPills!==undefined&&a.pills+f.pills>rule.maxPills)reason='Vượt ngân sách '+rule.maxPills+' đan dược cho chuỗi.';
 if(!reason&&rule.minHp!==undefined&&(!integer(f.hpRemaining,0,10000000)||!integer(f.hpMax,1,10000000)||f.hpRemaining*100<rule.minHp*f.hpMax))reason='HP cuối trận chưa đạt '+rule.minHp+'%.';
 if(!reason&&rule.maxActions!==undefined&&(!integer(f.actions)||f.actions>rule.maxActions))reason='Vượt giới hạn '+rule.maxActions+' hành động tổng.';
 if(reason){finishChallenge(c,a,'failed',reason,now);return true;}
 a.completed++;a.pills+=integer(f.pills,0,1000)?f.pills:0;a.builds.push(a.currentBuild);
 const key=a.mode+':'+(a.floor+a.completed-1),old=s.records[key],hp=integer(f.hpRemaining)?f.hpRemaining:null;
 if(!old||f.elapsed<old.elapsed||f.elapsed===old.elapsed&&(f.actions||0)<old.actions)s.records[key]={floor:a.floor+a.completed-1,mode:a.mode,elapsed:f.elapsed,actions:f.actions||0,pills:integer(f.pills)?f.pills:null,hpRemaining:hp,at:f.at};
 if(a.completed===a.length){
  const medal=a.mode+':'+a.floor;
  if(!own(s.medals,medal))s.medals[medal]={mode:a.mode,floor:a.floor,rule:a.rule,at:now};
  finishChallenge(c,a,'completed','Hoàn thành '+a.length+' trận · đã ghi huy chương; không nhân đôi thưởng tháp.',now);
 }else{a.receipt=null;a.enemy=null;a.currentBuild='';a.waiting=true;}
 return true;
}
export function challengeView(c,now=c.lastAt){
 const s=current(c),cleared=c.optimization?.tower.cleared||0;
 return {totalFloors:100,cleared,highestAvailable:Math.min(100,cleared+1),active:structuredClone(s.active),modes:Object.values(CHALLENGE_MODES).map(m=>({...m,rule:ruleFor(m.id,now)})),records:structuredClone(Object.values(s.records)),medals:structuredClone(Object.values(s.medals)),history:structuredClone(s.history),sweep:structuredClone(s.sweep||null),sweepLimit:{perRun:10,perDay:20,startedToday:s.sweepDay?.day===dayAt(now)?s.sweepDay.started:0},rewardNote:'Chiến lợi phẩm trận đấu theo luật hiện tại. Thưởng lần đầu mỗi tầng do Vấn Đạo Tháp quản lý; huy chương không cộng chỉ số.'};
}

export function startTowerSweep(c,input={},now=c.lastAt){
 if(!dict(input)||!validTime(now)||!integer(input.floor,1,100)||!integer(input.repeats,1,10))throw Error('Chọn tầng đã vượt và từ 1 đến 10 lượt quét.');
 requirePeace(c);const old=current(c);
 if(old.active||old.pendingEncounter||c.optimization?.tower.active||['battle','waiting'].includes(old.sweep?.phase))throw Error('Hãy hoàn tất hoặc dừng thí luyện/cơ duyên đang chạy trước.');
 if(input.floor>(c.optimization?.tower.cleared||0))throw Error('Chỉ quét các tầng Vấn Đạo Tháp đã vượt.');
 const offline=input.offline??false,maxLosses=input.maxLosses??1,maxPills=input.maxPills??input.repeats*2,minHp=input.minHp??50;
 if(typeof offline!=='boolean'||!integer(maxLosses,1,3)||!integer(maxPills,0,200)||!integer(minHp,25,100))throw Error('Giới hạn an toàn của chuỗi quét không hợp lệ.');
 const work=structuredClone(c),s=ensureChallenges(work);
 s.sweep={floor:input.floor,total:input.repeats,completed:0,wins:0,losses:0,retreats:0,pills:0,maxLosses,maxPills,minHp,offline,phase:'waiting',receipt:null,enemy:null,started:now,roundStarted:now,nextAt:now,reason:'',stopAfterCurrent:false};
 if(!runTowerSweep(work,now,false))throw Error(work.phamGioi.challenges.sweep.reason||'Chưa thể bắt đầu quét tháp.');
 appendJournal(work,'tower','Chuỗi quét Vấn Đạo Tháp',input.repeats+' trận thật tại tầng '+input.floor+' · tối đa '+maxPills+' đan · ngoại tuyến '+(offline?'bật':'tắt'),now);
 reconcileState(c,work);return structuredClone(c.phamGioi.challenges.sweep);
}
export function settleTowerSweep(c,now=c.lastAt){
 const s=c.phamGioi?.challenges,x=s?.sweep;if(!x||x.phase!=='battle'||c.battle?.receipt===x.receipt||!validTime(now))return false;
 const f=c.journey.lastFight;
 if(!f||f.receipt!==x.receipt||f.id!==x.enemy||f.at<x.roundStarted){x.phase='stopped';x.reason='Không tìm thấy kết quả khớp biên nhận; chuỗi đã dừng.';return true;}
 if(!integer(f.pills,0,20)){x.phase='stopped';x.reason='Trận cũ thiếu thống kê đan; chuỗi đã dừng để giữ giới hạn.';return true;}
 x.completed++;x.pills+=f.pills;x.wins+=Number(f.result==='win');x.losses+=Number(f.result==='loss');x.retreats+=Number(f.result==='retreat');x.receipt=null;x.enemy=null;
 if(x.stopAfterCurrent){x.phase='cancelled';x.reason='Đã hoàn tất trận hiện tại và dừng mở lượt mới theo yêu cầu.';}
 else if(x.pills>x.maxPills||x.losses+x.retreats>=x.maxLosses){x.phase='stopped';x.reason=x.pills>x.maxPills?'Đã chạm giới hạn đan dược.':'Đã chạm giới hạn thua hoặc rút lui.';}
 else if(x.completed>=x.total){x.phase='completed';x.reason='Đã hoàn tất '+x.completed+' lượt quét bằng chiến đấu thật.';}
 else{x.phase='waiting';x.nextAt=f.at+BALANCE.delay;x.reason='Chờ lượt kế tiếp.';}
 if(x.phase!=='waiting')appendJournal(c,'tower','Dừng chuỗi quét',x.reason,now);
 return true;
}
export function runTowerSweep(c,now=c.lastAt,offline=false){
 if(!validTime(now)||typeof offline!=='boolean')throw Error('Mốc điều phối quét tháp không hợp lệ.');
 settleTowerSweep(c,now);const x=c.phamGioi?.challenges?.sweep;
 if(!x||x.phase!=='waiting'||now<x.nextAt)return false;
 if(offline&&!x.offline){x.reason='Ngoại tuyến đã tắt; chờ trở lại để tiếp tục.';return false;}
 try{
  requirePeace(c);
  if(c.hp*100<stats(c).hp*x.minHp)throw Error('Chờ sinh mệnh đạt '+x.minHp+'%.');
  const work=structuredClone(c),s=ensureChallenges(work),a=s.sweep,day=Math.max(dayAt(now),s.sweepDay.day),info=towerFloorInfo(work,a.floor,now);
  if(a.floor>(work.optimization?.tower.cleared||0)||!info)throw Error('Tầng quét không còn phù hợp với tiến trình.');
  if(!info.available)throw Error(info.reason);
  if(day!==s.sweepDay.day)s.sweepDay={day,started:0};
  if(s.sweepDay.started>=20)throw Error('Đã dùng đủ 20 lượt quét hôm nay.');
  if(work.optimization?.tower.active)throw Error('Còn phần thưởng tháp lần đầu đang chờ nhận.');
  visit(work,info.area,now);startBattle(work,info.enemy,now,false,1);
  work.battle.strategy.maxPills=Math.min(work.battle.strategy.maxPills,Math.max(0,a.maxPills-a.pills));
  a.phase='battle';a.receipt=work.battle.receipt;a.enemy=info.enemy;a.roundStarted=now;a.reason='Đang quét bằng chiến đấu thật.';s.sweepDay.started++;
  reconcileState(c,work);return true;
 }catch(error){
  x.reason=String(error.message||error).slice(0,180);
  const state=c.phamGioi.challenges,day=dayAt(now),bossReady=c.journey.bosses[towerDefinition(x.floor)?.enemy]?.next||0;
  // Persist blocked retries so splitting advance into smaller calls cannot
  // change the next attempt time or repeatedly evaluate the same instant.
  const dayRetry=state.sweepDay?.day===day&&state.sweepDay.started>=20?(day+1)*86400000-7*3600000:0;
  x.nextAt=Math.min(8640000000000000,Math.max(now+5000,dayRetry,bossReady));
  if(x.nextAt<=now){x.phase='stopped';x.reason='Mốc thời gian đã chạm giới hạn an toàn.';}
  return false;
 }
}
export function nextTowerSweepEvent(c,now=c.lastAt,offline=false){
 const x=c.phamGioi?.challenges?.sweep;
 if(!x||x.phase!=='waiting'||offline&&!x.offline)return null;
 return Math.max(now,x.nextAt);
}
export function cancelTowerSweep(c,now=c.lastAt,{finishCurrent=false}={}){
 if(!validTime(now)||typeof finishCurrent!=='boolean')throw Error('Mốc hoặc chế độ dừng quét không hợp lệ.');
 const x=c.phamGioi?.challenges?.sweep;if(!x||!['waiting','battle'].includes(x.phase))return false;
 if(finishCurrent&&x.phase==='battle'&&c.battle?.receipt===x.receipt){
  if(x.stopAfterCurrent)return false;
  x.stopAfterCurrent=true;x.reason='Đã yêu cầu dừng sau khi trận hiện tại kết thúc.';
  appendJournal(c,'tower','Dừng sau trận hiện tại',x.reason,now);return true;
 }
 const receipt=x.receipt;x.phase='cancelled';x.reason='Đã dừng theo yêu cầu; giữ kết quả và vật phẩm đã nhận.';
 if(c.battle?.receipt===receipt)retreat(c,now);
 appendJournal(c,'tower','Dừng chuỗi quét',x.reason,now);return true;
}

const TRAIL_NEXT=Object.freeze({cultivation:'phenomenon',herb:'beast',ruins:'cultivation',phenomenon:'ruins',beast:'herb'});
const ENCOUNTER_NAMES={cultivation:'Linh quang tu luyện',herb:'Linh dược hiện thế',ruins:'Di tích cổ',merchant:'Hành thương',phenomenon:'Thiên tượng',beast:'Dấu vết linh thú'};
const APPROACHES=['accept','resolve','decline','companion','formation','battle','follow','continue_trail','personal'];
function companionFor(c){
 const pets=c.companions?.pets||{},ids=[c.companions?.activePet,...Object.keys(pets)];
 return ids.find(id=>id&&pets[id]?.level<60&&c.optimization?.companionExpedition?.id!==id)||null;
}
function encounterEnemy(c,id){const area=AREAS[c.journey.area],pool=area.enemies.filter(e=>ENEMIES[e].rank==='normal');return pool[stableHash(c.seed+'/'+id+'/trial')%pool.length];}
function recordApproach(c,offer,approach,now){
 const s=ensureChallenges(c),day=dayAt(now);
 if(approach!=='decline'){
  const chain=s.encounterChain;
  if(day>chain.lastDay){chain.streak=day===chain.lastDay+1?Math.min(3650,chain.streak+1):1;chain.lastDay=day;}
  if(!chain.kinds.includes(offer.kind))chain.kinds.push(offer.kind);
 }
 s.encounters.unshift({id:offer.id,kind:offer.kind,approach,at:now});s.encounters.length=Math.min(ENCOUNTER_HISTORY,s.encounters.length);
 recordEncounterOutcome(s,offer.kind,approach,now);
}
function recordStory(s,row){if(s.stories===undefined)s.stories=[];s.stories.unshift(row);s.stories.length=Math.min(30,s.stories.length);}
function canCredit(c,reward){return Object.entries(reward.items).every(([id,n])=>(c.inventory[id]||0)+n<=999999999);}
function grantEncounterReward(c,reward){
 if(!canCredit(c,reward))throw Error('Túi vật phẩm đầy; phần thưởng đã được giữ lại.');
 for(const [id,n] of Object.entries(reward.items))credit(c,id,n);
 if(reward.qi!=='0')addQi(c,BigInt(reward.qi));
 if(reward.mind)c.dao.mind=Math.min(100,c.dao.mind+reward.mind);
}
function validDeferredReward(kind,r){
 if(!dict(r)||r.stones!==0||!dict(r.items)||typeof r.qi!=='string'||!/^\d{1,6}$/.test(r.qi)||BigInt(r.qi)>200000n||!integer(r.mind,0,1))return false;
 const items=kind==='herb'?{herb:2}:kind==='ruins'?{mat01:1}:kind==='beast'?{beastCore:1}:{};
 return Object.keys(r.items).length===Object.keys(items).length&&Object.entries(items).every(([id,n])=>r.items[id]===n)&&(kind==='cultivation'||r.qi==='0')&&r.mind===Number(kind==='phenomenon');
}
export function encounterChoices(c,now=c.lastAt){
 const base=dailyEncounterView(c,now),s=current(c),pet=companionFor(c),formation=c.companions?.activeFormation,matching=!!(formation&&c.companions.formations[formation]&&BATTLE_FORMATIONS[formation]?.element===c.root);
 return {...base,chain:structuredClone(s.encounterChain),history:structuredClone(s.encounters),pending:structuredClone(s.pendingEncounter||null),trail:structuredClone(s.trail||null),personal:structuredClone(s.personalEncounter||null),stories:structuredClone(s.stories||[]),trailCompletions:s.trailCompletions||0,offers:base.offers.map(o=>{
  const enemy=encounterEnemy(c,o.id),approaches=[
   {id:'accept',name:'Đón nhận',description:'Nhận phần thưởng cơ duyên gốc.',available:!o.claimed},
   ...(o.kind!=='merchant'?[
    {id:'resolve',name:'Rèn đạo tâm',description:'Đổi toàn bộ phần thưởng cơ duyên này lấy 1 đạo tâm, tối đa 100.',available:!o.claimed&&c.dao.resolve<100},
    {id:'personal',name:'Khảo nghiệm theo đạo lộ',description:personalEncounterTask(c,o.kind).description+' Hoàn thành để nhận phần thưởng cơ duyên gốc đã giữ.',available:!o.claimed&&!s.personalEncounter,task:personalEncounterTask(c,o.kind)},
    {id:'follow',name:'Lần theo cơ duyên',description:'Giữ lại phần thưởng này; gặp '+ENCOUNTER_NAMES[TRAIL_NEXT[o.kind]]+' trong 7 ngày để nhận cả hai. Có thể dừng và lấy lại thưởng gốc.',available:!o.claimed&&!s.trail},
    {id:'battle',name:'Khảo nghiệm chiến đấu',description:'Thắng '+ENEMIES[enemy].name+' để nhận phần thưởng cơ duyên. Thua hoặc rút lui bỏ lỡ phần thưởng này; chiến lợi phẩm trận theo luật gốc.',enemy,available:!o.claimed&&!s.pendingEncounter&&!['battle','waiting'].includes(s.sweep?.phase)}
   ]:[]),
   {id:'companion',name:'Đồng hành lĩnh ngộ',description:pet?'Nhận cơ duyên và cho '+BEAST_SPECIES[pet].name+' ăn: 2 linh thạch + 2 Hồi Xuân Thảo → 50 tu vi linh thú; cộng chi phí gốc của cơ duyên nếu có.':'Cần linh thú chưa cấp 60, không đang thám hiểm.',target:pet,cost:{stones:2+Math.max(0,-o.reward.stones),items:{herb04_hoi_xuan:2}},available:!o.claimed&&!!pet&&BigInt(c.stones)>=BigInt(2+Math.max(0,-o.reward.stones))&&(c.inventory.herb04_hoi_xuan||0)>=2},
   ...(o.kind==='ruins'?[{id:'formation',name:'Giải trận di tích',description:'Cần trận pháp đang dùng cùng ngũ hành linh căn. Đổi 1 Cường Hóa Thạch của cơ duyên lấy 1 minh tâm.',available:!o.claimed&&matching&&c.dao.mind<100}]:[]),
   ...(s.trail&&s.trail.requiredKind===o.kind&&dayAt(now)<=s.trail.expiresDay?[{id:'continue_trail',name:'Tiếp nối cơ duyên',description:'Nhận phần thưởng cơ duyên này và phần thưởng gốc đã giữ; không cộng thêm phần thưởng ngoài hai cơ duyên.',available:!o.claimed}]:[]),
   {id:'decline',name:'Bỏ qua',description:'Không nhận thưởng và không tốn tài nguyên.',available:!o.claimed}
  ];
  return {...o,reserved:s.pendingEncounter?.id===o.id||s.trail?.sourceId===o.id||s.personalEncounter?.id===o.id,approaches};
 })};
}
export function chooseEncounterApproach(c,id,approach,now=c.lastAt){
 if(!validTime(now)||!APPROACHES.includes(approach))throw Error('Lựa chọn cơ duyên không hợp lệ.');
 requirePeace(c);
 const offer=dailyEncounterView(c,now).offers.find(x=>x.id===id);
 if(!offer)throw Error('Cơ duyên đã đổi ngày; hãy xem lại.');
 if(offer.claimed)return {duplicate:true,id,approach:current(c).encounters.find(x=>x.id===id)?.approach||offer.choice};
 const view=encounterChoices(c,now).offers.find(o=>o.id===id),option=view.approaches.find(a=>a.id===approach);
 if(!option?.available)throw Error('Chưa đủ điều kiện cho cách xử lý cơ duyên này.');
 const work=structuredClone(c),before={qi:c.qi,mind:c.dao.mind,resolve:c.dao.resolve,inventory:structuredClone(c.inventory),received:structuredClone(c.journey.received)},s=ensureChallenges(work);
 // The original deterministic offer is the single receipt authority. The
 // optional approach replaces its reward on the same cloned transaction.
 const reserved=['follow','battle','personal'].includes(approach),result=chooseDailyEncounter(work,id,approach==='decline'||reserved?'decline':'accept',now);
 if(approach==='resolve'||approach==='formation'){
  work.qi=before.qi;work.dao.mind=before.mind;
  for(const item of Object.keys(offer.reward.items)){
   if(Object.hasOwn(before.inventory,item))work.inventory[item]=before.inventory[item];else delete work.inventory[item];
   if(Object.hasOwn(before.received,item))work.journey.received[item]=before.received[item];else delete work.journey.received[item];
  }
  if(approach==='resolve')work.dao.resolve=Math.min(100,before.resolve+1);else work.dao.mind=Math.min(100,before.mind+1);
  appendJournal(work,'encounter',approach==='resolve'?'Rèn đạo tâm':'Giải trận di tích','Đổi phần thưởng '+id+' lấy 1 '+(approach==='resolve'?'đạo tâm':'minh tâm')+'.',now);
 }
 if(approach==='companion')feedCompanion(work,option.target,now);
 if(approach==='follow'){
  s.trail={sourceId:id,kind:offer.kind,requiredKind:TRAIL_NEXT[offer.kind],reward:structuredClone(offer.reward),started:now,expiresDay:dayAt(now)+7};
  appendJournal(work,'encounter','Lần theo cơ duyên','Đã giữ phần thưởng '+id+'; tìm '+ENCOUNTER_NAMES[s.trail.requiredKind]+'.',now);
 }
 if(approach==='continue_trail'){
  recordEncounterOutcome(s,s.trail.kind,'trail_complete',now);
  grantEncounterReward(work,s.trail.reward);recordStory(s,{sourceId:s.trail.sourceId,destinationId:id,result:'completed',at:now});s.trailCompletions=Math.min(3650,s.trailCompletions+1);s.trail=null;
  appendJournal(work,'encounter','Cơ duyên tiếp nối','Nhận đủ hai phần thưởng gốc; đã ghi dấu hoàn thành chuỗi.',now);
 }
 if(approach==='battle'){
  startBattle(work,option.enemy,now,false,1);
  s.pendingEncounter={id,kind:offer.kind,reward:structuredClone(offer.reward),receipt:work.battle.receipt,enemy:option.enemy,started:now,phase:'battle',wonAt:null,reason:''};
  appendJournal(work,'encounter','Khảo nghiệm cơ duyên',ENEMIES[option.enemy].name+' · chỉ nhận cơ duyên khi thắng trận.',now);
 }
 if(approach==='personal')s.personalEncounter={id,kind:offer.kind,reward:structuredClone(offer.reward),task:structuredClone(option.task),started:now,phase:'task',completedAt:null,reason:'Đã giữ phần thưởng gốc; hoàn thành mục tiêu đạo lộ.'};
 recordApproach(work,offer,approach,now);
 reconcileState(c,work);return {...result,approach,reserved,reward:reserved?null:approach==='resolve'?{resolve:1}:approach==='formation'?{mind:1}:result.reward};
}
export function refundEncounterTrail(c,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thời gian không hợp lệ.');
 requirePeace(c);const trail=current(c).trail;if(!trail)return {duplicate:true};
 const work=structuredClone(c),s=ensureChallenges(work);grantEncounterReward(work,s.trail.reward);recordEncounterOutcome(s,s.trail.kind,'trail_return',now);recordStory(s,{sourceId:s.trail.sourceId,destinationId:null,result:'returned',at:now});s.trail=null;
 appendJournal(work,'encounter','Thu hồi cơ duyên','Nhận lại phần thưởng gốc đã giữ; không thêm thưởng chuỗi.',now);reconcileState(c,work);return {duplicate:false,reward:structuredClone(trail.reward)};
}
export function settleEncounterBranches(c,now=c.lastAt){
 if(!validTime(now))return false;
 const personalChanged=settlePersonalEncounter(c,now),s=c.phamGioi?.challenges,p=s?.pendingEncounter;if(!p)return personalChanged;
 if(p.phase==='battle'){
  if(c.battle?.receipt===p.receipt)return personalChanged;
  const f=c.journey.lastFight;
  if(!f||f.receipt!==p.receipt||f.id!==p.enemy||f.at<p.started||f.result!=='win'){
   recordEncounterOutcome(s,p.kind,'battle_lost',now);recordStory(s,{sourceId:p.id,destinationId:null,result:'lost',at:now});s.pendingEncounter=null;
   appendJournal(c,'encounter','Khảo nghiệm chưa thành','Không có chiến thắng khớp biên nhận; cơ duyên không được nhận.',now);return true;
  }
  p.phase='reward';p.wonAt=f.at;
 }
 if(!canCredit(c,p.reward)){const changed=p.reason!== 'Túi vật phẩm đầy; phần thưởng đã được giữ lại.';p.reason='Túi vật phẩm đầy; phần thưởng đã được giữ lại.';return changed;}
 grantEncounterReward(c,p.reward);
 recordEncounterOutcome(s,p.kind,'battle_won',now);
 const original=c.optimization?.encounters.offers.find(o=>o.id===p.id);if(original)original.choice='accept';
 recordStory(s,{sourceId:p.id,destinationId:p.receipt,result:'battle_won',at:now});s.pendingEncounter=null;
 appendJournal(c,'encounter','Khảo nghiệm thành công','Đã nhận phần thưởng cơ duyên '+p.id+' đúng một lần.',now);return true;
}
export function validateChallenges(c){
 const s=c.phamGioi?.challenges;if(s===undefined)return true;
 try{
  if(!dict(s)||!Array.isArray(s.history)||s.history.length>RECENT_LIMIT||!dict(s.records)||Object.keys(s.records).length>900||!dict(s.medals)||Object.keys(s.medals).length>900||!Array.isArray(s.encounters)||s.encounters.length>ENCOUNTER_HISTORY||!dict(s.encounterChain)||!validChallengeDevelopment(s))return false;
  const modes=CHALLENGE_MODES,validMode=m=>own(modes,m),kinds=['cultivation','herb','ruins','merchant','phenomenon','beast'];
  if(!s.history.every(r=>dict(r)&&validMode(r.mode)&&validMode(r.rule)&&integer(r.floor,1,100)&&r.length===modes[r.mode].length&&r.floor+r.length-1<=100&&integer(r.completed,0,r.length)&&integer(r.pills,0,3000)&&['completed','failed','cancelled','interrupted'].includes(r.result)&&text(r.reason,300)&&validTime(r.at)))return false;
  for(const [key,r] of Object.entries(s.records))if(!dict(r)||key!==r.mode+':'+r.floor||!validMode(r.mode)||!integer(r.floor,1,100)||!integer(r.elapsed,0,90000)||!integer(r.actions,0,10000)||!(r.pills===null||integer(r.pills,0,1000))||!(r.hpRemaining===null||integer(r.hpRemaining,0,10000000))||!validTime(r.at))return false;
  for(const [key,r] of Object.entries(s.medals))if(!dict(r)||key!==r.mode+':'+r.floor||!validMode(r.mode)||!validMode(r.rule)||!integer(r.floor,1,100)||r.floor+modes[r.mode].length-1>100||!validTime(r.at))return false;
  if(!s.encounters.every(r=>dict(r)&&text(r.id,80)&&/^\d+:[012]$/.test(r.id)&&kinds.includes(r.kind)&&APPROACHES.includes(r.approach)&&validTime(r.at))||new Set(s.encounters.map(r=>r.id)).size!==s.encounters.length)return false;
  if(s.trailCompletions!==undefined&&!integer(s.trailCompletions,0,3650))return false;
  if(s.stories!==undefined&&(!Array.isArray(s.stories)||s.stories.length>30||!s.stories.every(r=>dict(r)&&/^\d+:[012]$/.test(r.sourceId)&&text(r.sourceId,80)&&(r.destinationId===null||text(r.destinationId,180))&&['completed','returned','lost','battle_won','personal_complete','personal_return'].includes(r.result)&&validTime(r.at))))return false;
  const p=s.pendingEncounter;
  if(p!=null&&(!dict(p)||!text(p.id,80)||!/^\d+:[012]$/.test(p.id)||!own(TRAIL_NEXT,p.kind)||!validDeferredReward(p.kind,p.reward)||!text(p.receipt,180)||!p.receipt||!own(ENEMIES,p.enemy)||ENEMIES[p.enemy].rank!=='normal'||!validTime(p.started)||!['battle','reward'].includes(p.phase)||!text(p.reason,200)||(p.phase==='battle'?p.wonAt!==null:!validTime(p.wonAt)||p.wonAt<p.started)))return false;
  const trail=s.trail;
  if(trail!=null&&(!dict(trail)||!text(trail.sourceId,80)||!/^\d+:[012]$/.test(trail.sourceId)||!own(TRAIL_NEXT,trail.kind)||trail.requiredKind!==TRAIL_NEXT[trail.kind]||!validDeferredReward(trail.kind,trail.reward)||!validTime(trail.started)||trail.expiresDay!==dayAt(trail.started)+7))return false;
  const sd=s.sweepDay;
  if(sd!==undefined&&(!dict(sd)||!integer(sd.day,-1,100000001)||!integer(sd.started,0,20)||sd.day===-1&&sd.started!==0))return false;
  const x=s.sweep;
  if(x!=null){
   if(!dict(x)||!integer(x.floor,1,c.optimization?.tower.cleared||0)||!integer(x.total,1,10)||!integer(x.completed,0,x.total)||!integer(x.wins,0,x.total)||!integer(x.losses,0,x.total)||!integer(x.retreats,0,x.total)||x.wins+x.losses+x.retreats!==x.completed||!integer(x.maxLosses,1,3)||!integer(x.maxPills,0,200)||!integer(x.pills,0,200)||!integer(x.minHp,25,100)||typeof x.offline!=='boolean'||!['waiting','battle','completed','stopped','cancelled'].includes(x.phase)||!validTime(x.started)||!validTime(x.roundStarted)||x.roundStarted<x.started||!validTime(x.nextAt)||!text(x.reason,200)||!(x.receipt===null||text(x.receipt,180)&&x.receipt.length>0)||!(x.enemy===null||x.enemy===towerDefinition(x.floor)?.enemy))return false;
   if(x.phase==='battle'&&(x.receipt===null||x.enemy===null)||['waiting','completed'].includes(x.phase)&&(x.receipt!==null||x.enemy!==null)||x.phase==='completed'&&x.completed!==x.total)return false;
   if(x.stopAfterCurrent!==undefined&&typeof x.stopAfterCurrent!=='boolean')return false;
  }
  const ch=s.encounterChain;
  if(!integer(ch.lastDay,-1,100000001)||!integer(ch.streak,0,3650)||!Array.isArray(ch.kinds)||ch.kinds.length>6||new Set(ch.kinds).size!==ch.kinds.length||!ch.kinds.every(k=>kinds.includes(k)))return false;
  const a=s.active;if(a===null)return true;
  if(!dict(a)||!validMode(a.mode)||!validMode(a.rule)||a.rule==='weekly'||a.mode!=='weekly'&&a.mode!==a.rule||!integer(a.floor,1,100)||a.length!==modes[a.mode].length||a.floor+a.length-1>100||!integer(a.completed,0,a.length-1)||!integer(a.pills,0,3000)||!validTime(a.started)||!validTime(a.roundStarted)||a.roundStarted<a.started||typeof a.waiting!=='boolean'||!Array.isArray(a.builds)||a.builds.length!==a.completed||!a.builds.every(v=>text(v,65536))||!text(a.currentBuild,65536))return false;
  if(a.startEvidence!==undefined&&(!dict(a.startEvidence)||!['hp','hpMax','mana','manaMax'].every(k=>integer(a.startEvidence[k]))||a.startEvidence.hp>a.startEvidence.hpMax||a.startEvidence.mana>a.startEvidence.manaMax))return false;
  return a.waiting?a.receipt===null&&a.enemy===null&&a.currentBuild==='':text(a.receipt,180)&&a.receipt.length>0&&a.enemy===towerDefinition(a.floor+a.completed)?.enemy&&a.currentBuild.length>0;
 }catch{return false;}
}

function analyzeChallengeFailure(c,attempt,reason){
 const f=c.journey.lastFight,matched=!!f&&f.receipt===attempt.receipt&&f.id===attempt.enemy;
 if(!matched)return {observed:false,reason,facts:{},damageSources:{},recommendations:[{label:'Thử lại bằng một trận có biên nhận hiện tại.',jump:'pg:tab:tower'}]};
 const fact=n=>Number.isSafeInteger(n)&&n>=0?n:null;
 const facts={elapsed:fact(f.elapsed),pills:fact(f.pills),hpRemaining:fact(f.hpRemaining),hpMax:fact(f.hpMax),manaRemaining:fact(f.endedMana),hpStarted:fact(attempt.startEvidence?.hp),manaStarted:fact(attempt.startEvidence?.mana),damageDealt:fact(f.damageDealt),damageTaken:fact(f.damageTaken),enemyAttacks:fact(f.metrics?.enemyAttacks),playerDodges:fact(f.metrics?.playerDodges),playerAttacks:fact(f.metrics?.playerAttacks),enemyDodges:fact(f.metrics?.enemyDodges),enemyCrits:fact(f.metrics?.enemyCrits)},r=[];
 if(facts.elapsed>=85000)r.push({label:'Trận đã kéo dài gần giới hạn; so sánh phương án tăng sát thương trong đấu thử.',jump:'pg:tab:combat'});
 if(facts.enemyDodges>0&&facts.playerAttacks>0&&facts.enemyDodges/facts.playerAttacks>=.2)r.push({label:'Nhiều đòn bị né ('+facts.enemyDodges+'/'+facts.playerAttacks+'); xem thuộc tính chính xác và ưu tiên kỹ năng.',jump:'nav:forge'});
 if(facts.damageTaken!==null&&facts.damageDealt!==null&&facts.damageTaken>=Math.max(1,facts.damageDealt)||facts.hpRemaining===0)r.push({label:'Sát thương nhận lớn; đối chiếu phòng ngự, giảm thương và đan dự trữ.',jump:'pg:tab:equipment'});
 if(facts.manaRemaining===0)r.push({label:'Linh lực cuối trận đã hết; cân nhắc kỹ năng ít tốn linh lực hoặc ngưỡng hồi phục.',jump:'pg:tab:combat'});
 if(/đan|HP|hành động|Cấu hình|trang bị/.test(reason))r.unshift({label:'Điều kiện thử thách chưa đạt: '+reason,jump:'pg:tab:tower'});
 if(!r.length)r.push({label:'Đọc nhật ký và đấu thử cùng đối thủ trước khi thay cấu hình.',jump:'pg:tab:combat'});
 return {observed:true,reason,facts,damageSources:structuredClone(f.damageSources||{}),recommendations:r.slice(0,5),note:'Đây là gợi ý từ số liệu trận đã ghi, không phải kết luận chắc chắn về nguyên nhân hoặc cam kết chiến thắng.'};
}
export function challengeFailureReports(c){return current(c).history.filter(x=>x.analysis).map(x=>({at:x.at,mode:x.mode,floor:x.floor,...structuredClone(x.analysis)}));}
const ENDING_NAMES={accept:'Đón nhận',decline:'Bỏ qua',resolve:'Rèn đạo tâm',companion:'Đồng hành lĩnh ngộ',formation:'Giải trận',battle:'Nhận khảo nghiệm chiến đấu',follow:'Lần theo cơ duyên',continue_trail:'Tiếp nối cơ duyên',trail_complete:'Hoàn tất mạch cơ duyên',trail_return:'Nhận lại phần thưởng đã giữ',battle_won:'Vượt khảo nghiệm chiến đấu',battle_lost:'Lỡ khảo nghiệm chiến đấu',personal:'Nhận khảo nghiệm đạo lộ',personal_complete:'Hoàn tất khảo nghiệm đạo lộ',personal_return:'Dừng khảo nghiệm đạo lộ'};
const endingsFor=kind=>kind==='merchant'?['accept','decline','companion']:['accept','decline','resolve','companion','battle','follow','continue_trail','trail_complete','trail_return','battle_won','battle_lost','personal','personal_complete','personal_return',...(kind==='ruins'?['formation']:[])];
function recordEncounterOutcome(s,kind,ending,now){
 if(!Object.hasOwn(ENCOUNTER_NAMES,kind)||!endingsFor(kind).includes(ending))return;
 s.outcomes??={};const key=kind+':'+ending,row=s.outcomes[key]??={count:0,lastAt:now};row.count=Math.min(Number.MAX_SAFE_INTEGER,row.count+1);row.lastAt=now;
}
export function encounterOutcomeCatalog(c){
 const s=current(c),rows=[];
 for(const [kind,name] of Object.entries(ENCOUNTER_NAMES))for(const ending of endingsFor(kind)){
  const key=kind+':'+ending,record=s.outcomes?.[key],historical=s.encounters.some(x=>x.kind===kind&&x.approach===ending);
  rows.push({id:key,kind,kindName:name,ending,name:ENDING_NAMES[ending],seen:!!record||historical,count:record?.count??null,lastAt:record?.lastAt??null,historicalOnly:!record&&historical});
 }
 return {rows,seen:rows.filter(x=>x.seen).length,total:rows.length,note:'Kết cục chưa gặp được hiện rõ. Bộ đếm mới được giữ sau khi nhật ký 90 mục bị cắt; bằng chứng cũ chỉ đánh dấu đã gặp, không dựng số lần.'};
}
function personalEncounterTask(c,kind){
 const hpMax=stats(c).hp;
 if(c.hp<hpMax*.75)return {kind:'health',key:'',target:75,description:'Khôi phục sinh mệnh lên 75% để khắc phục điểm yếu hiện tại.'};
 if(kind==='phenomenon'&&c.dao.mind<100)return {kind:'mind',key:'',target:c.dao.mind+1,description:'Tăng minh tâm thêm 1 điểm theo hồ sơ hiện tại.'};
 const pet=c.companions.activePet;
 if(kind==='beast'&&pet&&c.companions.pets[pet].level<60)return {kind:'pet',key:pet,target:c.companions.pets[pet].level+1,description:'Bồi dưỡng '+BEAST_SPECIES[pet].name+' thêm 1 cấp.'};
 if(kind==='ruins'){
  const gear=Object.values(c.journey.equipped).map(uid=>c.journey.gear.find(g=>g.uid===uid)).filter(g=>g&&g.plus<50).sort((a,b)=>a.plus-b.plus)[0];
  if(gear)return {kind:'gear',key:gear.uid,target:gear.plus+1,description:'Cường hóa món đang mặc '+gear.uid+' thêm 1 cấp thành công.'};
  if(Object.keys(c.journey.equipped).length<30)return {kind:'equipped',key:'',target:Object.keys(c.journey.equipped).length+1,description:'Bổ sung 1 ô trang bị đang trống.'};
 }
 return {kind:'wins',key:'',target:Math.min(Number.MAX_SAFE_INTEGER,c.wins+1),description:'Giành thêm 1 trận thắng sau khi nhận khảo nghiệm.'};
}
function personalTaskValue(c,t){return t.kind==='health'?Math.floor(c.hp*100/stats(c).hp):t.kind==='mind'?c.dao.mind:t.kind==='pet'?c.companions.pets[t.key]?.level||0:t.kind==='gear'?c.journey.gear.find(x=>x.uid===t.key)?.plus||0:t.kind==='equipped'?Object.keys(c.journey.equipped).length:c.wins;}
export function personalEncounterView(c){const p=current(c).personalEncounter;if(!p)return null;return {...structuredClone(p),current:personalTaskValue(c,p.task),taskComplete:personalTaskValue(c,p.task)>=p.task.target};}
function settlePersonalEncounter(c,now){
 const s=c.phamGioi?.challenges,p=s?.personalEncounter;if(!p)return false;
 if(p.phase==='task'&&personalTaskValue(c,p.task)>=p.task.target){p.phase='reward';p.completedAt=now;p.reason='Đã hoàn thành, đang nhận phần thưởng gốc.';}
 if(p.phase!=='reward')return false;
 if(!canCredit(c,p.reward)){p.reason='Túi đầy; giữ nguyên phần thưởng đã hoàn thành.';return false;}
 grantEncounterReward(c,p.reward);recordEncounterOutcome(s,p.kind,'personal_complete',now);recordStory(s,{sourceId:p.id,destinationId:null,result:'personal_complete',at:now});s.personalEncounter=null;
 appendJournal(c,'encounter','Khảo nghiệm đạo lộ hoàn thành','Nhận phần thưởng cơ duyên gốc đúng một lần.',now);return true;
}
export function returnPersonalEncounter(c,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thời gian không hợp lệ.');requirePeace(c);const p=current(c).personalEncounter;if(!p)return {duplicate:true};
 const work=structuredClone(c),s=ensureChallenges(work);grantEncounterReward(work,p.reward);recordEncounterOutcome(s,p.kind,'personal_return',now);recordStory(s,{sourceId:p.id,destinationId:null,result:'personal_return',at:now});s.personalEncounter=null;reconcileState(c,work);return {duplicate:false,reward:structuredClone(p.reward)};
}
function validChallengeDevelopment(s){
 if(s.outcomes!==undefined&&(!dict(s.outcomes)||Object.keys(s.outcomes).length>90||!Object.entries(s.outcomes).every(([id,x])=>{const [kind,ending]=id.split(':');return id===kind+':'+ending&&own(ENCOUNTER_NAMES,kind)&&endingsFor(kind).includes(ending)&&dict(x)&&integer(x.count,1)&&validTime(x.lastAt);})))return false;
 const p=s.personalEncounter;
 if(p!=null){
  const t=p.task;
  if(!dict(p)||!/^\d+:[012]$/.test(p.id)||!own(TRAIL_NEXT,p.kind)||!validDeferredReward(p.kind,p.reward)||!validTime(p.started)||!['task','reward'].includes(p.phase)||!text(p.reason,200)||!dict(t)||!['health','mind','pet','gear','equipped','wins'].includes(t.kind)||!text(t.description,200)||!integer(t.target,1,t.kind==='health'||t.kind==='mind'?100:t.kind==='pet'?60:t.kind==='gear'?50:t.kind==='equipped'?30:Number.MAX_SAFE_INTEGER)||(t.kind==='pet'?!own(BEAST_SPECIES,t.key):t.kind==='gear'?!/^g[1-9]\d{0,14}$/.test(t.key):t.key!=='')||(p.phase==='task'?p.completedAt!==null:!validTime(p.completedAt)||p.completedAt<p.started))return false;
 }
 for(const h of s.history){const a=h.analysis;if(a===undefined)continue;if(!dict(a)||typeof a.observed!=='boolean'||!text(a.reason,300)||!dict(a.facts)||!Object.values(a.facts).every(x=>x===null||integer(x,0,Number.MAX_SAFE_INTEGER))||!dict(a.damageSources)||!Object.values(a.damageSources).every(x=>integer(x))||!Array.isArray(a.recommendations)||a.recommendations.length>5||!a.recommendations.every(x=>dict(x)&&text(x.label,350)&&['pg:tab:tower','pg:tab:combat','pg:tab:equipment','nav:forge','nav:bag'].includes(x.jump)))return false;}
 return true;
}
