import {migratedLevel} from '../dist/game/realm-level.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readSave} from '../dist/game/storage.js';
import {stats,advance,advanceInfo,startBattle} from '../dist/game/engine.js';
import {grantBook,perform} from '../dist/game/dao-play.js';
import {PATHS} from '../dist/game/dao-config.js';
import {startFarm} from '../dist/game/combat.js';
import {bookForArt} from '../dist/game/dao-rules.js';
import {ARTS} from '../dist/game/arts.js';
import {GIFTS,MERIDIANS,PHYSIQUES} from '../dist/game/traits.js';
import {SCROLLS} from '../dist/game/scrolls.js';
import {AREAS} from '../dist/game/world.js';
import {GOODS} from '../dist/game/items.js';
import {daoView,bookDialog} from '../dist/ui/dao-views.js';
const rendered=(c,tab,id)=>tab==='book'?bookDialog(c,id):daoView(c,{dao:{tab,filters:{},page:0}});

const fixture=name=>JSON.parse(readFileSync('tests/fixtures/'+name+'.json'));
function character(){
 const c=readSave(fixture('v0.2.0'));c.battle=null;c.stage=17;c.realmLevel=migratedLevel(c.stage);c.stones='100000';c.training=false;
 for(const id of Object.keys(GOODS))c.inventory[id]=1000;
 c.dao.resolve=20; // Fixture tests profession/study mechanics independently of preparation gates.
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c;
}
test('an in-flight V0.2 encounter settles to the rewards and RNG produced by the original V0.2 executable',()=>{
 const c=readSave(fixture('v0.2.0'));advance(c,c.lastAt+120000,true);
 for(const [k,v] of Object.entries(fixture('v0.2.0-settled')))assert.deepEqual(c[k],v,k);
});
test('first growth, repeated awakening of the same physique, talent levels, and failed awakening keep the right entitlements',()=>{
 const c=character(),id=Object.keys(PHYSIQUES).find(k=>k!==c.body&&PHYSIQUES[k].stage<=17),gift=Object.keys(GIFTS).find(k=>GIFTS[k].awaken<=17),points=c.dao.points;
 c.rng=1900;assert.equal(perform(c,'physique',id),false);assert.equal(c.dao.physique,c.body);
 c.rng=1;assert(perform(c,'physique',id));c.rng=1;perform(c,'physique',id);
 assert.equal(c.dao.points,points+1);assert.equal(c.dao.evolutions,2);
 perform(c,'gift',gift);assert.equal(c.dao.gifts[gift],1);assert.deepEqual(readSave(c),c);
 c.rng=1900;const roots=[...c.dao.roots];assert.equal(perform(c,'root','loi'),false);assert.deepEqual(c.dao.roots,roots);
});
test('perfect breakthrough requires time and learning an element survives offline and a reload',()=>{
 const c=character(),t=c.lastAt;c.realmLevel=10;c.qi=String(advanceInfo(c).need);perform(c,'mode','perfect');
 assert.equal(advanceInfo(c).ready,false);perform(c,'study',c.root);advance(c,t+59999,true);assert.equal(advanceInfo(c).ready,false);
 advance(c,t+60000,true);assert.equal(c.dao.elementStudy[c.root],1);assert(advanceInfo(c).ready);assert.deepEqual(readSave(c),c);
});
test('quest, encounter and unlocked guide are persistent, single-grant state',()=>{
 const c=character();perform(c,'learn','sword1');c.journey.visits.village=2;assert.throws(()=>perform(c,'quest','scribe'));
 c.journey.visits.village=3;perform(c,'quest','scribe');assert.throws(()=>perform(c,'quest','scribe'));assert.equal(c.dao.library.spell1.copies,1);
 c.dao.seen.library=true;assert(!rendered(c,'library').includes('data-act="daoSeen:library"'));assert.deepEqual(readSave(c),c);
});
test('personal automation budgets preserve materials and target the chosen channel',()=>{
 const c=character(),id=Object.keys(MERIDIANS)[1];c.dao.auto.meridian=true;c.dao.channelTarget=id;
 c.dao.autoRules={channel:{max:1,reserve:0,budget:100,keepItems:1000,count:0,spent:0}};
 const t=c.lastAt;advance(c,t+65000,true);assert.equal(c.dao.uses,0);
 c.dao.autoRules.channel.keepItems=2;advance(c,t+245000,true);assert.equal(c.dao.channels[id],1);assert.equal(c.dao.uses,1);assert.deepEqual(readSave(c),c);
});
test('learning, practice and journal remain bounded over 10 minutes through 365 days',()=>{
 for(const minutes of [10,30,60,1440,10080,43200,129600,525600]){
  const c=character();perform(c,'learn','sword1');perform(c,'slot','sword1','heart');
  perform(c,'auto','practice');perform(c,'auto','mastery');c.training=true;const t=c.lastAt+minutes*60000;
  const report=advance(c,t,true);assert(report.dao.xp>0&&report.dao.xp<=1200);assert(report.ms<=86400000);
  const snapshot=structuredClone(c);assert.equal(advance(c,t,true),null);assert.deepEqual(c,snapshot);readSave(c);
 }
});
test('600 seeded path encounters cover short battles, elites, bosses, three difficulties and reload validation',t=>{
 const region=AREAS.glacier,elapsed=new Set(),results=new Set(),byPath={};
 for(const path of Object.keys(PATHS))for(const difficulty of ['easy','normal','hard'])for(const opponent of [region.enemies[0],region.enemies[3],region.boss,AREAS.village.enemies[0]])for(let seed=1;seed<=5;seed++){
  const c=character();c.difficulty=difficulty;c.rng=seed*131;c.dao.awake=2;c.dao.wisdom=30;perform(c,'primary',path);perform(c,'learn',path+'2');perform(c,'art',path+'Art1');
  c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area=opponent===AREAS.village.enemies[0]?'village':'glacier';c.journey.visits[c.journey.area]=5;
  const at=c.lastAt;startBattle(c,opponent,at);const encounter=c.battle;advance(c,at+600);if(c.battle)readSave(c);advance(c,at+120000,true);
  assert(!c.battle);const record=c.journey.lastFight;assert(record.elapsed<=90000);elapsed.add(record.elapsed);results.add(record.result);readSave(c);
  const total=byPath[path]??={wins:0,time:0,pills:0};total.wins+=Number(record.result==='win');total.time+=record.elapsed;
  total.pills+=encounter.pills;
 }
 assert(elapsed.size>10);assert(results.size>1);
 for(const [key,totals] of Object.entries(byPath))t.diagnostic([PATHS[key].name,totals.wins,(totals.time/60000).toFixed(1),totals.pills].join(' | '));
});
test('all catalog dialogues and each complete character tab render for a migrated player',()=>{
 const c=character();
 for(const key of Object.keys(SCROLLS))assert(rendered(c,'book',key).includes(SCROLLS[key].name));
 for(const tab of ['library','books','arts','paths','roots','gifts','channels','study','legacy','builds']){
  const html=rendered(c,tab);assert(!html.includes('undefined'),tab);assert(html.includes('data-act="daoTab:'+tab+'"'));
 }
 assert(Object.keys(ARTS).length===60);
});

test('all sixty abilities can be learned from their source and persisted in a live combat snapshot',()=>{
 for(const id of Object.keys(ARTS)){
  const c=character();c.stage=40;c.realmLevel=migratedLevel(c.stage);c.dao.wisdom=45;c.dao.awake=2;perform(c,'primary','chaos');
  const src=bookForArt[id];grantBook(c,src);perform(c,'learn',src);perform(c,'art',id);perform(c,'rule',id,'ready');
  c.hp=stats(c).hp;c.journey.mp=stats(c).mana;startBattle(c,'wolf',c.lastAt);
  const snapshot=readSave(c).battle.daoCombat.skills[0];
  assert.equal(snapshot.id,id);assert.equal(snapshot.source,SCROLLS[src].name);assert(snapshot.mp>0&&snapshot.cd>0);
 }
});
test('every school can farm and settle the offline session once with resource and encounter limits',()=>{
 for(const path of Object.keys(PATHS)){
  const c=character();c.dao.awake=2;c.dao.wisdom=30;perform(c,'primary',path);perform(c,'learn',path+'2');perform(c,'art',path+'Art1');
  c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area='village';c.journey.farm.max=4;c.journey.farm.needPills=false;
  const t=c.lastAt;startFarm(c,t);advance(c,t+86400000,true);
  assert.equal(c.journey.farm.active,false);assert.equal(c.journey.farm.session.battles,4);
  const saved=readSave(c);assert.equal(advance(c,t+86400000,true),null);assert.deepEqual(c,saved);
 }
});
test('early, middle and late builds combine school arts and a secondary school at equivalent equipment',t=>{
 let total=0;
 for(const [stage,area,numbers] of [[5,'mountain',[2]],[13,'ember',[2,4,6]],[37,'altar',[4,9,10]]]){
  let battles=0,wins=0,pills=0,seconds=0,netMp=0;
  const z=AREAS[area];
  for(const [index,path] of Object.keys(PATHS).entries()){
   if(path==='chaos'&&stage<17)continue;
   const secondary=Object.keys(PATHS)[(index+2)%9];
   for(const difficulty of ['normal','hard','inverse'])for(const foe of [z.enemies[0],z.enemies[3],z.boss])for(const seed of [3,61]){
    const c=character();c.stage=stage;c.realmLevel=migratedLevel(c.stage);c.difficulty=difficulty;c.rng=seed;c.dao.awake=2;c.dao.wisdom=35;
    perform(c,'primary',path);if(stage>=13)perform(c,'secondary',secondary);
    for(const [i,n] of numbers.entries()){
     const id=(stage>=13&&i===1?secondary:path)+n,book=SCROLLS[id];
     if(book.root&&!c.dao.roots.includes(book.root))c.dao.roots.push(book.root);
     grantBook(c,id);perform(c,'learn',id);perform(c,'art',book.spell);
    }
    c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area=area;c.journey.visits[area]=5;
    const at=c.lastAt;startBattle(c,foe,at);const snapshot=c.battle,mp=snapshot.p.mp;
    advance(c,at+120000,true);assert(!c.battle);readSave(c);
    const last=c.journey.lastFight;assert(last.elapsed<=90000);
    battles++;wins+=Number(last.result==='win');pills+=snapshot.pills;seconds+=last.elapsed/1000;netMp+=mp-snapshot.p.mp;
   }
  }
  total+=battles;t.diagnostic([stage,battles,wins,(seconds/battles).toFixed(1),pills,(netMp/battles).toFixed(1)].join(' / '));
 }
 assert.equal(total,504);
});
