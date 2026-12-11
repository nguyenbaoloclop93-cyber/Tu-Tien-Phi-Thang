import test from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import * as m0 from '../dist/game/engine.js';
import * as m1 from '../dist/game/stats.js';
import * as m2 from '../dist/game/realm-level.js';
import * as m3 from '../dist/game/items.js';
import * as m4 from '../dist/game/companions.js';
import * as m5 from '../dist/game/codex.js';
import * as m6 from '../dist/game/combat.js';
import * as m7 from '../dist/game/world.js';
const modules={"engine":m0,"stats":m1,"realm-level":m2,"items":m3,"companions":m4,"codex":m5,"combat":m6,"world":m7};
// Expected values were generated once from the immutable published Site 7
// baseline d3e9eb483a569e58e06f41eea6ae179d12cf404b, not from this implementation.
// The user-authorized Beta cultivation transfer supersedes only cultivation
// rate/Qi/carry and breakthrough rules. Keep these original snapshots intact:
// unrelated Site combat/assets still compare to this independent baseline.
// Exact new cultivation is checked against the actual Beta-produced immutable
// fixture in sites-beta-cultivation-parity.test.js, never regenerated here.
// R4-09-12 separately corrects puppet recharge to two energy per second. The
// four enriched cases assert their exact new energy/fraction, then project only
// those two fields back to Site 7 for the original unchanged-system digest.
// R4 also retains the existing fractional pet Qi across frames. The same four
// cases assert exact elapsed-time totals before projecting only pet Qi/carry;
// full-state comparison established that no other fields changed in this fix.
// The original goldens below and the Beta cultivation oracle stay intact.
const r4RechargeCases={
 'twelve-hour-offline-boundary':{energy:1000,energyCarry:0,site7Energy:1000},
 'high-realm-large-existing-qi':{energy:383,energyCarry:578000,site7Energy:383},
 'simultaneous-v049-combat':{energy:333,energyCarry:0,site7Energy:340},
 'vietnam-midnight':{energy:106,energyCarry:666000,site7Energy:106}
};
const r4PetPracticeCases={
 'twelve-hour-offline-boundary':{qi:1015200,qiCarry:0,site7Qi:1015200},
 'high-realm-large-existing-qi':{qi:9074,qiCarry:496000,site7Qi:9074},
 'simultaneous-v049-combat':{qi:2038,qiCarry:750000,site7Qi:2032},
 'vietnam-midnight':{qi:78,qiCarry:325500,site7Qi:78}
};
const stateDigest=c=>createHash('sha256').update(JSON.stringify({inventory:c.inventory,systems:c.systems,companions:c.companions,codex:c.codex})).digest('hex');
function setupCase(mod,spec){
 const start=spec.start??1796876400233;
 const c=mod.engine.createCharacter({name:'Mốc Site 7',avatar:'son',gender:'Nam',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:spec.hours?'custom':'normal',custom:spec.hours?{hours:spec.hours}:{},seed:'site7-golden/'+spec.name},start);
 c.id='site7-golden';c.stage=spec.stage;c.realmLevel=mod['realm-level'].migratedLevel(spec.stage);c.stones='10000000000000000000';c.carry=731;
 // The immutable Site 7 fixture owns only its original catalog. Newly added
 // cultivation pills must not be fabricated into that historical inventory.
 for(const key of Object.keys(mod.items.GOODS))if(mod.items.GOODS[key].effect!=='cultivation')c.inventory[key]=2000;
 if(spec.enriched){
  for(const [op,id] of [['petUnlock','bt_ex_0'],['puppetUnlock','pp_01'],['formUnlock','f_batQuai'],['artForge','na_coKinh']])mod.companions.performCompanion(c,op,id,start);
  c.systems.cave.chambers.tuLinhTran=2;c.systems.cave.chambers.linhTuyen=1;c.systems.marrow.rank=2;
  mod.codex.claimCodexMilestone(c,'goods',10,start);
 }
 if(spec.largeQi)c.qi='8'.repeat(300);
 c.hp=mod.stats.stats(c).hp;c.journey.mp=mod.stats.stats(c).mana;
 if(spec.combat){c.journey.area='valley';c.journey.visits.valley=3;c.journey.hidden.valley=true;mod.combat.startBattle(c,mod.world.AREAS.valley.hidden,start);}
 return {c,start};
}
function settleCase(mod,c,start,spec){
 let at=start;for(const ms of spec.parts){at+=ms;mod.engine.advance(c,at,!!spec.offline);}
}
function snapshot(mod,c,attempted){
 return {qi:c.qi,carry:c.carry,rng:c.rng,stones:c.stones,hp:c.hp,mp:c.journey.mp,stage:c.stage,realmLevel:c.realmLevel,worldMs:c.worldMs,wins:c.wins,attempted,stats:mod.stats.stats(c),stateDigest:stateDigest(c),battle:c.battle?{id:c.battle.id,rng:c.battle.rng,elapsed:c.battle.elapsed,nextP:c.battle.nextP,nextE:c.battle.nextE,hp:c.battle.p.hp,enemyHp:c.battle.e.hp}:null,lastFight:c.journey.lastFight?{result:c.journey.lastFight.result,elapsed:c.journey.lastFight.elapsed,loot:c.journey.lastFight.loot}:null};
}
function runCase(mod,spec){
 const {c,start}=setupCase(mod,spec);
 let attempted=null;
 if(spec.breakthrough){c.qi=String(mod.engine.advanceInfo(c).need);if(spec.rng!=null)c.rng=spec.rng;attempted=mod.engine.breakthrough(c,start);}
 settleCase(mod,c,start,spec);
 const row=snapshot(mod,c,attempted),recharge=r4RechargeCases[spec.name];
 if(recharge){
  const p=c.companions.puppets.pp_01;
  assert.deepEqual({energy:p.energy,energyCarry:p.energyCarry},{energy:recharge.energy,energyCarry:recharge.energyCarry},'R4 recharge '+spec.name);
  const historical=structuredClone(c);historical.companions.puppets.pp_01.energy=recharge.site7Energy;delete historical.companions.puppets.pp_01.energyCarry;
  const pet=c.companions.pets.bt_ex_0,practice=r4PetPracticeCases[spec.name];
  assert.deepEqual({qi:pet.qi,qiCarry:pet.qiCarry},{qi:practice.qi,qiCarry:practice.qiCarry},'R4 pet practice '+spec.name);
  historical.companions.pets.bt_ex_0.qi=practice.site7Qi;delete historical.companions.pets.bt_ex_0.qiCarry;
  row.stateDigest=stateDigest(historical);
 }
 return row;
}
function unchangedSystems(row){
 const {qi,carry,stats:{rate,...combatStats},...rest}=row;
 return {...rest,stats:combatStats};
}
const goldens=[
  {
    "spec": {
      "name": "fractional-wall-seconds-6-and-12",
      "stage": 0,
      "parts": [
        1,
        766,
        6,
        6000,
        12000,
        217
      ]
    },
    "expected": {
      "qi": "50402",
      "carry": 9531,
      "rng": 3436487662,
      "stones": "10000000000000000000",
      "hp": 100,
      "mp": 35,
      "stage": 0,
      "realmLevel": 0,
      "worldMs": 18990,
      "wins": 0,
      "attempted": null,
      "stats": {
        "accuracy": 0.96,
        "dodge": 0.04,
        "pierce": 0.015,
        "resist": 0.02,
        "leech": 0,
        "regen": 0,
        "statusResist": 0.06,
        "elemental": 0.055,
        "critDamage": 1.6,
        "hp": 100,
        "atk": 16,
        "def": 5,
        "speed": 10,
        "mana": 35,
        "stamina": 60,
        "spirit": 8,
        "crit": 0.1,
        "rate": 2.3760000000000003,
        "age": 16,
        "life": 80
      },
      "battle": null,
      "lastFight": null,
      "stateDigest": "40c656367784b3db354c8a9feee4c6662612d1f2346095eefd6f53e28ab0e259"
    }
  },
  {
    "spec": {
      "name": "six-hour-offline-boundary",
      "stage": 0,
      "hours": 6,
      "parts": [
        21600017
      ],
      "offline": true
    },
    "expected": {
      "qi": "51884710",
      "carry": 731,
      "rng": 655568843,
      "stones": "10000000000000000000",
      "hp": 100,
      "mp": 35,
      "stage": 0,
      "realmLevel": 0,
      "worldMs": 21600000,
      "wins": 0,
      "attempted": null,
      "stats": {
        "accuracy": 0.96,
        "dodge": 0.04,
        "pierce": 0.015,
        "resist": 0.02,
        "leech": 0,
        "regen": 0,
        "statusResist": 0.06,
        "elemental": 0.055,
        "critDamage": 1.6,
        "hp": 100,
        "atk": 16,
        "def": 5,
        "speed": 10,
        "mana": 35,
        "stamina": 60,
        "spirit": 8,
        "crit": 0.1,
        "rate": 2.7324,
        "age": 16,
        "life": 80
      },
      "battle": null,
      "lastFight": null,
      "stateDigest": "40c656367784b3db354c8a9feee4c6662612d1f2346095eefd6f53e28ab0e259"
    }
  },
  {
    "spec": {
      "name": "twelve-hour-offline-boundary",
      "stage": 13,
      "hours": 12,
      "parts": [
        43200173
      ],
      "offline": true,
      "enriched": true
    },
    "expected": {
      "qi": "3208246239",
      "carry": 31331,
      "rng": 30856852,
      "stones": "9999999999999999684",
      "hp": 961,
      "mp": 167,
      "stage": 13,
      "realmLevel": 1,
      "worldMs": 43200000,
      "wins": 0,
      "attempted": null,
      "stats": {
        "accuracy": 0.96,
        "dodge": 0.048,
        "pierce": 0.025,
        "resist": 0.0528,
        "leech": 0,
        "regen": 2,
        "statusResist": 0.0912,
        "elemental": 0.055,
        "critDamage": 1.6,
        "hp": 961,
        "atk": 167,
        "def": 64,
        "speed": 18,
        "mana": 167,
        "stamina": 99,
        "spirit": 34,
        "crit": 0.10500000000000001,
        "rate": 84.56368408358436,
        "age": 17,
        "life": 560
      },
      "battle": null,
      "lastFight": null,
      "stateDigest": "aa2100a5d06c84da9f1ae590a330ef70c07efb4d29ec1a1c73435167c6323aeb"
    }
  },
  {
    "spec": {
      "name": "high-realm-large-existing-qi",
      "stage": 40,
      "largeQi": true,
      "enriched": true,
      "parts": [
        333,
        6000,
        12000,
        123456
      ],
      "offline": true
    },
    "expected": {
      "qi": "888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888896731296578",
      "carry": 54731,
      "rng": 960295462,
      "stones": "9999999999999999684",
      "hp": 12845,
      "mp": 3550,
      "stage": 40,
      "realmLevel": 60,
      "worldMs": 141789,
      "wins": 0,
      "attempted": null,
      "stats": {
        "accuracy": 0.96,
        "dodge": 0.048,
        "pierce": 0.025,
        "resist": 0.0528,
        "leech": 0,
        "regen": 2,
        "statusResist": 0.0912,
        "elemental": 0.055,
        "critDamage": 1.6,
        "hp": 12845,
        "atk": 2111,
        "def": 663,
        "speed": 33,
        "mana": 3550,
        "stamina": 180,
        "spirit": 88,
        "crit": 0.10500000000000001,
        "rate": 61736.07472604151,
        "age": 16,
        "life": 3080
      },
      "battle": null,
      "lastFight": null,
      "stateDigest": "b64eb78adddb397afcfd955c41d513635e262658434a9d74b49cb38703ea367e"
    }
  },
  {
    "spec": {
      "name": "simultaneous-v049-combat",
      "stage": 9,
      "enriched": true,
      "combat": true,
      "parts": [
        133,
        467,
        600,
        1300,
        17000,
        97000
      ]
    },
    "expected": {
      "qi": "3637086",
      "carry": 57631,
      "rng": 2431275086,
      "stones": "9999999999999999801",
      "hp": 748,
      "mp": 106,
      "stage": 9,
      "realmLevel": 1,
      "worldMs": 116500,
      "wins": 1,
      "attempted": null,
      "stats": {
        "accuracy": 0.96,
        "dodge": 0.048,
        "pierce": 0.025,
        "resist": 0.0528,
        "leech": 0,
        "regen": 2,
        "statusResist": 0.0912,
        "elemental": 0.055,
        "critDamage": 1.6,
        "hp": 748,
        "atk": 132,
        "def": 53,
        "speed": 15,
        "mana": 106,
        "stamina": 87,
        "spirit": 26,
        "crit": 0.10500000000000001,
        "rate": 27.39341494945869,
        "age": 16,
        "life": 350
      },
      "battle": null,
      "lastFight": {
        "result": "win",
        "elapsed": 3824,
        "loot": {
          "stones": 117,
          "qi": "119000",
          "items": [
            "2 Vảy Hỏa Tích",
            "Mão Ngọc Liệt",
            "2 Mảnh Cổ Giáp",
            "1 Yêu đan",
            "Hộ Tâm Kính",
            "1 Ngọc Tâm Bí Cảnh"
          ],
          "count": 8,
          "quantities": {
            "mat07": 2,
            "mat14": 2,
            "beastCore": 1,
            "bossJade": 1
          },
          "shares": [
            {
              "transaction": "site7-golden/1/1796876400233/0",
              "id": "ambercentipede",
              "stones": 117
            }
          ]
        }
      },
      "stateDigest": "01a19dca72011b4ae067fe13e78398b5326acf5c30f94bb9eda1d5050b2de095"
    }
  },
  {
    "spec": {
      "name": "midcombat-free-minor-breakthrough",
      "stage": 9,
      "enriched": true,
      "combat": true,
      "breakthrough": true,
      "parts": [
        600,
        1200,
        6000,
        12000
      ]
    },
    "expected": {
      "qi": "846412",
      "carry": 40731,
      "rng": 3111412632,
      "stones": "9999999999999999801",
      "hp": 752,
      "mp": 107,
      "stage": 9,
      "realmLevel": 2,
      "worldMs": 19800,
      "wins": 1,
      "attempted": true,
      "stats": {
        "accuracy": 0.96,
        "dodge": 0.048,
        "pierce": 0.025,
        "resist": 0.0528,
        "leech": 0,
        "regen": 2,
        "statusResist": 0.0912,
        "elemental": 0.055,
        "critDamage": 1.6,
        "hp": 752,
        "atk": 134,
        "def": 53,
        "speed": 15,
        "mana": 107,
        "stamina": 87,
        "spirit": 26,
        "crit": 0.10500000000000001,
        "rate": 28.07806487265794,
        "age": 16,
        "life": 350
      },
      "battle": null,
      "lastFight": {
        "result": "win",
        "elapsed": 4630,
        "loot": {
          "stones": 117,
          "qi": "122000",
          "items": [
            "3 Vảy Hỏa Tích",
            "Quạt Thổ Cẩm",
            "1 Linh thảo",
            "2 Yêu đan",
            "1 Ngọc Tâm Bí Cảnh"
          ],
          "count": 8,
          "quantities": {
            "mat07": 3,
            "herb": 1,
            "beastCore": 2,
            "bossJade": 1
          },
          "shares": [
            {
              "transaction": "site7-golden/1/1796876400233/0",
              "id": "ambercentipede",
              "stones": 117
            }
          ]
        }
      },
      "stateDigest": "2861e5762a98da217ee033d9ae0a1bf527ce80b5ff248b5661c770969114f055"
    }
  },
  {
    "spec": {
      "name": "major-breakthrough-seeded",
      "stage": 0,
      "breakthrough": true,
      "rng": 1,
      "parts": [
        1,
        999,
        6000
      ]
    },
    "expected": {
      "qi": "22778",
      "carry": 731,
      "rng": 1015568748,
      "stones": "10000000000000000000",
      "hp": 112,
      "mp": 39,
      "stage": 1,
      "realmLevel": 1,
      "worldMs": 7000,
      "wins": 0,
      "attempted": true,
      "stats": {
        "accuracy": 0.96,
        "dodge": 0.04,
        "pierce": 0.015,
        "resist": 0.02,
        "leech": 0,
        "regen": 0,
        "statusResist": 0.06,
        "elemental": 0.055,
        "critDamage": 1.6,
        "hp": 112,
        "atk": 18,
        "def": 6,
        "speed": 10,
        "mana": 39,
        "stamina": 63,
        "spirit": 10,
        "crit": 0.1,
        "rate": 3.254169600000001,
        "age": 16,
        "life": 110
      },
      "battle": null,
      "lastFight": null,
      "stateDigest": "40c656367784b3db354c8a9feee4c6662612d1f2346095eefd6f53e28ab0e259"
    }
  },
  {
    "spec": {
      "name": "major-breakthrough-alternate-seed",
      "stage": 0,
      "breakthrough": true,
      "rng": 1000,
      "parts": [
        6,
        12,
        333
      ]
    },
    "expected": {
      "qi": "1142",
      "carry": 16131,
      "rng": 2678429223,
      "stones": "10000000000000000000",
      "hp": 112,
      "mp": 39,
      "stage": 1,
      "realmLevel": 1,
      "worldMs": 351,
      "wins": 0,
      "attempted": true,
      "stats": {
        "accuracy": 0.96,
        "dodge": 0.04,
        "pierce": 0.015,
        "resist": 0.02,
        "leech": 0,
        "regen": 0,
        "statusResist": 0.06,
        "elemental": 0.055,
        "critDamage": 1.6,
        "hp": 112,
        "atk": 18,
        "def": 6,
        "speed": 10,
        "mana": 39,
        "stamina": 63,
        "spirit": 10,
        "crit": 0.1,
        "rate": 3.254169600000001,
        "age": 16,
        "life": 110
      },
      "battle": null,
      "lastFight": null,
      "stateDigest": "40c656367784b3db354c8a9feee4c6662612d1f2346095eefd6f53e28ab0e259"
    }
  },
  {
    "spec": {
      "name": "vietnam-midnight",
      "stage": 13,
      "enriched": true,
      "start": 1796921999233,
      "parts": [
        3333
      ]
    },
    "expected": {
      "qi": "371815",
      "carry": 81931,
      "rng": 135183342,
      "stones": "9999999999999999684",
      "hp": 961,
      "mp": 167,
      "stage": 13,
      "realmLevel": 1,
      "worldMs": 3333,
      "wins": 0,
      "attempted": null,
      "stats": {
        "accuracy": 0.96,
        "dodge": 0.048,
        "pierce": 0.025,
        "resist": 0.0528,
        "leech": 0,
        "regen": 2,
        "statusResist": 0.0912,
        "elemental": 0.055,
        "critDamage": 1.6,
        "hp": 961,
        "atk": 167,
        "def": 64,
        "speed": 18,
        "mana": 167,
        "stamina": 99,
        "spirit": 34,
        "crit": 0.10500000000000001,
        "rate": 84.56368408358436,
        "age": 16,
        "life": 560
      },
      "battle": null,
      "lastFight": null,
      "stateDigest": "5e55cf307039da6e7c98b9003bb534bdc0dfcdc7eeeb596042ab49759618f0ff"
    }
  }
];
for(const {spec,expected} of goldens){
 if(!spec.breakthrough)test('Site 7 unchanged-system golden: '+spec.name,()=>{
  assert.deepEqual(unchangedSystems(runCase(modules,spec)),unchangedSystems(expected));
 });
 else if(spec.combat)test('Beta override preserves the Site battle after a rejected midcombat breakthrough',()=>{
  const {c,start}=setupCase(modules,spec);
  c.qi=String(modules.engine.advanceInfo(c).need);
  const before=structuredClone(c),control=structuredClone(c);
  assert.throws(()=>modules.engine.breakthrough(c,start));
  assert.deepEqual(c,before);
  settleCase(modules,c,start,spec);settleCase(modules,control,start,spec);
  assert.deepEqual(c,control);
  assert.equal(c.realmLevel,before.realmLevel);
  assert.equal(c.wins,1);assert.equal(c.journey.lastFight.result,'win');
 });
 else test('Beta novice override preserves Site assets and combat stats: '+spec.name,()=>{
  const {c,start}=setupCase(modules,spec);
  c.qi=String(modules.engine.advanceInfo(c).need);c.rng=spec.rng;
  const before=structuredClone(c);
  assert.equal(modules.engine.breakthrough(c,start),true);
  for(const key of ['qi','carry','rng','stones'])assert.equal(c[key],before[key],key);
  const paidInventory={...before.inventory,herb:before.inventory.herb-1};
  assert.deepEqual(c.inventory,paidInventory);
  for(const key of ['systems','companions','codex','expansion'])assert.deepEqual(c[key],before[key],key);
  settleCase(modules,c,start,spec);
  assert.equal(c.rng,spec.rng,'novice advancement and cultivation must not consume combat RNG');
  assert.equal(stateDigest(c),stateDigest({...before,inventory:paidInventory}));
  // Stage/vitals/combat stats/world clocks still match the original Site result;
  // RNG and the one-herb receipt are asserted explicitly above under Beta rules.
  const {rng:oldRng,stateDigest:oldDigest,...oldUnchanged}=unchangedSystems(expected);
  const {rng:newRng,stateDigest:newDigest,...newUnchanged}=unchangedSystems(snapshot(modules,c,true));
  assert.deepEqual(newUnchanged,oldUnchanged);
 });
}
