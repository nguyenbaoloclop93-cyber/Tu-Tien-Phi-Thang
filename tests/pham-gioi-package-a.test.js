import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {stats} from '../dist/game/stats.js';
import {GOODS,GEAR,EQUIP_SLOTS} from '../dist/game/items.js';
import {makeGear,equip,enhance,enhanceQuick,refineGear,refineQuick,temperGear,socketGem,upgradeSocketGem,unsocketGem,fuseGear,dispose} from '../dist/game/equipment.js';
import {recordCultivationSlice,cultivationCriticalStatistics,validCultivationRecords} from '../dist/game/pham-gioi/cultivation-records.js';
import {configureGearDropFilter,gearDropFilterView,equipmentInvestmentHistory,equipmentCertificateView,claimEquipmentCertificate,validEquipmentRecords,runGearGoal} from '../dist/game/pham-gioi/equipment.js';
import {forecastBreakthrough,cultivationInvestmentFrontier,cultivationStopPlan} from '../dist/game/pham-gioi/cultivation.js';
import {startWorkflow,workflowSnapshot} from '../dist/game/pham-gioi/workflows.js';
import {renderPackageA,packageAControls} from '../dist/ui/pham-gioi-package-a.js';
import {MAX_QI} from '../dist/game/qi-ledger.js';

const T=1740000000000;
function make(){return createCharacter({name:'QA gói A',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'package-a'},T);}
function funded(){const c=make();c.stones='9999999';for(const id of Object.keys(GOODS))c.inventory[id]=10000;c.phamGioi={version:1};return c;}
function readonly(c,fn){const old=structuredClone(c),r=fn();assert.deepEqual(c,old);return r;}
function refusal(c,fn){return readonly(c,()=>assert.throws(fn));}
function detail(start,ms,critical=true,rate=100n,{carryBefore=0,carryAfter=0}={}){
 const first=Math.floor(start/1000),last=Math.floor((start+ms-1)/1000);
 return {baseNumerator:String(rate*BigInt(ms)*100n),bonusNumerator:String(rate*BigInt(ms)*(critical?50n:0n)),carryBefore,carryAfter,
  rolls:{firstSecond:first,lastSecond:last,count:last-first+1,critical:critical?last-first+1:0,firstCritical:critical,lastCritical:critical,realm:1}};
}

test('package A independent cultivation rolls and bonus numerators survive arbitrary subdivisions',()=>{
 const a=funded(),b=structuredClone(a);
 recordCultivationSlice(a,{ms:3000,criticalMs:3000,gainedQi:'450',now:T+3000,detail:detail(T,3000)});
 for(let i=0;i<30;i++)recordCultivationSlice(b,{ms:100,criticalMs:100,gainedQi:'15',now:T+(i+1)*100,detail:detail(T+i*100,100)});
 assert.deepEqual(a.phamGioi.cultivation,b.phamGioi.cultivation);
 const s=readonly(a,()=>cultivationCriticalStatistics(a));assert.equal(s.rolls,3);assert.equal(s.criticalRolls,3);assert.equal(s.bonusQi,'150');assert.equal(s.clippedQi,'0');
 readSave(a);
});

test('package A cap losses separate generated critical bonus from actual credited Qi',()=>{
 const c=funded();recordCultivationSlice(c,{ms:1000,criticalMs:1000,gainedQi:'10',now:T+1000,detail:detail(T,1000)});
 const v=cultivationCriticalStatistics(c);assert.equal(v.baseQi,'100');assert.equal(v.bonusQi,'50');assert.equal(v.clippedQi,'140');assert.equal(c.phamGioi.cultivation.gainedQi,'10');
 const bad=structuredClone(c.phamGioi.cultivation);bad.detail.criticalRolls=2;assert.equal(validCultivationRecords(bad),false);
});

test('package A engine cultivation detail is identical across a large advance and 100ms ticks',()=>{
 const a=funded();a.training=true;const b=structuredClone(a);
 advance(a,T+30000,false);for(let n=1;n<=300;n++)advance(b,T+n*100,false);
 assert.deepEqual(a.phamGioi.cultivation,b.phamGioi.cultivation);assert.equal(cultivationCriticalStatistics(a).rolls,30);assert.equal(a.qi,b.qi);assert.equal(a.carry,b.carry);assert.equal(a.rng,b.rng);
});

test('package A engine detailed recording changes neither cultivation earnings nor next RNG',()=>{
 const a=make(),b=structuredClone(a);a.training=b.training=true;b.phamGioi={version:1};advance(a,T+60000,false);advance(b,T+60000,false);
 assert.equal(a.qi,b.qi);assert.equal(a.carry,b.carry);assert.equal(a.rng,b.rng);assert.equal(a.stones,b.stones);assert(cultivationCriticalStatistics(b).available);
});

test('package A engine cap clipping retains exact raw loss without reducing an over-cap legacy balance',()=>{
 const a=funded();a.training=true;a.qi=String(MAX_QI-1n);advance(a,T+30000,false);const s=cultivationCriticalStatistics(a);
 assert.equal(a.qi,String(MAX_QI));assert.equal(a.phamGioi.cultivation.gainedQi,'1');assert(BigInt(s.numerators.clipped)>0n);
 const b=funded();b.training=true;b.qi=String(MAX_QI+50n);b.carry=300;advance(b,T+10000,false);assert.equal(b.qi,String(MAX_QI+50n));assert.equal(b.carry,300);assert.equal(b.phamGioi.cultivation.gainedQi,'0');
});

test('package A same-second contradictory critical results and malformed details are rejected',()=>{
 const c=funded();recordCultivationSlice(c,{ms:500,criticalMs:500,gainedQi:'75',now:T+500,detail:detail(T,500)});
 refusal(c,()=>recordCultivationSlice(c,{ms:500,criticalMs:0,gainedQi:'50',now:T+1000,detail:detail(T+500,500,false)}));
 const bad=detail(T+1000,1000);bad.rolls.count=20;
 refusal(c,()=>recordCultivationSlice(c,{ms:1000,criticalMs:1000,gainedQi:'150',now:T+2000,detail:bad}));
});

test('package A legacy gear actions record exact paid costs including failed and quick attempts',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',0,'QA',T),before=BigInt(c.stones),stock=c.inventory.mat01;
 enhance(c,g.uid,0,T);enhanceQuick(c,g.uid,3,T+1);refineGear(c,g.uid,T+2);refineQuick(c,g.uid,2,T+3);temperGear(c,g.uid,null,T+4);
 socketGem(c,g.uid,0,'ruby',1,T+5);upgradeSocketGem(c,g.uid,0,T+6);unsocketGem(c,g.uid,0,T+7);
 const audit=readonly(c,()=>equipmentInvestmentHistory(c));assert.equal(audit.history.length,8);assert.equal(BigInt(audit.allTime.spent),before-BigInt(c.stones));
 assert.equal(audit.allTime.materials.mat01,stock-c.inventory.mat01);assert(audit.allTime.attempts>=audit.history.length);assert(validEquipmentRecords(c.phamGioi.equipment));readSave(c);
});

test('package A fusion records only new investment and links inherited source gear',()=>{
 const c=funded(),gears=Array.from({length:3},()=>makeGear(c,'kiemTruc',0,'QA',T));
 enhance(c,gears[1].uid,0,T);const before=equipmentInvestmentHistory(c).allTime.spent,stones=BigInt(c.stones);
 fuseGear(c,gears[0].uid,gears.slice(1).map(g=>g.uid),T+1);
 const h=equipmentInvestmentHistory(c);assert.equal(h.history[0].kind,'fuse');assert.equal(h.history[0].related.length,2);
 assert.equal(BigInt(h.allTime.spent)-BigInt(before),stones-BigInt(c.stones));assert.equal(gears[0].plus,1);readSave(c);
});

test('package A bounded audit retains lifetime costs and sale proceeds after eviction',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',0,'QA',T);
 for(let i=0;i<125;i++)temperGear(c,g.uid,null,T+i);
 const paid=equipmentInvestmentHistory(c).allTime.spent;
 const received=dispose(c,[g.uid],'sell',T+126);const h=equipmentInvestmentHistory(c);
 assert.equal(h.history.length,120);assert.equal(h.allTime.spent,paid);assert.equal(h.allTime.earned,String(received));assert.equal(h.history[0].kind,'sell');
 assert.equal(h.history[0].to.absent,true);readSave(c);
});

test('package A untracked legacy gear keeps its original state while a new goal enables detailed audit',()=>{
 const c=make();c.stones='1000';c.inventory.mat01=100;const g=makeGear(c,'kiemTruc',0,'QA',T);
 enhance(c,g.uid,0,T);assert.equal(c.phamGioi,undefined);
 runGearGoal(c,g.uid,{target:2,maxAttempts:10},T+1);assert(equipmentInvestmentHistory(c).available);readSave(c);
});

test('package A gear filter marks only new qualifying improvements without altering RNG, drops or inventory',()=>{
 const a=funded(),b=structuredClone(a);
 configureGearDropFilter(a,{enabled:true,minRarity:1,stat:'atk',minimumGain:0,betterOnly:true,mark:'favorite'});
 const x=makeGear(a,'kiemTruc',2,'Thanh Lang',T),y=makeGear(b,'kiemTruc',2,'Thanh Lang',T);
 assert.deepEqual(x,y);assert.equal(a.rng,b.rng);assert.equal(a.journey.bagStars[x.uid],true);assert.equal(gearDropFilterView(a).marked,1);
 assert.equal(a.stones,b.stones);assert.deepEqual(a.inventory,b.inventory);equip(a,x.uid);
 const weaker=makeGear(a,'kiemTruc',1,'Thanh Lang',T);assert(!a.journey.bagStars[weaker.uid]);
 refusal(a,()=>dispose(a,[x.uid],'sell',T));readSave(a);
});

test('package A gear filter configuration rejects invalid stat/prototype values atomically',()=>{
 const c=make();refusal(c,()=>configureGearDropFilter(c,{enabled:true,stat:'__proto__'}));
 refusal(c,()=>configureGearDropFilter(c,{enabled:true,minimumGain:-1}));
 readonly(c,()=>gearDropFilterView(c));assert.equal(c.phamGioi,undefined);
});

test('package A perfect certificate requires all exact canonical caps and never awards currency',()=>{
 const c=funded();c.stage=40;c.realmLevel=60;
 for(const slot of Object.keys(EQUIP_SLOTS)){const base=Object.values(GEAR).find(g=>g.slot===slot),g=makeGear(c,base.id,0,'QA',T);g.plus=50;g.refine=25;g.gems=Array.from({length:3},()=>({id:'ruby',tier:5}));equip(c,g.uid,false,slot);}
 const g=c.journey.gear[0];g.gems[0].tier=4;refusal(c,()=>claimEquipmentCertificate(c,T));g.gems[0].tier=5;
 const before={stones:c.stones,qi:c.qi,inventory:structuredClone(c.inventory),stats:stats(c)};claimEquipmentCertificate(c,T+1);
 assert(equipmentCertificateView(c).claimed);assert.deepEqual({stones:c.stones,qi:c.qi,inventory:c.inventory,stats:stats(c)},before);
 refusal(c,()=>claimEquipmentCertificate(c,T+2));readSave(c);
});

test('package A breakthrough supplies use current store prices and leave unknown income ETA explicit',()=>{
 const c=make();c.inventory.herb=0;c.stones='0';const f=readonly(c,()=>forecastBreakthrough(c));
 assert.equal(f.rows[0].method,'purchase');assert.equal(f.rows[0].missing,1);assert(BigInt(f.fundingMissing)>0n);assert.equal(f.expectedReadySeconds,null);assert.equal(f.stoneSeconds,null);
 c.stones='100';const ready=forecastBreakthrough(c);assert.equal(ready.fundingMissing,'0');assert.equal(ready.expectedReadySeconds,'0');assert.equal(ready.rows[0].held,0);
});

test('package A measured income forecast refuses tiny or negative samples instead of inventing a farming rate',()=>{
 const c=make();c.inventory.herb=0;c.stones='0';c.phamGioi={version:1,combat:{enemies:{wolf:{battles:4,wins:4,elapsed:4000,stonesEarned:'20',stonesLost:'0',consumableReferenceValue:'0'}}}};
 assert.equal(forecastBreakthrough(c).stoneSeconds,null);c.phamGioi.combat.enemies.wolf.battles=5;c.phamGioi.combat.enemies.wolf.wins=5;
 assert(forecastBreakthrough(c).stoneSeconds>0);c.phamGioi.combat.enemies.wolf.consumableReferenceValue='100';assert.equal(forecastBreakthrough(c).stoneSeconds,null);
});

test('package A investment frontier is readonly, retains material vectors and obeys actual rate caps',()=>{
 const c=funded(),front=readonly(c,()=>cultivationInvestmentFrontier(c));assert(front.rows.some(x=>x.id==='cave:tuLinhTran'));assert(front.rows.some(x=>x.id==='domicile:meditation'));
 for(const row of front.rows){assert(row.after>=row.before||row.gain===0);assert.equal(typeof row.stones,'string');assert.equal(typeof row.items,'object');}
 c.systems.cave.chambers.tuLinhTran=10;c.optimization.domicile.levels.meditation=0;
 const capped=cultivationInvestmentFrontier(c).rows.find(x=>x.id==='domicile:meditation');assert.equal(capped.gain,0);assert.equal(capped.extraQiPerHour,'0');
});

test('package A funding simulation never grants wealth-based eligibility to an unfunded player',()=>{
 const c=make();c.stones='0';const front=readonly(c,()=>cultivationInvestmentFrontier(c));assert(!front.rows.some(x=>x.id==='systems:titleClaim:vanThach'));
});

test('package A cultivation stop plan follows a real dependent action and preserves surplus Qi',()=>{
 const c=funded();c.training=true;c.qi='1000000';const qi=c.qi;
 const plan=cultivationStopPlan(c,{target:'1000',next:'supplies',item:'hpPill',nextTarget:3});assert.deepEqual(plan.steps[1].after,['save-qi']);
 startWorkflow(c,plan,T);advance(c,T+5000,false);assert.equal(c.training,false);assert(BigInt(c.qi)>=BigInt(qi));assert.equal(workflowSnapshot(c).active.steps[0].status,'done');readSave(c);
 refusal(c,()=>cultivationStopPlan(c,{target:'1',next:'boss'}));refusal(c,()=>cultivationStopPlan(c,{target:'1',next:'equipment',nextTarget:51}));
});

test('package A views expose actionable controls and safely render names without mutating saves',()=>{
 const c=funded();const html=readonly(c,()=>renderPackageA(c,{pgTab:'training'}));assert(html.includes('pga-stop'));assert(html.includes('pga:investments'));
 const gear=readonly(c,()=>renderPackageA(c,{pgTab:'equipment'}));assert(gear.includes('pga-filter'));assert(gear.includes('Tam Thập Bảo Khí Viên Mãn'));
 assert.equal(renderPackageA(c,{pgTab:'companions'}),'');assert.deepEqual(packageAControls({get:()=>c}).formIds,['pga-filter','pga-stop']);
});
