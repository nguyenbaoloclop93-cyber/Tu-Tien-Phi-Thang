import {newExpansion} from './expansion/state.js';
import {validExpansion} from './expansion/validate.js';
import {adoptLegacyCompanion} from './expansion/companions.js';
import {syncCollections} from './expansion/codex.js';
import {cultivationTarget} from './realm-level.js';
import {MAX_QI} from './qi-ledger.js';
import {accountStore,accountPref,accountId} from '../scope.js';
import {validTrades} from './trades/validate.js';
import {syncGrades} from './trades/effects.js';
import {newTrades} from './trades/state.js';
import {validDao,validDaoFight} from './validate-dao.js';
import {newDao} from './dao-state.js';
import {newJourney} from './adventure.js';
import {validAdventure,validBattle} from './validate-adventure.js';
import {VERSION, SAVE_VERSION, STAGES, ROOTS, ORIGINS, QUALITIES, AVATARS, GENDERS, TALENTS, BODIES, DIFFICULTIES, CUSTOM, ITEMS, MONSTERS, LOGS, RULES} from './data.js';
import {stats} from './engine.js';
const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const int = (x, min, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(x) && x >= min && x <= max;
const str = (x, min, max) => typeof x === 'string' && x.length >= min && x.length <= max;
const number = (x, l, h) => Number.isFinite(x) && x >= l && x <= h;
const has = (m, k) => typeof k === 'string' && Object.hasOwn(m, k);
// G8-R01: validate durable receipts before they can be replayed after a crash.
// Invalid primary data must trigger normal backup recovery, not brick settlement.
const offlineKeys=['elapsed','ms','wins','battles','pills','drops'];
const offlineDao=['insight','uses','points','base','xp','channels'];
const signedAmount=x=>typeof x==='string'&&/^-?(0|[1-9]\d{0,499})$/.test(x);
function validOfflineRun(value){
 if(value===undefined)return true;
 if(!obj(value)||value.version!==1||!obj(value.report))return false;
 const r=value.report;
 return offlineKeys.every(k=>int(r[k],0))&&r.ms<=r.elapsed
  &&['gain','earned','spent'].every(k=>amount(r[k]))&&signedAmount(r.stones)
  &&obj(r.dao)&&offlineDao.every(k=>Number.isSafeInteger(r.dao[k]))
  &&Object.keys(r.dao).every(k=>offlineDao.includes(k))
  &&Array.isArray(r.loot)&&r.loot.length<=2000&&r.loot.every(x=>str(x,1,1000))
  &&str(r.reason,0,500);
}
const amount = x => typeof x === 'string' && /^(0|[1-9]\d{0,499})$/.test(x);
import {migratedLevel,stageForLevel} from './realm-level.js';
const migrations = new Map([[0, c => ({...c, saveVersion: 1, gameVersion: VERSION, clockWarn: c.clockWarn ?? false, healCarry: c.healCarry ?? 0})]]);
migrations.set(1,c=>({...c,saveVersion:2,gameVersion:VERSION,journey:newJourney(c)}));
migrations.set(2,c=>({...c,saveVersion:3,gameVersion:VERSION,dao:newDao(c)}));
migrations.set(3,c=>({...c,saveVersion:4,gameVersion:VERSION,trades:newTrades()}));
migrations.set(4,c=>({...c,saveVersion:5,gameVersion:VERSION,realmLevel:migratedLevel(c.stage)}));
// New Qi rules allow balances above a gate target. Version 6 prevents older
// V5 clients from mistaking a legitimate accumulated balance for corruption.
migrations.set(5,c=>({...c,saveVersion:6}));
// V7 uses exact basis-point cultivation carry for realm-specific critical bonuses.
migrations.set(6,c=>({...c,saveVersion:7,carry:c.carry*100}));
// V8 adds independent loadouts; legacy readers must refuse rather than discard them.
migrations.set(7,c=>{const next={...c,saveVersion:8,expansion:newExpansion(c)};adoptLegacyCompanion(next);return next});
export class NewerSave extends Error {}
export function readSave(raw) {
  if (!obj(raw) || !int(raw.saveVersion, 0))throw Error('Bản lưu thiếu phiên bản dữ liệu.');
  if (raw.saveVersion > SAVE_VERSION)throw new NewerSave('Bản lưu thuộc phiên bản mới hơn. Hãy mở bằng phiên bản game tương thích.');
  if(raw.saveVersion<7&&!int(raw.carry,0,999))throw Error('Phần lẻ tu vi của bản lưu cũ không hợp lệ.');
  let c = structuredClone(raw);
  while (c.saveVersion < SAVE_VERSION) {
    const convert = migrations.get(c.saveVersion);
    if (!convert)throw Error('Chưa hỗ trợ phiên bản dữ liệu này.');
    c = convert(c)
  }
  if (raw.saveVersion === 5 && /^0\.4\.1-(dev\.\d+|rc\.1)$/.test(c.gameVersion)) {
    if (c.stage === 40 && c.realmLevel < 60) c.legacyStatFloor = 40;
    c.gameVersion = VERSION;
  }
  if (raw.saveVersion < SAVE_VERSION)c.gameVersion=VERSION;
  const ok = (c.legacyStatFloor === undefined || c.legacyStatFloor === 40 && c.stage === 40) &&
    (c.autoRetryAt === undefined || int(c.autoRetryAt, 0)) && obj(c) && str(c.gameVersion, 1, 30) && str(c.id, 1, 100) && str(c.name, 1, 26) && c.name.trim().length > 0 && str(c.seed, 1, 80) && GENDERS.includes(c.gender) && has(AVATARS, c.avatar) && has(ORIGINS, c.origin) && has(ROOTS, c.root) && has(BODIES, c.body) && has(TALENTS, c.talent) && has(DIFFICULTIES, c.difficulty) && has(QUALITIES, c.quality)
  && obj(c.custom) && Object.entries(CUSTOM).every(([k, [, lo, hi]]) => number(c.custom[k], lo, hi)) && int(c.rng, 0, 4294967295) && int(c.createdAt, 0) && int(c.lastAt, 0) && int(c.worldMs, 0) && int(c.stage, 0, STAGES.length - 1)
  && (c.stage === 0 ? c.realmLevel === 0 : int(c.realmLevel,1,60) && stageForLevel(STAGES[c.stage].realm,c.realmLevel) === c.stage)
  && amount(c.qi) && BigInt(c.qi) <= MAX_QI && amount(c.stones) && int(c.carry, 0, 99999) && int(c.hp, 0, Math.max(1000000, 200 * 2 ** c.stage)) && int(c.wins, 0) && int(c.failures, 0) && int(c.threshold, 20, 100) && typeof c.training === 'boolean' && typeof c.autoBreak === 'boolean' && typeof c.clockWarn === 'boolean' && int(c.healCarry, 0, RULES.healMs)
  && obj(c.inventory) && Object.keys(ITEMS).every(k => int(c.inventory[k], 0, 999999999)) && Array.isArray(c.logs) && c.logs.length <= RULES.maxLogs && c.logs.every(l => obj(l) && int(l.at, 0) && has(LOGS, l.type) && str(l.text, 1, 1000));
  const limits={minGrade:[1,5],stoneReserve:[0,999999999],pillReserve:[0,999999999],qiReserve:[0,Number.MAX_SAFE_INTEGER],maxRetries:[1,100],stopRank:[0,600]};
  const validPlan=c.breakPlan===undefined || (obj(c.breakPlan) && Object.entries(c.breakPlan).every(([k,v])=>
    ['autoMinor','autoPhase','autoMajor','optionalPill'].includes(k) ? typeof v==='boolean' : Object.hasOwn(limits,k) && int(v,...limits[k])));
  if (!validOfflineRun(c.offlineRun) || !validPlan || !ok || !validAdventure(c) || !validDao(c) || !validTrades(c) || !validExpansion(c) || c.hp > stats(c).hp || c.journey.mp>stats(c).mana)throw Error('Dữ liệu nhân vật không hợp lệ hoặc vượt giới hạn.');
  if (c.battle !== null) {
    const b = c.battle;
    if(b?.model===2){if(!validBattle(b,c)||!validDaoFight(b))throw Error('Trạng thái chiến đấu không hợp lệ.');return c}
    if (!obj(b) || !has(MONSTERS, b.id) || !int(b.hp, 1, b.max) || !int(b.max, 1, 1000000) || !int(b.round, 0, RULES.maxRounds - 1) || !int(b.left, 1, RULES.roundMs) || !str(b.last, 0, 300) || !int(b.enemyAtk, 1, 1000000) || !int(b.enemyDef, 0, 1000000) || !int(b.reward, 1, 1000000))throw Error('Dữ liệu trận đấu không hợp lệ.')
  }
  return c
}
export function selectCopy(row) {
  try {
    return {c: readSave(row.current), recovered: false}
  } catch (err) {
    if (err instanceof NewerSave)throw err;
    if (!row.backup)throw err;
    return {c: readSave(row.backup), recovered: true}
  }
}
let dbPromise;
function db() {
  if (!dbPromise)dbPromise = new Promise((resolve, reject) => {
    // Old builds must not write a backup over a concurrent study/training save.
    let blocked = false;
    const req = indexedDB.open(accountStore(), 2);
    req.onupgradeneeded = () => {
      for (const key of ['characters', 'preserved'])if (!req.result.objectStoreNames.contains(key))req.result.createObjectStore(key, {keyPath: 'id'})
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => {
      blocked = true;
      reject(Error('Hãy đóng thẻ game cũ rồi tải lại trang.'));
    };
    req.onsuccess = () => {
      if (blocked) { req.result.close(); return; }
      req.result.onversionchange = () => {
        req.result.close();
        dbPromise = null
      };
      const database=req.result;
      if(accountStore()!=='tu-tien-phi-thang'){resolve(database);return}
      // A second identity must never inherit a legacy database already claimed by its owner.
      const tx=database.transaction('preserved','readwrite'),store=tx.objectStore('preserved'),key='account-owner';
      const owner=store.get(key);
      owner.onsuccess=()=>{
        if(owner.result && owner.result.scope!==accountId()){tx.abort();return}
        if(!owner.result)store.add({id:key,scope:accountId()});
      };
      tx.oncomplete=()=>resolve(database);
      tx.onabort=tx.onerror=()=>{database.close();reject(Error('Kho nhân vật thuộc tài khoản đã xác minh khác.'))};
    }
  }).catch (e => {
    dbPromise = null;
    throw e
  });
  return dbPromise
}
async function trans(stores, mode, work) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const tx = mode==='readwrite'?database.transaction(stores,mode,{durability:'strict'}):database.transaction(stores,mode);
    let result, cause;
    const safe = fn => () => {
      try {
        fn()
      } catch (e) {
        cause = e;
        tx.abort()
      }
    };
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(cause || tx.error);
    tx.onabort = () => reject(cause || tx.error || Error('Không thể lưu nhân vật.'));
    work(tx, op => {
      result = op
    }, safe)
  })
}
export async function listSlots() {
  return trans(['characters'], 'readonly', (tx, done, safe) => {
    const req = tx.objectStore('characters').getAll();
    req.onsuccess = safe(() => done(req.result.map(row => {
      try {
        const {c} = selectCopy(row);
        return {id: c.id, name: c.name, stage: c.stage, realmLevel: c.realmLevel, avatar: c.avatar, lastAt: c.lastAt}
      } catch (e) {
        return {id: row.id, name: 'Ô lưu cần khôi phục', error: e.message}
      }
    }).sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0))))
  })
}
export async function addSlot(c) {
  const checked = readSave(c);
  await trans(['characters'], 'readwrite', (tx) => {
    tx.objectStore('characters').add({id: checked.id, current: checked, backup: structuredClone(checked)})
  });
  return checked
}
export async function editSlot(id, change) {
  return trans(['characters', 'preserved'], 'readwrite', (tx, done, safe) => {
    const os = tx.objectStore('characters'), req = os.get(id);
    req.onsuccess = safe(() => {
      if (!req.result)throw Error('Không tìm thấy ô nhân vật.');
      const row = req.result, {c, recovered} = selectCopy(row), before = structuredClone(c);
      if (recovered || row.current.saveVersion !== SAVE_VERSION)tx.objectStore('preserved').put({id: crypto.randomUUID(), slot: id, at: Date.now(), record: row});
      syncCollections(c,c.lastAt);
      const value = change(c);
      syncCollections(c,c.lastAt);
      if (c.id !== id)throw Error('Sai mã ô lưu.');
      c.gameVersion = VERSION;
      syncGrades(c);
      const checked = readSave(c);
      os.put({id, current: checked, backup: before});
      done({c: checked, value, recovered})
    })
  })
}
export async function rawSlot(id) {
  return trans(['characters'], 'readonly', (tx, done, safe) => {
    const req = tx.objectStore('characters').get(id);
    req.onsuccess = safe(() => done(req.result))
  })
}
export function pref(k, fallback = '') {
  try {
    return localStorage.getItem(accountPref(k)) ?? fallback
  } catch {
    return fallback
  }
}
export function setPref(k, v) {
  try {
    localStorage.setItem(accountPref(k), v)
  } catch {}
}
export function importCopy(raw) {
  const isSlot = obj(raw) && Object.hasOwn(raw, 'current') && Object.hasOwn(raw, 'backup');
  const c = isSlot ? selectCopy(raw).c : readSave(raw);
  c.id = crypto.randomUUID();
  return c
}

export async function preservedSlots(id){
 return trans(['preserved'],'readonly',(tx,done,safe)=>{
  const req=tx.objectStore('preserved').getAll();
  req.onsuccess=safe(()=>done(req.result.filter(v=>v.slot===id).sort((a,b)=>b.at-a.at)));
 });
}
