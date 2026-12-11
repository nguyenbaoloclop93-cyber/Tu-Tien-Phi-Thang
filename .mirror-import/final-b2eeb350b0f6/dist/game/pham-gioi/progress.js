import {CODEX_CATS,codexCatalog,codexSummary} from '../codex.js';
import {GOODS,SLOTS,GEAR,LEGACY_EQUIP_SLOTS} from '../items.js';
import {AREAS,ENEMIES} from '../world.js';
import {STAGES} from '../data.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS} from '../companions.js';
import {MAIN_QUESTS,DAILY_MISSIONS,WEEKLY_MISSIONS,dayKey,weekKey,claimMainQuest} from '../missions.js';
import {resolveItemSources} from '../sources.js';
import {shopPrice} from '../equipment.js';
import {stats} from '../stats.js';
import {dict,integer,validTime,appendJournal,reconcileState,dayAt} from '../optimization/state.js';
import {CAVE_CHAMBERS,SPIRITS,TITLES,SEALS,resonanceInfo} from '../systems.js';
import {evaluateSynergies,SYNERGIES} from '../synergy.js';
import {economyAuditView} from './economy-observations.js';

const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const text=(s,n=100)=>typeof s==='string'&&s.length>0&&s.length<=n&&!/[\u0000-\u001f]/.test(s);
const safe=s=>text(s,100)&&!['__proto__','prototype','constructor'].includes(s);
const MAX_GOALS=24,MAX_STEPS=8,MAX_WISHES=80,HISTORY_LIMIT=120;
export const GOAL_KINDS=Object.freeze({
 item:{name:'Tồn kho vật phẩm',max:999999999},wins:{name:'Chiến thắng kể từ bước này',max:1000000},tower:{name:'Tầng Vấn Đạo Tháp',max:100},codex:{name:'Mục đồ giám đã mở',max:10000},equipped:{name:'Số ô trang bị đang mặc',max:38},enhance:{name:'Cường hóa cao nhất',max:50},refine:{name:'Tinh luyện cao nhất',max:25},pet_level:{name:'Cấp linh thú',max:60},puppet_level:{name:'Cấp khôi lỗi',max:60},artifact_level:{name:'Cấp pháp bảo bản mệnh',max:30},formation_level:{name:'Cấp trận pháp',max:10},realm:{name:'Đại cảnh giới Phàm Giới',max:10},health:{name:'Sinh mệnh hiện có (%)',max:100},mana:{name:'Linh lực hiện có (%)',max:100},gear_plus:{name:'Cường hóa trang bị đã chọn',max:50},gear_refine:{name:'Tinh luyện trang bị đã chọn',max:25}
});
export function newProgress(){return {serial:0,goals:[],wishlist:[],titles:{},history:[],observed:null};}
export function ensureProgress(c){
 if(!c.phamGioi)c.phamGioi={version:1};
 if(c.phamGioi.version!==1)throw Error('Dữ liệu Phàm Giới thuộc phiên bản chưa được hỗ trợ.');
 if(!c.phamGioi.progress)c.phamGioi.progress=newProgress();
 return c.phamGioi.progress;
}
const state=c=>c.phamGioi?.progress||newProgress();
function validateStep(s){
 if(!dict(s)||!own(GOAL_KINDS,s.kind)||!integer(s.target,1,GOAL_KINDS[s.kind].max)||!integer(s.baseline)||typeof s.key!=='string')return false;
 if(s.kind==='item')return own(GOODS,s.key);
 if(s.kind==='codex')return s.key==='all'||own(CODEX_CATS,s.key);
 if(s.kind==='pet_level')return own(BEAST_SPECIES,s.key);
 if(s.kind==='puppet_level')return own(PUPPET_SPECIES,s.key);
 if(s.kind==='artifact_level')return own(NATAL_ARTIFACTS,s.key);
 if(s.kind==='formation_level')return own(BATTLE_FORMATIONS,s.key);
 if(['gear_plus','gear_refine'].includes(s.kind))return /^g[1-9]\d{0,14}$/.test(s.key);
 return s.key==='';
}
function countGear(c,key){return Math.max(0,...c.journey.gear.map(g=>g[key]||0));}
function valueOf(c,s,summary){
 if(s.kind==='item')return c.inventory[s.key]||0;
 if(s.kind==='wins')return Math.max(0,c.wins-s.baseline);
 if(s.kind==='tower')return c.optimization?.tower.cleared||0;
 if(s.kind==='codex')return s.key==='all'?summary.totalSeen:summary.cats[s.key].seen;
 if(s.kind==='equipped')return Object.keys(c.journey.equipped).length;
 if(s.kind==='enhance')return countGear(c,'plus');
 if(s.kind==='refine')return countGear(c,'refine');
 if(s.kind==='pet_level')return c.companions?.pets?.[s.key]?.level||0;
 if(s.kind==='puppet_level')return c.companions?.puppets?.[s.key]?.level||0;
 if(s.kind==='artifact_level')return c.companions?.artifacts?.[s.key]?.level||0;
 if(s.kind==='formation_level')return c.companions?.formations?.[s.key]||0;
 if(s.kind==='health'){const max=stats(c).hp;return max?Math.floor(c.hp*100/max):100;}
 if(s.kind==='mana'){const max=stats(c).mana;return max?Math.floor(c.journey.mp*100/max):100;}
 if(['gear_plus','gear_refine'].includes(s.kind)){const g=c.journey.gear.find(x=>x.uid===s.key);return g?.[s.kind==='gear_plus'?'plus':'refine']||0;}
 return STAGES[c.stage].realm;
}
function navigation(s){
 if(s.kind==='item')return 'source:'+s.key;
 if(s.kind==='wins')return 'nav:combat';
 if(s.kind==='tower')return 'optGo:tower';
 if(s.kind==='codex')return 'nav:codex';
 if(['enhance','refine','gear_plus','gear_refine'].includes(s.kind))return 'nav:forge';
 if(['health','mana'].includes(s.kind))return 'nav:bag';
 if(s.kind==='equipped')return 'nav:equipment';
 if(s.kind==='realm')return 'nav:cultivate';
 return 'compGo:'+({pet_level:'pets',puppet_level:'puppets',artifact_level:'artifacts',formation_level:'formations'}[s.kind]);
}
function remember(p,type,title,detail,at){
 p.history.unshift({type,title,detail,at});p.history.length=Math.min(HISTORY_LIMIT,p.history.length);
}
export function createPersonalGoal(c,input,now=c.lastAt){
 if(!validTime(now)||!dict(input)||!text(input.name,80))throw Error('Tên hoặc thời gian mục tiêu không hợp lệ.');
 const raw=input.steps||[{kind:input.kind,key:input.key||'',target:input.target}];
 if(!Array.isArray(raw)||raw.length<1||raw.length>MAX_STEPS)throw Error('Mỗi mục tiêu có từ 1 đến 8 bước.');
 const steps=raw.map(r=>({kind:r.kind,key:r.key||(r.kind==='codex'?'all':''),target:r.target,baseline:c.wins}));
 if(!steps.every(validateStep))throw Error('Loại, vật phẩm hoặc ngưỡng mục tiêu không hợp lệ.');
 if(steps.some(s=>['gear_plus','gear_refine'].includes(s.kind)&&!c.journey.gear.some(g=>g.uid===s.key)))throw Error('Chưa sở hữu trang bị được chọn làm mục tiêu.');
 const old=state(c);if(old.goals.length>=MAX_GOALS||old.serial>=999999999)throw Error('Đã đạt giới hạn 24 mục tiêu; hãy bỏ mục tiêu đã hoàn thành.');
 const p=ensureProgress(c),goal={id:'goal'+(++p.serial),name:input.name,steps,step:0,status:'active',created:now,completedAt:null};
 p.goals.push(goal);remember(p,'goal','Mục tiêu mới',input.name,now);settleProgress(c,now);return structuredClone(goal);
}
export function removePersonalGoal(c,id,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thời gian không hợp lệ.');
 const p=state(c),i=p.goals.findIndex(g=>g.id===id);if(i<0)throw Error('Không tìm thấy mục tiêu.');
 const goal=p.goals[i];p.goals.splice(i,1);remember(p,'goal','Đã bỏ mục tiêu',goal.name,now);return true;
}
export function setWishlist(c,category,id,wanted=true){
 if(!own(CODEX_CATS,category)||!own(codexCatalog(category),id)||typeof wanted!=='boolean')throw Error('Mục đồ giám không hợp lệ.');
 const before=state(c),key=category+':'+id,exists=before.wishlist.some(w=>w.key===key);
 if(wanted&&exists||!wanted&&!exists)return false;
 if(wanted&&before.wishlist.length>=MAX_WISHES)throw Error('Danh sách mong muốn tối đa 80 mục.');
 const p=ensureProgress(c);
 if(wanted)p.wishlist.push({key,category,id});else p.wishlist=p.wishlist.filter(w=>w.key!==key);
 return true;
}
function observed(c,summary){
 return {stage:c.stage,realmLevel:c.realmLevel,wins:c.wins,tower:c.optimization?.tower.cleared||0,equipped:Object.keys(c.journey.equipped).length,codex:summary.totalSeen,plus:countGear(c,'plus'),refine:countGear(c,'refine'),pets:Object.keys(c.companions?.pets||{}).length,puppets:Object.keys(c.companions?.puppets||{}).length};
}
export function settleProgress(c,now=c.lastAt){
 if(!c.phamGioi?.progress||!validTime(now))return false;
 const p=c.phamGioi.progress,summary=codexSummary(structuredClone(c));let changed=false;
 for(const goal of p.goals){
  if(goal.status!=='active')continue;
  // At most eight steps, no automatic spending or unbounded completion loop.
  while(goal.step<goal.steps.length&&valueOf(c,goal.steps[goal.step],summary)>=goal.steps[goal.step].target){
   goal.step++;changed=true;
   if(goal.step===goal.steps.length){goal.status='completed';goal.completedAt=now;remember(p,'goal','Hoàn thành mục tiêu',goal.name,now);appendJournal(c,'goal','Hoàn thành mục tiêu',goal.name,now);}
   else goal.steps[goal.step].baseline=c.wins;
  }
 }
 const next=observed(c,summary),old=p.observed;
 if(old){
  if(next.stage!==old.stage||next.realmLevel!==old.realmLevel)remember(p,'cultivation','Dấu mốc tu hành',STAGES[c.stage].title+' · cấp '+c.realmLevel,now);
  if(next.tower>old.tower)remember(p,'tower','Vấn Đạo Tháp',old.tower+' → '+next.tower+' / 100 tầng',now);
  if(next.plus>old.plus)remember(p,'equipment','Kỷ lục cường hóa','+'+next.plus+' / +50',now);
  if(next.refine>old.refine)remember(p,'equipment','Kỷ lục tinh luyện',next.refine+' / 25 sao',now);
  if(next.pets>old.pets||next.puppets>old.puppets)remember(p,'companion','Đồng hành mới',next.pets+' linh thú · '+next.puppets+' khôi lỗi',now);
 }
 if(JSON.stringify(next)!==JSON.stringify(old)){p.observed=next;changed=true;}
 settleProgressDevelopment(c,now);
 return changed;
}
export const COMPLETION_TITLES=Object.freeze({
 gear38:{name:'Bát Bảo Quy Nguyên',description:'Đang trang bị đủ 38 ô. Danh hiệu sưu tập, không cộng chỉ số.',check:c=>Object.keys(SLOTS).every(id=>c.journey.equipped[id])},
 gear30:{name:'Tam Thập Tinh Túc',description:'Đang trang bị đủ 30 ô.',check:(c,s)=>Object.keys(LEGACY_EQUIP_SLOTS).every(id=>c.journey.equipped[id])},
 tower100:{name:'Vấn Đạo Bách Tầng',description:'Vượt đủ 100 tầng Vấn Đạo Tháp.',check:c=>(c.optimization?.tower.cleared||0)===100},
 beasts:{name:'Vạn Thú Tri Giao',description:'Mở đủ các loài linh thú trong đồ giám hiện có.',check:(c,s)=>s.cats.beasts.seen===s.cats.beasts.total},
 puppets:{name:'Thiên Cơ Tông Sư',description:'Mở đủ khôi lỗi trong đồ giám hiện có.',check:(c,s)=>s.cats.puppets.seen===s.cats.puppets.total},
 formations:{name:'Trận Đạo Viên Dung',description:'Mở đủ trận pháp trong đồ giám hiện có.',check:(c,s)=>s.cats.formations.seen===s.cats.formations.total},
 artifacts:{name:'Bản Mệnh Đại Thành',description:'Mở đủ pháp bảo bản mệnh trong đồ giám hiện có.',check:(c,s)=>s.cats.artifacts.seen===s.cats.artifacts.total},
 pham_gioi:{name:'Chứng Nhận Phàm Giới',description:'Độ Kiếp cấp 60, đủ 30 ô trang bị, vượt 100 tầng và hoàn thành bốn đồ giám đồng hành.',check:(c,s)=>c.stage===40&&c.realmLevel===60&&Object.keys(LEGACY_EQUIP_SLOTS).every(id=>c.journey.equipped[id])&&(c.optimization?.tower.cleared||0)===100&&['beasts','puppets','formations','artifacts'].every(k=>s.cats[k].seen===s.cats[k].total)}
});
export function claimCompletionTitle(c,id,now=c.lastAt){
 if(!validTime(now)||!own(COMPLETION_TITLES,id))throw Error('Chứng nhận không hợp lệ.');
 if(state(c).titles[id]!==undefined)return {duplicate:true,id};
 const summary=codexSummary(structuredClone(c)),spec=COMPLETION_TITLES[id];
 if(!spec.check(c,summary))throw Error('Chưa đạt điều kiện: '+spec.description);
 const p=ensureProgress(c);p.titles[id]=now;remember(p,'title','Nhận danh hiệu',spec.name,now);appendJournal(c,'title',spec.name,'Danh hiệu sưu tập; không cộng thuộc tính.',now);return {duplicate:false,id,name:spec.name};
}
export function claimMainQuestChoice(c,id,choice='original',now=c.lastAt){
 const spec=MAIN_QUESTS.find(q=>q.id===id);
 if(!spec||!['original','materials'].includes(choice)||!validTime(now))throw Error('Lựa chọn thưởng nhiệm vụ không hợp lệ.');
 const price=shopPrice('mat01'),extra=choice==='materials'?Math.floor(spec.stones/price):0;
 if((c.inventory.mat01||0)+spec.mat01+extra>999999999)throw Error('Túi Cường Hóa Thạch đã đầy; phần thưởng chưa được nhận.');
 const work=structuredClone(c),message=claimMainQuest(work,id,now);
 if(extra){work.stones=String(BigInt(work.stones)-BigInt(extra*price));work.inventory.mat01+=extra;appendJournal(work,'mission','Chọn thưởng nguyên liệu','Đổi '+extra*price+' linh thạch trong phần thưởng lấy '+extra+' Cường Hóa Thạch theo giá cửa hàng.',now);}
 reconcileState(c,work);return {message,choice,stones:spec.stones-extra*price,mat01:spec.mat01+extra};
}
function goalView(c,g,summary){
 return {...structuredClone(g),steps:g.steps.map((s,i)=>({kind:s.kind,key:s.key,target:s.target,current:valueOf(c,s,summary),name:GOAL_KINDS[s.kind].name,complete:i<g.step,active:i===g.step&&g.status==='active',jump:navigation(s)}))};
}
function sourceRows(c,category,id){
 if(category==='enemies'){const e=ENEMIES[id],a=AREAS[e.area];return [{label:a.name,detail:e.rank,jump:'goEnemy:'+a.id+':'+id,btn:'Tới đối thủ',unlocked:c.stage>=a.stage}];}
 return resolveItemSources(c,id);
}
export function searchProgressCatalog(c,query='',category='all',limit=40){
 if(typeof query!=='string'||query.length>100||!(category==='all'||own(CODEX_CATS,category))||!integer(limit,1,100))throw Error('Bộ lọc đồ giám không hợp lệ.');
 const norm=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase(),q=norm(query.trim()),cats=category==='all'?Object.keys(CODEX_CATS):[category],rows=[];
 for(const cat of cats)for(const [id,item] of Object.entries(codexCatalog(cat)))if(!q||norm(id+' '+item.name).includes(q))rows.push({category:cat,id,name:item.name,seen:!!c.codex?.seen?.[cat]?.[id],wanted:state(c).wishlist.some(w=>w.category===cat&&w.id===id)});
 return {total:rows.length,rows:rows.slice(0,limit),limit};
}
export function weaknessGoals(c){
 const out=[],s=stats(c),hp=Math.floor(c.hp*100/s.hp),mp=s.mana?Math.floor(c.journey.mp*100/s.mana):100,occupied=Object.keys(c.journey.equipped).length;
 if(hp<75)out.push({id:'restore_hp',name:'Khôi phục sinh mệnh',kind:'health',key:'',target:75,reason:'Sinh mệnh hiện còn '+hp+'%; mục tiêu 75% giúp chuẩn bị trước trận.',jump:'nav:bag'});
 if(mp<50)out.push({id:'restore_mp',name:'Dự trữ linh lực',kind:'mana',key:'',target:50,reason:'Linh lực hiện còn '+mp+'%; chủ động chuẩn bị cho kỹ năng.',jump:'nav:bag'});
 if(occupied<Object.keys(SLOTS).length)out.push({id:'fill_equipment',name:'Bổ sung một ô trang bị',kind:'equipped',key:'',target:occupied+1,reason:'Còn '+(Object.keys(SLOTS).length-occupied)+' ô chưa mặc; chọn đồ đang có hoặc nguồn hiện đã mở.',jump:'nav:equipment'});
 const worn=Object.values(c.journey.equipped).map(uid=>c.journey.gear.find(g=>g.uid===uid)).filter(Boolean).filter(g=>g.plus<50).sort((a,b)=>a.plus-b.plus||a.uid.localeCompare(b.uid));
 if(worn.length){const g=worn[0];out.push({id:'strengthen_'+g.uid,name:'Tôi luyện '+GEAR[g.base].name,kind:'gear_plus',key:g.uid,target:g.plus+1,reason:'Một món đang mặc có cấp cường hóa thấp nhất: +'+g.plus+'. Mốc thành công không phải cam kết một lượt sẽ thành công.',jump:'nav:forge'});}
 if((c.inventory.hpPill||0)<3)out.push({id:'healing_stock',name:'Chuẩn bị ba Hồi Xuân Đan',kind:'item',key:'hpPill',target:3,reason:'Đang có '+(c.inventory.hpPill||0)+' đan hồi phục; mục tiêu chỉ theo dõi tồn kho, không tự mua hoặc dùng.',jump:'source:hpPill'});
 return out.filter(r=>!state(c).goals.some(g=>g.status==='active'&&g.steps.some(step=>step.kind===r.kind&&step.key===r.key&&step.target===r.target)));
}
export function acceptWeaknessGoal(c,id,now=c.lastAt){
 const suggestion=weaknessGoals(c).find(g=>g.id===id);if(!suggestion)throw Error('Gợi ý không còn phù hợp hoặc đã được theo dõi; hãy xem lại.');
 return createPersonalGoal(c,{name:suggestion.name,kind:suggestion.kind,key:suggestion.key,target:suggestion.target},now);
}
function reports(c,now){
 const day=dayAt(now),all=c.optimization?.journal.daily||[],sum=rows=>rows.reduce((a,r)=>({days:a.days+1,elapsed:a.elapsed+r.elapsed,qiNet:String(BigInt(a.qiNet)+BigInt(r.qiNet)),stonesNet:String(BigInt(a.stonesNet)+BigInt(r.stonesNet)),wins:a.wins+r.wins,battles:a.battles+r.battles}),{days:0,elapsed:0,qiNet:'0',stonesNet:'0',wins:0,battles:0});
 return {timezone:'UTC+7',retainedDays:90,daily:sum(all.filter(r=>r.day===day)),sevenDays:sum(all.filter(r=>r.day>=day-6&&r.day<=day)),thirtyDays:sum(all.filter(r=>r.day>=day-29&&r.day<=day)),retained:sum(all),lifetime:lifetimeProgressReport(c)};
}
export function progressionView(c,now=c.lastAt){
 // Existing codexSummary synchronizes discovered entries; views operate on a
 // clone so rendering a second tab cannot write progress or consume RNG.
 const copy=structuredClone(c),summary=codexSummary(copy),p=state(c),daily=copy.missions?.day===dayKey(now)?copy.missions.daily:{progress:{},claimed:{}},weekly=copy.missions?.week===weekKey(now)?copy.missions.weekly:{progress:{},claimed:{}};
 const missionRows=(list,bucket,scope)=>list.map(m=>({id:m.id,name:m.name,description:m.desc,scope,current:bucket.progress[m.event]||0,target:m.goal,ready:!bucket.claimed[m.id]&&(bucket.progress[m.event]||0)>=m.goal,claimed:!!bucket.claimed[m.id],jump:'nav:'+m.nav}));
 const main=MAIN_QUESTS.map(m=>({id:m.id,name:m.name,description:m.desc,ready:!c.missions?.main.claimed[m.id]&&m.check(copy),claimed:!!c.missions?.main.claimed[m.id],jump:'nav:'+m.nav,rewardChoices:[{id:'original',stones:m.stones,mat01:m.mat01},{id:'materials',stones:m.stones%shopPrice('mat01'),mat01:m.mat01+Math.floor(m.stones/shopPrice('mat01'))}]}));
 return {goals:p.goals.map(g=>goalView(copy,g,summary)),recommendations:weaknessGoals(copy),goalKinds:Object.entries(GOAL_KINDS).map(([id,k])=>({id,...k})),limits:{goals:MAX_GOALS,steps:MAX_STEPS,wishlist:MAX_WISHES},wishlist:p.wishlist.map(w=>({...w,name:codexCatalog(w.category)[w.id]?.name||w.id,seen:!!copy.codex?.seen?.[w.category]?.[w.id],sources:sourceRows(copy,w.category,w.id)})),collections:Object.values(summary.cats).map(s=>({id:s.id,name:s.name,seen:s.seen,total:s.total,unclaimed:s.unclaimed,percent:s.total?Math.floor(s.seen*10000/s.total)/100:0})),totals:{seen:summary.totalSeen,total:summary.totalAll,equipped:Object.keys(c.journey.equipped).length,equipmentSlots:Object.keys(SLOTS).length,tower:c.optimization?.tower.cleared||0,towerFloors:100},missions:{main,daily:missionRows(DAILY_MISSIONS,daily,'daily'),weekly:missionRows(WEEKLY_MISSIONS,weekly,'weekly')},titles:Object.entries(COMPLETION_TITLES).map(([id,s])=>({id,name:s.name,description:s.description,ready:s.check(copy,summary),claimed:own(p.titles,id),at:p.titles[id]??null})),history:structuredClone(p.history),reports:reports(c,now),capstone:c.stage===40&&c.realmLevel===60};
}
export function validateProgress(c){
 const p=c.phamGioi?.progress;if(p===undefined)return true;
 try{
  if(!dict(p)||!integer(p.serial,0,999999999)||!Array.isArray(p.goals)||p.goals.length>MAX_GOALS||!Array.isArray(p.wishlist)||p.wishlist.length>MAX_WISHES||!dict(p.titles)||!Array.isArray(p.history)||p.history.length>HISTORY_LIMIT)return false;
  if(!p.goals.every(g=>dict(g)&&/^goal[1-9]\d{0,8}$/.test(g.id)&&Number(g.id.slice(4))<=p.serial&&text(g.name,80)&&Array.isArray(g.steps)&&g.steps.length>0&&g.steps.length<=MAX_STEPS&&g.steps.every(validateStep)&&integer(g.step,0,g.steps.length)&&['active','completed'].includes(g.status)&&validTime(g.created)&&(g.status==='completed'?g.step===g.steps.length&&validTime(g.completedAt)&&g.completedAt>=g.created:g.step<g.steps.length&&g.completedAt===null))||new Set(p.goals.map(g=>g.id)).size!==p.goals.length)return false;
  if(!p.wishlist.every(w=>dict(w)&&own(CODEX_CATS,w.category)&&own(codexCatalog(w.category),w.id)&&w.key===w.category+':'+w.id)||new Set(p.wishlist.map(w=>w.key)).size!==p.wishlist.length)return false;
  if(!Object.entries(p.titles).every(([id,t])=>own(COMPLETION_TITLES,id)&&validTime(t)))return false;
  if(!p.history.every(r=>dict(r)&&['goal','cultivation','tower','equipment','companion','title'].includes(r.type)&&text(r.title,100)&&text(r.detail,300)&&validTime(r.at))||!validProgressDevelopment(c))return false;
  if(p.observed===null)return true;
  const o=p.observed;
  return dict(o)&&integer(o.stage,0,40)&&integer(o.realmLevel,0,60)&&integer(o.wins)&&integer(o.tower,0,100)&&integer(o.equipped,0,38)&&integer(o.codex,0,10000)&&integer(o.plus,0,50)&&integer(o.refine,0,25)&&integer(o.pets,0,44)&&integer(o.puppets,0,16);
 }catch{return false;}
}

const saturation=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
const newMetrics=(c,now,lastFight=c.journey.fights)=>({version:1,startedAt:now,lastFight,battles:0,wins:0,losses:0,retreats:0,elapsedMs:0,damageDealt:0,damageTaken:0,noPillWins:0,streak:0,bestStreak:0,bestDps:0,lastCraft:c.trades.counts.craft||0,crafted:0,bestCraftBatch:0,records:[],synergies:[],economyProofs:[]});
function metrics(c,now=c.lastAt,lastFight=c.journey.fights){const p=ensureProgress(c);return p.metrics??=newMetrics(c,now,lastFight);}
function personalRecord(m,type,value,now,enemy=null,receipt=null){m.records.unshift({type,value,at:now,enemy,receipt});m.records.length=Math.min(60,m.records.length);}
export function validProgressBattleEvidence(x){
 if(x===undefined)return true;
 return dict(x)&&x.version===1&&validTime(x.startedAt)&&['pet','puppet','formation','artifact'].every(k=>x[k]===null||own({pet:BEAST_SPECIES,puppet:PUPPET_SPECIES,formation:BATTLE_FORMATIONS,artifact:NATAL_ARTIFACTS}[k],x[k]))&&Array.isArray(x.gear)&&x.gear.length<=38&&new Set(x.gear).size===x.gear.length&&x.gear.every(id=>/^g[1-9]\d{0,14}$/.test(id));
}
export function beginProgressBattle(c,b,now=c.lastAt){
 if(!c.phamGioi?.progress)return false;
 metrics(c,now,Math.max(0,c.journey.fights-1));
 b.progressEvidence={version:1,startedAt:now,pet:c.companions.activePet||null,puppet:c.companions.activePuppet||null,formation:c.companions.activeFormation||null,artifact:c.companions.activeArtifact||null,gear:Object.values(c.journey.equipped)};return true;
}
function collectionMatches(chain,evidence){
 if(chain.kind==='gear')return evidence.gear.includes(chain.boundUid);
 return evidence[chain.kind]===chain.targetId;
}
export function finishProgressBattle(c,b,last,now=c.lastAt){
 if(!c.phamGioi?.progress||!validProgressBattleEvidence(b.progressEvidence)||!b.progressEvidence||last?.receipt!==b.receipt||!['win','loss','retreat'].includes(last.result))return false;
 const m=metrics(c,now,Math.max(0,c.journey.fights-1));if(c.journey.fights<=m.lastFight)return false;
 m.lastFight=c.journey.fights;m.battles=saturation(m.battles,1);const resultKey={win:'wins',loss:'losses',retreat:'retreats'}[last.result];m[resultKey]=saturation(m[resultKey],1);
 m.elapsedMs=saturation(m.elapsedMs,last.elapsed);m.damageDealt=saturation(m.damageDealt,last.damageDealt||0);m.damageTaken=saturation(m.damageTaken,last.damageTaken||0);
 const dps=last.elapsed?Math.floor((last.damageDealt||0)*1000/last.elapsed):0;
 if(dps>m.bestDps){m.bestDps=dps;personalRecord(m,'dps',dps,now,last.id,last.receipt);}
 m.streak=last.result==='win'?saturation(m.streak,1):0;
 if(m.streak>m.bestStreak){m.bestStreak=m.streak;personalRecord(m,'streak',m.streak,now,last.id,last.receipt);}
 if(last.result==='win'&&last.pills===0)m.noPillWins=saturation(m.noPillWins,1);
 settleProgressDevelopment(c,now);
 if(last.result==='win')for(const chain of state(c).collectionTrials||[]){
  if(chain.phase!=='victory'||b.progressEvidence.startedAt<chain.developedAt||!collectionMatches(chain,b.progressEvidence)||!collectionOwned(c,chain)||!collectionMatches(chain,{pet:c.companions.activePet,puppet:c.companions.activePuppet,formation:c.companions.activeFormation,artifact:c.companions.activeArtifact,gear:Object.values(c.journey.equipped)})||chain.lastReceipt===last.receipt)continue;
  chain.wins++;chain.lastReceipt=last.receipt;
  if(chain.wins>=chain.winTarget){chain.phase='completed';chain.completedAt=now;remember(state(c),'goal','Hoàn thành chuỗi sưu tập',collectionName(chain)+' đã được phát triển và xuất chiến thắng đúng yêu cầu.',now);}
 }
 return true;
}
export function systemCompletion(c){
 const s=c.systems,res=resonanceInfo(c);
 const resonance=res.axes.map(x=>({id:x.id,name:x.name,current:x.val,target:x.milestones.at(-1),unit:x.unit,milestones:[...x.milestones],achieved:x.level,total:x.maxLevel}));
 const marrow=[{id:'rank',name:'Bậc tẩy tủy',current:s.marrow.rank,target:12,unit:'bậc',milestones:[12],achieved:Number(s.marrow.rank>=12),total:1},{id:'purity',name:'Tinh khiết linh căn',current:s.marrow.purity,target:100,unit:'%',milestones:[100],achieved:Number(s.marrow.purity>=100),total:1}];
 const rows=[
  ['tower','Tháp Thí Luyện',s.tower.best,120,'tầng'],['sect','Tông môn',s.sect.rank,5,'bậc'],['expedition','Bí cảnh',s.expedition.completed,25,'lượt, mốc thử thách'],
  ['resonance','Cộng Hưởng 30 Ô',resonance.reduce((n,x)=>n+x.achieved,0),resonance.reduce((n,x)=>n+x.total,0),'mốc cộng hưởng',resonance],
  ['tribulation','Độ Kiếp Luyện Thể',s.tribulation.level,30,'bậc'],['cave','Động phủ',Object.keys(CAVE_CHAMBERS).reduce((n,id)=>n+s.cave.chambers[id],0),40,'cấp công trình'],
  ['spirit','Chiến linh',Object.keys(SPIRITS).reduce((n,id)=>n+(s.spirit.unlocked[id]?s.spirit.levels[id]||1:0),0),50,'cấp của năm chiến linh'],
  ['marrow','Tẩy tủy',marrow.reduce((n,x)=>n+x.achieved,0),2,'mốc (bậc 12, tinh khiết 100%)',marrow],['titles','Thiên Đạo Danh Hiệu',s.titles.unlocked.length,TITLES.length,'danh hiệu'],
  ['seals','Thiên Đạo Ấn',Object.keys(SEALS).reduce((n,id)=>n+(s.seals.marks[id]||0),0),40,'cấp ấn']
 ];
 return rows.map(([id,name,current,target,unit,details=[]])=>({id,name,current,target,unit,details,percent:Math.min(100,Math.floor(current*10000/target)/100),complete:current>=target,repeatable:id==='expedition'}));
}
function collectionName(x){return {pet:BEAST_SPECIES,puppet:PUPPET_SPECIES,formation:BATTLE_FORMATIONS,artifact:NATAL_ARTIFACTS,gear:GEAR}[x.kind][x.targetId].name;}
function collectionOwned(c,x){return x.kind==='gear'?c.journey.gear.some(g=>x.boundUid?g.uid===x.boundUid:g.base===x.targetId):own(c.companions[{pet:'pets',puppet:'puppets',formation:'formations',artifact:'artifacts'}[x.kind]],x.targetId);}
function collectionLevel(c,x){if(x.kind==='gear')return c.journey.gear.find(g=>g.uid===x.boundUid)?.plus||0;const v=c.companions[{pet:'pets',puppet:'puppets',formation:'formations',artifact:'artifacts'}[x.kind]][x.targetId];return x.kind==='formation'?v||0:v?.level||0;}
export function startCollectionTrial(c,{kind,targetId,level=2,wins=1},now=c.lastAt){
 const catalog={pet:BEAST_SPECIES,puppet:PUPPET_SPECIES,formation:BATTLE_FORMATIONS,artifact:NATAL_ARTIFACTS,gear:GEAR}[kind],cap={pet:60,puppet:60,formation:10,artifact:30,gear:50}[kind];
 if(!catalog||!own(catalog,targetId)||!integer(level,1,cap)||!integer(wins,1,20)||!validTime(now))throw Error('Chuỗi sưu tập không hợp lệ.');
 const list=state(c).collectionTrials||[];if(list.length>=12||list.some(x=>x.kind===kind&&x.targetId===targetId&&x.phase!=='completed'))throw Error('Tối đa 12 chuỗi; mỗi đối tượng chỉ có một chuỗi đang làm.');
 if(!integer((state(c).collectionSerial||0)+1,1,999999999))throw Error('Đã đạt giới hạn chuỗi sưu tập.');
 const p=ensureProgress(c);p.collectionTrials??=[];p.collectionSerial=(p.collectionSerial||0)+1;
 const x={id:'collection'+p.collectionSerial,kind,targetId,level,winTarget:wins,wins:0,phase:'acquire',boundUid:null,startedAt:now,developedAt:null,completedAt:null,lastReceipt:null};p.collectionTrials.push(x);settleProgressDevelopment(c,now);return structuredClone(x);
}
export function removeCollectionTrial(c,id){const p=state(c);if(!p.collectionTrials?.some(x=>x.id===id))throw Error('Không tìm thấy chuỗi sưu tập.');p.collectionTrials=p.collectionTrials.filter(x=>x.id!==id);}
export function collectionTrialView(c){return (state(c).collectionTrials||[]).map(x=>({...structuredClone(x),name:collectionName(x),owned:collectionOwned(c,x),currentLevel:collectionLevel(c,x),jump:x.kind==='gear'?'nav:forge':'compGo:'+({pet:'pets',puppet:'puppets',formation:'formations',artifact:'artifacts'}[x.kind])}));}
export function adaptiveQuestOffers(c,now=c.lastAt){
 const p=state(c),day=Math.max(dayAt(now),p.adaptive?.day??-1),used=p.adaptive?.day===day?p.adaptive.accepted:[];
 const pool=weaknessGoals(c).map(x=>({...x,steps:[{kind:x.kind,key:x.key,target:x.target}]}));
 if(!pool.length)pool.push({id:'practice',name:'Luyện chiến theo cảnh giới',reason:'Duy trì kỹ năng bằng số trận vừa sức theo cảnh giới hiện tại.',steps:[{kind:'wins',key:'',target:Math.min(5,1+Math.floor(STAGES[c.stage].realm/3))}]});
 const comp=c.companions.activePet;if(comp&&c.companions.pets[comp]?.level<60)pool.push({id:'partner_'+comp,name:'Bồi dưỡng đồng hành đang dùng',reason:'Mốc tăng một cấp của đúng linh thú đang dùng; không phát sinh linh thú mới.',steps:[{kind:'pet_level',key:comp,target:c.companions.pets[comp].level+1}]});
 return {day,accepted:used.length,maxPerDay:3,offers:pool.slice(0,3).map(x=>({...x,id:day+':'+x.id,accepted:used.includes(day+':'+x.id),reward:'Ghi dấu hoàn thành nhiệm vụ thích ứng; không thêm tiền hoặc chỉ số.'}))};
}
export function acceptAdaptiveQuest(c,id,now=c.lastAt){
 const board=adaptiveQuestOffers(c,now),offer=board.offers.find(x=>x.id===id);if(!offer||offer.accepted||board.accepted>=3)throw Error('Nhiệm vụ đã đổi, đã nhận hoặc đã đủ ba nhiệm vụ hôm nay.');
 const work=structuredClone(c),goal=createPersonalGoal(work,{name:offer.name,steps:offer.steps},now),p=ensureProgress(work);
 if(p.adaptive?.day!==board.day)p.adaptive={day:board.day,accepted:[],completed:p.adaptive?.completed||0};
 p.adaptive.accepted.push(id);const g=p.goals.find(x=>x.id===goal.id);g.adaptiveId=id;g.adaptiveCounted=false;
 reconcileState(c,work);return goal;
}
function settleProgressDevelopment(c,now){
 const p=c.phamGioi?.progress;if(!p)return false;const m=metrics(c,now),craft=c.trades.counts.craft||0,newCraft=Math.max(0,craft-m.lastCraft);m.lastCraft=Math.max(m.lastCraft,craft);
 if(newCraft){m.crafted=saturation(m.crafted,newCraft);if(newCraft>m.bestCraftBatch){m.bestCraftBatch=newCraft;personalRecord(m,'craft',newCraft,now);}}
 for(const x of evaluateSynergies(c))if(x.active&&!m.synergies.includes(x.id))m.synergies.push(x.id);
 m.economyProofs??=[];for(const proof of c.phamGioi?.resources?.economy?.challenges||[])if(proof.status==='complete'&&!m.economyProofs.some(x=>x.kind===proof.kind))m.economyProofs.push({kind:proof.kind,id:proof.id,at:proof.completedAt});
 for(const x of p.collectionTrials||[]){
  if(x.phase==='completed')continue;
  if(!collectionOwned(c,x)){if(x.phase==='victory'){x.phase='develop';x.developedAt=null;}continue;}
  if(x.phase==='acquire'){if(x.kind==='gear')x.boundUid=c.journey.gear.filter(g=>g.base===x.targetId).sort((a,b)=>a.at-b.at||a.uid.localeCompare(b.uid))[0].uid;x.phase='develop';}
  if(x.phase==='develop'&&collectionLevel(c,x)>=x.level){x.phase='victory';x.developedAt=now;}
 }
 for(const g of p.goals)if(g.adaptiveId&&g.status==='completed'&&!g.adaptiveCounted){p.adaptive??={day:dayAt(now),accepted:[],completed:0};p.adaptive.completed=saturation(p.adaptive.completed,1);g.adaptiveCounted=true;}
 return true;
}
export function lifetimeProgressReport(c){
 const m=state(c).metrics,e=economyAuditView(c),cult=c.phamGioi?.cultivation;
 return {available:!!m,startedAt:m?.startedAt??null,battles:m?.battles||0,wins:m?.wins||0,losses:m?.losses||0,retreats:m?.retreats||0,damageDealt:m?.damageDealt||0,damageTaken:m?.damageTaken||0,battleElapsedMs:m?.elapsedMs||0,noPillWins:m?.noPillWins||0,bestStreak:m?.bestStreak||0,bestDps:m?.bestDps||0,crafted:m?.crafted||0,bestCraftBatch:m?.bestCraftBatch||0,
  qi:cult?{gained:cult.gainedQi,observedMs:cult.observedMs}:null,economy:e.enabled?{startedAt:e.startedAt,...e.totals}:null,records:structuredClone(m?.records||[]),note:'Các tổng giữ từ lúc bắt đầu ghi nhận, không mất khi báo cáo 90 ngày bị cắt. Số liệu tu luyện và kinh tế có thời điểm bắt đầu riêng; không hồi tố lịch sử trước đó. Sản lượng là thành phẩm đã nhận; mẻ kỷ lục là số nhận giữa hai lần quyết toán.'};
}
export function deepAchievementView(c){
 const p=state(c),summary=codexSummary(structuredClone(c)),economy=economyAuditView(c),rows=systemCompletion(c).map(x=>({id:'system_'+x.id,name:'Viên mãn '+x.name,current:x.current,target:x.target,description:x.details.length?x.details.map(d=>d.name+': '+d.current+'/'+d.target+' '+d.unit).join(' · '):x.target+' '+x.unit}));
 for(const category of ['beasts','puppets','formations','artifacts'])rows.push({id:'collection_'+category,name:summary.cats[category].name+' viên mãn',current:summary.cats[category].seen,target:summary.cats[category].total,description:'Mở đủ catalog hiện có.'});
 const m=p.metrics;
 rows.push({id:'craft100',name:'Bách Công Thành Phẩm',current:m?.crafted||0,target:100,description:'Nhận 100 thành phẩm kể từ khi bật ghi nhận.'},
  {id:'no_pills10',name:'Thập Chiến Tiết Đan',current:m?.noPillWins||0,target:10,description:'Thắng 10 trận có bằng chứng không dùng đan.'},
  {id:'capital',name:'Tích Lũy Vững Bền',current:m?.economyProofs?.some(x=>x.kind==='capital')||economy.challenges.some(x=>x.kind==='capital'&&x.status==='complete')?1:0,target:1,description:'Hoàn thành thử thách tăng đồng thời tiền mặt và vốn có biên nhận.'},
  {id:'self',name:'Tự Cung Thành Tựu',current:m?.economyProofs?.some(x=>x.kind==='self')||economy.challenges.some(x=>x.kind==='self'&&x.status==='complete')?1:0,target:1,description:'Hoàn thành thử thách sản xuất bằng vật tư tự thu thập đã chứng nhận.'},
  {id:'synergy',name:'Thập Nhị Cộng Hưởng',current:m?.synergies.length||0,target:SYNERGIES.length,description:'Từng kích hoạt đủ các cộng hưởng hiện có trong cửa sổ ghi nhận.'},
  {id:'adaptive',name:'Tinh Tiến Mỗi Ngày',current:p.adaptive?.completed||0,target:10,description:'Hoàn thành 10 nhiệm vụ thích ứng đã nhận.'});
 return rows.map(x=>({...x,ready:x.current>=x.target,claimed:own(p.achievements||{},x.id),at:p.achievements?.[x.id]??null,reward:'Chứng nhận mỹ thuật, không cộng chỉ số hoặc tài nguyên.'}));
}
export function claimDeepAchievement(c,id,now=c.lastAt){
 const q=deepAchievementView(c).find(x=>x.id===id);if(!q||!validTime(now)||!q.ready)throw Error('Chưa đủ điều kiện thành tựu.');if(q.claimed)return {duplicate:true,id};
 const p=ensureProgress(c);p.achievements??={};p.achievements[id]=now;remember(p,'title','Thành tựu chuyên sâu',q.name,now);return {id,duplicate:false};
}
function validProgressDevelopment(c){
 const p=c.phamGioi.progress,m=p.metrics;
 if(m!==undefined&&(!dict(m)||m.version!==1||!validTime(m.startedAt)||!['lastFight','battles','wins','losses','retreats','elapsedMs','damageDealt','damageTaken','noPillWins','streak','bestStreak','bestDps','lastCraft','crafted','bestCraftBatch'].every(k=>integer(m[k]))||m.wins+m.losses+m.retreats!==m.battles||m.noPillWins>m.wins||m.streak>m.bestStreak||!Array.isArray(m.records)||m.records.length>60||!m.records.every(x=>dict(x)&&['dps','streak','craft'].includes(x.type)&&integer(x.value)&&validTime(x.at)&&(x.enemy===null||own(ENEMIES,x.enemy))&&(x.receipt===null||text(x.receipt,180)))||!Array.isArray(m.synergies)||m.synergies.length>SYNERGIES.length||new Set(m.synergies).size!==m.synergies.length||!m.synergies.every(id=>SYNERGIES.some(x=>x.id===id))))return false;
 if(m?.economyProofs!==undefined&&(!Array.isArray(m.economyProofs)||m.economyProofs.length>2||new Set(m.economyProofs.map(x=>x.kind)).size!==m.economyProofs.length||!m.economyProofs.every(x=>dict(x)&&['self','capital'].includes(x.kind)&&/^economy[1-9]\d*$/.test(x.id)&&validTime(x.at))))return false;
 const list=p.collectionTrials;if(list!==undefined&&(!Array.isArray(list)||list.length>12||!integer(p.collectionSerial,0,999999999)||new Set(list.map(x=>x.id)).size!==list.length||!list.every(x=>{
  const catalog={pet:BEAST_SPECIES,puppet:PUPPET_SPECIES,formation:BATTLE_FORMATIONS,artifact:NATAL_ARTIFACTS,gear:GEAR}[x.kind],cap={pet:60,puppet:60,formation:10,artifact:30,gear:50}[x.kind];
  return dict(x)&&/^collection[1-9]\d{0,8}$/.test(x.id)&&Number(x.id.slice(10))<=p.collectionSerial&&catalog&&own(catalog,x.targetId)&&integer(x.level,1,cap)&&integer(x.winTarget,1,20)&&integer(x.wins,0,x.winTarget)&&['acquire','develop','victory','completed'].includes(x.phase)&&(x.boundUid===null||x.kind==='gear'&&/^g[1-9]\d{0,14}$/.test(x.boundUid))&&validTime(x.startedAt)&&(x.developedAt===null||validTime(x.developedAt)&&x.developedAt>=x.startedAt)&&(!['victory','completed'].includes(x.phase)||x.developedAt!==null&&(x.kind!=='gear'||x.boundUid!==null))&&(x.completedAt===null||validTime(x.completedAt)&&x.completedAt>=x.startedAt)&&(x.lastReceipt===null||text(x.lastReceipt,180))&&(x.phase==='completed'?x.completedAt!==null&&x.wins===x.winTarget:x.completedAt===null);
 })))return false;
 const a=p.adaptive;if(a!==undefined&&(!dict(a)||!integer(a.day,0,100000001)||!integer(a.completed)||!Array.isArray(a.accepted)||a.accepted.length>3||new Set(a.accepted).size!==a.accepted.length||!a.accepted.every(id=>text(id,150)&&id.startsWith(a.day+':'))))return false;
 for(const g of p.goals)if(g.adaptiveId!==undefined&&(!text(g.adaptiveId,150)||typeof g.adaptiveCounted!=='boolean'))return false;
 // Preserve the optional preview-era purity certificate without promoting it
 // to resonance or listing purity as an independent canonical system.
 const achievementIds=new Set([...['tower','sect','expedition','resonance','tribulation','cave','spirit','marrow','purity','titles','seals'].map(x=>'system_'+x),...['beasts','puppets','formations','artifacts'].map(x=>'collection_'+x),'craft100','no_pills10','capital','self','synergy','adaptive']);
 if(p.achievements!==undefined&&(!dict(p.achievements)||!Object.entries(p.achievements).every(([id,at])=>achievementIds.has(id)&&validTime(at))))return false;
 return true;
}
