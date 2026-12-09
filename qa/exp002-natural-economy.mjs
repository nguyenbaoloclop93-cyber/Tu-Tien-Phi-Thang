// EXP002 R2 natural-resource scenarios. All progression comes from public game
// commands and elapsed game time. No stage, balance, inventory, HP or XP grants.
// One ten-minute active session + one offline interval per calendar day; offline
// gains respect the selected difficulty cap. This is a scripted strategy sample.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createCharacter,advance,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {difficulty} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {perform} from '../dist/game/dao-play.js';
import {foundationTrainingInfo} from '../dist/game/heart-trials.js';
import {startAscent,ascentChoice,ASCENSION_TRIALS} from '../dist/game/ascension-trials.js';
import {quote,trade} from '../dist/game/trades/market.js';
import {startGather} from '../dist/game/trades/land.js';
import {learnJob} from '../dist/game/trades/state.js';
import {visit,startFarm,stopFarm,retreat} from '../dist/game/combat.js';
import {AREAS} from '../dist/game/world.js';
import {GOODS,GEAR} from '../dist/game/items.js';
import {availableGear,cleanGear,dispose,quickEquip,buy,enhance,upgradeInfo} from '../dist/game/equipment.js';
import {normalizeVitals} from '../dist/game/stats.js';
import {ARTIFACTS,FORMATIONS,gearLimits,realmOf} from '../dist/game/expansion/catalog.js';
import {BEASTS,PUPPETS} from '../dist/game/expansion/companion-catalog.js';
import {refineGear,refineInfo,previewReroll,acceptReroll,socketGem,fuseGem,fuseGear,fusionInfo,gearRealm,resonance} from '../dist/game/expansion/gear.js';
import {acquireArtifact,assignArtifact,upgradeArtifact,artifactUpgradeInfo,acquireFormation,assignFormation,upgradeFormation} from '../dist/game/expansion/artifacts.js';
import {acquireBeast,identifyCompanionEgg,hatchCompanion,craftPuppet,deployCompanion,trainCompanion,companionLevelCap,companionQiNeed,feedCompanion,chargePuppet,refineCompanionSkill,evolveCompanion} from '../dist/game/expansion/companions.js';
import {syncCollections,claimDiscovery,claimCodexMilestone,CODEX_MILESTONES,codexProgress,researchInfo,researchEntry} from '../dist/game/expansion/codex.js';
import {questBoard,claimQuest,permanentQuestBoard,claimPermanentQuest} from '../dist/game/expansion/quests.js';
import {synergies,claimEncounter} from '../dist/game/expansion/synergy.js';

const checkpoints=[7,30,90,180,365];
const buildOptions={guardian:{root:'hoa',body:'duong',origin:'san',talent:'kiem'},cultivator:{root:'moc',body:'pham',origin:'pham',talent:'minh'}};
export function runNaturalScenario({difficulty:mode='normal',build='guardian',seed=1,days=365}={}){
 const options=buildOptions[build];if(!options)throw Error('Unknown natural strategy');
 const c=createCharacter({name:'Natural EXP002',avatar:'son',gender:'Không xác định',...options,difficulty:mode,seed:'exp002/'+mode+'/'+build+'/'+seed},1740000000000);
 const out={kind:'NATURAL_NO_GRANTS',difficulty:mode,build,seed,offlineCapHours:difficulty(c).hours,requestedDays:days,days:0,operations:{},firstUsed:{},spending:{},income:{},blocked:{},progress:[],errors:[],replayChecks:0,coreAttempts:0,coreFailures:0,calmSessions:0,activeMs:0,elapsedMs:0,optionalReserveChecks:0,minReserveSurplus:null};
 const initialAt=c.lastAt;
 let currentDay=0;
 const count=name=>{out.operations[name]=(out.operations[name]||0)+1;out.firstUsed[name]??=currentDay};
 const act=(name,fn)=>{syncCollections(c,c.lastAt);const before=BigInt(c.stones),result=fn(),delta=BigInt(c.stones)-before;normalizeVitals(c);syncCollections(c,c.lastAt);count(name);if(delta){const ledger=delta<0n?out.spending:out.income;ledger[name]=String(BigInt(ledger[name]||'0')+(delta<0n?-delta:delta))}return result};
 const tick=(ms,offline=false)=>{if(ms>0){advance(c,c.lastAt+ms,offline);if(!offline)out.activeMs+=ms;}};
 function peace(){
  if(c.journey.farm.active)act('stopFarm',()=>stopFarm(c,'Quản lý tiến trình hằng ngày',c.lastAt));
  if(c.battle){for(let i=0;i<95&&c.battle;i++)tick(1000);if(c.battle)act('retreat',()=>retreat(c,c.lastAt));}
  if(c.dao.study)tick(c.dao.study.left||30000);
 }
 function reserve(){const a=advanceInfo(c);let pill=0;if(a.required&&!a.grade&&a.id){try{pill=quote(c,'thanhVan',a.id).cost}catch{}}return a.final?35:Math.max(35,a.cost*2+pill+25)}
 function funded(label,cost,materials,fn){
  const purchases=[];let total=cost;
  for(const [id,n] of Object.entries(materials||{})){
   if(c.journey.locked[id]||c.journey.bagStars?.[id])return false;
   const missing=Math.max(0,n-(c.inventory[id]||0));if(!missing)continue;
   if(!GOODS[id]||GOODS[id].buy===null||missing>99){out.blocked[label]={reason:'material_source',item:id,missing};return false}
   total+=GOODS[id].buy*missing;purchases.push([id,missing]);
  }
  const bank=BigInt(c.stones),reserved=reserve(),required=reserved+total;
  if(bank<BigInt(required)){out.blocked[label]={reason:'reserve',needed:required,available:c.stones,materials};return false}
  for(const [id,n] of purchases)act('buyMaterial',()=>buy(c,id,n,c.lastAt));
  act(label,fn);const surplus=BigInt(c.stones)-BigInt(reserved);assert(surplus>=0n,'Optional system spent the reserved core budget');out.optionalReserveChecks++;out.minReserveSurplus=out.minReserveSurplus===null||surplus<BigInt(out.minReserveSurplus)?String(surplus):out.minReserveSurplus;delete out.blocked[label];return true;
 }
 function collect(){
  syncCollections(c,c.lastAt);
  for(const key of Object.keys(c.expansion.codex.seen))if(!c.expansion.codex.claimed.includes(key))act('claimDiscovery',()=>claimDiscovery(c,key));
  for(const goal of CODEX_MILESTONES)if(codexProgress(c).seen>=goal&&!c.expansion.codex.claimed.includes('milestone:'+goal))act('claimCodex',()=>claimCodexMilestone(c,goal));
  for(const kind of ['daily','weekly'])for(const q of questBoard(c,kind))if(q.ready&&!q.claimed){
   act('claim_'+kind,()=>claimQuest(c,kind,q.id,q.period));
   const stones=c.stones,items=JSON.stringify(c.inventory);assert.throws(()=>claimQuest(c,kind,q.id,q.period));assert.equal(c.stones,stones);assert.equal(JSON.stringify(c.inventory),items);out.replayChecks++;
  }
  for(const kind of ['story','achievement'])for(const q of permanentQuestBoard(c,kind))if(q.ready&&!q.claimed)act('claim_'+kind,()=>claimPermanentQuest(c,kind,q.id));
  for(const id of c.expansion.encounters.found)if(!c.expansion.encounters.claimed.includes(id))act('claimEncounter',()=>claimEncounter(c,id));
 }
 function prepareCore(){
  for(let i=0;i<12;i++){
   const a=advanceInfo(c),f=foundationTrainingInfo(c),needs=a.guidance.preparationSessions>0||!a.prepared||!f.complete&&f.realmReady&&f.sessions>0&&c.dao.foundation<f.target;
   if(!needs)break;act('calm',()=>perform(c,'calm','','',c.lastAt));tick(30000);out.calmSessions++;
  }
  for(let i=0;i<80;i++){
   let a=advanceInfo(c);
   if(a.ascent?.available&&!a.ascent.done&&a.ascent.ready){act('startAscent',()=>startAscent(c));for(const [,choice] of ASCENSION_TRIALS[a.ascent.realm].steps)act('ascentChoice',()=>ascentChoice(c,choice));a=advanceInfo(c)}
   if(a.required&&!a.grade&&a.id){const q=quote(c,'thanhVan',a.id);if(q.stock>0&&BigInt(c.stones)>=BigInt(q.cost)){act('buyCorePill',()=>trade(c,'thanhVan',a.id,1,false,q.day));a=advanceInfo(c)}}
   if(!a.ready)break;out.coreAttempts++;if(!act('breakthrough',()=>breakthrough(c,c.lastAt)))out.coreFailures++;
  }
 }
 function dailyEconomy(){
  if(!c.trades.jobs.garden)act('learnGarden',()=>learnJob(c,'garden'));
  const previous=c.journey.area;if(previous!=='village')act('visitGather',()=>visit(c,'village',c.lastAt));
  for(let i=0;i<2;i++){act('gather',()=>startGather(c,'herb04_hoi_xuan'));tick(c.trades.mine.left);}
  const q=quote(c,'thanhVan','herb04_hoi_xuan');if((c.inventory.herb04_hoi_xuan||0)>=1)act('sellHerb',()=>trade(c,'thanhVan','herb04_hoi_xuan',1,true,q.day));
  const area=Object.values(AREAS).filter(a=>a.stage<=Math.max(0,c.stage-4)).at(-1);if(area.id!==c.journey.area)act('visitHunt',()=>visit(c,area.id,c.lastAt));
  act('quickEquip',()=>quickEquip(c));
  const spares=c.journey.gear.filter(g=>cleanGear(c,g));
  if(spares.length>9||availableGear(c)<15){const n=Math.max(0,spares.length-9);if(n)act('sellGear',()=>dispose(c,spares.slice(0,n).map(g=>g.uid),'sell',c.lastAt));}
 }
 function expansionChoices(day){
  const e=c.expansion,r=realmOf(c),limit=gearLimits(c),equipped=Object.values(c.journey.equipped).map(id=>c.journey.gear.find(g=>g.uid===id)).filter(Boolean);
  const target=equipped.sort((a,b)=>a.plus-b.plus)[0];
  if(target){
   if(target.plus<Math.min(limit.enhance,5+Math.floor(day/25))){const q=upgradeInfo(c,target);funded('enhance',q.stones,q.cost,()=>enhance(c,target.uid,target.plus,c.lastAt));}
   if((target.refine||0)<Math.min(limit.refine,1+Math.floor(day/50))){const q=refineInfo(c,target);funded('refine',q.stones,q.materials,()=>refineGear(c,target.uid,target.refine||0));}
   if(!target.gems?.[0])funded('socket',0,{gem_ruby_1:1},()=>socketGem(c,target.uid,0,'gem_ruby_1'));
   if(day%14===0&&target.rarity>0)funded('reroll',15+target.rarity*5,{washStone:1},()=>{const q=previewReroll(c,target.uid);acceptReroll(c,target.uid,q.revision,true)});
   if(day%10===0)funded('fuseGem',4,{gem_ruby_1:3},()=>{const id=fuseGem(c,'gem_ruby_1');socketGem(c,target.uid,0,id)});
  }
  const groups=new Map();for(const g of c.journey.gear.filter(g=>cleanGear(c,g))){const key=GEAR[g.base].slot+'/'+gearRealm(g)+'/'+g.rarity;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(g)}
  const triple=[...groups.values()].find(v=>v.length>=3&&v[0].rarity<Math.min(3,r+2));if(triple){const ids=triple.slice(0,3).map(g=>g.uid),q=fusionInfo(c,ids);funded('fusion',q.stones,q.materials,()=>fuseGear(c,ids));}
  if(r>=1){
   const id=Object.values(BEASTS).find(x=>x.realm<=r&&x.element===c.root)?.id||'beast_exclusive_1';
   if(!Object.keys(e.companions.beasts).length&&!e.companions.egg)funded('beastEgg',BEASTS[id].price,{},()=>acquireBeast(c,id));
   if(e.companions.egg&&!e.companions.egg.identified)funded('identifyEgg',3,{},()=>identifyCompanionEgg(c));
   if(e.companions.egg?.identified&&e.companions.egg.remaining===0)act('hatchBeast',()=>hatchCompanion(c));
   for(const [kind,key,active] of [['beast','beasts','activeBeast'],['puppet','puppets','activePuppet']]){
    const p=Object.values(e.companions[key])[0];if(!p)continue;
    if(p.health<5000||kind==='beast'&&p.bond<90)funded('feed_'+kind,kind==='beast'?2:5,kind==='beast'?{herb04_hoi_xuan:2}:{mat01:1},()=>feedCompanion(c,kind,p.id));
    if(kind==='puppet'&&p.energy<20)funded('chargePuppet',5,{puppetCore:1},()=>chargePuppet(c,p.id));
    if(!e.companions[active]&&p.health>0&&(kind==='beast'||p.energy>0))act('deploy_'+kind,()=>deployCompanion(c,kind,p.id));
    if(p.level<companionLevelCap(c)&&BigInt(p.qi)>=BigInt(companionQiNeed(p)))funded('train_'+kind,Math.ceil(5+p.level*.12),{},()=>trainCompanion(c,kind,p.id));
    const skill=['elemental','support','ultimate'].find((s,i)=>p.level>=[10,20,40][i]&&p.skills[s]<1);if(skill)funded('skill_'+kind,20,{spiritEssence:1},()=>refineCompanionSkill(c,kind,p.id,skill));
    const next=p.evolution+1;if(next<=4&&p.level>=next*15&&(kind==='puppet'||p.bond>=next*20))funded('evolve_'+kind,40*next,kind==='beast'?{spiritEssence:5*next,fusionSeal:1}:{puppetCore:3*next,refineDust:3*next},()=>evolveCompanion(c,kind,p.id));
   }
   if(r>=3&&!Object.keys(e.companions.puppets).length){const p=Object.values(PUPPETS).find(x=>x.realm<=r&&x.element===c.root)||PUPPETS.puppet_1;funded('craftPuppet',p.price,{puppetCore:p.realm+2},()=>craftPuppet(c,p.id));}
   const roles=['bound','combat','cultivation','exploration'],role=roles.find(k=>!e.artifacts.slots[k]);
   if(role){const a=Object.values(ARTIFACTS).find(x=>x.realm<=r&&!e.artifacts.owned[x.id]&&(role==='cultivation'?x.stat==='rate':true));if(a)funded('acquireArtifact',a.price,{spiritEssence:a.realm+2},()=>{acquireArtifact(c,a.id);assignArtifact(c,role,a.id)});}
   if(day%7===0){const id=Object.values(e.artifacts.slots).find(id=>id&&e.artifacts.owned[id].level<Math.min(50,r*5));if(id){const q=artifactUpgradeInfo(c,id,'level');funded('upgradeArtifact',q.stones,q.materials,()=>upgradeArtifact(c,id,'level'));}}
  }
  if(r>=2){
   const kind=e.formations.combat?'cultivation':'combat',f=Object.values(FORMATIONS).find(x=>x.kind===kind&&x.realm<=r&&!e.formations.owned[x.id]);
   if(f&&(!e.formations.combat||!e.formations.utility))funded('acquireFormation',f.price,{formationInk:f.realm+1},()=>{acquireFormation(c,f.id);assignFormation(c,f.id)});
   const id=e.formations.combat;if(id&&day%7===0){const f=e.formations.owned[id];if(f.core<Math.min(25,r*3))funded('upgradeFormation',10+f.core*4,{formationInk:1+Math.floor(f.core/5)},()=>upgradeFormation(c,id,0));}
  }
  const research=Object.keys(e.codex.seen).find(key=>researchInfo(c,key).available&&!e.codex.research[key]);if(research){const q=researchInfo(c,research);funded('research',q.stones,{},()=>researchEntry(c,research));}
 }
 function nextCosts(){
  const costs={},core=advanceInfo(c),reserved=reserve(),r=realmOf(c),e=c.expansion;
  const quote=(key,stones,materials={},extra={})=>{const missing={},purchase={};let buyCost=0;for(const [id,n] of Object.entries(materials)){const deficit=Math.max(0,n-(c.inventory[id]||0));if(deficit){missing[id]=deficit;if(GOODS[id]?.buy!==null&&GOODS[id]?.buy!==undefined){purchase[id]=GOODS[id].buy*deficit;buyCost+=purchase[id]}else purchase[id]=null}}costs[key]={stones,materials,missing,purchase,reserve:reserved,totalWithPurchases:stones+buyCost,affordableAfterReserve:Object.values(purchase).every(n=>n!==null)&&BigInt(c.stones)>=BigInt(stones+buyCost+reserved),...extra}};
  costs.core={final:core.final,stones:core.cost,blockers:core.blockers.map(x=>({id:x.id,current:x.current,target:x.target})),reserve:reserved};
  const gear=Object.values(c.journey.equipped).map(id=>c.journey.gear.find(g=>g.uid===id)).filter(Boolean).sort((a,b)=>a.plus-b.plus)[0];
  if(gear){const q=upgradeInfo(c,gear);if(q.next<=q.cap)quote('enhance',q.stones,q.cost,{uid:gear.uid,current:gear.plus,target:q.next,chance:q.chance});const f=refineInfo(c,gear);if(f.next<=f.cap)quote('refine',f.stones,f.materials,{uid:gear.uid,current:gear.refine||0,target:f.next});}
  for(const [kind,key] of [['beast','beasts'],['puppet','puppets']]){const p=Object.values(e.companions[key])[0];if(p&&p.level<companionLevelCap(c))quote('train_'+kind,Math.ceil(5+p.level*.12),{},{current:p.level,target:p.level+1,ownQi:p.qi,qiNeeded:companionQiNeed(p),qiReady:BigInt(p.qi)>=BigInt(companionQiNeed(p))});}
  const artifact=Object.values(e.artifacts.slots).find(id=>id&&e.artifacts.owned[id].level<Math.min(50,r*5));if(artifact){const q=artifactUpgradeInfo(c,artifact,'level');quote('artifact',q.stones,q.materials,{id:artifact,target:q.next});}
  const formation=e.formations.combat;if(formation&&e.formations.owned[formation].core<Math.min(25,r*3)){const f=e.formations.owned[formation];quote('formation',10+f.core*4,{formationInk:1+Math.floor(f.core/5)},{id:formation,target:f.core+1});}
  return costs;
 }
 for(let day=1;day<=days;day++)try{
  currentDay=day;
  const loginAt=c.lastAt;syncCollections(c,c.lastAt);peace();collect();prepareCore();dailyEconomy();collect();expansionChoices(day);collect();
  if(availableGear(c)>0&&!c.journey.farm.active&&!c.battle)act('startFarm',()=>startFarm(c,c.lastAt));
  tick(Math.max(0,loginAt+600000-c.lastAt),false);peace();collect();prepareCore();
  tick(Math.max(0,loginAt+86400000-c.lastAt),true);
  const restored=readSave(JSON.parse(JSON.stringify(c)));assert.equal(restored.qi,c.qi);assert.equal(restored.stones,c.stones);assert.deepEqual(restored.expansion,c.expansion);
  const replay=JSON.stringify(c);advance(c,c.lastAt,true);assert.equal(JSON.stringify(c),replay);out.replayChecks++;
  assert(BigInt(c.stones)>=0n&&BigInt(c.qi)>=0n);assert(Object.values(c.inventory).every(n=>Number.isSafeInteger(n)&&n>=0));
  if(day===30&&c.stage===0)throw Error('Progression deadlock: did not leave Phàm Nhân within thirty daily sessions.');
  if(checkpoints.includes(day)||day===days){const e=c.expansion;out.progress.push({day,stage:c.stage,level:c.realmLevel,realm:realmOf(c),stones:c.stones,qi:c.qi,wins:c.wins,foundation:c.dao.foundation,resolve:c.dao.resolve,mind:c.dao.mind,coreBlockers:advanceInfo(c).blockers.map(x=>({id:x.id,current:x.current,target:x.target})),unlocked:{gear:gearLimits(c),beasts:realmOf(c)>=1,puppets:realmOf(c)>=3,artifacts:realmOf(c)>=1,formations:realmOf(c)>=2},gear:resonance(c).totals,owned:{artifacts:Object.keys(e.artifacts.owned).length,beasts:Object.keys(e.companions.beasts).length,puppets:Object.keys(e.companions.puppets).length,formations:Object.keys(e.formations.owned).length},activeSynergies:synergies(c).filter(x=>x.active).map(x=>x.id),codex:codexProgress(c),operations:{...out.operations},spending:{...out.spending},income:{...out.income},blockedNext:structuredClone(out.blocked),nextCosts:nextCosts()});}
  out.days=day;
 }catch(error){out.errors.push({day,error:error.message,stack:error.stack});break}
 out.elapsedMs=c.lastAt-initialAt;out.finalComplete=!!c.dao.ascension?.finalComplete;return out;
}

export async function runNaturalMatrix({days=365,output='qa/results/exp002-natural-economy.json'}={}){
 const started=Date.now(),runs=[];
 for(const difficulty of ['easy','normal','inverse'])for(const build of Object.keys(buildOptions)){
  const result=runNaturalScenario({difficulty,build,days});runs.push(result);console.log('EXP002 natural',difficulty,build,result.days,'days; realm',result.progress.at(-1)?.realm,'errors',result.errors.length);
 }
 const failed=runs.filter(r=>r.errors.length||r.days!==days),summary={kind:'NATURAL_NO_GRANTS',days,runs:runs.length,failed:failed.length,checkpoints:checkpoints.filter(n=>n<=days),durationMs:Date.now()-started,method:'One ten-minute active session per day plus difficulty-capped offline interval; all resource changes through public gameplay commands; reserve next gate before optional systems.',cases:runs.map(r=>({difficulty:r.difficulty,build:r.build,final:r.progress.at(-1),errors:r.errors}))};
 await mkdir(output.slice(0,output.lastIndexOf('/')),{recursive:true});await writeFile(output,JSON.stringify({summary,runs},null,2));console.log(JSON.stringify({runs:runs.length,failed:failed.length,durationMs:summary.durationMs}));if(failed.length)process.exitCode=1;return {summary,runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await runNaturalMatrix({days:Number(process.env.TTPT_NATURAL_DAYS)||365});
