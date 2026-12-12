import {beginMasterSkills,tryMasterAction,manualMasterOptions,castManualMaster,masterAfterHit,masterOwnerActions,masterOwnerManaged,masterSkillPulse} from './site-master/skill-combat.js';
import {masterDamageProfile,masterEffectProfile,masterActionSpeed,masterPulse,masterDeath,actorMasterStats,MASTER_STATUSES} from './site-master/combat-stats.js';
import {statBucket,masterBonus,withMasterClock} from './site-master/stat-runtime.js';
import {recordBattleVictory} from './site-master/battle-unlocks.js';
import {reconcileStory} from './site-master/story.js';
import {beginEffectRoot,admitEffect,areaDamageScale,canUseSkill,legacySkillManaCost,legacySkillCooldown} from './site-master/skill-contract.js';
import {withCombatRoot,combatActorId,noteCombatCue} from './combat-events.js';
import {recordBattleResult} from './pham-gioi/battle-records.js';
import {beginCompanionBattle,companionSkillDecision,companionActivation,artifactMayActivate,finishCompanionBattle} from './pham-gioi/companion-operations.js';
import {beginProgressBattle,finishProgressBattle} from './pham-gioi/progress.js';
import {resourceCostReason} from './pham-gioi/resources.js';
import {settleTower} from './optimization/tower.js';
import {haltHunt,pickHunt} from './hunt.js';
import {formation,chooseTarget} from './encounters.js';
import {actionDelay} from './turns.js';
import {cultivationTarget} from './realm-level.js';
import {discoverRecipe} from './trades/production.js';
import {normalizeVitals} from './stats.js';
import {dose,bestDose,potency,useProduct,charmEffect,syncGrades} from './trades/effects.js';
import {catalog} from './trades/catalog.js';
import {elementFactor} from './dao-config.js';
import {trainedSkill,fitsCondition,bookForArt,combined} from './dao-rules.js';
import {addXp} from './dao-play.js';
import {battleDiscovery,useRitualPill} from './dao-time.js';
import {STAGES,ROOTS,difficulty} from './data.js';
import {AREAS,ENEMIES} from './world.js';
import {SPIRITS} from './systems.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS,battleCompanion,applyBattleCompanion,settleCompanionSelection} from './companions.js';
import {synergyBonuses} from './synergy.js';
import {syncCodex} from './codex.js';
import {trackMission} from './missions.js';
import {GEAR,GOODS} from './items.js';
import {stats} from './stats.js';
import {newJourney,SKILLS,skillList,BALANCE,EFFECTS,rng,log,clip,session,addQi} from './adventure.js';
import {addStack,makeGear,availableGear,dispose,relicEffect,relicEffects,sellStack} from './equipment.js';
import {expandedStorage} from '../scope.js';
import {COMBAT_DIFFICULTIES,difficultyOpen,MAX_PROFILE_STAT,MONSTER_QUALITIES,rollEncounter,tuneEncounterStats} from './monster-profiles.js';
import {applyMonsterIdentity,BOSS_MARKS,localBossDay,monsterIdentity} from './monster-families.js';
import {bagEnabled,BATTLE_LOOT_RESERVE,parkLoot,plainStackRoom,reserveLootSpace,stackLimit} from './bag-space.js';
import {battleDropChance,chooseRewardRow,newRewardPolicy,PITY_LIMIT,rewardDrawPlan,rollItemRarity,stoneRewardFactor} from './encounter-rewards.js';
import {recordHuntJournal} from './hunt-journal.js';
export {battleDropChance};
export const hasBattleLootRoom=c=>bagEnabled(c)?reserveLootSpace(c,BATTLE_LOOT_RESERVE):availableGear(c)>0;
const battleCharacters=new WeakMap();
const masterHooks={strike,applyFx,record};
const LEGACY_SLOTS=new Set(['weapon','relic','head','armor','boots','neck','ring','jade','charm']);
const pick=(a,state)=>a[Math.floor(rng(state)*a.length)];
const boss=e=>e.rank==='boss'||e.rank==='hidden';
const debuffs=['burn','poison','freeze','stun','weak','break'];
const effectsDuration={burn:4500,poison:6000,freeze:1150,stun:1100,weak:4800,break:4200,regen:6000,shield:5300,power:4800,guard:5000};
const elementBeats={kim:'moc',moc:'tho',tho:'thuy',thuy:'hoa',hoa:'kim'};
export function areaOpen(c,a){if(a.parentId)return c.stage>=a.stage&&(!a.requiresQuest||c.missions?.story?.claimed?.[a.requiresQuest]===true);const previous=Object.values(AREAS).find(z=>z.realm===a.realm-1);return c.stage>=a.stage||!!(previous&&c.journey.bosses[previous.boss])}
export function visit(c,id,t=c.lastAt){const a=AREAS[id];if(!a||!areaOpen(c,a)||c.battle||c.journey.farm.active)throw Error('Chưa thể đổi khu vực trong lúc này.');c.journey.area=id;if(!Object.hasOwn(c.journey.visits,id)){c.journey.visits[id]=0;log(c,'system','Khám phá '+a.name+'.',t)}reconcileStory(c,t)}
export function gate(c,e,t=c.lastAt){if(!e)return 'Không tìm thấy đối thủ.';const j=c.journey,current=AREAS[j.area],a=current?.parentId===e.area&&[...current.enemies,current.boss,current.hidden].includes(e.id)?current:AREAS[e.area];if(!areaOpen(c,a)||j.area!==a.id)return 'Cần đến '+a.name+'.';if(['fox','golem'].includes(e.id)&&c.stage<e.stage)return 'Cần '+STAGES[e.stage].title+'.';
 if(e.rank==='hidden'&&!j.hidden[a.id])return 'Boss ẩn chưa xuất hiện.';if(boss(e)&&(j.visits[a.id]||0)<3)return 'Cần 3 trận thắng tại khu vực.';if((j.bosses[e.id]?.next||0)>t)return 'Boss đang hồi phục.';return ''}
export function foeStats(c,id,profile,identity){const e=ENEMIES[id],d=difficulty(c),factor=profile?1:d.enemy;const values={hp:Math.max(1,Math.round(e.hp*factor)),atk:Math.max(1,Math.round(e.atk*factor)),def:Math.max(0,Math.round(e.def*factor)),speed:e.speed,mana:e.mp,reward:Math.max(1,Math.round(e.stones*d.reward*(c.talent==='duyen'?1.25:1))),crit:boss(e)?.17:.085,critDamage:1.5,accuracy:.94,dodge:e.rank==='elite'?.09:.035,pierce:boss(e)?.12:.02,resist:boss(e)?.09:.02,leech:0,regen:0,statusResist:boss(e)?.55:.07,elemental:.05};return applyMonsterIdentity(tuneEncounterStats(values,profile),values,identity)}
export function worldBossReason(c,area=AREAS[c.journey.area],at=c.lastAt){
 if(!bagEnabled(c)||!area||area.parentId||area.realm<8)return 'Cần mở túi mở rộng và đến vùng từ Cổ Chiến Trường.';
 const id=c.journey.combatDifficulty,mode=COMBAT_DIFFICULTIES[id];
 if(!mode||mode.index<6||!difficultyOpen(c,area,id))return 'Cần độ khó Thiên kiếp trở lên.';
 const day=localBossDay(at);
 if(c.journey.lastWorldBossDay&&c.journey.lastWorldBossDay>=day)return 'Đã nhận kết quả Boss thế giới hôm nay.';
 return gate(c,ENEMIES[area.boss],at);
}
function actor(s,hp,mp,element){return {s,hp,mp,element,fx:{},cd:{}}}
function record(b,text){b.last=text;b.lines.push({ms:b.elapsed,text});if(b.lines.length>90)b.lines.shift()}
export function startBattle(c,id,t=Date.now(),auto=false,count=c.journey.packSize||1,{world=false}={}){if(!auto&&(c.trades?.mine||c.trades?.queue.some(z=>z.mode==='active'&&['RUNNING','QUEUED'].includes(z.status))))throw Error('Hãy kết thúc hoạt động nghề chủ động.');if(c.dao?.study)throw Error('Hãy kết thúc bế quan trước.');const e=ENEMIES[id];const msg=gate(c,e,t);if(msg)throw Error(msg);
 const area=AREAS[c.journey.area];
 if(world){
  if(auto||id!==area.boss)throw Error('Boss thế giới phải được chọn từ Đấu trường.');
  const reason=worldBossReason(c,area,t);if(reason)throw Error(reason);
  count=1;
 }
 const ch=c.trades?.charm;if(ch?.auto&&ch.ready<=c.trades.clock&&c.inventory[ch.id]&&!c.journey.locked[ch.id])charmEffect(c,ch.id,true);
 if(c.battle||(!auto&&c.journey.farm.active))throw Error('Đã có hoạt động săn quái.');const s=stats(c,t,{includeTemporary:true});if(c.hp<Math.ceil(s.hp*BALANCE.lowHP))throw Error('Cần ít nhất 25% sinh mệnh.');if(!hasBattleLootRoom(c))throw Error(bagEnabled(c)?'Giải phóng kho chờ để đủ chỗ giữ toàn bộ phần thưởng trận mới.':'Túi trang bị đã đầy.');
 const f=foeStats(c,id),j=c.journey;const b={model:2,id,elapsed:0,nextP:600,nextE:900,nextPulse:1000,rng:Math.floor(rng(c)*4294967296),p:actor(s,c.hp,j.mp,c.root),e:actor(f,f.hp,f.mana,e.element),pills:0,turns:0,phase:1,lines:[],last:'',started:t,tactic:j.tactic,strategy:structuredClone(j.strategy),factor:{...difficulty(c)},talent:c.talent,relic:relicEffect(c),relics:relicEffects(c),relicAt:0,farming:auto,low:false};
 const profile=rollEncounter(c,area,e,()=>rng(b));
 if(profile){
  b.encounterProfile=profile;
  b.monsterIdentity=monsterIdentity(e,world?localBossDay(t):null);
  b.rewardPolicy=newRewardPolicy(c,b,e);
  const adjusted=foeStats(c,id,profile,b.monsterIdentity);
  b.e=actor(adjusted,adjusted.hp,adjusted.mana,e.element);
 }
 if(expandedStorage())b.peakHit=0;
 b.masterRules=2;if(AREAS[j.area]?.parentId)b.areaId=j.area;b.turnRules=1;b.actionCount=0;b.damageDealt=0;b.damageTaken=0;
 if(c.phamGioi){b.consumed={};b.metrics={playerAttacks:0,enemyAttacks:0,playerDodges:0,enemyDodges:0,playerCrits:0,enemyCrits:0,playerShieldAbsorbed:0,enemyShieldAbsorbed:0};}
 b.damageSources={basic:0,skills:0,artifact:0,synergy:0,beast:0,puppet:0,dot:0};b.nextP=s.speed>=b.e.s.speed?600:900;b.nextE=s.speed>=b.e.s.speed?900:600;
 b.daoCombat={path:c.dao.primary,enabled:c.stage>=5,skills:c.dao.auto.arts?c.dao.arts.map(id=>trainedSkill(c,id)):[],hit:false,hitCount:0,pillPower:combined(c).pillPower||0};
 const comp=c.companions,syn=synergyBonuses(c);
 for(const kind of ['pet','puppet']){const ally=battleCompanion(c,kind,syn);if(ally)b[kind]=ally;}
 if(comp?.activeFormation&&BATTLE_FORMATIONS[comp.activeFormation]){
  const fm=BATTLE_FORMATIONS[comp.activeFormation];
  b.formation={id:fm.id,name:fm.name,lv:comp.formations?.[fm.id]||1,element:fm.element,pulseMul:fm.pulseMul,fx:fm.fx};
 }
 if(comp?.activeArtifact&&NATAL_ARTIFACTS[comp.activeArtifact]){
  const art=NATAL_ARTIFACTS[comp.activeArtifact],st=comp.artifacts?.[art.id];
  if(st)b.artifact={id:art.id,name:art.name,skillName:art.skillName,element:art.element,mul:art.mul,fx:art.fx,level:st.level,awaken:st.awaken,cdTurns:syn.combatSkills.some(x=>x.id==='syn_puppet_art')?3:4};
 }
 if(syn.combatSkills.length)b.synergySkills=syn.combatSkills;
 for(const [k,v] of Object.entries(j.buffs))if(v.until>t)applyFx(b,b.p,k,'Đan dược',v.value,v.until-t,0);
 formation(c,b,e,count,AREAS[b.areaId||e.area],ENEMIES,x=>{const f=foeStats(c,x.id,profile,profile?monsterIdentity(x):null);return actor(f,f.hp,f.mana,x.element)},rng);
 if(profile&&b.squad)for(const unit of b.squad){
  unit.actor.s.hp=unit.actor.hp=Math.min(MAX_PROFILE_STAT,unit.actor.s.hp);
  unit.actor.s.atk=Math.min(MAX_PROFILE_STAT,unit.actor.s.atk);
 }
 b.receipt=c.id+'/'+(j.fights+1)+'/'+t;c.battle=b;j.fights++;beginCompanionBattle(c,b,t);beginProgressBattle(c,b,t);beginMasterSkills(c,b,ENEMIES);battleCharacters.set(b,c);record(b,'Nhập trận tại '+AREAS[b.areaId||e.area].name+'.');log(c,boss(e)?'boss':'combat','Giao chiến với '+e.name+'.',t)
}
function applyFx(b,target,id,source,value,life,clock){if(b.masterRules&&(b.squad||b.masterRuntime)&&(target.hp<=0||!(Object.hasOwn(EFFECTS,id)||b.masterRules>=2&&Object.hasOwn(MASTER_STATUSES,id))||!admitEffect(b,'fx|'+source+'|'+id+'|'+(target===b.p?'player':target.ownerId||b.squad?.find(u=>u.actor===target)?.instanceId||'enemy'))))return false;const old=target.fx[id];const stacks=id==='poison'?Math.min(3,(old?.stacks||0)+1):1;target.fx[id]={until:clock+Math.max(100,Math.round(life)),value:Math.max(old?.value||0,value),stacks,source};noteCombatCue(b,'status')}
function strike(b,a,d,skill,cfg,name){if(b.masterRules&&(b.squad||b.masterRuntime)){if(a.hp<=0||d.hp<=0)return false;const target=d===b.p?'player':d.ownerId||b.squad?.find(u=>u.actor===d)?.instanceId||'enemy';if(!admitEffect(b,'strike|'+(a.ownerId||name)+'|'+name+'|'+(skill?.name||'basic')+'|'+target,cfg.depth||0))return false;}noteCombatCue(b,'strike');const s=a.s,ds=d.s,hero=a===b.p,isFriendly=hero||cfg.friendly===true,profile=b.masterRules>=2?masterDamageProfile(b,a,d,skill,{...cfg,boss:d!==b.p&&boss(ENEMIES[b.squad?.find(u=>u.actor===d)?.id||b.id]),attackerBoss:!isFriendly&&boss(ENEMIES[b.squad?.find(u=>u.actor===a)?.id||b.id])}):null;if(b.metrics)b.metrics[isFriendly?'playerAttacks':'enemyAttacks']++;const chance=clip(s.accuracy+(profile?.accuracy||0)-ds.dodge-(profile?.dodge||0)+(skill?.accuracyBonus||0),.4,.985);if(rng(b)>chance){if(b.metrics)b.metrics[d===b.p?'playerDodges':'enemyDodges']++;record(b,name+' · né tránh.');return false}
 const path=b.daoCombat?.path;
 const def=(ds.def+(profile?.def||0))*(hero&&path==='sword'&&b.turns%3===2?.76:1)*(d===b.p&&path==='array'&&b.elapsed>=10000?1.22:1)*(d.fx.guard?1+d.fx.guard.value:1)*(d.fx.break?Math.max(.25,1-.28*d.fx.break.value):1);const k=25*(1+.12*cfg.stage);
 const atk=(s.atk+(profile?.atk||0))*(a.fx.power?1+a.fx.power.value:1)*(a.fx.weak?Math.max(.25,1-.25*a.fx.weak.value):1);
 const crit=rng(b)<clip(s.crit+(profile?.crit||0),0,b.masterRuntime?.75:.7);const elem=b.daoCombat?.enabled?elementFactor(skill?.element||a.element,d.element)*(1+(skill?s.elemental||0:0)):1+(skill?(s.elemental||0)*(elementBeats[a.element]===d.element?1.5:.6):0);
 let variance;let damage=Math.max(1,Math.round(atk*(skill?.mul??1)*cfg.first*(hero&&path==='demon'&&a.hp<a.s.hp*.5?1.3:1)*(hero&&path==='array'&&b.elapsed>=10000?1.18:1)*k/(k+Math.max(0,def*(1-clip(s.pierce+(profile?.pierce||0),0,b.masterRuntime?.75:.7))))*(crit?1+(s.critDamage-1)*(1+(profile?.critDamage||0))*(1-(profile?.critReduction||0)):1)*elem*(1+(profile?.damage||0))*(1-clip(ds.resist+(profile?.reduction||0),0,b.masterRuntime?.75:.7))*(variance=.95+rng(b)*.1)));
 if(b.masterRules>=2&&!isFriendly){const raw=atk*(skill?.mul??1)*cfg.first*(crit?1+(s.critDamage-1)*(1+(profile?.critDamage||0))*(1-(profile?.critReduction||0)):1)*elem*(1+(profile?.damage||0))*variance;b.rawDamageTaken=(b.rawDamageTaken||0)+raw;}
 if(crit&&b.metrics)b.metrics[isFriendly?'playerCrits':'enemyCrits']++;if(crit)noteCombatCue(b,'critical');
 if(profile?.block>0&&rng(b)<profile.block){damage=Math.max(0,Math.round(damage*(1-profile.blockStrength)));record(b,'Đỡ đòn · '+damage+'.');}
 const shield=d.fx.shield;if(shield){const absorb=Math.min(damage,shield.value);if(b.metrics)b.metrics[d===b.p?'playerShieldAbsorbed':'enemyShieldAbsorbed']+=absorb;if(b.turnRules&&absorb)record(b,'Khiên đỡ '+absorb+'.');damage-=absorb;shield.value-=absorb;if(shield.value<=0)delete d.fx.shield}
 if(b.daoCombat&&d===b.p&&damage>0){b.daoCombat.hit=true;b.daoCombat.hitCount++}
 if(hero&&path==='demon'&&a.hp<a.s.hp*.5)a.hp=Math.max(1,a.hp-1);
 if(b.masterRuntime&&d===b.p&&damage>0){const dv=actorMasterStats(b,d),allies=Object.values(b.masterRuntime.owners).filter(x=>x.actor.hp>0).sort((x,y)=>y.actor.hp-x.actor.hp);if(allies.length){const share=Math.min(allies[0].actor.hp,Math.floor(damage*Math.min(.3,dv.damage_share||0)));if(share){allies[0].actor.hp-=share;damage-=share;record(b,'Hộ vệ chia sẻ '+share+' sát thương.');}}}
 const applied=Math.min(d.hp,damage);if(isFriendly){b.damageDealt=(b.damageDealt||0)+applied;if(b.peakHit!==undefined)b.peakHit=Math.max(b.peakHit,applied);if(b.damageSources)b.damageSources[cfg.source||(skill?'skills':'basic')]+=applied;}else b.damageTaken=(b.damageTaken||0)+applied;
 d.hp=Math.max(0,d.hp-damage);a.hp=Math.min(s.hp,a.hp+Math.floor((b.masterRules&&(b.squad||b.masterRuntime)?applied:damage)*Math.min(.25,s.leech+(profile?.leech||0))));
 if(b.masterRuntime){
  if(d.hp>0&&profile?.hitHeal)d.hp=Math.min(ds.hp,d.hp+Math.round(ds.hp*profile.hitHeal));masterDeath(b,d,a);
  const v=actorMasterStats(b,a),dv=actorMasterStats(b,d);
  if(profile.path==='body'&&(v.heavy_hit||0)>0&&a.resources)a.resources.stamina=Math.max(0,a.resources.stamina-10);
  if(d.hp>0&&(v.dispel||0)>0){const good=['power','guard','shield','regen'].find(k=>d.fx[k]);if(good&&rng(b)<Math.max(0,Math.min(.3,v.dispel)-(dv.dispel_resist||0)))delete d.fx[good];}
  for(const status of ['stun','freeze','burn','poison','weak','break','silence','root'])if(d.hp>0&&(v['status_'+status+'_chance']||status==='root'&&v.space_lock||0)>0){const ep=masterEffectProfile(b,a,d,status,status==='burn'?s.atk*.12:status==='poison'?s.atk*.07:1,effectsDuration[status]||1800);if(rng(b)<Math.max(0,ep.chance-ep.resist))applyFx(b,d,status,name,Math.max(status==='burn'||status==='poison'?1:0,ep.value),ep.life,b.elapsed);}
  if(d.hp>0&&d.hp<d.s.hp*.25&&(dv.rescue||0)>0&&rng(b)<Math.min(.3,dv.rescue)&&admitEffect(b,'rescue|'+(d.ownerId||'target'))){d.hp=Math.min(d.s.hp,d.hp+Math.round(d.s.hp*.1));record(b,'Cứu viện kịp thời.');}
  if(d.hp>0&&(dv.blink||0)>0&&(d.blinkReady||0)<=b.elapsed){d.blinkReady=b.elapsed+Math.round(12000*(1-Math.min(.4,dv.blink)));applyFx(b,d,'shield','Thuấn di',Math.round(d.s.hp*.05),1200,b.elapsed);}
  if(d===b.p&&d.fx.weak)b.masterRuntime.charge=Math.max(0,b.masterRuntime.charge-5*(1-Math.min(.3,dv.will_resist||0)));
  if((cfg.depth||0)<4){
   const c=battleCharacters.get(b);if(c&&applied>0)masterAfterHit(c,b,a,d,masterHooks,cfg.depth||0);
   for(const [kind,chance] of [['combo',statBucket(v,['combo_chance',...(skill?.path==='spell'?['spell_combo']:[])],.5)],['followup',v.followup_chance||0]])if(chance>0&&d.hp>0&&rng(b)<chance&&admitEffect(b,'proc|'+kind+'|'+(a.ownerId||name),cfg.depth||0))strike(b,a,d,{name:kind==='combo'?'Liên kích':'Truy kích',mul:.45,element:a.element},{...cfg,kind,depth:(cfg.depth||0)+1},name);
   if(d.hp>0&&(dv.counter_chance||0)>0&&rng(b)<Math.min(.5,dv.counter_chance)&&admitEffect(b,'counter|'+(d.ownerId||'target'),cfg.depth||0))strike(b,d,a,{name:'Phản kích',mul:.4,element:d.element},{stage:cfg.stage,first:1,friendly:!isFriendly,source:d===b.p?'skills':'synergy',kind:'counter',depth:(cfg.depth||0)+1},'Phản kích');
   if(d.hp>0&&(dv.recoil||0)>0&&admitEffect(b,'recoil|'+(d.ownerId||'target'),cfg.depth||0))strike(b,d,a,{name:'Phản chấn',mul:Math.min(.5,dv.recoil),element:d.element},{stage:cfg.stage,first:1,friendly:!isFriendly,source:d===b.p?'skills':'synergy',kind:'counter',depth:4},'Phản chấn');
  }
 }
 record(b,name+' · '+(skill?.name||'Đánh thường')+' '+damage+(crit?' · Bạo kích!':''));return true
}
function legacyActivate(b,src,dst,id,label,stage,first=1,override=null,source=null){const skill=override||SKILLS[id];let hit=true;
 if(!skill||skill.mul>0)hit=strike(b,src,dst,skill,{stage,first,source},label);
 if(!skill?.fx||!hit)return;const target=skill.self?src:dst;const type=skill.fx;
 const effectProfile=b.masterRuntime?masterEffectProfile(b,src,target,type,1,effectsDuration[type]||1000):null;
 if(!skill.self&&rng(b)<Math.max(0,target.s.statusResist+(effectProfile?.resist||0)-(effectProfile?.chance||0)))return;
 // Some companion catalog labels (for example pierce) describe the strike,
 // not a timed status. Retain the established resistance draw, but never
 // serialize an undefined duration as NaN/null or shift the legacy RNG stream.
 if(!Object.hasOwn(EFFECTS,type)||!Number.isFinite(effectsDuration[type]))return;
 const strength={burn:Math.max(1,Math.round(src.s.atk*.12)),poison:Math.max(1,Math.round(src.s.atk*.07)),shield:Math.max(3,Math.round(src.s.hp*.16)),regen:Math.max(1,Math.round(src.s.hp*.045)),power:.22,guard:.32}[type]??1;
 const enhanced=b.masterRuntime?masterEffectProfile(b,src,target,type,strength,effectsDuration[type]*(skill.duration||1)*(skill.self?1:1-target.s.statusResist*.4)):null;
 applyFx(b,target,type,label,enhanced?(['burn','poison','shield','regen'].includes(type)?Math.round(enhanced.value):enhanced.value):strength,enhanced?.life??effectsDuration[type]*(skill.duration||1)*(skill.self?1:1-target.s.statusResist*.4),b.elapsed);if(skill.self)record(b,label+' · '+skill.name+'.')
}
// New group battles snapshot live targets at cast start and share one N^.65
// pre-mitigation budget. Existing duels and battles without masterRules keep
// their historical effect order, resistance draws, and reward RNG stream.
function activate(b,src,dst,id,label,stage,first=1,override=null,source=null,area=false){
 if(!b.masterRules||!b.squad)return legacyActivate(b,src,dst,id,label,stage,first,override,source);
 const skill=override||SKILLS[id];let hit=true;
 if(src.hp<=0||(!skill?.self&&dst.hp<=0))return;
 const wide=area&&src===b.p&&skill&&!skill.self&&(skill.kind==='ultimate'||['ember','venom','sunder'].includes(id)||skill.fx==='burn');
 const extra=wide?b.squad.filter(u=>!u.dormant&&u.actor.hp>0&&u.actor!==dst).slice(0,skill.kind==='ultimate'?19:id==='venom'?3:2).map(u=>u.actor):[];
 const scale=areaDamageScale(1+extra.length),move=skill&&extra.length?{...skill,mul:skill.mul*scale}:skill;
 if(!skill||skill.mul>0)hit=strike(b,src,dst,move,{stage,first,source},label);
 for(const target of extra)strike(b,src,target,move,{stage,first,source},label);
 if(!skill?.fx||!hit)return;const target=skill.self?src:dst,type=skill.fx;
 if(target.hp<=0)return;
 const effectProfile=b.masterRuntime?masterEffectProfile(b,src,target,type,1,effectsDuration[type]||1000):null;
 if(!skill.self&&rng(b)<Math.max(0,target.s.statusResist+(effectProfile?.resist||0)-(effectProfile?.chance||0)))return;
 if(!Object.hasOwn(EFFECTS,type)||!Number.isFinite(effectsDuration[type]))return;
 const strength={burn:Math.max(1,Math.round(src.s.atk*.12)),poison:Math.max(1,Math.round(src.s.atk*.07)),shield:Math.max(3,Math.round(src.s.hp*.16)),regen:Math.max(1,Math.round(src.s.hp*.045)),power:.22,guard:.32}[type]??1;
 const enhanced=b.masterRuntime?masterEffectProfile(b,src,target,type,strength,effectsDuration[type]*(skill.duration||1)*(skill.self?1:1-target.s.statusResist*.4)):null;
 applyFx(b,target,type,label,enhanced?(['burn','poison','shield','regen'].includes(type)?Math.round(enhanced.value):enhanced.value):strength,enhanced?.life??effectsDuration[type]*(skill.duration||1)*(skill.self?1:1-target.s.statusResist*.4),b.elapsed);if(skill.self)record(b,label+' · '+skill.name+'.');
}
export function consume(c,id,t=c.lastAt,auto=false){
 // Scheduler AUTO use can run outside a decision. Existing nested scopes keep
 // an in-decision pill in its action root; auto still controls its original log.
 const b=c.battle;return b?withCombatRoot(c,b,{kind:'item',ordinal:(b.pills||0)+1,actor:'character'},()=>consumeInternal(c,id,t,auto)):consumeInternal(c,id,t,auto);
}
function consumeInternal(c,id,t,auto){const j=c.journey,m=GOODS[id],b=c.battle;
 if(b?.model===2&&b.pills>=b.strategy.maxPills)throw Error('Đã đạt giới hạn đan dược của trận.');
 if(!m?.effect||!(c.inventory[id]>0)||j.locked[id]||(j.pillReady[id]||0)>t)throw Error('Vật phẩm chưa thể sử dụng hoặc đang hồi.');if(b&&!b.model)throw Error('Hãy hoàn tất trận Khởi Nguyên.');
 if(m.effect==='cultivation')throw Error('Hãy dùng đan tu luyện tại mục Tu luyện khi ngoài trận.');
 const reserved=c.phamGioi?.resources&&resourceCostReason(c,'0',{[id]:1});if(reserved)throw Error(reserved);
 const s=b?.p.s||stats(c),p=b?.p,kind=m.effect,grade=bestDose(c,id),strength=potency(c,id,grade);
 if(kind==='crafted')useProduct(c,id,s,grade);
 else if(kind==='daoPill'){if(id==='purePill'&&c.trades?.poison>0&&!c.battle&&!c.dao.demons&&!c.dao.karma){}else useRitualPill(c,id,m)}
 else if(kind==='herb'||kind==='hp'){if((kind==='herb'&&b)||c.hp>=s.hp)throw Error('Chưa thể hồi sinh mệnh.');c.hp=Math.min(s.hp,c.hp+Math.ceil(s.hp*m.magnitude*strength*(1+(b?.daoCombat?.pillPower??combined(c).pillPower??0))));if(p)p.hp=c.hp}
 else if(kind==='mp'){if(j.mp>=s.mana)throw Error('Linh lực đã đầy.');j.mp=Math.min(s.mana,j.mp+Math.ceil(s.mana*m.magnitude*strength*(1+(b?.daoCombat?.pillPower??combined(c).pillPower??0))));if(p)p.mp=j.mp}
 else if(kind==='qi'){if(b)throw Error('Chỉ dùng khi ngoài trận.');addQi(c,cultivationTarget(c)*BigInt(Math.round(m.magnitude*strength*100))/100n)}
 else if(kind==='rage'||kind==='guard'){const k=kind==='rage'?'power':'guard';if(p){if(b.masterRules&&!auto)beginEffectRoot(b);applyFx(b,p,k,m.name,m.magnitude,m.duration,b.elapsed)}else j.buffs[k]={until:t+m.duration,value:m.magnitude}}
 else if((id==='clearPill'||id==='antidote')&&!b&&c.trades?.poison>0){c.dao.demons=Math.max(0,c.dao.demons-2)}
 else if(id==='clearPill'&&!b&&c.dao.demons>0){c.dao.demons=Math.max(0,c.dao.demons-10)}
 else{const keys=(kind==='antidote'?['poison']:debuffs).filter(k=>p?.fx[k]);if(!keys.length)throw Error('Chưa có hiệu ứng cần thanh tẩy.');for(const k of keys)delete p.fx[k]}
 if(c.trades&&catalog[id]?.category==='pill')dose(c,catalog[id],grade);c.inventory[id]--;if(c.trades)syncGrades(c);j.pillReady[id]=t+m.cooldown;if(b){b.pills++;noteCombatCue(b,'item');if(b.consumed)b.consumed[id]=(b.consumed[id]||0)+1;if(b.farming){const s=j.farm.session;s.pills++;s.pillValue=(s.pillValue||0)+GOODS[id].price;}record(b,'Dùng '+m.name+'.')}trackMission(c,'pill',1,t);if(!auto)log(c,'item','Dùng '+m.name+'.',t)
}
function decide(b,side,c,t,enemyId=b.id,after=null){
 if(side==='p'&&b.manualControl&&!b.manualCommand){
  if(!b.p.fx.stun&&!b.p.fx.freeze&&b.p.hp/b.p.s.hp*100<=b.strategy.retreat)finish(c,'retreat',t);
  return;
 }
 return withCombatRoot(c,b,{kind:'action',ordinal:(b.actionCount||0)+1,actor:combatActorId(b,b[side])},
  ()=>{decideInternal(b,side,c,t,enemyId);after?.();});
}
function useDaoMove(c,b,a,d,art,values){
 a.mp-=legacySkillManaCost(art,values,b.masterRules);
 a.cd[art.id]=b.elapsed+legacySkillCooldown(art,values,b.masterRules);
 activate(b,a,d,art.id,c.name+' · '+art.source,c.stage,1,art,null,true);
 if(c.dao.auto.mastery)addXp(c,bookForArt[art.id],2);
 if(art.source&&art.kind==='ultimate'&&b.daoCombat.path==='demon'){
  c.dao.demons=Math.min(100,c.dao.demons+1);
  c.dao.karma=Math.min(1000,c.dao.karma+1);
 }
}
function daoTurnPassives(c,b,a,d,dc){
 if(dc.path==='body'&&dc.hit&&dc.hitCount%3===0)strike(b,a,d,{name:'Khí huyết phản chấn',mul:.45},{stage:c.stage,first:1},'Thể Tu');
 if(dc.path==='buddha'&&b.turns%4===3){const bad=debuffs.find(k=>a.fx[k]);if(bad){delete a.fx[bad];record(b,'Phật quang thanh tẩy '+EFFECTS[bad]+'.');}}
 if(dc.path==='soul'&&b.turns%4===3)applyFx(b,d,'weak','Hồn ấn',1,2500,b.elapsed);
 if(dc.path==='beast'&&b.turns%4===3&&d.hp>0)strike(b,a,d,{name:'Thú hồn trợ chiến',mul:.55},{stage:c.stage,first:1},'Thú hồn');
 dc.hit=false;
}
function decideInternal(b,side,c,t,enemyId){const hero=side==='p',a=b[side],d=b[hero?'e':'p'],e=ENEMIES[enemyId],j=c.journey,s=b.strategy;
 const manual=hero&&b.manualControl===true;
 const command=manual?b.manualCommand:null;
 if(manual)delete b.manualCommand;
 if(b.masterRules)beginEffectRoot(b);b.actionCount=(b.actionCount||0)+1;
 if(a.fx.stun||a.fx.freeze){record(b,(hero?c.name:e.name)+' bị khống chế.');return}
 if(hero&&a.hp/a.s.hp*100<=s.retreat){finish(c,'retreat',t);return}
 if(hero&&!manual&&b.pills<s.maxPills){const want=a.hp<a.s.hp&&a.hp/a.s.hp*100<=s.hp?'hpPill':a.mp<a.s.mana&&a.mp/a.s.mana*100<=s.mp?'mpPill':a.fx.poison?'antidote':a.fx.weak||a.fx.break?'clearPill':b.tactic==='attack'&&!a.fx.power?'ragePill':b.tactic==='defense'&&!a.fx.guard?'guardPill':null;if(want&&c.inventory[want]>(b.farming?(j.farm.policy?.reserve||0):0)&&!j.locked[want]&&(j.pillReady[want]||0)<=t&&!(c.phamGioi?.resources&&resourceCostReason(c,'0',{[want]:1})))consume(c,want,t,true)}
 let list=a.fx.silence?[]:hero?skillList(c):e.skills;const life=a.hp/a.s.hp;
 if(hero){const defense=b.tactic==='defense'? .85:b.tactic==='attack'?.23:b.tactic==='custom'?s.guard/100:.54;
  const attack=list.filter(k=>!SKILLS[k].self).reverse();list=b.tactic==='custom'?(life<=defense?[...s.priority.filter(k=>SKILLS[k].self),...s.priority.filter(k=>!SKILLS[k].self)]:s.priority):life<=defense?['mend','shield',...attack]:attack}
 const dc=b.daoCombat;
 let art=manual?null:tryMasterAction(c,b,a,d,hero?null:e,masterHooks);
 const legacyStats=b.masterRules===2?actorMasterStats(b,a):{};
 if(hero&&!manual&&dc&&!art&&!a.fx.silence){
  art=dc.skills.find(x=>canUseSkill(a,x,b.elapsed,b.masterRules,legacyStats)&&fitsCondition(x.condition,b,e)&&(!x.passive||dc.hit)&&!(x.self&&a.fx[x.fx]));
  if(art)useDaoMove(c,b,a,d,art,legacyStats);
  daoTurnPassives(c,b,a,d,dc);
 }
 let id;
 if(manual){
  const selected=manualBattleOptions(c,e).find(option=>option.key===command);
  if(!selected?.ready){record(b,'Hành động đã chọn chưa đủ điều kiện.');return;}
  if(command.startsWith('master.')){
   art=castManualMaster(c,b,command.slice(7),d,masterHooks);
   if(!art)return;
  }else{
   if(command.startsWith('art.'))art=dc.skills.find(x=>x.id===command.slice(4));
   if(command.startsWith('skill.'))id=command.slice(6);
   if(art)useDaoMove(c,b,a,d,art,legacyStats);
   if(dc&&!a.fx.silence)daoTurnPassives(c,b,a,d,dc);
   if(!art&&d.hp>0){
    const skill=SKILLS[id];
    if(skill){
     a.mp-=legacySkillManaCost(skill,legacyStats,b.masterRules);
     a.cd[id]=b.elapsed+legacySkillCooldown(skill,legacyStats,b.masterRules);
    }
    activate(b,a,d,id,c.name,c.stage,b.turns===0&&c.body==='duong'?1.3:1,null,null,true);
   }
  }
 }else{
  id=!art&&list.find(k=>{const skill=SKILLS[k];return skill&&canUseSkill(a,{...skill,id:k},b.elapsed,b.masterRules,legacyStats)&&!(skill.fx==='regen'&&life>.94)&&!(skill.self&&a.fx[skill.fx])&&!(hero&&b.tactic==='defense'&&!skill.self&&a.mp<12)});
  if(id){a.mp-=legacySkillManaCost(SKILLS[id],legacyStats,b.masterRules);a.cd[id]=b.elapsed+legacySkillCooldown(SKILLS[id],legacyStats,b.masterRules);}
  if(!art&&d.hp>0)activate(b,a,d,id,hero?c.name:e.name,c.stage,hero&&b.turns===0&&c.body==='duong'?1.3:1,null,null,hero);
 }
 if(hero&&b.squad&&!b.masterRules){
  const move=art||SKILLS[id],wide=move&&!move.self&&(art?.kind==='ultimate'||['ember','venom','sunder'].includes(id)||move.fx==='burn');
  if(wide){const spread=b.squad.filter(u=>!u.dormant&&u.actor.hp>0&&u.actor!==d).slice(0,art?.kind==='ultimate'?9:id==='venom'?3:2);
   for(const u of spread){const extra={...move,name:move.name+' · lan',mul:(move.mul||1)*.45/Math.sqrt(spread.length)};strike(b,a,u.actor,extra,{stage:c.stage,first:1},c.name)}
  }
 }
 if(hero){b.turns++;masterOwnerActions(c,b,d,masterHooks);const relics=b.relics?.length?b.relics:(b.relic?[b.relic]:[]);if(relics.length&&b.elapsed>=b.relicAt&&d.hp>0){b.relicAt=b.elapsed+6700;const map={blade:'slash',fortify:'fortify',shield:'shield',stun:'stun',ember:'ember',frost:'frost',mend:'mend'};for(const fx of relics){if(d.hp<=0)break;const skill=map[fx];if(skill)activate(b,a,d,skill,'Pháp bảo',c.stage,1,null,'artifact')}}
  if(b.masterRuntime&&b.artifact&&d.hp>0){const chance=statBucket(actorMasterStats(b,a),['relic_proc'],.3);if(chance>0&&(b.masterRuntime.relicProcAt||0)<=b.elapsed&&rng(b)<chance){b.masterRuntime.relicProcAt=b.elapsed+8000;strike(b,a,d,{name:'Bảo khí cộng hưởng',mul:.5,element:b.artifact.element},{stage:c.stage,first:1,source:'artifact'},'Bản mệnh');}}
  const spId=b.turnRules&&c.systems?.spirit?.active;
  if(!masterOwnerManaged(c,b,'spirit')&&spId&&c.systems.spirit.unlocked?.[spId]&&b.turns%4===0&&d.hp>0){
   const sp=SPIRITS[spId],lv=c.systems.spirit.levels?.[spId]||1;
   if(sp){
    const assist={name:'Hợp Kích · '+sp.name,element:sp.element,mul:sp.mul+(lv-1)*.08,fx:sp.fx==='burn'?'burn':sp.fx==='shield'?'shield':null,self:sp.fx==='shield'};
    activate(b,a,d,spId,sp.name,c.stage,sp.fx==='pierce'?1.2:1,assist,'synergy');
    if(sp.fx==='heal'){const heal=Math.max(1,Math.round(a.s.hp*(.08+lv*.01)));a.hp=Math.min(a.s.hp,a.hp+heal);record(b,sp.name+' hồi phục '+heal+' sinh mệnh.')}
   }
  }
  if(!masterOwnerManaged(c,b,'pet')&&b.pet&&b.turns%2===0&&d.hp>0){
   const decision=companionSkillDecision(c,b,'pet',Math.floor(b.turns/2)%3),sIdx=decision.index,lv=b.pet.skillLvs[sIdx]||1,beforeDamage=b.damageSources.beast;
   const ratio=Math.max(.35,Math.min(2.2,b.pet.atk/Math.max(1,a.s.atk)));
   const mul=(.75+lv*.08)*ratio*decision.scale;
   activate(b,a,d,b.pet.id,'Linh Thú · '+b.pet.name,c.stage,1,{name:b.pet.skills[sIdx]||'Linh Thú Kích',element:b.pet.element,mul,fx:sIdx===2?'power':null,self:sIdx===2&&(!!b.companionRuntime||!a.fx.power)},'beast');
   companionActivation(c,b,'pet',{beforeDamage,afterDamage:b.damageSources.beast});
  }
  if(!masterOwnerManaged(c,b,'puppet')&&b.puppet&&b.turns%2===1&&d.hp>0){
   const decision=companionSkillDecision(c,b,'puppet',Math.floor(b.turns/2)%3),sIdx=decision.index,lv=b.puppet.skillLvs[sIdx]||1,beforeDamage=b.damageSources.puppet;
   if(decision.enabled){
   const ratio=Math.max(.5,Math.min(2.8,b.puppet.atk/Math.max(1,a.s.atk)));
   const mul=(.9+lv*.1)*ratio*decision.scale;
   activate(b,a,d,b.puppet.id,'Khôi Lỗi · '+b.puppet.name,c.stage,1,{name:b.puppet.skills[sIdx]||'Cơ Quan Trảm',element:b.puppet.element,mul,fx:sIdx===1?'break':'pierce'},'puppet');
   if(b.turns%4===1&&!a.fx.shield){const sh=Math.max(5,Math.round(b.puppet.hp*.25*decision.scale));applyFx(b,a,'shield',b.puppet.name,sh,4200,b.elapsed);record(b,b.puppet.name+' dựng Hộ Thuẫn '+sh+'.')}
   companionActivation(c,b,'puppet',{beforeDamage,afterDamage:b.damageSources.puppet});
   }
  }
  if(!masterOwnerManaged(c,b,'formation')&&b.formation&&b.turns%3===0&&d.hp>0){
   const fm=b.formation,scale=1+(fm.lv-1)*.18;
   if(fm.fx==='regen'){const heal=Math.max(2,Math.round(a.s.hp*(.045+.008*fm.lv)));a.hp=Math.min(a.s.hp,a.hp+heal);record(b,fm.name+' hồi phục '+heal+' sinh mệnh.')}
   else if(fm.fx==='shield'||fm.fx==='guard'){applyFx(b,a,fm.fx,fm.name,fm.fx==='shield'?Math.round(a.s.hp*(.12+.02*fm.lv)):.24+.02*fm.lv,4600,b.elapsed);record(b,fm.name+' hộ chủ.')}
   else activate(b,a,d,fm.id,fm.name,c.stage,1,{name:'Trận Nhãn Phát Động',element:fm.element,mul:fm.pulseMul*scale,fx:fm.fx,self:fm.fx==='power'},'synergy');
  }
  if(!masterOwnerManaged(c,b,'artifact')&&b.artifact&&b.turns%b.artifact.cdTurns===0&&d.hp>0&&artifactMayActivate(c,b)){
   const art=b.artifact,mul=art.mul*(1+(art.level-1)*.06+(art.awaken-1)*.22),beforeDamage=b.damageSources.artifact;
   activate(b,a,d,art.id,'Pháp Bảo Riêng · '+art.name,c.stage,1,{name:art.skillName,element:art.element,mul,fx:art.fx,self:art.fx==='shield'||art.fx==='regen'||art.fx==='power'},'artifact');
   companionActivation(c,b,'artifact',{beforeDamage,afterDamage:b.damageSources.artifact});
  }
  if(b.synergySkills?.length&&b.turns%5===0&&d.hp>0){
   const syn=b.synergySkills[(Math.floor(b.turns/5)-1)%b.synergySkills.length];
   activate(b,a,d,syn.id,'Cơ Duyên · '+syn.name,c.stage,1,{name:syn.name,element:a.element,mul:syn.mul,fx:syn.fx,self:syn.fx==='power'},'synergy');
  }
 }
}
function expire(a,clock){for(const [id,f] of Object.entries(a.fx))if(f.until<=clock)delete a.fx[id]}
function pulse(a,b){for(const k of ['burn','poison'])if(a.fx[k]){const applied=Math.min(a.hp,a.fx[k].value*a.fx[k].stacks);a.hp-=applied;if(applied)noteCombatCue(b,'dot');if(b?.damageSources){if(a===b.p)b.damageTaken+=applied;else {b.damageDealt+=applied;b.damageSources.dot+=applied;}}}if(a.hp>0){const before=a.hp;a.hp=Math.min(a.s.hp,a.hp+Math.floor(a.s.regen)+(a.fx.regen?.value||0));if(a.hp>before)noteCombatCue(b,'heal');}a.mp=Math.min(a.s.mana,a.mp+1);if(b?.masterRules>=2)masterPulse(b,a)}
function phase(b,c,id=b.id){
 const e=ENEMIES[id],isBoss=boss(e),quality=b.encounterProfile?.quality??0;
 const empowered=!isBoss&&quality>=3, name=empowered?e.name+' · '+MONSTER_QUALITIES[quality].name:e.name;
 if(!isBoss&&!empowered||b.phase!==1||b.e.hp<=0)return;
 if(b.turnRules&&!b.phaseWarned&&b.e.hp<=b.e.s.hp*.70){record(b,name+' tụ lực chuẩn bị chuyển pha.');b.phaseWarned=true;}
 if(b.e.hp>b.e.s.hp*.5)return;
 const actor=combatActorId(b,b.e);
 return withCombatRoot(c,b,{kind:'phase',ordinal:Number(actor?.slice(8)),actor},()=>{
  if(b.masterRules)beginEffectRoot(b);
  b.phase=2;noteCombatCue(b,'phase');record(b,name+' chuyển sang giai đoạn II.');
  if(empowered){
   if(quality>=7)applyFx(b,b.e,'power',name,.34,9000,b.elapsed);
   else if(quality>=5)applyFx(b,b.p,'weak',name,.6,4800,b.elapsed);
   else applyFx(b,b.e,'shield',name,Math.min(1000000,Math.ceil(b.e.s.hp*.12)),6500,b.elapsed);
  }else if(e.phase==='heal')b.e.hp=Math.min(b.e.s.hp,b.e.hp+Math.round(b.e.s.hp*.16));
  else if(e.phase==='shift'){b.e.element=elementBeats[b.e.element];activate(b,b.e,b.p,'ember',e.name,e.stage);}
  else applyFx(b,b.e,e.phase==='shield'?'shield':'power',e.name,e.phase==='shield'?Math.min(1000000,Math.ceil(b.e.s.hp*.22)):.34,12000,b.elapsed);
 });
}
function squadSlice(c,b,t){
 const group=b.squad;
 expire(b.p,b.elapsed);for(const u of group)expire(u.actor,b.elapsed);
 if(b.elapsed===b.nextPulse)withCombatRoot(c,b,{kind:'pulse',ordinal:b.nextPulse,actor:'field'},()=>{pulse(b.p,b);for(const u of group)if(u.actor.hp&&!u.dormant)pulse(u.actor,b);b.nextPulse+=BALANCE.pulse;if(b.masterRuntime){beginEffectRoot(b);masterSkillPulse(c,b,masterHooks)}});
 c.hp=b.p.hp;c.journey.mp=b.p.mp;
 const manual=group[b.manualFocus],target=manual?.actor.hp>0&&!manual.dormant?manual:chooseTarget(group,b.priority,b.p.element);
 if(b.p.hp&&target&&b.nextP<=b.elapsed){b.e=target.actor;b.focus=target.slot;decide(b,'p',c,t,target.id);if(!c.battle)return;b.nextP+=actionDelay(b.masterRules>=2?masterActionSpeed(b,b.p):b.p.s.speed)}
 for(const u of group){
  if(u.dormant||!u.actor.hp||!b.p.hp)continue;b.e=u.actor;b.phase=u.phase;phase(b,c,u.id);u.phase=b.phase;
  if(u.ready<=b.elapsed){decide(b,'e',c,t,u.id,()=>{u.ready+=actionDelay(u.actor.s.speed);
   if(['healer','support'].includes(u.role)&&b.elapsed>=(u.aidAt||0)&&u.actor.mp>=4){
    const ally=chooseTarget(group,'weak',u.actor.element);if(ally&&ally.actor.hp<ally.actor.s.hp&&(!b.masterRules||admitEffect(b,'heal|ally|'+u.slot))){ally.actor.hp=Math.min(ally.actor.s.hp,ally.actor.hp+Math.ceil(ally.actor.s.hp*.045));u.actor.mp-=4;u.aidAt=b.elapsed+7500;noteCombatCue(b,'heal');record(b,ENEMIES[u.id].name+' hồi phục đồng đội.')}
   }
  });}
 }
 const reserve=group.find(u=>u.dormant);
 if(reserve&&(group[0].actor.hp<=group[0].actor.s.hp*.55||b.elapsed>=12000))withCombatRoot(c,b,{kind:'spawn',ordinal:reserve.slot,actor:'hostile:'+reserve.slot},()=>{reserve.dormant=false;reserve.ready=b.elapsed+800;noteCombatCue(b,'spawn');record(b,'Triệu hồi '+ENEMIES[reserve.id].name+'.')});
 const live=group.filter(u=>!u.dormant&&u.actor.hp);
 c.hp=b.p.hp;c.journey.mp=b.p.mp;b.phase=group[0].phase;
 if(!b.p.hp||!live.length||b.elapsed>=BALANCE.timeout||b.actionCount>=300){finish(c,!b.p.hp?'loss':!live.length?'win':'retreat',t);return}
 const preferred=group[b.manualFocus],next=preferred?.actor.hp>0&&!preferred.dormant?preferred:chooseTarget(group,b.priority,b.p.element);b.focus=next.slot;b.e=next.actor;b.nextE=Math.min(...live.map(u=>u.ready));
}
export function canPauseBattle(c){
 const b=c.battle;
 if(!expandedStorage()||b?.model!==2||!b.receipt||b.simulation)return false;
 const challenges=c.phamGioi?.challenges;
 return ![c.optimization?.tower?.active,challenges?.active,challenges?.sweep,challenges?.pendingEncounter].some(run=>run?.receipt===b.receipt);
}
export function setBattlePaused(c,receipt,paused){
 if(!canPauseBattle(c)||c.battle.receipt!==receipt||typeof paused!=='boolean')throw Error('Trận này không hỗ trợ tạm dừng hoặc đã thay đổi.');
 if(paused)c.battle.paused=true;
 else delete c.battle.paused;
 return paused;
}
export function canManualBattle(c){return canPauseBattle(c)&&!c.battle.farming;}
export function setBattleControl(c,receipt,manual){
 if(!canManualBattle(c)||c.battle.receipt!==receipt||typeof manual!=='boolean')throw Error('Trận này không hỗ trợ đổi cách điều khiển.');
 if(manual)c.battle.manualControl=true;
 else {delete c.battle.manualControl;delete c.battle.manualCommand;}
 return manual;
}

export function manualBattleOptions(c,enemy){
 if(!canManualBattle(c))return [];
 const b=c.battle,a=b.p;
 const e=enemy??ENEMIES[b.squad?.[b.focus]?.id??b.id];
 const blocked=!!(a.fx.freeze||a.fx.stun);
 const stats=b.masterRules===2?actorMasterStats(b,a):{};
 function option(key,skill,condition=true){
  return {key,name:skill.name,mana:legacySkillManaCost(skill,stats,b.masterRules),
   ready:!blocked&&!a.fx.silence&&condition&&canUseSkill(a,skill,b.elapsed,b.masterRules,stats)&&!(skill.self&&a.fx[skill.fx]),
   cooldown:Math.max(0,(a.cd[skill.id]||0)-b.elapsed)};
 }
 const normals=skillList(c).map(id=>option('skill.'+id,{...SKILLS[id],id}));
 const arts=(b.daoCombat?.skills||[]).map(skill=>option('art.'+skill.id,skill,
  fitsCondition(skill.condition,b,e)&&(!skill.passive||b.daoCombat.hit)));
 return [{key:'basic',name:'Đánh thường',mana:0,cooldown:0,ready:!blocked},...normals,...arts,...manualMasterOptions(c,b)];
}

export function queueBattleAction(c,receipt,command){
 if(!canManualBattle(c)||c.battle.receipt!==receipt||!c.battle.manualControl)throw Error('Hãy bật điều khiển thủ công trong trận hiện tại.');
 if(!manualBattleOptions(c).find(option=>option.key===command)?.ready)throw Error('Kỹ năng chưa đủ linh lực, còn hồi chiêu hoặc chưa đủ điều kiện.');
 c.battle.manualCommand=command;
}
export function nextBattleEvent(b){return b.paused?Infinity:Math.min(b.nextP,b.nextE,b.nextPulse,BALANCE.timeout)}
export function refreshMasterBattleStats(c,at){const b=c.battle;if(!b||b.masterRules!==2||!c.master?.modifiers?.some(row=>row.expiry!==undefined))return;const s=stats(c,at,{includeTemporary:true});b.p.s=s;b.p.hp=c.hp=Math.min(b.p.hp,s.hp);b.p.mp=c.journey.mp=Math.min(b.p.mp,s.mana);}
export function battleSlice(c,ms,t){return c.battle.paused?ms:withMasterClock(c,t+Math.min(ms,Math.max(0,nextBattleEvent(c.battle)-c.battle.elapsed)),()=>battleSliceInternal(c,ms,t));}
function battleSliceInternal(c,ms,t){const b=c.battle;battleCharacters.set(b,c);refreshMasterBattleStats(c,t);const next=nextBattleEvent(b);const part=Math.min(ms,Math.max(0,next-b.elapsed));b.elapsed+=part;refreshMasterBattleStats(c,t+part);
 if(b.elapsed<next)return part;applyBattleCompanion(c,t+part);if(b.squad){squadSlice(c,b,t+part);return part}expire(b.p,b.elapsed);expire(b.e,b.elapsed);if(b.elapsed===b.nextPulse)withCombatRoot(c,b,{kind:'pulse',ordinal:b.nextPulse,actor:'field'},()=>{pulse(b.p,b);pulse(b.e,b);b.nextPulse+=BALANCE.pulse;if(b.masterRuntime){beginEffectRoot(b);masterSkillPulse(c,b,masterHooks)}});
 c.hp=b.p.hp;c.journey.mp=b.p.mp;
 if(b.p.hp&&b.e.hp&&b.nextP<=b.elapsed){decide(b,'p',c,t+part);if(!c.battle)return part;b.nextP+=actionDelay(b.masterRules>=2?masterActionSpeed(b,b.p):b.p.s.speed)}
 if(b.e.hp&&b.p.hp&&b.nextE<=b.elapsed){decide(b,'e',c,t+part);b.nextE+=actionDelay(b.e.s.speed)}
 phase(b,c);c.hp=b.p.hp;c.journey.mp=b.p.mp;if(!b.low&&c.hp<=b.p.s.hp*.25){b.low=true;log(c,'combat','Sinh mệnh dưới 25%.',t+part)}
 if(!b.p.hp||!b.e.hp||(b.elapsed>=BALANCE.timeout||b.turnRules&&b.actionCount>=300))finish(c,!b.p.hp?'loss':!b.e.hp?'win':'retreat',t+part);return part
}
function chooseQuality(b,e){const n=rng(b),boost=(boss(e)?1:e.rank==='elite'?0.3:0)+(actorMasterStats(b,b.p).rare_rate||0);return n<.003*(1+boost)?5:n<.02*(1+boost)?4:n<.07*(1+boost)?3:n<.21*(1+boost)?2:n<.5?1:0}
export function battleGearPool(enemy,kind,turnRules=true){
 return Object.values(GEAR).filter(g=>!g.ownerType&&g.stage<=Math.min(40,enemy.stage+2)&&
  (g.slot==='relic')===(kind==='relic')&&(turnRules||LEGACY_SLOTS.has(g.slot)));
}
function grant(c,b,t){
 const j=c.journey,e=ENEMIES[b.id],area=AREAS[b.areaId||e.area],reward=stoneRewardFactor(b);
 const out={stones:0,qi:'0',items:[],count:0,...(b.turnRules&&c.phamGioi?{quantities:{}}:{})};
 const plan=rewardDrawPlan(c,b,e,area),addedRarity={};
 let rare=false;
 function award(row,n,minimum=0,markRole=null){
  if(row.id==='gear'||row.id==='relic'){
   const pool=battleGearPool(e,row.id,!!b.turnRules);
   if(!pool.length){if(plan)award({...row,id:area.resource},n);return;}
   for(let i=0;i<n;i++){
    const park=bagEnabled(c)&&availableGear(c)<=0,base=pick(pool,b).id;
    const quality=plan?rollItemRarity(b,area,plan,()=>rng(b)):chooseQuality(b,e);
    const g=makeGear(c,base,Math.max(row.rarity||0,quality,minimum),markRole?BOSS_MARKS[markRole].name:e.name,t,b,{park});
    if(park)out.parked=(out.parked||0)+1;
    if(plan)addedRarity[g.rarity]=(addedRarity[g.rarity]||0)+1;
    if(g.rarity>=4)rare=true;
    if(markRole){
     g.bossMark={version:1,role:markRole,receipt:b.receipt};
     (j.bossMarkClaims??={})[markRole]=b.receipt;
    }
    out.items.push(GEAR[g.base].name+(markRole?' · '+BOSS_MARKS[markRole].name:''));out.count++;
    if(plan||c.phamGioi&&out.quantities){out.quantities??={};out.quantities[row.id]=(out.quantities[row.id]||0)+1;}
    if(!park&&b.farming&&g.rarity<=j.farm.salvage)dispose(c,[g.uid],'salvage',t);
    else if(!park&&b.farming&&g.rarity<=j.farm.sell)dispose(c,[g.uid],'sell',t);
   }
  }else if(GOODS[row.id]){
   const inBag=bagEnabled(c)?Math.min(n,plainStackRoom(c,row.id)):n;
   if(inBag>0)addStack(c,row.id,inBag,e.name,t);
   for(let waiting=n-inBag;waiting>0;){
    const count=Math.min(waiting,stackLimit(row.id));
    parkLoot(c,{kind:'stack',id:row.id,count,at:t,source:e.name});
    out.parked=(out.parked||0)+count;
    waiting-=count;
   }
   if(b.turnRules){out.quantities??={};out.quantities[row.id]=(out.quantities[row.id]||0)+n;}
   if(plan){const rarity=GOODS[row.id].rarity;addedRarity[rarity]=(addedRarity[rarity]||0)+n;}
   out.items.push(n+' '+GOODS[row.id].name);out.count+=n;
  }
 }
 for(const row of e.loot){
  if(row.condition&&row.condition!=='win'&&row.condition!==e.rank)continue;
  if(row.chance<1&&rng(b)>battleDropChance(c,b,row))continue;
  let n=row.min+Math.floor(rng(b)*(row.max-row.min+1));
  if(b.squad&&['stones','qi',area.resource].includes(row.id)){
   const factor=boss(e)?1+.07*Math.min(5,b.squad.length-1):b.squad.length**.65;
   n=Math.round(n*factor);
  }
  if(n<=0)continue;
  if(row.id==='stones')out.stones+=Math.max(1,Math.round(n*reward*(b.talent==='duyen'?1.25:1)*(1+masterBonus(c,'stone_gain'))));
  else if(row.id==='qi')out.qi=String(BigInt(out.qi)+addQi(c,BigInt(n)*1000n));
  else award(row,n);
 }
 if(plan){
  out.extraDraws=plan.min+Math.floor(rng(b)*(plan.max-plan.min+1));
  for(let i=0;i<out.extraDraws;i++){
   const row=plan.firstBoss&&i===0?{id:'gear',rarity:3}:chooseRewardRow(plan,()=>rng(b));
   if(row)award(row,1);
  }
  if(plan.pityEligible){
   if(!rare&&plan.misses+1>=PITY_LIMIT){
    award({id:'gear'},1,4);out.extraDraws++;out.pity='guaranteed';
   }else out.pity=rare?'rare':'progress';
   j.rareLootMisses=rare?0:plan.misses+1;
  }
  out.rarityCounts=addedRarity;
 }
 const markRole=b.monsterIdentity?.role;
 if(Object.hasOwn(BOSS_MARKS,markRole)&&!j.bossMarkClaims?.[markRole])
  award({id:'gear'},1,BOSS_MARKS[markRole].rarity,markRole);
 if(markRole==='world')j.lastWorldBossDay=localBossDay(t);
 c.stones=String(BigInt(c.stones)+BigInt(out.stones));
 j.earned=String(BigInt(j.earned)+BigInt(out.stones));
 j.rewardQi=String(BigInt(j.rewardQi)+BigInt(out.qi));
 return out;
}
export function stopFarm(c,reason,t){const f=c.journey.farm;if(!f.active)return;f.active=false;f.session.reason=reason;log(c,'combat','Dừng săn · '+reason+'.',t)}
function finish(c,result,t){const b=c.battle;if(!b?.model)return;if(b.simulation){b.simulationResult=result;c.hp=b.p.hp;c.journey.mp=b.p.mp;c.battle=null;return;}const j=c.journey,e=ENEMIES[b.id],area=AREAS[b.areaId||e.area],f=j.farm;let out={stones:0,qi:'0',count:0,items:[]};let lost=0n;
 if(b.receipt&&(j.lastFight?.receipt===b.receipt||b.masterRules&&j.receipts?.includes(b.receipt))){c.battle=null;return}
 if(result==='win'){if(b.masterRules)recordBattleVictory(c,b.squad?.length||1);c.wins++;j.visits[area.id]=(j.visits[area.id]||0)+1;out=grant(c,b,t);if(boss(e)){const first=!j.bosses[e.id];j.bosses[e.id]={wins:(j.bosses[e.id]?.wins||0)+1,next:t+BALANCE.bossCooldown};if(e.rank==='hidden')j.hidden[area.id]=false;
 if(first&&e.rank==='boss'){const area=Object.values(AREAS).find(a=>a.realm===AREAS[e.area].realm+1);if(area)log(c,'system','Đã mở đường đến '+area.name+'.',t)}}
 if(!boss(e)&&rng(b)<Math.min(.75,area.hiddenChance+masterBonus(c,'explore'))){j.hidden[area.id]=true;log(c,'boss','Phát hiện dấu vết Boss ẩn tại '+AREAS[e.area].name+'.',t)}
  battleDiscovery(c,b,e,t);
  if(boss(e)||c.wins%7===0){const found=discoverRecipe(c,boss(e)?'Boss':'Săn quái',c.seed+'/'+c.wins);if(found)log(c,'item','Tìm thấy công thức '+found+'.',t)}
 }else if(result==='loss'){lost=BigInt(Math.min(50,Math.ceil(e.stones*b.factor.loss)));if(lost>BigInt(c.stones))lost=BigInt(c.stones);c.stones=String(BigInt(c.stones)-lost)}
 const label={win:'Thắng',loss:'Thua',retreat:'Rút lui khỏi trận gặp'}[result];record(b,label+' '+e.name+'.');log(c,boss(e)?'boss':'combat',label+' '+e.name+(result==='win'?' · +'+out.stones+' linh thạch'+(out.items.length?', '+out.items.join(', '):''):lost?' · −'+lost+' linh thạch':'')+'.',t);
 for(const uid of Object.values(j.equipped)){const gear=j.gear.find(g=>g.uid===uid);if(gear?.condition)gear.condition.left=Math.max(0,gear.condition.left-1)}
 if(b.receipt&&result==='win'){
  const defeated=(b.squad||[{id:e.id,slot:0}]).filter(u=>!u.actor||!u.actor.hp);
  out.shares=defeated.map((u,i)=>({transaction:b.receipt+'/'+u.slot,id:u.id,stones:Math.floor(out.stones/defeated.length)+Number(i<out.stones%defeated.length)}));
 }
 if(b.masterRules&&b.receipt){j.receipts??=[];j.receipts.push(b.receipt);if(j.receipts.length>32)j.receipts.splice(0,j.receipts.length-32)}
 finishCompanionBattle(c,b,result,t);
 j.lastFight={...(b.monsterIdentity?{monsterIdentity:b.monsterIdentity}:{}),...(b.encounterProfile?{encounterProfile:b.encounterProfile}:{}),...(b.combatEvents?{combatEvents:b.combatEvents}:{}),...(b.metrics?{metrics:{...b.metrics}}:{}),...(b.consumed?{consumed:{...b.consumed}}:{}),...(b.damageSources?{damageSources:{...b.damageSources}}:{}),...(b.turnRules?{receipt:b.receipt,kills:b.squad?b.squad.filter(u=>!u.actor.hp).length:Number(result==='win'),enemies:b.squad?.map(u=>({id:u.id,slot:u.slot,defeated:!u.actor.hp}))||[{id:e.id,slot:0,defeated:result==='win'}],actions:b.actionCount||0,damageDealt:b.damageDealt||0,damageTaken:b.damageTaken||0}:{}),...(c.phamGioi||b.masterRules>=2?{pills:b.pills||0,turns:b.turns||0,hpRemaining:b.p.hp,hpMax:b.p.s.hp,endedMana:b.p.mp}:{}),...(b.areaId?{areaId:b.areaId}:{}),...(b.masterRules>=2?{rawDamageTaken:b.rawDamageTaken||0,areaId:area.id}:{}),id:e.id,result,elapsed:b.elapsed,lines:b.lines,loot:out,lost:String(lost),at:t};c.battle=null;normalizeVitals(c);
 finishProgressBattle(c,b,j.lastFight,t);
 reconcileStory(c,t);
 if(c.codex)syncCodex(c);
 if(result==='win'){trackMission(c,'wins',1,t);if(boss(e))trackMission(c,'boss',1,t)}
 if(b.farming){const s=f.session;
 if(f.policy){s.kills=(s.kills||0)+(j.lastFight.kills||0);s.bosses=(s.bosses||0)+Number(boss(e)&&result==='win');s.actions=(s.actions||0)+(b.actionCount||0);s.damage=(s.damage||0)+(b.damageDealt||0);s.bestStreak=Math.max(s.bestStreak||0,s.winStreak=result==='win'?(s.winStreak||0)+1:0);s.collected=(s.collected||0)+(out.quantities?.[f.policy.item]||0)}
 s.battles++;s.wins+=Number(result==='win');s.losses+=Number(result==='loss');s.retreats+=Number(result==='retreat');s.streak=result==='win'?0:s.streak+1;s.stones=String(BigInt(s.stones)+BigInt(out.stones));s.qi=String(BigInt(s.qi)+BigInt(out.qi));s.drops+=out.count;s.spent=String(BigInt(s.spent)+lost);f.wait=BALANCE.delay;
 if(s.battles>=f.max)stopFarm(c,'Đủ số trận đã đặt',t);else if(s.streak>=f.losses)stopFarm(c,'Đạt giới hạn thua hoặc rút lui liên tiếp',t);else if(haltHunt(c))stopFarm(c,haltHunt(c),t)}
 if(!hasBattleLootRoom(c)){const reason=bagEnabled(c)?'Kho chờ thiếu chỗ cho toàn bộ thưởng trận tiếp theo':'Túi trang bị đầy';log(c,'item',reason+'. Chiến lợi phẩm cuối trận đã được giữ lại.',t);stopFarm(c,reason,t)}
 settleTower(c,t);
 recordHuntJournal(c,b,j.lastFight);
 recordBattleResult(c);
 settleChallenges(c,t);
 if(b.companionAfterBattle){settleCompanionSelection(c,b,t);normalizeVitals(c);}
}
export function retreat(c,t){if(!c.battle)return;stopFarm(c,'Chủ động rút lui',t);if(!c.battle.model){log(c,'combat','Rút lui khỏi trận Khởi Nguyên.',t);c.battle=null}else finish(c,'retreat',t)}
export function startFarm(c,t){const j=c.journey,f=j.farm;if(c.trades?.mine||c.trades?.queue.some(z=>z.mode==='active'&&['QUEUED','RUNNING'].includes(z.status))||c.dao?.study||f.active||c.battle||!hasBattleLootRoom(c))throw Error('Chưa thể bắt đầu phiên săn.');f.active=true;f.wait=0;f.session=session();log(c,'combat','Bắt đầu săn liên tục tại '+AREAS[j.area].name+'.',t)}
export function farmEncounter(c,t){const j=c.journey,f=j.farm;if(!hasBattleLootRoom(c)){stopFarm(c,bagEnabled(c)?'Kho chờ thiếu chỗ bảo đảm phần thưởng':'Túi trang bị đầy',t);return}
 if(f.needPills&&(!(c.inventory.hpPill>(f.policy?.reserve||0))||j.locked.hpPill)){stopFarm(c,'Hết Hồi Xuân Đan khả dụng',t);return}
 const policy=f.policy,reason=haltHunt(c);if(reason){stopFarm(c,reason,t);return}
 const s=stats(c);if(policy&&(c.hp<s.hp*policy.minHp/100||j.mp<s.mana*policy.minMp/100)){
 if(!f.rest){stopFarm(c,'Chưa đủ HP/MP dự trữ',t);return}
 f.wait=1000*Math.max(1,Math.ceil(Math.max(s.hp*policy.minHp/100-c.hp,s.mana*policy.minMp/100-j.mp)));return}
 if(c.hp<s.hp*BALANCE.lowHP){if(!f.rest){stopFarm(c,'Sinh mệnh quá thấp',t);return}f.wait=Math.max(1000,Math.ceil(s.hp*.4-c.hp)*1350);return}
 const a=AREAS[j.area];
 if(policy){
  const ids=[...a.enemies,a.boss,...(j.hidden[a.id]?[a.hidden]:[])];
  const pool=ids.map(id=>ENEMIES[id]).filter(e=>!gate(c,e,t));
  const choice=pickHunt(c,s,a,pool,policy,id=>foeStats(c,id),()=>rng(c));
  if(!choice){stopFarm(c,'Không có đối thủ đạt điều kiện và ngưỡng thắng ước tính',t);return}
  startBattle(c,choice.id,t,true,policy.size);return
 }
 const group=a.enemies.map(id=>ENEMIES[id]).filter(e=>!gate(c,e,t)&&!boss(e));const special=rng(c)<a.eliteChance;
 const eligible=group.filter(e=>special?e.rank!=='normal':e.rank==='normal');const pool=eligible.length?eligible:group;if(!pool.length){stopFarm(c,'Chưa có mục tiêu phù hợp',t);return}startBattle(c,pick(pool,c).id,t,true)
}

import {settleChallenges} from './pham-gioi/challenges.js';
