// The IndexedDB transaction is the authority. These pure helpers only decide
// whether a persisted lease and the caller's fencing token still agree.
export const WRITER_LEASE_MS = 30000;
const safeTime = value => Number.isSafeInteger(value) && value >= 0;
const text = value => typeof value === 'string' && value.length > 0 && value.length <= 160;

export class WriterConflict extends Error {
  constructor(reason = 'occupied', status = null) {
    const messages = {
      occupied: 'Nhân vật đang được chơi ở thẻ khác. Có thể xuất dữ liệu hoặc chủ động tiếp quản.',
      expired: 'Quyền ghi đã hết hạn. Hãy mở lại nhân vật để tiếp tục từ bản lưu mới nhất.',
      lost: 'Quyền ghi đã chuyển sang thẻ khác. Thẻ này đã dừng lưu; dữ liệu vẫn có thể xuất.',
      invalid: 'Thông tin quyền ghi không hợp lệ. Bản lưu được giữ nguyên để kiểm tra.'
    };
    super(messages[reason] || messages.lost);
    this.name = 'WriterConflict'; this.code = 'WRITER_CONFLICT';
    this.reason = reason; this.status = status;
  }
}

export class RevisionConflict extends Error {
  constructor() {
    super('Bản lưu đã thay đổi sau khi xem trước. Hãy tải lại thông tin trước khi khôi phục.');
    this.name = 'RevisionConflict'; this.code = 'REVISION_CONFLICT';
  }
}

export function validLease(lease) {
  return !!lease && typeof lease === 'object' && text(lease.id)
    && Number.isSafeInteger(lease.epoch) && lease.epoch >= 1
    && safeTime(lease.renewedAt) && safeTime(lease.expiresAt)
    && (lease.owner === null && lease.nonce === null && lease.expiresAt === 0
      || text(lease.owner) && text(lease.nonce) && lease.expiresAt > lease.renewedAt);
}

function clock(lease, now) {
  if (!safeTime(now)) throw new TypeError('Thời gian quyền ghi không hợp lệ.');
  // A clock moved backwards cannot lower the last committed lease time.
  return Math.max(now, lease?.renewedAt || 0);
}

function validate(lease) {
  if (lease !== undefined && lease !== null && !validLease(lease)) throw new WriterConflict('invalid');
}

export function sameToken(lease, token) {
  return !!lease && !!token && lease.id === token.id && lease.owner === token.owner
    && lease.epoch === token.epoch && lease.nonce === token.nonce;
}

export function canResumeLease(lease, proof, {owner, navigationType, now = Date.now()} = {}) {
  // A normal new tab (including one copied from an opener) must not consume a
  // handoff. Reload/back-forward may resume once using a still-current proof.
  if (!['reload','back_forward'].includes(navigationType) || !proof || proof.version !== 1
    || !safeTime(proof.preparedAt) || !safeTime(now) || now < proof.preparedAt
    || now - proof.preparedAt > 120000 || owner === proof.owner || !sameToken(lease, proof)) return false;
  return leaseStatus(lease, proof, now).mine;
}

export function leaseStatus(lease, token, now = Date.now()) {
  validate(lease);
  const active = !!lease?.owner && lease.expiresAt > clock(lease, now);
  return {active, mine: active && sameToken(lease, token), epoch: lease?.epoch || 0,
    expiresAt: lease?.expiresAt || 0, owner: lease?.owner || null};
}

export function makeLease(lease, {id, owner, nonce, token, takeover = false, now = Date.now(), ttlMs = WRITER_LEASE_MS}) {
  validate(lease);
  if (!text(id) || !text(owner) || !text(nonce) || !Number.isSafeInteger(ttlMs) || ttlMs < 1000 || ttlMs > 120000)
    throw new TypeError('Tham số quyền ghi không hợp lệ.');
  const status = leaseStatus(lease, token, now), at = clock(lease, now);
  if (lease && lease.id !== id) throw new WriterConflict('invalid');
  if (status.active && !status.mine && !takeover) throw new WriterConflict('occupied', status);
  const epoch = status.mine ? lease.epoch : (lease?.epoch || 0) + 1;
  if (!Number.isSafeInteger(epoch) || !Number.isSafeInteger(at + ttlMs)) throw new WriterConflict('invalid');
  return {id, owner, nonce: status.mine ? lease.nonce : nonce, epoch, renewedAt: at, expiresAt: at + ttlMs};
}

export function assertWriter(lease, token, now = Date.now()) {
  validate(lease);
  const status = leaseStatus(lease, token, now);
  if (!sameToken(lease, token)) throw new WriterConflict(status.active && !token ? 'occupied' : 'lost', status);
  if (!status.active) throw new WriterConflict('expired', status);
  return status;
}

export function extendLease(lease, token, now = Date.now(), ttlMs = WRITER_LEASE_MS) {
  assertWriter(lease, token, now);
  return makeLease(lease, {id: lease.id, owner: lease.owner, nonce: lease.nonce, token, now, ttlMs});
}

export function retireLease(lease, token, now = Date.now()) {
  validate(lease);
  if (!sameToken(lease, token)) return null;
  return {...lease, owner: null, nonce: null, renewedAt: clock(lease, now), expiresAt: 0};
}
