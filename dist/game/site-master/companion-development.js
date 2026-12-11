import {PHYSIQUES} from '../traits.js';
import * as companions from '../companions.js';
import {resourceCostReason} from '../pham-gioi/resources.js';
import {take} from '../trades/state.js';
import {log} from '../adventure.js';
import {masterBonus,applyOwnerStats} from './stat-runtime.js';
import {ownerEquipmentValues} from './owner-equipment.js';

const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o||{},k),obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=(v,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=a&&v<=b,need=(v,m)=>{if(!v)throw Error(m)};
const bonus=(c,id,owner)=>masterBonus(c,id,owner)+(owner==='character'?0:masterBonus(c,id))+(owner.startsWith('pet/')&&id.startsWith('beast_')?masterBonus(c,id,'profession/beast'):0);
const percent=(c,id,owner,cap=.5)=>Math.min(cap,Math.max(0,bonus(c,id,owner)));
const realm=c=>c.stage?1+Math.floor((c.stage-1)/4):0;
const traitMap={kim:'swordBody',moc:'woodBody',thuy:'iceBody',hoa:'duong',tho:'elephantBody'};
export const newCompanionDevelopment=()=>({version:1,revision:0,pets:{},puppets:{},spirits:{},artifacts:{},formations:{},receipts:[]});
const state=c=>c.companions?.master||newCompanionDevelopment();
export function ensureCompanionDevelopment(c){need(c.companions,'Chưa mở hệ thống đồng hành.');return c.companions.master??=newCompanionDevelopment();}
export function seedCompanionDevelopment(c,type,id,element=c.root){
 const s=ensureCompanionDevelopment(c);
 if(type==='pet')return s.pets[id]??={traitId:traitMap[companions.BEAST_SPECIES[id]?.element||element]||'pham',bloodline:0,stars:0,evolution:0,bond:0,purity:0};
 if(type==='puppet')return s.puppets[id]??={durability:1000,maxDurability:1000};
 if(type==='spirit')return s.spirits[id]??={level:1,stars:0,soul:100,soulCarry:0,link:false};
 if(type==='artifact')return s.artifacts[id]??={fuel:60000,upkeepCarry:0};
 if(type==='formation')return s.formations[id]??={fuel:60000,upkeepCarry:0};
 throw Error('Chủ thể đồng hành không hợp lệ.');
}
export function petGrowth(c,id,base){
 const s=state(c).pets[id];if(!s)return {values:base,bonus:0,trait:null};
 const pure=s.purity/100,bond=s.bond/100;
 const growth=Math.min(.5,s.stars*.01+s.bloodline*.015+s.evolution*.035+pure*.05+bond*.025);
 const trait=PHYSIQUES[s.traitId],values={...base};
 for(const key of ['hp','atk','def','speed'])values[key]=base[key]*(1+Math.min(.65,growth+(trait?.bonus[key]||0)*Math.min(1,s.bloodline/10)));
 return {values,bonus:growth,trait:s.traitId};
}
export function puppetEnergyCap(c,id){return Math.min(10000000,1000+Math.floor(bonus(c,'puppet_energy','puppet/'+id)));}
export function puppetDurabilityCap(c,id){return Math.min(10000000,1000+Math.floor(bonus(c,'durability','puppet/'+id)));}
export function spiritSoulCap(c,id){return Math.min(10000000,100+Math.floor(bonus(c,'spirit_energy','spirit/'+id)));}
export function ownerSupportProfile(c,type,id,base){
 const key=type+'/'+id,extra=ownerEquipmentValues(c,type,id,base),prefix={pet:'beast',puppet:'puppet',spirit:'spirit'}[type];
 if(prefix)for(const stat of ['hp','atk','def','speed'])if(!(type==='puppet'&&stat==='hp'))extra[stat]=(extra[stat]||0)+masterBonus(c,prefix+'_'+stat);
 return applyOwnerStats(c,key,base,extra);
}
export function ownerSupportActive(c,type,id){
 const bank=type==='artifact'?state(c).artifacts:state(c).formations;
 return !own(bank,id)||bank[id].fuel>0;
}
export function nextOwnerBoundary(c){
 const s=c.companions?.master;if(!s)return Infinity;
 return Math.min(s.artifacts[c.companions.activeArtifact]?.fuel||Infinity,s.formations[c.companions.activeFormation]?.fuel||Infinity);
}
export function tickOwnerSupports(c,ms){
 const s=c.companions?.master;if(!s||!int(ms,1))return;
 for(const [bank,id] of [['artifacts',c.companions.activeArtifact],['formations',c.companions.activeFormation]])if(s[bank][id]?.fuel>0)s[bank][id].fuel=Math.max(0,s[bank][id].fuel-ms);
 const id=c.systems?.spirit?.active,v=s.spirits[id];
 if(v&&c.training&&v.soul<spiritSoulCap(c,id)){
  const cap=spiritSoulCap(c,id),perSecond=1+cap*percent(c,'spirit_regen','spirit/'+id,.1),rate=Math.floor(perSecond*1000),raw=ms*rate+v.soulCarry;
  const gain=Math.floor(raw/1000000);v.soulCarry=raw%1000000;v.soul=Math.min(cap,v.soul+gain);if(v.soul===cap)v.soulCarry=0;
 }
}
export function ownerCombatTriggers(c){
 const comp=c.companions||{},s=state(c),out=[];
 for(const [type,id] of [['pet',comp.activePet],['puppet',comp.activePuppet],['spirit',c.systems?.spirit?.active],['artifact',comp.activeArtifact],['formation',comp.activeFormation]])if(id){
  const ownerId=type+'/'+id;
  out.push({type,id,ownerId,sourceId:'owner:'+ownerId,event:type==='spirit'?'counter':type==='formation'?'pulse':'attack',
   cost:type==='puppet'?Math.max(1,Math.ceil(12*(1-percent(c,'puppet_cost',ownerId,.3)))):type==='spirit'?Math.max(1,Math.ceil(8*(1-percent(c,'spirit_link',ownerId)*.25))):0,
   cooldownMs:type==='spirit'?8000:type==='artifact'?Math.max(8000,Math.ceil(12000*(1-percent(c,'relic_cd',ownerId,.4)))):type==='formation'?Math.max(8000,Math.ceil(12000/(1+percent(c,'array_setup',ownerId)))):0,
   active:type==='puppet'?(comp.puppets[id].energy>0&&(!s.puppets[id]||s.puppets[id].durability>0)):
    type==='spirit'?(!s.spirits[id]||s.spirits[id].soul>0):['artifact','formation'].includes(type)?ownerSupportActive(c,type,id):true,
   skillScale:1+Math.min(.75,type==='pet'?percent(c,'beast_skill',ownerId)+percent(c,'beast_intellect',ownerId)*.5+percent(c,'beast_link',ownerId)+percent(c,'beast_blood',ownerId)+percent(c,'bond',ownerId,1)*.25:
    type==='puppet'?percent(c,'mechanism',ownerId):type==='spirit'?percent(c,'spirit_skill',ownerId)+percent(c,'spirit_link',ownerId)+(s.spirits[id]?((s.spirits[id].level-1)*.005+s.spirits[id].stars*.025+(s.spirits[id].link?.05:0)):0):
    type==='artifact'?percent(c,'relic_power',ownerId)+percent(c,'relic_effect',ownerId)+percent(c,'relic_intellect',ownerId)*.25+percent(c,'relic_spirit',ownerId)*.25+percent(c,'relic_bond',ownerId)*.25+percent(c,'bond_power',ownerId)+percent(c,'bond_burst',ownerId)*.2:
    percent(c,'array_power',ownerId)+percent(c,'array_core',ownerId)+percent(c,'array_link',ownerId)*.25)});
 }
 return out;
}
export function ownerTriggerQuote(c,b,type,rootId=b.started+'/'+b.turns,costSpec=null){
 const d=ownerCombatTriggers(c).find(x=>x.type===type);if(!d||!d.active)return null;
 if(costSpec!==null){
  if(!obj(costSpec)||!Number.isFinite(costSpec.flat)||costSpec.flat<0||!Number.isFinite(costSpec.percent)||costSpec.percent<0||costSpec.percent>1)return null;
  if(type==='puppet'||type==='spirit'){
   const maximum=type==='puppet'?puppetEnergyCap(c,d.id):spiritSoulCap(c,d.id),discount=type==='puppet'?percent(c,'puppet_cost',d.ownerId,.3):percent(c,'spirit_link',d.ownerId)*.25;
   d.cost=Math.max(1,Math.ceil((costSpec.flat+maximum*costSpec.percent)*(1-discount)));
  }
 }
 const runtime=b.ownerRuntime||{version:1,readyAt:{},sharedReady:0,roots:[]},clock=b.elapsed;
 if(!int(clock,0,1000000000))return null;
 if(runtime.readyAt[d.ownerId]>clock)return null;
 const rootStamp=type==='spirit'?String(rootId):d.ownerId+'|'+String(rootId);if(rootStamp.length>160||runtime.roots.includes(rootStamp))return null;
 if(type==='spirit'&&(runtime.roots.includes(String(rootId))||runtime.sharedReady>clock))return null;
 const s=state(c);if(type==='puppet'&&c.companions.puppets[d.id].energy<d.cost||type==='spirit'&&s.spirits[d.id]&&s.spirits[d.id].soul<d.cost)return null;
 return {...d,rootId:String(rootId),rootStamp,at:clock,costSpec};
}
export function commitOwnerTrigger(c,b,quote){
 if(!quote)return false;const current=ownerTriggerQuote(c,b,quote.type,quote.rootId,quote.costSpec??null);
 if(!current||current.ownerId!==quote.ownerId||current.at!==quote.at||current.cost!==quote.cost)return false;
 const runtime=b.ownerRuntime??={version:1,readyAt:{},sharedReady:0,roots:[]},s=state(c);
 if(quote.type==='puppet'){
  c.companions.puppets[quote.id].energy-=quote.cost;
  if(s.puppets[quote.id])s.puppets[quote.id].durability=Math.max(0,s.puppets[quote.id].durability-Math.max(1,Math.ceil(10*(1-percent(c,'stability',quote.ownerId,.3)))));
 }else if(quote.type==='spirit'){
  if(s.spirits[quote.id])s.spirits[quote.id].soul-=quote.cost;
  runtime.sharedReady=b.elapsed+8000;
 }
 runtime.roots.push(current.rootStamp);if(runtime.roots.length>64)runtime.roots.shift();
 runtime.readyAt[quote.ownerId]=b.elapsed+quote.cooldownMs;
 return true;
}
export function validOwnerBattleRuntime(b){
 const r=b.ownerRuntime;if(r===undefined)return true;
 return obj(r)&&r.version===1&&obj(r.readyAt)&&Object.keys(r.readyAt).length<=5&&Object.entries(r.readyAt).every(([k,v])=>/^(pet|puppet|spirit|artifact|formation)\/[A-Za-z0-9_.-]+$/.test(k)&&int(v,0,1000000000))&&int(r.sharedReady,0,1000000000)&&Array.isArray(r.roots)&&r.roots.length<=64&&new Set(r.roots).size===r.roots.length&&r.roots.every(k=>typeof k==='string'&&k.length<=160);
}
const operations={
 petBloodline:['pet','Huyết mạch'],petStar:['pet','Thăng tinh'],petEvolve:['pet','Tiến hóa'],petBond:['pet','Gắn bó'],
 puppetCharge:['puppet','Nạp linh năng'],puppetRepair:['puppet','Sửa cơ quan'],spiritBind:['spirit','Dưỡng hồn'],spiritTrain:['spirit','Rèn chiến hồn'],spiritAwaken:['spirit','Thức tỉnh chiến linh'],spiritLink:['spirit','Liên kết hồn kỹ'],
 artFuel:['artifact','Tiếp bảo lực'],formFuel:['formation','Tiếp trận lực']
};
export function companionDevelopmentQuote(c,op,id){
 const spec=operations[op];need(spec,'Thao tác đồng hành không hợp lệ.');const [type,label]=spec,s=state(c),owner=type+'/'+id;
 const owned=type==='spirit'?c.systems?.spirit?.unlocked?.[id]:c.companions?.[{pet:'pets',puppet:'puppets',artifact:'artifacts',formation:'formations'}[type]]?.[id];
 need(owned&&!c.battle,'Chưa sở hữu chủ thể hoặc đang trong trận.');let stones=0,items={},level=0,gain=0;
 if(type==='pet'){
  const p=s.pets[id]||{bloodline:0,stars:0,evolution:0,bond:0};level=p[{petBloodline:'bloodline',petStar:'stars',petEvolve:'evolution',petBond:'bond'}[op]];
  need(level<(op==='petEvolve'?5:op==='petBond'?100:10),'Đã đạt giới hạn phát triển.');
  if(op==='petEvolve')need(owned.level>=10*(level+1)&&realm(c)>=level+1&&(p.purity||0)+percent(c,'purity',owner,1)*100>=level*10,'Cần thêm cấp, cảnh giới và độ thuần huyết để tiến hóa.');
  stones=Math.ceil((op==='petBond'?8:op==='petEvolve'?120:45)*(level+1)**1.5/(op==='petEvolve'?1+percent(c,'beast_evolve',owner,.3):1));items={beastCore:op==='petBond'?1:1+Math.floor(level/2)};gain=op==='petBond'?5:1;
 }else if(type==='puppet'){
  if(op==='puppetCharge'){need(owned.energy<puppetEnergyCap(c,id),'Linh năng đã đầy.');stones=12;items={mat01:1};gain=Math.min(puppetEnergyCap(c,id)-owned.energy,250);}
  else{const p=s.puppets[id]||{durability:1000,maxDurability:1000},cap=puppetDurabilityCap(c,id);need(p.durability<cap,'Độ bền đã đầy.');gain=cap-p.durability;stones=Math.max(1,Math.ceil(gain/50));items={mat01:Math.max(1,Math.ceil(gain/100/(1+percent(c,'repair',owner,.3))))};}
 }else if(type==='spirit'){
  const p=s.spirits[id]||{level:1,stars:0,soul:100,link:false};
  if(op==='spiritBind'){need(p.soul<spiritSoulCap(c,id)||!s.spirits[id],'Hồn lực đã đầy.');stones=15;items={essence:1};gain=50;}
  else if(op==='spiritTrain'){level=p.level;need(level<30,'Chiến hồn đã đạt cấp30.');stones=Math.ceil(35*(level+1)**1.5/(1+percent(c,'spirit_feed',owner,.3)));items={essence:1+Math.floor(level/10)};gain=1;}
  else if(op==='spiritAwaken'){level=p.stars;need(level<5&&p.level>=(level+1)*5,'Cần thêm cấp chiến hồn để thức tỉnh.');stones=Math.ceil(100*(level+1)**1.5/(1+percent(c,'spirit_awaken',owner,.3)));items={beastCore:1+level};gain=1;}
  else{need(!p.link,'Đã liên kết hồn kỹ.');stones=80;items={essence:2};gain=1;}
 }else{
  const v=s[type==='artifact'?'artifacts':'formations'][id];need(!v||v.fuel<86400000,'Nhiên liệu đã đầy.');stones=8;items={mat01:1};
  gain=Math.floor(300000*(1+(type==='artifact'?percent(c,'bond_duration',owner)+percent(c,'relic_charge',owner)*.25:percent(c,'array_duration',owner)))+(type==='formation'?Math.min(3600000,bonus(c,'array_energy',owner)*1000):0));
 }
 const configuration=structuredClone(owned),development=structuredClone(s[{pet:'pets',puppet:'puppets',spirit:'spirits',artifact:'artifacts',formation:'formations'}[type]][id]||null);
 for(const v of [configuration,development])if(obj(v))for(const k of ['qi','qiCarry','energy','energyCarry','soul','soulCarry','fuel','upkeepCarry'])delete v[k];
 const reason=resourceCostReason(c,String(stones),items),token=JSON.stringify([op,id,c.stones,items,Object.fromEntries(Object.keys(items).map(k=>[k,c.inventory[k]||0])),configuration,s.revision,development]);
 return {op,id,type,label,stones,items,level,gain,available:!reason,reason,token};
}
export function companionDevelopmentCommand(c,{op,id,token},transactionId,expectedRevision,now=c.lastAt){
 need(typeof transactionId==='string'&&transactionId.length>0&&transactionId.length<=100&&int(expectedRevision)&&int(now,0,8640000000000000),'Thiếu mã thao tác hoặc revision.');
 need(validCompanionDevelopment(c.companions),'Dữ liệu đồng hành không hợp lệ.');const old=state(c),signature=JSON.stringify([op,id,token]),prior=old.receipts.find(r=>r.id===transactionId);
 if(prior){need(prior.signature===signature,'Mã thao tác đã dùng cho nội dung khác.');return {...prior.result,replayed:true};}
 need(old.revision===expectedRevision&&old.revision<Number.MAX_SAFE_INTEGER,'Dữ liệu đồng hành đã thay đổi.');
 const q=companionDevelopmentQuote(c,op,id);need(token===q.token,'Dự toán đã thay đổi.');need(q.available,q.reason);
 const draft=structuredClone(c),s=ensureCompanionDevelopment(draft),v=seedCompanionDevelopment(draft,q.type,id);
 draft.stones=String(BigInt(draft.stones)-BigInt(q.stones));for(const [key,n] of Object.entries(q.items))take(draft,key,n);
 if(q.type==='pet'){
  if(op==='petBloodline'){v.bloodline++;v.purity=Math.min(100,v.purity+5);}
  if(op==='petStar')v.stars++;if(op==='petEvolve')v.evolution++;if(op==='petBond')v.bond=Math.min(100,v.bond+q.gain);
 }else if(op==='puppetCharge')draft.companions.puppets[id].energy+=q.gain;
 else if(op==='puppetRepair'){v.maxDurability=puppetDurabilityCap(draft,id);v.durability=v.maxDurability;}
 else if(op==='spiritBind')v.soul=Math.min(spiritSoulCap(draft,id),v.soul+q.gain);
 else if(op==='spiritTrain')v.level++;else if(op==='spiritAwaken')v.stars++;else if(op==='spiritLink')v.link=true;
 else v.fuel=Math.min(86400000,v.fuel+q.gain);
 const result={ok:true,op,id,revision:++s.revision,stonesDelta:'-'+q.stones,itemsDelta:Object.fromEntries(Object.entries(q.items).map(([k,n])=>[k,-n]))};
 s.receipts.push({id:transactionId,signature,revision:s.revision,result});if(s.receipts.length>48)s.receipts.shift();
 need(validCompanionDevelopment(draft.companions),'Giao dịch đồng hành không hợp lệ.');log(draft,'system','Đã '+q.label.toLowerCase()+'.',now);Object.assign(c,draft);return result;
}
export function validCompanionDevelopment(comp){
 const s=comp?.master;if(s===undefined)return true;
 if(!obj(s)||s.version!==1||!int(s.revision)||!['pets','puppets','spirits','artifacts','formations'].every(k=>obj(s[k])&&Object.keys(s[k]).length<=100)||!Array.isArray(s.receipts)||s.receipts.length>48)return false;
 for(const [id,p] of Object.entries(s.pets))if(!comp.pets[id]||!obj(p)||!own(PHYSIQUES,p.traitId)||!int(p.bloodline,0,10)||!int(p.stars,0,10)||!int(p.evolution,0,5)||!int(p.bond,0,100)||!int(p.purity,0,100))return false;
 for(const [id,p] of Object.entries(s.puppets))if(!comp.puppets[id]||!obj(p)||!int(p.maxDurability,1,10000000)||!int(p.durability,0,p.maxDurability))return false;
 for(const [id,p] of Object.entries(s.spirits))if(!/^[A-Za-z0-9_.-]+$/.test(id)||!obj(p)||!int(p.level,1,30)||!int(p.stars,0,5)||!int(p.soul,0,10000000)||!int(p.soulCarry,0,999999)||typeof p.link!=='boolean')return false;
 for(const key of ['artifacts','formations'])for(const [id,p] of Object.entries(s[key]))if(!comp[key][id]||!obj(p)||!int(p.fuel,0,86400000)||!int(p.upkeepCarry,0,999999))return false;
 return new Set(s.receipts.map(r=>r?.id)).size===s.receipts.length&&s.receipts.every(r=>obj(r)&&typeof r.id==='string'&&r.id.length<=100&&typeof r.signature==='string'&&r.signature.length<100000&&int(r.revision,1,s.revision)&&obj(r.result)&&r.result.ok===true);
}
