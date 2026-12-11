import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {stageForLevel,cultivationTarget,migratedLevel} from '../dist/game/realm-level.js';
import {give,learnJob} from '../dist/game/trades/state.js';
import {catalog,CULTIVATION_PILL_PRODUCTS,HERBS} from '../dist/game/trades/catalog.js';
import {RECIPES,obtain,learn,enqueueJob,stepJob,queueAction} from '../dist/game/trades/production.js';
import {command} from '../dist/game/trades/commands.js';
import {offerList,trade,auctionQuote,bid,settleAuctions,claimAuction,PERIOD} from '../dist/game/trades/market.js';
import {configureResourceReserves,saveResourceGoal} from '../dist/game/pham-gioi/resources.js';
import {readSave} from '../dist/game/storage.js';
import {cultivationPillView} from '../dist/ui/cultivation-pill-views.js';
import {cultivationControls} from '../dist/ui/cultivation-actions.js';
import {cultivation} from '../dist/ui/cultivate-view.js';
import {fmt} from '../dist/game/data.js';
import {CULTIVATION_PILLS,PILL_QUALITY,newCultivationPills,previewCultivationPill,useCultivationPill as rawUseCultivationPill,
 validCultivationPills,syncCultivationPills,cultivationPillFrame,cultivationPillIncome,cultivationPillTimeToTarget,
 tickCultivationPills,configureCultivationPillAuto,autoCultivationPill} from '../dist/game/cultivation-pills.js';

const T=1740000000000;
const useCultivationPill=(c,id,grade,options={})=>rawUseCultivationPill(c,id,grade,{expectedRevision:c.cultivationPills?.revision??0,...options});
function player(realm=1,level=1){
 const c=createCharacter({name:'Linh đan QA',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'site-pills'},T);
 c.stage=stageForLevel(realm,level);c.realmLevel=level;c.stones='1000000';c.qi='0';c.carry=0;
 return c;
}
function stock(c,id,grade=2,n=1){give(c,id,n,grade);return c}
const id=(family,realm=1)=>CULTIVATION_PILLS.find(p=>p.effectType===family&&p.realm===realm).id;
function denied(c,fn,reason){const before=structuredClone(c);const result=fn();assert.equal(result.ok,false);assert.equal(result.reason,reason);assert.deepEqual(c,before)}

test('30 stable pill IDs and all 180 quality combinations execute their family contract',()=>{
 assert.equal(CULTIVATION_PILLS.length,30);assert.equal(new Set(CULTIVATION_PILLS.map(p=>p.id)).size,30);
 for(const p of CULTIVATION_PILLS)for(const q of PILL_QUALITY){
  const c=stock(player(p.realm),p.id,q.grade);const target=cultivationTarget(c),rng=c.rng;
  const r=useCultivationPill(c,p.id,q.grade,{transactionId:p.id+'/'+q.grade});
  assert(r.ok,p.id+'/'+q.grade+': '+r.reason);assert.equal(c.inventory[p.id],0);assert.equal(c.trades.poison,q.poison);assert(validCultivationPills(c));assert.equal(c.rng,rng);
  assert.equal(c.cultivationPills.resistanceByRealmType[p.realm+':'+p.effectType],q.grade===5?1:2);
  if(p.effectType==='fixed_exp'){assert(BigInt(c.qi)>0n&&BigInt(c.qi)<=target);assert.equal(c.cultivationPills.fixedUsed,1);assert.equal(r.gain,c.qi)}
  else {const f=cultivationPillFrame(c,0);assert(f.rateBps<=6000&&f.critChanceBps<=5000&&f.critMultBps<=25000);assert.equal(f.nextBoundaryMs,p.durationMs)}
 }
});

test('fixed gain uses BigInt, preserves a near-cap remainder and never consumes at full qi',()=>{
 const c=stock(player(10,60),id('fixed_exp',10),2,3),target=cultivationTarget(c);
 c.qi=String(target-1n);const preview=previewCultivationPill(c,id('fixed_exp',10),2);
 assert.equal(preview.gain,'1');assert(BigInt(preview.wasted)>0n);
 const r=useCultivationPill(c,id('fixed_exp',10),2,{transactionId:'near-cap'});assert(r.ok);assert.equal(c.qi,String(target));
 denied(c,()=>useCultivationPill(c,id('fixed_exp',10),2,{transactionId:'full'}),'NO_EFFECT');
});

test('rejections preserve inventory, poison, counters, grades and extension absence',()=>{
 const c=stock(player(),id('fixed_exp'),2,3);
 denied(c,()=>useCultivationPill(c,id('fixed_exp'),2,{}),'TRANSACTION_REQUIRED');
 denied(c,()=>rawUseCultivationPill(c,id('fixed_exp'),2,{transactionId:'missing-revision'}),'STALE_REVISION');
 denied(c,()=>useCultivationPill(c,id('fixed_exp'),2,{transactionId:'stale',expectedRevision:9}),'STALE_REVISION');
 denied(c,()=>useCultivationPill(c,id('fixed_exp'),2,{transactionId:'reserve',reserve:3}),'RESERVE');
 c.trades.poison=99;denied(c,()=>useCultivationPill(c,id('fixed_exp'),2,{transactionId:'poison'}),'POISON_CAP');c.trades.poison=0;
 c.journey.locked[id('fixed_exp')]=true;denied(c,()=>useCultivationPill(c,id('fixed_exp'),2,{transactionId:'locked'}),'PROTECTED_ITEM');delete c.journey.locked[id('fixed_exp')];
 c.stage=5;c.realmLevel=1;denied(c,()=>useCultivationPill(c,id('fixed_exp'),2,{transactionId:'realm'}),'WRONG_REALM');
 assert.equal(c.cultivationPills,undefined);
});

test('five fixed uses share one level counter; retry is harmless and only forward progression resets it',()=>{
 const c=stock(player(),id('fixed_exp'),5,8);
 for(let n=0;n<5;n++)assert(useCultivationPill(c,id('fixed_exp'),5,{transactionId:'dose-'+n}).ok);
 const before=structuredClone(c);assert.equal(useCultivationPill(c,id('fixed_exp'),5,{transactionId:'dose-4'}).reason,'ALREADY_APPLIED');assert.deepEqual(c,before);
 denied(c,()=>useCultivationPill(c,id('fixed_exp'),5,{transactionId:'dose-5'}),'FIXED_LIMIT');
 c.realmLevel=2;syncCultivationPills(c);assert.equal(c.cultivationPills.fixedUsed,0);assert(useCultivationPill(c,id('fixed_exp'),5,{transactionId:'next-level'}).ok);
 c.realmLevel=1;syncCultivationPills(c);denied(c,()=>useCultivationPill(c,id('fixed_exp'),5,{transactionId:'rewind'}),'PROGRESSION_MISMATCH');
});

test('buff time pauses with training, expires at its boundary and clears at a major realm transition',()=>{
 const c=stock(player(),id('time_rate'),2,2);assert(useCultivationPill(c,id('time_rate'),2,{transactionId:'buff'}).ok);
 denied(c,()=>useCultivationPill(c,id('time_rate'),2,{transactionId:'stack'}),'BUFF_ACTIVE');
 c.training=false;tickCultivationPills(c,1800000);assert.equal(c.cultivationPills.rateBuff.durationRemainingMs,1800000);
 c.training=true;tickCultivationPills(c,1799999);assert.equal(cultivationPillFrame(c).nextBoundaryMs,1);
 tickCultivationPills(c,1);assert.equal(c.cultivationPills.rateBuff,null);
 assert(useCultivationPill(c,id('time_rate'),2,{transactionId:'again'}).ok);c.stage=5;c.realmLevel=1;syncCultivationPills(c);assert.equal(c.cultivationPills.rateBuff,null);
});

test('one seeded roll uses the combined crit chance; rational gain survives small slices and JSON round trip',()=>{
 const a=stock(stock(player(),id('time_rate'),3),id('crit_rate'),2);
 useCultivationPill(a,id('time_rate'),3,{transactionId:'rate'});useCultivationPill(a,id('crit_rate'),2,{transactionId:'crit'});
 assert.equal(cultivationPillFrame(a,.12).yieldMultBps,20000);assert.equal(cultivationPillFrame(a,.13).yieldMultBps,10000);
 const b=JSON.parse(JSON.stringify(a));const whole=cultivationPillIncome(a,1237,1000,.12);let stepped=0n;
 for(let n=0;n<1000;n++)stepped+=cultivationPillIncome(b,1237,1,.12);
 assert.equal(whole,stepped);assert.equal(a.carry,b.carry);assert.equal(a.cultivationPills.qiRemainder,b.cultivationPills.qiRemainder);assert(validCultivationPills(b));
 const wait=cultivationPillTimeToTarget(b,1237,100n,.12);assert(Number.isSafeInteger(wait)&&wait>0);
 const d=structuredClone(b);assert(cultivationPillIncome(d,1237,wait,.12)>=100n);
});

test('canonical save v8 carry keeps legacy no-buff yield and arbitrary precision income',()=>{
 const c=player();c.carry=99999;assert.equal(cultivationPillIncome(c,1000,1,.9),1n);assert.equal(c.carry,99999);assert.equal(c.cultivationPills,undefined);
 const rate=Number.MAX_SAFE_INTEGER,duration=100000;
 assert.equal(cultivationPillIncome(c,rate,duration,.9),BigInt(rate)*BigInt(duration)/1000n);
});

test('resistance halves use Hoàn mỹ exactly and decay by effective cultivation hours',()=>{
 const c=stock(player(),id('fixed_exp'),5,2);useCultivationPill(c,id('fixed_exp'),5,{transactionId:'perfect'});
 assert.equal(c.cultivationPills.resistanceByRealmType['1:fixed_exp'],1);
 const base=previewCultivationPill(stock(player(),id('fixed_exp'),5),id('fixed_exp'),5),resisted=previewCultivationPill(c,id('fixed_exp'),5);
 assert(BigInt(resisted.rawGain)<BigInt(base.rawGain));
 tickCultivationPills(c,3599999);assert.equal(c.cultivationPills.resistanceByRealmType['1:fixed_exp'],1);
 tickCultivationPills(c,1);assert.equal(c.cultivationPills.resistanceByRealmType['1:fixed_exp'],undefined);assert.equal(c.cultivationPills.resistanceRemainder,0);
});

test('automatic consumption is opt in, protects rare grades and reserves, and stops at poison 30',()=>{
 const c=stock(player(),id('fixed_exp'),5,2);assert.equal(autoCultivationPill(c,'auto'),null);
 assert(configureCultivationPillAuto(c,{enabled:true}).ok);assert.equal(autoCultivationPill(c,'auto'),null);
 assert(configureCultivationPillAuto(c,{enabled:true,allowRare:true,reserves:{[id('fixed_exp')+':5']:1}}).ok);
 assert(autoCultivationPill(c,'auto').ok);assert.equal(c.inventory[id('fixed_exp')],1);assert.equal(autoCultivationPill(c,'auto'),null);
 stock(c,id('time_rate'),2);c.trades.poison=30;assert.equal(autoCultivationPill(c,'auto'),null);
});

test('import validation rejects forged bonuses, invalid counters, future extension and prototype-shaped reserve IDs',()=>{
 const c=stock(player(),id('time_rate'),2);useCultivationPill(c,id('time_rate'),2,{transactionId:'valid'});assert(validCultivationPills(c));
 const forged=structuredClone(c);forged.cultivationPills.rateBuff.bonusBps++;assert.equal(validCultivationPills(forged),false);
 for(const [key,value] of [['fixedUsed',6],['qiRemainder','1000000'],['version',2],['resistanceRemainder',3600000]]){const d=structuredClone(c);d.cultivationPills[key]=value;assert.equal(validCultivationPills(d),false,key)}
 const before=structuredClone(c);assert.equal(configureCultivationPillAuto(c,{enabled:true,reserves:JSON.parse('{"__proto__":1}')}).ok,false);assert.deepEqual(c,before);
});

test('30 recipes use existing same-realm herbs, preserve legacy alchemy gates and have bounded sale value',()=>{
 assert.equal(CULTIVATION_PILL_PRODUCTS.length,30);
 for(const p of CULTIVATION_PILL_PRODUCTS){
  const r=RECIPES['brew_'+p.id];assert(r&&r.ms>=60000&&r.fee>0&&r.output===p.id);assert.equal(r.fee,Math.ceil(p.inputValue*.1));
  assert.equal(Object.keys(r.input).length,2);
  for(const k of Object.keys(r.input)){assert(HERBS.some(h=>h.id===k));assert(catalog[k].stage>=1+(p.realm-1)*4&&catalog[k].stage<=p.realm*4);assert(catalog[k].stage<=r.stage)}
  assert(p.price*1.45<p.inputValue,'even the highest NPC auction reference must stay below ingredient reference value');
 }
 for(const r of Object.values(RECIPES).filter(r=>r.job==='alchemy'&&!r.output.startsWith('pill_')))assert(r.stage>=5);
 const c=player();learnJob(c,'alchemy');assert(c.trades.jobs.alchemy);
});

test('new pill recipes reuse real queue escrow, grade rolls and a once-only claim',()=>{
 const p=CULTIVATION_PILL_PRODUCTS[0],r=RECIPES['brew_'+p.id],c=player(1,migratedLevel(p.stage));
 learnJob(c,'alchemy');for(const [k,n] of Object.entries(r.input))give(c,k,n*2,2);c.journey.mp=1000;
 obtain(c,r.id);learn(c,r.id);const before=structuredClone(c.inventory),money=c.stones;
 enqueueJob(c,r.id,1);queueAction(c,c.trades.queue[0].id,'cancel');assert.deepEqual(c.inventory,before);assert.equal(c.stones,money);
 command(c,'queue',{id:r.id,n:1,arg:'auto'},'enqueue');const batch=c.trades.queue.at(-1);assert(batch.ms>=1000);stepJob(c,batch.ms);
 const wins=batch.outcomes.filter(o=>o.ok).length;command(c,'queueAction',{id:batch.id,arg:'claim'},'claim');assert.equal(c.inventory[p.id]||0,wins);
 const snapshot=structuredClone(c);assert.equal(command(c,'queueAction',{id:batch.id,arg:'claim'},'claim'),false);assert.deepEqual(c,snapshot);
 if(wins)assert.equal(Object.values(c.trades.qualities[p.id]).reduce((n,v)=>n+v,0),wins);
});

test('engine AUTO beginning at zero poison is invariant under online and offline time partitioning',()=>{
 for(const offline of [false,true]){
  const a=stock(stock(player(),id('time_rate'),2,10),id('fixed_exp'),2,10);configureCultivationPillAuto(a,{enabled:true});
  const b=structuredClone(a);advance(a,T+180000,offline);
  assert(a.inventory[id('time_rate')]<10,'engine must actually consume the rate pill');
  for(let ms=1000;ms<=180000;ms+=1000)advance(b,T+ms,offline);
  assert.equal(a.qi,b.qi,'qi partition parity, offline='+offline);assert.equal(a.carry,b.carry);assert.deepEqual(a.inventory,b.inventory);
  assert.equal(a.trades.poison,b.trades.poison);assert.deepEqual(a.cultivationPills,b.cultivationPills);
 }
});

test('pill receipt collision and evicted old requests cannot spend again',()=>{
 const c=stock(player(),id('time_rate'),5,60),first={transactionId:'old-buff',expectedRevision:0,replace:true};
 assert(rawUseCultivationPill(c,id('time_rate'),5,first).ok);
 denied(c,()=>rawUseCultivationPill(c,id('crit_rate'),5,first),'TRANSACTION_COLLISION');
 for(let n=1;n<=50;n++)assert(useCultivationPill(c,id('time_rate'),5,{transactionId:'buff-'+n,replace:true}).ok);
 assert.equal(c.cultivationPills.receipts.length,48);assert(!c.cultivationPills.receipts.some(r=>r.id==='old-buff'));
 denied(c,()=>rawUseCultivationPill(c,id('time_rate'),5,first),'STALE_REVISION');
});

test('per-grade counts never infer ungraded stock and all resource reserves remain binding',()=>{
 const key=id('fixed_exp'),c=player();give(c,key,3);
 denied(c,()=>useCultivationPill(c,key,2,{transactionId:'plain'}),'RESERVE');
 give(c,key,2,2);c.optimization.automation.budget.itemReserve[key]=5;
 denied(c,()=>useCultivationPill(c,key,2,{transactionId:'legacy-reserve'}),'RESOURCE_RESERVE');
 delete c.optimization.automation.budget.itemReserve[key];
 configureResourceReserves(c,{stones:'0',items:{[key]:5}},T);
 denied(c,()=>useCultivationPill(c,key,2,{transactionId:'resource-reserve'}),'RESOURCE_RESERVE');
 configureResourceReserves(c,{stones:'0',items:{}},T);
 saveResourceGoal(c,{name:'Đan cho lần đột phá kế',items:{[key]:5}},T);
 denied(c,()=>useCultivationPill(c,key,2,{transactionId:'named-fund'}),'RESOURCE_RESERVE');
});

test('AUTO cursor, unknown fields, save round trip and canonical reserve keys are preserved',()=>{
 const c=stock(player(),id('time_rate'),2,2);useCultivationPill(c,id('time_rate'),2,{transactionId:'known'});
 c.cultivationPills.futureNote={keep:true};c.cultivationPills.auto.futurePolicy=['keep'];c.cultivationPills.auto.lastSecond=123;
 const before=structuredClone(c);
 for(const suffix of ['', '00', '1.0', ' 1', '6']){
  const result=configureCultivationPillAuto(c,{enabled:true,reserves:{[id('time_rate')+':'+suffix]:1}});
  assert.equal(result.ok,false);assert.deepEqual(c,before);
 }
 denied(c,()=>configureCultivationPillAuto(c,{enabled:true,expectedRevision:0}),'STALE_REVISION');
 assert(configureCultivationPillAuto(c,{enabled:true,expectedRevision:c.cultivationPills.revision}).ok);
 assert.equal(c.cultivationPills.auto.lastSecond,123);assert.deepEqual(c.cultivationPills.auto.futurePolicy,['keep']);
 assert.deepEqual(readSave(c).cultivationPills,c.cultivationPills);
 const future=structuredClone(c);future.cultivationPills.auto.lastSecond=-1;assert.equal(validCultivationPills(future),false);
 const forged=structuredClone(c);forged.cultivationPills.rateBuff.bonusBps++;
 assert.throws(()=>readSave(forged),/dữ liệu|không hợp lệ|hỏng|invalid|validate/i);
});

test('market and NPC auction purchases provide a real explicit pill grade',()=>{
 const c=player(1,11);let product=null;
 for(let n=0;n<100;n++){
  c.trades.clock=n*PERIOD;
  product=offerList(c,'thanhVan').find(p=>p.kind==='cultivation');
  if(product)break;
 }
 assert(product,'the existing rotating shop offers catalog pills');
 trade(c,'thanhVan',product.id,1);
 assert.equal(c.trades.qualities[product.id][2],1);
 let auction=null;
 for(let n=100;n<500;n++){
  c.trades.clock=n*PERIOD;const q=auctionQuote(c);
  if(catalog[q.item].kind==='cultivation'){auction=q;break;}
 }
 assert(auction,'the existing auction can draw catalog pills');
 const before=c.inventory[auction.item]||0;bid(c,auction.ceiling,auction.id);
 c.trades.clock=auction.until;settleAuctions(c);claimAuction(c,auction.id);
 assert.equal(c.inventory[auction.item],before+1);assert(c.trades.qualities[auction.item][2]>=1);
 assert.deepEqual(readSave(c).trades.qualities,c.trades.qualities);
});

test('generic trade pill action calls the shared V3 transaction once',()=>{
 const c=stock(player(),id('fixed_exp'),0,2),before=c.qi;
 assert(command(c,'pill',{id:id('fixed_exp')},'trade-pill'));
 assert.notEqual(c.qi,before);assert.equal(c.trades.poison,PILL_QUALITY[0].poison);
 assert.equal(c.cultivationPills.fixedUsed,1);assert.equal(c.inventory[id('fixed_exp')],1);
 const snapshot=structuredClone(c);assert.equal(command(c,'pill',{id:id('fixed_exp')},'trade-pill'),false);assert.deepEqual(c,snapshot);
});

test('Đan Các is a pure view with quality, source, reserve and opt-in controls',async()=>{
 const c=stock(player(),id('fixed_exp'),2,4),before=structuredClone(c),ctx={dao:{}};
 let html=cultivationPillView(c,ctx);assert.deepEqual(c,before);
 assert.match(html,/30 linh đan · 6 phẩm chất/);assert.match(html,/data-act="pillGrade:5"/);
 assert.match(html,new RegExp('data-act="pillUse:'+id('fixed_exp')+':2:0"'));
 const routes=[],sources=[];
 const ui=cultivationControls({ctx,get:()=>c,mutate:async fn=>fn(c,T),refresh:()=>{},go:key=>routes.push(key),notify:()=>{},showSource:async key=>sources.push(key)});
 await ui.handle('pillFamily:crit_rate');await ui.handle('pillGrade:5');await ui.handle('pillCatalog:all');
 html=cultivationPillView(c,ctx);assert.equal((html.match(/data-cultivation-pill="/g)||[]).length,10);assert.deepEqual(c,before);
 await ui.handle('pillSource:'+id('time_rate'));await ui.handle('pillCraft:'+id('time_rate'));
 assert.deepEqual(sources,[id('time_rate')]);assert.deepEqual(routes,['professions']);assert.equal(ctx.trade.recipe,'brew_'+id('time_rate'));
 await ui.handle('pillReserve:'+id('fixed_exp')+':2:1:0');
 assert.equal(c.cultivationPills.auto.reserves[id('fixed_exp')+':2'],1);
 const reserved=structuredClone(c);await assert.rejects(ui.handle('pillAuto:1:0'),/Dữ liệu vừa thay đổi/);assert.deepEqual(c,reserved);
 await ui.handle('pillAuto:1:1');await ui.handle('pillRare:1:2');
 assert.equal(c.cultivationPills.auto.enabled,true);assert.equal(c.cultivationPills.auto.allowRare,true);
 await ui.handle('pillUse:'+id('fixed_exp')+':2:3');assert.equal(c.inventory[id('fixed_exp')],3);
 const used=structuredClone(c);await assert.rejects(ui.handle('pillUse:'+id('fixed_exp')+':2:3'),/Dữ liệu vừa thay đổi/);assert.deepEqual(c,used);
 html=cultivationPillView(c,{readonly:true});
 assert.match(html.match(new RegExp('<button[^>]*data-act="pillUse:'+id('fixed_exp')+'[^>]*>'))[0],/disabled/);
 assert.match(html.match(/<button[^>]*data-act="pillAuto:[^>]*>/)[0],/disabled/);
});

test('Tĩnh tọa metrics show the active income and critical effects while preserving base information',()=>{
 const c=stock(stock(player(),id('time_rate'),2),id('crit_rate'),2);
 useCultivationPill(c,id('time_rate'),2,{transactionId:'metric-rate'});useCultivationPill(c,id('crit_rate'),2,{transactionId:'metric-crit'});
 const before=structuredClone(c),html=cultivation(c);
 assert(html.includes('+'+fmt(stats(c).rate*1.15)+' tu vi/giây'));assert.match(html,/13% · \+100% khi bạo kích/);
 assert.match(html,/Đã tính linh đan đang có hiệu lực/);assert.deepEqual(c,before);
 c.cultivationPills.rateBuff=null;c.cultivationPills.critBuff=null;
 const expired=cultivation(c);assert.match(expired,/5% · \+50% khi bạo kích/);assert.doesNotMatch(expired,/Đã tính linh đan đang có hiệu lực/);
});

test('pill missions are counted once at the committed event time and bad times cannot mutate state',()=>{
 const c=stock(player(),id('fixed_exp'),5,3),at=T+86400000;
 denied(c,()=>useCultivationPill(c,id('fixed_exp'),5,{transactionId:'invalid-time',now:NaN}),'INVALID_TIME');
 const result=useCultivationPill(c,id('fixed_exp'),5,{transactionId:'mission-pill',now:at});assert(result.ok);
 assert.equal(c.missions.daily.progress.pill,1);assert.equal(c.missions.weekly.progress.pill,1);
 const before=structuredClone(c);assert.equal(useCultivationPill(c,id('fixed_exp'),5,{transactionId:'mission-pill',now:at+1}).reason,'ALREADY_APPLIED');assert.deepEqual(c,before);
 const noMissions=stock(player(),id('fixed_exp'),5);delete noMissions.missions;
 assert(useCultivationPill(noMissions,id('fixed_exp'),5,{transactionId:'old-save'}).ok);assert.equal(noMissions.missions,undefined);
});
