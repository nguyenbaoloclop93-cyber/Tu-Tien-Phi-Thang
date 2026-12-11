import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {defaultUiPreferences,normalizeNoticeQueue,addNotice,markNoticesRead} from '../dist/ui/ui-assistance.js';
import {createUiAssistance,renderPackageE} from '../dist/ui/pham-gioi-package-e.js';

const T=Date.UTC(2026,11,11,8);
const make=()=>createCharacter({name:'Thông báo QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'notice-grouping'},T);
const event=(id,priority='info',at=T)=>({id,message:'Thông báo '+id,category:'system',priority,at,route:'settings'});
function harness(c=make()){
 const data=new Map(),ctx={},toasts=[],timers=new Map();let account='one',current=c,serial=0;
 const pref=(key,fallback='')=>data.get(account+':'+key)??fallback,setPref=(key,value)=>data.set(account+':'+key,value);
 const ui=createUiAssistance({ctx,get:()=>current,pref,setPref,toast:(message,meta)=>toasts.push({message,meta}),now:()=>T,setTimer:fn=>{timers.set(++serial,fn);return serial;},clearTimer:id=>timers.delete(id)});
 ctx.uiAssistance=ui;
 return {ui,ctx,toasts,timers,pref,setPref,setCharacter:x=>current=x,setAccount:x=>account=x,flush(){const pending=timers.entries().next().value;if(pending){timers.delete(pending[0]);pending[1]();}}};
}

test('ten repeated notifications update one visible toast and one durable row with count ten',()=>{
 const c=make(),before=structuredClone(c),h=harness(c);
 for(let i=0;i<10;i++)h.ui.notify('Thu hoạch đã hoàn tất',{id:'harvest-event',category:'production'});
 assert.equal(h.ui.view().notices.length,1);assert.equal(h.ui.view().notices[0].count,10);
 assert.equal(new Set(h.toasts.map(x=>x.meta.id)).size,1);assert.match(h.toasts.at(-1).message,/10 lần/);
 assert.equal(h.toasts.at(-1).meta.count,10);assert.equal(h.timers.size,1);
 const emitted=h.toasts.length;h.flush();assert.equal(h.toasts.length,emitted,'Repeated count updates do not queue nine later toasts');
 assert.match(renderPackageE(c,h.ctx),/10 lần/);assert.deepEqual(c,before);
 const reloaded=harness(c);reloaded.setPref('uir3.notifications.'+c.id,h.pref('uir3.notifications.'+c.id));
 assert.equal(reloaded.ui.view().notices[0].count,10);assert.equal(reloaded.toasts.length,0,'Reloading history does not replay toasts');
});

test('a repeated pending event is emitted once at its current count and retains priority ordering',()=>{
 const h=harness();h.ui.notify('Đang hiện',{id:'visible'});
 for(let i=0;i<10;i++)h.ui.notify('Đã nhận vật phẩm',{id:'pending'});
 h.ui.notify('Cần hồi phục',{id:'warning',priority:'warning'});
 assert.equal(h.toasts.length,1);h.flush();assert.equal(h.toasts.at(-1).meta.id,'warning');
 h.flush();assert.equal(h.toasts.at(-1).meta.id,'pending');assert.equal(h.toasts.at(-1).meta.count,10);
 const emitted=h.toasts.length;h.flush();assert.equal(h.toasts.length,emitted);
});

test('critical repeats remain immediately visible through quiet filters and cannot be downgraded',()=>{
 const h=harness(),p=defaultUiPreferences();p.notifications.categories.system=false;p.notifications.minimum='critical';p.notifications.quiet={enabled:true,start:0,end:0};h.setPref('uir3',JSON.stringify(p));
 h.ui.notify('Đang chờ ghi',{id:'storage'});assert.equal(h.toasts.length,0);
 h.ui.notify('Không lưu được dữ liệu',{id:'storage',priority:'critical'});
 h.ui.notify('Không lưu được dữ liệu',{id:'storage',priority:'critical'});
 assert.equal(h.toasts.length,2);assert.equal(h.toasts.at(-1).meta.count,3);assert.match(h.toasts.at(-1).message,/Không lưu được dữ liệu/);
 h.ui.notify('Đang chờ ghi',{id:'storage'});
 const row=h.ui.view().notices[0];assert.equal(row.priority,'critical');assert.equal(row.message,'Không lưu được dữ liệu');assert.equal(row.count,4);
 assert.equal(h.toasts.at(-1).meta.priority,'critical');assert.match(h.toasts.at(-1).message,/Không lưu được dữ liệu/);
});

test('legacy version-one notice rows remain readable and repeated counts are bounded integers',()=>{
 const raw={version:1,entries:[{...event('legacy'),read:true}]},before=structuredClone(raw);
 assert.equal(normalizeNoticeQueue(raw).entries[0].count,1);assert.deepEqual(raw,before);
 let grouped=addNotice(raw,event('legacy','info',T+1));assert.equal(grouped.queue.entries[0].count,2);assert.equal(grouped.queue.entries[0].read,false);assert.equal(grouped.added,false);
 const cap={version:1,entries:[{...event('huge'),read:false,count:Number.MAX_SAFE_INTEGER}]};
 assert.equal(addNotice(cap,event('huge')).queue.entries[0].count,Number.MAX_SAFE_INTEGER);
 for(const count of [-1,0,1.5,Infinity,'10',{},Number.MAX_SAFE_INTEGER+1])assert.equal(normalizeNoticeQueue({version:1,entries:[{...event('bad'),read:false,count}]}).entries[0].count,1);
 assert.equal(markNoticesRead(grouped.queue).entries[0].count,2);
});

test('ordinary history bursts cannot evict an unread critical record while the queue stays bounded',()=>{
 let q=addNotice(null,event('save-error','critical')).queue;
 for(let i=0;i<200;i++)q=addNotice(q,event('info-'+i,'info',T+i+1)).queue;
 assert.equal(q.entries.length,160);assert(q.entries.some(x=>x.id==='save-error'));
 for(let i=0;i<170;i++)q=addNotice(q,event('error-'+i,'critical',T+1000+i)).queue;
 assert.equal(q.entries.length,160);assert(q.entries.every(x=>x.priority==='critical'));
 assert(q.entries.some(x=>x.id==='error-169'));
});

test('replaying the same character update does not fabricate additional notification occurrences',()=>{
 const a=make(),b=structuredClone(a),h=harness(a);b.logs.unshift({at:T+1,type:'breakthrough',text:'Đột phá thành công Luyện Thể.'});b.lastAt=T+1;
 const before=structuredClone(b);h.ui.onCharacterUpdate(a,b);h.ui.onCharacterUpdate(a,b);
 assert.equal(h.ui.view().notices.length,1);assert.equal(h.ui.view().notices[0].count,1);assert.equal(h.toasts.length,1);assert.deepEqual(b,before);
});

test('group counts and pending notifications stay within the current character and account',()=>{
 const c=make(),h=harness(c);h.ui.notify('Thông báo đầu',{id:'first'});h.ui.notify('Riêng tài khoản trước',{id:'queued'});
 h.setAccount('two');h.flush();assert.equal(h.toasts.length,1,'No pending toast from the prior account');assert.equal(h.ui.view().notices.length,0);
 h.ui.notify('Riêng tài khoản mới',{id:'queued'});assert.equal(h.ui.view().notices[0].count,1);assert.equal(h.toasts.at(-1).message,'Riêng tài khoản mới');
 h.setCharacter({...c,id:'other-character'});h.ui.notify('Một nhân vật khác',{id:'queued'});assert.equal(h.ui.view().notices[0].count,1);
 h.setCharacter(c);h.setAccount('one');assert.equal(h.ui.view().notices.find(x=>x.id==='queued').message,'Riêng tài khoản trước');
});

test('notification history renders grouped untrusted text as escaped text',()=>{
 const c=make(),h=harness(c);for(let i=0;i<2;i++)h.ui.notify('<img src=x onerror=alert(1)>',{id:'markup'});
 const html=renderPackageE(c,h.ctx);assert(html.includes('&lt;img'));assert(!html.includes('<img src=x'));assert.match(html,/2 lần/);
});

test('failed local preference persistence does not suppress ordinary or critical feedback',()=>{
 const c=make(),toasts=[];
 const ui=createUiAssistance({get:()=>c,toast:(message,meta)=>toasts.push({message,meta}),now:()=>T,setTimer:()=>1,clearTimer(){}});
 ui.notify('Phản hồi vẫn hiện',{id:'local-storage-unavailable'});assert.equal(toasts.length,1);
 ui.notify('Không ghi được bản lưu',{id:'save-error',priority:'critical'});assert.equal(toasts.length,2);assert.equal(toasts.at(-1).meta.priority,'critical');
});
