import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {RULES} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';

const T=1760000000000;
const make=()=>createCharacter({name:'Offline log QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Nam',talent:'minh',seed:'r4-log-repro',difficulty:'normal'},T);
const offlineLogs=c=>c.logs.filter(entry=>entry.type==='offline');
const withoutLogs=c=>{const copy=structuredClone(c);delete copy.logs;return copy};

// Exercise the production settlement and save validators through atomic writes.
// Real IndexedDB/browser coverage is maintained separately by the release lane.
function host(base=make(),failOn=0){
 let current=readSave(base),writes=0;
 return {
  get current(){return current},
  set failOn(value){failOn=value},
  reload(){current=readSave(JSON.parse(JSON.stringify(current)))},
  async edit(id,change){
   assert.equal(id,current.id);
   const draft=readSave(current),value=change(draft);
   if(++writes===failOn)throw Error('simulated failed commit');
   current=readSave(draft);
   return {c:structuredClone(current),value};
  }
 };
}

test('six-minute settlement emits one complete summary without changing credited state',async()=>{
 const base=make(),direct=readSave(base),store=host(base);
 const expected=advance(direct,T+360000,true);
 const {value:{harvest}}=await settleSlot(store.edit,base.id,T+360000,true);
 assert.deepEqual(harvest,expected);
 assert.deepEqual(withoutLogs(store.current),withoutLogs(direct));
 assert.equal(offlineLogs(store.current).length,1);
 assert.equal(offlineLogs(store.current)[0].text,'Trở về sau 6 phút · +'+String(BigInt(harvest.gain)/1000n)+' tu vi.');
 assert.equal(offlineLogs(store.current)[0].at,T+360000);
 assert.equal(store.current.offlineRun,undefined);
});

test('committed partial work stays silent and a reloaded offlineRun produces one final summary',async()=>{
 const base=make(),full=host(base),interrupted=host(base,2);
 await settleSlot(full.edit,base.id,T+360000,true);
 await assert.rejects(()=>settleSlot(interrupted.edit,base.id,T+360000,true),/simulated failed commit/);
 assert.equal(interrupted.current.lastAt,T+300000);
 assert.equal(interrupted.current.offlineRun.report.elapsed,300000);
 assert.equal(offlineLogs(interrupted.current).length,0);
 interrupted.reload();interrupted.failOn=0;
 await settleSlot(interrupted.edit,base.id,T+360000,false);
 assert.deepEqual(interrupted.current,full.current);
 const settled=structuredClone(interrupted.current);
 assert.equal((await settleSlot(interrupted.edit,base.id,T+360000,true)).value.harvest,null);
 assert.deepEqual(interrupted.current,settled);
});

test('a forced short offline settlement reports once while an ordinary online interval stays silent',async()=>{
 const base=make(),forced=host(base),online=host(base);
 const result=await settleSlot(forced.edit,base.id,T+5000,true);
 assert.equal(result.value.harvest.elapsed,5000);
 assert.equal(offlineLogs(forced.current).length,1);
 assert.match(offlineLogs(forced.current)[0].text,/^Trở về sau 5 giây · /);
 const ordinary=await settleSlot(online.edit,base.id,T+5000,false);
 assert.equal(ordinary.value.harvest,null);
 assert.equal(offlineLogs(online.current).length,0);
 assert.equal(online.current.lastAt,T+5000);
});

test('direct offline advance retains its existing report threshold and user-facing summary',()=>{
 const short=make(),long=make();
 assert.equal(advance(short,T+RULES.offlineReportMs-1,true),null);
 assert.equal(offlineLogs(short).length,0);
 const report=advance(long,T+RULES.offlineReportMs,true);
 assert.equal(report.elapsed,RULES.offlineReportMs);
 assert.equal(offlineLogs(long).length,1);
 assert.equal(long.logs[0].type,'offline');
});

test('zero elapsed settlement is a complete no-op even when offline is forced',async()=>{
 for(const forceOffline of [false,true]){
  const store=host(),before=structuredClone(store.current);
  const result=await settleSlot(store.edit,store.current.id,T,forceOffline);
  assert.equal(result.value.harvest,null);
  assert.deepEqual(store.current,before);
 }
});

test('a backward clock keeps the saved timestamp and does not invent an offline summary',async()=>{
 const store=host(),before=structuredClone(store.current);let actionAt;
 const result=await settleSlot(store.edit,store.current.id,T-1000,true,(c,at)=>{actionAt=at;return 'kept'});
 assert.equal(result.value.harvest,null);
 assert.equal(result.value.result,'kept');
 assert.equal(actionAt,T);
 assert.equal(store.current.lastAt,T);
 assert.equal(store.current.qi,before.qi);
 assert.equal(store.current.worldMs,before.worldMs);
 assert.equal(offlineLogs(store.current).length,0);
 assert.equal(store.current.clockWarn,true);
 assert.equal(store.current.logs.length,before.logs.length+1);
 const warned=structuredClone(store.current);
 await settleSlot(store.edit,store.current.id,T-2000,true);
 assert.deepEqual(store.current,warned);
});

test('settlement summary is newest and a full log retains recent history within its cap',async()=>{
 const base=make();
 base.logs=Array.from({length:RULES.maxLogs},(_,i)=>({at:T-i,type:'system',text:'Existing '+i}));
 const store=host(base);
 await settleSlot(store.edit,base.id,T+360000,true);
 assert.equal(store.current.logs.length,RULES.maxLogs);
 assert.equal(offlineLogs(store.current).length,1);
 assert.equal(store.current.logs[0].type,'offline');
 assert.equal(store.current.logs[1].text,'Existing 0');
 assert.equal(store.current.logs.at(-1).text,'Existing '+(RULES.maxLogs-2));
 assert.equal(store.current.logs.some(entry=>entry.text==='Existing '+(RULES.maxLogs-1)),false);
});
