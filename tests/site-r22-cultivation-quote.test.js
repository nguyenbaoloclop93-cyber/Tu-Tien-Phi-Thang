import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {createHash} from 'node:crypto';
import {readSave} from '../dist/game/storage.js';
import {advanceInfo,masterCultivationRate} from '../dist/game/engine.js';
import {cultivationQuote,expectedCultivationQi,cultivationEtaSeconds} from '../dist/game/cultivation-quote.js';
import {cultivationOverview} from '../dist/game/pham-gioi/cultivation.js';
import {cultivation} from '../dist/ui/cultivate-view.js';
import {cultivationEstimate} from '../dist/ui/optimization-views.js';
import {phamGioiPage,cultivationEtaText} from '../dist/ui/pham-gioi-views.js';
import {formatN} from '../dist/game/data.js';

const captured=JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('./fixtures/r22-cultivation-display-before.json.gz',import.meta.url))));
const rows=Object.fromEntries(captured.cases.map(r=>[r.id,r]));
const copy=id=>readSave(structuredClone(rows[id].input));
const hash=b=>createHash('sha256').update(b).digest('hex');
const unchanged=(c,fn)=>{const before=structuredClone(c),v=fn();assert.deepEqual(c,before);return v;};
function freeze(x){if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;}

function reverseReviewedBattleChange(path,source){
 const patches=JSON.parse(fs.readFileSync(new URL('./fixtures/ttpt-live-battle-source-delta.json',import.meta.url),'utf8'));
 assert.ok(patches[path]?.length,path);
 for(const {current,previous} of patches[path]){
  assert.equal(source.split(current).length,2,path);
  source=source.replace(current,()=>previous);
 }
 return source;
}

test('reversing the reviewed live battle code and R22 export reproduces the pinned producer and reader bytes',()=>{
 const engine=reverseReviewedBattleChange('dist/game/engine.js',fs.readFileSync(new URL('../dist/game/engine.js',import.meta.url),'utf8'));
 assert.equal(engine.split('export function masterCultivationRate(c,offline){').length,2);
 assert.equal(hash(engine.replace('export function masterCultivationRate(c,offline){','function masterCultivationRate(c,offline){')),captured.sourceHashes['dist/game/engine.js']);
 const statsPath='dist/game/stats.js';
 assert.equal(hash(reverseReviewedBattleChange(statsPath,fs.readFileSync(new URL('../'+statsPath,import.meta.url),'utf8'))),captured.sourceHashes[statsPath]);
 const storagePath='dist/game/storage.js';
 assert.equal(hash(reverseReviewedBattleChange(storagePath,fs.readFileSync(new URL('../'+storagePath,import.meta.url),'utf8'))),captured.sourceHashes[storagePath]);
 for(const path of ['dist/game/cultivation-pills.js','dist/game/site-master/trait-sources.js','dist/game/site-master/stat-runtime.js','dist/game/qi-ledger.js'])assert.equal(hash(fs.readFileSync(new URL('../'+path,import.meta.url))),captured.sourceHashes[path],path);
});

test('R22 quote reuses the actual pre-pill rounded producer base, including capped Master effects',()=>{
 for(const id of ['plain','channels','rate','crit','both','masterCap','expiredMaster']){
  const row=rows[id],c=copy(id),q=unchanged(c,()=>cultivationQuote(c));
  const actualBase=BigInt(row.online[0].phamGioi.cultivation.detail.baseNumerator)/100n;
  assert.equal(q.baseRateMilli,String(actualBase),id);assert.equal(q.baseRateMilli,String(masterCultivationRate(c,false)),id);
  assert.equal(q.rateNumerator,String(actualBase*BigInt(10000+row.frame.rateBps)),id);assert.equal(q.rateDenominator,'10000');
 }
 const capped=cultivationQuote(copy('masterCap'));assert.equal(capped.baseRateMilli,'10546');assert.equal(capped.critical.chance,50);assert.equal(capped.critical.bonus,150);
});

test('R22 fractional pill critical chance is weighted once without reading the cultivation roll or battle RNG',()=>{
 const c=copy('both'),q=cultivationQuote(c);assert.equal(q.critical.chance,19.5);assert.equal(q.critical.bonus,100);
 // The frozen frame has 1,950 critical outcomes and 8,050 ordinary outcomes
 // per 10,000 equally likely ranks. This independently enumerated expectation
 // is not the actual income of any particular seeded one-second interval.
 const ordinary=BigInt(q.rateNumerator),critical=ordinary*2n;
 const expectedNumerator=ordinary*8050n+critical*1950n;
 assert.equal(expectedCultivationQi(q,1000),expectedNumerator/100000000n);
 const alternate=structuredClone(c);alternate.seed='different-stream';alternate.rng=1;assert.deepEqual(readSave(alternate),alternate);
 assert.deepEqual(unchanged(alternate,()=>cultivationQuote(alternate)),q);
 assert.notEqual(expectedCultivationQi(q,1000),BigInt(rows.both.online[5].qi)-BigInt(c.qi),'expectation is not labelled a sampled reward');
});

test('R22 actual engine expiry snapshots remove expired rate/crit contributions and stay pure',()=>{
 const before=copy('expiring'),rateExpired=readSave(rows.expiring.online[2]),bothExpired=readSave(rows.expiring.online[4]);
 const a=unchanged(before,()=>cultivationQuote(before)),b=unchanged(rateExpired,()=>cultivationQuote(rateExpired)),c=unchanged(bothExpired,()=>cultivationQuote(bothExpired));
 assert.equal(a.pillBoundaryMs,377);assert.equal(a.rateBps,2430);assert.equal(a.critical.chance,19.5);
 assert.equal(b.rateBps,0);assert.equal(b.critical.chance,19.5);assert.equal(b.pillBoundaryMs,246);
 assert.equal(c.rateBps,0);assert.equal(c.critical.chance,6);assert.equal(c.critical.bonus,55);assert.equal(c.pillBoundaryMs,null);
 assert.deepEqual(cultivationQuote(copy('expiredMaster')),cultivationQuote(copy('channels')));
});

test('R22 a valid old-realm buff is ignored by the canonical pill frame, without migration on read',()=>{
 const c=copy('both');c.stage=9;c.realmLevel=1;assert.deepEqual(readSave(c),c);
 const without=structuredClone(c);without.cultivationPills.rateBuff=null;without.cultivationPills.critBuff=null;
 assert.deepEqual(unchanged(c,()=>cultivationQuote(c)),cultivationQuote(without));
});

test('R22 quote and all three consumers work against deeply frozen saves without changing timers, fractions or receipts',()=>{
 for(const row of captured.cases){const c=freeze(readSave(row.input));unchanged(c,()=>{const q=cultivationQuote(c);assert.doesNotThrow(()=>JSON.stringify(q));assert(!JSON.stringify(q).includes('Infinity'));cultivation(c);cultivationEstimate(c);cultivationOverview(c);phamGioiPage(c,{pgTab:'training'});});}
 const enabled=copy('both');enabled.cultivationPills.auto.enabled=true;assert.deepEqual(readSave(enabled),enabled);
 unchanged(enabled,()=>{cultivationQuote(enabled);cultivationOverview(enabled);cultivationEstimate(enabled);});
});

test('R22 zero rate, paused states and already sufficient Qi keep the established ETA guards',()=>{
 assert.equal(cultivationEtaSeconds(8n,0n),null);assert.equal(cultivationEtaSeconds(8n,3n),3n);assert.equal(cultivationEtaSeconds(8n,3n,true),null);assert.equal(cultivationEtaSeconds(0n,0n,true),0n);
 for(const id of ['paused','mine','craft']){
  const c=copy(id),v=unchanged(c,()=>cultivationOverview(c));assert.equal(v.etaQiSeconds,null,id);assert(v.pausedReason);
  assert.equal(cultivationEstimate(c).eta,rows[id].baselineViews.optimization.eta,id);
 }
 const enough=copy('channels');enough.qi=String(advanceInfo(enough).need);assert.deepEqual(readSave(enough),enough);assert.equal(cultivationOverview(enough).etaQiSeconds,'0');
 for(const id of ['novice','final'])assert.equal(cultivationEstimate(copy(id)).eta,rows[id].baselineViews.optimization.eta,id);
});

test('R22 ETA keeps 500-digit deficits and formatted minutes exact without Number or Infinity',()=>{
 const deficit=BigInt('9'.repeat(500)),perSecond=3n,expected=(deficit+2n)/3n,seconds=cultivationEtaSeconds(deficit,perSecond);
 assert.equal(seconds,expected);assert.equal(cultivationEtaText(String(seconds)),formatN((expected+59n)/60n)+' phút');
 assert.equal(cultivationEtaText(null),'Chưa thể dự báo');assert.equal(cultivationEtaText('0'),'0 phút');assert.equal(cultivationEtaText('59'),'1 phút');assert.equal(cultivationEtaText('60'),'1 phút');assert.equal(cultivationEtaText('61'),'2 phút');
 assert.doesNotMatch(cultivationEtaText(String(seconds)),/Infinity|NaN/);
});

test('R22 snapshot display labels current effects and preserves existing base attribution separately',()=>{
 const c=copy('both'),v=unchanged(c,()=>cultivationOverview(c)),html=unchanged(c,()=>phamGioiPage(c,{pgTab:'training'}));
 assert.deepEqual(v.factors,rows.both.baselineViews.overview.factors);assert.deepEqual(v.assetSources,rows.both.baselineViews.overview.assetSources);assert.equal(v.rate,rows.both.baselineViews.overview.rate);
 assert.match(html,/hiệu lực hiện tại khi đang tu luyện/);assert.match(html,/thay đổi khi hiệu lực hết/);assert.match(html,/không phải thời điểm được bảo đảm/);
 assert.equal(v.rateQuote.basis,'current_effects');assert.equal(v.rateQuote.isExpectation,true);assert.equal(v.etaIsExpectation,true);
});

test('R22 legacy rounding choices remain explicit: PG floors milli-Qi and Thien Co rounds before ETA',()=>{
 const c=copy('both'),q=cultivationQuote(c),floor=expectedCultivationQi(q,1000),round=expectedCultivationQi(q,1000,{round:true}),a=advanceInfo(c),missing=a.need-BigInt(c.qi);
 assert.equal(floor,12098n);assert.equal(round,12098n);assert.equal(cultivationOverview(c).expectedQiPerSecond,String(floor));
 assert.equal(cultivationEstimate(c).seconds,(missing+round-1n)/round);
 const fractional=cultivationQuote(copy('rate'));assert.equal(expectedCultivationQi(fractional,1000),10564n);assert.equal(expectedCultivationQi(fractional,1000,{round:true}),10565n);
 assert.equal(expectedCultivationQi(q,0),0n);for(const bad of [-1,.5,Infinity,NaN,Number.MAX_SAFE_INTEGER+1])assert.throws(()=>expectedCultivationQi(q,bad));
});
