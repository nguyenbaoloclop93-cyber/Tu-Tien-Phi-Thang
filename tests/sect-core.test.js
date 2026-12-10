import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {validTrades} from '../dist/game/trades/validate.js';
import {SECTS,SECT_RANKS,TASKS,SHOP,BUILDINGS,ROLES,ASSIGNMENTS,LIMITS,newSect,validSect,sectOffer,sectViewModel,performSectAction} from '../dist/game/sect/index.js';
const T=1800000000000,DAY=86400000;
let serial=0;
function character(stage=13){
 const c=createCharacter({name:'Tông môn mô phỏng',avatar:'son',gender:'Nam',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'sect-synthetic'},T);
 c.id='sect-synthetic';c.stage=stage;c.realmLevel=stage?1+((stage-1)%4)*10:0;c.training=false;c.stones='100000';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 Object.assign(c.inventory,{herb04_hoi_xuan:1000,herb04_tu_linh:1000,ore04_dong:1000,ore04_thiet:1000,mat01:1000});return c;
}
function act(c,command,args={},now=c.lastAt,extra={}){return performSectAction(c,command,args,{now,expectedRevision:c.sect?.revision||0,requestId:'sect-test-'+(++serial),...extra})}
function joined(stage=13,id='thanhvan'){const c=character(stage);act(c,'join',{sectId:id});return c}
function founder(stage=29){const c=character(stage);act(c,'found',{name:'Thanh Tâm Tông'});return c}
function unchangedFailure(c,fn,pattern){const before=structuredClone(c);assert.throws(fn,pattern);assert.deepEqual(c,before)}
function points(c,n){const m=c.sect.memberships[c.sect.activeId];m.contribution=n;m.merit=n}
test('sect views and quotes are pure for legacy save8 and do not consume game RNG',()=>{
 const c=character(),before=structuredClone(c);
 assert(validSect(c));assert.equal(sectViewModel(c).revision,0);assert(sectOffer(c,'join',{sectId:'thanhvan'}).available);
 assert.deepEqual(c,before);assert.equal(c.sect,undefined);assert.equal(readSave(c).saveVersion,8);
});
test('sect returned snapshots cannot mutate the character or catalog',()=>{
 const c=joined(),before=structuredClone(c),v=sectViewModel(c);
 v.member.contribution=100000;v.daily.tasksClaimed.push('hunt');v.sectOptions[0].name='changed';v.shop[0].offer.cost.contribution=0;
 assert.deepEqual(c,before);assert.equal(SECTS.thanhvan.name,'Thanh Vân Kiếm Tông');
});
test('sect join is stage gated and only one active affiliation is allowed',()=>{
 const c=character(1);unchangedFailure(c,()=>act(c,'join',{sectId:'thanhvan'}));
 c.stage=5;c.realmLevel=1;act(c,'join',{sectId:'thanhvan'});assert.equal(c.sect.activeId,'thanhvan');
 unchangedFailure(c,()=>act(c,'join',{sectId:'linhduoc'}));assert.equal(c.sect.memberships.thanhvan.rank,0);
});
test('sect command rejects unknown IDs, argument injection and wrong scalar types without mutation',()=>{
 const c=joined();
 for(const [op,args] of [['join',{sectId:'__proto__'}],['donate',{itemId:'__proto__',quantity:2}],['buy',{offerId:'constructor',quantity:1}],['donate',{itemId:'mat01',quantity:2,extra:true}],['acceptTask',{taskId:'bad'}],['buy',{offerId:'healing',quantity:'1'}],['missing',{}]])unchangedFailure(c,()=>act(c,op,args));
});
test('sect commands require matching revision and request ID',()=>{
 const c=character();unchangedFailure(c,()=>performSectAction(c,'join',{sectId:'thanhvan'},{requestId:'missing-rev'}));
 unchangedFailure(c,()=>performSectAction(c,'join',{sectId:'thanhvan'},{expectedRevision:0}));
 act(c,'join',{sectId:'thanhvan'});unchangedFailure(c,()=>act(c,'stipend',{},T,{expectedRevision:0}));
});
test('sect duplicate command returns idempotently after JSON round-trip',()=>{
 const c=joined(),requestId='one-stipend';const r=act(c,'stipend',{},T,{requestId}),saved=JSON.parse(JSON.stringify(c)),before=structuredClone(saved);
 assert.equal(r.duplicate,false);const repeat=performSectAction(saved,'stipend',{}, {now:T,requestId,expectedRevision:1});
 assert(repeat.duplicate);assert.deepEqual(saved,before);
});
test('sect receipt cap does not make stale replay valid after eviction',()=>{
 const c=joined(),id='old-request',revision=c.sect.revision;act(c,'stipend',{},T,{requestId:id});
 for(let i=1;i<70;i++)act(c,'stipend',{},T+i*DAY);
 assert.equal(c.sect.receipts.length,LIMITS.receipts);assert(!c.sect.receipts.includes(id));
 unchangedFailure(c,()=>performSectAction(c,'stipend',{}, {now:T+70*DAY,requestId:id,expectedRevision:revision}));
});
test('sect progress before accepting a task is not credited; active progress survives reload',()=>{
 const c=joined();c.wins=10;act(c,'acceptTask',{taskId:'hunt'});assert.equal(sectViewModel(c).activeTask.progress,0);
 c.wins+=2;unchangedFailure(c,()=>act(c,'claimTask'));
 const copy=JSON.parse(JSON.stringify(c));copy.wins++;act(copy,'claimTask');assert.equal(copy.sect.memberships.thanhvan.contribution,15);assert.equal(copy.sect.activeTask,null);
 unchangedFailure(copy,()=>act(copy,'claimTask'));
});
test('sect cultivation task counts actual engine cultivation time',()=>{
 const c=joined(5);act(c,'acceptTask',{taskId:'cultivate'});c.training=true;
 advance(c,T+5*60000,{offline:false});
 assert(sectViewModel(c).activeTask.ready);act(c,'claimTask',{},c.lastAt);assert.equal(c.sect.memberships.thanhvan.merit,15);assert(validSect(c));
});
test('sect cultivation excludes the partial minute accrued before task acceptance',()=>{
 const c=joined(5);c.training=true;advance(c,T+59000,false);act(c,'acceptTask',{taskId:'cultivate'},c.lastAt);
 assert.equal(c.sect.activeTask.baselineMs,59000);const acceptedAt=c.lastAt;
 advance(c,acceptedAt+241000,false);assert.equal(sectViewModel(c).activeTask.progress,4);unchangedFailure(c,()=>act(c,'claimTask',{},c.lastAt));
 advance(c,acceptedAt+299999,false);assert.equal(sectViewModel(c).activeTask.ready,false);
 advance(c,acceptedAt+300000,false);assert.equal(sectViewModel(c).activeTask.ready,true);act(c,'claimTask',{},c.lastAt);
});
test('sect daily task cap applies globally and unfinished tasks may cross midnight once',()=>{
 const c=joined();
 for(const id of ['cultivate','hunt','gather']){
  act(c,'acceptTask',{taskId:id});const t=TASKS[id];if(t.metric==='battle')c.wins+=t.target;else if(t.metric==='gather')c.trades.counts.gather=(c.trades.counts.gather||0)+t.target;else{c.expansion.counters.cultivate+=t.target;c.expansion.cultivationMs+=t.target*60000;}
  act(c,'claimTask');
 }
 assert.equal(c.sect.daily.tasksClaimed.length,3);assert.equal(c.sect.memberships.thanhvan.merit,45);
 unchangedFailure(c,()=>act(c,'acceptTask',{taskId:'hunt'}));
 act(c,'acceptTask',{taskId:'hunt'},T+DAY);c.wins+=3;act(c,'claimTask',{},T+2*DAY);
 assert.deepEqual(c.sect.daily.tasksClaimed,['hunt']);assert.equal(c.sect.memberships.thanhvan.merit,60);
});
test('sect crafting task requires a learned profession',()=>{
 const c=joined();unchangedFailure(c,()=>act(c,'acceptTask',{taskId:'craft'}));
 c.trades.jobs.alchemy={xp:0,tool:1,done:0,failed:0};act(c,'acceptTask',{taskId:'craft'});assert.equal(c.sect.activeTask.id,'craft');
});
test('sect donation consumes exact materials and keeps grade ledgers consistent',()=>{
 const c=joined();c.inventory.ore04_thiet=4;c.trades.qualities.ore04_thiet={2:4};assert(validTrades(c));
 act(c,'donate',{itemId:'ore04_thiet',quantity:4});assert.equal(c.inventory.ore04_thiet,0);assert.equal(c.trades.qualities.ore04_thiet,undefined);assert(validTrades(c));
 assert.equal(c.sect.memberships.thanhvan.contribution,2);assert.equal(c.sect.memberships.thanhvan.merit,2);
});
for(const field of ['locked','bagStars','favorite'])test('sect donation protects '+field+' materials',()=>{
 const c=joined();if(field==='favorite')c.trades.favorite.ore04_dong=true;else (c.journey[field]??={}).ore04_dong=true;
 unchangedFailure(c,()=>act(c,'donate',{itemId:'ore04_dong',quantity:2}));
});
test('sect donation rejects fractional, negative, odd, missing and excessive quantities',()=>{
 const c=joined();for(const n of [-2,0,1,1.5,NaN,Infinity,122,undefined])unchangedFailure(c,()=>act(c,'donate',{itemId:'mat01',quantity:n}));
 c.inventory.mat01=1;unchangedFailure(c,()=>act(c,'donate',{itemId:'mat01',quantity:2}));
});
test('sect donation has a daily cap and does not mint contribution on clock rollback',()=>{
 const c=joined();act(c,'donate',{itemId:'mat01',quantity:120});assert.equal(c.sect.daily.donationPoints,60);
 unchangedFailure(c,()=>act(c,'donate',{itemId:'mat01',quantity:2}));
 act(c,'donate',{itemId:'mat01',quantity:120},T+DAY);unchangedFailure(c,()=>act(c,'donate',{itemId:'mat01',quantity:2},T));
});
test('sect spendable points and lifetime merit are separate and promotion checks both realm and merit',()=>{
 const c=joined(5);points(c,180);act(c,'buy',{offerId:'healing',quantity:1});assert.equal(c.sect.memberships.thanhvan.contribution,172);assert.equal(c.sect.memberships.thanhvan.merit,180);
 act(c,'promote');assert.equal(c.sect.memberships.thanhvan.rank,1);unchangedFailure(c,()=>act(c,'promote'));
 c.stage=9;act(c,'promote');assert.equal(c.sect.memberships.thanhvan.rank,2);assert.equal(c.sect.memberships.thanhvan.contribution,172);
});
test('sect NPC ranks stop at Thái thượng and cannot acquire founder authority',()=>{
 const c=joined(29);points(c,10000);for(let i=0;i<7;i++)act(c,'promote');assert.equal(c.sect.memberships.thanhvan.rank,7);
 unchangedFailure(c,()=>act(c,'promote'));unchangedFailure(c,()=>act(c,'recruit',{roleId:'herb'}));assert.equal(SECT_RANKS.length,10);
});
test('sect stipend is once per Vietnam day and a long gap never backfills missing days',()=>{
 const c=joined(),before=BigInt(c.stones);act(c,'stipend');assert.equal(BigInt(c.stones)-before,5n);unchangedFailure(c,()=>act(c,'stipend'));
 act(c,'stipend',{},T+100*DAY);assert.equal(BigInt(c.stones)-before,10n);unchangedFailure(c,()=>act(c,'stipend',{},T+DAY));
});
test('sect leave requires confirmation, preserves member wealth and enforces switching cooldown',()=>{
 const c=joined();points(c,500);act(c,'stipend');act(c,'donate',{itemId:'mat01',quantity:120});
 unchangedFailure(c,()=>act(c,'leave',{confirm:false}));act(c,'leave',{confirm:true});assert.equal(c.sect.activeId,null);assert.equal(c.sect.memberships.thanhvan.contribution,560);
 unchangedFailure(c,()=>act(c,'join',{sectId:'linhduoc'}));act(c,'join',{sectId:'linhduoc'},T+LIMITS.switchMs);
 assert.equal(c.sect.daily.stipendClaimed,true);assert.equal(c.sect.daily.donationPoints,60);
 unchangedFailure(c,()=>act(c,'stipend',{},T+LIMITS.switchMs));unchangedFailure(c,()=>act(c,'donate',{itemId:'mat01',quantity:2},T+LIMITS.switchMs));
});
test('sect return to affiliation resumes rank and points instead of resetting daily stock',()=>{
 const c=joined();points(c,180);act(c,'promote');act(c,'buy',{offerId:'healing',quantity:3});const pointsBefore=c.sect.memberships.thanhvan.contribution;
 act(c,'leave',{confirm:true});act(c,'join',{sectId:'thanhvan'},T+LIMITS.switchMs);
 assert.equal(c.sect.memberships.thanhvan.rank,1);assert.equal(c.sect.memberships.thanhvan.contribution,pointsBefore);unchangedFailure(c,()=>act(c,'buy',{offerId:'healing',quantity:1},T+LIMITS.switchMs));
});
test('sect book shop uses existing books without bypassing their learning rules',()=>{
 for(const id of Object.keys(SECTS)){
  const c=joined(9,id);points(c,200);act(c,'promote');act(c,'promote');const book=SECTS[id].bookId;act(c,'buy',{offerId:'sectbook',quantity:1});
  assert.equal(c.dao.library[book].copies,1);assert.equal(c.dao.library[book].learned,false);unchangedFailure(c,()=>act(c,'buy',{offerId:'sectbook',quantity:1}));
 }
});
test('sect shop inventory overflow or insufficient contribution leaves stock and balances unchanged',()=>{
 const c=joined();unchangedFailure(c,()=>act(c,'buy',{offerId:'healing',quantity:1}));points(c,100);c.inventory.herb=999999999;
 unchangedFailure(c,()=>act(c,'buy',{offerId:'healing',quantity:1}));assert.equal(c.sect.daily.purchases.healing,undefined);
});
test('sect reward provenance and locked price previews remain truthful',()=>{
 const c=joined(5),view=sectViewModel(c);
 assert.equal(view.shop.find(x=>x.id==='pages').offer.available,false);
 assert.equal(view.shop.find(x=>x.id==='pages').previewCost.contribution,24);
 assert.equal(view.founding.previewCost.stones,'500');assert.equal(view.buildings[0].requiredStage,13);
 points(c,20);act(c,'buy',{offerId:'healing',quantity:1});assert.equal(c.journey.received.herb.source,'Tông môn · Thanh Vân Kiếm Tông');
 const f=founder();act(f,'recruit',{roleId:'herb'});act(f,'assign',{discipleId:'disciple1',assignmentId:'herbs'});act(f,'claimAssignment',{discipleId:'disciple1'},T+30*60000);
 assert.equal(f.journey.received.herb04_hoi_xuan.source,'Tông môn · Thanh Tâm Tông');assert.equal(f.journey.received.herb04_hoi_xuan.at,T+30*60000);
});
test('sect book copy overflow is rejected before spending points',()=>{
 const c=joined(9);points(c,200);act(c,'promote');act(c,'promote');c.dao.library.sword3={copies:999999,learned:false,level:0,xp:0,locked:false,favorite:false};
 unchangedFailure(c,()=>act(c,'buy',{offerId:'sectbook',quantity:1}));
});
test('sect founding preflights all costs and creates no state when money/materials are missing',()=>{
 for(const mode of ['stage','money','material','protected']){
  const c=character(mode==='stage'?9:13);if(mode==='money')c.stones='499';if(mode==='material')c.inventory.ore04_thiet=9;if(mode==='protected')c.trades.favorite.herb04_tu_linh=true;
  unchangedFailure(c,()=>act(c,'found',{name:'Môn Phái QA'}));assert.equal(c.sect,undefined);
 }
});
test('sect founding creates one persistent sect with exact costs and no world stat changes',()=>{
 const c=character(),before=stats(c),stones=BigInt(c.stones),ore=c.inventory.ore04_thiet;act(c,'found',{name:'Thanh Tâm Tông'});
 assert.equal(c.stones,String(stones-500n));assert.equal(c.inventory.ore04_thiet,ore-10);assert.equal(c.sect.memberships.founded.rank,8);assert.deepEqual(stats(c),before);assert.equal(sectViewModel(c).founded.capacity,3);
 unchangedFailure(c,()=>act(c,'found',{name:'Môn thứ hai'}));
});
test('sect names validate length/control characters while remaining ordinary text data',()=>{
 for(const name of ['', 'A', ' A ', 'A'.repeat(33), 'Tông\nMôn']){const c=character();unchangedFailure(c,()=>act(c,'found',{name}));}
 const c=character();act(c,'found',{name:'<b>Thanh Tâm</b>'});assert.equal(sectViewModel(c).founded.name,'<b>Thanh Tâm</b>');
});
test('sect buildings have real resource costs and realm/cap gating',()=>{
 const c=founder(13);for(const id of Object.keys(BUILDINGS)){const q=sectOffer(c,'upgradeBuilding',{buildingId:id}),before=BigInt(c.stones);act(c,'upgradeBuilding',{buildingId:id});assert.equal(BigInt(c.stones),before-BigInt(q.cost.stones));unchangedFailure(c,()=>act(c,'upgradeBuilding',{buildingId:id}));}
 c.stage=29;for(const id of Object.keys(BUILDINGS))for(let i=1;i<5;i++)act(c,'upgradeBuilding',{buildingId:id});
 for(const id of Object.keys(BUILDINGS))unchangedFailure(c,()=>act(c,'upgradeBuilding',{buildingId:id}));assert.equal(sectViewModel(c).founded.capacity,9);assert(validSect(c));
});
test('sect recruitment uses hall capacity, unique stable IDs and maximum of nine',()=>{
 const c=founder();for(let i=0;i<3;i++)act(c,'recruit',{roleId:'herb'});unchangedFailure(c,()=>act(c,'recruit',{roleId:'herb'}));
 for(let i=0;i<3;i++)act(c,'upgradeBuilding',{buildingId:'hall'});for(let i=3;i<9;i++)act(c,'recruit',{roleId:'miner'});
 assert.equal(new Set(c.sect.founded.disciples.map(d=>d.id)).size,9);unchangedFailure(c,()=>act(c,'recruit',{roleId:'scribe'}));assert(validSect(c));
});
test('sect disciple assignment costs once, uses saved duration and yields exactly once after reload',()=>{
 for(const role of Object.values(ROLES)){
  const c=founder();act(c,'recruit',{roleId:role.id});const d=c.sect.founded.disciples[0],a=ASSIGNMENTS[role.assignmentId],before=c.inventory[a.itemId]||0,stones=BigInt(c.stones);
  act(c,'assign',{discipleId:d.id,assignmentId:a.id});assert.equal(c.stones,String(stones-2n));assert.equal(c.inventory[a.itemId]||0,before);
  unchangedFailure(c,()=>act(c,'assign',{discipleId:d.id,assignmentId:a.id}));unchangedFailure(c,()=>act(c,'claimAssignment',{discipleId:d.id},T+a.durationMs-1));
  const copy=JSON.parse(JSON.stringify(c));act(copy,'claimAssignment',{discipleId:d.id},T+a.durationMs);assert.equal(copy.inventory[a.itemId],before+1);assert.equal(copy.sect.founded.completedAssignments,1);
  unchangedFailure(copy,()=>act(copy,'claimAssignment',{discipleId:d.id},T+a.durationMs));
 }
});
test('sect assignment rejects wrong role, pending replacement and snapshot reward changes',()=>{
 const c=founder();act(c,'recruit',{roleId:'herb'});unchangedFailure(c,()=>act(c,'assign',{discipleId:'disciple1',assignmentId:'ore'}));
 act(c,'assign',{discipleId:'disciple1',assignmentId:'herbs'});for(let i=0;i<4;i++)act(c,'upgradeBuilding',{buildingId:'workshop'});
 assert.equal(c.sect.founded.disciples[0].assignment.quantity,1);const before=c.inventory.herb04_hoi_xuan;act(c,'claimAssignment',{discipleId:'disciple1'},T+30*60000);assert.equal(c.inventory.herb04_hoi_xuan,before+1);
 act(c,'assign',{discipleId:'disciple1',assignmentId:'herbs'},T+30*60000);assert.equal(c.sect.founded.disciples[0].assignment.quantity,3);
});
test('sect completed assignment remains claimable after full bag error',()=>{
 const c=founder();act(c,'recruit',{roleId:'herb'});act(c,'assign',{discipleId:'disciple1',assignmentId:'herbs'});c.inventory.herb04_hoi_xuan=999999999;
 unchangedFailure(c,()=>act(c,'claimAssignment',{discipleId:'disciple1'},T+30*60000));assert(c.sect.founded.disciples[0].assignment);c.inventory.herb04_hoi_xuan--;act(c,'claimAssignment',{discipleId:'disciple1'},T+30*60000);assert.equal(c.inventory.herb04_hoi_xuan,999999999);
});
test('sect leaving own sect preserves disciples, assignment and buildings',()=>{
 const c=founder();act(c,'recruit',{roleId:'herb'});act(c,'assign',{discipleId:'disciple1',assignmentId:'herbs'});const f=structuredClone(c.sect.founded);act(c,'leave',{confirm:true});assert.deepEqual(c.sect.founded,f);
 unchangedFailure(c,()=>act(c,'claimAssignment',{discipleId:'disciple1'},T+30*60000));act(c,'join',{sectId:'founded'},T+LIMITS.switchMs);act(c,'claimAssignment',{discipleId:'disciple1'},T+LIMITS.switchMs);assert.equal(c.sect.founded.completedAssignments,1);
});
test('sect Lão tổ requires actual founded milestones and remains terminal',()=>{
 const c=founder();points(c,900);unchangedFailure(c,()=>act(c,'promote'));
 for(const id of Object.keys(BUILDINGS))for(let i=0;i<5;i++)act(c,'upgradeBuilding',{buildingId:id});for(let i=0;i<9;i++)act(c,'recruit',{roleId:'herb'});
 let now=T;for(let i=0;i<30;i++){act(c,'assign',{discipleId:'disciple1',assignmentId:'herbs'},now);now+=30*60000;act(c,'claimAssignment',{discipleId:'disciple1'},now)}
 act(c,'promote',{},now);assert.equal(c.sect.memberships.founded.rank,9);unchangedFailure(c,()=>act(c,'promote',{},now));assert(validSect(c));
});
test('sect preserves unknown extensions, precise large wealth and save8 round-trips',()=>{
 const c=joined();c.extraGameExtension={future:'keep'};c.sect.extraExtension={flag:true};c.sect.memberships.thanhvan.extension={n:7};c.stones='8'.repeat(500);const before=BigInt(c.stones);act(c,'stipend');
 assert.equal(BigInt(c.stones),before+5n);assert.deepEqual(c.sect.extraExtension,{flag:true});assert.deepEqual(c.sect.memberships.thanhvan.extension,{n:7});assert.deepEqual(c.extraGameExtension,{future:'keep'});
 const restored=readSave(JSON.parse(JSON.stringify(c)));assert.equal(restored.saveVersion,8);assert.deepEqual(restored.sect,c.sect);
});
const malformed=[
 ['future version',s=>s.version=2],['negative revision',s=>s.revision=-1],['negative clock',s=>s.clock=-1],['past daily period',s=>s.daily.period--],
 ['unknown active affiliation',s=>s.activeId='missing'],['NPC leader rank',s=>s.memberships.thanhvan.rank=8],['points exceed merit',s=>s.memberships.thanhvan.contribution=1],
 ['negative points',s=>s.memberships.thanhvan.merit=-1],['nonboolean stipend',s=>s.daily.stipendClaimed=1],['duplicate task claim',s=>s.daily.tasksClaimed=['hunt','hunt']],
 ['too many daily claims',s=>s.daily.tasksClaimed=['hunt','gather','craft','cultivate']],['excess donation cap',s=>s.daily.donationPoints=61],['unknown stock',s=>s.daily.purchases.fake=1],
 ['stock over cap',s=>s.daily.purchases.healing=4],['task missing baseline',s=>s.activeTask={id:'hunt',affiliationId:'thanhvan',startedAt:T}],
 ['unknown task',s=>s.activeTask={id:'invalid',baseline:0,affiliationId:'thanhvan',startedAt:T}],['duplicate receipt',s=>s.receipts=['one','one']],['prototype key',s=>Object.defineProperty(s,'__proto__',{value:{polluted:true},enumerable:true})]
];
for(const [name,change] of malformed)test('sect validator rejects '+name+' without changing source',()=>{
 const c=joined();change(c.sect);const before=structuredClone(c);assert.equal(validSect(c),false);assert.throws(()=>sectViewModel(c));assert.deepEqual(c,before);
});
test('sect validator rejects malformed founded relationships and job times',()=>{
 const c=founder();act(c,'recruit',{roleId:'herb'});act(c,'assign',{discipleId:'disciple1',assignmentId:'herbs'});
 for(const change of [s=>s.founded.buildings.hall=6,s=>s.founded.serial=9,s=>s.founded.disciples[0].assignment.readyAt++,s=>s.founded.disciples[0].assignment.quantity=4,s=>s.founded.disciples[0].roleId='miner']){const d=structuredClone(c);change(d.sect);assert.equal(validSect(d),false)}
});
test('sect explicit timestamps reject NaN, infinity and time beyond Date limits without mutation',()=>{
 const c=joined();for(const now of [NaN,Infinity,-1,8640000000000001])unchangedFailure(c,()=>act(c,'stipend',{},now));
});
test('sect terminal revision and reward overflow are safe no-ops',()=>{
 const c=joined();c.sect.revision=Number.MAX_SAFE_INTEGER;unchangedFailure(c,()=>act(c,'stipend'));
 const d=joined();d.stones='9'.repeat(500);unchangedFailure(d,()=>act(d,'stipend'));assert.equal(d.sect.daily.stipendClaimed,false);
});
