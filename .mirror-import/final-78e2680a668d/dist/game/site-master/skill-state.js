import {take} from '../trades/state.js';
import {MASTER_SKILLS,MASTER_SKILL_BY_ID,SKILL_OWNER_LIMITS,skillSlot} from './skill-catalog.js';
import {SCROLLS} from '../scrolls.js';
import {SKILLS,skillList,log} from '../adventure.js';
import {masterBonus} from './stat-runtime.js';
import {resourceCostReason} from '../pham-gioi/resources.js';

export const SKILL_QUALITY_FACTORS=Object.freeze([1,1.2,1.5,1.9,2.4,3,3.8,4.8,6]);
export const SKILL_MASTERY_THRESHOLDS=Object.freeze([0,100,500,2000,6000,15000,40000,100000]);
export const SKILL_REFINEMENTS=Object.freeze(['power','economy','cooldown','accuracy','effect']);
const bookFor=Object.fromEntries(Object.values(SCROLLS).filter(row=>row.spell).map(row=>[row.spell,row.id]));
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x),own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const int=(n,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
export const skillOwnerType=ownerId=>ownerId==='character'?'character':String(ownerId).split('/')[0];
export const skillRealm=c=>c.stage?Math.min(10,Math.floor((c.stage-1)/4)+1):0;
export function skillXpNext(skill,level){if(!skill||!int(level,1,100))throw Error('Cấp kỹ năng không hợp lệ.');return Math.ceil(100*level**1.45*SKILL_QUALITY_FACTORS[skill.quality]);}
const emptyBook=()=>({learned:{},loadout:{active:[],passive:[],talent:[],ultimate:[]},profile:'balanced'});
const freshSkill=()=>({level:1,xp:0,mastery:0,refinement:{},variant:null,awakened:false,evolved:false,inscription:null});
export function ownedSkillOwners(c){
 const out=[{id:'character',type:'character',name:c.name||'Nhân vật'}],comp=c.companions||{};
 for(const [type,field] of [['pet','pets'],['puppet','puppets'],['artifact','artifacts'],['formation','formations']])for(const id of Object.keys(comp[field]||{}))out.push({id:type+'/'+id,type,name:id});
 for(const id of Object.keys(c.systems?.spirit?.unlocked||{}))if(c.systems.spirit.unlocked[id])out.push({id:'spirit/'+id,type:'spirit',name:id});
 return out;
}
function ownerAvailable(c,id){return ownedSkillOwners(c).some(row=>row.id===id);}
function ensure(c){return c.dao.masterSkills??={version:1,revision:0,owners:{},receipts:[]};}
function legacyState(c,id){
 if(own(SKILLS,id)&&skillList(c).includes(id))return freshSkill();
 const book=c.dao.library[bookFor[id]];if(!book?.learned)return null;
 return {...freshSkill(),level:Math.min(MASTER_SKILL_BY_ID[id].maxLevel,Math.max(1,book.level)),mastery:book.xp||0};
}
export function skillBook(c,ownerId='character'){
 const saved=c.dao?.masterSkills?.owners?.[ownerId];return saved||emptyBook();
}
export function knownMasterSkills(c,ownerId='character'){
 const learned={...skillBook(c,ownerId).learned};
 if(ownerId==='character')for(const skill of MASTER_SKILLS.filter(row=>row.legacy)){const state=legacyState(c,skill.id);if(state&&!learned[skill.id])learned[skill.id]=state;}
 return learned;
}
function requireThat(ok,reason){if(!ok)throw Error(reason);}
export function skillQuote(c,ownerId,id,operation,arg=''){
 const skill=MASTER_SKILL_BY_ID[id],ownerType=skillOwnerType(ownerId),book=skillBook(c,ownerId),known=knownMasterSkills(c,ownerId),state=known[id];
 const quote={ownerId,id,operation,arg,stones:0,items:{},insight:0,condition:'',outcome:'',revision:c.dao.masterSkills?.revision||0};
 try{
  requireThat(ownerAvailable(c,ownerId),'Chưa sở hữu chủ thể này.');requireThat(skill&&skill.ownerTypes.includes(ownerType),'Kỹ năng không dành cho chủ thể này.');
  requireThat(!c.battle&&!c.journey.farm.active,'Hãy kết thúc trận và phiên săn trước.');requireThat(skillRealm(c)>=skill.requiredRealm,'Chưa đạt cảnh giới học kỹ năng.');
  const price=n=>{quote.stones=Math.ceil(n);};
  switch(operation){
   case 'learn':requireThat(!state,'Kỹ năng đã được học.');requireThat(skill.source.kind==='trainer','Kỹ năng này cần nguồn truyền thừa hoặc dung hợp.');price(skill.source.stones);quote.items={...skill.source.items};quote.outcome='Học '+skill.nameVi+'.';break;
   case 'train':requireThat(state&&state.level<skill.maxLevel,'Chưa học hoặc kỹ năng đã đạt giới hạn.');price((8+state.level*4)*SKILL_QUALITY_FACTORS[skill.quality]);quote.items={scrollPage:Math.max(1,Math.ceil((skillXpNext(skill,state.level)-state.xp)/100))};quote.outcome='Lên cấp '+(state.level+1)+' '+skill.nameVi+'.';break;
   case 'level':requireThat(state&&state.level<skill.maxLevel&&state.xp>=skillXpNext(skill,state.level),'Chưa đủ kinh nghiệm kỹ năng.');price((4+state.level*2)*SKILL_QUALITY_FACTORS[skill.quality]);quote.outcome='Lên cấp '+(state.level+1)+' '+skill.nameVi+'.';break;
   case 'refine':requireThat(state&&SKILL_REFINEMENTS.includes(arg),'Nhánh tinh tiến không hợp lệ.');requireThat((state.refinement[arg]||0)<3&&Object.values(state.refinement).reduce((a,b)=>a+b,0)<5,'Đã đạt giới hạn tinh tiến.');price(25+state.level*5);quote.items={scrollPage:2};quote.insight=5;quote.outcome='Tinh tiến '+skill.nameVi+'.';break;
   case 'variant':requireThat(state&&state.level>=3&&skill.variants.includes(arg)&&state.variant!==arg,'Biến chiêu chưa thể chọn.');price(35+skill.requiredRealm*8);quote.insight=4;quote.outcome='Chuyển biến chiêu của '+skill.nameVi+'.';break;
   case 'awaken':requireThat(state&&!state.awakened&&state.level>=Math.max(3,Math.ceil(skill.maxLevel*.2))&&skillRealm(c)>=skill.awakening.realm,'Chưa đủ cấp và cảnh giới để thức tỉnh.');price(80+skill.requiredRealm*20);quote.items={essence:3};quote.insight=10;quote.outcome='Thức tỉnh '+skill.nameVi+'.';break;
   case 'evolve':requireThat(state&&state.awakened&&!state.evolved&&state.level>=Math.ceil(skill.maxLevel*.5)&&skillRealm(c)>=skill.evolutions.realm,'Chưa đủ điều kiện tiến hóa.');price(160+skill.requiredRealm*40);quote.items={essence:6,scrollPage:5};quote.insight=20;quote.outcome='Tiến hóa '+skill.nameVi+'.';break;
   case 'inscribe':requireThat(state&&state.level>=5&&['power','economy','cooldown','effect'].includes(arg)&&state.inscription!==arg,'Chưa thể khắc ấn này.');price(50+skill.requiredRealm*10);quote.items={essence:2};quote.insight=6;quote.outcome='Khắc ấn '+skill.nameVi+'.';break;
   case 'fuse':{
    requireThat(!state&&skill.source.kind==='fusion','Không có công thức dung hợp này.');
    const components=Object.keys(known).sort().filter(key=>MASTER_SKILL_BY_ID[key]?.family!=='link'&&known[key].level>=3);
    const pair=components.flatMap((a,i)=>components.slice(i+1).map(b=>[a,b])).find(pair=>skill.source.requiresTags.every(tag=>pair.some(key=>MASTER_SKILL_BY_ID[key].comboTags.includes(tag))));
    requireThat(pair,'Cần hai kỹ năng cấp 3 tạo đủ ấn liên kết.');
    quote.components=pair;price(120+skill.requiredRealm*30);quote.items={scrollPage:5,essence:3};quote.insight=12;quote.outcome='Dung hợp '+skill.nameVi+' và giữ hai kỹ năng gốc.';break;
   }
   case 'equip':{
    requireThat(state,'Chưa học kỹ năng.');const slot=skillSlot(skill.category),ids=book.loadout[slot]||[],limit=SKILL_OWNER_LIMITS[ownerType]?.[slot]||0;
    requireThat(!ids.includes(id),'Kỹ năng đã nằm trong cấu hình.');requireThat(ids.length<limit,'Ô kỹ năng của chủ thể đã đầy.');quote.outcome='Trang bị '+skill.nameVi+'.';break;
   }
   case 'unequip':requireThat(Object.values(book.loadout).some(ids=>ids.includes(id)),'Kỹ năng chưa được trang bị.');quote.outcome='Gỡ '+skill.nameVi+'.';break;
   default:throw Error('Hành động kỹ năng không hợp lệ.');
  }
  if(quote.insight>(c.dao.insight||0))quote.condition='Thiếu ngộ đạo.';
  const reserved=resourceCostReason(c,String(quote.stones),quote.items);if(reserved)quote.condition=reserved;
 }catch(error){quote.condition=error.message;}
 return quote;
}
export function performSkill(c,ownerId,id,operation,arg='',now=c.lastAt,context={}){
 const current=c.dao.masterSkills,transactionId=context.transactionId;
 if(transactionId!==undefined&&(!/^[-\w.:/]{1,180}$/.test(transactionId)))throw Error('Biên nhận kỹ năng không hợp lệ.');
 if(transactionId&&current?.receipts.includes(transactionId))return {applied:false,reason:'already_applied'};
 if(context.expectedRevision!==undefined&&context.expectedRevision!==(current?.revision||0))throw Error('Cấu hình kỹ năng đã thay đổi.');
 const quote=skillQuote(c,ownerId,id,operation,arg);if(quote.condition)throw Error(quote.condition);
 if(context.reserve!==undefined&&BigInt(c.stones)-BigInt(quote.stones)<BigInt(context.reserve))throw Error('Chạm mức linh thạch dự trữ.');
 const previous=knownMasterSkills(c,ownerId)[id],state=previous?structuredClone(previous):freshSkill(),skill=MASTER_SKILL_BY_ID[id];
 c.stones=String(BigInt(c.stones)-BigInt(quote.stones));for(const [item,n] of Object.entries(quote.items))take(c,item,n);c.dao.insight-=quote.insight;
 const system=ensure(c),book=system.owners[ownerId]??=emptyBook();book.learned[id]=state;
 switch(operation){
  case 'train':state.mastery=Math.min(100000,state.mastery+skillXpNext(skill,state.level));state.level++;state.xp=0;break;
  case 'level':state.xp-=skillXpNext(skill,state.level);state.level++;break;
  case 'refine':state.refinement[arg]=(state.refinement[arg]||0)+1;break;
  case 'variant':state.variant=arg;break;
  case 'awaken':state.awakened=true;break;
  case 'evolve':state.evolved=true;break;
  case 'inscribe':state.inscription=arg;break;
  case 'equip':book.loadout[skillSlot(skill.category)].push(id);break;
  case 'unequip':for(const ids of Object.values(book.loadout)){const index=ids.indexOf(id);if(index>=0)ids.splice(index,1);}break;
 }
 system.revision++;if(transactionId){system.receipts.push(transactionId);if(system.receipts.length>64)system.receipts.shift();}
 log(c,'system',quote.outcome,now);return {applied:true,quote,revision:system.revision};
}
export function trainedMasterSkill(c,ownerId,id){
 const skill=MASTER_SKILL_BY_ID[id],state=knownMasterSkills(c,ownerId)[id];if(!skill||!state)return null;
 const mastery=SKILL_MASTERY_THRESHOLDS.filter(n=>state.mastery>=n).length-1,levelFactor=1+.025*(state.level-1),refinement=state.refinement;
 const power=levelFactor*(1+(refinement.power||0)*.03+(state.inscription==='power'?.03:0)+(state.awakened?.1:0)+(state.evolved?.12:0)+mastery*.01);
 const cooldown=Math.max(500,Math.ceil(skill.cooldownMs*(1-Math.min(.4,(refinement.cooldown||0)*.02+(state.inscription==='cooldown'?.02:0)+masterBonus(c,'cooldown_reduction',ownerId)))));
 const economy=Math.min(.3,(refinement.economy||0)*.02+(state.inscription==='economy'?.02:0)+masterBonus(c,'mana_cost',ownerId));
 const targetCount=state.variant==='spread'?Math.min(20,skill.targeting.count+1):state.variant==='focus'?1:skill.targeting.count;
 return {...skill,level:state.level,mastery,power,cooldownMs:skill.category==='link'?Math.max(8000,cooldown):skill.cooldownMs?cooldown:0,resourceCost:{...skill.resourceCost,flat:Math.ceil(skill.resourceCost.flat*(1-economy)),percent:skill.resourceCost.percent*(1-economy)},targeting:{...skill.targeting,count:targetCount},accuracyBonus:(refinement.accuracy||0)*.02,effectFactor:1+(refinement.effect||0)*.02+(state.inscription==='effect'?.02:0),effects:skill.effects.map(effect=>({...effect,...(effect.coefficient!==undefined?{coefficient:effect.coefficient*power*(state.variant==='spread'?.85:state.variant==='focus'&&skill.targeting.count>1?1.18:1)}:{})}))};
}
export function grantMasterSkillXp(c,ownerId,id,amount){
 const state=c.dao.masterSkills?.owners?.[ownerId]?.learned?.[id];if(!state||!int(amount,0,1000000))return false;
 const gain=Math.floor(amount*(1+Math.min(.3,masterBonus(c,'insight')+masterBonus(c,'comprehension')+masterBonus(c,'xp_gain'))));state.xp=Math.min(100000000,state.xp+gain);state.mastery=Math.min(100000,state.mastery+gain);return true;
}
export function validMasterSkills(c){
 const system=c.dao?.masterSkills;if(system===undefined)return true;
 if(!object(system)||system.version!==1||!int(system.revision)||!object(system.owners)||Object.keys(system.owners).length>128||!Array.isArray(system.receipts)||system.receipts.length>64||system.receipts.some(id=>typeof id!=='string'||!/^[-\w.:/]{1,180}$/.test(id))||new Set(system.receipts).size!==system.receipts.length)return false;
 for(const [ownerId,book] of Object.entries(system.owners)){
  const type=skillOwnerType(ownerId);if(!ownerAvailable(c,ownerId)||!object(book)||!object(book.learned)||Object.keys(book.learned).length>600||!object(book.loadout)||!['balanced','attack','survival','farm','boss','custom'].includes(book.profile))return false;
  for(const [id,state] of Object.entries(book.learned)){
   const skill=MASTER_SKILL_BY_ID[id];if(!skill||!skill.ownerTypes.includes(type)||!object(state)||!int(state.level,1,skill.maxLevel)||!int(state.xp,0,100000000)||!int(state.mastery,0,100000)||!object(state.refinement)||Object.entries(state.refinement).some(([key,n])=>!SKILL_REFINEMENTS.includes(key)||!int(n,1,3))||Object.values(state.refinement).reduce((a,b)=>a+b,0)>5||!(state.variant===null||skill.variants.includes(state.variant))||typeof state.awakened!=='boolean'||typeof state.evolved!=='boolean'||state.evolved&&!state.awakened||![null,'power','economy','cooldown','effect'].includes(state.inscription))return false;
  }
  const selected=[];for(const slot of ['active','passive','talent','ultimate']){const ids=book.loadout[slot];if(!Array.isArray(ids)||ids.length>(SKILL_OWNER_LIMITS[type]?.[slot]||0)||ids.some(id=>!own(book.learned,id)||skillSlot(MASTER_SKILL_BY_ID[id].category)!==slot))return false;selected.push(...ids);}if(new Set(selected).size!==selected.length)return false;
 }
 return true;
}
