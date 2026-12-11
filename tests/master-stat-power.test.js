import {performCompanion,petStats} from '../dist/game/companions.js';
import {makeGear} from '../dist/game/equipment.js';
import {ownerGearCommand} from '../dist/game/site-master/owner-equipment.js';
import {seedCompanionDevelopment} from '../dist/game/site-master/companion-development.js';
import {quickCandidates,previewMasterAction} from '../dist/game/site-master/actions.js';
import {GOODS} from '../dist/game/items.js';
import {activePowerGearIds} from '../dist/game/site-master/power.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {STAT_CATALOG} from '../dist/game/site-master/stat-catalog.js';
import {aggregateStatRows,validateModifierRows,validateDerivedGraph,masterBonus,setMasterClock,clearMasterClock,nextMasterModifierBoundary,applyOwnerStats} from '../dist/game/site-master/stat-runtime.js';
import {masterDamageProfile,masterEffectProfile,masterHeal,masterPulse,masterActionSpeed,masterDeath} from '../dist/game/site-master/combat-stats.js';
import {powerReport,powerDelta,combatFingerprint,clearPowerCache,powerCalibration} from '../dist/game/site-master/power.js';
import {perform,offer} from '../dist/game/dao-play.js';
import {validDao} from '../dist/game/validate-dao.js';
import {MASTER_MERIDIAN_EFFECTS,validMasterTraits} from '../dist/game/site-master/trait-sources.js';
import {readSave} from '../dist/game/storage.js';
const T=1796876400233;
const make=()=>createCharacter({name:'QA thuộc tính',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'master-stat-power'},T);
const row=(statId,value,extra={})=>({sourceId:'test:'+statId,targetId:'character',statId,value,operation:'add',scope:'permanent',origin:'master',...extra});
const ledger=(c,rows)=>c.master={version:2,modifiers:rows,revision:0};
test('all 300 records have bounded ledger arithmetic, alias deduplication, safe expiry and DAG validation',()=>{
 assert.equal(STAT_CATALOG.length,300);const all=STAT_CATALOG.map(s=>row(s.id,s.unit==='điểm'?10:.1));assert(validateModifierRows(all,{allowTemporary:true}));const out=aggregateStatRows({},all);assert.equal(Object.keys(out.values).length,300);assert(Object.values(out.values).every(Number.isFinite));
 assert.equal(aggregateStatRows({atk:100},[row('atk',10),row('atk',10),row('atk',2000,{sourceId:'percent',operation:'multiplyBps'})]).values.atk,132);
 assert.throws(()=>aggregateStatRows({},[row('atk',1),row('atk',2)]));assert(validateDerivedGraph());assert.equal(validateDerivedGraph([{id:'hp',depends:['def']},{id:'def',depends:['hp']}]),false);
 const c=make();ledger(c,[row('physical_atk',.2,{expiry:T+2500}),row('atk',20,{scope:'combat'})]);assert.equal(nextMasterModifierBoundary(c,T),2500);setMasterClock(c,T+2500);assert.equal(masterBonus(c,'physical_atk'),0);assert.equal(masterBonus(c,'atk'),0);assert.equal(masterBonus(c,'atk','character',{includeTemporary:true}),20);clearMasterClock(c);
});
function actors(){const s={hp:1000,mana:100,atk:100,def:50,speed:10,crit:.1,critDamage:1.6,accuracy:.94,dodge:.1,pierce:.05,resist:.1,leech:0,regen:0,masterStats:{}},a={s:structuredClone(s),hp:400,mp:20,fx:{},element:'kim',resources:{stamina:35,mind:5,blood:5,earth:5,bond:5}},d={s:structuredClone(s),hp:100,mp:10,fx:{},element:'moc',resources:{stamina:35,mind:5,blood:5,earth:5,bond:5}},b={p:a,e:d,turns:5,elapsed:12000,daoCombat:{path:'sword'},pet:{hp:200},puppet:{hp:200},artifact:{},formation:{},masterRuntime:{owners:{pet:{actor:{...structuredClone(a),hp:100}}},auras:[],charge:0,stamina:35,revived:false}};return {a,d,b};}
function outputs(id,value){const {a,d,b}=actors();a.s.masterStats[id]=value;d.s.masterStats[id]=value;const results=[];
 for(const type of ['physical','magic','soul'])for(const path of ['sword','body','spell','soul','demon','array','chaos'])for(const category of ['active','trigger','ultimate','link','domain'])for(const element of ['kim','moc','thuy','hoa','tho','loi','phong','bang','quang','amDark','yin','yang','space','chaos','poison'])results.push(masterDamageProfile(b,a,d,{damageType:type,path,category,element},{boss:true,attackerBoss:true,targetCount:category==='domain'?4:1,kind:category==='trigger'?'counter':category==='active'?'combo':'followup',friendly:true}));
 for(const status of ['burn','poison','freeze','stun','weak','break','silence','root','shield','regen','power','guard'])results.push(masterEffectProfile(b,a,d,status,100,1000));
 for(const path of ['sword','spell']){b.daoCombat.path=path;results.push(masterActionSpeed(b,a));}results.push(masterHeal(b,a,d,100));results.push(d.hp,b.masterRuntime.owners.pet.actor.hp);masterPulse(b,a);results.push(a.mp,a.resources,b.masterRuntime.charge);b.masterRuntime.charge=200;masterPulse(b,a);results.push(b.masterRuntime.charge);d.hp=0;results.push(masterDeath(b,d,a),d.hp,a.hp,a.mp);return JSON.stringify(results);}
test('typed damage, schools, 15 element pairs, 8 status pairs, resource regen and support effects alter consumed outputs',()=>{
 const dynamic=STAT_CATALOG.filter(s=>s.ordinal>=255).map(s=>s.id),core=['soul_power','physical_atk','magic_atk','soul_atk','magic_pierce','soul_pierce','final_damage','combo_damage','counter_damage','followup_damage','aoe_damage','single_damage','boss_damage','dot_damage','execute_damage','physical_def','magic_def','soul_def','block','block_strength','crit_resist','crit_reduction','physical_reduction','magic_reduction','soul_reduction','pierce_resist','magic_pierce_resist','soul_pierce_resist','boss_reduction','dot_reduction','execute_resist','mana_regen','physical_leech','magic_leech','kill_heal','kill_mana','heal_power','heal_received','shield_power','shield_duration','hit_heal','revive_hp','cast_speed','active_power','passive_power','ultimate_power','buff_power','buff_duration','debuff_power','debuff_duration','link_power','team_support','team_guard','team_link','interrupt_resist','sword_qi','sword_intent','sword_momentum','sword_heart','sword_domain','sword_speed','sword_pressure','sword_skill','sword_pierce','sword_resist','body_aura','body_guard','heavy_hit','stamina_regen','heavy_resist','body_resist','spell_power','spell_pressure','spell_domain','spell_seal','spell_speed','spell_amp','spell_stability','blood_power','blood_link','blood_pressure','blood_resist','blood_burst','blood_duration','blood_regen','soul_pressure','soul_domain','soul_shield','soul_wound','soul_resist','mind_regen','mind_stability','space_power','space_dodge','space_pierce','space_lock','space_lock_resist','space_stability','space_amp','earth_power','world_link','world_guard','earth_regen','world_pressure','world_resist','will_power','rage_max','resolve','killing_intent','rage_regen','will_burst','will_duration','will_link','vanguard','rear_support','guardian','formation_link','heal_share','formation_stability','reinforce','bond_link','bond_guard','bond_regen','bond_duration','bond_resist'];
 const unchanged=[];for(const id of [...core,...dynamic])if(outputs(id,0)===outputs(id,STAT_CATALOG.find(s=>s.id===id).unit==='điểm'?50:.2))unchanged.push(id);assert.deepEqual(unchanged,[]);
});
test('physical attack/defense percentages use multipliers and same-target sums cap before resolution',()=>{const {a,d,b}=actors();a.s.masterStats={physical_atk:.2,soul_power:.3,soul_atk:.3};d.s.masterStats={physical_def:.2};const p=masterDamageProfile(b,a,d,{damageType:'physical'},{targetCount:1});assert.equal(p.atk,0);assert.equal(p.damage,.2);assert.equal(p.def,10);const soul=masterDamageProfile(b,a,d,{damageType:'soul'});assert.equal(soul.damage,.6);});
test('LC uses deterministic bounded real scenarios, whole-state delta, cache invalidation and excludes economy directly',()=>{
 const c=make();ledger(c,[]);const original=structuredClone(c);clearPowerCache();const a=powerReport(c);assert.deepEqual(c,original);assert(a.score>0);assert.equal(a.scenarios.length,4);assert(a.scenarios.every(s=>s.elapsedMs<=60000&&s.steps<=2400));assert.deepEqual(powerReport(c),a);assert.equal(powerCalibration(0).legacyReference,a.calibration.legacyReference);
 const rich=structuredClone(c);rich.master.modifiers.push(row('stone_gain',.3),row('pill_success',.3),row('root_affinity',.3));assert.equal(powerReport(rich).score,a.score);assert.equal(combatFingerprint(c),combatFingerprint(rich));
 const strong=structuredClone(c);strong.master.modifiers.push(row('atk',100));const delta=powerDelta(c,strong);assert(delta.delta>0);assert.equal(delta.delta,delta.after.score-delta.before.score);
 const timed=structuredClone(c);timed.master.modifiers.push(row('atk',100,{expiry:T+10000}));const key=combatFingerprint(timed);setMasterClock(timed,T+10000);assert.notEqual(combatFingerprint(timed),key);assert.equal(powerReport(timed).score,a.score);clearMasterClock(timed);
 const temp=structuredClone(c);temp.master.modifiers.push(row('atk',100,{scope:'combat'}));assert.equal(powerReport(temp).score,a.score);assert(powerReport(temp,{includeTemporary:true}).score>a.score);
});
test('20 meridian sources respect prereqs/reserves; physique advancement grants real XP and persists',()=>{
 const c=make();c.stage=37;c.realmLevel=migratedLevel(c.stage);c.stones='100000';c.dao.insight=1000;for(const id of ['meridianPill','channelStone','bodyEssence','lotusSeed','marrowPill','rootEssence','elementCrystal','rootPill'])c.inventory[id]=1000;
 assert.equal(Object.keys(MASTER_MERIDIAN_EFFECTS).length,20);assert(offer(c,'channel','main_largeIntestine').condition);const quote=offer(c,'channel','main_lung');for(const id of Object.keys(quote.items))c.inventory[id]=1000;
 perform(c,'channel','main_lung','',T);assert(c.dao.masterTraits);assert(masterBonus(c,'physique')>0);const old=structuredClone(c);c.journey.locked[Object.keys(quote.items)[0]]=true;assert.throws(()=>perform(c,'channel','main_largeIntestine','',T));assert.equal(c.stones,old.stones);c.journey.locked={};
 ledger(c,[row('blood_awaken',.3)]);c.rng=0;assert(perform(c,'physique','pham','',T));assert.equal(c.dao.masterTraits.bodyXp.pham,130);assert(validMasterTraits(c));assert(validDao(c));assert.deepEqual(readSave(c).dao.masterTraits,c.dao.masterTraits);
});

test('active owner equipment remains in LC simulation and upgrade previews; inactive/profession gear stays out',()=>{
 const c=make();c.stage=40;c.realmLevel=60;c.stones='1000000';for(const id of Object.keys(GOODS))c.inventory[id]=10000;
 performCompanion(c,'petUnlock','bt_ex_10',T);c.companions.pets.bt_ex_10.realm=9;seedCompanionDevelopment(c,'pet','bt_ex_10');
 const before=powerReport(c),petBefore=petStats(c,'bt_ex_10').atk,g=makeGear(c,'v31.gear.beast.claw.10',0,'QA',T);g.plus=40;
 ownerGearCommand(c,{op:'equip',owner:'pet/bt_ex_10',uid:g.uid,slot:'claw'},'qa/equip',0,T);
 const after=powerReport(c);assert(petStats(c,'bt_ex_10').atk>petBefore);assert(after.score>before.score);assert.notEqual(after.fingerprint,before.fingerprint);assert(activePowerGearIds(c).has(g.uid));
 const current=structuredClone(c),gear=current.journey.gear.find(x=>x.uid===g.uid);gear.plus=0;
 const candidate=quickCandidates(current,'companions').find(x=>x.actionId==='owner.upgrade'&&x.targetId===g.uid&&x.request.type==='enhance');assert(candidate);
 const preview=previewMasterAction(current,candidate,{mode:'quick',budget:'1000000'});assert(preview.deltaPower>0,JSON.stringify(preview));
 const fp=combatFingerprint(c),spare=makeGear(c,'v31.gear.beast.fang.10',0,'QA',T);spare.plus=40;assert.equal(combatFingerprint(c),fp);assert.equal(powerReport(c).score,after.score);
});
