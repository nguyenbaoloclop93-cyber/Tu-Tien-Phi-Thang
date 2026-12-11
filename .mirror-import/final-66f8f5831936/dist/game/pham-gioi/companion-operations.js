import {BEAST_SPECIES,PUPPET_SPECIES,NATAL_ARTIFACTS,BATTLE_FORMATIONS,getCompanions} from '../companions.js';
import {AREAS,ENEMIES} from '../world.js';
import {GOODS} from '../items.js';
import {evaluateSynergies} from '../synergy.js';
import {validTime,integer,reconcileState} from '../optimization/state.js';
import {requirePeace,debit,realmOf} from '../optimization/resources.js';
import {resourceCostReason} from './resources.js';
import {companionLedger,companionProfile,counterAdd,observeCompanionInvestment} from './companion-ledger.js';

const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(x,k)=>typeof k==='string'&&Object.hasOwn(x||{},k);
const need=(v,m)=>{if(!v)throw Error(m)};
const short=(v,max=180)=>typeof v==='string'&&v.length<=max&&!/[\u0000-\u001f]/.test(v);
const decimal=v=>typeof v==='string'&&/^(0|[1-9]\d{0,499})$/.test(v);
const day=now=>Math.floor((now+25200000)/86400000);
const CAT=()=>({pet:BEAST_SPECIES,puppet:PUPPET_SPECIES,artifact:NATAL_ARTIFACTS});
const FIELDS={pet:'pets',puppet:'puppets',artifact:'artifacts'};
export const PET_BEHAVIORS=Object.freeze({cycle:'Luân phiên ba kỹ năng',assault:'Ưu tiên tấn công',guard:'Ưu tiên Hộ Chủ',adaptive:'Thích ứng sinh mệnh'});
export const PUPPET_POWER=Object.freeze({legacy:{name:'Giữ vận hành cũ',energy:0,scale:1},eco:{name:'Tiết kiệm',energy:2,scale:.75},balanced:{name:'Cân bằng năng lượng',energy:5,scale:1},burst:{name:'Bạo phát',energy:10,scale:1.25}});
export const ARTIFACT_POLICIES=Object.freeze({always:'Mỗi chu kỳ sẵn sàng',low_hp:'Khi HP xuống ngưỡng',enemy_shield:'Khi địch có khiên',boss:'Chỉ trước Boss',no_overlap:'Tránh hiệu ứng đang còn'});
export const EXPEDITION_PACES=Object.freeze({quick:{name:'Gọn nhẹ · 30 phút',minutes:30,cores:1,materials:2,qi:30},balanced:{name:'Cân bằng · 45 phút',minutes:45,cores:2,materials:3,qi:45},thorough:{name:'Kỹ lưỡng · 60 phút',minutes:60,cores:3,materials:4,qi:60}});
export const COMPANION_TRIALS=Object.freeze({beast:{name:'Ngự Thú Đồng Tâm',description:'Thắng ba trận bằng cùng linh thú, mỗi trận có ít nhất một lần trợ chiến. Đối thủ thuộc khu vực phù hợp cảnh giới.'},workshop:{name:'Thiên Cơ Công Xưởng',description:'Thắng ba trận có khôi lỗi trợ chiến, tiêu tối đa 90 năng lượng trong cả thử thách; phải bật chế độ dùng năng lượng.'},resonance:{name:'Tam Thế Cộng Hưởng',description:'Thắng với ba cấu hình đồng hành khác nhau; mỗi cấu hình kích hoạt ít nhất hai cộng hưởng.'}});
const seed=now=>({version:1,startedAt:now,pets:{},puppets:{},artifacts:{},lastFightCount:0,lastReceipt:'',trials:{serial:0,active:null,history:[],medals:[]}});
export function ensureCompanionOperations(c,now=c.lastAt){
 need(validTime(now),'Thời gian đồng hành không hợp lệ.');c.phamGioi??={version:1};need(c.phamGioi.version===1,'Cần bản cập nhật Phàm Giới tương thích.');
 c.phamGioi.companions??={version:1,presets:[],history:[],serial:0};
 const s=c.phamGioi.companions;s.operations??=seed(now);need(validCompanionOperations(c),'Hồ sơ điều hành đồng hành không hợp lệ.');return s.operations;
}
function owned(c,kind,id){need(own(CAT(),kind)&&own(CAT()[kind],id)&&own(getCompanions(c)[FIELDS[kind]],id),'Chưa sở hữu đồng hành này.');return getCompanions(c)[FIELDS[kind]][id];}
function profileValid(x){return obj(x)&&validTime(x.firstAt)&&validTime(x.lastAt)&&x.lastAt>=x.firstAt&&['battles','wins','casts','damage','activeMs','expeditions','energySpent','energyReceived','opportunities','withheld','overlaps'].every(k=>integer(x[k]))&&integer(x.chargeCarry,0,999)&&x.wins<=x.battles&&x.withheld<=x.opportunities&&integer(x.bond,0,100)&&integer(x.careDay,-1,100000001)&&integer(x.careCount,0,3)&&decimal(x.spent)&&obj(x.items)&&Object.entries(x.items).every(([id,n])=>own(GOODS,id)&&integer(n))&&own(PET_BEHAVIORS,x.behavior)&&own(PUPPET_POWER,x.mode)&&own(ARTIFACT_POLICIES,x.policy)&&integer(x.threshold,10,90);}
function trialValid(x){return obj(x)&&integer(x.serial,1)&&own(COMPANION_TRIALS,x.kind)&&validTime(x.startedAt)&&validTime(x.at)&&['running','completed','failed','cancelled'].includes(x.status)&&integer(x.wins,0,3)&&integer(x.attempts,0,10)&&integer(x.energy,0,1000000)&&integer(x.realm,0,10)&&(x.pet===null||own(BEAST_SPECIES,x.pet))&&Array.isArray(x.configurations)&&x.configurations.length<=10&&x.configurations.every(v=>short(v,500))&&short(x.reason)&&short(x.lastReceipt)&&Array.isArray(x.receipts)&&x.receipts.length<=10&&x.receipts.every(v=>short(v));}
export function validCompanionOperations(c){
 try{
 const s=companionLedger(c);
 if(s!==undefined){
 if(!obj(s)||s.version!==1||!validTime(s.startedAt)||!integer(s.lastFightCount)||!short(s.lastReceipt))return false;
 for(const [kind,field] of Object.entries(FIELDS))if(!obj(s[field])||Object.entries(s[field]).some(([id,x])=>!own(CAT()[kind],id)||!own(c.companions?.[field],id)||!profileValid(x)))return false;
 const t=s.trials;if(!obj(t)||!integer(t.serial)||t.active!==null&&(!trialValid(t.active)||t.active.status!=='running'||t.active.serial>t.serial)||!Array.isArray(t.history)||t.history.length>40||!t.history.every(x=>trialValid(x)&&x.status!=='running'&&x.serial<=t.serial)||!Array.isArray(t.medals)||new Set(t.medals).size!==t.medals.length||t.medals.some(k=>!own(COMPANION_TRIALS,k)))return false;
 }
 const x=c.optimization?.companionExpedition;
 if(x?.development!==undefined&&!validExpeditionDevelopment(x.development,x))return false;
 if(c.battle?.companionRuntime!==undefined&&!validCompanionRuntime(c.battle.companionRuntime))return false;
 return true;
 }catch{return false}
}
export function configureCompanionOperations(c,{kind,id,behavior,mode,policy,threshold},now=c.lastAt){
 requirePeace(c);owned(c,kind,id);need(validTime(now),'Thời gian không hợp lệ.');
 need(kind!=='pet'||(!behavior||own(PET_BEHAVIORS,behavior)),'Hành vi linh thú không hợp lệ.');
 need(kind!=='puppet'||(!mode||own(PUPPET_POWER,mode)),'Công suất khôi lỗi không hợp lệ.');
 need(kind!=='artifact'||(!policy||own(ARTIFACT_POLICIES,policy))&&(threshold===undefined||integer(threshold,10,90)),'Điều kiện pháp bảo không hợp lệ.');
 const w=structuredClone(c);ensureCompanionOperations(w,now);const p=companionProfile(w,kind,id,now);
 if(kind==='pet'&&behavior)p.behavior=behavior;if(kind==='puppet'&&mode)p.mode=mode;
 if(kind==='artifact'){if(policy)p.policy=policy;if(threshold!==undefined)p.threshold=threshold;}p.lastAt=now;
 reconcileState(c,w);return structuredClone(p);
}
export function careCompanion(c,id,now=c.lastAt){
 requirePeace(c);owned(c,'pet',id);need(c.optimization?.companionExpedition?.id!==id,'Linh thú đang thám hiểm.');
 const w=structuredClone(c);ensureCompanionOperations(w,now);const p=companionProfile(w,'pet',id,now);need(p.bond<100,'Thân mật đã đạt 100.');
 const currentDay=day(now);if(p.careDay!==currentDay){p.careDay=currentDay;p.careCount=0;}need(p.careCount<3,'Mỗi linh thú được chăm sóc tối đa ba lần trong ngày.');
 const reason=resourceCostReason(w,'2',{herb04_hoi_xuan:2});need(!reason,reason);debit(w,2,{herb04_hoi_xuan:2});observeCompanionInvestment(w,'pet',id,c,now);
 p.bond=Math.min(100,p.bond+10);p.careCount++;p.lastAt=now;reconcileState(c,w);return {bond:p.bond,remaining:3-p.careCount,stones:'2',items:{herb04_hoi_xuan:2}};
}
export function transferPuppetEnergy(c,{from,to,amount},now=c.lastAt){
 requirePeace(c);need(validTime(now)&&integer(amount,1,1000)&&from!==to,'Chọn hai khôi lỗi khác nhau và 1–1000 năng lượng.');
 const source=owned(c,'puppet',from),target=owned(c,'puppet',to);need(source.energy>=amount,'Nguồn không đủ năng lượng.');need(target.energy+amount<=1000,'Khôi lỗi nhận vượt mức 1000 năng lượng.');
 const w=structuredClone(c);ensureCompanionOperations(w,now);w.companions.puppets[from].energy-=amount;w.companions.puppets[to].energy+=amount;
 const a=companionProfile(w,'puppet',from,now),b=companionProfile(w,'puppet',to,now);a.lastAt=b.lastAt=now;
 // Transfer is not consumption or production. The total physical energy is unchanged.
 reconcileState(c,w);return {from,to,amount};
}
export function expeditionDevelopmentQuote(c,{id,route,pace='balanced',target='material',support=false}){
 requirePeace(c);const pet=owned(c,'pet',id),area=AREAS[route];
 need(area&&area.stage<=c.stage&&area.realm<=realmOf(c),'Tuyến thám hiểm chưa mở.');need(own(EXPEDITION_PACES,pace)&&['material','beastCore'].includes(target)&&typeof support==='boolean','Phương án thám hiểm không hợp lệ.');
 need(c.companions.activePet!==id&&!c.optimization?.companionExpedition,'Linh thú cần nghỉ chiến và không có chuyến đang chờ.');need(pet.level>=1+area.realm*2,'Linh thú cần cấp '+(1+area.realm*2)+' cho tuyến này.');
 const p=EXPEDITION_PACES[pace],item=target==='material'?area.resource:'beastCore',bond=companionLedger(c)?.pets[id]?.bond||0;
 const q={version:1,id,route,pace,target,support,bond,item,quantity:target==='material'?p.materials:p.cores,qi:Math.floor(p.qi*Math.max(1,area.realm)*(1+bond/500))+(support?50:0),duration:p.minutes*60000*(support?.9:1),stones:String(5+area.realm),items:support?{herb04_hoi_xuan:2}:{}};
 q.reason=resourceCostReason(c,q.stones,q.items)||'';q.available=!q.reason;
 q.token=JSON.stringify([id,route,pace,target,support,bond,pet,c.stones,c.inventory,resourceCostReason(c,q.stones,q.items),c.companions.activePet,c.optimization?.companionExpedition||null]);return q;
}
function validExpeditionDevelopment(d,x){
 if(!obj(d)||d.version!==1||!own(AREAS,d.route)||!own(EXPEDITION_PACES,d.pace)||!['material','beastCore'].includes(d.target)||typeof d.support!=='boolean'||!integer(d.bond,0,100)||!validTime(d.startedAt))return false;
 const a=AREAS[d.route],p=EXPEDITION_PACES[d.pace];
 return x.realm===a.realm&&d.item===(d.target==='material'?a.resource:'beastCore')&&d.quantity===(d.target==='material'?p.materials:p.cores)&&d.qi===Math.floor(p.qi*Math.max(1,a.realm)*(1+d.bond/500))+(d.support?50:0)&&d.duration===p.minutes*60000*(d.support?.9:1)&&integer(x.remaining,0,d.duration);
}
export function observeCompanionExpedition(c,x,now=c.lastAt){
 if(!companionLedger(c))return;const p=companionProfile(c,'pet',x.id,now);counterAdd(p,'expeditions',1);p.lastAt=now;
}
export function beginCompanionBattle(c,b,now=c.lastAt){
 if(!companionLedger(c)||b.companionRuntime)return;const r={version:1,receipt:b.receipt||'',fightCount:c.journey.fights+(c.battle===b?0:1),startedAt:now,pet:null,puppet:null,artifact:null,casts:{pet:0,puppet:0,artifact:0},damage:{pet:0,puppet:0,artifact:0},energySpent:0,opportunities:0,withheld:0,overlaps:0,artifactTurn:-1,decisions:{pet:-1,puppet:-1},cache:{},synergies:evaluateSynergies(c).filter(x=>x.active).map(x=>x.id),configuration:JSON.stringify([c.companions.activePet,c.companions.activePuppet,c.companions.activeFormation,c.companions.activeArtifact])};
 for(const kind of ['pet','puppet','artifact'])if(b[kind]){const p=companionProfile(c,kind,b[kind].id,now);r[kind]={id:b[kind].id,behavior:p.behavior,bond:p.bond,mode:p.mode,policy:p.policy,threshold:p.threshold};}b.companionRuntime=r;
}
export function validCompanionRuntime(r){
 if(!obj(r)||r.version!==1||!short(r.receipt)||!integer(r.fightCount)||!validTime(r.startedAt)||!short(r.configuration,500)||!Array.isArray(r.synergies)||r.synergies.length>12||!r.synergies.every(x=>short(x,80))||!['energySpent','opportunities','withheld','overlaps'].every(k=>integer(r[k]))||!integer(r.artifactTurn,-1,1000000)||r.artifactTurn>=0&&typeof r.artifactAllowed!=='boolean'||!obj(r.decisions)||!obj(r.cache))return false;
 for(const kind of ['pet','puppet','artifact']){const p=r[kind];if(p!==null&&(!obj(p)||!own(CAT()[kind],p.id)||!own(PET_BEHAVIORS,p.behavior)||!own(PUPPET_POWER,p.mode)||!own(ARTIFACT_POLICIES,p.policy)||!integer(p.bond,0,100)||!integer(p.threshold,10,90)))return false;if(!integer(r.casts?.[kind])||!integer(r.damage?.[kind]))return false;}
 return ['pet','puppet'].every(k=>integer(r.decisions[k],-1,1000000)&&(!r.cache[k]||obj(r.cache[k])&&typeof r.cache[k].enabled==='boolean'&&integer(r.cache[k].index,0,2)&&typeof r.cache[k].scale==='number'&&r.cache[k].scale>=0&&r.cache[k].scale<=1.25));
}
export function companionSkillDecision(c,b,kind,defaultIndex){
 const r=b.companionRuntime,p=r?.[kind];if(!p)return {enabled:true,index:defaultIndex,scale:1};
 if(r.decisions[kind]===b.turns)return {...r.cache[kind]};
 let index=defaultIndex,scale=1,enabled=true;
 if(kind==='pet'){
 const aggressive=()=>b.pet.skillLvs[1]>b.pet.skillLvs[0]?1:0;
 if(p.behavior==='assault')index=aggressive();
 if(p.behavior==='guard')index=b.p.fx.power?aggressive():2;
 if(p.behavior==='adaptive')index=b.p.hp<=b.p.s.hp*.5&&!b.p.fx.power?2:aggressive();
 scale=1+p.bond/1000;
 }else if(kind==='puppet'){
 const power=PUPPET_POWER[p.mode],state=c.companions.puppets[p.id];scale=power.scale;
 if(power.energy){enabled=state.energy>=power.energy;if(enabled){state.energy-=power.energy;counterAdd(r,'energySpent',power.energy);const profile=companionProfile(c,'puppet',p.id,b.started+b.elapsed);counterAdd(profile,'energySpent',power.energy);profile.lastAt=b.started+b.elapsed;}}
 }
 r.decisions[kind]=b.turns;r.cache[kind]={enabled,index,scale};return {...r.cache[kind]};
}
export function artifactMayActivate(c,b){
 const r=b.companionRuntime,p=r?.artifact;if(!p)return true;
 if(r.artifactTurn===b.turns)return r.artifactAllowed;
 r.artifactTurn=b.turns;counterAdd(r,'opportunities',1);
 const art=b.artifact,target=['shield','regen','power'].includes(art.fx)?b.p:b.e,overlap=!!(art.fx&&target.fx[art.fx]);if(overlap)counterAdd(r,'overlaps',1);
 const allowed=p.policy==='always'||p.policy==='low_hp'&&b.p.hp*100<=b.p.s.hp*p.threshold||p.policy==='enemy_shield'&&!!b.e.fx.shield||p.policy==='boss'&&['boss','hidden'].includes(ENEMIES[b.id]?.rank)||p.policy==='no_overlap'&&!overlap;
 r.artifactAllowed=!!allowed;if(!allowed)counterAdd(r,'withheld',1);return !!allowed;
}
export function companionActivation(c,b,kind,{beforeDamage=0,afterDamage=0}={}){
 const r=b.companionRuntime;if(!r?.[kind])return;counterAdd(r.casts,kind,1);counterAdd(r.damage,kind,afterDamage-beforeDamage);
}
function closeTrial(s,t,status,reason,now){t.status=status;t.reason=reason;t.at=now;s.trials.history.unshift(structuredClone(t));s.trials.history.length=Math.min(40,s.trials.history.length);if(status==='completed'&&!s.trials.medals.includes(t.kind))s.trials.medals.push(t.kind);s.trials.active=null;}
export function finishCompanionBattle(c,b,result,now=c.lastAt){
 const s=companionLedger(c),r=b.companionRuntime;if(!s||!r||r.receipt===s.lastReceipt||r.fightCount<=s.lastFightCount)return false;
 for(const kind of ['pet','puppet','artifact'])if(r[kind]){const p=companionProfile(c,kind,r[kind].id,now);counterAdd(p,'battles',1);counterAdd(p,'wins',Number(result==='win'));counterAdd(p,'casts',r.casts[kind]);counterAdd(p,'damage',r.damage[kind]);counterAdd(p,'activeMs',b.elapsed);if(kind==='artifact')for(const k of ['opportunities','withheld','overlaps'])counterAdd(p,k,r[k]);p.lastAt=now;}
 s.lastReceipt=r.receipt;s.lastFightCount=r.fightCount;
 const t=s.trials.active;if(t&&r.startedAt>=t.startedAt&&!t.receipts.includes(r.receipt)){
 t.receipts.push(r.receipt);t.lastReceipt=r.receipt;t.at=now;t.attempts++;t.energy+=r.energySpent;
 const area=AREAS[ENEMIES[b.id]?.area],realmOk=(area?.realm??-1)>=Math.max(0,t.realm-1);
 const eligible=realmOk&&(t.kind==='beast'?r.pet?.id===t.pet&&r.casts.pet>0:t.kind==='workshop'?r.puppet?.mode!=='legacy'&&r.casts.puppet>0:r.synergies.length>=2&&!t.configurations.includes(r.configuration));
 if(result!=='win')closeTrial(s,t,'failed','Thử thách kết thúc khi thua hoặc rút lui.',now);
 else if(t.kind==='workshop'&&t.energy>90)closeTrial(s,t,'failed','Đã vượt ngân sách 90 năng lượng.',now);
 else{if(eligible){t.wins++;t.configurations.push(r.configuration);t.reason='Đã ghi '+t.wins+' / 3 trận đủ điều kiện.';}else t.reason='Trận chưa đạt điều kiện cấu hình hoặc khu vực của thử thách.';if(t.wins>=3)closeTrial(s,t,'completed','Hoàn thành ba trận đủ điều kiện. Nhận chứng nhận, không phát tài nguyên.',now);else if(t.attempts>=10)closeTrial(s,t,'failed','Đã đạt giới hạn mười trận.',now);}
 }
 return true;
}
export function startCompanionTrial(c,kind,now=c.lastAt){
 requirePeace(c);need(own(COMPANION_TRIALS,kind),'Thử thách đồng hành không tồn tại.');const w=structuredClone(c),s=ensureCompanionOperations(w,now);need(!s.trials.active,'Hãy hoàn tất hoặc dừng thử thách đồng hành trước.');need(s.trials.serial<Number.MAX_SAFE_INTEGER,'Sổ thử thách đã đầy.');
 if(kind==='beast')need(w.companions.activePet,'Cần xuất chiến một linh thú.');
 if(kind==='workshop')need(w.companions.activePuppet&&(s.puppets[w.companions.activePuppet]?.mode||'legacy')!=='legacy','Chọn một khôi lỗi và bật chế độ năng lượng.');
 if(kind==='resonance')need(evaluateSynergies(w).filter(x=>x.active).length>=2,'Cần ít nhất hai cộng hưởng đang hoạt động.');
 s.trials.active={serial:++s.trials.serial,kind,startedAt:now,at:now,status:'running',wins:0,attempts:0,energy:0,realm:realmOf(c),pet:c.companions.activePet||null,configurations:[],receipts:[],lastReceipt:'',reason:'Đang chờ trận chiến đủ điều kiện.'};reconcileState(c,w);return structuredClone(s.trials.active);
}
export function cancelCompanionTrial(c,now=c.lastAt){need(validTime(now),'Thời gian không hợp lệ.');const s=companionLedger(c);if(s?.trials.active)closeTrial(s,s.trials.active,'cancelled','Đã dừng theo yêu cầu.',now);}
export function companionOperationsView(c){
 const s=companionLedger(c),p=getCompanions(c),profiles={};
 for(const [kind,field] of Object.entries(FIELDS))profiles[field]=Object.keys(p[field]).map(id=>{const row=s?.[field][id],mode=kind==='puppet'?PUPPET_POWER[row?.mode||'legacy']:null;return {id,name:CAT()[kind][id].name,state:structuredClone(p[field][id]),record:row?structuredClone(row):null,energyCasts:mode?.energy?Math.floor(p[field][id].energy/mode.energy):null,energyPerCast:mode?.energy||0,damagePerEnergy:row?.energySpent?row.damage/row.energySpent:null,damagePerMinute:row?.activeMs?row.damage/(row.activeMs/60000):null,badges:row?[...(row.wins>=10?['Mười chiến thắng']:[]),...(kind==='pet'&&row.expeditions>=3?['Ba chuyến thám hiểm']:[]),...(kind==='pet'&&row.bond===100?['Đồng tâm viên mãn']:[])]:[]};});
 const conflicts=[];
 const formation=BATTLE_FORMATIONS[p.activeFormation],artifact=NATAL_ARTIFACTS[p.activeArtifact];if(formation&&artifact&&formation.fx===artifact.fx&&['shield','power','regen','guard','break'].includes(artifact.fx))conflicts.push('Trận pháp và pháp bảo cùng tạo '+artifact.fx+'. Hiệu ứng hiện tại giữ mức mạnh nhất và gia hạn; không cộng dồn hai lần.');
 if(artifact?.fx==='power'&&p.activePet)conflicts.push('Kỹ năng thứ ba của linh thú và pháp bảo có thể cùng tạo Tăng Công. Chế độ Tránh hiệu ứng đang còn giúp hoãn pháp bảo tới chu kỳ kế.');
 return {enabled:!!s,startedAt:s?.startedAt||null,...profiles,routes:Object.values(AREAS).filter(a=>a.stage<=c.stage&&a.realm<=realmOf(c)).map(a=>({id:a.id,name:a.name,resource:a.resource,minPetLevel:1+a.realm*2})),conflicts,trials:structuredClone(s?.trials||{active:null,history:[],medals:[]}),expedition:c.optimization?.companionExpedition?structuredClone(c.optimization.companionExpedition):null};
}
