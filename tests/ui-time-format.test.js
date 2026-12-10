import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const childFlag='--time-format-parity-child';
if(process.argv.includes(childFlag)){
  // Import the real view after this process has received its default timezone.
  // The reference is the previous public Date API behavior, not another cached
  // formatter implementation.
  const {timeStr,content}=await import('../dist/ui/views.js');
  const oldTime=value=>new Date(value).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',hour12:false});
  const oldFull=value=>new Date(value).toLocaleDateString('vi-VN')+' '+oldTime(value);
  const cases=[
    ['zero',0],['negative millisecond',-1],['before epoch',-2208988800000],
    ['maximum Date',8640000000000000],['minimum Date',-8640000000000000],
    ['year one','0001-01-01T00:00:00.000Z'],
    ['before year boundary','2023-12-31T23:59:59.999Z'],['after year boundary','2024-01-01T00:00:00.000Z'],
    ['leap day','2024-02-29T23:59:59.999Z'],['after leap day','2024-03-01T00:00:00.000Z'],
    ['US spring before','2024-03-10T06:59:59.999Z'],['US spring after','2024-03-10T07:00:00.000Z'],
    ['US autumn before','2024-11-03T05:59:59.999Z'],['US autumn after','2024-11-03T06:00:00.000Z'],
    ['EU spring before','2024-03-31T00:59:59.999Z'],['EU spring after','2024-03-31T01:00:00.000Z'],
    ['EU autumn before','2024-10-27T00:59:59.999Z'],['EU autumn after','2024-10-27T01:00:00.000Z'],
    ['Apia date line before','2011-12-30T09:59:59.999Z'],['Apia date line after','2011-12-30T10:00:00.000Z'],
    ['Date object',new Date('2026-12-10T10:33:00Z')],['null',null],['false',false],['true',true],
    ['NaN',NaN],['positive infinity',Infinity],['negative infinity',-Infinity],
    ['above Date limit',8640000000000001],['below Date limit',-8640000000000001],
    ['undefined',undefined],['invalid string','not-a-date'],['empty string',''],['invalid Date object',new Date(NaN)],
    ['BigInt type error',1n],['Symbol type error',Symbol('date')]
  ];
  const observe=fn=>{try{return {value:fn()}}catch(error){return {error:{name:error.name,message:error.message}}}};
  for(const [label,value] of cases){
    assert.deepEqual(observe(()=>timeStr(value)),observe(()=>oldTime(value)),process.env.TZ+' timeStr: '+label);
    const row={at:value,type:'system',text:'Kiểm tra thời gian'};
    const beforeKeys=Object.keys(row);
    const rendered=observe(()=>{
      const html=content('log',null,{filter:'all',sessionLogs:[row],logPage:1});
      const timestamp=html.match(/<time>(.*?)<\/time>/)?.[1];
      assert.notEqual(timestamp,undefined,'The real log page must render a time element');
      return timestamp;
    });
    assert.deepEqual(rendered,observe(()=>oldFull(value)),process.env.TZ+' full log date: '+label);
    assert.equal(row.at,value,'Rendering must retain the original timestamp');
    assert.deepEqual(Object.keys(row),beforeKeys,'Rendering must not annotate the log entry');
  }
  console.log(JSON.stringify({timezone:process.env.TZ,cases:cases.length,comparisons:cases.length*2}));
}else{
  for(const timezone of ['UTC','Asia/Ho_Chi_Minh','America/New_York','Europe/Berlin','Asia/Kathmandu','Pacific/Apia','Pacific/Chatham']){
    test('timeStr and rendered log dates preserve Date API behavior in '+timezone,()=>{
      const run=spawnSync(process.execPath,[fileURLToPath(import.meta.url),childFlag],{
        cwd:fileURLToPath(new URL('..',import.meta.url)),env:{...process.env,TZ:timezone},
        encoding:'utf8',timeout:15000,maxBuffer:128*1024
      });
      assert.equal(run.error,undefined,run.error?.message);
      assert.equal(run.status,0,run.stdout+run.stderr);
      assert.deepEqual(JSON.parse(run.stdout.trim()),{timezone,cases:35,comparisons:70});
    });
  }
}
