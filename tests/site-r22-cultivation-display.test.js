import {asR22} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {createHash} from 'node:crypto';
import {readSave} from '../dist/game/storage.js';
import {fmt} from '../dist/game/data.js';
import {cultivation} from '../dist/ui/cultivate-view.js';
import {phamGioiPage} from '../dist/ui/pham-gioi-views.js';
import {cultivationEstimate} from '../dist/ui/optimization-views.js';
import {cultivationOverview,forecastCultivation} from '../dist/game/pham-gioi/cultivation.js';
import {R22_BASE_SHA,r22CultivationCases,r22EngineTrace} from './helpers/r22-cultivation-display-fixture.js';

const fixture=fs.readFileSync(new URL('./fixtures/r22-cultivation-display-before.json.gz',import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
assert.equal(hash(fixture),'96543292722aa656aa869a9c8e1d981569e4ef29601cf6aa4f8638474e6c8e59');
const decoded=zlib.gunzipSync(fixture);assert.equal(hash(decoded),'433b22c864f9a9cebf6c19ec3d8dc38aab723bee3a419ea3ec6348db8e13a05a');
const captured=JSON.parse(decoded),byId=Object.fromEntries(captured.cases.map(r=>[r.id,r]));
// The base rate comes from the original engine's first real 1ms producer record,
// not from the new quote helper. Expected critical yield remains a probability.
function expected(row){
 const base=BigInt(row.online[0].phamGioi.cultivation.detail.baseNumerator)/100n,f=row.frame;
 const rate=base*BigInt(10000+f.rateBps),weighted=100000000n+BigInt(f.critChanceBps)*BigInt(f.critMultBps-10000),denominator=1000000000000n;
 return {base,rate:Number(rate)/10000000,perSecond:rate*weighted/denominator,perHour:rate*weighted*3600n/denominator,critical:{chance:f.critChanceBps/100,bonus:f.critMultBps/100-100}};
}
const pure=(c,fn)=>{const before=structuredClone(c),result=fn();assert.deepEqual(c,before);return result;};

test('R22 before fixture is exact source-bound and captures fifteen reader-valid synthetic setups',()=>{
 assert.equal(captured.source,R22_BASE_SHA);assert.equal(captured.cases.length,15);assert.deepEqual(Object.keys(r22CultivationCases()),captured.cases.map(r=>r.id));
 for(const [id,c]of Object.entries(r22CultivationCases())){assert.deepEqual(asR22(c),byId[id].input);assert.deepEqual(readSave(c),c);}
});
for(const id of ['channels','rate','crit','both'])test('R22 PG current-rate expectation uses actual owner base and active pill frame: '+id,()=>{
 const row=byId[id],c=readSave(row.input),q=expected(row),v=pure(c,()=>cultivationOverview(c));
 assert.equal(v.expectedQiPerSecond,String(q.perSecond));assert.equal(v.expectedQiPerHour,String(q.perHour));
 const remaining=BigInt(v.remainingQi),eta=remaining===0n?'0':String((remaining+q.perSecond-1n)/q.perSecond);assert.equal(v.etaQiSeconds,eta);
});
test('R22 Tinh Toa and Thien Co display the same canonical noncritical rate including root affinity',()=>{
 for(const id of ['channels','rate','crit','both']){
  const row=byId[id],c=readSave(row.input),q=expected(row),html=pure(c,()=>cultivation(c)),o=pure(c,()=>cultivationEstimate(c));
  assert(html.includes('+'+fmt(q.rate)+' tu vi/giây'),id+' rate missing from Tinh Toa');assert.equal(o.actualRate,q.rate,id+' Thien Co');
 }
});
test('R22 unchanged engine and readers reproduce all 30 original online/offline full-state traces',()=>{
 for(const row of captured.cases){assert.deepEqual(r22EngineTrace(row.input),row.online,row.id+' online');assert.deepEqual(r22EngineTrace(row.input,true),row.offline,row.id+' offline');}
});
test('R22 snapshot render is pure and the separate 1/7/30-day forecast owner is unchanged',()=>{
 for(const row of captured.cases){const c=readSave(row.input);pure(c,()=>{cultivation(c);cultivationEstimate(c);cultivationOverview(c);phamGioiPage(c,{pgTab:'training'});});assert.deepEqual([1,7,30].map(days=>forecastCultivation(c,{days})),row.baselineViews.forecasts);}
});
