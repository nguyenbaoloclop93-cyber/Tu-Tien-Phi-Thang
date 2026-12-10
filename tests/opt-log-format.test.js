import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {logRows,logs} from '../dist/ui/log-view.js';
const golden=JSON.parse(readFileSync(new URL('./fixtures/opt-log-format-golden.json',import.meta.url),'utf8'));
const hash=value=>createHash('sha256').update(value).digest('hex');
function zone(value,run){const previous=process.env.TZ;try{process.env.TZ=value;return run()}finally{if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous}}
const expected=(times)=>golden.markup.replace(/__TIME_(\d+)__/g,(_match,index)=>times[Number(index)]);

test('Vietnamese log HTML retains original formatting across six time zones and date boundaries',()=>{
 const rows=Object.freeze(golden.rows.map(row=>Object.freeze({...row}))),before=JSON.stringify(rows);
 for(const [name,times] of Object.entries(golden.zones))zone(name,()=>{
  assert.equal(logRows(rows,true),expected(times.full),name+' full');
  assert.equal(logRows(rows,false),expected(times.short),name+' short');
 });
 assert.equal(JSON.stringify(rows),before);
});

test('each redraw uses the current default time zone, including returning to the original zone',()=>{
 for(const name of ['UTC','America/New_York','Asia/Kathmandu','UTC'])zone(name,()=>assert.equal(logRows(golden.rows,true),expected(golden.zones[name].full)));
});

test('empty and invalid-date log entries keep their original user-visible output',()=>zone('UTC',()=>{
 assert.equal(logRows([],true),golden.empty.full);
 assert.equal(logRows([],false),golden.empty.short);
 const actual=logRows(golden.rows,true);
 assert.equal((actual.match(/Invalid Date/g)||[]).length,4);
 assert.equal(actual,expected(golden.zones.UTC.full));
}));

test('all 180 stored log entries retain original page HTML and 50/50/50/30 row distribution',()=>zone('UTC',()=>{
 const p=golden.paged,rows=Object.freeze(Array.from({length:p.count},(_,i)=>Object.freeze({at:p.anchor-i*p.stepMs,type:p.types[i%p.types.length],text:p.textPrefix+i+p.textSuffix}))),before=JSON.stringify(rows);
 for(const page of golden.pages){const actual=logs({logs:rows},{filter:'all',logPage:page.page});assert.equal(hash(actual),page.sha256,'original page '+page.page);assert.equal((actual.match(/class="logrow"/g)||[]).length,page.rows);}
 assert.equal(JSON.stringify(rows),before);
}));
