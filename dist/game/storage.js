import {validCampaign} from './site-master/campaign.js';
import {validMasterOps} from './site-master/actions.js';
import {validOwnerEquipment} from './site-master/owner-equipment.js';
import {newExpansion} from './expansion/state.js';
import {validExpansion} from './expansion/validate.js';
import {adoptLegacyCompanion} from './expansion/companions.js';
import {syncCollections} from './expansion/codex.js';
import {cultivationTarget} from './realm-level.js';
import {accountStore,accountPref,accountId} from '../scope.js';
import {validTrades} from './trades/validate.js';
import {syncGrades} from './trades/effects.js';
import {newTrades} from './trades/state.js';
import {validDao,validDaoFight} from './validate-dao.js';
import {newDao} from './dao-state.js';
import {newJourney} from './adventure.js';
import {validAdventure,validBattle} from './validate-adventure.js';
import {settleRewardOverflow} from './reward-settlement.js';
import {validSystems} from './systems.js';
import {validCompanions} from './companions.js';
import {validCodex} from './codex.js';
import {validMissions,MISSION_CLOCK_POLICY} from './missions.js';
import {validStory} from './site-master/story.js';
import {STORY_STATE_VERSION} from './site-master/chapter-policy.js';
import {validMasterState} from './site-master/modifiers.js';
import {GEAR,GOODS,EQUIP_SLOTS} from './items.js';
import {VERSION, SAVE_VERSION, STAGES, ROOTS, ORIGINS, QUALITIES, AVATARS, GENDERS, TALENTS, BODIES, DIFFICULTIES, CUSTOM, ITEMS, MONSTERS, LOGS, RULES} from './data.js';
import {stats} from './engine.js';
import {validOptimization,ensureOptimization} from './optimization/state.js';
import {OPT_VERSION,CULTIVATION_RULESET} from './optimization/catalog.js';
import {validPhamGioi,PHAM_GIOI_VERSION} from './pham-gioi/state.js';
import {WRITER_LEASE_MS, WriterConflict, RevisionConflict, leaseStatus, makeLease, assertWriter, extendLease, retireLease, canResumeLease} from './save-session.js';
export {WRITER_LEASE_MS, WriterConflict, RevisionConflict} from './save-session.js';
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
const unsupportedCultivationPolicy=o=>obj(o)&&(int(o.version,2)&&o.cultivationRuleset!==CULTIVATION_RULESET
  ||o.cultivationRuleset!==undefined&&o.cultivationRuleset!==CULTIVATION_RULESET);
import {migratedLevel,stageForLevel} from './realm-level.js';
const migrations = new Map([[0, c => ({...c, saveVersion: 1, gameVersion: VERSION, clockWarn: c.clockWarn ?? false, healCarry: c.healCarry ?? 0})]]);
migrations.set(1,c=>({...c,saveVersion:2,gameVersion:VERSION,journey:newJourney(c)}));
migrations.set(2,c=>({...c,saveVersion:3,gameVersion:VERSION,dao:newDao(c)}));
migrations.set(3,c=>({...c,saveVersion:4,gameVersion:VERSION,trades:newTrades()}));
migrations.set(4,c=>({...c,saveVersion:5,gameVersion:VERSION,realmLevel:migratedLevel(c.stage)}));
// Preserve the established v6/v7/v8 save contracts when upgrading the Site.
// V6 permits accumulated Qi; V7 stores its fractional carry in 1/100000 units.
migrations.set(5,c=>({...c,saveVersion:6}));
migrations.set(6,c=>({...c,saveVersion:7,carry:c.carry*100}));
// V8 adds separate loadouts. Keep any existing extension data intact.
migrations.set(7,c=>{
  const next={...c,saveVersion:8,expansion:c.expansion===undefined?newExpansion(c):c.expansion};
  adoptLegacyCompanion(next);
  return next;
});
export class NewerSave extends Error {}
export function readSave(raw) {
  if (!obj(raw) || !int(raw.saveVersion, 0))throw Error('Bản lưu thiếu phiên bản dữ liệu.');
  if (raw.saveVersion > SAVE_VERSION)throw new NewerSave('Bản lưu thuộc phiên bản mới hơn. Hãy mở bằng phiên bản game tương thích.');
  if(obj(raw.dao?.breakthroughs)&&int(raw.dao.breakthroughs.version,2))throw new NewerSave('Biên nhận đột phá thuộc phiên bản mới hơn. Hãy giữ nguyên bản lưu.');
  if([raw.battle?.combatEvents,raw.journey?.lastFight?.combatEvents].some(s=>obj(s)&&int(s.version,2)))throw new NewerSave('Biên nhận chiến đấu thuộc phiên bản mới hơn. Hãy giữ nguyên bản lưu.');
  if(obj(raw.offlineRun)&&int(raw.offlineRun.version,2))throw new NewerSave('Báo cáo ngoại tuyến thuộc phiên bản mới hơn. Hãy giữ nguyên tiến trình đã quyết toán.');
  if(obj(raw.battle)&&int(raw.battle.masterRules,3))throw new NewerSave('Trận chiến thuộc bộ luật mới hơn. Hãy giữ nguyên bản lưu và mở bản game tương thích.');
  if(obj(raw.missions?.story)&&int(raw.missions.story.version,STORY_STATE_VERSION+1))throw new NewerSave('Chương truyện thuộc phiên bản mới hơn. Hãy giữ nguyên bản lưu và mở bản game tương thích.');
  if(obj(raw.missions?.clock)&&typeof raw.missions.clock.policy==='string'&&raw.missions.clock.policy!==MISSION_CLOCK_POLICY)throw new NewerSave('Bộ lịch nhiệm vụ trong bản lưu chưa được hỗ trợ. Hãy giữ bản gốc và mở bằng phiên bản tương thích.');
  for(const section of [raw.cultivationPills,raw.journey?.masterBattle,raw.missions?.campaign,raw.masterOps,raw.ownerEquipment,raw.companions?.master,raw.dao?.masterSkills,raw.dao?.masterTraits,raw.battle?.ownerRuntime,raw.battle?.masterRuntime,...(Array.isArray(raw.journey?.gear)?raw.journey.gear.map(g=>g?.ownerUpgrades):[])])
    if(obj(section)&&int(section.version,2))throw new NewerSave('Dữ liệu đan dược hoặc tiến trình mới hơn phiên bản ứng dụng. Hãy giữ nguyên bản lưu và mở bản game tương thích.');
  if(obj(raw.master)&&int(raw.master.version,3))throw new NewerSave('Thuộc tính thuộc bộ luật mới hơn. Hãy giữ nguyên bản lưu.');
  if(obj(raw.phamGioi)&&int(raw.phamGioi.version,PHAM_GIOI_VERSION+1))throw new NewerSave('Dữ liệu Phàm Giới thuộc phiên bản mới hơn. Hãy giữ nguyên bản lưu.');
  for(const section of [raw.phamGioi?.resources,raw.phamGioi?.resources?.production,raw.phamGioi?.resources?.economy,raw.phamGioi?.resources?.daoPlanner,raw.phamGioi?.workflows,raw.phamGioi?.workflows?.active?.policy,raw.phamGioi?.workflows?.active?.report,raw.phamGioi?.workflows?.active?.report?.samples,...(Array.isArray(raw.phamGioi?.workflows?.library)?raw.phamGioi.workflows.library.map(p=>p?.policy):[]),raw.phamGioi?.equipment?.audit,raw.phamGioi?.combat,raw.phamGioi?.companions,raw.phamGioi?.companions?.operations,raw.phamGioi?.progress?.metrics,raw.battle?.progressEvidence,raw.battle?.companionRuntime,raw.optimization?.companionExpedition?.development])
    if(obj(section)&&int(section.version,2))throw new NewerSave('Một hệ thống Phàm Giới dùng phiên bản dữ liệu mới hơn. Hãy giữ nguyên bản lưu và các phần thưởng đang chờ.');
  if (obj(raw.optimization) && int(raw.optimization.version, 1) && raw.optimization.version > OPT_VERSION)
    throw new NewerSave('Dữ liệu tự động hóa thuộc phiên bản mới hơn. Hãy mở bằng phiên bản game tương thích.');
  if (unsupportedCultivationPolicy(raw.optimization))
    throw new NewerSave('Bộ luật tu luyện trong bản lưu chưa được phiên bản này hỗ trợ. Hãy giữ bản gốc và mở bằng phiên bản tương thích.');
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
  // Recovery exports labelled v8 may predate independent loadout fields.
  // Add only an absent section; retain supplied and unknown fields unchanged.
  if(c.expansion===undefined){c.expansion=newExpansion(c);adoptLegacyCompanion(c)}
  if (raw.saveVersion < SAVE_VERSION)c.gameVersion=VERSION;
  const ok = (c.legacyStatFloor === undefined || c.legacyStatFloor === 40 && c.stage === 40) &&
    (c.autoRetryAt === undefined || int(c.autoRetryAt, 0)) && obj(c) && str(c.gameVersion, 1, 30) && str(c.id, 1, 100) && str(c.name, 1, 26) && c.name.trim().length > 0 && str(c.seed, 1, 80) && GENDERS.includes(c.gender) && has(AVATARS, c.avatar) && has(ORIGINS, c.origin) && has(ROOTS, c.root) && has(BODIES, c.body) && has(TALENTS, c.talent) && has(DIFFICULTIES, c.difficulty) && has(QUALITIES, c.quality)
  && obj(c.custom) && Object.entries(CUSTOM).every(([k, [, lo, hi]]) => number(c.custom[k], lo, hi)) && int(c.rng, 0, 4294967295) && int(c.createdAt, 0) && int(c.lastAt, 0) && int(c.worldMs, 0) && int(c.stage, 0, STAGES.length - 1)
  && (c.stage === 0 ? c.realmLevel === 0 : int(c.realmLevel,1,60) && stageForLevel(STAGES[c.stage].realm,c.realmLevel) === c.stage)
  && amount(c.qi) && amount(c.stones) && int(c.carry, 0, 99999) && int(c.hp, 0, Math.max(1000000, 200 * 2 ** c.stage)) && int(c.wins, 0) && int(c.failures, 0) && int(c.threshold, 20, 100) && typeof c.training === 'boolean' && typeof c.autoBreak === 'boolean' && typeof c.clockWarn === 'boolean' && int(c.healCarry, 0, RULES.healMs)
  && obj(c.inventory) && Object.keys(ITEMS).every(k => int(c.inventory[k], 0, 999999999)) && Array.isArray(c.logs) && c.logs.length <= RULES.maxLogs && c.logs.every(l => obj(l) && int(l.at, 0) && has(LOGS, l.type) && str(l.text, 1, 1000));
  const limits={minGrade:[1,5],stoneReserve:[0,999999999],pillReserve:[0,999999999],qiReserve:[0,Number.MAX_SAFE_INTEGER],maxRetries:[1,100],stopRank:[0,600]};
  const validPlan=c.breakPlan===undefined || (obj(c.breakPlan) && Object.entries(c.breakPlan).every(([k,v])=>
    ['autoMinor','autoPhase','autoMajor','optionalPill'].includes(k) ? typeof v==='boolean' : Object.hasOwn(limits,k) && int(v,...limits[k])));
  const validSys=c.systems===undefined || validSystems(c.systems);
  const validComp=c.companions===undefined || validCompanions(c.companions);
  const validCx=c.codex===undefined || validCodex(c.codex);
  const validMs=c.missions===undefined || validMissions(c.missions);
  const validStoryData=c.missions?.story===undefined || validStory(c.missions.story,c.missions?.campaign);
  if (!validCampaign(c) || !validMasterOps(c) || !validOwnerEquipment(c) || !validSys || !validComp || !validCx || !validMs || !validStoryData || !validMasterState(c.master) || !validOfflineRun(c.offlineRun) || !validPlan || !ok || !validAdventure(c) || !validDao(c) || !validTrades(c) || !validExpansion(c) || !validOptimization(c) || !validPhamGioi(c) || c.hp > stats(c).hp || c.journey.mp>stats(c).mana)throw Error('Dữ liệu nhân vật không hợp lệ hoặc vượt giới hạn.');
  if (c.battle !== null) {
    const b = c.battle;
    if(b?.model===2){if(!validBattle(b,c)||!validDaoFight(b))throw Error('Trạng thái chiến đấu không hợp lệ.');return c}
    if (!obj(b) || !has(MONSTERS, b.id) || !int(b.hp, 1, b.max) || !int(b.max, 1, 1000000) || !int(b.round, 0, RULES.maxRounds - 1) || !int(b.left, 1, RULES.roundMs) || !str(b.last, 0, 300) || !int(b.enemyAtk, 1, 1000000) || !int(b.enemyDef, 0, 1000000) || !int(b.reward, 1, 1000000))throw Error('Dữ liệu trận đấu không hợp lệ.')
  }
  return c
}
export function selectCopy(row) {
  const copy = raw => {
    const c = readSave(raw);
    if (row.id !== undefined && row.id !== c.id) throw Error('Mã nhân vật trong bản lưu không khớp.');
    return c;
  };
  try {
    return {c: copy(row.current), recovered: false}
  } catch (err) {
    if (err instanceof NewerSave)throw err;
    if (!row.backup)throw err;
    return {c: copy(row.backup), recovered: true}
  }
}
// Database versions fence old application code independently of the save format.
// V0.4.4 opened schema 2 and cannot reopen schema 3 to bypass writer leases.
export const DATABASE_VERSION = 3;
const heldWriters = new Map(), listeners = new Set();
let dbPromise, channel, pageOwner;
const wallAnchor = Date.now(), monotonicAnchor = globalThis.performance?.now() || 0;
let clockFloor = wallAnchor;
function now() {
  const monotonic = globalThis.performance ? wallAnchor + Math.floor(performance.now() - monotonicAnchor) : Date.now();
  clockFloor = Math.max(clockFloor, Date.now(), monotonic);
  return clockFloor;
}
function owner() { return pageOwner ||= crypto.randomUUID(); }
const handoffKey = id => 'ttpt.writer-handoff:' + JSON.stringify([accountStore(), id]);
export function prepareWriterHandoff(id) {
  const token = heldWriters.get(id);
  if (!token || token.lost) return false;
  try {
    sessionStorage.setItem(handoffKey(id), JSON.stringify({...token, version: 1, preparedAt: Date.now()}));
    return true;
  } catch { return false; }
}
function consumeHandoff(id) {
  try {
    const key = handoffKey(id), raw = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function emit(type, detail = {}) {
  const event = {type, ...detail};
  for (const listener of listeners) { try { listener(event); } catch {} }
  if (typeof globalThis.dispatchEvent === 'function' && typeof CustomEvent === 'function')
    globalThis.dispatchEvent(new CustomEvent('ttpt-storage-status', {detail: event}));
}
export function onStorageEvent(listener) {
  if (typeof listener !== 'function') throw new TypeError('Thiếu hàm nhận trạng thái lưu.');
  listeners.add(listener); return () => listeners.delete(listener);
}
function notifyWriter(lease) {
  // Notifications improve responsiveness; every write still checks IndexedDB.
  try { channel?.postMessage({type: 'writer-changed', id: lease.id, epoch: lease.epoch, owner: lease.owner}); } catch {}
}
function writerFailure(id, error) {
  if (error instanceof WriterConflict) {
    const token = heldWriters.get(id);
    if (token) token.lost = true;
    emit('writer-lost', {id, reason: error.reason, message: error.message});
  }
  throw error;
}
function connectNotifications() {
  if (channel || typeof BroadcastChannel !== 'function') return;
  channel = new BroadcastChannel(accountStore() + ':writer');
  channel.onmessage = ({data}) => {
    if (data?.type !== 'writer-changed') return;
    const token = heldWriters.get(data.id);
    if (token && (data.epoch > token.epoch || data.epoch === token.epoch && data.owner !== token.owner)) {
      token.lost = true; emit('writer-lost', {id: data.id, reason: 'lost'});
    }
  };
}
function db() {
  if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
    let blocked = false;
    const req = indexedDB.open(accountStore(), DATABASE_VERSION);
    req.onupgradeneeded = () => {
      for (const key of ['characters', 'preserved', 'leases', 'receipts'])
        if (!req.result.objectStoreNames.contains(key)) req.result.createObjectStore(key, {keyPath: 'id'});
      for (const key of ['preserved', 'receipts']) {
        const store = req.transaction.objectStore(key);
        if (!store.indexNames.contains('slot')) store.createIndex('slot', 'slot');
      }
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => {
      blocked = true;
      emit('upgrade-blocked');
      reject(Error('Hãy đóng thẻ game cũ rồi tải lại trang. Dữ liệu hiện có được giữ nguyên.'));
    };
    req.onsuccess = () => {
      if (blocked) { req.result.close(); return; }
      const database = req.result;
      database.onversionchange = () => {
        database.close(); dbPromise = null;
        for (const token of heldWriters.values()) token.lost = true;
        emit('versionchange', {readonly: true});
      };
      const ready = () => { connectNotifications(); resolve(database); };
      if (accountStore() !== 'tu-tien-phi-thang') { ready(); return; }
      // A second identity cannot inherit a claimed legacy database.
      const tx = database.transaction('preserved', 'readwrite', {durability: 'strict'});
      const store = tx.objectStore('preserved'), request = store.get('account-owner');
      request.onsuccess = () => {
        if (request.result && request.result.scope !== accountId()) { tx.abort(); return; }
        if (!request.result) store.add({id: 'account-owner', scope: accountId()});
      };
      tx.oncomplete = ready;
      tx.onabort = () => { database.close(); reject(Error('Kho nhân vật thuộc tài khoản đã xác minh khác.')); };
    };
  }).catch(error => { dbPromise = null; throw error; });
  return dbPromise;
}
function openReadonlyDatabase() {
  // A replaced/older app must still be able to export its data. Opening the
  // existing version without an upgrade request cannot restore write access.
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(accountStore());
    request.onupgradeneeded = () => request.transaction.abort();
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      if (accountStore() !== 'tu-tien-phi-thang') { resolve(database); return; }
      if (!database.objectStoreNames.contains('preserved')) { database.close(); reject(Error('Không thể xác minh chủ sở hữu kho dữ liệu.')); return; }
      const transaction = database.transaction('preserved', 'readonly');
      const owner = transaction.objectStore('preserved').get('account-owner');
      let matches = false;
      owner.onsuccess = () => { matches = owner.result?.scope === accountId(); };
      transaction.oncomplete = () => {
        if (matches) resolve(database);
        else { database.close(); reject(Error('Kho nhân vật thuộc tài khoản đã xác minh khác.')); }
      };
      transaction.onabort = () => { database.close(); reject(transaction.error); };
    };
  });
}
async function trans(stores, mode, work) {
  let database, readonlyFallback = false;
  try { database = await db(); }
  catch (error) {
    if (mode !== 'readonly' || error?.name !== 'VersionError') throw error;
    database = await openReadonlyDatabase(); readonlyFallback = true;
  }
  return new Promise((resolve, reject) => {
    let tx;
    try { tx = mode === 'readwrite' ? database.transaction(stores, mode, {durability: 'strict'}) : database.transaction(stores, mode); }
    catch (error) { if (readonlyFallback) database.close(); reject(error); return; }
    let result, cause;
    const safe = fn => () => {
      try { fn(); }
      catch (error) { cause ||= error; try { tx.abort(); } catch {} }
    };
    // Request success is not durability. Resolve only after the whole transaction
    // commits; quota/clone/validation errors abort current, backup and receipts.
    tx.oncomplete = () => { if (readonlyFallback) database.close(); resolve(result); };
    tx.onerror = event => { cause ||= event.target.error || tx.error; };
    tx.onabort = () => { if (readonlyFallback) database.close(); reject(cause || tx.error || Error('Không thể lưu nhân vật.')); };
    safe(() => work(tx, value => { result = value; }, safe))();
  });
}
const revisionOf = row => Number.isSafeInteger(row?.revision) && row.revision >= 0 ? row.revision : 0;
function nextRevision(row) {
  const next = revisionOf(row) + 1;
  if (!Number.isSafeInteger(next)) throw Error('Mã kiểm soát bản lưu đã đạt giới hạn an toàn.');
  return next;
}
function checkRevision(row, expected) {
  if (expected !== undefined && (!Number.isSafeInteger(expected) || expected < 0 || revisionOf(row) !== expected)) throw new RevisionConflict();
}
function preserve(tx, id, record, reason, extra = {}) {
  const archive = {id: crypto.randomUUID(), slot: id, at: now(), reason, record: structuredClone(record), ...extra};
  tx.objectStore('preserved').add(archive); return archive.id;
}
function guardWriter(tx, id, safe, work) {
  const request = tx.objectStore('leases').get(id);
  request.onsuccess = safe(() => {
    const lease = request.result, token = heldWriters.get(id), at = now();
    if (token?.lost) throw new WriterConflict('lost', leaseStatus(lease, token, at));
    if (token) {
      assertWriter(lease, token, at);
      tx.objectStore('leases').put(extendLease(lease, token, at));
    } else if (leaseStatus(lease, null, at).active) {
      throw new WriterConflict('occupied', leaseStatus(lease, null, at));
    }
    // Unleased tools perform one serialized transaction. Application sessions
    // acquire a persistent lease before settlement or player actions.
    work();
  });
}
function checkedRow(row, id) {
  if (!row) throw Error('Không tìm thấy ô nhân vật.');
  const selected = selectCopy(row);
  if (row.id !== id || selected.c.id !== id) throw Error('Mã nhân vật trong bản lưu không khớp.');
  return selected;
}
export async function listSlots() {
  return trans(['characters'], 'readonly', (tx, done, safe) => {
    const req = tx.objectStore('characters').getAll();
    req.onsuccess = safe(() => done(req.result.map(row => {
      try {
        const {c} = checkedRow(row, row.id);
        return {id: c.id, name: c.name, stage: c.stage, realmLevel: c.realmLevel, avatar: c.avatar, lastAt: c.lastAt};
      } catch (error) { return {id: row.id, name: 'Ô lưu cần khôi phục', error: error.message}; }
    }).sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0))));
  });
}
export async function addSlot(c) {
  const checked = readSave(c);
  ensureOptimization(checked,checked.lastAt);
  await trans(['characters', 'preserved'], 'readwrite', tx => {
    tx.objectStore('characters').add({id: checked.id, current: checked, backup: structuredClone(checked), revision: 1});
    if (c.saveVersion !== SAVE_VERSION) preserve(tx, checked.id, {id: c.id, current: c, backup: structuredClone(c)}, 'migration');
    else if(c.optimization?.version!==OPT_VERSION)preserve(tx,checked.id,{id:c.id,current:c,backup:structuredClone(c)},c.optimization?.version===5?'site-master-complete-upgrade':c.optimization?.version===4?'site-master-update':c.optimization?.version===3?'pham-gioi-r3-five-pack-upgrade':c.optimization?.version===2?'pham-gioi-r3-upgrade':'cultivation-beta-upgrade');
  });
  return checked;
}
export async function editSlot(id, change, options = {}) {
  if (typeof change !== 'function') throw new TypeError('Thiếu thao tác thay đổi nhân vật.');
  const {operationId, expectedRevision} = options;
  if (operationId !== undefined && (typeof operationId !== 'string' || !operationId.length || operationId.length > 128))
    throw new TypeError('Mã giao dịch không hợp lệ.');
  try {
    return await trans(['characters', 'preserved', 'leases', 'receipts'], 'readwrite', (tx, done, safe) => {
      guardWriter(tx, id, safe, () => {
        const os = tx.objectStore('characters'), request = os.get(id);
        request.onsuccess = safe(() => {
          const row = request.result, {c, recovered} = checkedRow(row, id);
          const apply = receipt => {
            if (receipt) { done({c, value: structuredClone(receipt.value), recovered, duplicate: true, revision: revisionOf(row)}); return; }
            checkRevision(row, expectedRevision);
            const before = structuredClone(c);
            const originalPreserved = recovered || row.current.saveVersion !== SAVE_VERSION;
            if (originalPreserved)
              preserve(tx, id, row, recovered ? 'automatic-recovery' : 'migration');
            syncCollections(c, c.lastAt);
            const value = change(c);
            if (value && typeof value.then === 'function') {
              // Consume a rejected async callback while rejecting the transaction.
              Promise.resolve(value).catch(() => {});
              throw Error('Thao tác lưu phải hoàn tất đồng bộ trong một giao dịch.');
            }
            // Do not retain a mutable value supplied by a caller after commit.
            const resultValue = structuredClone(value);
            syncCollections(c, c.lastAt);
            if (c.id !== id) throw Error('Sai mã ô lưu.');
            if (c.saveVersion !== SAVE_VERSION) throw Error('Thao tác chơi không thể thay đổi phiên bản dữ liệu.');
            c.gameVersion = VERSION; syncGrades(c);
            settleRewardOverflow(c,before);
            // Commit the supported policy marker atomically with the action.
            // Older Site readers refuse a policy marker newer than they support.
            ensureOptimization(c,c.lastAt);
            const checked = readSave(c), revision = nextRevision(row);
            if (!originalPreserved && before.optimization?.version !== OPT_VERSION && checked.optimization.version === OPT_VERSION)
              preserve(tx, id, row, before.optimization?.version===5?'site-master-complete-upgrade':before.optimization?.version===4?'site-master-update':before.optimization?.version===3?'pham-gioi-r3-five-pack-upgrade':before.optimization?.version===2?'pham-gioi-r3-upgrade':'cultivation-beta-upgrade');
            else if(!originalPreserved&&before.missions?.story?.version===1&&checked.missions?.story?.version===STORY_STATE_VERSION)
              preserve(tx,id,row,'story-chapter-endpoints-upgrade');
            os.put({...row, id, current: checked, backup: before, revision});
            if (operationId !== undefined) tx.objectStore('receipts').add({id: [id, operationId], slot: id, operationId, at: now(), revision, value: resultValue});
            done({c: checked, value: resultValue, recovered, revision, duplicate: false});
          };
          if (operationId === undefined) apply(null);
          else {
            const receipt = tx.objectStore('receipts').get([id, operationId]);
            receipt.onsuccess = safe(() => apply(receipt.result));
          }
        });
      });
    });
  } catch (error) { return writerFailure(id, error); }
}
export async function rawSlot(id) {
  return trans(['characters'], 'readonly', (tx, done, safe) => {
    const req = tx.objectStore('characters').get(id);
    req.onsuccess = safe(() => done(req.result));
  });
}
export async function acquireWriter(id, {takeover = false, ttlMs = WRITER_LEASE_MS} = {}) {
  const proof = consumeHandoff(id), navigationType = globalThis.performance?.getEntriesByType?.('navigation')?.[0]?.type;
  let resumed = false;
  const lease = await trans(['characters', 'leases'], 'readwrite', (tx, done, safe) => {
    const character = tx.objectStore('characters').get(id);
    character.onsuccess = safe(() => {
      if (!character.result) throw Error('Không tìm thấy ô nhân vật.');
      const request = tx.objectStore('leases').get(id);
      request.onsuccess = safe(() => {
        const at = now(), newOwner = owner();
        resumed = canResumeLease(request.result, proof, {owner: newOwner, navigationType, now: at});
        const next = makeLease(request.result, {id, owner: newOwner, nonce: crypto.randomUUID(),
          token: resumed ? undefined : heldWriters.get(id), takeover: takeover || resumed, now: at, ttlMs});
        tx.objectStore('leases').put(next); done(next);
      });
    });
  });
  const token = {id, owner: lease.owner, epoch: lease.epoch, nonce: lease.nonce};
  heldWriters.set(id, token); notifyWriter(lease);
  const status = {...leaseStatus(lease, token, now()), resumed};
  emit('writer-acquired', {id, ...status}); return status;
}
export async function renewWriter(id) {
  try {
    const lease = await trans(['leases'], 'readwrite', (tx, done, safe) => {
      const request = tx.objectStore('leases').get(id);
      request.onsuccess = safe(() => {
        const token = heldWriters.get(id);
        if (token?.lost) throw new WriterConflict('lost');
        const next = extendLease(request.result, token, now());
        tx.objectStore('leases').put(next); done(next);
      });
    });
    return leaseStatus(lease, heldWriters.get(id), now());
  } catch (error) { return writerFailure(id, error); }
}
export async function releaseWriter(id) {
  const token = heldWriters.get(id);
  if (!token) return false;
  const released = await trans(['leases'], 'readwrite', (tx, done, safe) => {
    const request = tx.objectStore('leases').get(id);
    request.onsuccess = safe(() => {
      const retired = retireLease(request.result, token, now());
      if (retired) tx.objectStore('leases').put(retired);
      done(retired);
    });
  });
  // Retain the ended token even after a voluntary release. Queued callbacks
  // from that session cannot fall back to unleased writes; explicit acquisition
  // and a fresh persisted read are required before another gameplay action.
  if (released) {
    token.lost = true; notifyWriter(released); emit('writer-released', {id});
  } else token.lost = true;
  return !!released;
}
export async function writerStatus(id) {
  return trans(['leases'], 'readonly', (tx, done, safe) => {
    const req = tx.objectStore('leases').get(id);
    req.onsuccess = safe(() => {
      const status = leaseStatus(req.result, heldWriters.get(id), now());
      if (heldWriters.get(id)?.lost) status.mine = false;
      done(status);
    });
  });
}
export function pref(k, fallback = '') {
  try { return localStorage.getItem(accountPref(k)) ?? fallback; } catch { return fallback; }
}
export function setPref(k, v) {
  try { localStorage.setItem(accountPref(k), v); } catch {}
}
function inputObject(raw) {
  if (typeof raw !== 'string') return raw;
  if (raw.length > 16 * 1024 * 1024) throw Error('Tệp nhập vượt giới hạn 16 MiB. Hãy giữ tệp gốc để kiểm tra.');
  try { return JSON.parse(raw.replace(/^\uFEFF/, '')); }
  catch { throw Error('Tệp nhập không phải JSON hợp lệ.'); }
}
function bytesOf(value) {
  try { return new TextEncoder().encode(JSON.stringify(value)).byteLength; } catch { return null; }
}
export class ImportCompatibilityError extends Error {
  constructor(issues) {
    super('Bản lưu Beta có nội dung chưa tương thích với Site: '+issues.join('; ')+'. Chưa nhập nhân vật; tệp gốc và các ô lưu hiện có được giữ nguyên. Giữ tệp này và tiếp tục nhân vật ở Beta cho đến khi có bộ chuyển đổi tương ứng.');
    this.name='ImportCompatibilityError';this.code='IMPORT_INCOMPATIBLE';this.issues=[...issues];
  }
}
function checkBetaImport(raw) {
  // Beta shares saveVersion 8 but has an alternate item/loadout catalog. Do not
  // silently drop its assets, clamp its vitals, or fall back to an older copy.
  // Future-version refusal still belongs to readSave and takes precedence.
  if(!obj(raw)||raw.saveVersion!==SAVE_VERSION||typeof raw.gameVersion!=='string'
    ||!/(?:^|[.-])beta(?:[.-]|$)/i.test(raw.gameVersion)
    ||obj(raw.master)&&int(raw.master.version,3)
    ||obj(raw.dao?.breakthroughs)&&int(raw.dao.breakthroughs.version,2)
    ||[raw.battle?.combatEvents,raw.journey?.lastFight?.combatEvents].some(s=>obj(s)&&int(s.version,2))
    ||obj(raw.optimization)&&int(raw.optimization.version,1)&&raw.optimization.version>OPT_VERSION
    ||obj(raw.missions?.story)&&int(raw.missions.story.version,STORY_STATE_VERSION+1)
    ||obj(raw.missions?.clock)&&typeof raw.missions.clock.policy==='string'&&raw.missions.clock.policy!==MISSION_CLOCK_POLICY
    ||[raw.cultivationPills,raw.journey?.masterBattle,raw.missions?.campaign,raw.masterOps,raw.ownerEquipment,raw.companions?.master,raw.dao?.masterSkills,raw.dao?.masterTraits,raw.battle?.ownerRuntime,raw.battle?.masterRuntime,...(Array.isArray(raw.journey?.gear)?raw.journey.gear.map(g=>g?.ownerUpgrades):[])].some(s=>obj(s)&&int(s.version,2))
    ||unsupportedCultivationPolicy(raw.optimization))return;
  const issues=[],names=values=>[...new Set(values)].slice(0,8).join(', ');
  const missingGoods=obj(raw.inventory)?Object.keys(raw.inventory).filter(id=>raw.inventory[id]>0&&!has(ITEMS,id)&&!has(GOODS,id)):[];
  if(missingGoods.length)issues.push('vật phẩm chưa có trong danh mục Site: '+names(missingGoods));
  const gear=Array.isArray(raw.journey?.gear)?raw.journey.gear:[];
  const missingGear=gear.filter(g=>obj(g)&&typeof g.base==='string'&&!has(GEAR,g.base)).map(g=>g.base);
  if(missingGear.length)issues.push('trang bị chưa có trong danh mục Site: '+names(missingGear));
  if(gear.some(g=>Array.isArray(g?.gems)&&g.gems.some(gem=>typeof gem==='string')))issues.push('ngọc trang bị dùng định dạng riêng của Beta');
  const missingSlots=obj(raw.journey?.equipped)?Object.keys(raw.journey.equipped).filter(id=>!has(EQUIP_SLOTS,id)):[];
  if(missingSlots.length)issues.push('ô trang bị riêng của Beta: '+names(missingSlots));
  const e=raw.expansion,owned=value=>obj(value)&&Object.keys(value).length>0;
  const loadouts=[];
  if(owned(e?.artifacts?.owned))loadouts.push('pháp bảo');
  if(owned(e?.formations?.owned))loadouts.push('trận pháp');
  if(owned(e?.companions?.beasts))loadouts.push('linh thú');
  if(owned(e?.companions?.puppets))loadouts.push('khôi lỗi');
  if(e?.companions?.egg||e?.companions?.expedition)loadouts.push('trứng hoặc chuyến đi linh thú');
  if(owned(e?.codex?.research))loadouts.push('nghiên cứu đồ giám');
  if(loadouts.length)issues.push('dữ liệu expansion cần chuyển sang hệ v0.4.9: '+loadouts.join(', '));
  try {
    const limit=stats(structuredClone(raw));
    if(Number.isFinite(raw.hp)&&raw.hp>limit.hp)issues.push('HP '+raw.hp+' vượt mức '+limit.hp+' theo thuộc tính Site');
    if(Number.isFinite(raw.journey?.mp)&&raw.journey.mp>limit.mana)issues.push('MP '+raw.journey.mp+' vượt mức '+limit.mana+' theo thuộc tính Site');
  } catch { /* Malformed general data is diagnosed by readSave below. */ }
  if(issues.length)throw new ImportCompatibilityError(issues);
}
export function previewImport(raw) {
  const original = inputObject(raw);
  const isSlot = obj(original) && Object.hasOwn(original, 'current') && Object.hasOwn(original, 'backup');
  checkBetaImport(isSlot?original.current:original);
  const selected = isSlot ? selectCopy(original) : {c: readSave(original), recovered: false};
  const source = isSlot ? selected.recovered ? 'backup' : 'current' : 'character';
  if(selected.recovered)checkBetaImport(original.backup);
  const fromVersion = isSlot ? original[source]?.saveVersion : original.saveVersion;
  return {character: selected.c, source, recovered: selected.recovered, migrated: fromVersion !== SAVE_VERSION,
    fromVersion, toVersion: SAVE_VERSION, bytes: bytesOf(original)};
}
export function importCopy(raw) {
  const c = previewImport(raw).character;
  c.id = crypto.randomUUID(); return c;
}
export async function importSlot(raw) {
  const original = inputObject(raw), preview = previewImport(original), c = preview.character;
  c.id = crypto.randomUUID();
  ensureOptimization(c,c.lastAt);
  await trans(['characters', 'preserved'], 'readwrite', tx => {
    tx.objectStore('characters').add({id: c.id, current: c, backup: structuredClone(c), revision: 1});
    preserve(tx, c.id, original, 'import-original', {source: preview.source, fromVersion: preview.fromVersion,
      ...(typeof raw === 'string' ? {sourceText: raw} : {})});
  });
  return c;
}
export async function preservedSlots(id) {
  return trans(['preserved'], 'readonly', (tx, done, safe) => {
    const req = tx.objectStore('preserved').index('slot').getAll(id);
    req.onsuccess = safe(() => done(req.result.sort((a, b) => b.at - a.at)));
  });
}
function assessment(raw, id) {
  try {
    const c = readSave(raw);
    if (c.id !== id) throw Error('Mã nhân vật không khớp.');
    return {valid: true, c};
  } catch (error) { return {valid: false, error: error.message, newer: error instanceof NewerSave}; }
}
function archiveCandidate(value, id) {
  if (!value || value.slot !== id) throw Error('Không tìm thấy bản lưu nguyên gốc của nhân vật.');
  const record = value.record;
  const candidate = obj(record) && Object.hasOwn(record, 'current') ? selectCopy(record).c : readSave(record);
  if (value.reason === 'import-original') candidate.id = id;
  if (candidate.id !== id) throw Error('Bản khôi phục không thuộc nhân vật này.');
  return candidate;
}
export async function inspectSlot(id) {
  return trans(['characters', 'preserved', 'leases'], 'readonly', (tx, done, safe) => {
    const current = tx.objectStore('characters').get(id), archives = tx.objectStore('preserved').index('slot').getAll(id), lease = tx.objectStore('leases').get(id);
    let row, history, writer, waiting = 3;
    const finish = () => {
      if (--waiting) return;
      if (!row) throw Error('Không tìm thấy ô nhân vật.');
      const a = assessment(row.current, id), b = assessment(row.backup, id), c = a.c || b.c;
      const preserved = history.filter(value => value.slot === id).sort((x, y) => y.at - x.at).map(value => {
        let valid = false, error = null;
        try { archiveCandidate(value, id); valid = true; } catch (issue) { error = issue.message; }
        return {id: value.id, at: value.at, reason: value.reason || 'legacy-preservation', valid, error,
          version: value.record?.current?.saveVersion ?? value.record?.saveVersion};
      });
      let status;
      try { status = leaseStatus(writer, heldWriters.get(id), now()); if (heldWriters.get(id)?.lost) status.mine = false; }
      catch (error) { status = {active: true, mine: false, error: error.message}; }
      done({id, name: c?.name || 'Ô lưu cần khôi phục', saveVersion: row.current?.saveVersion, gameVersion: row.current?.gameVersion,
        lastAt: c?.lastAt, revision: revisionOf(row), bytes: bytesOf(row), currentValid: a.valid, backupValid: b.valid,
        recoverable: !a.newer && (b.valid || preserved.some(value => value.valid)), newer: !!a.newer, error: a.error || null, writer: status, preserved});
    };
    current.onsuccess = safe(() => { row = current.result; finish(); });
    archives.onsuccess = safe(() => { history = archives.result; finish(); });
    lease.onsuccess = safe(() => { writer = lease.result; finish(); });
  });
}
export async function exportSlot(id) {
  // No validation and no writer lease: even unknown-version/corrupt originals
  // must remain downloadable, including every preserved migration/import copy.
  return trans(['characters', 'preserved', 'receipts'], 'readonly', (tx, done, safe) => {
    const current = tx.objectStore('characters').get(id), history = tx.objectStore('preserved').index('slot').getAll(id), receipts = tx.objectStore('receipts').index('slot').getAll(id);
    let row, preserved, operations, waiting = 3;
    const finish = () => {
      if (--waiting) return;
      if (!row) throw Error('Không tìm thấy ô nhân vật.');
      done({...row, exportMeta: {format: 'ttpt-slot', version: 1, exportedAt: now()},
        preserved: preserved.filter(value => value.slot === id), receipts: operations.filter(value => value.slot === id)});
    };
    current.onsuccess = safe(() => { row = current.result; finish(); });
    history.onsuccess = safe(() => { preserved = history.result; finish(); });
    receipts.onsuccess = safe(() => { operations = receipts.result; finish(); });
  });
}
export async function recoverSlot(id, {source = 'backup', expectedRevision} = {}) {
  if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) throw new RevisionConflict();
  try {
    return await trans(['characters', 'preserved', 'leases'], 'readwrite', (tx, done, safe) => {
      guardWriter(tx, id, safe, () => {
        const os = tx.objectStore('characters'), current = os.get(id);
        current.onsuccess = safe(() => {
          const row = current.result;
          if (!row) throw Error('Không tìm thấy ô nhân vật.');
          checkRevision(row, expectedRevision);
          // An old client may export a newer save, but must never downgrade it.
          if (assessment(row.current, id).newer) throw new NewerSave('Bản lưu thuộc phiên bản mới hơn. Hãy mở bằng phiên bản game tương thích.');
          const restore = candidate => {
            const c = readSave(candidate);
            if (c.id !== id) throw Error('Bản khôi phục không thuộc nhân vật này.');
            ensureOptimization(c,c.lastAt);
            const archiveId = preserve(tx, id, row, 'manual-recovery', {source});
            const revision = nextRevision(row);
            // The replaced original survives intact in preserved. Keep a valid
            // backup immediately so a second crash still has a usable copy.
            os.put({...row, id, current: c, backup: structuredClone(c), revision});
            done({c, recovered: true, revision, archiveId});
          };
          if (source === 'backup') restore(row.backup);
          else {
            const archived = tx.objectStore('preserved').get(source);
            archived.onsuccess = safe(() => {
              // Import archives retain their source ID; only that import's own
              // newly created slot can rebind it during explicit recovery.
              restore(archiveCandidate(archived.result, id));
            });
          }
        });
      });
    });
  } catch (error) { return writerFailure(id, error); }
}
