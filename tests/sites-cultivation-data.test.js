import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,startBattle} from '../dist/game/engine.js';
import {readSave,selectCopy,previewImport,DATABASE_VERSION,NewerSave} from '../dist/game/storage.js';
import {MAX_QI,gainQi,spendQi,loseGateQi} from '../dist/game/qi-ledger.js';
import {OPT_VERSION,CULTIVATION_RULESET} from '../dist/game/optimization/catalog.js';
import {ensureOptimization,validOptimization} from '../dist/game/optimization/state.js';
import {SLOTS} from '../dist/game/items.js';
import {manageBuild} from '../dist/game/dao-play.js';
import {startFarm} from '../dist/game/combat.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {startAscent,ascentChoice} from '../dist/game/ascension-trials.js';

const T=1740000000233;
const make=()=>createCharacter({name:'Cultivation data QA',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'cultivation-data'},T);
const legacyPolicy=c=>{c.optimization.version=1;delete c.optimization.cultivationRuleset;return c};

test('Beta Qi cap credits only the exact available room, without touching carry or RNG',()=>{
  const c=make();c.qi=String(MAX_QI-3n);c.carry=98765;
  const rng=c.rng;
  assert.equal(gainQi(c,20n),3n);
  assert.equal(c.qi,String(MAX_QI));
  assert.equal(c.carry,98765);assert.equal(c.rng,rng);
  assert.equal(gainQi(c,1n),0n);
});

test('accepted over-cap 101/300/500-digit Site balances never become a negative gain',()=>{
  for(const qi of [String(MAX_QI),String(MAX_QI+1n),'8'.repeat(300),'9'.repeat(500)]){
    const c=make();c.qi=qi;c.carry=12345;
    const before=structuredClone(c);
    assert.equal(gainQi(c,999999n),0n);
    assert.deepEqual(c,before);
    assert.throws(()=>gainQi(c,-1n),/âm/);
    assert.deepEqual(c,before);
    assert.deepEqual(readSave(c),c);
  }
});

test('normal spending and failure loss operate on exact over-cap balances',()=>{
  const c=make();c.qi='8'.repeat(500);const initial=BigInt(c.qi);
  spendQi(c,12345n);assert.equal(BigInt(c.qi),initial-12345n);
  assert.equal(loseGateQi(c,1000n,.075),75n);
  assert.equal(BigInt(c.qi),initial-12420n);
  const before=structuredClone(c);
  assert.throws(()=>spendQi(c,BigInt(c.qi)+1n));
  assert.throws(()=>loseGateQi(c,1000n,1.1));
  assert.deepEqual(c,before);
});

test('over-cap balances and fractional carry survive actual online/offline cultivation and reload',()=>{
  for(const offline of [false,true])for(const qi of [String(MAX_QI),'8'.repeat(300),'9'.repeat(500)]){
    const c=make();c.qi=qi;c.carry=98317;const initialRng=c.rng;
    advance(c,T+9731,offline);
    assert.equal(c.qi,qi);assert.equal(c.carry,98317);assert.equal(c.rng,initialRng);
    const resumed=readSave(JSON.parse(JSON.stringify(c)));
    advance(resumed,T+15371,offline);
    assert.equal(resumed.qi,qi);assert.equal(resumed.carry,98317);
    assert.deepEqual(readSave(resumed),resumed);
  }
});

test('policy v1 reads remain exact and the explicit policy upgrade changes only its marker',()=>{
  assert.equal(DATABASE_VERSION,3);assert.equal(OPT_VERSION,6);
  const c=legacyPolicy(make());c.optimization.extension={keep:['all',42]};
  c.extension={raw:'preserve'};c.qi='8'.repeat(500);c.carry=31415;
  const before=structuredClone(c),read=readSave(c);
  assert.equal(read.saveVersion,8);assert.deepEqual(read,before);assert.deepEqual(c,before);
  ensureOptimization(read);
  const expected=structuredClone(before);
  expected.optimization.version=OPT_VERSION;expected.optimization.cultivationRuleset=CULTIVATION_RULESET;
  assert.deepEqual(read,expected);assert.equal(validOptimization(read),true);
  const twice=structuredClone(read);ensureOptimization(read);assert.deepEqual(read,twice);
  assert.deepEqual(readSave(read),read);
});

test('missing optional policy remains absent during a read and appears only on explicit upgrade',()=>{
  const c=make();delete c.optimization;const before=structuredClone(c);
  const read=readSave(c);assert.equal(read.optimization,undefined);assert.deepEqual(c,before);
  ensureOptimization(read);assert.equal(read.optimization.version,OPT_VERSION);
  assert.equal(read.optimization.cultivationRuleset,'beta-a69dd2d');
});

test('unknown policy and future versions cannot fall back to an older copy or mutate their source',()=>{
  for(const policy of [{version:3,cultivationRuleset:'future'},
    {version:2,cultivationRuleset:'future'}, {version:2},
    {version:1,cultivationRuleset:'future'}]){
    const backup=legacyPolicy(make()),current=structuredClone(backup);
    Object.assign(current.optimization,policy);
    if(policy.version===2&&!Object.hasOwn(policy,'cultivationRuleset'))delete current.optimization.cultivationRuleset;
    const row={id:backup.id,current,backup},before=structuredClone(row);
    assert.throws(()=>readSave(current),NewerSave);
    assert.throws(()=>selectCopy(row),NewerSave);
    assert.throws(()=>previewImport(row),NewerSave);
    assert.deepEqual(row,before);
  }
});

test('a declared unsupported policy takes priority over alternate Beta import diagnostics',()=>{
  const c=make();c.gameVersion='0.4.5-beta.1';c.inventory.unmappedBetaItem=1;
  c.optimization.cultivationRuleset='future';
  assert.throws(()=>previewImport(c),NewerSave);
});

test('policy upgrade retains all thirty Site equipment slots in saved builds',()=>{
  const c=legacyPolicy(make());manageBuild(c,'create',null,'Thirty slots');
  c.dao.builds[0].gear=Object.fromEntries(Object.keys(SLOTS).slice(0,30).map((slot,i)=>[slot,'g'+(i+1)]));
  assert.equal(Object.keys(c.dao.builds[0].gear).length,30);
  const read=readSave(c);ensureOptimization(read);
  assert.deepEqual(readSave(read).dao.builds,c.dao.builds);
});

test('old concurrent study and combat or farming snapshots remain readable without erasing either job',()=>{
  for(const kind of ['combat','farm']){
    const c=legacyPolicy(make());
    if(kind==='combat')startBattle(c,'wolf',T);else startFarm(c,T);
    c.dao.study={type:'calm',target:'calm',left:15000};
    const before=structuredClone(c),read=readSave(c);assert.deepEqual(read,before);
    ensureOptimization(read);
    assert.deepEqual(readSave(read).dao.study,before.dao.study);
    assert.deepEqual(read.battle,before.battle);
    assert.deepEqual(read.journey.farm,before.journey.farm);
  }
});

test('heart and ascent validators preserve unknown metadata while validating actionable state',()=>{
  const c=make();c.dao.heartPath='resolve';c.dao.heartSwitchAt=T+123;
  c.dao.innerWins={fear:1};c.dao.innerTrial={type:'fear',step:0,mistakes:0,annotation:{keep:true}};
  c.dao.ascension={completed:[1],active:{realm:2,step:1,mistakes:0,annotation:'retain'},finalComplete:false,extra:{opaque:[1,2,3]}};
  c.dao.extension={unknown:'preserve'};
  assert.deepEqual(readSave(c),c);
  for(const corrupt of [x=>{x.dao.heartPath='invalid'},x=>{x.dao.innerTrial.step=3},
    x=>{x.dao.ascension.completed=[1,1]},x=>{x.dao.ascension.active.realm=1},
    x=>{x.dao.ascension.finalComplete=true}]){
    const broken=structuredClone(c);corrupt(broken);assert.throws(()=>readSave(broken));
  }
});

test('ascent start and choice refuse active production without changing the trial state',()=>{
  const c=make();c.stage=stageForLevel(1,60);c.realmLevel=60;c.dao.resolve=100;c.dao.mind=100;
  c.trades.queue=[{status:'RUNNING',mode:'active'}];
  let before=structuredClone(c);assert.throws(()=>startAscent(c));assert.deepEqual(c,before);
  c.trades.queue=[];startAscent(c);
  c.trades.queue=[{status:'QUEUED',mode:'active'}];
  before=structuredClone(c);assert.throws(()=>ascentChoice(c,'purify'));assert.deepEqual(c,before);
});

test('a legitimate new ascent preserves and replaces only a trial stranded by old Site progression',()=>{
  const c=legacyPolicy(make());c.stage=stageForLevel(2,60);c.realmLevel=60;
  c.dao.resolve=100;c.dao.mind=100;
  const stranded={realm:1,step:1,mistakes:0,annotation:{imported:'keep exactly'}};
  const prior={realm:3,step:2,mistakes:1,extra:['retain']};
  c.dao.ascension={completed:[],active:structuredClone(stranded),finalComplete:false,
    supersededActiveTrials:[structuredClone(prior)],extra:{keep:true}};
  const original=structuredClone(c),loaded=readSave(c);
  assert.deepEqual(loaded,original);assert.deepEqual(c,original);
  assert.equal(loaded.optimization.version,1);
  for(const block of [x=>{x.dao.resolve=0},x=>{x.trades.mine={left:10}},
    x=>{x.stage=stageForLevel(2,59);x.realmLevel=59}]){
    const blocked=structuredClone(loaded);block(blocked);const before=structuredClone(blocked);
    assert.throws(()=>startAscent(blocked));assert.deepEqual(blocked,before);
  }
  startAscent(loaded);
  assert.deepEqual(loaded.dao.ascension.active,{realm:2,step:0,mistakes:0});
  assert.deepEqual(loaded.dao.ascension.supersededActiveTrials,[prior,stranded]);
  assert.deepEqual(loaded.dao.ascension.completed,[]);
  assert.equal(loaded.dao.ascension.finalComplete,false);
  assert.deepEqual(loaded.dao.ascension.extra,{keep:true});
  const started=structuredClone(loaded);
  assert.throws(()=>startAscent(loaded),/chưa kết thúc/);assert.deepEqual(loaded,started);
  ascentChoice(loaded,'pill');
  assert.deepEqual(loaded.dao.ascension.supersededActiveTrials,[prior,stranded]);
  ensureOptimization(loaded);assert.deepEqual(readSave(loaded),loaded);
  assert.deepEqual(c,original);
});
