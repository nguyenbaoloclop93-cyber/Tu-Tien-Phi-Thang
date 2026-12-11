import {migratedLevel,stageForLevel} from '../dist/game/realm-level.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import vm from 'node:vm';
import {createCharacter, stats, advance, advanceInfo, breakthrough, startBattle, useItem, setTraining, log} from '../dist/game/engine.js';
import {readSave, selectCopy, NewerSave, importCopy} from '../dist/game/storage.js';
import {STAGES, ROOTS, DIFFICULTIES, ORIGINS, RULES, TALENTS, BODIES, VERSION} from '../dist/game/data.js';
import {ASCENSION_TRIALS,ascentInfo,startAscent,ascentChoice} from '../dist/game/ascension-trials.js';
const T = 1740000000000;
const make = (over = {}) => createCharacter({
  name: 'Thử nghiệm',
  avatar: 'son',
  gender: 'Không xác định',
  root: 'moc',
  body: 'pham',
  origin: 'pham',
  talent: 'minh',
  difficulty: 'normal',
  seed: 'thanh-van',
  ...over
}, T);
test('all supported origins, roots, bodies, talents and six difficulties produce valid independent slots', () => {
  const ids = new Set();
  for (const origin of Object.keys(ORIGINS))for (const root of Object.keys(ROOTS))for (const body of Object.keys(BODIES))for (const talent of Object.keys(TALENTS))for (const difficulty of Object.keys(DIFFICULTIES)) {
    const c = make({origin, root, body, talent, difficulty});
    readSave(c);
    assert(!ids.has(c.id));
    ids.add(c.id);
    assert.equal(c.stones, String(ORIGINS[origin].stones))
  }
});
test('world seed is reproducible while slot IDs are independent', () => {
  const a = make(), b = make();
  assert.equal(a.rng, b.rng);
  assert.equal(a.quality, b.quality);
  assert.notEqual(a.id, b.id)
});
test('training respects paused time, accumulates fixed-point progress and preserves tick partitions', () => {
  const a = make(), b = make();
  a.training = b.training = false;
  advance(a, T + 1500);
  assert.equal(a.qi, '0');
  setTraining(a, T + 1500);
  advance(b, T + 1500);
  setTraining(b, T + 1500);
  for (let i = 1;i <= 3000;i++)advance(b, T + 1500 + i);
  advance(a, T + 4500);
  assert.equal(a.qi, b.qi);
  assert.equal(a.carry, b.carry);
  assert(BigInt(a.qi) > 0n);
  setTraining(a, T + 4500);
  const q = a.qi;
  advance(a, T + 12000);
  assert.equal(a.qi, q)
});
test('eight hour limit, eighty percent rate, and idempotent return', () => {
  const a = make(), b = make();
  a.training = b.training = true;
  advance(a, T + 5000, false);
  advance(b, T + 5000, true);
  assert(Math.abs(Number(b.qi) / Number(a.qi) - .8) < .001);
  const r = advance(b, T + 86400000, true);
  assert.equal(r.ms, 8 * 3600000);
  const after = structuredClone(b);
  assert.equal(advance(b, T + 86400000, true), null);
  assert.deepEqual(b, after)
});
test('backwards clocks do not award resources or erase progress', () => {
  const c = make();
  const r = c.stones;
  advance(c, T - 2000, true);
  advance(c, T - 5000, true);
  assert.equal(c.lastAt, T);
  assert.equal(c.stones, r);
  assert.equal(c.logs.filter(l => l.text.includes('Đồng hồ')).length, 1)
});
test('Beta materials, paid gates and realm trials advance all 600 levels and retain the mortal ceiling', () => {
  const c = make();
  c.inventory.herb=0;
  assert.throws(() => breakthrough(c, T));
  c.inventory.herb=100;c.inventory.mat01=100;
  for (let i = 0;i < 600;i++) {
    c.qi = String(advanceInfo(c).need);
    c.stones = '999999';
    c.failures = 20;
    if(c.realmLevel===60){
      c.dao.resolve=100;c.dao.mind=100;
      const trial=ascentInfo(c);
      if(trial.available&&!trial.done){
        startAscent(c);
        for(const [,action] of ASCENSION_TRIALS[trial.realm].steps)ascentChoice(c,action);
      }
    }
    const gate=advanceInfo(c); if(gate.required)c.inventory[gate.id]=1;
    c.rng=1;
    assert(breakthrough(c, T));
    assert.equal(c.realmLevel, i % 60 + 1);
    assert.equal(c.hp, stats(c).hp);
    readSave(c)
  }
  c.qi = String(STAGES[40].target);
  assert.equal(advanceInfo(c).ready, false);
  assert.throws(() => breakthrough(c, T));
  assert.equal(STAGES.length, 41)
});
test('failed breakthrough is recoverable and charges no extra resources', () => {
  const c = make();
  c.stage=20;c.realmLevel=40;
  c.qi=String(advanceInfo(c).need);
  c.inventory.nascentSoulPill=10;
  c.rng = 1234;
  c.stones = '2000';
  let found = false;
  for (let i = 0;i < 100;i++) {
    const b = structuredClone(c);
    b.rng = 1000 * i + 1;
    if (!breakthrough(b, T)) {
      assert.equal(b.stage, 20);
      assert.equal(b.failures, 1);
      assert(BigInt(b.qi) > 0n && BigInt(b.qi) < BigInt(c.qi));
      assert.equal(BigInt(c.stones) - BigInt(b.stones), BigInt(STAGES[20].cost));
      assert(advanceInfo(b).chance > advanceInfo(c).chance);
      found = true;
      break
    }
  }
  assert(found)
});
test('auto-break only with user opt-in, threshold and affordable cost', () => {
  const c = make();
  c.training = true;
  advance(c, T + 60000);
  assert.equal(c.stage, 0);
  c.autoBreak = true;
  c.threshold = 100;
  advance(c, T + 180000, true);
  assert.equal(c.stage, 1);
  c.stones = '0';
  c.threshold = 20;
  advance(c, T + 360000, true);
  assert.equal(c.stage, 1)
});
test('automatic combat settles once, yields exact loot and supports withdrawal through HP gate', () => {
  const c = make();
  assert.throws(() => startBattle(c, 'golem', T));
  startBattle(c, 'wolf', T);
  assert.throws(() => startBattle(c, 'wolf', T));
  advance(c, T + 120000, true);
  assert.equal(c.battle, null);
  assert.equal(c.wins, 1);
  assert.equal(c.stones, '18');
  assert.equal(c.journey.lastFight.loot.stones, 6);
  assert(BigInt(c.journey.lastFight.loot.qi)>0n);
  assert.equal(c.journey.lastFight.result,"win");
  const after = JSON.stringify(c);
  advance(c, T + 120000, true);
  assert.equal(JSON.stringify(c), after);
  c.hp = 0;
  assert.throws(() => startBattle(c, 'wolf', T));
  advance(c, T + 240000);
  assert(c.hp > 0)
});
test('offline combat with partial first round matches live turn sequence', () => {
  const c = make();
  startBattle(c, 'wolf', T);
  advance(c, T + 700);
  const b = structuredClone(c);
  for (let i = 800;i <= 60000;i += 100)advance(c, T + i);
  advance(b, T + 60000, true);
  assert.equal(c.wins, b.wins);
  assert.equal(c.stones, b.stones);
  assert.deepEqual(c.inventory, b.inventory);
  assert.equal(c.hp, b.hp)
});
test('items heal, sell and grant real cultivation; failed use leaves item untouched', () => {
  const c = make();
  assert.throws(() => useItem(c, 'herb', false, T));
  assert.equal(c.inventory.herb, 1);
  c.hp = 5;
  useItem(c, 'herb', false, T);
  assert(c.hp > 5);
  c.inventory.essence = 2;
  useItem(c, 'essence', false, T);
  assert.equal(c.qi, '12000');
  useItem(c, 'essence', true, T);
  assert.equal(c.stones, '20');
  assert.throws(() => useItem(c, 'essence', true, T))
});
test('JSON round trip preserves all gameplay data, unknown extensions and 300-digit currency', () => {
  const c = make();
  c.stones = '9'.repeat(300);
  c.extensions = {future: {test: true}};
  assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))), c);
  const copy = importCopy(c);
  assert.notEqual(copy.id, c.id);
  assert.deepEqual({...copy, id: c.id}, c)
});
test('invalid imported data is rejected', () => {
  for (const data of [
    {stage: -1},
    {qi: 'Infinity'},
    {rng: NaN},
    {hp: 99999999},
    {root: '__proto__'},
    {inventory: {herb: -2, essence: 0}},
    {stones: '1e99'},
    {name: ' '},
    {custom: {rate: 0}},
    {battle: {id: 'wolf', left: 0}}
  ])assert.throws(() => readSave({...make(), ...data}))
});
test('recovery uses last good copy and blocks both corrupt or future-version saves', () => {
  const c = make();
  assert.deepEqual(selectCopy({current: {...c, qi: 'broken'}, backup: c}), {c, recovered: true});
  assert.throws(() => selectCopy({current: {...c, saveVersion: 999}, backup: c}), NewerSave);
  assert.throws(() => selectCopy({current: null, backup: null}))
});
test('migration is non-mutating and preserves resources, RNG, player identity, and active battle', () => {
  const raw=JSON.parse(readFileSync('tests/fixtures/v0.1.0.json','utf8'));
  const c=readSave(raw);
  const old=structuredClone(raw);old.saveVersion=0;delete old.healCarry;delete old.clockWarn;
  assert.deepEqual(readSave(old),c);
  assert.equal(old.saveVersion, 0);
  assert.equal(old.clockWarn, undefined)
});
test('custom difficulty influences activity and respects the selected offline cap', () => {
  const c = make({difficulty: 'custom'});
  const base = stats(c).rate;
  c.custom.rate = 2;
  c.custom.hours = 2;
  assert.equal(stats(c).rate, base * 2);
  assert.equal(advance(c, T + 86400000, true).ms, 7200000)
});
test('activity log retains newest records up to the configured boundary', () => {
  const c = make();
  for (let i = 0;i < 300;i++)log(c, 'system', 'Event ' + i, T + i);
  assert.equal(c.logs.length, RULES.maxLogs);
  assert.equal(c.logs[0].text, 'Event 299')
});
test('long horizon sessions at 10m, 30m, 1h, 1d, 7d, 30d, 90d, 365d remain valid', () => {
  const c = make();
  c.training = true;
  c.autoBreak = true;
  c.threshold = 50;
  const times = [600000, 1800000, 3600000, 86400000, 7 * 86400000, 30 * 86400000, 90 * 86400000, 365 * 86400000];
  for (const ms of times) {
    if (!c.battle)startBattle(c, 'wolf', c.lastAt);
    const r = advance(c, T + ms, true);
    assert(r.ms <= 28800000);
    readSave(c);
    assert(c.stage <= 40 && c.hp >= 0);
    const snapshot = JSON.stringify(c);
    advance(c, T + ms, true);
    assert.equal(snapshot, JSON.stringify(c))
  }
});
test('PWA caches game assets, forwards authenticated navigation and locks cold starts offline', async() => {
  const listeners = {};
  const map = new Map();
  const base = 'https://game.test/';
  const asUrl = req => req.url || req.href || String(req);
  const cache = {
    async addAll(reqs) {
      for (const r of reqs) {
        const p = new URL(r.url).pathname.replace(/^\//, '') || 'index.html';
        assert(existsSync('dist/' + p), p);
        map.set(r.url, readFileSync('dist/' + p, 'utf8'))
      }
    },
    async match(req) {
      return map.get(asUrl(req))
    }
  };
  const ctx = {
    URL,
    Request, Response,
    self: {
      location: new URL(base),
      registration: {scope: base},skipWaiting:async()=>{},
      clients: {claim: async() => {}},
      addEventListener: (name, fn) => listeners[name] = fn
    },
    caches: {open: async() => cache, keys: async() => []},
    fetch: async() => { throw Error('offline') }
  };
  vm.runInNewContext(readFileSync('dist/sw.js', 'utf8'), ctx);
  let p;
  listeners.install({waitUntil: x => p = x});
  await p;
  listeners.activate({waitUntil: x => p = x});
  await p;
  const request = async(url, mode) => {
    let result;
    listeners.fetch({request: {url: base + url, mode, method: 'GET'}, respondWith: x => result = x});
    return result
  };
  const closed=await request('', 'navigate');assert.equal(closed.status,503);
  const html=await closed.text();assert.match(html,/xác minh đăng nhập/);assert.doesNotMatch(html,/<script|id="app"/);
  for(const path of ['', 'index.html','access-check.json','signin-with-chatgpt','signout-with-chatgpt'])assert(!map.has(base+path));
  for(const path of ['access-check.json','signin-with-chatgpt','signout-with-chatgpt','callback'])assert.equal(await request(path,'cors'),undefined);
  ctx.fetch=async(req,opts)=>{assert.equal(opts.cache,'no-store');return new Response('platform login',{status:401})};
  assert.equal((await request('index.html','navigate')).status,401);
  assert((await request('game/engine.js', 'cors')).includes('createCharacter'));
  for (const icon of JSON.parse(readFileSync('dist/manifest.webmanifest')).icons)assert(map.has(new URL(icon.src, base).href));
  assert.equal(VERSION, JSON.parse(readFileSync('package.json')).version)
});

test('each cultivation second uses the Beta realm critical bonus and survives save/reload mid-second',()=>{
  const c=make();
  const rate=Math.round(stats(c).rate*1000);
  const payouts=new Set();
  for(let i=0;i<100;i++){
    c.qi='0';c.carry=0;
    const t=c.lastAt;
    const split=readSave(c);
    advance(split,t+350);
    const resumed=readSave(split);
    advance(resumed,t+1000);
    advance(c,t+1000);
    assert.equal(c.qi,resumed.qi);
    assert.equal(c.carry,resumed.carry);
    payouts.add(Number(c.qi));
  }
  assert.deepEqual(payouts,new Set([rate,Math.floor(rate*1.5)]));
});

test('an RC2 character retains either training preference and settles a saved interval once', () => {
  for (const training of [false, true]) {
    const old = make();
    old.gameVersion = '0.3.0-rc.2';
    old.training = training;
    const c = readSave(old);
    advance(c, T + 3250, true);
    assert.equal(c.training, training);
    assert.equal(BigInt(c.qi) > 0n, training);
    const settled = structuredClone(c);
    advance(c, c.lastAt, true);
    assert.deepEqual(c, settled);
  }
});

test('cultivation continues during an active fight and Beta breakthroughs wait until idle', () => {
  const c = make();
  c.autoBreak = true;
  c.qi = String(STAGES[0].target);
  c.stones = '10000';
  startBattle(c, 'wolf', T);
  const atkBefore = c.battle.p.s.atk;
  advance(c, T + 300);
  assert(c.battle);
  assert.equal(c.stage, 0);
  assert.equal(c.battle.p.s.atk, atkBefore);
  assert(BigInt(c.qi)>STAGES[0].target);
  const busy=structuredClone(c);
  assert.throws(()=>breakthrough(c,T+300));
  assert.deepEqual(c,busy);
  readSave(c);
  advance(c, T + 120000);
  assert.equal(c.battle, null);
  assert(c.stage >= 1);
});

test('cultivation accumulates continuously past the target and preserves excess at a paid minor gate', () => {
  const c = make();
  c.stage=stageForLevel(1,11);c.realmLevel=11;
  c.training = true;
  c.autoBreak = false;
  c.stones = '10000';
  const need = advanceInfo(c).need;
  c.qi = String(need);
  advance(c, T + 5000);
  assert(BigInt(c.qi) > need);
  const reloaded = readSave(c);
  assert.equal(reloaded.qi, c.qi);
  const excessBefore = BigInt(c.qi) - need;
  assert(breakthrough(c, T + 5000));
  assert.equal(BigInt(c.qi), excessBefore);
  c.inventory.essence = 1;
  const needAfter = advanceInfo(c).need;
  c.qi = String(needAfter);
  useItem(c, 'essence', false, T + 5000);
  assert(BigInt(c.qi) > needAfter);
});
