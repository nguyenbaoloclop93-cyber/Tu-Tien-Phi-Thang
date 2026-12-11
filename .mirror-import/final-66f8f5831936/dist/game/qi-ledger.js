// TTPT-EXP-001 V2: a single BigInt ledger for earned cultivation and per-gate expenses.
// The technical limit is far beyond attainable normal gameplay, but keeps JSON saves bounded.
export const MAX_QI = 10n ** 100n - 1n;
export const qiBalance = c => BigInt(c.qi);
export const remainingQi = (c, need) => qiBalance(c) - BigInt(need);
export function gainQi(c, amount) {
  const old = qiBalance(c);
  const added = BigInt(amount);
  if (added < 0n) throw Error('Tu vi nhận thêm không được âm.');
  // Site v0.4.10 accepted balances up to 500 digits. The Beta earning cap
  // applies to new gains, never to confiscating an already accepted balance.
  // Preserve over-cap balances exactly until ordinary spending brings them
  // below the cap; callers receive zero rather than a negative "gain".
  if (old >= MAX_QI) return 0n;
  const next = old + added > MAX_QI ? MAX_QI : old + added;
  c.qi = String(next);
  return next - old;
}
export function spendQi(c, need) {
  const cost = BigInt(need);
  if (cost < 0n || cost > qiBalance(c)) throw Error('Không đủ tu vi để đột phá.');
  c.qi = String(qiBalance(c) - cost);
}
// Loss is calculated only against the current gate's requirement, not the full bank.
export function loseGateQi(c, need, fraction) {
  const basis = BigInt(need), bps = BigInt(Math.round(fraction * 10000));
  if (bps < 0n || bps > 10000n) throw Error('Tỷ lệ tổn thất không hợp lệ.');
  const lost = basis * bps / 10000n;
  spendQi(c, lost);
  return lost;
}
export function qiProgress(c, target) {
  const t = BigInt(target), q = qiBalance(c);
  return !t ? 100 : Number((q < t ? q : t) * 10000n / t) / 100;
}
