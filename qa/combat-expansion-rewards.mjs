import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const url=new URL(process.argv[2]??'http://127.0.0.1:3621/');
assert.ok(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
url.searchParams.set('save','expansion');
const playwright=process.env.TTPT_PLAYWRIGHT_MODULE;
const {chromium}=await import(playwright?pathToFileURL(resolve(playwright)).href:'playwright');
const browser=await chromium.launch({executablePath:process.env.TTPT_CHROMIUM,args:['--no-sandbox']});
try{
 const page=await browser.newPage();
 await page.goto(url.href);
 await page.locator('main .hero').waitFor({timeout:60000});
 const rows=await page.evaluate(async()=>{
  const {advance,createCharacter}=await import('/game/engine.js');
  const {availableGear,buy,makeGear}=await import('/game/equipment.js');
  const {bagCapacity,bagOccupancy,initializeNewExpandedBag,pendingLoot}=await import('/game/bag-space.js');
  const {claimDailyMission,claimWeeklyMission,claimActivityChest,trackMission}=await import('/game/missions.js');
  const {performSystem,SECTS}=await import('/game/systems.js');
  const {deposits,startGather}=await import('/game/trades/land.js');
  const {migratedLevel}=await import('/game/realm-level.js');
  const {auctionQuote,bid,claimAuction,trade}=await import('/game/trades/market.js');
  const store=await import('/game/storage.js');
  const at=(c)=>c.lastAt;
  const cases={
   'daily-mission':[(c)=>trackMission(c,'wins',3,at(c)),(c)=>claimDailyMission(c,'d_fight',at(c)),['mat01']],
   'weekly-mission':[(c)=>trackMission(c,'wins',25,at(c)),(c)=>claimWeeklyMission(c,'w_wins',at(c)),['essence','mat01']],
   'activity-chest':[(c)=>{trackMission(c,'wins',3,at(c));claimDailyMission(c,'d_fight',at(c));},
    (c)=>claimActivityChest(c,'daily',25,at(c)),['essence']],
   'sect-shop':[(c)=>{performSystem(c,'sectJoin',Object.keys(SECTS)[0],at(c));c.systems.sect.contrib=30;},
    (c)=>performSystem(c,'sectBuy','hpPill',at(c)),['hpPill']],
   'expedition-chest':[(c)=>{performSystem(c,'expStart','thanhSon',at(c));advance(c,at(c)+45000);},
    (c)=>performSystem(c,'expClaim','',at(c)),['mat01','gear']],
   gathering:[(c)=>startGather(c,deposits(c)[0].id),(c)=>advance(c,at(c)+12000),['herb04_hoi_xuan']],
   merchant:[()=>{},(c)=>buy(c,'mpPill',1,at(c)),['mpPill']],
   guild:[()=>{},(c)=>trade(c,'thanhVan','herb04_hoi_xuan',1),['herb04_hoi_xuan']],
   'graded-auction':[(c)=>{
    c.stage=2;c.realmLevel=migratedLevel(c.stage);c.trades.clock=3_600_000;
    const q=auctionQuote(c);bid(c,q.ceiling,q.id);advance(c,at(c)+610_000);
   },(c)=>claimAuction(c,'npc6'),['pill_time_rate_luyen_the']]
  };
  const result=[];
  for(const [source,[prepare,claim,expected]] of Object.entries(cases)){
   const c=initializeNewExpandedBag(createCharacter({name:'Nguồn QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',
    origin:'pham',talent:'kiem',difficulty:'normal',seed:source==='graded-auction'?source:'sources/'+source}));
   c.stones='10000';c.training=false;
   prepare(c);
   while(availableGear(c)>0)makeGear(c,'kiemTruc',0,'QA',at(c));
   await store.addSlot(c);
   const options={operationId:'qa-source-'+source};
   const committed=await store.editSlot(c.id,claim,options);
   const retry=await store.editSlot(c.id,()=>{throw Error('Thao tác nhận đã chạy lại');},options);
   const held=pendingLoot(committed.c);
   result.push({source,expected,held:held.map(row=>row.kind==='gear'?'gear':row.id),
    auctionGrade:source==='graded-auction'?held[0]?.grade:undefined,
    replay:retry.duplicate,revision:committed.revision,replayRevision:retry.revision,
    occupancy:bagOccupancy(committed.c),capacity:bagCapacity(committed.c)});
  }
  return result;
 });
 for(const row of rows){
  assert.ok(row.expected.every(id=>row.held.includes(id)),JSON.stringify(row));
  assert.equal(row.occupancy,row.capacity,row.source);
  assert.equal(row.replay,true,row.source);
  assert.equal(row.replayRevision,row.revision,row.source);
 }
 assert.equal(rows.find(row=>row.source==='graded-auction').auctionGrade,2);
 console.log(JSON.stringify(rows));
}finally{await browser.close();}
